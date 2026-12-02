"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import type Lenis from "lenis";
import type { LenisOptions } from "lenis";
import { ReactLenis, useLenis } from "lenis/react";

const LENIS_OPTIONS: LenisOptions = {
  lerp: 0.095,
  smoothWheel: true,
  wheelMultiplier: 1,
  allowNestedScroll: true,
  respectReducedMotion: true,
};

/**
 * Scroll the page smoothly via the active Lenis instance when available,
 * falling back to native window.scrollTo with reduced-motion support.
 */
export function scrollPageTo(
  lenis: Lenis | undefined,
  top: number,
  options?: { immediate?: boolean; onComplete?: () => void }
) {
  if (lenis) {
    lenis.scrollTo(top, options);
    return;
  }

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top,
    behavior: prefersReduced || options?.immediate ? "auto" : "smooth",
  });
  options?.onComplete?.();
}

export type AmbientGlowTone = "teal" | "sky" | "indigo";

const AMBIENT_GLOW_GRADIENTS: Record<AmbientGlowTone, string> = {
  teal: "radial-gradient(circle closest-side, rgb(153 246 228 / 0.34) 0%, transparent 100%)",
  sky: "radial-gradient(circle closest-side, rgb(186 230 253 / 0.38) 0%, transparent 100%)",
  indigo: "radial-gradient(circle closest-side, rgb(199 210 254 / 0.34) 0%, transparent 100%)",
};

const AMBIENT_GLOW_TONES: AmbientGlowTone[] = ["teal", "sky", "indigo"];

/**
 * Pure radial-gradient ambient glow that crossfades tone via compositor opacity
 * without triggering expensive CSS blur filter repaints on scroll.
 */
export function AmbientRadialGlow({
  activeTone,
  className = "",
}: {
  activeTone: AmbientGlowTone;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      {AMBIENT_GLOW_TONES.map((tone) => (
        <span
          key={tone}
          className={`absolute inset-0 rounded-full transition-opacity duration-700 ${activeTone === tone ? "opacity-100" : "opacity-0"
            }`}
          style={{ background: AMBIENT_GLOW_GRADIENTS[tone] }}
        />
      ))}
    </div>
  );
}

/**
 * Intercepts same-page #hash links cleanly so Lenis glides to targets
 * without the 1-frame native browser jump before RAF catches up.
 */
function LenisAnchorBridge() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") ?? "";
      if (!rawHref.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname
      ) {
        return;
      }

      if (rawHref === "#" || rawHref === "#top") {
        event.preventDefault();
        if (window.location.hash) {
          window.history.pushState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`
          );
        }
        lenis.scrollTo(0);
        return;
      }

      const id = decodeURIComponent(rawHref.slice(1));
      const destination = document.getElementById(id);
      if (!destination) return;

      event.preventDefault();
      if (window.location.hash !== rawHref) {
        window.history.pushState(null, "", rawHref);
      }
      lenis.scrollTo(destination, {
        onComplete: () => {
          if (destination.hasAttribute("tabindex")) {
            destination.focus({ preventScroll: true });
          }
        },
      });
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, [lenis]);

  return null;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Conditionally load Popover polyfill only when native support is absent
    if (
      typeof window !== "undefined" &&
      typeof HTMLElement !== "undefined" &&
      !Object.hasOwn(HTMLElement.prototype, "popover")
    ) {
      import("@oddbird/popover-polyfill").catch(() => {
        // Progressive enhancement fallback already handled in CSS
      });
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={LENIS_OPTIONS}>
        <LenisAnchorBridge />
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Progressive-enhancement scroll reveal:
 * Always renders at opacity: 1 in SSR and initial paint so sections can never
 * get stuck blank white if JS is delayed, blocked, or scrolled via hash links.
 * Below-the-fold elements smoothly animate in on the compositor when scrolled into view.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 14,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      return;
    }

    // Only animate elements that start strictly below the current viewport
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      return;
    }

    let hasAnimated = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            observer.disconnect();
            if (typeof el.animate === "function") {
              el.animate(
                [
                  { opacity: 0.15, transform: `translateY(${y}px)` },
                  { opacity: 1, transform: "translateY(0px)" },
                ],
                {
                  duration: 460,
                  delay: Math.round(delay * 1000),
                  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                  fill: "backwards",
                }
              );
            }
          }
        }
      },
      { threshold: 0.04 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
