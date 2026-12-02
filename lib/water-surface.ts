export type WaterSurfaceRenderMode = "webgl" | "canvas2d" | "none";

export interface WaterSurfaceOptions {
  onModeChange?: (mode: WaterSurfaceRenderMode) => void;
}

const STEP_MS = 1000 / 60;
const MAX_FRAME_DELTA_MS = 50;
const MAX_SUBSTEPS = 2;
const WAVE_C2 = 0.48;
const INTERIOR_DAMPING = 0.976;
const VEL_DAMPING = 0.962;
const WAVE_VISCOSITY = 0.09;
const SPONGE_WIDTH = 4;
const SPONGE_MIN_DAMPING = 0.84;
const CALM_THRESHOLD = 0.0007;
const CALM_FRAMES_TO_SLEEP = 6;
const TIME_WRAP_SECONDS = 6283.185307179586;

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

uniform sampler2D u_waveTex;
uniform vec2 u_resolution;
uniform vec2 u_texelSize;
uniform float u_dpr;
uniform float u_time;
uniform float u_scrollY;
uniform float u_scrollDrift;

vec4 overPremul(vec4 top, vec4 bottom) {
  return top + bottom * (1.0 - top.a);
}

vec4 sampleWaveSmooth(vec2 uv) {
  vec2 offset = u_texelSize * 0.55;
  vec4 c = texture2D(u_waveTex, uv) * 0.36;
  vec4 l = texture2D(u_waveTex, uv - vec2(offset.x, 0.0)) * 0.16;
  vec4 r = texture2D(u_waveTex, uv + vec2(offset.x, 0.0)) * 0.16;
  vec4 u = texture2D(u_waveTex, uv - vec2(0.0, offset.y)) * 0.16;
  vec4 d = texture2D(u_waveTex, uv + vec2(0.0, offset.y)) * 0.16;
  return c + l + r + u + d;
}

