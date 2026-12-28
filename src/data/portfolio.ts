/**
 * Single Source of Truth untuk seluruh konten, label UI, dan konfigurasi portofolio.
 *
 * Profil, riwayat kerja, dan daftar teknologi bersumber dari CV pemilik.
 */

export type AccentPreset = 'mint' | 'amber' | 'blue' | 'lavender';

export interface HeroMetaItem {
  label: string;
  value: string;
}

export interface ExperienceImpact {
  metric: string;
  text: string;
}

export interface ExperienceItem {
  id: string;
  current: boolean;
  period: string;
  role: string;
  company: string;
  /** Produk, lokasi, atau jenis kerja yang tampil di samping nama perusahaan. */
  context: string;
  summary: string;
  impacts: ExperienceImpact[];
  stack: string[];
}

export interface SocialLink {
  label: string;
  href: string;
  external: boolean;
  primary?: boolean;
}
export interface CodeSnippetConfig {
  filename: string;
  lines: string[];
}

export interface BgmConfig {
  elementId: string;
  src: string;
  title: string;
  credit: string;
  ariaOff: string;
  ariaOn: string;
  toastOn: string;
  toastOff: string;
}

export const EMAIL = 'mhadn29@gmail.com';

/** Versi publik tanpa nomor HP. Nama file ini juga menjadi nama unduhan. */
export const CV_PATH = '/assets/CV-Moreno-Hernakov.pdf';

export const SITE_META = {
  /** Nama situs untuk hasil pencarian dan pratinjau link, bukan judul halaman. */
  siteName: 'Moreno Hernakov',
  title: 'Moreno Hernakov — Full-Stack Software Engineer di Surabaya',
  description:
    'Portofolio Moreno Hernakov — Full-Stack Software Engineer dengan 4+ tahun pengalaman di core banking, internet banking, dan fintech.',
  themeColors: { light: '#FAF8F2', dark: '#161614' },
  ogImage: {
    path: '/assets/og-image.png',
    width: 1200,
    height: 630,
    alt: 'Moreno Hernakov, Software Engineer, di samping keycap 3D bertuliskan R-E-N-O',
  },
  locale: 'id_ID',
  lang: 'id',
} as const;

export const PROFILE = {
  name: 'Moreno Hernakov',
  nickname: 'Reno',
  address: { addressLocality: 'Surabaya', addressRegion: 'Jawa Timur', addressCountry: 'ID' },
  headlineLine1: 'MORENO',
  headlineLine2: 'HERNAKOV',
  brand: 'RENO.DEV',
  // Spasi tak-putus: di layar sempit, baris berganti setelah "·"
  heroSubtitle: 'Full-Stack Software Engineer · Core\u00A0Banking\u00A0&\u00A0Fintech',
  bioParagraphs: [
    'Saya Moreno Hernakov, Full-Stack Software Engineer di Surabaya dengan 4+ tahun pengalaman di core banking, internet banking, dan fintech.',
    'Pekerjaan saya mencakup platform core banking dengan sekitar 30 microservice berbasis Kotlin dan Spring Boot, aplikasi internet banking untuk 4 bank dengan lebih dari 10.000 pengguna aktif, serta integrasi QRIS untuk anak usaha PT PLN Tarakan.',
    'Saya mengerjakan fitur dari ujung ke ujung: membangun layanan dan skema database, menyusun antarmuka dengan Vue dan TypeScript, menguji alur transaksi dengan Playwright, hingga mengotomatiskan deployment ke Kubernetes.',
  ],
  footerHeading: 'Mari bangun sesuatu yang andal & berkesan.',
  footerSub:
    'Terbuka untuk peran full-time engineering, proyek kontrak terpilih, atau sekadar berdiskusi tentang sistem terdistribusi, developer tooling, dan mechanical keyboard.',
  copyright: '© 2026 Moreno Hernakov • Dibangun dengan Astro, TypeScript & Vanilla CSS',
} as const;

