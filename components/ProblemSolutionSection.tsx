"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  AudioWaveform,
  BarChart3,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Eye,
  Layers,
  Lock,
  MessageSquareText,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Stethoscope,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  COMPARISON_DIMENSIONS,
  INNOVATIONS_LIST,
  LIMITATIONS_LIST,
} from "@/lib/fedmind-data";

const CONTEXT_METRICS = [
  {
    code: "01",
    kind: "horizon" as const,
    value: "Tahun 2030",
    label: "Proyeksi disabilitas global",
    iconBox: "bg-slate-100/90 text-slate-700 ring-1 ring-slate-200/80",
    valueColor: "text-[#0F172A]",
    cardSurface:
      "border-slate-200/85 bg-white/95 shadow-sm shadow-slate-900/[0.03]",
    revealRange: [0.32, 0.36] as [number, number],
  },
  {
    code: "02",
    kind: "gaps" as const,
    value: "3 Celah",
    label: "Objektivitas, privasi & XAI",
    iconBox: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80",
    valueColor: "text-[#0F172A]",
    cardSurface:
      "border-slate-200/85 bg-white/95 shadow-sm shadow-slate-900/[0.03]",
    revealRange: [0.34, 0.38] as [number, number],
  },
  {
    code: "03",
    kind: "privacy" as const,
    value: "0 Byte",
    label: "Data mentah ke server",
    iconBox: "bg-teal-50 text-[#0D9488] ring-1 ring-teal-200/80",
    valueColor: "text-[#0D9488]",
    cardSurface:
      "border-teal-200/90 bg-gradient-to-b from-teal-50/45 via-white to-white shadow-sm shadow-teal-900/[0.04]",
    revealRange: [0.36, 0.4] as [number, number],
  },
] as const;

const METRIC_ICONS = {
  horizon: CalendarClock,
  gaps: Layers,
  privacy: ShieldCheck,
} as const;

const CONTEXT_PILLAR_BADGES = [
  {
    label: "Akurasi",
    icon: AudioWaveform,
    ring: "border-sky-200/90 bg-sky-50/70 text-sky-700",
  },
  {
    label: "Privasi",
    icon: Lock,
    ring: "border-rose-200/90 bg-rose-50/70 text-rose-600",
  },
  {
    label: "Transparansi",
    icon: Eye,
    ring: "border-teal-200/90 bg-teal-50/70 text-[#0D9488]",
  },
] as const;

const ROW_HIGHLIGHTS = [
  {
    value: "3 Modalitas",
    label: "Teks, Audio, Visual",
    accent: "text-[#0F172A]",
    iconActive: "bg-teal-50 text-[#0D9488] ring-1 ring-teal-200/90",
  },
  {
    value: "0 Byte",
    label: "Data mentah diunggah; hanya bobot terenkripsi (FedAvg)",
    accent: "text-[#0D9488]",
    iconActive: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/90",
  },
  {
    value: "SHAP + LIME",
    label: "Atribusi fitur & analisis temporal tervalidasi psikolog",
    accent: "text-[#0F172A]",
    iconActive: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/90",
  },
] as const;

const ROW_ICONS = [AudioWaveform, ShieldCheck, BarChart3] as const;

const ACCORDION_RANGES: [number, number][] = [
  [0.54, 0.68],
  [0.68, 0.84],
  [0.84, 1],
];

// Scroll timeline checkpoints (0 → 1):
// 0.00–0.14: Flow 1 — Monumental centered title, minimalist bridge mark & scroll cue
// 0.14–0.32: Flow 2 — Header docks at top; 3-gap motif & context paragraph emerge in the center
// 0.32–0.51: Flow 3 — 3 context metrics emerge in the center
// 0.51–0.68: Flow 4a — Accordion Row 01 (Sumber Indikator Klinis)
// 0.68–0.84: Flow 4b — Accordion Row 02 (Arsitektur Privasi Data)
// 0.84–1.00: Flow 4c — Accordion Row 03 (Hasil Prediksi Model)
const STAGES = [
  { code: "01", label: "Masalah & Solusi", ambientGlow: "bg-teal-200/20" },
  { code: "02", label: "Latar Belakang", ambientGlow: "bg-teal-200/20" },
  { code: "03", label: "Skala Masalah", ambientGlow: "bg-sky-200/25" },
  {
    code: "04",
    label: "Dimensi 01 · Indikator Klinis",
    ambientGlow: "bg-teal-200/25",
  },
  {
    code: "05",
    label: "Dimensi 02 · Privasi Data",
    ambientGlow: "bg-sky-200/25",
  },
  {
    code: "06",
    label: "Dimensi 03 · Hasil Prediksi",
    ambientGlow: "bg-indigo-200/20",
  },
] as const;

