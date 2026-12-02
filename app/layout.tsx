import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "FED-MIND | Federated Explainable Depression Monitoring Intelligence",
  description:
    "Platform riset AI klinis dan akademik untuk skrining dini depresi secara multimodal, menjaga privasi di perangkat mobile melalui Federated Learning (FedAvg), dan dapat dijelaskan secara klinis dengan SHAP & LIME.",
  keywords: [
    "FED-MIND",
    "Federated Learning",
    "Explainable AI",
    "SHAP",
    "LIME",
    "Multimodal Deep Learning",
    "Skrining Depresi",
    "Kesehatan Mental Digital",
    "Privacy-Preserving Edge AI",
  ],
  openGraph: {
    title:
      "FED-MIND — Deteksi Dini Depresi yang Objektif, Privat, dan Terukur Secara Klinis",
    description:
      "Platform AI kesehatan mental berbasis Multimodal Deep Learning, Federated Learning (FedAvg), dan Clinical Explainable AI langsung di perangkat mobile tanpa mengunggah data mentah pasien.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0F172A] font-sans selection:bg-teal-100 selection:text-teal-900">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-50 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
        >
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
