"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { GITHUB_RELEASES_URL, NAV_ITEMS } from "@/lib/fedmind-data";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId: number | null = null;
    const syncScrolled = () => {
      frameId = null;
      const next = window.scrollY > 14;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(syncScrolled);
      }
    };
    syncScrolled();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => b.intersectionRatio - a.intersectionRatio
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.01, 0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const menuEl = mobileMenuRef.current;
    if (!menuEl) return;

    const handleToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      setMobileOpen(toggleEvent.newState === "open");
    };

    menuEl.addEventListener("toggle", handleToggle);
    return () => menuEl.removeEventListener("toggle", handleToggle);
  }, []);

  const closeMobileMenu = () => {
    const menuEl = mobileMenuRef.current;
    if (menuEl && typeof menuEl.hidePopover === "function") {
      try {
        menuEl.hidePopover();
      } catch {
        // Already closed
      }
    }
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled
          ? "bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.12)]"
          : "bg-[#F8FAFC]/85 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <a
          href="#"
          aria-label="FED-MIND — Kembali ke atas"
          className="shrink-0 rounded-lg py-1"
        >
          <BrandLogo />
        </a>

        {/* Single semantic navigation landmark */}
        <nav aria-label="Utama" className="flex items-center gap-2 lg:gap-6">
          {/* Desktop inline navigation links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "text-teal-800 bg-teal-50/80"
                        : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-100/80"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3.5 -bottom-[1px] h-0.5 rounded-full bg-teal-600"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Desktop CTA Button */}
          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-700/20 transition-all hover:bg-[#0F766E] hover:shadow-md hover:shadow-teal-700/25 active:scale-[0.98] sm:inline-flex"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Unduh Aplikasi</span>
          </a>

          {/* Mobile Popover Menu Button */}
          <button
            type="button"
            popoverTarget="fedmind-mobile-nav"
            popoverTargetAction="toggle"
            aria-controls="fedmind-mobile-nav"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-[#0F172A] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          {/* Native Popover Mobile Drawer */}
          <div
            ref={mobileMenuRef}
            id="fedmind-mobile-nav"
            popover="auto"
            className="fedmind-popover fixed inset-x-4 top-[74px] m-0 w-[calc(100%-2rem)] max-w-md ml-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xl shadow-slate-900/10 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={closeMobileMenu}
                      aria-current={isActive ? "location" : undefined}
                      className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-teal-50 text-teal-800 border-l-[3px] border-teal-600"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#0F172A]"
                      }`}
                    >
                      <span>{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobileMenu}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0F766E]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Unduh Aplikasi (.APK)</span>
              </a>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
