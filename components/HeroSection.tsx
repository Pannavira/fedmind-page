"use client";

import { Caveat } from "next/font/google";
import {
  ArrowRight,
  Cpu,
  Download,
  ExternalLink,
  Lock,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { motion } from "framer-motion";
import { GITHUB_RELEASES_URL } from "@/lib/fedmind-data";
import { MobileAppMockup } from "./MobileAppMockup";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  fallback: ["Segoe Print", "Bradley Hand", "cursive"],
});

export function HeroSection() {
  return (
    <section className="relative z-0 overflow-x-clip bg-[#F8FAFC] pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28">
      {/* Subtle Clinical Dot Grid + Calm Ambient Accents (feathered at bottom for seamless scroll) */}
      <div
        aria-hidden="true"
        className="clinical-grid-bg hero-grid-fade pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-8 h-[540px] w-[540px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgb(186 230 253 / 0.42) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-28 h-[500px] w-[500px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgb(153 246 228 / 0.32) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Academic & Clinical Value Proposition */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            {/* Top Research Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-2xs backdrop-blur-xs sm:text-[13px]">
              <span
                aria-hidden="true"
                className="edge-pulse h-2 w-2 rounded-full bg-teal-500"
              />
              <span>
                Riset Kesehatan Mental Digital • Privacy-Preserving Edge AI
              </span>
            </div>

            {/* Main H1 */}
            <h1
              id="hero-heading"
              tabIndex={-1}
              className="mt-6 font-display text-3xl font-extrabold leading-[1.14] tracking-tight text-[#0F172A] sm:text-4xl lg:text-[3.15rem]"
            >
              Deteksi Dini Depresi yang{" "}
              <span className="hero-gradient-text">
                Objektif, Privat,
              </span>{" "}
              dan Terukur Secara Klinis
            </h1>

            {/* Subheadline */}
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg sm:leading-relaxed">
              <strong className="font-semibold text-[#0F172A]">FED-MIND</strong>{" "}
              (<em>Federated Explainable Depression Monitoring Intelligence</em>)
              mengintegrasikan{" "}
              <strong className="font-semibold text-slate-800">
                Multimodal Deep Learning
              </strong>
              ,{" "}
              <strong className="font-semibold text-slate-800">
                Federated Learning
              </strong>
              , dan{" "}
              <strong className="font-semibold text-slate-800">
                Explainable AI (XAI)
              </strong>{" "}
              untuk mendukung skrining depresi langsung di perangkat mobile tanpa
              mengirim data mentah pasien ke server.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-8 flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[56px] items-center justify-center gap-3 rounded-2xl bg-[#0D9488] px-6 py-3 text-left text-white shadow-lg shadow-teal-700/20 transition-all hover:bg-[#0F766E] hover:shadow-xl hover:shadow-teal-700/25 active:scale-[0.99]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 transition-transform group-hover:translate-y-0.5">
                  <Download className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold sm:text-[15px]">
                    <span>Unduh Aplikasi Mobile (.APK)</span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0 opacity-85"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-teal-100">
                    GitHub Releases • Prototipe v1.0 • Android
                  </span>
                </span>
              </a>

              <a
                href="#pillars-section"
                className="group inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-slate-300/90 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-900 sm:text-[15px]"
              >
                <span>Lihat Arsitektur</span>
                <ArrowRight
                  className="h-4 w-4 text-teal-700 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>

            {/* Clinical Trust Indicators */}
            <dl className="mt-10 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-7 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-teal-200/70">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-bold text-[#0F172A]">
                    Privasi On-Device
                  </dt>
                  <dd className="text-xs text-slate-600">
                    Data mentah tetap di ponsel
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 ring-1 ring-sky-200/70">
                  <Cpu className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-bold text-[#0F172A]">
                    Multimodal Terpadu
                  </dt>
                  <dd className="text-xs text-slate-600">
                    Teks, audio prosodi &amp; visual
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70">
                  <Stethoscope className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-bold text-[#0F172A]">
                    Siap Ditinjau Klinisi
                  </dt>
                  <dd className="text-xs text-slate-600">
                    Penjelasan SHAP &amp; LIME
                  </dd>
                </div>
              </div>
            </dl>
          </motion.div>

          {/* Right Column: Interactive Clinical XAI Smartphone UI Mockup */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto w-full max-w-[385px] lg:max-w-[404px]">
              <MobileAppMockup />

              {/* Subtle muted hand-drawn "try me" note on the right side of the phone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-36 left-[calc(100%+6px)] z-20 hidden select-none flex-col items-start text-slate-400/90 md:flex lg:hidden xl:flex min-[1360px]:left-[calc(100%+14px)]"
              >
                <span
                  className={`${caveat.className} ml-3 -rotate-6 text-[23px] leading-none font-semibold tracking-wide whitespace-nowrap`}
                >
                  try me
                </span>
                <svg
                  width="68"
                  height="42"
                  viewBox="0 0 68 42"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="mt-0.5 overflow-visible"
                >
                  <path
                    d="M50 3C48.5 21 31 32.5 5.5 30.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M16.5 23.5C12 26.8 8.5 28.8 5 30.5C8.8 32.8 12.2 35.2 15.5 38"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
              <span>
                Simulasi interaktif FEDMIND Prototype 1, coba tab Visual, Audio,
                Teks &amp; menu bawah
              </span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