export const UI_COPY = {
  nav: {
    brandAria: 'Beranda Moreno Hernakov',
    primaryAria: 'Navigasi Utama',
    experience: 'Pengalaman',
    contact: 'Kontak',
    themeAria: 'Mode gelap',
    accentAria: 'Pemilih warna aksen',
    accentMobileAria: 'Pemilih warna aksen mobile',
    mobileMenuOpen: 'MENU',
    mobileMenuClose: 'TUTUP',
  },
  hero: {
    sectionAria: 'Hero dan Perkenalan',
    ctaExperience: 'Lihat Pengalaman ↗',
    ctaCv: 'Unduh CV ↓',
    keycapsAria: 'Keycap 3D isometrik interaktif R-E-N-O',
    braceAria: 'Tampilkan atau sembunyikan cuplikan kode engineer.config.ts',
    closePopoverAria: 'Tutup cuplikan kode',
  },
  marquee: {
    bandAria: 'Daftar teknologi',
    pauseAria: 'Jeda gerakan daftar teknologi',
    playAria: 'Jalankan gerakan daftar teknologi',
  },
  experience: {
    sectionAria: 'Pengalaman Kerja',
    tag: '<experience> 01 / PERJALANAN </experience>',
    title: 'Pengalaman Kerja',
    subtitle:
      'Jejak membangun backend yang andal, antarmuka yang bersih, dan dampak engineering yang terukur.',
    hint: 'Gulir ke bawah untuk geser →',
    currentRoleBadge: 'PERAN SAAT INI',
    activeBadgePrefix: 'AKTIF',
    impactLabel: 'Dampak Utama & Pencapaian',
    stackLabel: 'Tech Stack',
    stepsAria: 'Langkah pengalaman kerja',
    stepJumpPrefix: 'Lompat ke',
    readoutActivePrefix: 'AKTIF',
    announceCard: 'Kartu',
    announceOf: 'dari',
    prevAria: 'Kartu pengalaman sebelumnya',
    nextAria: 'Kartu pengalaman berikutnya',
  },
  contact: {
    statusTag: '<status> Terbuka untuk Peluang </status>',
    backToTop: '↑ ATAS',
    copyEmail: 'Salin',
    copyEmailAria: 'Salin alamat email',
  },
  notFound: {
    title: 'Halaman tidak ditemukan — Moreno Hernakov',
    code: '404',
    heading: 'Halaman tidak ditemukan',
    text: 'Alamat ini salah ketik atau halamannya sudah tidak ada.',
    cta: '← Kembali ke beranda',
  },
  toast: {
    themePrefix: 'Aksen:',
    renoUnlock: 'Terbuka: Mode RENO! 🚀',
    emailCopied: 'Email disalin',
    emailCopyFailed: 'Gagal menyalin email',
  },
} as const;

export const BGM: BgmConfig = {
  elementId: 'bgm-audio',
  src: '/audio/2-23-am.mp3',
  title: 'BGM: "2:23 AM" — Sharou',
  credit: 'BGM: "2:23 AM" — Sharou',
  ariaOff: 'Nyalakan musik latar',
  ariaOn: 'Matikan musik latar',
  toastOn: 'Musik latar ON · 2:23 AM (Sharou)',
  toastOff: 'Musik latar OFF',
};

export const ACCENT_LABELS: Record<AccentPreset, string> = {
  mint: 'Mint',
  amber: 'Mustard / Amber',
  blue: 'Biru Elektrik',
  lavender: 'Lavender',
};

export const HERO_META: HeroMetaItem[] = [
  { label: 'Peran Saat Ini', value: 'Software Engineer' },
  { label: 'Domisili & Status', value: 'Surabaya, Indonesia · Siap Kolaborasi' },
];

export const KEY_MEANINGS: Record<'R' | 'E' | 'N' | 'O', string> = {
  R: 'R — Reliable Systems',
  E: 'E — Engineering Craft',
  N: 'N — Next-Gen UX',
  O: 'O — Open Source',
};

