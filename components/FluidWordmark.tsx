"use client";

import { useEffect, useRef, useState } from "react";
import {
  FluidWordmarkEngine,
  type WordmarkLayoutSnapshot,
} from "@/lib/fluid-wordmark";

const BLEED_X = 96;
const BLEED_Y = 80;

export function FluidWordmark() {
  const shellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const displayRef = useRef<HTMLSpanElement>(null);
  const fedRef = useRef<HTMLSpanElement>(null);
  const hyphenRef = useRef<HTMLSpanElement>(null);
  const mindRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FluidWordmarkEngine | null>(null);

  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const shellEl = shellRef.current;
    const stageEl = stageRef.current;
    const displayEl = displayRef.current;
    const fedEl = fedRef.current;
    const hyphenEl = hyphenRef.current;
    const mindEl = mindRef.current;
    const canvasEl = canvasRef.current;

    if (
      !shellEl ||
      !stageEl ||
      !displayEl ||
      !fedEl ||
      !hyphenEl ||
      !mindEl ||
      !canvasEl ||
      typeof window === "undefined"
    ) {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isOffscreen = false;
    let isTabHidden = document.visibilityState === "hidden";
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let listenersAttached = false;

    const syncPauseState = () => {
      engineRef.current?.setPaused(isOffscreen || isTabHidden);
    };

    const syncTypography = () => {
      const engine = engineRef.current;
      if (!engine) return;

      const stageRect = stageEl.getBoundingClientRect();
      if (stageRect.width <= 0 || stageRect.height <= 0) return;

      const computed = window.getComputedStyle(displayEl);
      const fedRect = fedEl.getBoundingClientRect();
      const hyphenRect = hyphenEl.getBoundingClientRect();
      const mindRect = mindEl.getBoundingClientRect();

      const snapshot: WordmarkLayoutSnapshot = {
        stageWidth: stageRect.width,
        stageHeight: stageRect.height,
        bleedX: BLEED_X,
        bleedY: BLEED_Y,
        fontWeight: computed.fontWeight || "800",
        fontSize: computed.fontSize || "140px",
        fontFamily: computed.fontFamily || "sans-serif",
        letterSpacing: computed.letterSpacing || "normal",
        segments: [
          {
            text: "FED",
            kind: "text",
            left: fedRect.left - stageRect.left,
            top: fedRect.top - stageRect.top,
            width: fedRect.width,
            height: fedRect.height,
          },
          {
            text: "-",
            kind: "hyphen",
            left: hyphenRect.left - stageRect.left,
            top: hyphenRect.top - stageRect.top,
            width: hyphenRect.width,
            height: hyphenRect.height,
          },
          {
            text: "MIND",
            kind: "text",
            left: mindRect.left - stageRect.left,
            top: mindRect.top - stageRect.top,
            width: mindRect.width,
            height: mindRect.height,
          },
        ],
      };

      engine.updateTypography(snapshot, window.devicePixelRatio || 1);
    };

    const isInsideExpandedCanvas = (
      clientX: number,
      clientY: number,
      rect: DOMRect
    ) =>
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;

    const handlePointerMove = (event: PointerEvent) => {
      const engine = engineRef.current;
      if (!engine || isOffscreen || isTabHidden) return;
      const rect = canvasEl.getBoundingClientRect();
      if (isInsideExpandedCanvas(event.clientX, event.clientY, rect)) {
        engine.onPointerMove(
          event.clientX - rect.left,
          event.clientY - rect.top,
          event.pointerType || "mouse"
        );
      } else {
        engine.resetPointer();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const engine = engineRef.current;
      if (!engine || isOffscreen || isTabHidden) return;
      const rect = canvasEl.getBoundingClientRect();
      if (isInsideExpandedCanvas(event.clientX, event.clientY, rect)) {
        engine.onPointerDown(
          event.clientX - rect.left,
          event.clientY - rect.top,
          event.pointerType || "mouse"
        );
      }
    };

    const handlePointerReset = () => {
      engineRef.current?.resetPointer();
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.visibilityState === "hidden";
      syncPauseState();
    };

    const handleFontsLoaded = () => {
      syncTypography();
    };

    const attachActiveObservers = () => {
      if (listenersAttached) return;
      listenersAttached = true;

      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("pointerdown", handlePointerDown, {
        passive: true,
      });
      window.addEventListener("blur", handlePointerReset);
      document.documentElement.addEventListener(
        "pointerleave",
        handlePointerReset
      );
      document.addEventListener("visibilitychange", handleVisibilityChange);

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => {
          syncTypography();
        });
        resizeObserver.observe(stageEl);
      }

      if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            const wasOffscreen = isOffscreen;
            isOffscreen = !entry.isIntersecting;
            syncPauseState();
            if (wasOffscreen && !isOffscreen) {
              syncTypography();
            }
          },
          { rootMargin: "250px" }
        );
        intersectionObserver.observe(shellEl);
      }

      if (document.fonts) {
        document.fonts.ready.then(() => {
          if (engineRef.current) {
            syncTypography();
          }
        });
        document.fonts.addEventListener("loadingdone", handleFontsLoaded);
      }
    };

    const detachActiveObservers = () => {
      if (!listenersAttached) return;
      listenersAttached = false;

      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("blur", handlePointerReset);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerReset
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (intersectionObserver) {
        intersectionObserver.disconnect();
        intersectionObserver = null;
      }
      if (document.fonts) {
        document.fonts.removeEventListener("loadingdone", handleFontsLoaded);
      }
    };

    const teardown = () => {
      detachActiveObservers();
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
      setWebglReady(false);
    };

    const boot = () => {
      if (engineRef.current) return;
      const engine = new FluidWordmarkEngine(canvasEl, {
        onWebGLReadyChange: (ready) => {
          setWebglReady(ready);
        },
      });
      engineRef.current = engine;
      attachActiveObservers();
      syncTypography();
      syncPauseState();
    };

    const syncMotionPreference = (prefersReduced: boolean) => {
      if (prefersReduced) {
        teardown();
      } else {
        boot();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      syncMotionPreference(event.matches);
    };

    syncMotionPreference(motionQuery.matches);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      teardown();
    };
  }, []);

  return (
    <div
      ref={shellRef}
      className="footer-wordmark-shell relative w-full py-4 sm:py-6 lg:py-8"
    >
      <div ref={stageRef} className="footer-wordmark-stage relative w-full">
        <span
          ref={displayRef}
          className={`fluid-wordmark-dom footer-wordmark-display inline-flex w-full items-baseline justify-center whitespace-nowrap font-display font-extrabold leading-[0.92] tracking-[-0.045em] select-none transition-opacity duration-300 ${
            webglReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <span ref={fedRef} className="footer-wordmark-text py-[0.05em]">
            FED
          </span>
          <span ref={hyphenRef} className="footer-wordmark-hyphen py-[0.05em]">
            -
          </span>
          <span
            ref={mindRef}
            className="footer-wordmark-text py-[0.05em] pr-[0.045em]"
          >
            MIND
          </span>
        </span>

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`fluid-wordmark-canvas pointer-events-none absolute -inset-x-24 -inset-y-20 block transition-opacity duration-300 ${
            webglReady ? "opacity-100" : "opacity-0"
          }`}
          style={{
            width: "calc(100% + 192px)",
            height: "calc(100% + 160px)",
          }}
        />
      </div>
    </div>
  );
}
