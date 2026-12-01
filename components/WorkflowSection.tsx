"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudOff,
  Lock,
  MessageCircle,
  Mic,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Smile,
  Sparkles,
  Stethoscope,
  TrendingUp,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { WORKFLOW_PHASES, type WorkflowPhase } from "@/lib/fedmind-data";

const STEP_ICONS = [MessageCircle, Lock, Sparkles] as const;

const ACCENT_STYLES: Record<
  WorkflowPhase["accent"],
  {
    ambientGlow: string;
    cardActive: string;
    barColor: string;
    iconActive: string;
    iconDone: string;
    pillActive: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  teal: {
    ambientGlow: "bg-teal-200/35",
    cardActive:
      "border-teal-500/80 bg-gradient-to-r from-teal-50/80 via-white to-white shadow-md shadow-teal-900/[0.06]",
    barColor: "bg-teal-600",
    iconActive: "bg-teal-600 text-white shadow-sm shadow-teal-600/25",
    iconDone: "bg-teal-50 text-teal-700 ring-1 ring-teal-200",
    pillActive: "bg-teal-600 text-white shadow-xs",
    badgeBg: "border-teal-200/80 bg-teal-50/75",
    badgeText: "text-teal-800",
  },
  sky: {
    ambientGlow: "bg-sky-200/40",
    cardActive:
      "border-sky-500/80 bg-gradient-to-r from-sky-50/80 via-white to-white shadow-md shadow-sky-900/[0.06]",
    barColor: "bg-sky-500",
    iconActive: "bg-sky-600 text-white shadow-sm shadow-sky-600/25",
    iconDone: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    pillActive: "bg-sky-600 text-white shadow-xs",
    badgeBg: "border-sky-200/80 bg-sky-50/75",
    badgeText: "text-sky-800",
  },
  indigo: {
    ambientGlow: "bg-indigo-200/35",
    cardActive:
      "border-indigo-500/80 bg-gradient-to-r from-indigo-50/80 via-white to-white shadow-md shadow-indigo-900/[0.06]",
    barColor: "bg-indigo-600",
    iconActive: "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25",
    iconDone: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    pillActive: "bg-indigo-600 text-white shadow-xs",
    badgeBg: "border-indigo-200/80 bg-indigo-50/75",
    badgeText: "text-indigo-800",
  },
};

function StepRailProgress({
  progress,
  range,
  barColor,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  barColor: string;
}) {
  const scaleY = useTransform(progress, range, [0, 1]);
  return (
    <span
      aria-hidden="true"
      className="absolute top-3 bottom-3 left-0 w-1 overflow-hidden rounded-full bg-slate-200/80"
    >
      <motion.span
        style={{ scaleY }}
        className={`block h-full w-full origin-top rounded-full ${barColor}`}
      />
    </span>
  );
}

function StepOneVisual({
  prefersReducedMotion,
}: {
  prefersReducedMotion: boolean | null;
}) {
  const signals = [
    {
      icon: MessageCircle,
      title: "Kata",
      sub: "Isi cerita",
      tone: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    },
    {
      icon: Mic,
      title: "Suara",
      sub: "Nada & jeda",
      tone: "bg-sky-50 text-sky-700 border-sky-200/80",
    },
    {
      icon: Smile,
      title: "Wajah",
      sub: "Ekspresi",
      tone: "bg-teal-50 text-teal-700 border-teal-200/80",
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Top Status Strip */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
          <span
            aria-hidden="true"
            className="edge-pulse h-2 w-2 rounded-full bg-teal-500"
          />
          <span>Di Dalam Ponsel Anda</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-teal-200/90 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
          <CloudOff className="h-3 w-3 text-teal-600" aria-hidden="true" />
          <span>Tanpa Unggah</span>
        </span>
      </div>

      {/* Step Start Pill */}
      <div className="mx-auto w-full max-w-sm rounded-2xl border border-slate-200/90 bg-white px-4 py-2.5 text-center shadow-2xs">
        <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
          Anda Bercerita 2–3 Menit
        </p>
        <p className="text-[11px] text-slate-500">
          Suara, teks, atau kamera depan
        </p>
      </div>

      <div aria-hidden="true" className="flex justify-center">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-teal-200 bg-teal-50 text-teal-700">
          <ArrowDown className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* 3 Compact Visual Signal Tiles */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {signals.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.28,
                delay: prefersReducedMotion ? 0 : idx * 0.06,
              }}
              className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-2 py-3 text-center shadow-2xs sm:py-4"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl border sm:h-10 sm:w-10 ${item.tone}`}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <p className="mt-2 text-xs font-bold text-[#0F172A] sm:text-sm">
                {item.title}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">{item.sub}</p>
            </motion.div>
          );
        })}
      </div>

      <div aria-hidden="true" className="flex justify-center">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-teal-200 bg-teal-50 text-teal-700">
          <ArrowDown className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Local Lock Vault */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200/90 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/80">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
            <Lock
              className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full bg-white p-0.5 text-teal-700"
              aria-hidden="true"
            />
          </div>
          <div>
            <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
              Diolah Langsung di Ponsel
            </p>
            <p className="text-[11px] text-slate-600">
              Rekaman otomatis dihapus setelah dibaca
            </p>
          </div>
        </div>
        <span className="hidden shrink-0 rounded-full bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white sm:inline-flex">
          100% Privat
        </span>
      </div>
    </div>
  );
}