export const TECH_STACK: string[] = [
  'Kotlin',
  'Java',
  'Spring Boot',
  'Laravel',
  'Kafka',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'Keycloak',
  'TypeScript',
  'Vue 3',
  'Quasar',
  'React',
  'Frappe',
  'Playwright',
  'Docker',
  'Kubernetes',
  'Rancher',
  'GitLab CI/CD',
  'Grafana',
  'AWS',
  'Xendit',
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: '01',
    current: true,
    period: 'Jun 2026 – Kini',
    role: 'Software Engineer',
    company: 'Dwidasa Samsara Indonesia',
    context: 'Core\u00A0Banking',
    summary:
      'Mengembangkan fitur end-to-end platform core banking berbasis Kotlin dan Spring Boot, serta konfigurasi produk codeless dengan Frappe.',
    impacts: [
      {
        metric: '~30 Service',
        text: 'Microservice dengan skema PostgreSQL terpisah, Kafka Outbox, dan Keycloak.',
      },
      {
        metric: 'Point Reward',
        text: 'Dibangun dari nol: poin idempoten dan integrasi General Ledger.',
      },
      {
        metric: 'Maker-Checker',
        text: 'Persetujuan transaksi SKN/RTGS dan valuta asing sebelum diproses.',
      },
      {
        metric: 'E2E Playwright',
        text: 'Menguji alur transaksi secara end-to-end.',
      },
    ],
    stack: [
      'Kotlin',
      'Spring Boot',
      'Kafka',
      'PostgreSQL',
      'Keycloak',
      'Vue 3/Quasar',
      'Frappe (Python)',
      'Playwright',
      'Docker',
      'Kubernetes',
      'Rancher',
      'Grafana',
      'Linux Server',
    ],
  },
  {
    id: '02',
    current: false,
    period: 'Agu 2023 – Mei 2026',
    role: 'Web Developer',
    company: 'Dwidasa Samsara Indonesia',
    context: 'Internet\u00A0Banking\u00A0&\u00A0IBB',
    summary:
      'Mengembangkan dan memelihara aplikasi Internet Banking & IBB, dari fitur antarmuka dan perbaikan keamanan hingga pipeline deployment.',
    impacts: [
      {
        metric: '4 Bank',
        text: 'Mengembangkan 5+ fitur Vue.js dan memelihara aplikasi internet banking.',
      },
      {
        metric: '10K+ Pengguna',
        text: 'Pengguna aktif aplikasi internet banking dari keempat bank.',
      },
      {
        metric: '15+ Isu OWASP',
        text: 'Temuan uji keamanan diselesaikan hingga sistem lolos audit produksi.',
      },
      {
        metric: 'GitLab CI/CD',
        text: 'Otomatisasi build, pengujian, dan deployment aplikasi Docker ke Kubernetes.',
      },
    ],
    stack: ['Vue.js', 'GitLab CI/CD', 'Docker', 'Kubernetes', 'Rancher', 'Linux Server'],
  },
  {
    id: '03',
    current: false,
    period: 'Des 2022 – Jun 2023',
    role: 'Full-Stack Laravel Developer',
    company: 'LOKPRO MEDIA',
    context: 'Remote',
    summary:
      'Membangun backend sistem pengelolaan BBM untuk anak usaha PT PLN Tarakan, lengkap dengan dompet digital.',
    impacts: [
      {
        metric: 'Pembayaran QRIS',
        text: 'Terintegrasi di sistem pengelolaan BBM anak usaha PT PLN Tarakan.',
      },
      {
        metric: 'Dompet Digital',
        text: 'Mendukung isi saldo dan pemantauan pengeluaran secara real-time.',
      },
      {
        metric: 'REST API',
        text: 'Merancang skema database dan membangun API untuk pengelolaan BBM.',
      },
      {
        metric: 'Project Captain',
        text: 'Mengoordinasikan developer baru, integrasi frontend, dan deployment produksi.',
      },
    ],
    stack: ['Laravel', 'REST API', 'Xendit', 'Postman'],
  },
  {
    id: '04',
    current: false,
    period: 'Agu 2022 – Des 2022',
    role: 'Backend Laravel Developer',
    company: 'Inosoft Trans Sistem',
    context: 'Pelatihan',
    summary: 'Bootcamp berbasis proyek untuk mengembangkan backend dan REST API dengan Laravel.',
    impacts: [
      {
        metric: 'Microservices',
        text: 'Mengembangkan backend Laravel dengan arsitektur Service–Repository.',
      },
      {
        metric: 'Autentikasi JWT',
        text: 'Membangun REST API dengan akses yang diamankan token JWT.',
      },
      {
        metric: 'MongoDB & MySQL',
        text: 'Mengintegrasikan kedua database ke REST API.',
      },
      {
        metric: 'Clean Code',
        text: 'Menerapkan OOP dan best practice, dengan evaluasi kinerja sangat memuaskan.',
      },
    ],
    stack: ['Laravel', 'REST API', 'JWT', 'MongoDB', 'MySQL'],
  },
  {
    id: '05',
    current: false,
    period: 'Okt 2021 – Apr 2022',
    role: 'Web Development Intern',
    company: 'ITPI Technology',
    context: 'Magang',
    summary: 'Mengembangkan aplikasi web dan REST API, termasuk aplikasi chat real-time.',
    impacts: [
      {
        metric: 'Chat Real-time',
        text: 'Membangun aplikasi chat menggunakan WebSocket.',
      },
      {
        metric: 'Web & REST API',
        text: 'Dikembangkan dengan AngularJS, Laravel, dan Slim Framework.',
      },
    ],
    stack: ['AngularJS', 'Laravel', 'Slim Framework', 'WebSocket'],
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'Email [↗]', href: `mailto:${EMAIL}`, external: false, primary: true },
  { label: 'GitHub [↗]', href: 'https://github.com/Moreno-Hernakov', external: true },
  { label: 'LinkedIn [↗]', href: 'https://www.linkedin.com/in/moreno-hernakov/', external: true },
];

export const CODE_SNIPPET: CodeSnippetConfig = {
  filename: '// engineer.config.ts',
  lines: [
    'export default {',
    "  name: 'Moreno Hernakov',",
    "  stack: ['Kotlin', 'Vue', 'TS'],",
    "  shipMode: 'pragmatic',",
    '  remoteReady: true',
    '};',
  ],
};

