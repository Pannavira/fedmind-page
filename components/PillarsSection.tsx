"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import {
  AmbientRadialGlow,
  scrollPageTo,
  type AmbientGlowTone,
} from "./MotionProvider";
import {
  ArrowDown,
  ArrowRight,
  AudioWaveform,
  Check,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Lightbulb,
  Lock,
  MessageSquareText,
  ScanFace,
  ShieldCheck,
  Smartphone,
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
import { PILLARS, type PillarItem } from "@/lib/fedmind-data";

interface AccentStyle {
  progressBar: string;
  tabActiveRing: string;
  tabIconActive: string;
  tabIconDone: string;
  storyIconBox: string;
  indexText: string;
  subtitleText: string;
  liveDot: string;
  livePing: string;
  statusPill: string;
  checkBadge: string;
  takeawayBox: string;
  mobilePillActive: string;
}

const SECONDARY_GLOW_TONE: Record<AmbientGlowTone, AmbientGlowTone> = {
  teal: "sky",
  sky: "teal",
  indigo: "sky",
};

const ACCENT_STYLES: Record<PillarItem["accent"], AccentStyle> = {
  teal: {
    progressBar: "bg-[#0D9488]",
    tabActiveRing:
      "border-teal-500/65 shadow-[0_8px_24px_-12px_rgba(13,148,136,0.22)] ring-1 ring-teal-500/15",
    tabIconActive: "bg-[#0D9488] text-white shadow-xs shadow-teal-900/20",
    tabIconDone: "bg-teal-50 text-[#0F766E] ring-1 ring-teal-200/90",
    storyIconBox: "bg-teal-50 text-[#0F766E] ring-1 ring-teal-200/90",
    indexText: "text-[#0D9488]",
    subtitleText: "text-[#0F766E]",
    liveDot: "bg-[#0D9488]",
    livePing: "bg-teal-400/55",
    statusPill: "border-teal-200/90 bg-teal-50/80 text-teal-800",
    checkBadge: "bg-teal-50 text-[#0D9488] ring-1 ring-teal-200/85",
    takeawayBox: "border-[#0D9488] bg-teal-50/45",
    mobilePillActive: "bg-[#0D9488] text-white shadow-xs",
  },
  sky: {
    progressBar: "bg-sky-600",
    tabActiveRing:
      "border-sky-500/65 shadow-[0_8px_24px_-12px_rgba(2,132,199,0.22)] ring-1 ring-sky-500/15",
    tabIconActive: "bg-sky-600 text-white shadow-xs shadow-sky-900/20",
    tabIconDone: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/90",
    storyIconBox: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/90",
    indexText: "text-sky-700",
    subtitleText: "text-sky-700",
    liveDot: "bg-sky-500",
    livePing: "bg-sky-400/55",
    statusPill: "border-sky-200/90 bg-sky-50/80 text-sky-800",
    checkBadge: "bg-sky-50 text-sky-600 ring-1 ring-sky-200/85",
    takeawayBox: "border-sky-600 bg-sky-50/45",
    mobilePillActive: "bg-sky-600 text-white shadow-xs",
  },
  indigo: {
    progressBar: "bg-indigo-600",
    tabActiveRing:
      "border-indigo-500/65 shadow-[0_8px_24px_-12px_rgba(79,70,229,0.22)] ring-1 ring-indigo-500/15",
    tabIconActive: "bg-indigo-600 text-white shadow-xs shadow-indigo-900/20",
    tabIconDone: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/90",
    storyIconBox: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/90",
    indexText: "text-indigo-700",
    subtitleText: "text-indigo-700",
    liveDot: "bg-indigo-500",
    livePing: "bg-indigo-400/55",
    statusPill: "border-indigo-200/90 bg-indigo-50/80 text-indigo-800",
    checkBadge: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/85",
    takeawayBox: "border-indigo-600 bg-indigo-50/45",
    mobilePillActive: "bg-indigo-600 text-white shadow-xs",
  },
};

const PILLAR_ICONS = [HeartHandshake, Lock, Lightbulb] as const;

const PILLAR_STAGE_META: Record<
  string,
  {
    instrumentTitle: string;
    statusLabel: string;
    nextHint: string;
  }
> = {
  multimodal: {
    instrumentTitle: "Fusi Sinyal Multimodal",
    statusLabel: "3 sinyal selaras",
    nextHint: "Selanjutnya: Privasi di Ponsel",
  },
  federated: {
    instrumentTitle: "Pemrosesan Lokal di Ponsel",
    statusLabel: "0 byte keluar",
    nextHint: "Selanjutnya: Hasil Mudah Dibaca",
  },
  xai: {
    instrumentTitle: "Ringkasan Alasan Terukur",
    statusLabel: "Siap diskusi klinis",
    nextHint: "Lihat Cara Kerja Sistem",
  },
};

const PILLAR_RANGES: [number, number][] = [
  [0, 0.34],
  [0.34, 0.67],
  [0.67, 0.98],
];

const JUMP_TARGETS = [0.06, 0.5, 0.86] as const;

const VOICE_BAR_HEIGHTS = [
  [0.42, 0.95, 0.5],
  [0.75, 0.38, 0.88],
  [0.5, 1, 0.45],
  [0.85, 0.45, 0.92],
  [0.4, 0.8, 0.48],
] as const;

const XAI_PREVIEW_BARS = [
  {
    label: "Ekspresi",
    note: "Utama",
    pct: "78%",
    barClass: "bg-[#0D9488]",
  },
  {
    label: "Nada suara",
    note: "Sedang",
    pct: "56%",
    barClass: "bg-sky-500",
  },
  {
    label: "Isi cerita",
    note: "Konteks",
    pct: "38%",
    barClass: "bg-indigo-500",
  },
] as const;

function SegmentProgressFill({
  progress,
  range,
  barColor,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  barColor: string;
}) {
  const scaleX = useTransform(progress, range, [0, 1]);
  return (
    <span
      aria-hidden="true"
      className="mt-2.5 block h-1 w-full overflow-hidden rounded-full bg-slate-200/75"
    >
      <motion.span
        style={{ scaleX }}
        className={`block h-full w-full origin-left rounded-full ${barColor}`}
      />
    </span>
  );
}

/**
 * Quiet, domain-authentic ambient telemetry strip anchored inside the figure stage.
 * Visually reinforces each pillar's mechanism without demanding extra clicks.
 */
function PillarSignalStrip({
  pillarId,
  prefersReducedMotion,
}: {
  pillarId: string;
  prefersReducedMotion: boolean;
}) {
  if (pillarId === "multimodal") {
    return (
      <div
        aria-hidden="true"
        className="grid grid-cols-3 gap-2"
      >
        {/* Modality 1: Verbal Story */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            <span className="truncate text-[11px] font-semibold text-slate-700">
              Cerita
            </span>
          </div>
          <div className="hidden w-7 flex-col gap-1 sm:flex">
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scaleX: [0.68, 1, 0.68] }
              }
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="block h-1 w-full origin-left rounded-full bg-indigo-400/85"
            />
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scaleX: [0.95, 0.58, 0.95] }
              }
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="block h-1 w-4/5 origin-left rounded-full bg-indigo-300/80"
            />
          </div>
        </div>

        {/* Modality 2: Acoustic Prosody */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <AudioWaveform className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="truncate text-[11px] font-semibold text-slate-700">
              Nada suara
            </span>
          </div>
          <div className="hidden h-3.5 items-end gap-[2.5px] sm:flex">
            {VOICE_BAR_HEIGHTS.map((keyframes, idx) => (
              <motion.span
                key={idx}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scaleY: [...keyframes] }
                }
                transition={{
                  duration: 1.9,
                  delay: idx * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ height: "100%" }}
                className="block w-[2.5px] origin-bottom rounded-full bg-sky-500/85"
              />
            ))}
          </div>
        </div>

        {/* Modality 3: Facial Expression */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ScanFace className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
            <span className="truncate text-[11px] font-semibold text-slate-700">
              Ekspresi
            </span>
          </div>
          <span className="relative hidden h-2.5 w-2.5 shrink-0 items-center justify-center sm:flex">
            {!prefersReducedMotion && (
              <motion.span
                animate={{ scale: [1, 1.85, 1], opacity: [0.55, 0, 0.55] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute inset-0 rounded-full bg-teal-400"
              />
            )}
            <span className="relative h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
          </span>
        </div>
      </div>
    );
  }

  if (pillarId === "federated") {
    return (
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200/75 bg-white px-3 py-2"
      >
        <div className="flex items-center gap-2">
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 ring-1 ring-sky-200/80">
            <Smartphone className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11px] font-semibold text-slate-700">
            Suara, video &amp; teks terkunci di ponsel
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 sm:inline-flex">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.25, 0.95, 0.25] }
                }
                transition={{
                  duration: 1.8,
                  delay: dot * 0.22,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="h-1.5 w-1.5 rounded-full bg-sky-500"
              />
            ))}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-teal-200/90 bg-teal-50/75 px-2 py-0.5 font-mono text-[10.5px] font-bold text-teal-800">
            <ShieldCheck className="h-3 w-3 text-[#0D9488]" />
            <span>0 Byte keluar</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-3 gap-2"
    >
      {XAI_PREVIEW_BARS.map((bar, idx) => (
        <div
          key={bar.label}
          className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-2"
        >
          <div className="flex items-baseline justify-between gap-1">
            <span className="truncate text-[11px] font-semibold text-slate-700">
              {bar.label}
            </span>
            <span className="hidden font-mono text-[10px] font-semibold text-slate-400 sm:inline">
              {bar.note}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.52,
                delay: prefersReducedMotion ? 0 : idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ width: bar.pct }}
              className={`h-full origin-left rounded-full ${bar.barClass}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function PillarIllustrationStage({
  activeIndex,
  activePillar,
  prefersReducedMotion,
  stackedCrossfade = false,
  parallaxY,
}: {
  activeIndex: number;
  activePillar: PillarItem;
  prefersReducedMotion: boolean;
  stackedCrossfade?: boolean;
  parallaxY?: MotionValue<number>;
}) {
  const style = ACCENT_STYLES[activePillar.accent];
  const meta =
    PILLAR_STAGE_META[activePillar.id] ?? PILLAR_STAGE_META.multimodal;

  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_34px_-16px_rgba(15,23,42,0.09)]">
      {/* Studio Instrument Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center"
          >
            {!prefersReducedMotion && (
              <motion.span
                animate={{ scale: [1, 1.9, 1], opacity: [0.6, 0, 0.6] }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className={`absolute inset-0 rounded-full ${style.livePing}`}
              />
            )}
            <span
              className={`relative h-2 w-2 rounded-full ${style.liveDot}`}
            />
          </span>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activePillar.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }
              }
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              className="truncate text-xs font-semibold text-slate-700"
            >
              {meta.instrumentTitle}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`hidden rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold sm:inline-flex ${style.statusPill}`}
          >
            {meta.statusLabel}
          </span>
          <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-400">
            GBR. {activePillar.number}
          </span>
        </div>
      </div>

      {/* Zero-Crop Seamless White Studio Stage: matches artwork edges so nothing gets clipped */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-white lg:max-h-[33svh] xl:max-h-[37svh]">
        <motion.div
          style={parallaxY && !prefersReducedMotion ? { y: parallaxY } : undefined}
          className="relative h-full w-full will-change-transform"
        >
          {stackedCrossfade ? (
            PILLARS.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              const inactiveOffset = idx < activeIndex ? -10 : 10;

              return (
                <motion.div
                  key={pillar.id}
                  aria-hidden={!isActive}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1 : prefersReducedMotion ? 1 : 0.985,
                    y: isActive ? 0 : prefersReducedMotion ? 0 : inactiveOffset,
                  }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.42,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`absolute inset-0 ${
                    isActive ? "z-10" : "pointer-events-none z-0"
                  }`}
                >
                  <Image
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 92vw, 48vw"
                    className="object-contain p-2 sm:p-3"
                  />
                </motion.div>
              );
            })
          ) : (
            <Image
              src={activePillar.image}
              alt={activePillar.imageAlt}
              fill
              loading={activeIndex === 0 ? "eager" : "lazy"}
              sizes="(max-width: 1024px) 92vw, 48vw"
              className="object-contain p-2 sm:p-3"
            />
          )}
        </motion.div>
      </div>

      {/* Live Signal Strip + Editorial Caption */}
      <figcaption className="border-t border-slate-100 bg-[#F8FAFC]/85 px-3.5 py-3 sm:px-5 sm:py-3.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePillar.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="space-y-2.5"
          >
            <PillarSignalStrip
              pillarId={activePillar.id}
              prefersReducedMotion={prefersReducedMotion}
            />
            <p className="text-xs leading-relaxed text-slate-600">
              {activePillar.caption}
            </p>
          </motion.div>
        </AnimatePresence>
      </figcaption>
    </figure>
  );
}

function PillarNarrativePanel({
  pillar,
  index,
  prefersReducedMotion,
}: {
  pillar: PillarItem;
  index: number;
  prefersReducedMotion: boolean;
}) {
  const style = ACCENT_STYLES[pillar.accent];
  const Icon = PILLAR_ICONS[index] ?? HeartHandshake;

  return (
    <div className="flex flex-col">
      {/* Pillar Eyebrow */}
      <div className="flex items-center gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${style.storyIconBox}`}
        >
          <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
        </span>

        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <span
            className={`font-mono text-xs font-bold tabular-nums ${style.indexText}`}
          >
            Pilar {pillar.number} dari 0{PILLARS.length}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            &middot;
          </span>
          <span className={`text-xs font-semibold ${style.subtitleText}`}>
            {pillar.subtitle}
          </span>
        </div>
      </div>

      {/* Main Pillar Title */}
      <h3 className="mt-3 font-display text-xl font-extrabold tracking-[-0.022em] text-[#0F172A] sm:mt-3.5 sm:text-2xl xl:text-[1.82rem] xl:leading-[1.16]">
        {pillar.title}
      </h3>

      {/* Plain-Language Description */}
      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 xl:text-[15.5px] xl:leading-relaxed">
        {pillar.description}
      </p>

      {/* Tactile Key Points (visible across all breakpoints) */}
      <ul className="mt-4 space-y-2">
        {pillar.highlights.map((point, idx) => (
          <motion.li
            key={point}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.26,
              delay: prefersReducedMotion ? 0 : 0.05 + idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="group flex items-start gap-2.5 rounded-xl border border-transparent bg-white/60 px-3 py-2 text-sm leading-snug text-slate-700 transition-colors hover:border-slate-200/90 hover:bg-white"
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-transform duration-200 group-hover:scale-105 ${style.checkBadge}`}
            >
              <Check className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
            </span>
            <span>{point}</span>
          </motion.li>
        ))}
      </ul>

      {/* Quiet Editorial Takeaway */}
      <div
        className={`mt-4 rounded-r-xl border-l-2 px-3.5 py-2.5 ${style.takeawayBox}`}
      >
        <p className="text-xs font-semibold leading-relaxed text-[#0F172A] sm:text-sm">
          {pillar.takeaway}
        </p>
      </div>
    </div>
  );
}

/**
 * Unclipped responsive layout for mobile/tablet (< lg) and reduced-motion users.
 * Features a sticky scroll-spy pill bar and full, uncramped chapter cards.
 */
function StackedPillarsView({
  prefersReducedMotion,
}: {
  prefersReducedMotion: boolean;
}) {
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const lenis = useLenis();

  useEffect(() => {
    const elements = cardRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const topEntry = visible[0];
        if (!topEntry) return;
        const foundIdx = elements.indexOf(topEntry.target as HTMLElement);
        if (foundIdx !== -1) {
          setActiveMobileIdx(foundIdx);
        }
      },
      {
        rootMargin: "-22% 0px -45% 0px",
        threshold: [0.15, 0.4, 0.7],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToChapter = (index: number) => {
    const target = cardRefs.current[index];
    if (!target || typeof window === "undefined") return;
    setActiveMobileIdx(index);

    const navOffset = window.innerWidth >= 640 ? 136 : 124;
    const y = target.getBoundingClientRect().top + window.scrollY - navOffset;
    scrollPageTo(lenis, y, { immediate: prefersReducedMotion });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
      {/* Editorial Intro */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-teal-700 uppercase">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#0D9488]"
          />
          <span>Tiga Keunggulan Utama</span>
        </p>

        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0F172A] sm:text-3xl">
          Tiga Pilar Utama FED-MIND
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Tiga prinsip sederhana agar Anda merasa didengar, aman bercerita, dan
          mengerti kondisi diri sendiri.
        </p>
      </div>

      {/* Sticky Quick-Jump Pillar Switcher */}
      <div className="sticky top-16 z-30 -mx-4 mt-7 border-y border-slate-200/80 bg-[#F8FAFC]/92 px-4 py-2.5 backdrop-blur-md sm:top-[72px] sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
        <div
          role="group"
          aria-label="Navigasi cepat tiga pilar FED-MIND"
          className="grid grid-cols-3 gap-1.5 sm:gap-2"
        >
          {PILLARS.map((pillar, idx) => {
            const isCurrent = activeMobileIdx === idx;
            const style = ACCENT_STYLES[pillar.accent];
            return (
              <button
                key={pillar.id}
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => scrollToChapter(idx)}
                className={`relative flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition-colors ${
                  isCurrent
                    ? "text-white"
                    : "text-slate-600 hover:bg-white hover:text-[#0F172A]"
                }`}
              >
                {isCurrent && (
                  <motion.span
                    layoutId={
                      prefersReducedMotion ? undefined : "pillars-mobile-pill"
                    }
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-xl ${style.mobilePillActive}`}
                  />
                )}
                <span className="relative z-10 font-mono text-[11px] opacity-85">
                  {pillar.number}
                </span>
                <span className="relative z-10 truncate">
                  {pillar.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Unclipped Chapter Cards */}
      <div className="mt-8 space-y-8 sm:mt-10 sm:space-y-10">
        {PILLARS.map((pillar, idx) => {
          const isFocused = activeMobileIdx === idx;
          const style = ACCENT_STYLES[pillar.accent];

          return (
            <article
              key={pillar.id}
              ref={(node) => {
                cardRefs.current[idx] = node;
              }}
              className={`rounded-3xl border bg-white/80 p-4 transition-all duration-300 sm:p-6 lg:p-8 ${
                isFocused
                  ? `${style.tabActiveRing} bg-white`
                  : "border-slate-200/85 shadow-2xs"
              }`}
            >
              <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-6">
                  <PillarIllustrationStage
                    activeIndex={idx}
                    activePillar={pillar}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
                <div className="lg:col-span-6">
                  <PillarNarrativePanel
                    pillar={pillar}
                    index={idx}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 flex justify-center">
        <a
          href="#workflow-section"
          className="group inline-flex items-center gap-2 rounded-2xl border border-slate-300/90 bg-white px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900 sm:text-sm"
        >
          <span>Lihat Cara Kerja Sistem</span>
          <ArrowDown
            className="h-4 w-4 text-teal-700 transition-transform group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

/**
 * Desktop (lg+) sticky choreographed split-stage:
 * Immediate clarity from pixel 0 (zero empty-screen dead zone),
 * continuous spring-smoothed progress rails, and flicker-free click/keyboard jumps.
 */
function DesktopScrollPillars() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const programmaticLockRef = useRef<{
    targetProgress: number;
    expiresAt: number;
  } | null>(null);
  const lenis = useLenis();

  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 72px", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    mass: 0.18,
  });

  const overallProgress = useTransform(smoothProgress, [0, 0.98], [0, 1]);
  const illustrationParallaxY = useTransform(smoothProgress, [0, 1], [8, -8]);

  // Clear programmatic jump lock immediately if the user takes manual scroll control
  useEffect(() => {
    const releaseLock = () => {
      programmaticLockRef.current = null;
    };

    window.addEventListener("wheel", releaseLock, { passive: true });
    window.addEventListener("touchmove", releaseLock, { passive: true });
    return () => {
      window.removeEventListener("wheel", releaseLock);
      window.removeEventListener("touchmove", releaseLock);
    };
  }, []);

  const syncIndexFromProgress = (latest: number) => {
    const lock = programmaticLockRef.current;
    if (lock) {
      const now = performance.now();
      const reached = Math.abs(latest - lock.targetProgress) <= 0.045;
      if (!reached && now < lock.expiresAt) {
        return;
      }
      programmaticLockRef.current = null;
    }

    const nextIndex = latest < 0.34 ? 0 : latest < 0.67 ? 1 : 2;
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      syncIndexFromProgress(smoothProgress.get());
    });
    return () => window.cancelAnimationFrame(frame);
  }, [smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", syncIndexFromProgress);

  const jumpToPillar = useCallback(
    (index: number, focusButton = false) => {
      const clamped = Math.max(0, Math.min(PILLARS.length - 1, index));
      const targetProgress = JUMP_TARGETS[clamped] ?? 0.06;

      programmaticLockRef.current = {
        targetProgress,
        expiresAt: performance.now() + 750,
      };
      setActiveIndex(clamped);

      if (focusButton) {
        tabRefs.current[clamped]?.focus();
      }

      const runway = runwayRef.current;
      if (!runway || typeof window === "undefined") return;

      const stickyTop = 72;
      const rect = runway.getBoundingClientRect();
      const runwayTop = rect.top + window.scrollY;
      const startY = runwayTop - stickyTop;
      const endY = runwayTop + runway.offsetHeight - window.innerHeight;
      const travel = Math.max(1, endY - startY);

      scrollPageTo(lenis, startY + travel * targetProgress, {
        onComplete: () => {
          programmaticLockRef.current = null;
        },
      });
    },
    [lenis]
  );

  const handleSegmentKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      jumpToPillar((index + 1) % PILLARS.length, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      jumpToPillar((index - 1 + PILLARS.length) % PILLARS.length, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      jumpToPillar(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      jumpToPillar(PILLARS.length - 1, true);
    }
  };

  const activePillar = PILLARS[activeIndex] ?? PILLARS[0];
  const activeMeta =
    PILLAR_STAGE_META[activePillar.id] ?? PILLAR_STAGE_META.multimodal;

  return (
    <div ref={runwayRef} className="relative h-[280svh] min-h-[1880px]">
      <div className="sticky top-[72px] flex h-[calc(100svh-72px)] min-h-[600px] flex-col overflow-hidden [contain:layout_style]">
        {/* Whisper-soft feathered clinical dot matrix */}
        <div
          aria-hidden="true"
          className="clinical-grid-bg pointer-events-none absolute inset-0 opacity-35"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 72% 62% at 50% 50%, #000 0%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 72% 62% at 50% 50%, #000 0%, transparent 100%)",
          }}
        />

        {/* Dual calm ambient washes crossfading cleanly per active pillar */}
        <AmbientRadialGlow
          activeTone={activePillar.accent}
          className="top-1/2 -left-36 h-[30rem] w-[30rem] -translate-y-1/2"
        />
        <AmbientRadialGlow
          activeTone={SECONDARY_GLOW_TONE[activePillar.accent]}
          className="-right-32 -bottom-4 h-[26rem] w-[26rem]"
        />

        <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-8 py-5 xl:py-6">
          {/* Top Editorial Header + 3-Pillar Interactive Rail */}
          <div className="relative z-20 space-y-4">
            <div className="flex items-end justify-between gap-8">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-teal-700 uppercase">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#0D9488]"
                  />
                  <span>Tiga Keunggulan Utama</span>
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0F172A] xl:text-[1.95rem] xl:leading-[1.15]">
                  Tiga Pilar Utama FED-MIND
                </h2>
              </div>

              <p className="max-w-md text-right text-[13.5px] leading-relaxed text-slate-600 xl:text-sm">
                Tiga prinsip sederhana agar Anda merasa didengar, aman
                bercerita, dan mengerti kondisi diri sendiri.
              </p>
            </div>

            {/* 3 Interactive Pillar Cards with Shared Gliding Surface & Live Scroll Fill */}
            <div
              role="group"
              aria-label="Pilih pilar utama FED-MIND"
              className="grid grid-cols-3 gap-3"
            >
              {PILLARS.map((pillar, index) => {
                const isSelected = activeIndex === index;
                const isPassed = index < activeIndex;
                const style = ACCENT_STYLES[pillar.accent];
                const Icon = PILLAR_ICONS[index] ?? HeartHandshake;

                return (
                  <button
                    key={pillar.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    aria-current={isSelected ? "step" : undefined}
                    onClick={() => jumpToPillar(index)}
                    onKeyDown={(event) => handleSegmentKeyDown(event, index)}
                    className={`group relative rounded-2xl border px-4 py-3 text-left transition-colors duration-200 ${
                      isSelected
                        ? "border-transparent"
                        : "border-slate-200/85 bg-white/60 hover:border-slate-300/90 hover:bg-white/90"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="pillars-active-segment-glow"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 32,
                        }}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-2xl border bg-white ${style.tabActiveRing}`}
                      />
                    )}

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 ${
                              isSelected
                                ? style.tabIconActive
                                : isPassed
                                  ? style.tabIconDone
                                  : "bg-slate-100 text-slate-500 group-hover:text-slate-700"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`font-mono text-[11px] font-bold tabular-nums ${
                                  isSelected
                                    ? style.indexText
                                    : isPassed
                                      ? "text-slate-600"
                                      : "text-slate-400"
                                }`}
                              >
                                {pillar.number}
                              </span>
                              <span
                                className={`truncate font-display text-sm font-bold transition-colors ${
                                  isSelected
                                    ? "text-[#0F172A]"
                                    : "text-slate-700 group-hover:text-[#0F172A]"
                                }`}
                              >
                                {pillar.title}
                              </span>
                            </div>
                          </div>
                        </div>

                        {isPassed && (
                          <span
                            aria-hidden="true"
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 text-[#0D9488]"
                          >
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                        )}
                      </div>

                      <SegmentProgressFill
                        progress={smoothProgress}
                        range={PILLAR_RANGES[index] ?? [0, 1]}
                        barColor={style.progressBar}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center Focal Split-Stage */}
          <div className="relative z-10 my-auto py-3">
            <div className="grid grid-cols-12 items-center gap-8 xl:gap-12">
              {/* Left: Studio Illustration + Live Signal Strip */}
              <div className="col-span-6">
                <PillarIllustrationStage
                  activeIndex={activeIndex}
                  activePillar={activePillar}
                  prefersReducedMotion={false}
                  stackedCrossfade
                  parallaxY={illustrationParallaxY}
                />
              </div>

              {/* Right: Animated Narrative + Highlights */}
              <div className="col-span-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activePillar.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{
                      duration: 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <PillarNarrativePanel
                      pillar={activePillar}
                      index={activeIndex}
                      prefersReducedMotion={false}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Bottom Stage Progress & Contextual Navigation */}
          <div className="relative z-20 flex items-center justify-between gap-4 border-t border-slate-200/80 pt-3">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="h-1.5 w-36 overflow-hidden rounded-full bg-slate-200/90"
              >
                <motion.div
                  style={{ scaleX: overallProgress }}
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#0D9488] via-sky-500 to-indigo-600"
                />
              </div>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500">
                Pilar {activePillar.number} / 0{PILLARS.length}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                &middot;
              </span>
              <span className="text-xs font-medium text-slate-500">
                Gunakan scroll atau klik pilar di atas
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {activeIndex < PILLARS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => jumpToPillar(activeIndex + 1)}
                  className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-teal-300 hover:bg-teal-50/60 hover:text-[#0F172A]"
                >
                  <span>{activeMeta.nextHint}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-teal-700 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <a
                  href="#workflow-section"
                  className="group inline-flex items-center gap-1.5 rounded-xl border border-teal-300/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-teal-500 hover:bg-teal-50 hover:text-teal-950"
                >
                  <span>{activeMeta.nextHint}</span>
                  <ArrowDown
                    className="h-3.5 w-3.5 text-teal-700 transition-transform group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => jumpToPillar(activeIndex - 1)}
                  aria-label="Pilar sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={activeIndex === PILLARS.length - 1}
                  onClick={() => jumpToPillar(activeIndex + 1)}
                  aria-label="Pilar berikutnya"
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
  );
}

export function PillarsSection() {
  const prefersReducedMotion = useReducedMotion() === true;

  return (
    <section
      id="pillars-section"
      aria-label="Tiga Pilar Utama FED-MIND"
      className="relative scroll-mt-16 border-b border-slate-200/80 bg-[#F8FAFC] sm:scroll-mt-[72px]"
    >
      {prefersReducedMotion ? (
        <StackedPillarsView prefersReducedMotion />
      ) : (
        <>
          <div className="lg:hidden">
            <StackedPillarsView prefersReducedMotion={false} />
          </div>
          <div className="hidden lg:block">
            <DesktopScrollPillars />
          </div>
        </>
      )}
    </section>
  );
}