function StepTwoVisual({
  prefersReducedMotion,
}: {
  prefersReducedMotion: boolean | null;
}) {
  const devices = [
    { label: "Ponsel Anda", highlight: true },
    { label: "Pengguna B", highlight: false },
    { label: "Pengguna C", highlight: false },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Top Status Strip */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
          <span
            aria-hidden="true"
            className="edge-pulse h-2 w-2 rounded-full bg-sky-500"
          />
          <span>Belajar Bersama Tanpa Kirim Data</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/90 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
          <Lock className="h-3 w-3 text-sky-600" aria-hidden="true" />
          <span>Terkunci</span>
        </span>
      </div>

      {/* 3 Locked Phones */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {devices.map((device, idx) => (
          <motion.div
            key={device.label}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.26,
              delay: prefersReducedMotion ? 0 : idx * 0.05,
            }}
            className={`flex flex-col items-center rounded-2xl border px-2 py-2.5 text-center sm:py-3 ${device.highlight
                ? "border-sky-300 bg-sky-50/80 shadow-2xs"
                : "border-slate-200/80 bg-white"
              }`}
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200/80 sm:h-9 sm:w-9">
              <Smartphone
                className={`h-4 w-4 ${device.highlight ? "text-sky-700" : "text-slate-600"
                  }`}
                aria-hidden="true"
              />
              <Lock
                className="absolute -right-1 -bottom-1 h-3 w-3 rounded-full bg-white p-0.5 text-teal-600"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 text-[11px] font-bold text-[#0F172A] sm:text-xs">
              {device.label}
            </p>
            <p className="text-[10px] text-slate-500">Data terkunci</p>
          </motion.div>
        ))}
      </div>

      {/* Crisp Visual Split: Never Sent vs Encrypted Pattern */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-rose-200/90 bg-rose-50/60 p-3 sm:p-3.5">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700">
              <X className="h-3 w-3 stroke-[2.6]" aria-hidden="true" />
            </span>
            <p className="text-[11px] font-bold text-rose-900 sm:text-xs">
              Tetap di Ponsel
            </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-700 sm:text-xs">
            Video, suara &amp; cerita pribadi tidak pernah keluar.
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/90 bg-white p-3 shadow-2xs sm:p-3.5">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700">
              <Lock className="h-3 w-3" aria-hidden="true" />
            </span>
            <p className="text-[11px] font-bold text-sky-900 sm:text-xs">
              Dikirim Aman
            </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-700 sm:text-xs">
            Hanya pola belajar anonim &amp; terenkripsi.
          </p>
        </div>
      </div>

      {/* Bidirectional Sync Pill */}
      <div aria-hidden="true" className="flex justify-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-[11px] font-semibold text-sky-800">
          <RefreshCw className="h-3 w-3" />
          <span>Digabung &amp; dikirim balik</span>
        </span>
      </div>

      {/* Shared Improvement Hub */}
      <div className="flex items-center gap-3 rounded-2xl border border-sky-200/90 bg-gradient-to-r from-sky-50/85 via-white to-teal-50/75 px-4 py-3 shadow-xs">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs">
          <RefreshCw className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
            Aplikasi Makin Akurat untuk Semua
          </p>
          <p className="text-[11px] text-slate-600">
            Pembaruan cerdas dibagikan kembali tanpa membuka rahasia siapa pun
          </p>
        </div>
      </div>
    </div>
  );
}

function StepThreeVisual({
  prefersReducedMotion,
}: {
  prefersReducedMotion: boolean | null;
}) {
  const [previewMode, setPreviewMode] = useState<"user" | "psychologist">(
    "user"
  );

  const indicators = [
    { label: "Ekspresi wajah", level: "Tinggi", pct: 82, color: "bg-teal-600" },
    { label: "Nada suara", level: "Sedang", pct: 58, color: "bg-sky-500" },
    { label: "Pilihan kata", level: "Ringan", pct: 36, color: "bg-indigo-500" },
  ];

  const weeklyTrend = [
    { label: "Mgg 1", note: "Stabil", height: 34, color: "bg-slate-300" },
    { label: "Mgg 2", note: "Stabil", height: 40, color: "bg-slate-300" },
    { label: "Mgg 3", note: "Lelah", height: 58, color: "bg-sky-500" },
    { label: "Hari ini", note: "Cek", height: 72, color: "bg-indigo-600" },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Header + Compact Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
          <span
            aria-hidden="true"
            className="edge-pulse h-2 w-2 rounded-full bg-indigo-500"
          />
          <span>Contoh Hasil di Ponsel</span>
        </span>

        <div
          role="group"
          aria-label="Pilih tampilan contoh hasil"
          className="inline-flex rounded-xl border border-slate-200/90 bg-white p-0.5 shadow-2xs"
        >
          <button
            type="button"
            aria-pressed={previewMode === "user"}
            onClick={() => setPreviewMode("user")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${previewMode === "user"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-[#0F172A]"
              }`}
          >
            Untuk Anda
          </button>
          <button
            type="button"
            aria-pressed={previewMode === "psychologist"}
            onClick={() => setPreviewMode("psychologist")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${previewMode === "psychologist"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-[#0F172A]"
              }`}
          >
            Untuk Psikolog
          </button>
        </div>
      </div>

      {/* Animated Result Card */}
      <AnimatePresence mode="wait">
        {previewMode === "user" ? (
          <motion.div
            key="user-card"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="flex flex-1 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
                Ringkasan Hari Ini
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>~1,4 dtk</span>
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/75 px-3.5 py-2.5">
              <p className="text-xs font-bold text-amber-950">
                Tampak Tanda Kelelahan Emosional
              </p>
              <p className="mt-0.5 text-[11px] text-amber-900/90">
                Disarankan istirahat &amp; bercerita dengan orang tepercaya atau
                psikolog.
              </p>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {indicators.map((item, idx) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {item.label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {item.level}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={
                        prefersReducedMotion ? false : { width: "0%" }
                      }
                      animate={{ width: `${item.pct}%` }}
                      transition={{
                        duration: prefersReducedMotion ? 0.01 : 0.48,
                        delay: prefersReducedMotion ? 0 : idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-indigo-50/70 px-3 py-2 text-[11px] font-semibold text-indigo-900">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-indigo-600"
                aria-hidden="true"
              />
              <span>Lengkap dengan alasan • Bukan sekadar angka</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="psychologist-card"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="flex flex-1 flex-col justify-between rounded-2xl border border-indigo-200/85 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80">
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
                  Tren 4 Minggu Terakhir
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Tanpa rekaman</span>
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                <span>Perubahan suasana hati</span>
                <TrendingUp
                  className="h-3.5 w-3.5 text-indigo-600"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-2.5 grid grid-cols-4 items-end gap-2.5">
                {weeklyTrend.map((bar, idx) => (
                  <div
                    key={bar.label}
                    className="flex flex-col items-center text-center"
                  >
                    <span className="mb-1 text-[10px] font-semibold text-slate-500">
                      {bar.note}
                    </span>
                    <div className="flex h-20 w-full items-end rounded-lg bg-white p-1 ring-1 ring-slate-200/70">
                      <motion.div
                        initial={
                          prefersReducedMotion ? false : { height: "0%" }
                        }
                        animate={{ height: `${bar.height}%` }}
                        transition={{
                          duration: prefersReducedMotion ? 0.01 : 0.45,
                          delay: prefersReducedMotion ? 0 : idx * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className={`w-full rounded-md ${bar.color}`}
                      />
                    </div>
                    <span className="mt-1 text-[11px] font-bold text-[#0F172A]">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl bg-indigo-50/70 px-3 py-2 text-[11px] font-semibold text-indigo-900">
              <Stethoscope
                className="h-3.5 w-3.5 shrink-0 text-indigo-600"
                aria-hidden="true"
              />
              <span>Siap dibawa untuk membantu sesi konsultasi psikolog</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function WorkflowSection() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 72px", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.25,
  });

  const activeProgress = prefersReducedMotion ? scrollYProgress : smoothProgress;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextIndex = latest < 0.34 ? 0 : latest < 0.67 ? 1 : 2;
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  });

  const jumpToStep = (index: number) => {
    const clamped = Math.max(0, Math.min(WORKFLOW_PHASES.length - 1, index));
    setActiveIndex(clamped);

    const runway = runwayRef.current;
    if (!runway || typeof window === "undefined") return;

    const stickyTop = window.innerWidth >= 640 ? 72 : 64;
    const rect = runway.getBoundingClientRect();
    const runwayTop = rect.top + window.scrollY;
    const startY = runwayTop - stickyTop;
    const endY = runwayTop + runway.offsetHeight - window.innerHeight;
    const travel = Math.max(1, endY - startY);
    const targets = [0.04, 0.5, 0.94] as const;

    window.scrollTo({
      top: startY + travel * (targets[clamped] ?? 0),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const activePhase = WORKFLOW_PHASES[activeIndex] ?? WORKFLOW_PHASES[0];
  const activeStyle = ACCENT_STYLES[activePhase.accent];
  const stepRanges: [number, number][] = [
    [0, 0.34],
    [0.34, 0.67],
    [0.67, 1],
  ];

  return (
    <section
      id="workflow-section"
      aria-labelledby="workflow-heading"
      className="relative scroll-mt-16 border-b border-slate-200/80 bg-white sm:scroll-mt-[72px]"
    >
      {/* Scroll Runway: pins the stage in place while scrolling moves Step 1 → 2 → 3 */}
      <div
        ref={runwayRef}
        className="relative h-[285svh] min-h-[1700px] sm:h-[305svh] sm:min-h-[2000px]"
      >
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[540px] flex-col overflow-hidden sm:top-[72px] sm:h-[calc(100svh-72px)]">
          {/* Subtle Ambient Glow That Shifts Hue per Step */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 right-0 h-80 w-80 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-500 ${activeStyle.ambientGlow}`}
          />

          <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
            {/* Compact Top Section Title */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-sky-50/70 px-3 py-1 text-[11px] font-semibold text-sky-900">
                  <Sparkles
                    className="h-3 w-3 text-sky-600"
                    aria-hidden="true"
                  />
                  <span>Cara Kerja</span>
                </span>
                <h2
                  id="workflow-heading"
                  className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-2xl lg:text-[1.85rem]"
                >
                  Bagaimana FED-MIND Bekerja
                </h2>
              </div>

              <span className="hidden font-mono text-xs font-bold text-slate-500 sm:inline-block">
                Langkah {activePhase.code} / 0{WORKFLOW_PHASES.length}
              </span>
            </div>

            {/* Center Focal Stage */}
            <div className="my-auto grid w-full items-center gap-4 py-2 sm:gap-6 lg:grid-cols-12 lg:gap-10">
              {/* Mobile Compact Step Switcher + Short Caption */}
              <div className="space-y-3 lg:hidden">
                <div
                  role="group"
                  aria-label="Langkah cara kerja FED-MIND"
                  className="grid grid-cols-3 gap-2"
                >
                  {WORKFLOW_PHASES.map((phase, index) => {
                    const isSelected = activeIndex === index;
                    const style = ACCENT_STYLES[phase.accent];
                    return (
                      <button
                        key={phase.step}
                        type="button"
                        aria-current={isSelected ? "step" : undefined}
                        onClick={() => jumpToStep(index)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-bold transition-all ${isSelected
                            ? style.pillActive
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                          }`}
                      >
                        <span className="font-mono opacity-80">
                          {phase.code}
                        </span>
                        <span className="truncate">{phase.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`mobile-copy-${activePhase.step}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.2,
                    }}
                  >
                    <h3 className="font-display text-base font-extrabold text-[#0F172A] sm:text-lg">
                      {activePhase.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {activePhase.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Desktop Left Column: Clean 3-Step Vertical Scroll Rail */}
              <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:gap-3">
                {WORKFLOW_PHASES.map((phase, index) => {
                  const isSelected = activeIndex === index;
                  const isCompleted = index < activeIndex;
                  const style = ACCENT_STYLES[phase.accent];
                  const Icon = STEP_ICONS[index] ?? MessageCircle;

                  return (
                    <button
                      key={phase.step}
                      type="button"
                      aria-current={isSelected ? "step" : undefined}
                      onClick={() => jumpToStep(index)}
                      className={`group relative w-full overflow-hidden rounded-2xl border text-left transition-all duration-300 ${isSelected
                          ? `${style.cardActive} p-5 pl-6`
                          : "border-slate-200/80 bg-white/80 px-5 py-3.5 hover:border-slate-300 hover:bg-slate-50/80"
                        }`}
                    >
                      {isSelected && (
                        <StepRailProgress
                          progress={activeProgress}
                          range={stepRanges[index] ?? [0, 1]}
                          barColor={style.barColor}
                        />
                      )}

                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${isSelected
                              ? style.iconActive
                              : isCompleted
                                ? style.iconDone
                                : "bg-slate-100 text-slate-500 group-hover:text-slate-700"
                            }`}
                        >
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-400">
                              {phase.code}
                            </span>
                            <h3
                              className={`font-display font-bold transition-colors ${isSelected
                                  ? "text-lg text-[#0F172A]"
                                  : "text-sm text-slate-600 group-hover:text-[#0F172A]"
                                }`}
                            >
                              {isSelected ? phase.title : phase.shortTitle}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.div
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
                            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                              {phase.description}
                            </p>
                            <div
                              className={`mt-3.5 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${style.badgeBg} ${style.badgeText}`}
                            >
                              <ShieldCheck
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{phase.badge}</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Large Visual-First Animated Diagram */}
              <div className="lg:col-span-7">
                <div className="min-h-[300px] rounded-3xl border border-slate-200/90 bg-[#F8FAFC] p-4 shadow-lg shadow-slate-900/[0.04] sm:min-h-[360px] sm:p-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`visual-${activePhase.step}`}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.01 : 0.26,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full"
                    >
                      {activePhase.step === 1 && (
                        <StepOneVisual
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      )}
                      {activePhase.step === 2 && (
                        <StepTwoVisual
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      )}
                      {activePhase.step === 3 && (
                        <StepThreeVisual
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Bottom Minimal Scroll Progress & Navigation Cue */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
              {/* Continuous Scroll-Linked Progress Bar */}
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 sm:w-40"
                >
                  <motion.div
                    style={{ scaleX: activeProgress }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-teal-600 via-sky-500 to-indigo-500"
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-500">
                  {activePhase.code} / 0{WORKFLOW_PHASES.length}
                </span>
              </div>

              {/* Scroll Prompt or Next-Section CTA */}
              <div className="flex items-center gap-2 sm:gap-3">
                {activeIndex < WORKFLOW_PHASES.length - 1 ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 sm:text-xs">
                    <span>Scroll untuk langkah berikutnya</span>
                    <ArrowDown
                      className="h-3.5 w-3.5 text-teal-600"
                      aria-hidden="true"
                    />
                  </span>
                ) : (
                  <a
                    href="#roadmap-section"
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-2xs transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900"
                  >
                    <span>Lihat Road Map</span>
                    <ArrowDown
                      className="h-3.5 w-3.5 text-teal-700 transition-transform group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}

                {/* Compact Prev/Next Buttons for Click/Keyboard Users */}
                <div className="hidden items-center gap-1.5 sm:flex">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() => jumpToStep(activeIndex - 1)}
                    aria-label="Langkah sebelumnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex === WORKFLOW_PHASES.length - 1}
                    onClick={() => jumpToStep(activeIndex + 1)}
                    aria-label="Langkah berikutnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
