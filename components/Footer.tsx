import {
  ArrowUpRight,
  Building2,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { GITHUB_RELEASES_URL, NAV_ITEMS } from "@/lib/fedmind-data";
import { Reveal } from "./MotionProvider";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
      {/* Subtle clinical ambient atmosphere rising softly behind the monumental wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 50% 96%, rgba(13, 148, 136, 0.11) 0%, rgba(56, 189, 248, 0.06) 46%, transparent 78%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 lg:pb-10">
        {/* Top Utility Strip: Platform Identity & Compact Inline Navigation */}
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200/80 pb-8 lg:flex-row lg:items-center">
          <p className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[#0D9488]"
            />
            <em className="not-italic font-medium text-slate-700">
              Federated Explainable Depression Monitoring Intelligence
            </em>
          </p>

          <nav aria-label="Navigasi footer">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="font-medium text-slate-600 transition-colors hover:text-[#0F172A]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 transition-colors hover:text-teal-900"
                >
                  <span>Unduh Aplikasi</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* Middle Editorial Band: Institutional Contact & Clinical Warning */}
        <div className="grid gap-8 pt-8 pb-8 sm:pt-10 sm:pb-10 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Institutional Contact */}
          <div className="lg:col-span-6">
            <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
              Kontak Institusional
            </h2>

            <address className="mt-4 not-italic">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-2.5">
                <p className="inline-flex items-center gap-2.5 text-sm text-slate-700">
                  <Building2
                    className="h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-[#0F172A]">
                      Tim Peneliti FED-MIND
                    </strong>{" "}
                    <span className="text-slate-400" aria-hidden="true">
                      •
                    </span>{" "}
                    Universitas Buddhi Dharma
                  </span>
                </p>

                <a
                  href="mailto:aditiya.hermawan@ubd.ac.id"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A] underline decoration-teal-500/40 underline-offset-4 transition-colors hover:text-teal-700 hover:decoration-teal-600"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>aditiya.hermawan@ubd.ac.id</span>
                </a>
              </div>

              <p className="mt-3 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-[13px]">
                Terbuka untuk kolaborasi validasi klinis bersama psikolog,
                konselor kampus, dan institusi layanan kesehatan mental.
              </p>
            </address>
          </div>

          {/* Clinical Disclaimer Warning */}
          <div className="lg:col-span-6 lg:flex lg:justify-end">
            <div
              role="note"
              aria-label="Peringatan klinis"
              className="flex w-full max-w-xl items-start gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3.5 sm:px-5 sm:py-4"
            >
              <ShieldAlert
                className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-[11px] font-bold tracking-[0.1em] text-amber-900 uppercase">
                  Catatan Klinis
                </p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-amber-950 sm:text-[13px]">
                  FED-MIND digunakan sebagai alat pendukung dan tidak menggantikan fungsi diagnosis medis formal maupun
                  evaluasi oleh tenaga profesional.s
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Brand Typography Centerpiece */}
        <Reveal y={18} className="footer-wordmark-stage w-full py-4 sm:py-6 lg:py-8">
          <span className="footer-wordmark-display inline-flex w-full items-baseline justify-center whitespace-nowrap font-display font-extrabold leading-[0.92] tracking-[-0.045em] select-none transition-transform duration-500 ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0">
            <span className="footer-wordmark-text py-[0.05em]">FED</span>
            <span className="footer-wordmark-hyphen py-[0.05em]">-</span>
            <span className="footer-wordmark-text py-[0.05em] pr-[0.045em]">MIND</span>
          </span>
        </Reveal>

        {/* Minimal Bottom Copyright & Privacy Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:mt-8 sm:flex-row">
          <p className="text-center sm:text-left">
            © 2026 Tim Peneliti FED-MIND. Hak cipta dilindungi untuk kepentingan
            riset akademik &amp; klinis.
          </p>
          <p className="inline-flex items-center gap-2 font-medium text-slate-600">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-teal-500"
            />
            <span>Privacy-by-Design • Federated Edge AI • Clinical XAI</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
