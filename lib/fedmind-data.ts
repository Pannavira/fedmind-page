export interface NavItem {
  label: string;
  href: string;
  id: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Masalah & Solusi", href: "#problem-solution", id: "problem-solution" },
  { label: "Tiga Pilar AI", href: "#pillars-section", id: "pillars-section" },
  { label: "Alur Sistem", href: "#workflow-section", id: "workflow-section" },
  { label: "Road Map", href: "#roadmap-section", id: "roadmap-section" },
];

export interface ShapFeature {
  id: string;
  label: string;
  modality: "Visual" | "Audio" | "Teks";
  contribution: number; // positive SHAP contribution (0 - 1)
  percentage: number;
  clinicalDetail: string;
  limeHint: string;
  barColor: string;
  badgeColor: string;
}

export interface ScreeningProfile {
  id: string;
  label: string;
  sessionCode: string;
  timestamp: string;
  riskIndex: string;
  categoryLabel: string;
  categoryTone: "moderate" | "low";
  summaryNote: string;
  features: ShapFeature[];
}

export const SCREENING_PROFILES: ScreeningProfile[] = [
  {
    id: "followup",
    label: "Sesi #14 — Indikasi Sedang",
    sessionCode: "SESI-2026-014",
    timestamp: "Diproses Lokal • 1,4 dtk",
    riskIndex: "0,62",
    categoryLabel: "Perlu Evaluasi Lanjutan",
    categoryTone: "moderate",
    summaryNote:
      "Kombinasi penurunan dinamika ekspresi wajah, monotonisitas pitch, dan pola diksi kelelahan menunjukkan indikasi afek rendah yang disarankan untuk ditinjau psikolog.",
    features: [
      {
        id: "visual",
        label: "Dinamika Ekspresi & Gaze Visual",
        modality: "Visual",
        contribution: 0.31,
        percentage: 86,
        clinicalDetail:
          "Frekuensi kontak mata langsung menurun 28% disertai penurunan aktivitas otot senyum (AU12) dan peningkatan durasi tatapan ke bawah.",
        limeHint: "Segmen frame 00:42–01:15 menunjukkan afek datar konsisten.",
        barColor: "bg-teal-600",
        badgeColor: "bg-teal-50 text-teal-800 border-teal-200",
      },
      {
        id: "audio",
        label: "Prosodi & Pitch Audio",
        modality: "Audio",
        contribution: 0.21,
        percentage: 68,
        clinicalDetail:
          "Variansi fundamental frequency (F0/pitch) menyempit dengan jeda antar-frasa 1,4× lebih panjang dibandingkan baseline lokal pengguna.",
        limeHint: "Spektrogram MFCC mendeteksi intonasi datar pada akhir kalimat.",
        barColor: "bg-sky-500",
        badgeColor: "bg-sky-50 text-sky-800 border-sky-200",
      },
      {
        id: "text",
        label: "Semantik Teks",
        modality: "Teks",
        contribution: 0.1,
        percentage: 42,
        clinicalDetail:
          "Representasi semantik BERT mendeteksi peningkatan frasa terkait kelelahan emosional, gangguan tidur, dan penurunan minat harian.",
        limeHint: 'Kata kunci LIME: "lelah terus", "sulit fokus", "kurang tidur".',
        barColor: "bg-indigo-500",
        badgeColor: "bg-indigo-50 text-indigo-800 border-indigo-200",
      },
    ],
  },
  {
    id: "stable",
    label: "Sesi #12 — Stabil",
    sessionCode: "SESI-2026-012",
    timestamp: "Diproses Lokal • 1,2 dtk",
    riskIndex: "0,24",
    categoryLabel: "Indikator Afek Stabil",
    categoryTone: "low",
    summaryNote:
      "Sinyal ekspresi visual, prosodi vokal, dan semantik teks berada dalam rentang respons reguler dengan konsistensi temporal yang stabil.",
    features: [
      {
        id: "visual",
        label: "Dinamika Ekspresi & Gaze Visual",
        modality: "Visual",
        contribution: 0.09,
        percentage: 32,
        clinicalDetail:
          "Kontak mata terarah secara alami dengan transisi ekspresi wajah yang responsif sepanjang sesi wawancara singkat.",
        limeHint: "Pola eye gaze dan landmark wajah konsisten dalam rentang normal.",
        barColor: "bg-teal-600",
        badgeColor: "bg-teal-50 text-teal-800 border-teal-200",
      },
      {
        id: "audio",
        label: "Prosodi & Pitch Audio",
        modality: "Audio",
        contribution: 0.08,
        percentage: 28,
        clinicalDetail:
          "Ritme bicara dan variasi energi suara seimbang dengan laju artikulasi yang stabil tanpa jeda berkepanjangan.",
        limeHint: "Profil pitch dan energi MFCC menunjukkan modulasi vokal sehat.",
        barColor: "bg-sky-500",
        badgeColor: "bg-sky-50 text-sky-800 border-sky-200",
      },
      {
        id: "text",
        label: "Semantik Teks",
        modality: "Teks",
        contribution: 0.07,
        percentage: 22,
        clinicalDetail:
          "Struktur narasi menunjukkan orientasi aktivitas harian positif dengan ekspresi coping yang adaptif.",
        limeHint: 'Kata kunci LIME: "cukup istirahat", "terjadwal", "lebih tenang".',
        barColor: "bg-indigo-500",
        badgeColor: "bg-indigo-50 text-indigo-800 border-indigo-200",
      },
    ],
  },
];

