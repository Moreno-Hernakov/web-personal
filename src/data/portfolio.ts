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

export type ProjectLayout = 'hero' | 'wide' | 'narrow' | 'row';

export interface ProjectPair {
  label: string;
  value: string;
}

export interface ProjectItem {
  /** Juga nama file sampul: src/assets/project-covers/<id>.svg */
  id: string;
  /** hero = kartu jumbo, wide = 6/10, narrow = 4/10, row = baris "Proyek lainnya". */
  layout: ProjectLayout;
  /** Latar sampul kartu lebar. */
  tone?: 'soft' | 'dark';
  /** Teks di bilah jendela. */
  file: string;
  title: string;
  company: string;
  context: string;
  badge: string;
  role: string;
  period: string;
  /** Pengganti nama perusahaan di detail untuk proyek yang punya repo. */
  kind?: string;
  summary: string;
  lead?: string;
  challenge: string;
  stats?: ProjectPair[];
  flow?: { title: string; steps: { title: string; text: string }[] };
  highlights: { title?: string; text: string }[];
  /** sum = baris terakhir jadi total, bars = nilai persen digambar sebagai batang. */
  aside?: { title: string; variant: 'rows' | 'sum' | 'bars'; rows: ProjectPair[]; note: string };
  hardest?: string;
  stack: string[];
  /** Versi pendek stack untuk kartu. */
  cardStack?: string[];
  repo?: { href: string; label: 'Repo' | 'PR' };
}

export interface SocialLink {
  id?: 'email' | 'github' | 'linkedin';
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
  themeColors: { light: '#FAF8F2', dark: '#111318' },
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
    'Terbuka untuk peran full-time Full-Stack atau Backend Software Engineer, serta proyek kontrak terpilih. Berpengalaman 4+ tahun di sistem core banking, internet banking, dan integrasi pembayaran.',
  copyright: '© 2027 Moreno Hernakov • Astro, TypeScript & Vanilla CSS',
} as const;