/** Minimalist hairline emblem symbolizing bridging AI signals to clinical practice */
function ClinicalAiBridgeMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 156 34"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left: Minimalist AI 3-node cluster */}
      <circle
        cx="14"
        cy="17"
        r="10.5"
        className="stroke-slate-300"
        strokeWidth="1.25"
      />
      <circle cx="11" cy="14" r="1.75" className="fill-sky-500" />
      <circle cx="17.5" cy="13.5" r="1.5" className="fill-slate-400" />
      <circle cx="14.5" cy="20.5" r="1.75" className="fill-indigo-500" />
      <path
        d="M11 14L17.5 13.5M11 14L14.5 20.5M17.5 13.5L14.5 20.5"
        className="stroke-slate-300"
        strokeWidth="1"
      />

      {/* Center: Hairline bridge arc + teal midpoint */}
      <path
        d="M30 17H66M90 17H126"
        className="stroke-slate-300"
        strokeWidth="1.25"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <path
        d="M38 17C54 7 102 7 118 17"
        className="stroke-[#0D9488]/45"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle
        cx="78"
        cy="17"
        r="6.5"
        className="fill-teal-50 stroke-[#0D9488]"
        strokeWidth="1.4"
      />
      <circle cx="78" cy="17" r="2.2" className="fill-[#0D9488]" />

      {/* Right: Minimalist clinical pulse capsule */}
      <rect
        x="131.5"
        y="6.5"
        width="21"
        height="21"
        rx="10.5"
        className="fill-teal-50/60 stroke-[#0D9488]/75"
        strokeWidth="1.25"
      />
      <path
        d="M136 17H139.2L141.1 13L143.3 21L145.1 17H148"
        className="stroke-[#0D9488]"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Minimalist horizontal clinical pulse hairline beneath Flow 2 statement */
