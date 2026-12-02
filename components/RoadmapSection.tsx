import {
  Check,
  CheckCircle2,
  Flag,
  Sparkles,
  Watch,
} from "lucide-react";
import {
  ROADMAP_MILESTONES,
  type RoadmapMilestone,
} from "@/lib/fedmind-data";
import { Reveal } from "./MotionProvider";

const STATUS_STYLE: Record<
  RoadmapMilestone["status"],
  {
    node: string;
    badge: string;
    card: string;
    year: string;
  }
> = {
  completed: {
    node: "bg-teal-600 text-white ring-4 ring-teal-100 border-teal-600",
    badge: "border-teal-200 bg-teal-50 text-teal-800",
    card: "border-slate-200/90 bg-white hover:border-teal-300/80",
    year: "text-teal-700",
  },
  active: {
    node: "bg-gradient-to-br from-teal-600 to-sky-500 text-white ring-4 ring-sky-100 border-teal-600 shadow-md shadow-teal-600/25",
    badge: "border-teal-500 bg-teal-600 text-white",
    card: "border-teal-400/90 bg-gradient-to-b from-teal-50/45 via-white to-white shadow-lg shadow-teal-900/[0.06] ring-1 ring-teal-500/15",
    year: "text-teal-800",
  },
  upcoming: {
    node: "bg-white text-sky-700 ring-4 ring-sky-50 border-sky-300",
    badge: "border-sky-200 bg-sky-50 text-sky-800",
    card: "border-slate-200/90 bg-white hover:border-sky-300/80",
    year: "text-sky-700",
  },
  target: {
    node: "bg-white text-indigo-700 ring-4 ring-indigo-50 border-indigo-300",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    card: "border-slate-200/90 bg-white hover:border-indigo-300/80",
    year: "text-indigo-700",
  },
};

function MilestoneIcon({ status }: { status: RoadmapMilestone["status"] }) {
  if (status === "completed") return <Check className="h-4.5 w-4.5 stroke-[2.5]" aria-hidden="true" />;
  if (status === "active") return <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />;
  if (status === "upcoming") return <Watch className="h-4.5 w-4.5" aria-hidden="true" />;
  return <Flag className="h-4.5 w-4.5" aria-hidden="true" />;
}

export function RoadmapSection() {
  return (
    <section
      id="roadmap-section"
      aria-labelledby="roadmap-heading"
      className="relative scroll-mt-20 border-b border-slate-200/80 bg-white/74 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2
            id="roadmap-heading"
            className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-[2.35rem] lg:leading-[1.18]"
          >
            Development Roadmap (2025–2030)
          </h2>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Tahapan riset jangka menengah yang menghubungkan fondasi model
            multimodal, integrasi privasi federated &amp; XAI klinis, hingga
            validasi skala besar dan hilirisasi pada layanan kesehatan mental.
          </p>
        </Reveal>

        {/* Macro Phase Indicators (Desktop) */}
        <Reveal delay={0.05} className="mt-10 hidden lg:grid lg:grid-cols-4 lg:gap-6">
          <div className="col-span-1 rounded-full border border-teal-200/80 bg-teal-50/70 px-4 py-1.5 text-center text-xs font-bold text-teal-800">
            Tahap 1: Fondasi &amp; Pencapaian Awal (2025)
          </div>
          <div className="col-span-3 rounded-full border border-sky-200/80 bg-gradient-to-r from-sky-50/90 via-indigo-50/60 to-teal-50/70 px-4 py-1.5 text-center text-xs font-bold text-slate-800">
            Tahap 2: Pengembangan Federated-XAI, Validasi Populasi &amp;
            Implementasi Institusi (2026–2030)
          </div>
        </Reveal>

        {/* Responsive Timeline */}
        <div className="relative mt-10 lg:mt-8">
          {/* Desktop Horizontal Connector Rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-12 left-12 hidden h-0.5 bg-slate-200 lg:block"
          >
            <div className="h-full w-[38%] bg-gradient-to-r from-teal-600 via-teal-500 to-sky-400" />
          </div>

          {/* Mobile Vertical Connector Rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 bottom-6 left-5 w-0.5 bg-gradient-to-b from-teal-600 via-sky-400 to-slate-200 lg:hidden"
          />

          <ol className="grid gap-6 lg:grid-cols-4 lg:gap-6">
            {ROADMAP_MILESTONES.map((milestone, index) => {
              const style = STATUS_STYLE[milestone.status];
              return (
                <li
                  key={milestone.year}
                  className="relative flex w-full flex-col pl-14 lg:pl-0"
                >
                  {/* Milestone Marker Node */}
                  <div className="absolute top-1 left-0 flex items-center lg:static lg:mb-5 lg:justify-between">
                    <span
                      className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${style.node}`}
                    >
                      <MilestoneIcon status={milestone.status} />
                    </span>

                    <span
                      className={`hidden rounded-full border px-2.5 py-1 text-[11px] font-bold lg:inline-flex ${style.badge}`}
                    >
                      {milestone.statusLabel}
                    </span>
                  </div>

                  {/* Milestone Card */}
                  <Reveal
                    delay={index * 0.08}
                    className="flex flex-1 flex-col"
                  >
                    <article
                      className={`flex flex-1 flex-col rounded-3xl border p-5 transition-colors duration-200 sm:p-6 ${style.card}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-display text-lg font-extrabold tracking-tight ${style.year}`}
                        >
                          {milestone.year}
                        </span>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold lg:hidden ${style.badge}`}
                        >
                          {milestone.statusLabel}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-base font-bold leading-snug text-[#0F172A] sm:text-[17px]">
                        {milestone.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {milestone.description}
                      </p>

                      {/* Deliverables */}
                      <ul className="mt-auto space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                        {milestone.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${milestone.status === "completed" ||
                                milestone.status === "active"
                                ? "text-teal-600"
                                : "text-slate-400"
                                }`}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