export const LIMITATIONS_LIST = [
  {
    title: "Subjektivitas & Bias Penilai",
    description:
      "Wawancara klinis dan self-report konvensional rentan terhadap subjektivitas, ingatan retrospektif, serta bias penilai antar-sesi.",
  },
  {
    title: "Risiko Kebocoran Data Sensitif",
    description:
      "Pelatihan model AI terpusat mengharuskan pengumpulan rekaman audio, video, dan teks ke server pusat yang berisiko melanggar privasi data kesehatan mental.",
  },
  {
    title: "Model Black-Box Sulit Dipahami Klinisi",
    description:
      "Sebagian besar arsitektur deep learning hanya menampilkan bobot attention teknis yang abstrak dan tidak dapat langsung ditafsirkan tenaga kesehatan.",
  },
];

export const INNOVATIONS_LIST = [
  {
    title: "Analisis Multimodal Objektif",
    description:
      "Menggabungkan sinyal verbal dan non-verbal secara terintegrasi. Teks (transkrip audio), prosodi suara, ekspresi wajah, serta arah tatapan (eye gaze).",
  },
  {
    title: "Privasi Terjaga (Federated Learning)",
    description:
      "Data mentah tetap berada sepenuhnya di perangkat pengguna. Hanya pembaruan parameter model yang diagregasi secara kolaboratif.",
  },
  {
    title: "Transparansi Klinis (SHAP & LIME)",
    description:
      "Menghasilkan ringkasan kontribusi fitur indikator berbasis bukti yang terstruktur dan dapat ditindaklanjuti oleh psikolog maupun konselor.",
  },
];

export interface PillarItem {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  caption: string;
  highlights: string[];
  takeaway: string;
  accent: "teal" | "sky" | "indigo";
}