export const UI_COPY = {
  nav: {
    brandAria: 'Beranda Moreno Hernakov',
    primaryAria: 'Navigasi Utama',
    experience: 'Pengalaman',
    projects: 'Proyek',
    contact: 'Kontak',
    themeAria: 'Mode gelap',
    accentAria: 'Pemilih warna aksen',
    accentMobileAria: 'Pemilih warna aksen mobile',
    mobileMenuOpen: 'MENU',
    mobileMenuClose: 'TUTUP',
  },
  hero: {
    sectionAria: 'Hero dan Perkenalan',
    ctaExperience: 'Pengalaman ↗',
    ctaProjects: 'Proyek ↗',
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
    hint: 'Gulir atau klik peran · ↑ / ↓',
    promotionBadge: '↑ Naik Peran',
    currentRoleBadge: 'PERAN SAAT INI',
    impactLabel: 'Dampak Utama & Pencapaian',
    stackLabel: 'Tech Stack',
    stepsAria: 'Langkah pengalaman kerja',
    announceCard: 'Kartu',
    announceOf: 'dari',
    prevAria: 'Kartu pengalaman sebelumnya',
    nextAria: 'Kartu pengalaman berikutnya',
  },
  projects: {
    sectionAria: 'Proyek',
    tag: '<projects> 02 / KARYA </projects>',
    title: 'Proyek Pilihan',
    subtitle: 'Sistem yang saya bangun dan cara kerjanya.',
    viewAria: 'Tampilan proyek',
    viewCards: 'Kartu',
    viewList: 'Daftar',
    prevCardAria: 'Kartu proyek sebelumnya',
    nextCardAria: 'Kartu proyek berikutnya',
    otherTitle: 'Proyek lainnya',
    publicCode: 'Kode publik',
    internalCode: 'Kode internal',
    ownedCode: 'Kode milik perusahaan',
    viewPrefix: 'Lihat',
    detail: 'Detail',
    detailAria: 'Lihat detail',
    onGithub: 'di GitHub',
    ask: 'Tanya Proyek Ini ↗',
    askSubject: 'Tanya soal proyek',
    close: 'Tutup ×',
    scrollAria: 'Isi detail proyek',
    challenge: 'Tantangan',
    work: 'Yang saya kerjakan',
    hardest: 'Bagian tersulit',
    role: 'Peran',
    company: 'Perusahaan',
    kind: 'Jenis',
    period: 'Periode kerja',
    stack: 'Tech stack',
    prevAria: 'Proyek sebelumnya',
    nextAria: 'Proyek berikutnya',
  },
  contact: {
    sectionAria: 'Kontak',
    ctaCv: 'Unduh CV ↓',
    ctaEmail: 'Kirim Email →',
    statusValue: 'Terbuka untuk peluang kerja',
    locationValue: 'Surabaya, Indonesia',
    copyEmail: 'Salin',
    copiedEmail: 'Tersalin ✓',
    copyEmailAria: 'Salin alamat email',
    backToTop: '↑ Ke Atas',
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
        text: 'Membangun fitur poin yang idempoten dan terintegrasi dengan General Ledger.',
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

export const PROJECTS: ProjectItem[] = [
  {
    id: 'core',
    layout: 'hero',
    file: 'core-banking',
    title: 'Platform Core Banking',
    company: 'Dwidasa Samsara Indonesia',
    context: 'Core Banking',
    badge: '~30 Service',
    role: 'Software Engineer',
    period: 'Jun 2026 – Kini',
    summary: 'Sistem inti bank untuk simpanan, pinjaman, pembayaran, dan akuntansi. Saya mengerjakan fiturnya dari backend sampai dua antarmuka web.',
    lead: 'Aplikasi kanal boleh beragam, tetapi saldo yang sah tetap satu di core banking—dan setiap perubahan harus tercatat tepat satu kali.',
    stats: [
      { value: '~30', label: 'service' },
      { value: '2', label: 'aplikasi web' },
    ],
    challenge: 'Satu transaksi bisa melewati banyak service, dipicu dari cabang maupun kanal luar, dan berbenturan dengan proses otomatis. Apa pun jalurnya, saldo dan jurnal akuntansi harus tetap seimbang tanpa pencatatan ganda.',
    flow: {
      title: 'Perjalanan satu transaksi',
      steps: [
        { title: 'Masuk', text: 'Permintaan datang dari layar cabang atau kanal melalui satu gerbang API.' },
        { title: 'Periksa', text: 'Identitas, izin operasi, dan nomor referensi ganda dicek sebelum jalan.' },
        { title: 'Setujui', text: 'Transaksi cabang menunggu orang kedua menyetujui atau menolak beralasan.' },
        { title: 'Catat', text: 'Saldo diperbarui, jurnal terbentuk seimbang, dan status dikembalikan.' },
      ],
    },
    highlights: [
      { title: 'Supply Chain Financing.', text: 'Membangun backend inti pembiayaan invoice—dari unggah, penerimaan, pencairan, pelunasan berurutan (FIFO), pembalikan, hingga auto-debit—serta layar operasional cabang.' },
      { title: 'Point Reward.', text: 'Membangun pencatatan poin yang idempoten: perolehan, penukaran, pembatalan, batch masa hangus, simulator, jadwal hangus di profil nasabah, dan jurnalnya.' },
      { title: 'Produk dan rekening.', text: 'Mengerjakan pengaturan produk codeless dengan pewarisan aturan, layanan rekening, serta transaksi teller SKN/RTGS dan valuta asing.' },
      { title: 'Pengujian.', text: 'Menguji alur transaksi dari ujung ke ujung dengan Playwright untuk memastikan perubahan lintas service tetap konsisten.' },
    ],
    aside: {
      title: 'Bentuk platform',
      variant: 'rows',
      rows: [
        { label: 'Web cabang', value: 'Operasional teller, CS, pinjaman, dan persetujuan' },
        { label: 'Web back-office', value: 'Produk codeless, keamanan, dan monitoring' },
        { label: 'Layanan inti', value: 'Nasabah, rekening, pinjaman, pembayaran, akuntansi' },
        { label: 'Pola kontrol', value: 'Maker-checker dan peran per operasi' },
      ],
      note: 'Tiap service mengelola datanya sendiri dan berkomunikasi lewat API internal serta Kafka.',
    },
    hardest: 'Pembayaran manual dan proses auto-debit bisa menyentuh kewajiban yang sama secara bersamaan, sementara pembalikan transaksi harus tetap menjaga jurnal seimbang. Perubahan lintas service dan dua aplikasi web mengharuskan kontrak data ditetapkan lebih dulu sebelum kode digabung berurutan. Berpindah dari fokus frontend dan sedikit DevOps ke full-stack microservice berskala besar awalnya cukup menantang—namun dengan bantuan AI sebagai teman belajar, saya bisa lebih cepat memahami arsitekturnya dan beradaptasi.',
    stack: ['Kotlin', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Keycloak', 'Vue 3/Quasar', 'Frappe', 'Playwright', 'Kubernetes'],
    cardStack: ['Kotlin', 'Spring Boot', 'Kafka', 'PostgreSQL'],
  },
  {
    id: 'ibank',
    layout: 'narrow',
    file: 'internet-banking',
    title: 'Internet Banking & Admin',
    company: 'Dwidasa Samsara Indonesia',
    context: 'Internet Banking',
    badge: '4 Bank',
    role: 'Web Developer',
    period: 'Agu 2023 – Mei 2026',
    summary: 'Satu paket: web nasabah dan portal admin bank. Saya memperbaiki bug mutasi, merapikan alur transfer, dan mengerjakan login OTP admin.',
    lead: 'Proyek pertama saya di Dwidasa. Satu angka yang salah di mutasi sudah cukup membuat nasabah bertanya ke mana uangnya.',
    stats: [
      { value: '2', label: 'aplikasi web' },
      { value: '4', label: 'bank' },
      { value: '10K+', label: 'pengguna aktif' },
    ],
    challenge: 'Rekening dolar belum muncul di halaman mutasi. Kalau dibuka begitu saja, rekening itu ikut tampil di BI-FAST, padahal transfernya hanya untuk rupiah.',
    flow: {
      title: 'Membuka rekening dolar',
      steps: [
        { title: 'Tampilkan', text: 'Rekening dolar dimunculkan di halaman mutasi.' },
        { title: 'Batasi', text: 'Rekening yang sama disaring dari pilihan BI-FAST.' },
        { title: 'Format', text: 'Saldo dan transaksinya ditulis dengan format dolar.' },
        { title: 'Periksa', text: 'Saldo awal dan akhir diperiksa lagi supaya tidak tertukar.' },
      ],
    },
    highlights: [
      { title: 'Perbaikan bug.', text: 'Membenahi mutasi rekening, saldo akhir, riwayat transaksi, status dan pesan resi, serta form transfer.' },
      { title: 'BI-FAST.', text: 'Merapikan alur proxy dan non-proxy, menambahkan kategori tujuan transfer, simpan alias, serta konfirmasi dan bukti transaksi di alur yang sudah ada.' },
      { title: 'Login & lupa password.', text: 'Memperbarui tampilan login admin serta menyiapkan alur lupa password dengan OTP yang responsif dan dialog pesan yang jelas.' },
      { title: 'Portal admin & UAT.', text: 'Memperbarui dashboard, master konten, biaya, limit, produk tabungan, validasi registrasi, audit trail, serta perbaikan temuan UAT.' },
    ],
    aside: {
      title: 'Siapa memakai apa',
      variant: 'rows',
      rows: [
        { label: 'Web nasabah', value: 'Saldo, mutasi, transfer, pembayaran' },
        { label: 'Portal admin', value: 'Registrasi, limit, biaya, konten, dan audit trail' },
      ],
      note: 'Satu portal admin dapat melayani internet banking maupun mobile banking sekaligus.',
    },
    hardest: 'Membuka rekening dolar di mutasi tidak bisa asal menampilkan data, karena aturan setiap layar berbeda—salah satunya transfer BI-FAST yang khusus rupiah. Perubahan juga harus menjaga format mata uang, saldo awal-akhir, dan resi transaksi tetap konsisten.',
    stack: ['Vue.js', 'Quasar', 'Vuex', 'BootstrapVue', 'Docker'],
    cardStack: ['Vue.js', 'Quasar', 'Vuex'],
  },
  {
    id: 'ibb',
    layout: 'wide',
    tone: 'soft',
    file: 'internet-banking-bisnis',
    title: 'Internet Banking Bisnis',
    company: 'Dwidasa Samsara Indonesia',
    context: 'IBB',
    badge: 'Untuk perusahaan',
    role: 'Web Developer',
    period: 'Agu 2023 – Mei 2026',
    summary: 'Tiga aplikasi web internet banking perusahaan—nasabah, sysadmin, dan admin bank—tempat transaksi besar butuh beberapa persetujuan.',
    lead: 'Transfer pribadi cukup disetujui satu orang. Transfer perusahaan sering butuh lebih dari itu.',
    stats: [
      { value: '3', label: 'aplikasi web' },
      { value: '4', label: 'peran otorisasi' },
      { value: '15+', label: 'isu keamanan selesai' },
    ],
    challenge: 'Tiap perusahaan punya aturan sendiri. Siapa yang boleh menyetujui bergantung pada fitur, rekening, dan nominalnya.',
    flow: {
      title: 'Satu transaksi, beberapa persetujuan',
      steps: [
        { title: 'Maker', text: 'Membuat transaksi, satu per satu atau lewat file.' },
        { title: 'Checker', text: 'Memeriksa isinya, bisa banyak transaksi sekaligus.' },
        { title: 'Approver', text: 'Menyetujui sesuai batas kewenangannya.' },
        { title: 'Releaser', text: 'Melepas transaksi dengan token.' },
      ],
    },
    highlights: [
      { title: 'Rekening Dana Nasabah.', text: 'Membangun modul transfer satu-ke-banyak, banyak-ke-satu, dan banyak-ke-banyak; file CSV dibaca di browser lalu diverifikasi per kelompok sebelum konfirmasi, lengkap dengan mutasi dan ekspor PDF/CSV.' },
      { title: 'Daftar tujuan & payroll.', text: 'Mengembangkan daftar tujuan transfer tunggal, batch, dan payroll (manual atau unggah file) dengan cek alias ganda serta halaman otorisasi yang membandingkan data lama dan baru.' },
      { title: 'Grup perusahaan & admin.', text: 'Mengembangkan penghubung perusahaan induk dan anak beserta pilihan perusahaan saat login, juga registrasi perusahaan, pengaturan limit, dan audit trail sysadmin.' },
      { title: 'CI/CD dan keamanan.', text: 'Memperbaiki temuan pentest dan scan—seperti cookie secure/httponly, header keamanan, captcha lupa password, dan celah XSS—serta menyiapkan pipeline Docker bersama tim yang memeriksa kode sebelum build.' },
    ],
    aside: {
      title: 'Siapa memakai apa',
      variant: 'rows',
      rows: [
        { label: 'Nasabah', value: 'Buat dan setujui transaksi' },
        { label: 'Sysadmin', value: 'Atur pengguna dan persetujuan' },
        { label: 'Web admin', value: 'Daftarkan perusahaan dan limit' },
      ],
      note: 'Sysadmin dipegang perusahaan nasabah, sedangkan web admin dipegang staf bank.',
    },
    hardest: 'Transaksi massal RDN lewat CSV tidak boleh langsung dikirim begitu saja. File harus dibaca di browser, dipecah menjadi kelompok kecil, dan diverifikasi ke server satu per satu agar kesalahan tertangkap di halaman konfirmasi sebelum uang bergerak.',
    stack: ['Vue.js', 'TypeScript', 'Vuex', 'BootstrapVue', 'GitLab CI/CD', 'Docker', 'Kubernetes', 'Rancher'],
    cardStack: ['Vue.js', 'TypeScript', 'Docker'],
  },
  {
    id: 'omnipos',
    layout: 'wide',
    tone: 'dark',
    file: 'omnipos',
    title: 'OmniPOS',
    company: 'Proyek kuliah',
    context: 'Aplikasi kasir',
    badge: 'Tim 6 orang',
    role: 'Koordinator Tim & Arsitek',
    period: 'Nov – Des 2026',
    kind: 'Proyek akhir mata kuliah Pemrograman Visual',
    summary: 'Aplikasi kasir desktop yang menyesuaikan diri dengan minimarket, kafe, atau bengkel. Saya mengatur tim dan merancang arsitekturnya.',
    lead: 'Minimarket menjual barang, kafe meracik bahan, bengkel menjual jasa. Satu aplikasi kasir harus paham ketiganya.',
    stats: [
      { value: '6', label: 'orang dalam tim' },
      { value: '23', label: 'task dibagi' },
      { value: '138', label: 'skenario uji' },
    ],
    challenge: 'Enam orang dengan kemampuan berbeda mengerjakan modul yang saling terkait. Semua harus bisa jalan bersamaan, lalu menyatu tanpa merusak data stok.',
    flow: {
      title: 'Supaya enam orang bisa jalan bersamaan',
      steps: [
        { title: 'Fondasi', text: 'Database, login, dan menu utama saya selesaikan lebih dulu.' },
        { title: 'Bagi', text: 'Task dibagi menurut kesulitan, ketergantungan, dan kemampuan anggota.' },
        { title: 'Dampingi', text: 'Anggota yang belum paham saya ajak training tatap muka.' },
        { title: 'Gabungkan', text: 'Modul anggota ditinjau, disatukan, lalu diuji.' },
      ],
    },
    highlights: [
      { title: 'Koordinasi tim.', text: 'Membagi task, menyesuaikannya saat ada yang tidak pas, dan mengambil alih menu utama serta modul pelanggan.' },
      { title: 'Arsitektur.', text: 'Merancang tiga lapis aplikasi (UI, Service, Repository) sehingga kode layar tidak pernah menulis SQL, lengkap dengan skema database dan panduan tim.' },
      { title: 'Inventaris.', text: 'Membuat barang masuk, stok opname beralasan, riwayat mutasi, dan transfer antar-cabang yang terkunci statusnya—semuanya dalam satu transaksi database agar tidak ada data setengah jadi.' },
      { title: 'Integrasi.', text: 'Menggabungkan modul anggota lain, memperbaiki masalah transaksinya, dan menyusun uji integrasi.' },
    ],
    aside: {
      title: 'Siapa mengerjakan apa',
      variant: 'rows',
      rows: [
        { label: 'Koordinasi dan arsitektur', value: 'Saya' },
        { label: 'Inventaris', value: 'Saya' },
        { label: 'Pelanggan', value: 'Saya' },
        { label: 'Kasir dan servis', value: 'Anggota tim' },
        { label: 'Resep dan laporan', value: 'Anggota tim' },
        { label: 'Penyiapan toko', value: 'Anggota tim' },
      ],
      note: 'Tiap task punya satu penanggung jawab dan branch sendiri, supaya pekerjaan tidak bertabrakan.',
    },
    hardest: 'Setiap modul berjalan baik sendiri-sendiri, tetapi saling mengunci saat digabung. Saya menyeragamkan urutan penguncian data, lalu menjadikan kasusnya tes.',
    stack: ['C#', '.NET Framework', 'Windows Forms', 'MySQL', 'ADO.NET', 'FastReport'],
    cardStack: ['C#', 'Windows Forms', 'MySQL'],
    repo: { href: 'https://github.com/Moreno-Hernakov/omnipos', label: 'Repo' },
  },
  {
    id: 'stb',
    layout: 'narrow',
    file: 'mini-home-server',
    title: 'Mini Home Server',
    company: 'Proyek pribadi',
    context: 'Self-hosted',
    badge: 'STB bekas TV',
    role: 'Pembuat',
    period: '2026',
    summary: 'STB bekas TV yang mangkrak di rumah, saya jadikan server daripada sewa VPS yang mahal. Portofolio ini berjalan di atasnya.',
    lead: 'Daripada menyewa VPS yang mahal, saya hidupkan lagi STB yang sudah tidak terpakai. Halaman yang Anda baca ini berjalan di atasnya.',
    challenge: 'STB ini dibuat untuk menonton TV, bukan jadi server. Tidak ada HDMI maupun remote, tombol reset rusak, dan tenaganya terbatas.',
    flow: {
      title: 'Dari mangkrak jadi server',
      steps: [
        { title: 'Mangkrak', text: 'STB bekas TV di rumah, sudah tidak terpakai.' },
        { title: 'Dirombak', text: 'Dipasangi Linux supaya bisa bekerja sebagai server.' },
        { title: 'Diisi', text: 'Portofolio ini dijalankan dengan Docker dan nginx.' },
        { title: 'Online', text: 'Cloudflare Tunnel menghubungkannya ke internet.' },
      ],
    },
    highlights: [
      { title: 'DevOps.', text: 'Membuat rilis otomatis: versi baru diuji dulu, dan versi lama tetap jalan kalau gagal.' },
      { title: 'Docker.', text: 'Mengemas situs jadi image ARM64 di GitHub Actions, supaya STB tidak perlu mem-build sendiri.' },
      { title: 'Networking.', text: 'Membuka situs ke publik tanpa membuka port di router.' },
    ],
    aside: {
      title: 'Siapa mengerjakan apa',
      variant: 'rows',
      rows: [
        { label: 'Armbian', value: 'Sistem operasi Linux' },
        { label: 'Docker', value: 'Menjalankan situs' },
        { label: 'nginx', value: 'Menyajikan halaman' },
        { label: 'systemd', value: 'Mengecek rilis baru' },
        { label: 'Cloudflare Tunnel', value: 'Pintu masuk pengunjung' },
      ],
      note: 'Sekaligus tempat saya belajar DevOps, networking, dan Docker langsung dari praktik.',
    },
    stack: ['Armbian', 'Docker', 'nginx', 'systemd', 'Cloudflare Tunnel', 'GitHub Actions'],
    cardStack: ['Armbian', 'Docker', 'Cloudflare Tunnel'],
    repo: { href: 'https://github.com/Moreno-Hernakov/web-personal/tree/development/deploy', label: 'Repo' },
  },
  {
    id: 'omp',
    layout: 'row',
    file: 'edit-orchestration',
    title: 'Omp Edit Orchestration',
    company: 'Proyek pribadi',
    context: 'Eksperimental',
    badge: 'Ekstensi terminal',
    role: 'Pembuat',
    period: '2026',
    kind: 'Proyek pribadi, masih eksperimental',
    summary: 'Perintah terminal untuk membuat, memilih, dan menghapus preset model serta agent di Omp, lengkap dengan penanda preset aktif.',
    lead: 'Setiap ganti model, susunan agent ikut berubah. Daripada mengedit YAML terus, saya bungkus semuanya jadi preset di terminal.',
    challenge: 'Saat memakai beberapa model, orkestratornya ikut perlu disesuaikan. Mengubah file konfigurasi YAML dan environment variable satu per satu rawan salah, dan sulit tahu susunan mana yang sedang aktif.',
    flow: {
      title: 'Alur preset di terminal',
      steps: [
        { title: 'Buka', text: 'Jalankan /edit-orchestration untuk melihat preset dan mana yang aktif.' },
        { title: 'Buat', text: 'Add Orch menyusun model per role dan agent tanpa mengedit YAML manual.' },
        { title: 'Validasi', text: 'YAML, alias, model, dan kredensial diperiksa sebelum perubahan dipakai.' },
        { title: 'Terapkan', text: 'Aktif untuk sesi ini atau jadi bawaan startup; status aktif ikut tampil.' },
      ],
    },
    highlights: [
      { title: 'Kelola preset di TUI.', text: 'Membuat dan menghapus preset lewat menu keyboard yang bisa dicari, tanpa menimpa file yang sudah ada.' },
      { title: 'Penanda aktif yang nyata.', text: 'Status aktif di picker dan status terminal dibaca dari pengaturan dan model yang sedang jalan.' },
      { title: 'Penerapan aman.', text: 'Memvalidasi YAML, alias @role, dan kredensial sebelum berlaku, serta menolak apply jika file berubah saat menu terbuka.' },
      { title: 'Bisa jadi bawaan.', text: 'Pilihan berlaku untuk sesi ini saja atau disimpan sebagai default saat Omp dibuka ulang, tanpa mengedit YAML global.' },
    ],
    aside: {
      title: 'Isi ekstensi',
      variant: 'rows',
      rows: [
        { label: 'Add Orch', value: 'Buat preset YAML dari TUI' },
        { label: 'Picker', value: 'Cari, pilih, dan tandai preset aktif' },
        { label: 'Delete Orch', value: 'Hapus aman dengan konfirmasi' },
        { label: 'Default', value: 'Simpan atau bersihkan bawaan startup' },
      ],
      note: 'Masih eksperimental; diuji pada Omp 19.4.3 di Windows.',
    },
    hardest: 'Ekstensi ini harus menulis ke lapisan pengaturan Omp yang hidup tanpa menyentuh file global atau registry duplikat. Nilai lama yang dihilangkan juga ditutup agar tidak muncul lagi dari deep-merge, dan rollback hanya memulihkan pengaturan yang belum diubah pihak lain.',
    stack: ['TypeScript', 'Bun', 'YAML'],
    repo: { href: 'https://github.com/Moreno-Hernakov/omp-edit-orchestration', label: 'Repo' },
  },
  {
    id: 'lian',
    layout: 'row',
    file: 'lian-router',
    title: 'Lian-Router',
    company: 'Proyek milik ReXooGen',
    context: 'Kontribusi',
    badge: '2 PR digabung',
    role: 'Kontributor',
    period: 'Des 2026',
    kind: 'Kontribusi ke proyek ReXooGen',
    summary: 'Gateway LLM self-hosted milik ReXooGen yang saya pakai harian. Saat muncul bug di Windows dan jaringan, saya kirim perbaikannya lewat PR.',
    lead: 'Satu endpoint untuk banyak akun dan rute model. Proyek ini milik teman saya; saat bug mengganggu alur kerja saya, saya ikut memperbaikinya.',
    challenge: 'Semua AI agent saya bergantung pada satu gateway ini. Ketika DNS macet setelah ganti jaringan, tray gagal dibuka di Windows, atau akun sehat ikut tertahan di Antigravity, pekerjaan langsung ikut terhenti.',
    flow: {
      title: 'Dari pemakaian harian ke PR',
      steps: [
        { title: 'Agent', text: 'AI agent cukup memanggil satu endpoint gateway tanpa atur banyak akun.' },
        { title: 'Route', text: 'Gateway mengarahkan permintaan lewat combo dan akun yang sudah masuk.' },
        { title: 'Kendala', text: 'Saat jaringan berganti atau tray gagal start, alur kerja ikut terhenti.' },
        { title: 'PR', text: 'Akar masalah dilacak, dites regresi, lalu dikirim balik ke repo utama.' },
      ],
    },
    highlights: [
      { title: 'Pemulihan DNS.', text: 'Mengalihkan lookup ke resolver OS agar mengikuti perubahan Wi-Fi, VPN, atau sleep, tetap menjaga validasi SSRF dan IP pinning, serta mengembalikan error 502 yang bisa dicoba ulang (bukan 400).' },
      { title: 'Startup tray Windows.', text: 'Mengubah pointer bitmap native menjadi Number sebelum dibuatkan buffer bun:ffi, menyelesaikan TypeError saat tray dibuka, lengkap dengan tes ikon 32-bit dan 1-bit.' },
      { title: 'Integrasi Antigravity.', text: 'Menambahkan retry terbatas untuk sandbox exhaustion agar akun sehat tidak ditahan 15 menit, mendukung native search bersama fungsi klien, dan menghormati jeda RetryInfo dari Google.' },
    ],
    aside: {
      title: 'Ringkasan kontribusi',
      variant: 'rows',
      rows: [
        { label: 'Peran', value: 'Kontributor (pemakai harian)' },
        { label: 'Pemilik proyek', value: 'ReXooGen' },
        { label: 'Fokus perbaikan', value: 'Jaringan, tray Windows, Antigravity' },
        { label: 'Cakupan', value: 'Fix + tes regresi' },
      ],
      note: 'Fitur gateway, combos, dan arsitektur utama dibangun oleh ReXooGen.',
    },
    hardest: 'Bug DNS paling rumit karena perbaikan tidak boleh mengorbankan keamanan. Lookup harus selalu mengikuti resolver OS terbaru, tetapi validasi SSRF dan IP pinning tetap wajib berjalan, sementara error jaringan dibedakan dari pembatalan request (499) dan input salah (400).',
    stack: ['TypeScript', 'Bun', 'PostgreSQL'],
    repo: { href: 'https://github.com/ReXooGen/Lian-Router/pulls?q=is%3Apr+author%3AMoreno-Hernakov', label: 'PR' },
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'email', label: 'Kirim Email →', href: `mailto:${EMAIL}`, external: false, primary: true },
  { id: 'github', label: 'GitHub', href: 'https://github.com/Moreno-Hernakov', external: true },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/moreno-hernakov/', external: true },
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