void main() {
  // CSS pixel coordinates from top-left
  vec2 cssPx = vec2(v_uv.x * u_resolution.x, v_uv.y * u_resolution.y);
  vec2 pagePx = vec2(cssPx.x, cssPx.y + u_scrollY);

  // Sample packed shallow-water simulation texture
  vec4 w = sampleWaveSmooth(v_uv);
  vec2 waveGrad = (w.rg - 0.5) * 2.0;
  float waveHeight = (w.b - 0.5) * 2.0;
  float waveCurv = w.a;

  // 3 ultra-slow, long-wavelength procedural swells for quiet ambient life
  vec2 p1Coord = pagePx * vec2(0.0022, 0.0017) + vec2(0.0, u_scrollDrift * 0.0014);
  float p1 = p1Coord.x + p1Coord.y + u_time * 0.26;
  float warp = sin(p1 * 0.63 + pagePx.y * 0.0011) * 0.45;

  vec2 p2Coord = pagePx * vec2(-0.0016, 0.0021) + vec2(u_scrollDrift * 0.0008, 0.0);
  float p2 = p2Coord.x + p2Coord.y + u_time * 0.20 + warp;

  vec2 p3Coord = pagePx * vec2(0.0011, -0.0014) - vec2(0.0, u_scrollDrift * 0.0009);
  float p3 = p3Coord.x + p3Coord.y + u_time * 0.14 - warp * 0.5;

  float s1 = sin(p1);
  float c1 = cos(p1);
  float s2 = sin(p2);
  float c2 = cos(p2);
  float s3 = sin(p3);
  float c3 = cos(p3);

  vec2 ambNormal =
    vec2(0.45, 0.35) * c1 +
    vec2(-0.34, 0.44) * c2 +
    vec2(0.24, -0.30) * c3;
  float ambHeight = s1 * 0.42 + s2 * 0.34 + s3 * 0.24;
  float ambCaustic = smoothstep(0.18, 0.95, 0.5 + 0.5 * (s1 * 0.55 + s2 * 0.45));

  // Combined normal: gentle breathing rest + responsive single-wave cursor wake
  vec2 totalNormal = ambNormal * 0.22 + waveGrad * 1.15;

  // Layer 1: Subtle ambient sunlit water caustic wash
  vec3 skyCaustic = vec3(0.220, 0.741, 0.973); // #38BDF8
  vec3 tealCaustic = vec3(0.051, 0.580, 0.533); // #0D9488
  float washMix = clamp(ambHeight * 0.5 + 0.5, 0.0, 1.0);
  vec3 ambientColor = mix(skyCaustic, tealCaustic, washMix * 0.38);
  float ambientAlpha = 0.015 + ambCaustic * 0.020;
  vec4 outColor = vec4(ambientColor * ambientAlpha, ambientAlpha);

  // Soft ambient daylight sheen along slow swell crests
  float ambientSheen = smoothstep(0.48, 0.98, ambHeight) * 0.050;
  outColor = overPremul(vec4(vec3(1.0) * ambientSheen, ambientSheen), outColor);

  // Layer 2: Submerged 28px clinical micro-dot grid, optically refracted
  vec2 refractedPx = pagePx + totalNormal * 10.5;
  vec2 cell = fract(refractedPx / 28.0) * 28.0;
  float distToDot = length(cell - vec2(1.5, 1.5));
  float aa = 0.65 / max(u_dpr, 1.0);
  float dotMask = 1.0 - smoothstep(1.05 - aa, 1.05 + aa, distToDot);

  float waveEnergy = clamp(length(waveGrad) * 1.35 + waveCurv * 0.75, 0.0, 1.0);
  vec3 slateDot = vec3(0.580, 0.639, 0.722); // #94A3B8
  vec3 dotColor = mix(slateDot, tealCaustic, waveEnergy * 0.68);
  float dotAlpha = dotMask * mix(0.22, 0.37, waveEnergy);
  outColor = overPremul(vec4(dotColor * dotAlpha, dotAlpha), outColor);

  // Layer 3: Interactive cursor wave shadowed trough face + caustic focus rim
  vec2 gradToLight = normalize(vec2(0.55, 0.83));
  float slopeLight = dot(waveGrad, gradToLight);
  float shadowFace = max(0.0, -slopeLight);
  float troughAlpha = clamp(shadowFace * 0.14 + waveCurv * 0.065, 0.0, 0.155);
  vec3 troughColor = mix(vec3(0.059, 0.463, 0.431), skyCaustic, 0.28);
  outColor = overPremul(vec4(troughColor * troughAlpha, troughAlpha), outColor);

  // Layer 4: Crisp sunlit specular highlight riding on wave crest top-left sunlit face
  float litFace = max(0.0, slopeLight);
  float spec = pow(clamp(litFace * 1.25, 0.0, 1.0), 1.45);
  float specAlpha = clamp(spec * 0.46 + waveCurv * 0.10, 0.0, 0.48);
  outColor = overPremul(vec4(vec3(1.0) * specAlpha, specAlpha), outColor);

  gl_FragColor = outColor;
}
`;

function softSat(value: number): number {
  return value / (1 + Math.abs(value));
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export class WaterSurfaceEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly onModeChange?: (mode: WaterSurfaceRenderMode) => void;

  private mode: WaterSurfaceRenderMode = "none";
  private cssWidth = 0;
  private cssHeight = 0;
  private dpr = 1;

  // Wave simulation buffers
  private cols = 0;
  private rows = 0;
  private prev = new Float32Array(0);
  private curr = new Float32Array(0);
  private next = new Float32Array(0);
  private damping = new Float32Array(0);
  private rgba = new Uint8Array(0);

  // Simulation lifecycle & timing
  private simActive = false;
  private textureDirty = false;
  private calmFrames = 0;
  private accumulatorMs = 0;
  private elapsedSeconds = 0;
  private lastFrameMs = 0;
  private rafId: number | null = null;
  private running = false;
  private destroyed = false;

  // Pointer & scroll state
  private prevPointer: { gx: number; gy: number } | null = null;
  private targetScrollY = 0;
  private currentScrollY = 0;
  private scrollDrift = 0;

  // WebGL resources
  private gl: WebGLRenderingContext | null = null;
  private glContextLost = false;
  private program: WebGLProgram | null = null;
  private vertexShader: WebGLShader | null = null;
  private fragmentShader: WebGLShader | null = null;
  private vertexBuffer: WebGLBuffer | null = null;
  private waveTexture: WebGLTexture | null = null;
  private uResolutionLoc: WebGLUniformLocation | null = null;
  private uTexelSizeLoc: WebGLUniformLocation | null = null;
  private uDprLoc: WebGLUniformLocation | null = null;
  private uTimeLoc: WebGLUniformLocation | null = null;
  private uScrollYLoc: WebGLUniformLocation | null = null;
  private uScrollDriftLoc: WebGLUniformLocation | null = null;
  private uWaveTexLoc: WebGLUniformLocation | null = null;

  // Canvas 2D fallback resources
  private ctx2d: CanvasRenderingContext2D | null = null;
  private offscreenCanvas: HTMLCanvasElement | null = null;
  private offscreenCtx: CanvasRenderingContext2D | null = null;
  private offscreenImageData: ImageData | null = null;

  constructor(canvas: HTMLCanvasElement, options?: WaterSurfaceOptions) {
    this.canvas = canvas;
    this.onModeChange = options?.onModeChange;
    this.initRenderer();
  }

  private setMode(nextMode: WaterSurfaceRenderMode) {
    if (this.mode !== nextMode) {
      this.mode = nextMode;
      this.onModeChange?.(nextMode);
    }
  }

  private initRenderer() {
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
      this.setMode("webgl");
      return;
    }

    // Fallback to Canvas 2D if WebGL is unavailable or shader compilation fails
    this.cleanupWebGL();
    const ctx2d = this.canvas.getContext("2d", { alpha: true });
    if (ctx2d) {
      this.ctx2d = ctx2d;
      this.setMode("canvas2d");
      return;
    }

    this.setMode("none");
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
    const texture = gl.createTexture();
    if (!buffer || !texture) {
      if (buffer) gl.deleteBuffer(buffer);
      if (texture) gl.deleteTexture(texture);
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
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return false;
    }

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, texture);
    // NPOT-safe texture parameters required by WebGL 1.0
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.vertexShader = vert;
    this.fragmentShader = frag;
    this.program = program;
    this.vertexBuffer = buffer;
    this.waveTexture = texture;

    this.uResolutionLoc = gl.getUniformLocation(program, "u_resolution");
    this.uTexelSizeLoc = gl.getUniformLocation(program, "u_texelSize");
    this.uDprLoc = gl.getUniformLocation(program, "u_dpr");
    this.uTimeLoc = gl.getUniformLocation(program, "u_time");
    this.uScrollYLoc = gl.getUniformLocation(program, "u_scrollY");
    this.uScrollDriftLoc = gl.getUniformLocation(program, "u_scrollDrift");
    this.uWaveTexLoc = gl.getUniformLocation(program, "u_waveTex");

    if (this.uWaveTexLoc) {
      gl.uniform1i(this.uWaveTexLoc, 0);
    }

    return true;
  }

  private cleanupWebGL() {
    const gl = this.gl;
    if (gl) {
      if (this.waveTexture) gl.deleteTexture(this.waveTexture);
      if (this.vertexBuffer) gl.deleteBuffer(this.vertexBuffer);
      if (this.program) gl.deleteProgram(this.program);
      if (this.vertexShader) gl.deleteShader(this.vertexShader);
      if (this.fragmentShader) gl.deleteShader(this.fragmentShader);
    }
    this.waveTexture = null;
    this.vertexBuffer = null;
    this.program = null;
    this.vertexShader = null;
    this.fragmentShader = null;
    this.uResolutionLoc = null;
    this.uTexelSizeLoc = null;
    this.uDprLoc = null;
    this.uTimeLoc = null;
    this.uScrollYLoc = null;
    this.uScrollDriftLoc = null;
    this.uWaveTexLoc = null;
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
      this.allocateTextureStorage();
      this.setMode("webgl");
      if (this.running && !this.destroyed) {
        this.lastFrameMs = performance.now();
        this.scheduleRaf();
      }
    }
  };

  public resize(cssWidth: number, cssHeight: number, rawDpr: number) {
    if (this.destroyed) return;
    const width = Math.max(1, Math.round(cssWidth));
    const height = Math.max(1, Math.round(cssHeight));
    const dpr = Math.min(Math.max(rawDpr || 1, 1), 2);

    this.cssWidth = width;
    this.cssHeight = height;
    this.dpr = dpr;

    const backingW = Math.max(1, Math.round(width * dpr));
    const backingH = Math.max(1, Math.round(height * dpr));

    if (this.canvas.width !== backingW || this.canvas.height !== backingH) {
      this.canvas.width = backingW;
      this.canvas.height = backingH;
    }

    if (this.gl && !this.glContextLost) {
      this.gl.viewport(0, 0, backingW, backingH);
    }

    // Square cells in CSS pixel space
    const targetMax = width >= 1024 ? 160 : 108;
    const maxDim = Math.max(width, height, 1);
    const cellSize = maxDim / targetMax;
    const nextCols = Math.max(32, Math.round(width / cellSize));
    const nextRows = Math.max(32, Math.round(height / cellSize));

    if (nextCols !== this.cols || nextRows !== this.rows) {
      this.allocateSimulationGrid(nextCols, nextRows);
    }
  }

  private allocateSimulationGrid(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
    const size = cols * rows;

    this.prev = new Float32Array(size);
    this.curr = new Float32Array(size);
    this.next = new Float32Array(size);
    this.damping = new Float32Array(size);
    this.rgba = new Uint8Array(size * 4);

    // Build 4-cell absorbing sponge boundary damping map
    for (let y = 0; y < rows; y++) {
      const distY = Math.min(y, rows - 1 - y);
      for (let x = 0; x < cols; x++) {
        const distX = Math.min(x, cols - 1 - x);
        const edgeDist = Math.min(distX, distY);
        const idx = y * cols + x;

        if (edgeDist === 0) {
          this.damping[idx] = 0;
        } else if (edgeDist <= SPONGE_WIDTH) {
          const t = edgeDist / SPONGE_WIDTH;
          this.damping[idx] =
            SPONGE_MIN_DAMPING + (INTERIOR_DAMPING - SPONGE_MIN_DAMPING) * t;
        } else {
          this.damping[idx] = INTERIOR_DAMPING;
        }
      }
    }

    this.fillNeutralRgba();
    this.simActive = false;
    this.calmFrames = 0;
    this.prevPointer = null;
    this.allocateTextureStorage();

    if (this.mode === "canvas2d") {
      this.setupCanvas2DOffscreen();
    }
  }

  private fillNeutralRgba() {
    const rgba = this.rgba;
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 128;
      rgba[i + 1] = 128;
      rgba[i + 2] = 128;
      rgba[i + 3] = 0;
    }
    this.textureDirty = true;
  }

  private allocateTextureStorage() {
    if (!this.gl || this.glContextLost || !this.waveTexture) return;
    if (this.cols <= 0 || this.rows <= 0) return;

    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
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
      this.rgba
    );
    this.textureDirty = false;
  }

  private setupCanvas2DOffscreen() {
    if (typeof document === "undefined" || this.cols <= 0 || this.rows <= 0) {
      return;
    }
    if (!this.offscreenCanvas) {
      this.offscreenCanvas = document.createElement("canvas");
    }
    this.offscreenCanvas.width = this.cols;
    this.offscreenCanvas.height = this.rows;
    this.offscreenCtx = this.offscreenCanvas.getContext("2d");
    this.offscreenImageData = this.offscreenCtx
      ? this.offscreenCtx.createImageData(this.cols, this.rows)
      : null;
  }

  public setScrollY(y: number) {
    this.targetScrollY = y;
  }

  public resetPointer() {
    this.prevPointer = null;
  }

  public onPointerMove(clientX: number, clientY: number, pointerType: string) {
    if (this.destroyed || this.cols <= 2 || this.rows <= 2) return;
    if (this.cssWidth <= 0 || this.cssHeight <= 0) return;

    const gx = clamp((clientX / this.cssWidth) * (this.cols - 1), 1, this.cols - 2);
    const gy = clamp((clientY / this.cssHeight) * (this.rows - 1), 1, this.rows - 2);

    const isTouch = pointerType === "touch";
    if (!this.prevPointer) {
      this.prevPointer = { gx, gy };
      this.stampGaussian(gx, gy, isTouch ? -0.10 : -0.09, 1.8, 5);
      this.wakeSimulation();
      return;
    }

    const dx = gx - this.prevPointer.gx;
    const dy = gy - this.prevPointer.gy;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.08) {
      return;
    }

    const steps = Math.min(12, Math.max(1, Math.ceil(dist)));
    const speedFactor = clamp(dist / 6.5, 0.25, 1.0);
    const baseAmp = isTouch ? 0.20 : 0.28;
    const stampStrength =
      -Math.min(0.32, baseAmp * speedFactor) / Math.sqrt(steps);

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      this.stampGaussian(
        this.prevPointer.gx + dx * t,
        this.prevPointer.gy + dy * t,
        stampStrength,
        1.8,
        5
      );
    }

    this.prevPointer.gx = gx;
    this.prevPointer.gy = gy;
    this.wakeSimulation();
  }

  public onPointerDown(clientX: number, clientY: number, pointerType: string) {
    if (this.destroyed || this.cols <= 2 || this.rows <= 2) return;
    if (this.cssWidth <= 0 || this.cssHeight <= 0) return;

    const gx = clamp((clientX / this.cssWidth) * (this.cols - 1), 1, this.cols - 2);
    const gy = clamp((clientY / this.cssHeight) * (this.rows - 1), 1, this.rows - 2);
    const isTouch = pointerType === "touch";

    this.stampGaussian(gx, gy, isTouch ? -0.58 : -0.78, 2.0, 5);
    this.prevPointer = { gx, gy };
    this.wakeSimulation();
  }

  private wakeSimulation() {
    this.simActive = true;
    this.calmFrames = 0;
  }

  private stampGaussian(
    cx: number,
    cy: number,
    amplitude: number,
    sigma: number,
    radius: number
  ) {
    const cols = this.cols;
    const rows = this.rows;
    const minX = Math.max(1, Math.floor(cx - radius));
    const maxX = Math.min(cols - 2, Math.ceil(cx + radius));
    const minY = Math.max(1, Math.floor(cy - radius));
    const maxY = Math.min(rows - 2, Math.ceil(cy + radius));
    const invTwoSigmaSq = 1 / (2 * sigma * sigma);

    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      const rowOffset = y * cols;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const r2 = dx * dx + dy * dy;
        if (r2 > radius * radius) continue;
        const idx = rowOffset + x;
        const weight = Math.exp(-r2 * invTwoSigmaSq);
        this.curr[idx] = clamp(this.curr[idx] + amplitude * weight, -1.2, 1.2);
        this.prev[idx] = clamp(this.prev[idx] + amplitude * weight, -1.2, 1.2);
      }
    }
  }

  private stepSimulation(): boolean {
    const cols = this.cols;
    const rows = this.rows;
    const prev = this.prev;
    const curr = this.curr;
    const next = this.next;
    const damping = this.damping;

    let maxAbs = 0;

    for (let y = 1; y < rows - 1; y++) {
      const rowOffset = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = rowOffset + x;
        const avgC =
          (curr[i - 1] + curr[i + 1] + curr[i - cols] + curr[i + cols]) * 0.2 +
          (curr[i - cols - 1] +
            curr[i - cols + 1] +
            curr[i + cols - 1] +
            curr[i + cols + 1]) *
          0.05;
        const avgP =
          (prev[i - 1] + prev[i + 1] + prev[i - cols] + prev[i + cols]) * 0.2 +
          (prev[i - cols - 1] +
            prev[i - cols + 1] +
            prev[i + cols - 1] +
            prev[i + cols + 1]) *
          0.05;

        const d = damping[i];
        const lapC = avgC - curr[i];
        const lapVel = lapC - d * (avgP - prev[i]);
        let val =
          d *
          (curr[i] +
            VEL_DAMPING * (curr[i] - d * prev[i]) +
            WAVE_C2 * lapC +
            WAVE_VISCOSITY * lapVel);
        if (val > 1.2) val = 1.2;
        else if (val < -1.2) val = -1.2;

        next[i] = val;
        const absVal = val < 0 ? -val : val;
        if (absVal > maxAbs) {
          maxAbs = absVal;
        }
      }
    }

    // Rotate buffers without allocations
    this.prev = curr;
    this.curr = next;
    this.next = prev;

    if (maxAbs < CALM_THRESHOLD) {
      this.calmFrames += 1;
      if (this.calmFrames >= CALM_FRAMES_TO_SLEEP) {
        this.prev.fill(0);
        this.curr.fill(0);
        this.next.fill(0);
        this.fillNeutralRgba();
        this.simActive = false;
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
    const curr = this.curr;
    const rgba = this.rgba;

    for (let y = 1; y < rows - 1; y++) {
      const rowOffset = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = rowOffset + x;
        const dx = (curr[i + 1] - curr[i - 1]) * 0.5;
        const dy = (curr[i + cols] - curr[i - cols]) * 0.5;
        const avg =
          (curr[i - 1] + curr[i + 1] + curr[i - cols] + curr[i + cols]) * 0.2 +
          (curr[i - cols - 1] +
            curr[i - cols + 1] +
            curr[i + cols - 1] +
            curr[i + cols + 1]) *
          0.05;
        const curv = Math.abs(curr[i] - avg);

        const p = i * 4;
        rgba[p] = Math.round((softSat(dx * 7.2) * 0.5 + 0.5) * 255);
        rgba[p + 1] = Math.round((softSat(dy * 7.2) * 0.5 + 0.5) * 255);
        rgba[p + 2] = Math.round((softSat(curr[i] * 2.2) * 0.5 + 0.5) * 255);
        rgba[p + 3] = Math.round(softSat(curv * 9.0) * 255);
      }
    }

    this.textureDirty = true;
  }

  public start() {
    if (this.destroyed || this.running || this.mode === "none") return;
    this.running = true;
    this.lastFrameMs = performance.now();
    this.scheduleRaf();
  }

  public stop() {
    this.running = false;
    this.cancelRaf();
  }

  public clear() {
    if (this.ctx2d) {
      this.ctx2d.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (this.gl && !this.glContextLost) {
      this.gl.clearColor(0, 0, 0, 0);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    }
  }

  public destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stop();
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener(
      "webglcontextrestored",
      this.handleContextRestored
    );
    this.cleanupWebGL();
    this.ctx2d = null;
    this.offscreenCanvas = null;
    this.offscreenCtx = null;
    this.offscreenImageData = null;
  }

  private scheduleRaf() {
    if (this.rafId === null && this.running && !this.destroyed) {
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
    if (!this.running || this.destroyed) return;

    const rawDelta = Math.max(0, nowMs - this.lastFrameMs);
    this.lastFrameMs = nowMs;
    const clampedDelta = Math.min(rawDelta, MAX_FRAME_DELTA_MS);

    this.elapsedSeconds =
      (this.elapsedSeconds + clampedDelta * 0.001) % TIME_WRAP_SECONDS;

    // Integrate damped scroll momentum into gentle ambient drift
    const scrollDelta = this.targetScrollY - this.currentScrollY;
    this.currentScrollY += scrollDelta * 0.25;
    this.scrollDrift =
      (this.scrollDrift + scrollDelta * 0.25 + clampedDelta * 0.003) % 10000;

    if (this.simActive) {
      this.accumulatorMs += clampedDelta;
      let substeps = 0;
      let stepped = false;
      while (this.accumulatorMs >= STEP_MS && substeps < MAX_SUBSTEPS) {
        this.accumulatorMs -= STEP_MS;
        substeps += 1;
        stepped = true;
        if (!this.stepSimulation()) {
          this.accumulatorMs = 0;
          break;
        }
      }
      if (stepped && this.simActive) {
        this.packWaveTexture();
      }
    } else {
      this.accumulatorMs = 0;
    }

    if (this.mode === "webgl") {
      this.renderWebGL();
    } else if (this.mode === "canvas2d") {
      this.renderCanvas2D();
    }

    this.scheduleRaf();
  };

  private renderWebGL() {
    const gl = this.gl;
    if (!gl || this.glContextLost || !this.program || !this.waveTexture) return;

    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.waveTexture);

    if (this.textureDirty && this.cols > 0 && this.rows > 0) {
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        this.cols,
        this.rows,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.rgba
      );
      this.textureDirty = false;
    }

    if (this.uResolutionLoc) {
      gl.uniform2f(this.uResolutionLoc, this.cssWidth, this.cssHeight);
    }
    if (this.uTexelSizeLoc && this.cols > 0 && this.rows > 0) {
      gl.uniform2f(this.uTexelSizeLoc, 1 / this.cols, 1 / this.rows);
    }
    if (this.uDprLoc) {
      gl.uniform1f(this.uDprLoc, this.dpr);
    }
    if (this.uTimeLoc) {
      gl.uniform1f(this.uTimeLoc, this.elapsedSeconds);
    }
    if (this.uScrollYLoc) {
      gl.uniform1f(this.uScrollYLoc, this.targetScrollY);
    }
    if (this.uScrollDriftLoc) {
      gl.uniform1f(this.uScrollDriftLoc, this.scrollDrift);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private renderCanvas2D() {
    const ctx = this.ctx2d;
    if (!ctx) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle breathing ambient wash
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedSeconds * 0.24);
    const grad = ctx.createRadialGradient(
      w * (0.35 + 0.1 * Math.cos(this.elapsedSeconds * 0.12)),
      h * (0.35 + 0.08 * Math.sin(this.elapsedSeconds * 0.10)),
      0,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    grad.addColorStop(0, `rgba(56, 189, 248, ${(0.012 + pulse * 0.009).toFixed(4)})`);
    grad.addColorStop(0.6, `rgba(13, 148, 136, ${(0.009 + (1 - pulse) * 0.007).toFixed(4)})`);
    grad.addColorStop(1, "rgba(248, 250, 252, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (
      !this.simActive ||
      !this.offscreenCanvas ||
      !this.offscreenCtx ||
      !this.offscreenImageData
    ) {
      return;
    }

    const pixels = this.offscreenImageData.data;
    const rgba = this.rgba;
    for (let i = 0; i < rgba.length; i += 4) {
      const gradX = (rgba[i] - 128) / 128;
      const gradY = (rgba[i + 1] - 128) / 128;
      const curvNorm = rgba[i + 3] / 255;
      const slopeLight = gradX * 0.55 + gradY * 0.83;

      if (slopeLight < -0.025) {
        const alpha = Math.min(
          34,
          Math.round(-slopeLight * 38 + curvNorm * 14)
        );
        pixels[i] = 15;
        pixels[i + 1] = 118;
        pixels[i + 2] = 110;
        pixels[i + 3] = alpha;
      } else if (slopeLight > 0.025 || curvNorm > 0.05) {
        const alpha = Math.min(
          115,
          Math.round(Math.max(0, slopeLight) * 105 + curvNorm * 28)
        );
        pixels[i] = 255;
        pixels[i + 1] = 255;
        pixels[i + 2] = 255;
        pixels[i + 3] = alpha;
      } else {
        pixels[i + 3] = 0;
      }
    }

    this.offscreenCtx.putImageData(this.offscreenImageData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(this.offscreenCanvas, 0, 0, w, h);
    ctx.restore();
  }
}
