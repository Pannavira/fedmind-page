export interface WordmarkSegmentMetrics {
  text: string;
  kind: "text" | "hyphen";
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface WordmarkLayoutSnapshot {
  stageWidth: number;
  stageHeight: number;
  bleedX: number;
  bleedY: number;
  fontWeight: string;
  fontSize: string;
  fontFamily: string;
  letterSpacing: string;
  segments: WordmarkSegmentMetrics[];
}

export interface FluidWordmarkOptions {
  onWebGLReadyChange?: (ready: boolean) => void;
}

const STEP_MS = 1000 / 60;
const MAX_FRAME_DELTA_MS = 50;
const MAX_SUBSTEPS = 2;

// Shadertoy wdtyDH symplectic shallow-water wave parameters
const WAVE_DELTA = 1.12;
const SPONGE_WIDTH = 8;
const SPONGE_MIN_DAMPING = 0.88;
const INTERIOR_DAMPING = 0.986;

const SLEEP_PRESSURE = 0.003;
const SLEEP_VEL = 0.002;
const CALM_FRAMES_TO_SLEEP = 10;

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_pos;
varying vec2 v_uv;

void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 1.0 - (a_pos.y * 0.5 + 0.5));
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 v_uv;

uniform sampler2D u_textTex;
uniform sampler2D u_waveTex;
uniform vec2 u_resolution;
uniform vec2 u_waveTexelSize;
uniform float u_refractPx;

vec4 overPremul(vec4 top, vec4 bottom) {
  return top + bottom * (1.0 - top.a);
}

vec4 sampleWaveSmooth(vec2 uv) {
  vec2 offset = u_waveTexelSize * 0.45;
  vec4 c = texture2D(u_waveTex, uv) * 0.36;
  vec4 l = texture2D(u_waveTex, uv - vec2(offset.x, 0.0)) * 0.16;
  vec4 r = texture2D(u_waveTex, uv + vec2(offset.x, 0.0)) * 0.16;
  vec4 u = texture2D(u_waveTex, uv - vec2(0.0, offset.y)) * 0.16;
  vec4 d = texture2D(u_waveTex, uv + vec2(0.0, offset.y)) * 0.16;
  return c + l + r + u + d;
}

vec4 sampleInk(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture2D(u_textTex, uv);
}