function CalmPulseDivider() {
  return (
    <svg
      viewBox="0 0 144 18"
      fill="none"
      aria-hidden="true"
      className="mx-auto mt-6 h-4 w-36 text-[#0D9488]/45 sm:mt-7"
    >
      <path
        d="M2 9H54L60 9L64.5 3.5L70.5 14.5L75.5 7L79 9H142"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Subtle minimalist geometric corner motif per metric card */
function MetricCornerGlyph({
  kind,
}: {
  kind: (typeof CONTEXT_METRICS)[number]["kind"];
}) {
  if (kind === "horizon") {
    return (
      <svg
        viewBox="0 0 56 26"
        fill="none"
        aria-hidden="true"
        className="h-6 w-14 text-slate-400/55"
      >
        <path
          d="M4 22C16 20 28 14 50 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="50" cy="4" r="2.4" className="fill-slate-700" />
        <path
          d="M4 22H52"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 3"
          opacity="0.6"
        />
      </svg>
    );
  }

  if (kind === "gaps") {
    return (
      <svg
        viewBox="0 0 56 26"
        fill="none"
        aria-hidden="true"
        className="h-6 w-14 text-rose-400/75"
      >
        <rect x="6" y="13" width="10" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="23" y="8" width="10" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="40" y="4" width="10" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 56 26"
      fill="none"
      aria-hidden="true"
      className="h-6 w-14 text-[#0D9488]/65"
    >
      <circle cx="28" cy="13" r="10.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx="28" cy="13" r="6" className="fill-teal-50 stroke-[#0D9488]" strokeWidth="1.4" />
      <circle cx="28" cy="13" r="2" className="fill-[#0D9488]" />
    </svg>
  );
}

/** Minimalist domain micro-symbol shown inside each expanded accordion row's key spec column */
function RowSpecSymbol({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div
        aria-hidden="true"
        className="mt-3 hidden flex-wrap items-center gap-1.5 sm:flex"
      >
        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/85 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          <MessageSquareText className="h-3 w-3 text-indigo-600" />
          <span>Teks</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/85 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          <AudioWaveform className="h-3 w-3 text-sky-600" />
          <span>Audio</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/85 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          <ScanFace className="h-3 w-3 text-[#0D9488]" />
          <span>Visual</span>
        </span>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div
        aria-hidden="true"
        className="mt-3 hidden items-center gap-1.5 sm:inline-flex"
      >
        <span className="inline-flex items-center gap-1 rounded-lg border border-teal-200/85 bg-teal-50/70 px-2 py-0.5 text-[11px] font-medium text-teal-800">
          <Smartphone className="h-3 w-3 text-[#0D9488]" />
          <Lock className="h-2.5 w-2.5 text-[#0D9488]" />
          <span>On-Device</span>
        </span>
        <span className="text-slate-300">·</span>
        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/85 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          <CloudOff className="h-3 w-3 text-slate-500" />
          <span>Tanpa Unggah</span>
        </span>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-3 hidden items-center gap-2 sm:inline-flex"
    >
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200/80 bg-indigo-50/60 px-2 py-1">
        <span className="flex flex-col gap-0.5">
          <span className="block h-1 w-6 rounded-full bg-[#0D9488]" />
          <span className="block h-1 w-4 rounded-full bg-sky-500" />
          <span className="block h-1 w-3 rounded-full bg-indigo-500" />
        </span>
      </span>
      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/85 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
        <Stethoscope className="h-3 w-3 text-[#0D9488]" />
        <span>Tervalidasi Klinis</span>
      </span>
    </div>
  );
}

function AccordionRowProgress({
  progress,
  range,
  isOpen,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  isOpen: boolean;
}) {
  const scaleY = useTransform(progress, range, [0, 1]);
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[3px] overflow-hidden rounded-full bg-slate-200/80 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0"
      }`}
    >
      <motion.span
        style={{ scaleY }}
        className="block h-full w-full origin-top rounded-full bg-[#0D9488]"
      />
    </span>
  );
}

function MetricRevealCard({
  metric,
  progress,
}: {
  metric: (typeof CONTEXT_METRICS)[number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, metric.revealRange, [0, 1]);
  const y = useTransform(progress, metric.revealRange, [28, 0]);
  const Icon = METRIC_ICONS[metric.kind];

  return (
    <motion.div
      style={{ opacity, y }}
      className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-7 lg:p-8 will-change-transform ${metric.cardSurface}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`flex h-8 w-8 items-center justify-center rounded-xl sm:h-9 sm:w-9 ${metric.iconBox}`}
          >
            <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </span>
          <span className="font-mono text-[11px] font-bold tabular-nums text-slate-400">
            {metric.code}
          </span>
        </div>

        <MetricCornerGlyph kind={metric.kind} />
      </div>

      <div className="mt-4 sm:mt-7">
        <dt
          className={`font-display text-2xl font-extrabold tracking-tight tabular-nums sm:text-4xl lg:text-[2.65rem] lg:leading-none ${metric.valueColor}`}
        >
          {metric.value}
        </dt>
        <dd className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
          {metric.label}
        </dd>
      </div>
    </motion.div>
  );
}

function ComparisonAccordion({
  prefersReducedMotion,
  isInteractive = true,
  compact = false,
  showInlineCta = false,
  controlledOpenIndex,
  scrollProgress,
  onSelectRow,
  onRequestStage,
}: {
  prefersReducedMotion: boolean;
  isInteractive?: boolean;
  compact?: boolean;
  showInlineCta?: boolean;
  controlledOpenIndex?: number;
  scrollProgress?: MotionValue<number>;
  onSelectRow?: (idx: number) => void;
  onRequestStage?: () => void;
}) {
  const baseId = useId();
  const [localOpenIndex, setLocalOpenIndex] = useState<number | null>(0);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isScrollDriven = controlledOpenIndex !== undefined;
  const openIndex = isScrollDriven ? controlledOpenIndex : localOpenIndex;

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isInteractive || isScrollDriven) {
      clearHoverTimer();
    }
    return clearHoverTimer;
  }, [isInteractive, isScrollDriven]);

  const handleRowPointerEnter = (
    event: PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    if (isScrollDriven || !isInteractive || event.pointerType !== "mouse") {
      return;
    }
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(min-width: 1024px) and (hover: hover)").matches
    ) {
      return;
    }
    clearHoverTimer();
    if (openIndex === idx) return;
    hoverTimerRef.current = setTimeout(() => {
      setLocalOpenIndex(idx);
      hoverTimerRef.current = null;
    }, 110);
  };

  const handleRowPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    clearHoverTimer();
  };

  const handleRowClick = (idx: number, isOpen: boolean) => {
    clearHoverTimer();
    if (isScrollDriven) {
      onSelectRow?.(idx);
      return;
    }
    setLocalOpenIndex(isOpen ? null : idx);
  };

  return (
    <div
      onFocusCapture={() => {
        if (!isInteractive) {
          onRequestStage?.();
        }
      }}
    >
      {/* Column Labels (Desktop) */}
      <div
        aria-hidden="true"
        className={`hidden grid-cols-12 items-center gap-6 px-4 text-xs font-bold tracking-[0.12em] uppercase lg:grid ${
          compact ? "pb-2.5" : "pb-3.5"
        }`}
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
          const RowIcon = ROW_ICONS[idx] ?? AudioWaveform;
          const isOpen = openIndex === idx;
          const isCompleted =
            isScrollDriven && openIndex !== null && idx < openIndex;
          const triggerId = `${baseId}-row-trigger-${idx}`;
          const panelId = `${baseId}-row-panel-${idx}`;

          return (
            <div
              key={row.dimension}
              onPointerEnter={(event) => handleRowPointerEnter(event, idx)}
              onPointerLeave={handleRowPointerLeave}
              className={`relative transition-colors duration-300 ${
                isOpen ? "bg-white/95" : "hover:bg-slate-50/70"
              }`}
            >
              {isScrollDriven && scrollProgress && (
                <AccordionRowProgress
                  progress={scrollProgress}
                  range={ACCORDION_RANGES[idx] ?? [0.54, 1]}
                  isOpen={isOpen}
                />
              )}

              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleRowClick(idx, isOpen)}
                className={`group grid w-full grid-cols-12 items-center px-3 text-left sm:px-4 lg:gap-6 ${
                  compact
                    ? "gap-y-1.5 py-3.5 sm:py-4"
                    : "gap-y-2.5 py-5 sm:py-6"
                }`}
              >
                {/* Dimension Icon, Index & Name */}
                <div className="col-span-10 flex items-center gap-2.5 sm:gap-3 lg:col-span-4">
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 sm:h-8 sm:w-8 ${
                      isOpen
                        ? highlight.iconActive
                        : isCompleted
                          ? "bg-teal-50/60 text-teal-700/80 ring-1 ring-teal-200/60"
                          : "bg-slate-100/90 text-slate-500 group-hover:text-slate-700"
                    }`}
                  >
                    <RowIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums transition-colors duration-300 ${
                        isOpen
                          ? "text-[#0D9488]"
                          : isCompleted
                            ? "text-teal-600/75"
                            : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`font-display font-bold text-[#0F172A] ${
                        compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"
                      }`}
                    >
                      {row.dimension}
                    </span>
                  </div>
                </div>

                {/* Mobile Toggle Icon */}
                <div className="col-span-2 flex justify-end lg:hidden">
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors duration-300 sm:h-8 sm:w-8 ${
                      isOpen
                        ? "border-teal-200 bg-teal-50 text-[#0D9488]"
                        : "border-slate-200 bg-white text-slate-500 group-hover:border-slate-300"
                    }`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </div>

                {/* Legacy Challenge Title */}
                <div className="col-span-12 pl-9 sm:pl-11 lg:col-span-4 lg:pl-0">
                  <span
                    className={`inline-flex items-baseline gap-2 leading-snug text-slate-600 ${
                      compact
                        ? "text-xs sm:text-sm lg:text-[15px]"
                        : "text-base sm:text-lg"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full bg-rose-400/80"
                    />
                    <span>{limitation?.title}</span>
                  </span>
                </div>

                {/* FED-MIND Solution Title + Desktop Chevron */}
                <div className="col-span-12 flex items-center justify-between gap-4 pl-9 sm:pl-11 lg:col-span-4 lg:pl-0">
                  <span
                    className={`inline-flex items-baseline gap-2 font-semibold leading-snug text-[#0F172A] ${
                      compact
                        ? "text-xs sm:text-sm lg:text-[15px]"
                        : "text-base sm:text-lg"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full bg-[#0D9488]"
                    />
                    <span>{innovation?.title}</span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 lg:flex ${
                      isOpen
                        ? "border-teal-200 bg-teal-50 text-[#0D9488]"
                        : "border-slate-200/90 bg-white text-slate-400 group-hover:border-slate-300 group-hover:text-slate-700"
                    }`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </div>
              </button>

              {/* Silky CSS Grid Row Expand/Collapse: folds smoothly before the next blooms open */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!isOpen}
                className={`grid transition-[grid-template-rows] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  prefersReducedMotion
                    ? "duration-0"
                    : isOpen
                      ? isScrollDriven
                        ? "delay-100 duration-500"
                        : "duration-400"
                      : "duration-400"
                } ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="min-h-0 overflow-hidden">
                  <div
                    className={`grid px-3 transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-4 lg:grid-cols-12 lg:gap-6 ${
                      prefersReducedMotion
                        ? "duration-0"
                        : isOpen
                          ? isScrollDriven
                            ? "delay-150 duration-400"
                            : "delay-75 duration-300"
                          : "duration-200"
                    } ${
                      isOpen
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-1.5 opacity-0"
                    } ${compact ? "gap-4 pt-0.5 pb-5 lg:pb-6" : "gap-6 pt-1 pb-8"}`}
                  >
                    {/* Dimension Key Spec Anchor + Minimalist Micro-Symbol */}
                    <div className="pl-9 sm:pl-11 lg:col-span-4">
                      <p
                        className={`font-display font-extrabold tracking-tight tabular-nums ${
                          compact
                            ? "text-lg sm:text-xl lg:text-2xl"
                            : "text-xl sm:text-2xl"
                        } ${highlight.accent}`}
                      >
                        {highlight.value}
                      </p>
                      <p
                        className={`mt-1 max-w-xs leading-relaxed text-slate-500 ${
                          compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
                        }`}
                      >
                        {highlight.label}
                      </p>
                      <RowSpecSymbol index={idx} />
                    </div>

                    {/* Legacy Description */}
                    <div className="border-l-2 border-slate-200 pl-4 lg:col-span-4">
                      <p className="font-mono text-[11px] font-bold tracking-wider text-rose-700 uppercase lg:hidden">
                        Tantangan Terdahulu
                      </p>
                      <p
                        className={`mt-1 leading-relaxed text-slate-600 lg:mt-0 ${
                          compact
                            ? "text-xs sm:text-sm lg:text-[15px]"
                            : "text-base sm:text-lg"
                        }`}
                      >
                        {limitation?.description}
                      </p>
                      <p
                        className={`leading-relaxed text-slate-500 ${
                          compact
                            ? "mt-2 text-xs lg:text-[13px]"
                            : "mt-3 text-sm sm:text-base"
                        }`}
                      >
                        <span className="font-medium text-slate-700">
                          Karakteristik:
                        </span>{" "}
                        {row.legacy}
                      </p>
                    </div>

                    {/* FED-MIND Description */}
                    <div className="border-l-2 border-[#0D9488] pl-4 lg:col-span-4">
                      <p className="font-mono text-[11px] font-semibold tracking-wider text-teal-700 uppercase lg:hidden">
                        Solusi FED-MIND
                      </p>
                      <p
                        className={`mt-1 leading-relaxed text-[#0F172A] lg:mt-0 ${
                          compact
                            ? "text-xs sm:text-sm lg:text-[15px]"
                            : "text-base sm:text-lg"
                        }`}
                      >
                        {innovation?.description}
                      </p>
                      <p
                        className={`leading-relaxed text-teal-900/80 ${
                          compact
                            ? "mt-2 text-xs lg:text-[13px]"
                            : "mt-3 text-sm sm:text-base"
                        }`}
                      >
                        <span className="font-semibold text-teal-800">
                          Pendekatan:
                        </span>{" "}
                        {row.fedmind}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Column Synthesis Footer: Operational Impact vs Research Novelty */}
      <div
        className={`grid gap-4 lg:grid-cols-12 lg:items-center lg:gap-8 ${
          compact ? "mt-4 hidden sm:grid" : "mt-8"
        }`}
      >
        <div className="lg:col-span-5">
          <p className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
            Dampak Operasional Pendekatan Lama
          </p>
          <p
            className={`mt-1 leading-relaxed text-slate-600 ${
              compact ? "text-xs lg:text-[13px]" : "text-sm"
            }`}
          >
            Rendahnya kepercayaan klinisi dan keterbatasan kepatuhan regulasi
            privasi membatasi penerapan sistem AI di layanan konseling nyata.
          </p>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center lg:col-span-7 lg:border-l lg:border-slate-200/85 lg:pl-8">
          <div className="max-w-xl">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-teal-700 uppercase">
              Kebaruan Riset FED-MIND
            </p>
            <p
              className={`mt-1 leading-relaxed text-[#0F172A] ${
                compact ? "text-xs lg:text-[13px]" : "text-sm"
              }`}
            >
              Integrasi XAI klinis yang konsisten lintas klien federated non-IID
              langsung di lingkungan mobile/edge.
            </p>
          </div>

          {showInlineCta && (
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
          )}
        </div>
      </div>
    </div>
  );
}

function ReducedMotionProblemSolution() {
  return (
    <section
      id="problem-solution"
      aria-labelledby="problem-solution-heading"
      className="relative z-10 scroll-mt-16 border-b border-slate-200/80 bg-white py-16 sm:scroll-mt-[72px] sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#F8FAFC] to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Flow 1: Centered Intro */}
        <div className="mx-auto max-w-3xl text-center">
          <ClinicalAiBridgeMark className="mx-auto mb-5 h-8 w-36" />

          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-teal-700 uppercase">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#0D9488]"
            />
            <span>Masalah &amp; Solusi</span>
          </p>

          <h2
            id="problem-solution-heading"
            className="mt-3 font-display text-3xl font-extrabold tracking-[-0.025em] text-[#0F172A] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]"
          >
            Menjembatani Kesenjangan AI dan Praktik Klinis
          </h2>

          <div
            aria-hidden="true"
            className="mt-6 flex items-center justify-center gap-2 sm:gap-3"
          >
            {CONTEXT_PILLAR_BADGES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${item.ring}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </span>
                  {idx < CONTEXT_PILLAR_BADGES.length - 1 && (
                    <span className="h-px w-4 border-t border-dashed border-slate-300 sm:w-6" />
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg sm:leading-relaxed">
            Depresi diproyeksikan menjadi penyebab utama disabilitas global pada
            2030, terutama pada populasi usia produktif dan mahasiswa. Namun,
            adopsi sistem AI kesehatan mental masih terhambat kesenjangan antara
            akurasi algoritmik, privasi data sensitif, dan transparansi bagi
            tenaga kesehatan.
          </p>
        </div>

        {/* Flow 2: 3 Context Metrics */}
        <dl className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-3 lg:mt-12 lg:gap-6">
          {CONTEXT_METRICS.map((metric) => {
            const Icon = METRIC_ICONS[metric.kind];
            return (
              <div
                key={metric.code}
                className={`flex flex-col justify-between rounded-2xl border p-6 lg:p-7 ${metric.cardSurface}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${metric.iconBox}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="font-mono text-[11px] font-bold tabular-nums text-slate-400">
                      {metric.code}
                    </span>
                  </div>
                  <MetricCornerGlyph kind={metric.kind} />
                </div>
                <div className="mt-5">
                  <dt
                    className={`font-display text-3xl font-extrabold tracking-tight tabular-nums lg:text-4xl ${metric.valueColor}`}
                  >
                    {metric.value}
                  </dt>
                  <dd className="mt-2 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
                    {metric.label}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>

        {/* Flow 3: Accordion */}
        <div className="mt-12 lg:mt-14">
          <ComparisonAccordion prefersReducedMotion showInlineCta />
        </div>
      </div>
    </section>
  );
}

function ScrollProblemSolution() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 72px", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.25,
  });

  // Flow 1: Monumental centered headline glides upward and scales down to dock at the top
  const headerY = useTransform(smoothProgress, [0.03, 0.15], ["30vh", "0vh"]);
  const headerScale = useTransform(smoothProgress, [0.03, 0.15], [1.28, 0.8]);

  // Flow 1 bridge emblem & scroll cue gently fade out before Flow 2 narrative enters
  const introCueOpacity = useTransform(smoothProgress, [0.02, 0.09], [1, 0]);
  const introCueY = useTransform(smoothProgress, [0.02, 0.09], [0, -14]);

  // Flow 2: Context paragraph emerges in center focus after the first scroll, then lifts out
  const narrativeOpacity = useTransform(
    smoothProgress,
    [0.13, 0.19, 0.27, 0.32],
    [0, 1, 1, 0]
  );
  const narrativeY = useTransform(
    smoothProgress,
    [0.13, 0.19, 0.27, 0.32],
    [28, 0, 0, -24]
  );
  const narrativeScale = useTransform(
    smoothProgress,
    [0.27, 0.32],
    [1, 0.98]
  );
  const narrativePointerEvents = useTransform(smoothProgress, (latest) =>
    latest >= 0.15 && latest <= 0.3 ? "auto" : "none"
  );

  // Flow 3: 3 Context Metrics layer holds in the center, then lifts smoothly out
  const metricsLayerOpacity = useTransform(
    smoothProgress,
    [0.32, 0.35, 0.47, 0.52],
    [0, 1, 1, 0]
  );
  const metricsLayerY = useTransform(smoothProgress, [0.47, 0.52], [0, -24]);
  const metricsLayerScale = useTransform(
    smoothProgress,
    [0.47, 0.52],
    [1, 0.98]
  );
  const metricsPointerEvents = useTransform(smoothProgress, (latest) =>
    latest >= 0.34 && latest <= 0.5 ? "auto" : "none"
  );

  // Flow 4: Scroll-driven 3-Row Comparison Accordion (auto-steps 01 → 02 → 03 on scroll)
  const accordionOpacity = useTransform(smoothProgress, [0.51, 0.56], [0, 1]);
  const accordionY = useTransform(smoothProgress, [0.51, 0.56], [28, 0]);
  const accordionPointerEvents = useTransform(smoothProgress, (latest) =>
    latest >= 0.53 ? "auto" : "none"
  );

  // Bottom progress bar fades in smoothly once scrolling leaves Flow 1
  const bottomBarOpacity = useTransform(smoothProgress, [0.09, 0.16], [0, 1]);
  const bottomBarPointerEvents = useTransform(smoothProgress, (latest) =>
    latest >= 0.11 ? "auto" : "none"
  );
  const overallProgress = useTransform(smoothProgress, [0.03, 0.98], [0, 1]);

  const updateStageFromProgress = (latest: number) => {
    const nextStage =
      latest < 0.14
        ? 0
        : latest < 0.32
          ? 1
          : latest < 0.51
            ? 2
            : latest < 0.68
              ? 3
              : latest < 0.84
                ? 4
                : 5;
    setActiveStage((prev) => (prev === nextStage ? prev : nextStage));
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      updateStageFromProgress(smoothProgress.get());
    });
    return () => window.cancelAnimationFrame(frame);
  }, [smoothProgress]);

  // Listen to smoothProgress so each row finishes filling its progress bar before smoothly closing into the next
  useMotionValueEvent(smoothProgress, "change", updateStageFromProgress);

  const jumpToStage = (index: number) => {
    const clamped = Math.max(0, Math.min(STAGES.length - 1, index));

    const runway = runwayRef.current;
    if (!runway || typeof window === "undefined") return;

    const stickyTop = window.innerWidth >= 640 ? 72 : 64;
    const rect = runway.getBoundingClientRect();
    const runwayTop = rect.top + window.scrollY;
    const startY = runwayTop - stickyTop;
    const endY = runwayTop + runway.offsetHeight - window.innerHeight;
    const travel = Math.max(1, endY - startY);
    const targets = [0, 0.23, 0.44, 0.6, 0.76, 0.94] as const;

    window.scrollTo({
      top: startY + travel * (targets[clamped] ?? 0),
      behavior: "smooth",
    });
  };

  const currentStage = STAGES[activeStage] ?? STAGES[0];
  const activeAccordionIndex = Math.max(
    0,
    Math.min(COMPARISON_DIMENSIONS.length - 1, activeStage - 3)
  );
  const scrollHint =
    activeStage === 0
      ? "Scroll untuk konteks"
      : activeStage === 1
        ? "Scroll untuk angka kunci"
        : activeStage === 2
          ? "Scroll untuk lihat perbandingan"
          : activeStage === 3
            ? "Scroll untuk dimensi 02 / 03"
            : "Scroll untuk dimensi 03 / 03";

  return (
    <section
      id="problem-solution"
      aria-labelledby="problem-solution-heading"
      className="relative z-10 scroll-mt-16 border-b border-slate-200/80 bg-white sm:scroll-mt-[72px]"
    >
      {/* Seamless top transition continuing from Hero's #F8FAFC ground */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#F8FAFC] to-transparent"
      />

      {/* Scroll Runway: Flow 1 (Big Title) → Flow 2 (Context) → Flow 3 (3 Metrics) → Flow 4 (Accordion 01 → 02 → 03) */}
      <div
        ref={runwayRef}
        className="relative h-[470svh] min-h-[2950px] sm:h-[490svh] sm:min-h-[3250px]"
      >
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[540px] flex-col overflow-hidden sm:top-[72px] sm:h-[calc(100svh-72px)]">
          {/* Whisper-subtle clinical dot grid radially feathered at the edges */}
          <div
            aria-hidden="true"
            className="clinical-grid-bg pointer-events-none absolute inset-0 opacity-35"
            style={{
              WebkitMaskImage:
                "radial-gradient(ellipse 68% 58% at 50% 48%, #000 0%, transparent 100%)",
              maskImage:
                "radial-gradient(ellipse 68% 58% at 50% 48%, #000 0%, transparent 100%)",
            }}
          />

          {/* Calm ambient wash subtly shifting per stage */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 -right-28 h-80 w-80 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700 ${currentStage.ambientGlow}`}
          />

          <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
            {/* Flow 1 Morphing Header: monumental centered headline glides up to dock at the top */}
            <div className="relative z-20 flex flex-col items-center text-center">
              <motion.div
                style={{ y: headerY, scale: headerScale }}
                className="relative flex max-w-[72vw] origin-top flex-col items-center sm:max-w-[74vw] lg:max-w-2xl will-change-transform"
              >
                {/* Minimalist Clinical-AI Bridge Emblem (absolutely anchored above so docking leaves zero gap) */}
                <motion.div
                  style={{ opacity: introCueOpacity, y: introCueY }}
                  className="pointer-events-none absolute bottom-full left-1/2 mb-4 -translate-x-1/2"
                >
                  <ClinicalAiBridgeMark className="h-7 w-32 sm:h-8 sm:w-36" />
                </motion.div>

                <p className="inline-flex items-center gap-2 font-mono text-[13px] font-semibold tracking-[0.14em] text-teal-700 uppercase">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#0D9488]"
                  />
                  <span>Masalah &amp; Solusi</span>
                </p>

                <h2
                  id="problem-solution-heading"
                  className="mt-2.5 font-display text-2xl font-extrabold tracking-[-0.028em] text-[#0F172A] sm:text-3xl lg:text-[2.5rem] lg:leading-[1.12]"
                >
                  Menjembatani Kesenjangan AI dan Praktik Klinis
                </h2>

                {/* Flow 1 Scroll Cue (absolutely anchored below so docking leaves zero gap) */}
                <motion.div
                  style={{ opacity: introCueOpacity, y: introCueY }}
                  className="pointer-events-none absolute top-full left-1/2 mt-5 -translate-x-1/2 whitespace-nowrap"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wide text-teal-700">
                    <span>Scroll ke bawah</span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ y: [0, 3, 0] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </motion.span>
                  </span>
                </motion.div>
              </motion.div>
            </div>

            {/* Center Focal Stage: Transitions cleanly across Flow 2 (Context) → Flow 3 (Metrics) → Flow 4 (Accordion) */}
            <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-2 sm:py-3">
              {/* Flow 2: Editorial Context Narrative + Minimalist 3-Gap Motif */}
              <motion.div
                style={{
                  opacity: narrativeOpacity,
                  y: narrativeY,
                  scale: narrativeScale,
                  pointerEvents: narrativePointerEvents,
                }}
                className="absolute inset-0 flex items-center justify-center px-2 will-change-transform"
              >
                <div className="mx-auto max-w-3xl text-center">
                  <div
                    aria-hidden="true"
                    className="mb-5 flex items-center justify-center gap-2 sm:mb-7 sm:gap-3"
                  >
                    {CONTEXT_PILLAR_BADGES.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className="flex items-center gap-2 sm:gap-3"
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:py-1.5 sm:text-xs ${item.ring}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{item.label}</span>
                          </span>
                          {idx < CONTEXT_PILLAR_BADGES.length - 1 && (
                            <span className="h-px w-4 border-t border-dashed border-slate-300 sm:w-7" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-lg font-medium leading-relaxed tracking-[-0.01em] text-slate-700 sm:text-2xl sm:leading-[1.5] lg:text-[1.68rem] lg:leading-[1.52]">
                    Depresi diproyeksikan menjadi penyebab utama disabilitas
                    global pada 2030, terutama pada populasi usia produktif dan
                    mahasiswa. Namun, adopsi sistem AI kesehatan mental masih
                    terhambat kesenjangan antara akurasi algoritmik, privasi
                    data sensitif, dan transparansi bagi tenaga kesehatan.
                  </p>

                  <CalmPulseDivider />
                </div>
              </motion.div>

              {/* Flow 3: 3 Key Context Metrics */}
              <motion.div
                style={{
                  opacity: metricsLayerOpacity,
                  y: metricsLayerY,
                  scale: metricsLayerScale,
                  pointerEvents: metricsPointerEvents,
                }}
                className="absolute inset-0 flex items-center justify-center will-change-transform"
              >
                <dl className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3 lg:gap-6">
                  {CONTEXT_METRICS.map((metric) => (
                    <MetricRevealCard
                      key={metric.code}
                      metric={metric}
                      progress={smoothProgress}
                    />
                  ))}
                </dl>
              </motion.div>

              {/* Flow 4: Scroll-Driven 3-Row Comparison Accordion (01 → 02 → 03) */}
              <motion.div
                style={{
                  opacity: accordionOpacity,
                  y: accordionY,
                  pointerEvents: accordionPointerEvents,
                }}
                className="no-scrollbar flex max-h-full w-full flex-col overflow-y-auto py-1 will-change-transform"
              >
                <div className="my-auto w-full">
                  <ComparisonAccordion
                    prefersReducedMotion={false}
                    isInteractive={activeStage >= 3}
                    compact
                    controlledOpenIndex={activeAccordionIndex}
                    scrollProgress={smoothProgress}
                    onSelectRow={(rowIdx) => jumpToStage(3 + rowIdx)}
                    onRequestStage={() => jumpToStage(3)}
                  />
                </div>
              </motion.div>
            </div>

            {/* Bottom Minimal Scroll Progress & Stage Controls */}
            <motion.div
              style={{
                opacity: bottomBarOpacity,
                pointerEvents: bottomBarPointerEvents,
              }}
              className="relative z-20 flex items-center justify-between gap-3 border-t border-slate-200/75 pt-3"
            >
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 sm:w-40"
                >
                  <motion.div
                    style={{ scaleX: overallProgress }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-slate-700 via-teal-600 to-sky-500"
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500">
                  {currentStage.code} / 0{STAGES.length}
                </span>
                <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                  — {currentStage.label}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {activeStage < STAGES.length - 1 ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 sm:text-xs">
                    <span>{scrollHint}</span>
                    <ArrowDown
                      className="h-3.5 w-3.5 text-teal-600"
                      aria-hidden="true"
                    />
                  </span>
                ) : (
                  <a
                    href="#pillars-section"
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-2xs transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900"
                  >
                    <span>Pelajari Arsitektur</span>
                    <ArrowDown
                      className="h-3.5 w-3.5 text-teal-700 transition-transform group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}

                <div className="hidden items-center gap-1.5 sm:flex">
                  <button
                    type="button"
                    disabled={activeStage === 0}
                    onClick={() => jumpToStage(activeStage - 1)}
                    aria-label="Tahap sebelumnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={activeStage === STAGES.length - 1}
                    onClick={() => jumpToStage(activeStage + 1)}
                    aria-label="Tahap berikutnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProblemSolutionSection() {
  const prefersReducedMotion = useReducedMotion() === true;

  if (prefersReducedMotion) {
    return <ReducedMotionProblemSolution />;
  }

  return <ScrollProblemSolution />;
}