export const PILLARS: PillarItem[] = [
  {
    id: "multimodal",
    number: "01",
    shortLabel: "Lebih Utuh",
    title: "Memahami Anda Lebih Utuh",
    subtitle: "Dari cerita, nada suara, hingga ekspresi wajah",
    description:
      "Seperti orang terdekat yang mendengarkan dengan sungguh-sungguh, FED-MIND tidak hanya membaca kata-kata, tetapi juga memperhatikan nada suara dan raut wajah Anda secara bersamaan.",
    image: "/images/pillars/pillar-understand.jpg",
    imageAlt:
      "Ilustrasi seseorang berbicara santai dengan ponsel sementara simbol cerita, gelombang suara, dan senyum wajah terhubung secara harmonis",
    caption:
      "Cerita, nada suara, dan ekspresi wajah dipahami bersama sebagai satu gambaran utuh.",
    highlights: [
      "Menangkap perasaan dari cerita yang Anda sampaikan.",
      "Mendeteksi perubahan nada, tempo, dan jeda saat berbicara.",
      "Membaca ekspresi wajah secara alami, tidak hanya kuesioner.",
    ],
    takeaway: "Lebih peka dibanding sekadar mengisi daftar pertanyaan biasa.",
    accent: "teal",
  },
  {
    id: "federated",
    number: "02",
    shortLabel: "Tetap Privat",
    title: "Privasi Aman di Ponsel Anda",
    subtitle: "Cerita dan rekaman pribadi tidak pernah keluar",
    description:
      "Seluruh suara, video, dan tulisan diolah langsung di dalam ponsel Anda. Aplikasi tetap bisa belajar menjadi lebih akurat tanpa pernah mengumpulkan atau menyimpan data pribadi Anda di server luar.",
    image: "/images/pillars/pillar-privacy.jpg",
    imageAlt:
      "Ilustrasi ponsel yang terlindungi kubah privasi dan gembok, menjaga pesan, suara, serta ekspresi tetap aman di dalam perangkat",
    caption:
      "Rekaman suara, video, dan teks tetap terkunci di ponsel tanpa pernah diunggah keluar.",
    highlights: [
      "Seluruh rekaman suara, video, dan teks diproses langsung di ponsel.",
      "Tidak ada berkas pribadi yang dikirim atau disimpan di server luar.",
      "Tetap akurat untuk beragam pengguna tanpa membuka rahasia pribadi.",
    ],
    takeaway: "Cerita dan data pribadi Anda sepenuhnya tetap milik Anda.",
    accent: "sky",
  },
  {
    id: "xai",
    number: "03",
    shortLabel: "Mudah Dibaca",
    title: "Hasil Jelas & Mudah Dibaca",
    subtitle: "Lengkap dengan alasan, bukan sekadar skor",
    description:
      "Alih-alih menampilkan angka yang membingungkan, setiap hasil disertai penjelasan sederhana tentang tanda apa saja yang memengaruhinya, mudah dipahami sendiri maupun saat berdiskusi dengan psikolog.",
    image: "/images/pillars/pillar-clarity.jpg",
    imageAlt:
      "Ilustrasi pengguna dan psikolog berdiskusi santai sambil melihat kartu ringkasan visual dengan tiga bilah indikator sederhana dan ikon lampu ide",
    caption:
      "Ringkasan visual sederhana yang disusun bersama psikolog agar nyaman dibahas saat konsultasi.",
    highlights: [
      "Menjelaskan alasan di balik hasil dengan bahasa sehari-hari.",
      "Membantu melihat perubahan suasana hati dari waktu ke waktu.",
      "Dirancang bersama psikolog agar berguna saat sesi konsultasi.",
    ],
    takeaway: "Transparan bagi Anda, dan siap menjadi bahan diskusi bersama psikolog.",
    accent: "indigo",
  },
];

export interface WorkflowPhase {
  step: number;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  inputs: string[];
  process: string;
  outputs: string[];
  metricsLabel: string;
  metrics: { label: string; value: string }[];
}

