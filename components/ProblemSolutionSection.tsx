"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  COMPARISON_DIMENSIONS,
  INNOVATIONS_LIST,
  LIMITATIONS_LIST,
} from "@/lib/fedmind-data";
import { Reveal } from "./MotionProvider";

const ROW_HIGHLIGHTS = [
  {
    value: "3 Modalitas",
    label: "Teks, Audio, Visual",
    accent: "text-[#0F172A]",
  },
  {
    value: "0 Byte",
    label: "Data mentah diunggah; hanya bobot terenkripsi (FedAvg)",
    accent: "text-[#0D9488]",
  },
  {
    value: "SHAP + LIME",
    label: "Atribusi fitur & analisis temporal tervalidasi psikolog",
    accent: "text-[#0F172A]",
  },
] as const;

export function ProblemSolutionSection() {
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => clearHoverTimer, []);

  const handleRowPointerEnter = (
    event: PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    if (event.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(min-width: 1024px) and (hover: hover)").matches
    ) {
      return;
    }
    clearHoverTimer();
    if (openIndex === idx) return;
    hoverTimerRef.current = setTimeout(() => {
      setOpenIndex(idx);
      hoverTimerRef.current = null;
    }, 110);
  };

  const handleRowPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    clearHoverTimer();
  };

  const handleRowClick = (idx: number, isOpen: boolean) => {
    clearHoverTimer();
    setOpenIndex(isOpen ? null : idx);
  };

  return (
    <section
      id="problem-solution"
      aria-labelledby="problem-solution-heading"
      className="relative z-10 scroll-mt-20 overflow-x-clip pt-12 pb-20 sm:pt-12 sm:pb-24 lg:pt-12 lg:pb-28"
    >
      {/* Seamless atmospheric backdrop continuing from Hero's #F8FAFC ground */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(248, 250, 252, 0) 0%, rgba(248, 250, 252, 0) 10%, rgba(255, 255, 255, 0.85) 34%, rgba(255, 255, 255, 0.92) 76%, rgba(248, 250, 252, 1) 100%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean 12-Column Editorial Header + Context Metrics */}
        <Reveal>
          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-teal-700 uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#0D9488]"
                />
                <span>Masalah &amp; Solusi</span>
              </p>

              <h2
                id="problem-solution-heading"
                className="mt-3.5 max-w-2xl font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0F172A] sm:text-3xl lg:text-[2.35rem] lg:leading-[1.15]"
              >
                Menjembatani Kesenjangan AI dan Praktik Klinis
              </h2>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg sm:leading-relaxed">
                Depresi diproyeksikan menjadi penyebab utama disabilitas global
                pada 2030, terutama pada populasi usia produktif dan mahasiswa.
                Namun, adopsi sistem AI kesehatan mental masih terhambat
                kesenjangan antara akurasi algoritmik, privasi data sensitif,
                dan transparansi bagi tenaga kesehatan.
              </p>
            </div>

            <div className="lg:col-span-5">
              {/* Restrained Editorial Context Metrics */}
              <dl className="grid grid-cols-3 divide-x divide-slate-200/80 border-t border-slate-200/80 pt-4">
                <div className="pr-3">
                  <dt className="font-display text-base font-extrabold tabular-nums text-[#0F172A] sm:text-lg">
                    Tahun 2030
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-snug text-slate-500">
                    Proyeksi disabilitas global
                  </dd>
                </div>
                <div className="px-3">
                  <dt className="font-display text-base font-extrabold tabular-nums text-[#0F172A] sm:text-lg">
                    3 Celah
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-snug text-slate-500">
                    Objektivitas, privasi &amp; XAI
                  </dd>
                </div>
                <div className="pl-3">
                  <dt className="font-display text-base font-extrabold tabular-nums text-[#0D9488] sm:text-lg">
                    0 Byte
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-snug text-slate-500">
                    Data mentah ke server
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>

        {/* Clean 3-Row Interactive Comparison List */}
        <Reveal delay={0.06} className="mt-12 lg:mt-14">
          {/* Column Labels (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden grid-cols-12 items-center gap-6 px-4 pb-3.5 text-xs font-bold tracking-[0.12em] uppercase lg:grid"
          >
            <div className="col-span-4 text-[#0F172A]">Dimensi Klinis</div>
            <div className="col-span-4 text-rose-700">
              Tantangan Studi Terdahulu
            </div>
            <div className="col-span-4 text-[#0F766E]">Solusi FED-MIND</div>
          </div>

          <div className="divide-y divide-slate-200/85 border-y border-slate-200/85">
            {COMPARISON_DIMENSIONS.map((row, idx) => {
              const limitation = LIMITATIONS_LIST[idx];
              const innovation = INNOVATIONS_LIST[idx];
              const highlight = ROW_HIGHLIGHTS[idx] ?? ROW_HIGHLIGHTS[0];
              const isOpen = openIndex === idx;
              const triggerId = `${baseId}-row-trigger-${idx}`;
              const panelId = `${baseId}-row-panel-${idx}`;

              return (
                <div
                  key={row.dimension}
                  onPointerEnter={(event) => handleRowPointerEnter(event, idx)}
                  onPointerLeave={handleRowPointerLeave}
                  className={`transition-colors duration-200 ${isOpen ? "bg-white/90" : "hover:bg-white/55"
                    }`}
                >
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleRowClick(idx, isOpen)}
                    className="group grid w-full grid-cols-12 items-center gap-y-2.5 px-3 py-5 text-left sm:px-4 sm:py-6 lg:gap-6"
                  >
                    {/* Dimension Index & Name */}
                    <div className="col-span-10 flex items-baseline gap-3.5 lg:col-span-4">
                      <span
                        className={`font-mono text-sm font-bold tabular-nums transition-colors ${isOpen
                          ? "text-[#0D9488]"
                          : "text-slate-400 group-hover:text-slate-600"
                          }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-display text-lg font-bold text-[#0F172A] sm:text-xl">
                        {row.dimension}
                      </span>
                    </div>

                    {/* Mobile Toggle Icon */}
                    <div className="col-span-2 flex justify-end lg:hidden">
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${isOpen
                          ? "border-teal-200 bg-teal-50 text-[#0D9488]"
                          : "border-slate-200 bg-white text-slate-500 group-hover:border-slate-300"
                          }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                            }`}
                        />
                      </span>
                    </div>

                    {/* Legacy Challenge Title */}
                    <div className="col-span-12 pl-7 lg:col-span-4 lg:pl-0">
                      <span className="inline-flex items-baseline gap-2.5 text-base leading-relaxed text-slate-600 sm:text-lg sm:leading-relaxed">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full bg-rose-400/80"
                        />
                        <span>{limitation?.title}</span>
                      </span>
                    </div>

                    {/* FED-MIND Solution Title + Desktop Chevron */}
                    <div className="col-span-12 flex items-center justify-between gap-4 pl-7 lg:col-span-4 lg:pl-0">
                      <span className="inline-flex items-baseline gap-2.5 text-base font-semibold leading-relaxed text-[#0F172A] sm:text-lg sm:leading-relaxed">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full bg-[#0D9488]"
                        />
                        <span>{innovation?.title}</span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors lg:flex ${isOpen
                          ? "border-teal-200 bg-teal-50 text-[#0D9488]"
                          : "border-slate-200/90 bg-white text-slate-400 group-hover:border-slate-300 group-hover:text-slate-700"
                          }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                            }`}
                        />
                      </span>
                    </div>
                  </button>

                  {/* Smooth Expandable Comparison Details */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0.01 : 0.24,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 px-3 pt-1 pb-8 sm:px-4 lg:grid-cols-12 lg:gap-6">
                          {/* Dimension Key Spec Anchor */}
                          <div className="pl-7 lg:col-span-4">
                            <p
                              className={`font-display text-xl font-extrabold tracking-tight tabular-nums sm:text-2xl ${highlight.accent}`}
                            >
                              {highlight.value}
                            </p>
                            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-slate-500 sm:text-base sm:leading-relaxed">
                              {highlight.label}
                            </p>
                          </div>

                          {/* Legacy Description */}
                          <div className="border-l-2 border-slate-200 pl-4 lg:col-span-4">
                            <p className="font-mono text-xs font-bold tracking-wider text-rose-700 uppercase lg:hidden">
                              Tantangan Terdahulu
                            </p>
                            <p className="mt-1 text-base leading-relaxed text-slate-600 sm:text-lg sm:leading-relaxed lg:mt-0">
                              {limitation?.description}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base sm:leading-relaxed">
                              <span className="font-medium text-slate-700">
                                Karakteristik:
                              </span>{" "}
                              {row.legacy}
                            </p>
                          </div>

                          {/* FED-MIND Description */}
                          <div className="border-l-2 border-[#0D9488] pl-4 lg:col-span-4">
                            <p className="font-mono text-xs font-semibold tracking-wider text-teal-700 uppercase lg:hidden">
                              Solusi FED-MIND
                            </p>
                            <p className="mt-1 text-base leading-relaxed text-[#0F172A] sm:text-lg sm:leading-relaxed lg:mt-0">
                              {innovation?.description}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-teal-900/80 sm:text-base sm:leading-relaxed">
                              <span className="font-semibold text-teal-800">
                                Pendekatan:
                              </span>{" "}
                              {row.fedmind}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Clean Two-Column Synthesis Footer: Operational Impact vs Research Novelty */}
        <Reveal delay={0.1} className="mt-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-5">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                Dampak Operasional Pendekatan Lama
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Rendahnya kepercayaan klinisi dan keterbatasan kepatuhan
                regulasi privasi membatasi penerapan sistem AI di layanan
                konseling nyata.
              </p>
            </div>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center lg:col-span-7 lg:border-l lg:border-slate-200/85 lg:pl-8">
              <div className="max-w-xl">
                <p className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-teal-700 uppercase">
                  Kebaruan Riset FED-MIND
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                  Integrasi XAI klinis yang konsisten lintas klien federated
                  non-IID langsung di lingkungan mobile/edge.
                </p>
              </div>

              <a
                href="#pillars-section"
                className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0D9488] transition-colors hover:text-[#0F766E]"
              >
                <span>Pelajari Arsitektur</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
