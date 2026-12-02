import { Building2, Mail } from "lucide-react";
import { FluidWordmark } from "./FluidWordmark";
import { Reveal } from "./MotionProvider";

export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden bg-transparent text-[#0F172A]">
      {/* Subtle clinical ambient atmosphere rising softly behind the monumental wordmark */}
      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 lg:pb-10">
        {/* Institutional Contact */}
        <div className="pt-8 pb-4 sm:pt-10 sm:pb-6">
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

            <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-[13px]">
              Terbuka untuk kolaborasi validasi klinis bersama psikolog,
              konselor kampus, dan institusi layanan kesehatan mental.
            </p>
          </address>
        </div>

        {/* Monumental Edge-to-Edge Brand Typography Centerpiece */}
        <Reveal y={18} className="w-full">
          <FluidWordmark />
        </Reveal>

        {/* Minimal Bottom Copyright & Clinical Note Bar */}
        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs leading-relaxed text-slate-500 sm:mt-6 md:flex-row md:items-start md:gap-8">
          <p className="text-center md:max-w-md md:text-left">
            © 2026 Tim Peneliti FED-MIND. Hak cipta dilindungi untuk kepentingan
            riset akademik &amp; klinis.
          </p>
          <p
            role="note"
            aria-label="Catatan klinis"
            className="max-w-xl text-center md:text-right"
          >
            <strong className="font-semibold text-slate-600">
              Catatan Klinis:
            </strong>{" "}
            FED-MIND digunakan sebagai alat pendukung dan tidak menggantikan
            fungsi diagnosis medis formal maupun evaluasi oleh tenaga
            profesional.
          </p>
        </div>
      </div>
    </footer>
  );
}