export const WORKFLOW_PHASES: WorkflowPhase[] = [
  {
    step: 1,
    code: "Fase 1",
    title: "Pra-pemrosesan Lokal & Partisi Data",
    shortTitle: "Pra-pemrosesan Lokal",
    description:
      "Ekstraksi fitur teks, audio, dan visual dilakukan secara lokal di perangkat klien beserta simulasi distribusi klien IID dan non-IID untuk mencerminkan keberagaman populasi nyata.",
    inputs: [
      "Input teks/transkrip sesi lokal",
      "Sinyal audio mentah (denoising lokal)",
      "Frame visual wajah & arah tatapan",
    ],
    process:
      "Pipeline ekstraksi mengubah sinyal mentah menjadi vektor fitur terkompresi (embedding BERT, MFCC/pitch/spektrogram, landmark & eye gaze) tanpa menyimpannya ke server eksternal.",
    outputs: [
      "Vektor fitur multimodal terenkapsulasi",
      "Partisi klien IID & non-IID terkalibrasi",
    ],
    metricsLabel: "Fokus Tahap 1",
    metrics: [
      { label: "Lokasi Data Mentah", value: "100% Lokal" },
      { label: "Modalitas Aktif", value: "3 Kanal" },
      { label: "Skenario Distribusi", value: "IID & Non-IID" },
    ],
  },
  {
    step: 2,
    code: "Fase 2",
    title: "Pelatihan Federated (FedAvg) & Evaluasi",
    shortTitle: "Pelatihan FedAvg",
    description:
      "Pelatihan lokal berlangsung di tiap klien, dilanjutkan pengiriman pembaruan parameter terenkripsi, agregasi pada server global, dan evaluasi performa menggunakan metrik AUC, F1-Score, dan Recall.",
    inputs: [
      "Model global awal dari koordinator",
      "Dataset fitur lokal pada masing-masing klien",
    ],
    process:
      "Tiap perangkat memperbarui bobot secara lokal lalu hanya mengirim pembaruan parameter terenkripsi. Server melakukan agregasi FedAvg dan mengevaluasi generalisasi lintas klien.",
    outputs: [
      "Model global teragregasi (FedAvg)",
      "Laporan evaluasi AUC, F1-Score, dan Recall",
    ],
    metricsLabel: "Metrik Evaluasi Utama",
    metrics: [
      { label: "Diskriminasi Klinis", value: "AUC-ROC" },
      { label: "Keseimbangan Kelas", value: "F1-Score" },
      { label: "Sensitivitas Deteksi", value: "Recall" },
    ],
  },
  {
    step: 3,
    code: "Fase 3",
    title: "Integrasi XAI Klinis & Optimasi Mobile",
    shortTitle: "XAI Klinis & Mobile",
    description:
      "Penyusunan ringkasan penjelasan SHAP/LIME yang informatif, pelaksanaan uji keterbacaan bersama psikolog, serta optimasi model ringan agar berjalan efisien di perangkat seluler.",
    inputs: [
      "Model multimodal federated terlatih",
      "Umpan balik uji keterbacaan mitra psikolog",
    ],
    process:
      "Komputasi atribusi SHAP/LIME dan agregasi temporal diringkas menjadi kartu indikator klinis, diiringi kuantisasi serta pemangkasan model untuk inferensi edge berlatensi rendah.",
    outputs: [
      "Ringkasan klinis SHAP & LIME siap baca",
      "Prototipe aplikasi Android ringan (~45 MB)",
    ],
    metricsLabel: "Target Kesiapan Edge",
    metrics: [
      { label: "Ukuran Paket APK", value: "~45 MB" },
      { label: "Validasi Keterbacaan", value: "Mitra Psikolog" },
      { label: "Target Platform", value: "Android 10+" },
    ],
  },
];

