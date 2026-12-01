"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";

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

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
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