void main() {
  vec4 w = sampleWaveSmooth(v_uv);
  vec2 grad = (w.rg - 0.5) * 2.0;
  float gradMag = length(grad);

  if (gradMag < 0.002) {
    gl_FragColor = sampleInk(v_uv);
    return;
  }

  // Pure sharp optical refraction (Codegrid softhorizon / wdtyDH)
  vec2 refractedUv = v_uv + (grad * u_refractPx) / max(u_resolution, vec2(1.0));
  vec4 ink = sampleInk(refractedUv);

  // Soft edge feather so specular water highlights fade cleanly before canvas bleed bounds
  vec2 edgeDist = min(v_uv, 1.0 - v_uv);
  float edgeFade =
    smoothstep(0.0, 0.12, edgeDist.x) * smoothstep(0.0, 0.16, edgeDist.y);

  // 3D water normal + crisp specular arcs + cool clinical trough shadow
  vec3 normal = normalize(vec3(-grad.x * 1.7, -grad.y * 1.7, 1.0));
  vec3 lightDir = normalize(vec3(-0.32, -0.78, 0.54));
  float spec = pow(max(0.0, dot(normal, lightDir)), 36.0);
  float broadSheen =
    pow(max(0.0, dot(normal, lightDir)), 8.0) * smoothstep(0.04, 0.35, gradMag);

  float shadowSlope = max(0.0, dot(grad, normalize(vec2(-0.32, -0.78))));
  float troughA = clamp(shadowSlope * 0.075, 0.0, 0.075) * edgeFade;
  vec3 troughCol = mix(
    vec3(0.059, 0.463, 0.431),
    vec3(0.220, 0.741, 0.973),
    0.35
  );

  vec4 outCol = ink;
  outCol = overPremul(vec4(troughCol * troughA, troughA), outCol);

  float specAlpha = clamp(
    (spec * 0.52 + broadSheen * 0.13) * edgeFade,
    0.0,
    0.56
  );
  outCol = overPremul(vec4(vec3(1.0) * specAlpha, specAlpha), outCol);

  gl_FragColor = outCol;
}
`;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function softSat(value: number): number {
  return value / (1 + Math.abs(value));
}

export class FluidWordmarkEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly onWebGLReadyChange?: (ready: boolean) => void;

  private webglReady = false;
  private gl: WebGLRenderingContext | null = null;
  private glContextLost = false;
  private program: WebGLProgram | null = null;
  private vertexShader: WebGLShader | null = null;
  private fragmentShader: WebGLShader | null = null;
  private vertexBuffer: WebGLBuffer | null = null;
  private textTexture: WebGLTexture | null = null;
  private waveTexture: WebGLTexture | null = null;

  private uTextTexLoc: WebGLUniformLocation | null = null;
  private uWaveTexLoc: WebGLUniformLocation | null = null;
  private uResolutionLoc: WebGLUniformLocation | null = null;
  private uWaveTexelSizeLoc: WebGLUniformLocation | null = null;
  private uRefractPxLoc: WebGLUniformLocation | null = null;

  // Offscreen HiDPI typography raster canvas
  private textCanvas: HTMLCanvasElement | null = null;
  private textCtx: CanvasRenderingContext2D | null = null;
  private hasTypographyTexture = false;

  // Dimensions
  private canvasCssW = 0;
  private canvasCssH = 0;
  private stageHeight = 0;

  // wdtyDH pressure-velocity simulation buffers
  private cols = 0;
  private rows = 0;
  private pressure = new Float32Array(0);
  private pVel = new Float32Array(0);
  private damping = new Float32Array(0);
  private waveRgba = new Uint8Array(0);

  // Lifecycle & timing
  private active = false;
  private waveDirty = false;
  private calmFrames = 0;
  private paused = false;
  private accumulatorMs = 0;
  private lastFrameMs = 0;
  private rafId: number | null = null;
  private destroyed = false;

  private prevPointer: { gx: number; gy: number } | null = null;

  constructor(canvas: HTMLCanvasElement, options?: FluidWordmarkOptions) {
    this.canvas = canvas;
    this.onWebGLReadyChange = options?.onWebGLReadyChange;
    this.initWebGL();
  }

  private setReady(ready: boolean) {
    if (this.webglReady !== ready) {
      this.webglReady = ready;
      this.onWebGLReadyChange?.(ready);
    }
  }

  private initWebGL() {
    this.canvas.addEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.addEventListener(
      "webglcontextrestored",
      this.handleContextRestored
    );

    const gl = this.canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });

    if (gl && this.setupWebGL(gl)) {
      this.gl = gl;
      this.setReady(true);
      return;
    }

    this.cleanupWebGL();
    this.setReady(false);
  }

  private compileShader(
    gl: WebGLRenderingContext,
    type: number,
    source: string
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private configureTextureParams(gl: WebGLRenderingContext) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  private setupWebGL(gl: WebGLRenderingContext): boolean {
    const vert = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const frag = this.compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      FRAGMENT_SHADER_SOURCE
    );
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      return false;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return false;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return false;
    }

    const buffer = gl.createBuffer();
    const textTex = gl.createTexture();
    const waveTex = gl.createTexture();
    if (!buffer || !textTex || !waveTex) {
      if (buffer) gl.deleteBuffer(buffer);
      if (textTex) gl.deleteTexture(textTex);
      if (waveTex) gl.deleteTexture(waveTex);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return false;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPosLoc = gl.getAttribLocation(program, "a_pos");
    if (aPosLoc < 0) {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(textTex);
      gl.deleteTexture(waveTex);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return false;
    }

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    this.configureTextureParams(gl);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, waveTex);
    this.configureTextureParams(gl);

    this.vertexShader = vert;
    this.fragmentShader = frag;
    this.program = program;
    this.vertexBuffer = buffer;
    this.textTexture = textTex;
    this.waveTexture = waveTex;

    this.uTextTexLoc = gl.getUniformLocation(program, "u_textTex");
    this.uWaveTexLoc = gl.getUniformLocation(program, "u_waveTex");
    this.uResolutionLoc = gl.getUniformLocation(program, "u_resolution");
    this.uWaveTexelSizeLoc = gl.getUniformLocation(program, "u_waveTexelSize");
    this.uRefractPxLoc = gl.getUniformLocation(program, "u_refractPx");

    if (this.uTextTexLoc) gl.uniform1i(this.uTextTexLoc, 0);
    if (this.uWaveTexLoc) gl.uniform1i(this.uWaveTexLoc, 1);

    return true;
  }

  private cleanupWebGL() {
    const gl = this.gl;
    if (gl) {
      if (this.textTexture) gl.deleteTexture(this.textTexture);
      if (this.waveTexture) gl.deleteTexture(this.waveTexture);
      if (this.vertexBuffer) gl.deleteBuffer(this.vertexBuffer);
      if (this.program) gl.deleteProgram(this.program);
      if (this.vertexShader) gl.deleteShader(this.vertexShader);
      if (this.fragmentShader) gl.deleteShader(this.fragmentShader);
    }
    this.textTexture = null;
    this.waveTexture = null;
    this.vertexBuffer = null;
    this.program = null;
    this.vertexShader = null;
    this.fragmentShader = null;
    this.uTextTexLoc = null;
    this.uWaveTexLoc = null;
    this.uResolutionLoc = null;
    this.uWaveTexelSizeLoc = null;
    this.uRefractPxLoc = null;
    this.gl = null;
  }

  private handleContextLost = (event: Event) => {
    event.preventDefault();
    this.glContextLost = true;
    this.cancelRaf();
  };

  private handleContextRestored = () => {
    this.glContextLost = false;
    this.cleanupWebGL();

    const gl = this.canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });

    if (gl && this.setupWebGL(gl)) {
      this.gl = gl;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      this.allocateWaveTextureStorage();
      this.uploadTextCanvas();
      this.setReady(true);
      this.render();
      if (this.active && !this.paused && !this.destroyed) {
        this.lastFrameMs = performance.now();
        this.scheduleRaf();
      }
    } else {
      this.setReady(false);
    }
  };

  private allocateGrid(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
    const size = cols * rows;

    this.pressure = new Float32Array(size);
    this.pVel = new Float32Array(size);
    this.damping = new Float32Array(size);
    this.waveRgba = new Uint8Array(size * 4);

    // 8-cell absorbing sponge border
    for (let y = 0; y < rows; y++) {
      const distY = Math.min(y, rows - 1 - y);
      for (let x = 0; x < cols; x++) {
        const distX = Math.min(x, cols - 1 - x);
        const edge = Math.min(distX, distY);
        const idx = y * cols + x;

        if (edge === 0) {
          this.damping[idx] = 0;
        } else if (edge < SPONGE_WIDTH) {
          this.damping[idx] =
            SPONGE_MIN_DAMPING +
            (INTERIOR_DAMPING - SPONGE_MIN_DAMPING) * (edge / SPONGE_WIDTH);
        } else {
          this.damping[idx] = INTERIOR_DAMPING;
        }
      }
    }

    this.fillNeutralWave();
    this.active = false;
    this.calmFrames = 0;
    this.prevPointer = null;
    this.allocateWaveTextureStorage();
  }

  private fillNeutralWave() {
    const rgba = this.waveRgba;
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 128;
      rgba[i + 1] = 128;
      rgba[i + 2] = 128;
      rgba[i + 3] = 0;
    }
    this.waveDirty = true;
  }

  private allocateWaveTextureStorage() {
    const gl = this.gl;
    if (!gl || this.glContextLost || !this.waveTexture) return;
    if (this.cols <= 0 || this.rows <= 0) return;

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.waveTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      this.cols,
      this.rows,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      this.waveRgba
    );
    this.waveDirty = false;
  }

  private uploadTextCanvas() {
    const gl = this.gl;
    if (!gl || this.glContextLost || !this.textTexture || !this.textCanvas) {
      return;
    }
    if (this.textCanvas.width <= 0 || this.textCanvas.height <= 0) return;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textTexture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      this.textCanvas
    );
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    this.hasTypographyTexture = true;
  }

  public updateTypography(snapshot: WordmarkLayoutSnapshot, rawDpr: number) {
    if (this.destroyed || typeof document === "undefined") return;
    if (snapshot.stageWidth <= 0 || snapshot.stageHeight <= 0) return;

    const dpr = Math.min(Math.max(rawDpr || 1, 1), 2);
    const cssW = Math.max(
      1,
      Math.round(snapshot.stageWidth + snapshot.bleedX * 2)
    );
    const cssH = Math.max(
      1,
      Math.round(snapshot.stageHeight + snapshot.bleedY * 2)
    );
    const backingW = Math.max(1, Math.round(cssW * dpr));
    const backingH = Math.max(1, Math.round(cssH * dpr));

    this.canvasCssW = cssW;
    this.canvasCssH = cssH;
    this.stageHeight = snapshot.stageHeight;

    if (this.canvas.width !== backingW || this.canvas.height !== backingH) {
      this.canvas.width = backingW;
      this.canvas.height = backingH;
    }
    if (this.gl && !this.glContextLost) {
      this.gl.viewport(0, 0, backingW, backingH);
    }

    const cellPx = snapshot.stageWidth >= 768 ? 4 : 4.5;
    const nextCols = clamp(Math.round(cssW / cellPx), 80, 360);
    const nextRows = clamp(Math.round(cssH / cellPx), 48, 140);
    if (nextCols !== this.cols || nextRows !== this.rows) {
      this.allocateGrid(nextCols, nextRows);
    }

    if (!this.textCanvas) {
      this.textCanvas = document.createElement("canvas");
      this.textCtx = this.textCanvas.getContext("2d");
    }
    const offscreen = this.textCanvas;
    const ctx = this.textCtx;
    if (!offscreen || !ctx) return;

    if (offscreen.width !== backingW || offscreen.height !== backingH) {
      offscreen.width = backingW;
      offscreen.height = backingH;
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    ctx.font = `${snapshot.fontWeight} ${snapshot.fontSize} ${snapshot.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        snapshot.letterSpacing;
    }

    const fontPx = parseFloat(snapshot.fontSize) || snapshot.stageHeight;
    const fullMetrics = ctx.measureText("FED-MIND");
    const ascent = fullMetrics.actualBoundingBoxAscent || fontPx * 0.72;
    const descent = fullMetrics.actualBoundingBoxDescent || fontPx * 0.16;

    for (const seg of snapshot.segments) {
      if (seg.width <= 0 || seg.height <= 0) continue;
      const centerX = snapshot.bleedX + seg.left + seg.width * 0.5;
      const centerY = snapshot.bleedY + seg.top + seg.height * 0.5;
      const baselineY = centerY + (ascent - descent) * 0.5;

      const grad = ctx.createLinearGradient(
        0,
        baselineY - ascent,
        0,
        baselineY + descent
      );

      if (seg.kind === "hyphen") {
        grad.addColorStop(0, "#0d9488");
        grad.addColorStop(0.65, "#0284c7");
        grad.addColorStop(1, "#38bdf8");
      } else {
        grad.addColorStop(0, "#0f172a");
        grad.addColorStop(0.36, "#0f293b");
        grad.addColorStop(0.76, "#0f766e");
        grad.addColorStop(1, "#0d9488");
      }

      ctx.fillStyle = grad;
      ctx.fillText(seg.text, centerX, baselineY);
    }

    ctx.restore();

    this.uploadTextCanvas();
    this.render();
  }

  public setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      this.cancelRaf();
      this.prevPointer = null;
    } else if (this.active && !this.destroyed) {
      this.lastFrameMs = performance.now();
      this.scheduleRaf();
    } else {
      this.render();
    }
  }

  public resetPointer() {
    this.prevPointer = null;
  }

  public onPointerMove(localX: number, localY: number, pointerType: string) {
    if (
      this.destroyed ||
      this.paused ||
      !this.webglReady ||
      this.cols <= 4 ||
      this.rows <= 4 ||
      this.canvasCssW <= 0 ||
      this.canvasCssH <= 0
    ) {
      return;
    }

    const gx = clamp((localX / this.canvasCssW) * (this.cols - 1), 2, this.cols - 3);
    const gy = clamp((localY / this.canvasCssH) * (this.rows - 1), 2, this.rows - 3);
    const isTouch = pointerType === "touch";

    if (!this.prevPointer) {
      this.prevPointer = { gx, gy };
      this.splatRipple(gx, gy, isTouch ? 0.32 : 0.42, 5.5);
      this.wake();
      return;
    }

    const dx = gx - this.prevPointer.gx;
    const dy = gy - this.prevPointer.gy;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.08) {
      return;
    }

    const steps = Math.min(14, Math.max(1, Math.ceil(dist / 1.5)));
    const speedFactor = clamp(dist / 8.0, 0.38, 1.0);
    const amp = ((isTouch ? 0.42 : 0.58) * speedFactor) / Math.sqrt(steps);

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      this.splatRipple(
        this.prevPointer.gx + dx * t,
        this.prevPointer.gy + dy * t,
        amp,
        5.5
      );
    }

    this.prevPointer.gx = gx;
    this.prevPointer.gy = gy;
    this.wake();
  }

  public onPointerDown(localX: number, localY: number, pointerType: string) {
    if (
      this.destroyed ||
      this.paused ||
      !this.webglReady ||
      this.cols <= 4 ||
      this.rows <= 4 ||
      this.canvasCssW <= 0 ||
      this.canvasCssH <= 0
    ) {
      return;
    }

    const gx = clamp((localX / this.canvasCssW) * (this.cols - 1), 2, this.cols - 3);
    const gy = clamp((localY / this.canvasCssH) * (this.rows - 1), 2, this.rows - 3);
    const isTouch = pointerType === "touch";

    this.splatRipple(gx, gy, isTouch ? 0.65 : 0.85, 6.5);
    this.prevPointer = { gx, gy };
    this.wake();
  }

  private splatRipple(cx: number, cy: number, amp: number, radius: number) {
    const cols = this.cols;
    const rows = this.rows;
    const minX = Math.max(2, Math.floor(cx - radius));
    const maxX = Math.min(cols - 3, Math.ceil(cx + radius));
    const minY = Math.max(2, Math.floor(cy - radius));
    const maxY = Math.min(rows - 3, Math.ceil(cy + radius));

    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      const rowOffset = y * cols;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d >= radius) continue;
        const t = 1 - d / radius;
        const w = t * t * (3 - 2 * t);
        const i = rowOffset + x;
        this.pressure[i] = clamp(this.pressure[i] + amp * w, -2.5, 2.5);
      }
    }
  }

  private stepWave(): boolean {
    const cols = this.cols;
    const rows = this.rows;
    const p = this.pressure;
    const v = this.pVel;
    const damp = this.damping;

    let maxV = 0;
    // Pass 1: Symplectic velocity update using 9-point isotropic Laplacian
    for (let y = 1; y < rows - 1; y++) {
      const ro = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = ro + x;
        const pi = p[i];
        const avg =
          (p[i - 1] + p[i + 1] + p[i - cols] + p[i + cols]) * 0.2 +
          (p[i - cols - 1] +
            p[i - cols + 1] +
            p[i + cols - 1] +
            p[i + cols + 1]) *
            0.05;

        let vi = v[i] + WAVE_DELTA * (avg - pi);
        vi -= 0.005 * WAVE_DELTA * pi;
        vi *= 1 - 0.012 * WAVE_DELTA;
        vi = clamp(vi, -3.0, 3.0);
        v[i] = vi;

        const absV = vi < 0 ? -vi : vi;
        if (absV > maxV) maxV = absV;
      }
    }

    let maxP = 0;
    // Pass 2: Symplectic pressure update + sponge damping
    for (let y = 1; y < rows - 1; y++) {
      const ro = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = ro + x;
        const pi = clamp((p[i] + WAVE_DELTA * v[i]) * damp[i], -2.5, 2.5);
        p[i] = pi;

        const absP = pi < 0 ? -pi : pi;
        if (absP > maxP) maxP = absP;
      }
    }

    if (maxP < SLEEP_PRESSURE && maxV < SLEEP_VEL) {
      this.calmFrames += 1;
      if (this.calmFrames >= CALM_FRAMES_TO_SLEEP) {
        this.pressure.fill(0);
        this.pVel.fill(0);
        this.fillNeutralWave();
        this.active = false;
        return false;
      }
    } else {
      this.calmFrames = 0;
    }

    return true;
  }

  private packWaveTexture() {
    const cols = this.cols;
    const rows = this.rows;
    const p = this.pressure;
    const rgba = this.waveRgba;

    for (let y = 1; y < rows - 1; y++) {
      const ro = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = ro + x;
        const dx = (p[i + 1] - p[i - 1]) * 0.5;
        const dy = (p[i + cols] - p[i - cols]) * 0.5;

        const idx = i * 4;
        rgba[idx] = Math.round((softSat(dx * 3.0) * 0.5 + 0.5) * 255);
        rgba[idx + 1] = Math.round((softSat(dy * 3.0) * 0.5 + 0.5) * 255);
        rgba[idx + 2] = Math.round((softSat(p[i] * 1.4) * 0.5 + 0.5) * 255);
        rgba[idx + 3] = Math.round(softSat(Math.hypot(dx, dy) * 3.6) * 255);
      }
    }

    this.waveDirty = true;
  }

  private wake() {
    this.active = true;
    this.calmFrames = 0;
    if (!this.paused && !this.destroyed && this.rafId === null) {
      this.lastFrameMs = performance.now();
      this.scheduleRaf();
    }
  }

  private scheduleRaf() {
    if (
      this.rafId === null &&
      this.active &&
      !this.paused &&
      !this.destroyed &&
      this.webglReady
    ) {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  private cancelRaf() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (nowMs: number) => {
    this.rafId = null;
    if (!this.active || this.paused || this.destroyed) return;

    const rawDelta = Math.max(0, nowMs - this.lastFrameMs);
    this.lastFrameMs = nowMs;
    const clampedDelta = Math.min(rawDelta, MAX_FRAME_DELTA_MS);

    this.accumulatorMs += clampedDelta;
    let substeps = 0;
    let stepped = false;

    while (this.accumulatorMs >= STEP_MS && substeps < MAX_SUBSTEPS) {
      this.accumulatorMs -= STEP_MS;
      substeps += 1;
      stepped = true;
      if (!this.stepWave()) {
        this.accumulatorMs = 0;
        break;
      }
    }

    if (stepped && this.active) {
      this.packWaveTexture();
    }

    this.render();

    if (this.active && !this.paused && !this.destroyed) {
      this.scheduleRaf();
    }
  };

  private render() {
    const gl = this.gl;
    if (
      !gl ||
      this.glContextLost ||
      !this.program ||
      !this.textTexture ||
      !this.waveTexture ||
      !this.hasTypographyTexture
    ) {
      return;
    }

    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textTexture);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.waveTexture);

    if (this.waveDirty && this.cols > 0 && this.rows > 0) {
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        this.cols,
        this.rows,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.waveRgba
      );
      this.waveDirty = false;
    }

    if (this.uResolutionLoc) {
      gl.uniform2f(this.uResolutionLoc, this.canvasCssW, this.canvasCssH);
    }
    if (this.uWaveTexelSizeLoc && this.cols > 0 && this.rows > 0) {
      gl.uniform2f(this.uWaveTexelSizeLoc, 1 / this.cols, 1 / this.rows);
    }
    if (this.uRefractPxLoc) {
      const refractPx = clamp(this.stageHeight * 0.27, 20.0, 52.0);
      gl.uniform1f(this.uRefractPxLoc, refractPx);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  public destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.active = false;
    this.cancelRaf();
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener(
      "webglcontextrestored",
      this.handleContextRestored
    );
    this.cleanupWebGL();
    this.textCanvas = null;
    this.textCtx = null;
  }
}
