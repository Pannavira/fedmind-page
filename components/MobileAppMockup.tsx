"use client";

import { useId, useState, type KeyboardEvent } from "react";
import {
  AlignLeft,
  ArrowRight,
  AudioWaveform,
  BarChart3,
  CheckCircle2,
  Eye,
  FlaskConical,
  Home,
  Hourglass,
  Info,
  Lock,
  Mic,
  Puzzle,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Tag,
  TrendingUp,
  Video,
  VolumeX,
  Wifi,
} from "lucide-react";
import { motion } from "framer-motion";

type BottomNavTab = "home" | "simulasi" | "analisa" | "history" | "settings";
type ModalitySubTab = "ringkasan" | "visual" | "audio" | "teks";

const SUB_TABS: { id: ModalitySubTab; label: string }[] = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "visual", label: "Visual" },
  { id: "audio", label: "Audio" },
  { id: "teks", label: "Teks" },
];

// Deterministic prosody waveform bars modeled after screenshot/audiomodal.jpg
const WAVEFORM_BARS: { h: number; active: boolean; t: string }[] = [
  { h: 16, active: false, t: "1.2" },
  { h: 14, active: false, t: "2.4" },
  { h: 52, active: true, t: "3.6" },
  { h: 78, active: true, t: "4.8" },
  { h: 92, active: true, t: "6.0" },
  { h: 86, active: true, t: "7.2" },
  { h: 66, active: true, t: "8.4" },
  { h: 40, active: true, t: "9.2" },
  { h: 18, active: false, t: "9.8" },
  { h: 24, active: false, t: "10.1" },
  { h: 64, active: true, t: "10.5" },
  { h: 44, active: true, t: "12.0" },
  { h: 72, active: true, t: "14.2" },
  { h: 82, active: true, t: "16.5" },
  { h: 58, active: true, t: "18.8" },
  { h: 20, active: false, t: "20.4" },
  { h: 70, active: true, t: "22.6" },
  { h: 88, active: true, t: "25.0" },
  { h: 62, active: true, t: "27.4" },
  { h: 48, active: true, t: "29.8" },
  { h: 22, active: false, t: "31.5" },
  { h: 60, active: true, t: "33.8" },
  { h: 74, active: true, t: "36.2" },
  { h: 56, active: true, t: "38.5" },
  { h: 46, active: true, t: "40.4" },
  { h: 34, active: true, t: "42.0" },
];

const FACS_FRAMES = [
  { time: "0.0", status: "Wajah Terdeteksi Jelas • Kontak Mata Stabil", eyeOpen: 68 },
  { time: "2.6", status: "Ekspresi Netral • Posisi Kepala Tegak (-4.8°)", eyeOpen: 71 },
  { time: "5.2", status: "Senyum Ringan (AU12) • Afek Terjaga", eyeOpen: 74 },
  { time: "8.0", status: "Fokus Bicara • Sedikit Ketegangan Alis (AU04)", eyeOpen: 66 },
  { time: "10.5", status: "Kontak Visual Stabil • Dinamika Motorik Wajar", eyeOpen: 69 },
  { time: "13.2", status: "Wajah Terdeteksi Jelas • Ekspresi Konsisten", eyeOpen: 70 },
];

const FLOATING_CALLOUTS = [
  {
    id: "privacy",
    positionClass: "-left-16 top-16 mockup-callout--tl",
    floatClass: "mockup-float-tl",
    cardBorderClass: "border-teal-200/80",
    iconBoxClass: "bg-teal-50 text-teal-700",
    Icon: ShieldCheck,
    title: "ONNX Runtime v2.4",
    subtitle: "100% Komputasi Lokal",
  },
  {
    id: "xai",
    positionClass: "-right-12 bottom-24 mockup-callout--br",
    floatClass: "mockup-float-br",
    cardBorderClass: "border-sky-200/80",
    iconBoxClass: "bg-sky-50 text-sky-700",
    Icon: Sparkles,
    title: "PHQ-8 • Shapley XAI",
    subtitle: "FACS + Prosodi + E5",
  },
] as const;