export interface RoadmapMilestone {
  year: string;
  title: string;
  description: string;
  deliverables: string[];
  status: "completed" | "active" | "upcoming" | "target";
  statusLabel: string;
}

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  {
    year: "2025",
    title: "Fondasi & Pencapaian Awal",
    description:
      "Pengembangan model multimodal (teks, audio, visual) dan publikasi ilmiah awal sebagai dasar metodologis penelitian.",
    deliverables: [
      "Arsitektur fusi teks, audio, dan visual",
      "Benchmark evaluasi & publikasi ilmiah awal",
    ],
    status: "completed",
    statusLabel: "Fondasi Tercapai",
  },
  {
    year: "2026",
    title: "Integrasi Federated Learning & XAI",
    description:
      "Pembangunan arsitektur federated berbasis mobile yang menjaga privasi dan dapat dijelaskan secara klinis melalui SHAP & LIME.",
    deliverables: [
      "Implementasi FedAvg non-IID & modul XAI",
      "Prototipe aplikasi mobile Android v1.0",
    ],
    status: "active",
    statusLabel: "Fase Aktif",
  },
  {
    year: "2027–2028",
    title: "Peningkatan & Validasi Skala Besar",
    description:
      "Integrasi data sensor wearable dan pelaksanaan validasi klinis pada populasi yang lebih luas dan beragam.",
    deliverables: [
      "Fusi sinyal fisiologis sensor wearable",
      "Uji validasi klinis multi-populasi",
    ],
    status: "upcoming",
    statusLabel: "Tahap Lanjut",
  },
  {
    year: "2029–2030",
    title: "Implementasi & Finalisasi",
    description:
      "Pengujian sistem secara real-time dan finalisasi platform siap pakai untuk mendukung institusi layanan kesehatan mental.",
    deliverables: [
      "Pengujian operasional real-time terukur",
      "Finalisasi platform klinis institusional",
    ],
    status: "target",
    statusLabel: "Hilirisasi Klinis",
  },
];

export const GITHUB_RELEASES_URL =
  "https://github.com/Pannavira/fedmind-mobile-app/releases";

export const COMPARISON_DIMENSIONS = [
  {
    dimension: "Sumber Indikator Klinis",
    legacy: "Kuesioner self-report tunggal atau analisis satu modalitas (teks saja)",
    fedmind: "Multimodal Fusion untuk teks (MentalBERT), audio prosodi (MFCC/pitch), dan visual (ekspresi & eye gaze)",
  },
  {
    dimension: "Arsitektur Privasi Data",
    legacy: "Data mentah diunggah ke server terpusat. Kebocoran privasi medis",
    fedmind: "Federated Learning (FedAvg) on-device. Hanya bobot parameter terenkripsi yang diagregasi ke server terpusat",
  },
  {
    dimension: "Hasil Prediksi Model",
    legacy: "Skor probabilitas black-box atau bobot attention internal yang abstrak",
    fedmind: "Ringkasan SHAP & LIME + analisis temporal yang teruji keterbacaannya bersama praktisi",
  },
];

export const INSTALLATION_STEPS = [
  {
    step: 1,
    title: "Unduh Berkas APK dari GitHub Releases",
    detail:
      "Buka halaman GitHub Releases FED-MIND melalui tombol unduh, lalu pilih rilis terbaru untuk menyimpan berkas APK (~45 MB) pada perangkat Android 10 atau versi lebih baru.",
  },
  {
    step: 2,
    title: "Izinkan Instalasi Prototipe Riset",
    detail:
      "Buka berkas APK dari pengelola berkas dan aktifkan izin 'Instal aplikasi yang tidak dikenal' khusus untuk browser Anda selama proses pemasangan prototipe akademik.",
  },
  {
    step: 3,
    title: "Konfigurasi Izin Sensor Lokal",
    detail:
      "Berikan akses kamera depan dan mikrofon saat diminta. Seluruh sinyal audio-visual diekstraksi di memori lokal perangkat dan langsung dibuang setelah vektor fitur terbentuk.",
  },
  {
    step: 4,
    title: "Mulai Skrining & Tinjau Penjelasan XAI",
    detail:
      "Jalankan sesi skrining singkat (2–3 menit) untuk melihat ringkasan kontribusi SHAP/LIME yang dapat didiskusikan bersama psikolog atau konselor pendamping.",
  },
];
