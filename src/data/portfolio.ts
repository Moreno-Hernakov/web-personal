/**
 * Single Source of Truth untuk seluruh konten, label UI, dan konfigurasi portofolio.
 *
 * CATATAN DATA AWAL (Placeholder dari reference/prototype.html):
 * Sebelum rilis publik, perbarui riwayat kerja awal di EXPERIENCES dengan informasi asli pemilik.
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
  location: string;
  type: string;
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

export const SITE_META = {
  title: 'MORENO HERNAKOV — Software Engineer',
  description:
    'Portofolio pribadi Moreno Hernakov — Software Engineer yang membangun backend skalabel, antarmuka web tajam, dan developer tooling yang pragmatis.',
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
  headlineLine1: 'MORENO',
  headlineLine2: 'HERNAKOV',
  brand: 'RENO.DEV',
  heroSubtitle: 'Software Engineer · Backend & Web Systems',
  bioParagraphs: [
    'Software Engineer yang membangun backend skalabel, antarmuka web tajam, dan developer tooling pragmatis untuk tim modern.',
    'Berbasis di Jawa Timur, saya fokus menerjemahkan kebutuhan bisnis yang kompleks menjadi arsitektur yang bersih, stabil, dan cepat—mulai dari perancangan database PostgreSQL, caching Redis, hingga API REST/gRPC dengan latensi rendah.',
    'Di sisi frontend, saya membangun antarmuka ringan dengan perhatian tinggi pada aksesibilitas, ergonomi keyboard, serta micro-interaction yang responsif tanpa bloat library yang tidak perlu.',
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
  },
  toast: {
    themePrefix: 'Aksen:',
    renoUnlock: 'Terbuka: Mode RENO! 🚀',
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
  { label: 'Peran Saat Ini', value: 'Senior Software Engineer' },
  { label: 'Domisili & Status', value: 'Sidoarjo, Indonesia · Siap Kolaborasi' },
];

export const KEY_MEANINGS: Record<'R' | 'E' | 'N' | 'O', string> = {
  R: 'R — Reliable Systems',
  E: 'E — Engineering Craft',
  N: 'N — Next-Gen UX',
  O: 'O — Open Source',
};

export const TECH_STACK: string[] = [
  'TypeScript',
  'Go',
  'React',
  'Node.js',
  'PostgreSQL',
  'Docker',
  'Redis',
  'Tailwind CSS',
  'Next.js',
  'Astro',
  'GraphQL',
  'CI/CD',
];

/** Data pengalaman kerja awal dari reference/prototype.html. */
export const EXPERIENCES: ExperienceItem[] = [
  {
    id: '01',
    current: true,
    period: '2024 – Sekarang',
    role: 'Senior Software Engineer',
    company: 'Nusantara Cloud',
    location: 'Jakarta / Remote',
    type: 'Full-time',
    summary:
      'Memimpin arsitektur API inti dan dashboard web ber-throughput tinggi untuk layanan cloud multi-tenant dengan target latensi dan keandalan yang ketat.',
    impacts: [
      {
        metric: '-42% Latency',
        text: 'Refaktor endpoint utama dengan caching Redis dan optimasi query.',
      },
      {
        metric: '120K+ MAU',
        text: 'Menskalakan autentikasi multi-tenant dan pipeline dashboard realtime.',
      },
      {
        metric: 'Zero Downtime',
        text: 'Menjalankan migrasi PostgreSQL bertahap dengan rollback otomatis.',
      },
      {
        metric: '4x Build Speed',
        text: 'Membangun ulang layer cache CI/CD dengan image Docker multi-stage yang ramping.',
      },
    ],
    stack: ['TypeScript', 'Go', 'React', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    id: '02',
    current: false,
    period: '2023 – 2024',
    role: 'Full-Stack Engineer',
    company: 'PayFlow Systems',
    location: 'Surabaya / Hybrid',
    type: 'Full-time',
    summary:
      'Membangun alur settlement merchant end-to-end, gateway REST/GraphQL yang tangguh, serta tooling rekonsiliasi internal yang digunakan harian oleh tim keuangan.',
    impacts: [
      {
        metric: '50K+ req/day',
        text: 'Memperkuat API transaksi dengan idempotency key dan rate limit.',
      },
      {
        metric: '99.9% Uptime',
        text: 'Menambahkan structured tracing, health probe, dan playbook insiden.',
      },
      {
        metric: '-35% DB Load',
        text: 'Menerapkan composite index dan routing read-replica untuk ekspor data.',
      },
      {
        metric: '2x QA Speed',
        text: 'Menstandarkan spesifikasi OpenAPI dan suite integration test otomatis.',
      },
    ],
    stack: ['Node.js', 'TypeScript', 'Next.js', 'GraphQL', 'PostgreSQL', 'CI/CD'],
  },
  {
    id: '03',
    current: false,
    period: '2022 – 2023',
    role: 'Backend Engineer',
    company: 'Orbit Data Labs',
    location: 'Remote',
    type: 'Full-time',
    summary:
      'Merancang worker ingestion asinkron, antrean pengiriman webhook, dan layanan mikro usage-billing untuk mendukung produk analitik B2B.',
    impacts: [
      {
        metric: '24ms API p95',
        text: 'Memangkas overhead serialisasi dengan worker Go dan connection pooling.',
      },
      {
        metric: '3M+ events/day',
        text: 'Memproses webhook tahan ulang dengan antrean exponential backoff.',
      },
      {
        metric: '-28% Infra Cost',
        text: 'Menyesuaikan ukuran container dan interval batch flush.',
      },
      {
        metric: 'Strict Audit',
        text: 'Merilis log event immutable untuk kebutuhan kepatuhan enterprise.',
      },
    ],
    stack: ['Go', 'PostgreSQL', 'Redis', 'Docker', 'GraphQL', 'Linux'],
  },
  {
    id: '04',
    current: false,
    period: '2021 – 2022',
    role: 'Frontend Engineer',
    company: 'PixelCraft Studio',
    location: 'Remote',
    type: 'Full-time',
    summary:
      'Membangun situs pemasaran cepat dan aksesibel serta pustaka komponen React modular dengan interaksi taktil yang tajam dan animasi CSS ramping.',
    impacts: [
      {
        metric: '98 Lighthouse',
        text: 'Menghapus library scroll JS berat dan beralih ke CSS native.',
      },
      {
        metric: '30+ Components',
        text: 'Membangun primitif dialog, tabel, dan form yang reusable dan aksesibel.',
      },
      {
        metric: '-26% Bounce',
        text: 'Meningkatkan LCP dan area sentuh mobile di funnel utama.',
      },
      {
        metric: 'AA Contrast',
        text: 'Mengaudit focus ring, label ARIA, dan state reduced-motion.',
      },
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Astro', 'Next.js'],
  },
  {
    id: '05',
    current: false,
    period: '2020 – 2021',
    role: 'Software Engineering Intern',
    company: 'Kinetik Labs',
    location: 'Jawa Timur',
    type: 'Magang',
    summary:
      'Mendukung dashboard operasional internal, menulis contract test API otomatis, dan merilis optimasi payload pada job pelaporan.',
    impacts: [
      {
        metric: '-28% Payload',
        text: 'Mengganti fetch tabel penuh yang berat dengan cursor pagination.',
      },
      {
        metric: '12 Bugs Fixed',
        text: 'Menyelesaikan race condition kasus tepi pada ekspor CSV latar belakang.',
      },
      {
        metric: '3x Faster QA',
        text: 'Menambahkan smoke test otomatis sebelum setiap deploy staging.',
      },
      {
        metric: 'Docs Overhaul',
        text: 'Memangkas waktu onboarding lokal hingga setengahnya dengan panduan README jelas.',
      },
    ],
    stack: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'Docker'],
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
    "  stack: ['TS', 'Go', 'React'],",
    "  shipMode: 'pragmatic',",
    '  remoteReady: true',
    '};',
  ],
};