export function MobileAppMockup() {
  const baseId = useId();
  const [navTab, setNavTab] = useState<BottomNavTab>("simulasi");
  const [subTab, setSubTab] = useState<ModalitySubTab>("ringkasan");
  const [facsStep, setFacsStep] = useState<number>(0);
  const [waveIndex, setWaveIndex] = useState<number>(10); // t=10.5 dtk
  const [homeFilter, setHomeFilter] = useState<"all" | "review" | "verified">("all");

  const activeFrame = FACS_FRAMES[facsStep] ?? FACS_FRAMES[0];
  const activeWave = WAVEFORM_BARS[waveIndex] ?? WAVEFORM_BARS[10];

  const handleSubTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const nextIndex =
        event.key === "ArrowRight"
          ? (index + 1) % SUB_TABS.length
          : (index - 1 + SUB_TABS.length) % SUB_TABS.length;
      const next = SUB_TABS[nextIndex];
      setSubTab(next.id);
      document.getElementById(`${baseId}-subtab-${next.id}`)?.focus();
    }
  };

  return (
    <div className="mockup-stage relative mx-auto w-full max-w-[385px] lg:max-w-[404px]">
      {/* Soft ambient clinical glow behind smartphone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 rounded-[3.5rem]"
        style={{
          background:
            "radial-gradient(ellipse at 42% 52%, rgb(153 246 228 / 0.42) 0%, rgb(186 230 253 / 0.28) 46%, transparent 72%)",
        }}
      />

      {/* Floating Desktop Callouts (Top-Left Privacy & Bottom-Right XAI) */}
      {FLOATING_CALLOUTS.map(
        ({
          id,
          positionClass,
          floatClass,
          cardBorderClass,
          iconBoxClass,
          Icon,
          title,
          subtitle,
        }) => (
          <div
            key={id}
            aria-hidden="true"
            className={`mockup-callout pointer-events-none absolute z-20 hidden xl:block ${positionClass}`}
          >
            <div
              className={`${floatClass} flex items-center gap-2 rounded-2xl border ${cardBorderClass} bg-white/95 px-3 py-2 shadow-lg shadow-slate-900/5 backdrop-blur-sm`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconBoxClass}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-[#0F172A]">{title}</p>
                <p className="text-[10px] text-slate-500">{subtitle}</p>
              </div>
            </div>
          </div>
        )
      )}

      {/* Realistic Android Smartphone Frame */}
      <div className="relative z-10 rounded-[2.65rem] border-[6px] border-[#0F172A] bg-[#0F172A] p-1.5 shadow-[0_26px_64px_-16px_rgba(15,23,42,0.3)]">
        {/* Inner App Screen */}
        <div className="mockup-screen flex flex-col overflow-hidden rounded-[2.15rem] bg-[#F4F7F9] text-[#0F172A]">
          {/* Android Status Bar (adapts to teal header on Home screen!) */}
          <div
            className={`flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[10.5px] font-semibold transition-colors ${
              navTab === "home"
                ? "bg-[#0D9D8F] text-white/95"
                : "bg-white text-slate-700"
            }`}
          >
            <span className="tabular-nums">11:28</span>
            <span
              aria-hidden="true"
              className="h-3.5 w-16 rounded-full bg-[#0F172A]/90"
            />
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-bold opacity-80">4G</span>
              <Wifi className="h-3 w-3" aria-hidden="true" />
              <span
                className={`rounded border px-1 py-0 text-[9px] font-bold leading-tight ${
                  navTab === "home"
                    ? "border-white/70 text-white"
                    : "border-slate-400 text-slate-700"
                }`}
              >
                90
              </span>
            </div>
          </div>

          {/* ==========================================================
              MAIN SCREEN BODY (Tall Android viewport, hidden scrollbar)
             ========================================================== */}
          <div className="no-scrollbar h-[560px] overflow-y-auto overscroll-contain sm:h-[600px]">
            {/* ==================== 1. HOME SCREEN (homepage.jpg) ==================== */}
            {navTab === "home" && (
              <div className="bg-[#0D9D8F]">
                {/* Teal Header */}
                <div className="px-4 pt-2 pb-5 text-white">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-extrabold tracking-tight">
                        FEDMIND Prototype 1
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-teal-50/95">
                        Sistem Pendukung Keputusan &amp; Verifikasi Model
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNavTab("settings")}
                      aria-label="Pengaturan edge node"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25"
                    >
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Edge Node Status Pill */}
                  <div className="mt-3 flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    <span
                      aria-hidden="true"
                      className="edge-pulse h-2 w-2 shrink-0 rounded-full bg-emerald-300"
                    />
                    <span className="truncate">
                      Edge Node Siap • ONNX Runtime v2.4 • Komputasi Lokal
                    </span>
                  </div>
                </div>

                {/* Rounded White Content Sheet */}
                <div className="rounded-t-[1.6rem] bg-[#F8FAFC] px-4 pt-4 pb-5">
                  {/* Search Placeholder */}
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] text-slate-400 shadow-2xs">
                    <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Cari ID klien atau kategori risiko...</span>
                  </div>

                  {/* Layanan Asesmen */}
                  <p className="mt-4 font-display text-xs font-extrabold text-[#0D9488]">
                    Layanan Asesmen
                  </p>

                  <div className="relative mt-2 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F9D8F] via-[#0D9488] to-[#0B7F75] p-4 text-white shadow-md shadow-teal-900/15">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-white/10"
                    />
                    <div className="relative flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-bold">
                          Asesmen Baru
                        </span>
                        <p className="mt-2 font-display text-[14px] font-extrabold leading-tight">
                          Mulai Pemeriksaan Pasien
                        </p>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-teal-50/90">
                          Observasi multimodal kamera &amp; audio langsung untuk
                          skrining depresi.
                        </p>
                      </div>
                      <span className="mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                        <Video className="h-4 w-4 text-white" aria-hidden="true" />
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNavTab("simulasi");
                        setSubTab("ringkasan");
                      }}
                      className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#0F766E] shadow-xs transition-transform hover:scale-[1.02]"
                    >
                      <span>Buka Sesi Pemeriksaan</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* 3-Column Metrics Row */}
                  <div className="mt-3 grid grid-cols-3 divide-x divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-white py-2.5 text-center shadow-2xs">
                    <div>
                      <p className="font-display text-sm font-extrabold text-[#0F172A]">2</p>
                      <p className="text-[9.5px] font-medium text-slate-500">Total Sesi</p>
                    </div>
                    <div>
                      <p className="font-display text-sm font-extrabold text-amber-600">1</p>
                      <p className="text-[9.5px] font-medium text-slate-500">Perlu Review</p>
                    </div>
                    <div>
                      <p className="font-display text-sm font-extrabold text-rose-600">0</p>
                      <p className="text-[9.5px] font-medium text-slate-500">Triase Kritis</p>
                    </div>
                  </div>

                  {/* Daftar Pasien & Riwayat */}
                  <div className="mt-4 flex items-center justify-between">
                    <p className="font-display text-xs font-extrabold text-[#0D9488]">
                      Daftar Pasien &amp; Riwayat
                    </p>
                    <button
                      type="button"
                      onClick={() => setNavTab("history")}
                      className="text-[10.5px] font-bold text-[#0F766E] hover:underline"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  <div className="mt-2 flex items-center gap-1 rounded-full bg-slate-200/60 p-0.5 text-[10px] font-semibold">
                    {[
                      { id: "all" as const, label: "Semua (2)" },
                      { id: "review" as const, label: "Perlu Review (1)" },
                      { id: "verified" as const, label: "Terverifikasi (1)" },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setHomeFilter(pill.id)}
                        className={`flex-1 rounded-full py-1 text-center transition-colors ${
                          homeFilter === pill.id
                            ? "bg-[#0D9488] text-white shadow-2xs"
                            : "text-slate-600 hover:text-[#0F172A]"
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  {/* Mini Patient Row */}
                  <button
                    type="button"
                    onClick={() => {
                      setNavTab("simulasi");
                      setSubTab("ringkasan");
                    }}
                    className="mt-2.5 flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left transition-colors hover:border-teal-300"
                  >
                    <div>
                      <p className="text-[11px] font-bold text-[#0F172A]">P-SYNTH-04</p>
                      <p className="text-[9.5px] text-slate-500">
                        PHQ-8: 6.5 / 24.0 • Low Risk
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9.5px] font-bold text-amber-700 ring-1 ring-amber-200">
                      Belum Diverifikasi
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* ==================== 2. SIMULASI SCREEN (hasil + explain + face + audio + text) ==================== */}
            {navTab === "simulasi" && (
              <div>
                {/* Sticky Top App Header inside Phone */}
                <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white px-4 pt-1.5 pb-0">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <div>
                      <p className="font-display text-[13px] font-extrabold text-[#0F172A]">
                        Asesmen: P-SYNTH-04
                      </p>
                      <p className="text-[10px] font-medium text-slate-500">
                        Hasil Skrining Model Multimodal
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[9.5px] font-bold text-teal-800 ring-1 ring-teal-200/80">
                      <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                      On-Device
                    </span>
                  </div>

                  {/* Real Modality Sub-Navigation Tabs */}
                  <div
                    role="tablist"
                    aria-label="Detail asesmen multimodal P-SYNTH-04"
                    className="grid grid-cols-4 border-t border-slate-100"
                  >
                    {SUB_TABS.map((tab, idx) => {
                      const isSelected = subTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          id={`${baseId}-subtab-${tab.id}`}
                          aria-selected={isSelected}
                          tabIndex={isSelected ? 0 : -1}
                          onClick={() => setSubTab(tab.id)}
                          onKeyDown={(e) => handleSubTabKeyDown(e, idx)}
                          className={`min-h-[34px] py-2 text-center text-[10.5px] font-bold transition-colors ${
                            isSelected
                              ? "text-[#0D9488]"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SUB-TAB 1: RINGKASAN & FAKTOR MULTIMODAL (hasil.jpg + explainmodal.jpg) */}
                <div
                  role="tabpanel"
                  aria-labelledby={`${baseId}-subtab-ringkasan`}
                  hidden={subTab !== "ringkasan"}
                  className="space-y-3 p-3.5"
                >
                  {/* Score Card (hasil.jpg) */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-50 text-[#0D9488]">
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-xs font-extrabold text-[#0F172A]">
                            P-SYNTH-04
                          </p>
                          <p className="text-[9.5px] text-slate-400">
                            01 Dec 2026, 11:28
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[9.5px] font-bold text-amber-700 ring-1 ring-amber-200">
                        <Hourglass className="h-2.5 w-2.5" aria-hidden="true" />
                        Belum Diverifikasi
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-3xl font-extrabold tabular-nums text-[#00A86B]">
                          6.5
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          / 24.0
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700 ring-1 ring-emerald-300/80">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        LOW RISK (&lt; 8.0)
                      </span>
                    </div>

                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-2.5 text-[10.5px] leading-relaxed text-slate-700">
                      <Info
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>
                        Estimasi skor PHQ-8 berada di bawah ambang klinis (&lt;
                        8.0). Tidak terindikasi simtomatologi depresif mayor pada
                        observasi multimodal.
                      </span>
                    </div>
                  </div>

                  {/* Faktor Observasi Multimodal (explainmodal.jpg) */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
                        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#0F172A]">
                          Faktor Observasi Multimodal
                        </p>
                        <p className="text-[9.5px] text-slate-500">
                          Ketuk kanal untuk inspeksi detail XAI
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {/* 1. Linguistik */}
                      <button
                        type="button"
                        onClick={() => setSubTab("teks")}
                        className="w-full rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/30"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                            <AlignLeft className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                            <span>Bahasa &amp; Tutur Kata (Linguistik)</span>
                          </span>
                          <span className="font-bold tabular-nums text-blue-600">
                            31.3%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <motion.div
                            initial={false}
                            animate={{ width: "31.3%" }}
                            className="h-full rounded-full bg-blue-600"
                          />
                        </div>
                      </button>

                      {/* 2. Visual */}
                      <button
                        type="button"
                        onClick={() => setSubTab("visual")}
                        className="w-full rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5 text-left transition-colors hover:border-teal-300 hover:bg-teal-50/30"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                            <Smile className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                            <span>Ekspresi Wajah &amp; Kontak Visual</span>
                          </span>
                          <span className="font-bold tabular-nums text-[#0D9488]">
                            27.9%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <motion.div
                            initial={false}
                            animate={{ width: "27.9%" }}
                            className="h-full rounded-full bg-[#0D9488]"
                          />
                        </div>
                      </button>

                      {/* 3. Akustik (Paling Dominan) */}
                      <button
                        type="button"
                        onClick={() => setSubTab("audio")}
                        className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-2.5 text-left transition-colors hover:border-indigo-400"
                      >
                        <div className="flex items-center justify-between gap-1.5 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                            <AudioWaveform className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                            <span>Karakter &amp; Nada Suara</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700">
                              Paling Dominan
                            </span>
                            <span className="font-bold tabular-nums text-indigo-600">
                              40.8%
                            </span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <motion.div
                            initial={false}
                            animate={{ width: "40.8%" }}
                            className="h-full rounded-full bg-indigo-500"
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* SUB-TAB 2: VISUAL / FACS (facemodal.jpg + facemodal2.jpg) */}
                <div
                  role="tabpanel"
                  aria-labelledby={`${baseId}-subtab-visual`}
                  hidden={subTab !== "visual"}
                  className="space-y-3 p-3.5"
                >
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
                          <Smile className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <p className="font-display text-xs font-extrabold leading-tight text-[#0F172A]">
                          Observasi Ekspresi &amp; Afek Wajah
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700">
                        Wajah Terdeteksi 100%
                      </span>
                    </div>

                    {/* Dark Navy FACS Mesh Viewport (facemodal.jpg) */}
                    <div className="relative mt-3 overflow-hidden rounded-2xl bg-[#0B1628] p-3 text-white">
                      <div className="flex items-center justify-between gap-1 text-[9.5px] font-semibold">
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-950/60 px-2 py-0.5 text-emerald-300">
                          <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                          FACS Tracked (94%)
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-200">
                          FACS Mesh ON
                        </span>
                      </div>

                      {/* Geometric FACS Landmark SVG */}
                      <div className="my-2 flex justify-center">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 180 124"
                          className="h-28 w-44"
                          fill="none"
                        >
                          {/* Corner tracking brackets */}
                          <path d="M26 24V12H38" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M154 24V12H142" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M26 100V112H38" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M154 100V112H142" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                          {/* Head boundary circle */}
                          <circle
                            cx="90"
                            cy="62"
                            r="44"
                            fill="rgba(56, 189, 248, 0.08)"
                            stroke="rgba(56, 189, 248, 0.25)"
                            strokeWidth="1.2"
                          />
                          {/* Brow lines (AU04) */}
                          <path d="M64 42L80 44" stroke="#5EEAD4" strokeWidth="1.6" strokeLinecap="round" />
                          <path d="M116 42L100 44" stroke="#5EEAD4" strokeWidth="1.6" strokeLinecap="round" />
                          {/* Eyes-to-nose FACS triangle */}
                          <path
                            d="M72 51L108 51L90 70Z"
                            stroke="#2DD4BF"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                            fill="rgba(45, 212, 191, 0.08)"
                          />
                          <circle cx="72" cy="51" r="2.8" fill="#5EEAD4" />
                          <circle cx="108" cy="51" r="2.8" fill="#5EEAD4" />
                          <circle cx="90" cy="70" r="2.5" fill="#5EEAD4" />
                          {/* Mouth landmarks (AU12 / AU15) */}
                          <path
                            d="M74 86L90 86L106 86"
                            stroke="#5EEAD4"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                          <circle cx="74" cy="86" r="2.6" fill="#5EEAD4" />
                          <circle cx="90" cy="86" r="2.6" fill="#5EEAD4" />
                          <circle cx="106" cy="86" r="2.6" fill="#5EEAD4" />
                        </svg>
                      </div>

                      <div className="flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-[9.5px]">
                        <span className="rounded-md bg-teal-600/80 px-1.5 py-0.5 font-mono font-bold text-teal-50">
                          {activeFrame.time}s
                        </span>
                        <span className="truncate text-slate-200">
                          {activeFrame.status}
                        </span>
                      </div>
                    </div>

                    {/* Interactive Observation Timeline Scrubber */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-slate-600">
                          Garis Waktu Observasi:
                        </span>
                        <span className="font-bold text-[#0D9488]">
                          Cuplikan {facsStep + 1} dari {FACS_FRAMES.length} ({activeFrame.time} dtk)
                        </span>
                      </div>
                      <label htmlFor={`${baseId}-facs-range`} className="visually-hidden">
                        Geser garis waktu observasi wajah
                      </label>
                      <input
                        id={`${baseId}-facs-range`}
                        type="range"
                        min={0}
                        max={FACS_FRAMES.length - 1}
                        value={facsStep}
                        onChange={(e) => setFacsStep(Number(e.target.value))}
                        className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#0D9488]"
                      />
                    </div>

                    {/* FACS Action Unit Indicators (facemodal2.jpg) */}
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#0F172A]">Alis &amp; Dahi</span>
                          <span className="rounded bg-amber-50 px-1 font-bold text-amber-700">
                            54%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200">
                          <div className="h-full w-[54%] rounded-full bg-amber-500" />
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#0F172A]">Kontak Visual</span>
                          <span className="rounded bg-sky-50 px-1 font-bold text-sky-700">
                            {activeFrame.eyeOpen}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-sky-600 transition-all"
                            style={{ width: `${activeFrame.eyeOpen}%` }}
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#0F172A]">Senyum (AU12)</span>
                          <span className="rounded bg-emerald-50 px-1 font-bold text-emerald-700">
                            31%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200">
                          <div className="h-full w-[31%] rounded-full bg-emerald-500" />
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#0F172A]">Gerak Wajah</span>
                          <span className="rounded bg-teal-50 px-1 font-bold text-teal-700">
                            38%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200">
                          <div className="h-full w-[38%] rounded-full bg-[#0D9488]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SUB-TAB 3: AUDIO PROSODY (audiomodal.jpg) */}
                <div
                  role="tabpanel"
                  aria-labelledby={`${baseId}-subtab-audio`}
                  hidden={subTab !== "audio"}
                  className="space-y-3 p-3.5"
                >
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                          <AudioWaveform className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <p className="font-display text-xs font-extrabold leading-tight text-[#0F172A]">
                          Pengamatan Intonasi &amp; Suara
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[9.5px] font-bold text-sky-700">
                        Intonasi Terukur
                      </span>
                    </div>

                    {/* Dark Navy Waveform Scrubber (audiomodal.jpg) */}
                    <div className="mt-3 rounded-2xl bg-[#0B1628] p-3 text-white">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              activeWave.active ? "bg-sky-400" : "bg-amber-400"
                            }`}
                            aria-hidden="true"
                          />
                          t={activeWave.t} dtk:{" "}
                          {activeWave.active ? "Berbicara Aktif" : "Jeda Hening"}
                        </span>
                        <span className="font-mono text-slate-400">42.0s</span>
                      </div>

                      {/* Interactive Clickable Waveform Bars */}
                      <div
                        className="mt-3 flex h-20 items-center justify-between gap-[3px] px-1"
                        role="group"
                        aria-label="Gelombang prosodi audio interaktif"
                      >
                        {WAVEFORM_BARS.map((bar, idx) => {
                          const isCurrent = idx === waveIndex;
                          const isPast = idx <= waveIndex;
                          return (
                            <button
                              key={bar.t}
                              type="button"
                              onClick={() => setWaveIndex(idx)}
                              aria-label={`Lompat ke detik ${bar.t}`}
                              className="relative flex h-full flex-1 items-center justify-center"
                            >
                              {isCurrent && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-y-0 w-0.5 rounded-full bg-teal-300"
                                />
                              )}
                              <span
                                style={{ height: `${bar.h}%` }}
                                className={`w-full max-w-[5px] rounded-full transition-colors ${
                                  bar.active
                                    ? isPast
                                      ? "bg-sky-400"
                                      : "bg-sky-800/90"
                                    : isPast
                                      ? "bg-amber-400"
                                      : "bg-amber-700/70"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-2 flex items-center gap-3 text-[9.5px] text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
                          Suara Berbicara
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-xs bg-amber-400" aria-hidden="true" />
                          Jeda Hening
                        </span>
                      </div>

                      {/* Real App Zero-Audio-Storage Privacy Notice */}
                      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-[9.5px] leading-snug text-slate-300">
                        <VolumeX className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>
                          Audio rekaman tidak disimpan di perangkat (hanya metrik
                          prosodi).
                        </span>
                      </div>
                    </div>

                    {/* Prosody Summary Callout */}
                    <div className="mt-3 rounded-xl border border-sky-200/80 bg-sky-50/70 p-2.5 text-[10.5px] leading-relaxed text-slate-700">
                      <p className="font-bold text-sky-900">
                        Frekuensi dasar rata-rata 136.5 Hz
                      </p>
                      <p className="mt-0.5">
                        Proporsi bicara aktif 68% dan jeda hening 32% saat
                        merangkai kalimat.
                      </p>
                    </div>

                    {/* 3 Audio Metric Tiles */}
                    <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <p className="text-[9.5px] text-slate-500">Waktu Bicara</p>
                        <p className="mt-0.5 font-display text-sm font-extrabold text-[#0D9488]">
                          68%
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <p className="text-[9.5px] text-slate-500">Waktu Jeda</p>
                        <p className="mt-0.5 font-display text-sm font-extrabold text-amber-600">
                          32%
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2">
                        <p className="text-[9.5px] text-slate-500">Vokal</p>
                        <p className="mt-0.5 font-display text-sm font-extrabold text-sky-700">
                          Stabil
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SUB-TAB 4: TEKS & MULTILINGUAL-E5 (textmodal.jpg) */}
                <div
                  role="tabpanel"
                  aria-labelledby={`${baseId}-subtab-teks`}
                  hidden={subTab !== "teks"}
                  className="space-y-3 p-3.5"
                >
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-xs font-extrabold leading-snug text-[#0F172A]">
                          Transkrip Wicara &amp; Multilingual-E5 768D
                        </p>
                        <p className="mt-0.5 text-[9.5px] text-slate-500">
                          On-device Multilingual-E5 INT4 (ID/EN)
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                        Live ASR
                      </span>
                    </div>

                    {/* Transcript Segments (textmodal.jpg) */}
                    <div className="mt-3 space-y-2 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5">
                      <div className="rounded-xl border border-slate-200/70 bg-white p-2.5">
                        <div className="flex items-center justify-between gap-1 text-[9.5px]">
                          <span className="rounded-full bg-purple-50 px-2 py-0.5 font-mono font-bold text-purple-700">
                            00:00 - 00:21
                          </span>
                          <span className="text-slate-500">Nada dasar 137 Hz</span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-semibold text-[#0F172A]">
                          &ldquo;Saya merasa baik-baik saja hari ini,&rdquo;
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200/70 bg-white p-2.5">
                        <div className="flex items-center justify-between gap-1 text-[9.5px]">
                          <span className="rounded-full bg-purple-50 px-2 py-0.5 font-mono font-bold text-purple-700">
                            00:21 - 00:42
                          </span>
                          <span className="text-slate-500">Intonasi stabil</span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-semibold text-[#0F172A]">
                          &ldquo;aktivitas berjalan normal.&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Penanda Leksikal */}
                    <p className="mt-3 text-[10px] font-bold text-[#0F172A]">
                      Penanda Leksikal &amp; Afek Kognitif Terdeteksi:
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[10px] font-bold text-purple-700">
                        <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                        baik (Afek Positif)
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[10px] font-bold text-purple-700">
                        <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                        aktivitas (Aktivitas Harian)
                      </span>
                    </div>

                    {/* Evaluasi Psikolinguistik */}
                    <div className="mt-3 rounded-xl border border-purple-200/80 bg-purple-50/60 p-2.5 text-[10.5px] leading-relaxed text-purple-950">
                      <p className="font-bold">
                        Evaluasi Psikolinguistik: Narasi Terstruktur
                      </p>
                      <p className="mt-0.5 text-purple-900/90">
                        Kalimat menunjukkan refleksi diri tenang dengan 2 penanda
                        leksikal dan keseimbangan regulasi emosi selama 42.0 detik.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 3. ANALISA / KESIMPULAN SCREEN (kesimpulan.jpg) ==================== */}
            {navTab === "analisa" && (
              <div>
                <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white px-4 py-2">
                  <p className="font-display text-[13px] font-extrabold text-[#0F172A]">
                    Asesmen: P-SYNTH-04
                  </p>
                  <p className="text-[10px] font-medium text-slate-500">
                    Kesimpulan &amp; Penjelasan Model (XAI)
                  </p>
                </div>

                <div className="space-y-3 p-3.5">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488]">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#0F172A]">
                          Kesimpulan &amp; Penjelasan Model
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Mengapa model tidak mengindikasikan depresi?
                        </p>
                      </div>
                    </div>

                    {/* Emerald Indication Box (kesimpulan.jpg) */}
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-300/80 bg-emerald-50/80 p-3">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[11px] font-extrabold leading-snug text-emerald-800">
                          Indikasi Model: Tidak Mengarah ke Depresi Klinis
                          (Risiko Rendah / Minimal)
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-emerald-700">
                          Estimasi PHQ-8: 6.5 / 24.0 • Probabilitas: 26% •
                          Modalitas Paling Berpengaruh: Akustik / Prosodi Audio
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-[10.5px] leading-relaxed text-slate-700">
                      Dibandingkan baseline populasi model (10.07), prediksi
                      bergeser <strong>-3.60 poin</strong> dengan kontribusi
                      Shapley terbesar pada <strong>Prosodi Audio (40.8%)</strong>{" "}
                      yang menekan estimasi risiko sebesar -3.94 poin. Ketiga
                      sensor terbaca lengkap tanpa degradasi.
                    </p>

                    <p className="mt-3 text-[10.5px] font-bold text-[#0F172A]">
                      Rincian 3 Pilar Observasi Model:
                    </p>

                    <div className="mt-2 space-y-2">
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <p className="text-[10.5px] font-bold text-[#0F172A]">
                            Sinyal Visual (Ekspresi &amp; Kontak Mata)
                          </p>
                        </div>
                        <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
                          Wajah terdeteksi 100%, posisi kepala tegak (-4.8°).
                          Menekan risiko -2.69 poin PHQ-8 (bobot 27.9%).
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <p className="text-[10.5px] font-bold text-[#0F172A]">
                            Sinyal Akustik (Intonasi &amp; Dinamika Suara)
                          </p>
                        </div>
                        <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
                          Kontribusi dominan 40.8% (-3.94 poin PHQ-8), bicara
                          aktif 68% dengan nada dasar stabil 136.5 Hz.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 4. HISTORY SCREEN ==================== */}
            {navTab === "history" && (
              <div>
                <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white px-4 py-2.5">
                  <p className="font-display text-[13px] font-extrabold text-[#0F172A]">
                    Riwayat Asesmen Lokal
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Tersimpan terenkripsi di penyimpanan perangkat
                  </p>
                </div>

                <div className="space-y-2.5 p-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNavTab("simulasi");
                      setSubTab("ringkasan");
                    }}
                    className="w-full rounded-2xl border border-teal-200/80 bg-white p-3.5 text-left shadow-2xs transition-colors hover:border-teal-400"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        P-SYNTH-04
                      </span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9.5px] font-bold text-amber-700 ring-1 ring-amber-200">
                        Perlu Review
                      </span>
                    </div>
                    <p className="mt-1 text-[10.5px] text-slate-600">
                      PHQ-8: <strong className="text-emerald-700">6.5 / 24.0</strong>{" "}
                      • Low Risk (&lt; 8.0)
                    </p>
                    <p className="mt-1 text-[9.5px] text-slate-400">
                      01 Dec 2026, 11:28 • Dominan: Akustik (40.8%)
                    </p>
                  </button>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        P-SYNTH-02
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                        Terverifikasi
                      </span>
                    </div>
                    <p className="mt-1 text-[10.5px] text-slate-600">
                      PHQ-8: <strong className="text-emerald-700">4.2 / 24.0</strong>{" "}
                      • Minimal / Stabil
                    </p>
                    <p className="mt-1 text-[9.5px] text-slate-400">
                      28 Nov 2026, 09:15 • Diverifikasi Psikolog Mitra
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 5. SETTINGS / EDGE PRIVACY SCREEN ==================== */}
            {navTab === "settings" && (
              <div>
                <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white px-4 py-2.5">
                  <p className="font-display text-[13px] font-extrabold text-[#0F172A]">
                    Pengaturan Edge &amp; Privasi
                  </p>
                  <p className="text-[10px] text-slate-500">
                    ONNX Runtime v2.4 • Federated Mode Active
                  </p>
                </div>

                <div className="space-y-2.5 p-3.5">
                  <div className="rounded-2xl border border-teal-200/80 bg-teal-50/70 p-3.5 text-[11px] text-teal-950">
                    <div className="flex items-center gap-2 font-bold">
                      <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                      <span>On-Device Federated Mode Active</span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-teal-900">
                      Data audio, video wajah, dan transkrip tidak pernah diunggah
                      ke server eksternal. Hanya pembaruan parameter FedAvg
                      terenkripsi yang disinkronkan.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-[11px] shadow-2xs">
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600">Engine Inferensi</span>
                      <span className="font-bold text-[#0F172A]">ONNX Runtime v2.4</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600">Encoder Teks</span>
                      <span className="font-bold text-[#0F172A]">Multilingual-E5 INT4</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600">Rekaman Mentah Disimpan</span>
                      <span className="font-bold text-emerald-700">0 KB (Hanya Metrik)</span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5">
                      <span className="text-slate-600">Agregasi Global</span>
                      <span className="font-bold text-sky-700">FedAvg • Non-IID</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ==========================================================
              REAL APP BOTTOM NAVIGATION BAR (matches all screenshots!)
             ========================================================== */}
          <div className="relative border-t border-slate-200/90 bg-white px-2 pt-1.5 pb-2">
            <div
              role="group"
              aria-label="Navigasi simulasi aplikasi FED-MIND"
              className="grid grid-cols-5 items-end text-center"
            >
              {/* Home */}
              <button
                type="button"
                onClick={() => setNavTab("home")}
                aria-current={navTab === "home" ? "page" : undefined}
                className="flex flex-col items-center gap-0.5 py-0.5"
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    navTab === "home"
                      ? "bg-[#0D9488] text-white"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[9.5px] font-semibold ${
                    navTab === "home" ? "text-[#0D9488]" : "text-slate-500"
                  }`}
                >
                  Home
                </span>
              </button>

              {/* Simulasi */}
              <button
                type="button"
                onClick={() => setNavTab("simulasi")}
                aria-current={navTab === "simulasi" ? "page" : undefined}
                className="flex flex-col items-center gap-0.5 py-0.5"
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    navTab === "simulasi"
                      ? "bg-[#0D9488] text-white"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[9.5px] font-semibold ${
                    navTab === "simulasi" ? "text-[#0D9488]" : "text-slate-500"
                  }`}
                >
                  Simulasi
                </span>
              </button>

              {/* Center Raised Circular FAB: Analisa */}
              <button
                type="button"
                onClick={() => setNavTab("analisa")}
                aria-current={navTab === "analisa" ? "page" : undefined}
                className="relative -mt-6 flex flex-col items-center gap-0.5"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full bg-[#0D9488] text-white shadow-lg shadow-teal-600/35 ring-4 ring-white transition-transform hover:scale-105 ${
                    navTab === "analisa" ? "bg-[#0F766E] scale-105" : ""
                  }`}
                >
                  <BarChart3 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[9.5px] font-bold ${
                    navTab === "analisa" ? "text-[#0D9488]" : "text-slate-600"
                  }`}
                >
                  Analisa
                </span>
              </button>

              {/* History */}
              <button
                type="button"
                onClick={() => setNavTab("history")}
                aria-current={navTab === "history" ? "page" : undefined}
                className="flex flex-col items-center gap-0.5 py-0.5"
              >
                <span
                  className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    navTab === "history"
                      ? "bg-[#0D9488] text-white"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-2.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8px] font-extrabold text-white"
                  >
                    1
                  </span>
                </span>
                <span
                  className={`text-[9.5px] font-semibold ${
                    navTab === "history" ? "text-[#0D9488]" : "text-slate-500"
                  }`}
                >
                  History
                </span>
              </button>

              {/* Settings */}
              <button
                type="button"
                onClick={() => setNavTab("settings")}
                aria-current={navTab === "settings" ? "page" : undefined}
                className="flex flex-col items-center gap-0.5 py-0.5"
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    navTab === "settings"
                      ? "bg-[#0D9488] text-white"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[9.5px] font-semibold ${
                    navTab === "settings" ? "text-[#0D9488]" : "text-slate-500"
                  }`}
                >
                  Settings
                </span>
              </button>
            </div>

            {/* Bottom Home Gesture Pill */}
            <div className="mt-1.5 flex justify-center">
              <span
                aria-hidden="true"
                className="h-1 w-24 rounded-full bg-slate-300"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
