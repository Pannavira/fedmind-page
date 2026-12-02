"use client";

import { useEffect, useRef, useState } from "react";
import {
  WaterSurfaceEngine,
  type WaterSurfaceRenderMode,
} from "@/lib/water-surface";

export function WaterSurfaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<WaterSurfaceEngine | null>(null);
  const [renderMode, setRenderMode] =
    useState<WaterSurfaceRenderMode>("none");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    let lastMeasuredWidth = window.innerWidth;
    let lastMeasuredHeight = window.innerHeight;
    let listenersAttached = false;

    const handlePointerMove = (event: PointerEvent) => {
      engineRef.current?.onPointerMove(
        event.clientX,
        event.clientY,
        event.pointerType || "mouse"
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      engineRef.current?.onPointerDown(
        event.clientX,
        event.clientY,
        event.pointerType || "mouse"
      );
    };

    const handlePointerReset = () => {
      engineRef.current?.resetPointer();
    };

    const handleScroll = () => {
      engineRef.current?.setScrollY(window.scrollY);
    };

    const handleVisibilityChange = () => {
      const engine = engineRef.current;
      if (!engine) return;
      if (document.visibilityState === "hidden") {
        engine.stop();
      } else {
        engine.setScrollY(window.scrollY);
        engine.start();
      }
    };

    const handleResize = () => {
      const engine = engineRef.current;
      if (!engine) return;

      const nextW = window.innerWidth;
      const nextH = window.innerHeight;

      // Ignore minor mobile URL-bar height jitter on coarse pointers
      if (
        coarsePointerQuery.matches &&
        nextW === lastMeasuredWidth &&
        Math.abs(nextH - lastMeasuredHeight) < 120
      ) {
        return;
      }

      lastMeasuredWidth = nextW;
      lastMeasuredHeight = nextH;
      engine.resize(nextW, nextH, window.devicePixelRatio || 1);
    };

    const attachListeners = () => {
      if (listenersAttached) return;
      listenersAttached = true;
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("pointerdown", handlePointerDown, {
        passive: true,
      });
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("blur", handlePointerReset);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      document.documentElement.addEventListener(
        "pointerleave",
        handlePointerReset
      );
    };

    const detachListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("blur", handlePointerReset);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerReset
      );
    };

    const teardownEngine = () => {
      detachListeners();
      if (engineRef.current) {
        engineRef.current.clear();
        engineRef.current.destroy();
        engineRef.current = null;
      }
      setRenderMode("none");
    };

    const bootEngine = () => {
      if (engineRef.current) return;
      lastMeasuredWidth = window.innerWidth;
      lastMeasuredHeight = window.innerHeight;

      const engine = new WaterSurfaceEngine(canvas, {
        onModeChange: (mode) => {
          setRenderMode(mode);
        },
      });
      engineRef.current = engine;
      engine.resize(
        lastMeasuredWidth,
        lastMeasuredHeight,
        window.devicePixelRatio || 1
      );
      engine.setScrollY(window.scrollY);

      attachListeners();
      if (document.visibilityState !== "hidden") {
        engine.start();
      }
    };

    const syncMotionPreference = (prefersReduced: boolean) => {
      setReducedMotion(prefersReduced);
      if (prefersReduced) {
        teardownEngine();
      } else {
        bootEngine();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      syncMotionPreference(event.matches);
    };

    syncMotionPreference(motionQuery.matches);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      teardownEngine();
    };
  }, []);

  const webglActive = !reducedMotion && renderMode === "webgl";
  const canvasVisible = !reducedMotion && renderMode !== "none";

  return (
    <div
      aria-hidden="true"
      className="water-surface-layer pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Static clinical dot grid for SSR, prefers-reduced-motion, and Canvas 2D fallback */}
      <div
        className={`clinical-grid-bg absolute inset-0 transition-opacity duration-500 ${
          webglActive ? "opacity-0" : "opacity-65"
        }`}
      />
      <canvas
        ref={canvasRef}
        className={`block h-full w-full transition-opacity duration-500 ${
          !canvasVisible
            ? "opacity-0"
            : webglActive
              ? "opacity-100"
              : "opacity-85"
        }`}
      />
    </div>
  );
}
