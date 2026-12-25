# Design Spec — Portfolio Moreno Hernakov (Astro + TypeScript)

**Tanggal:** 2026-12-21  
**Status:** Draft untuk review  
**Acuan Visual:** `moreno_hernakov_software_engineer_portfolio.html` (akan dipindah ke `reference/prototype.html` saat implementasi)

---

## 1. Tujuan & Scope

Membangun ulang portofolio pribadi satu halaman milik **Moreno Hernakov** menggunakan **Astro + TypeScript + Vanilla CSS + `pnpm`** tanpa framework UI berat (`React`/`Vue`/`Svelte`) dan tanpa library animasi berat (`GSAP`/`Lenis`/`Framer Motion`).

### Masuk Scope (Fase 1)
1. **Unified Sticky Navbar (`64px`)** — brand `MORENO.DEV { }`, nav link (`Pengalaman`, `Kontak`), jam WIB live, 4 accent dots, sound toggle, Command Palette (`⌘K`), dan tombol `Unduh CV`.
2. **Seamless Sticky Split Hero (`#hero`)** — blueprint grid dengan mask fade, status pill + role pill interaktif (easter egg 8× klik), headline `MORENO HERNAKOV`, bio 3 paragraf, Quick Specs 2×2, morph copy email, tombol scroll ke pengalaman, tracker `R-E-N-O` + sticky progress bar, serta SVG 3D isometrik `R-E-N-O` + popover kode `{ }`.
3. **Tech Stack Marquee & Rolling Stats** — marquee CSS tak terbatas (pause on hover) dan 4 stat cards dengan animasi angka bergulir (`IntersectionObserver`).
4. **Experience — Pinned Horizontal Scroll (`#experience`)** — scroll vertikal ter-pin ke horizontal di desktop (`>=768px`), fallback swipe horizontal natural di mobile (`<768px`) dan `prefers-reduced-motion: reduce`, kartu editorial 2 kolom, badge `CURRENT ROLE` pada item `current: true`, progress bar, step pills, live readout, dan tombol `←/→`.
5. **Contact Footer (`#contact`)** — kartu gelap `#0E0E0E`, hard shadow `var(--accent)`, morph copy email, tautan eksternal (GitHub, LinkedIn, Email), tombol Preview CV, `⌘K`, dan Back to Top.
6. **Global Overlays** — CV Preview Modal (Print-to-PDF), Command Palette (`⌘K` / `/`), Toast notification, dan Canvas Confetti.
7. **Perapian Dokumen & Guardrails** — rename `design_system_ai_agent_guide.md` → `DESIGN.md`, `architecture_technical_spec.md` → `ARCHITECTURE.md`, sinkronkan isinya ke arsitektur Astro + TS, dan tambahkan `AGENTS.md` ringkas (~45–60 baris).

### Di Luar Scope (Non-Goals Fase 1)
- Section **Projects**, **FAQ**, dan **About Me terpisah** tidak dibangun dulu.
- Sistem routing multi-halaman (`/projects/...`) atau CMS eksternal tidak dibangun dulu.
- Toggle bahasa / i18n runtime (bilingual) tidak dibangun dulu.
- Backend contact form dan analytics tidak termasuk.

---

## 2. Keputusan yang Dikunci

| Topik | Keputusan |
| :--- | :--- |
| **Stack** | Astro (static output) + TypeScript (`strict`) + Vanilla CSS + `pnpm` |
| **Bahasa UI** | **Bahasa Indonesia** untuk Fase 1 (`<html lang="id">`). Semua teks UI & data dipusatkan di `src/data/portfolio.ts` agar mudah dikembangkan ke bilingual nanti tanpa refactor komponen. |
| **Hosting Target** | Self-hosted di server pribadi pengguna (output statis `dist/` dilayani dari root path `/`). Tidak memakai adapter SSR/cloud vendor tertentu. |
| **Styling** | Vanilla CSS (`src/styles/tokens.css` + scoped `<style>` di setiap komponen `.astro`). Tanpa Tailwind CSS. |
| **Tombol `Copied!`** | Warna sukses **mengikuti `var(--accent)`** (bukan hardcoded `#4ADE80 !important`). |
| **CV** | Menggunakan **CV Preview Modal (Print-to-PDF)** yang merender data langsung dari `src/data/portfolio.ts` (opsi file `public/assets/cv.pdf` didukung nanti tanpa mengubah struktur). |
| **Ekspansi Future** | Saat lampiran project dibutuhkan nanti, cukup menambahkan `PROJECTS: ProjectItem[]` di `src/data/portfolio.ts`, gambar di `src/assets/projects/`, dan komponen section/modal baru. |
| **Data Pribadi** | Data dari prototipe dipakai sebagai data awal yang terpusat di `src/data/portfolio.ts` dan diberi komentar penanda agar mudah diganti dengan data final pemilik. Agen tidak boleh mengarang fakta/metrik baru. |

---

## 3. Arsitektur & Struktur Direktori

```text
/
├── AGENTS.md                   # Entrypoint aturan singkat untuk AI agent (~45–60 baris)
├── DESIGN.md                   # Visual tokens, tipografi, section spec, motion rules
├── ARCHITECTURE.md             # Arsitektur Astro + TS, kontrak data, state, keyboard router
├── astro.config.mjs            # output: 'static', trailingSlash default
├── package.json                # astro + typescript (dependensi minimal)
├── tsconfig.json               # extends astro/tsconfigs/strict
├── public/
│   └── assets/                 # File statis langsung (favicon.svg, opsional cv.pdf / PDF project nanti)
├── reference/
│   └── prototype.html          # Arsip prototipe HTML lama sebagai acuan visual (di luar build)
└── src/
    ├── assets/                 # Gambar yang dioptimasi otomatis oleh astro:assets
    ├── data/
    │   └── portfolio.ts        # Single Source of Truth (seluruh teks, profil, pengalaman, config)
    ├── styles/
    │   └── tokens.css          # Reset, :root, [data-accent], utilities, .btn, .modal, print, reduced-motion
    ├── layouts/
    │   └── BaseLayout.astro    # <head> lengkap (SEO/OG/favicon/fonts), confetti canvas, toast container
    ├── components/
    │   ├── Navbar.astro
    │   ├── HeroSplit.astro
    │   ├── RenoKeyboard3D.astro
    │   ├── MarqueeStats.astro
    │   ├── ExperienceTimeline.astro
    │   ├── ContactFooter.astro
    │   ├── CvPreviewModal.astro
    │   └── CommandPalette.astro
    ├── lib/
    │   ├── audio.ts            # Procedural mechanical click (Web Audio API + resume() jika suspended)
    │   ├── clock.ts            # Jam live WIB (Intl.DateTimeFormat 'Asia/Jakarta')
    │   ├── clipboard.ts        # copyText() dengan fallback textarea
    │   ├── confetti.ts         # Partikel confetti canvas (patuh prefers-reduced-motion)
    │   ├── toast.ts            # Controller toast tunggal
    │   ├── horizontalScroll.ts # Pinned desktop scroll + mobile swipe sync + tinggi navbar dinamis
    │   └── interactions.ts     # Accent switcher, drawer, popover, role pill, RENO tracker, modal focus trap, keydown router
    ├── scripts/
    │   └── main.ts             # Entrypoint tipis untuk inisialisasi seluruh modul di browser
    └── pages/
        └── index.astro         # Perakitan seluruh komponen section dan modal
```

### Prinsip Isolasi Modul
- Setiap komponen `.astro` bertanggung jawab atas markup + scoped style-nya sendiri dan mengambil konten dari `src/data/portfolio.ts`.
- Setiap file di `src/lib/` memiliki satu tanggung jawab jelas tanpa dependensi melingkar.
- `src/scripts/main.ts` menjadi satu-satunya titik orkestrasi yang menghubungkan modul `src/lib/*` ke DOM.

---

## 4. Kontrak Data (`src/data/portfolio.ts`)

```ts
export type AccentPreset = 'mint' | 'amber' | 'blue' | 'lavender';

export interface QuickSpecItem {
  label: string;
  value: string;
}

export interface StatItem {
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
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
  impacts: ExperienceImpact[]; // 4 item untuk grid 2×2
  stack: string[];
}

export interface SocialLink {
  label: string;
  href: string;
  external: boolean;
}

export interface CommandItemConfig {
  id: string;
  label: string;
  hint: string;
}
```

Aturan data:
- `EMAIL`, `PROFILE`, `UI_COPY` (label tombol, nav, judul section, placeholder command palette), `QUICK_SPECS`, `ROLES`, `KEY_MEANINGS`, `TECH_STACK`, `STATS`, `EXPERIENCES`, `EDUCATION`, `SOCIAL_LINKS`, dan `CODE_SNIPPET` wajib disimpan di `src/data/portfolio.ts`.
- `CvPreviewModal.astro`, `MarqueeStats.astro` (duplikasi track otomatis dari 1 array), `ContactFooter.astro`, dan `RenoKeyboard3D.astro` (popover `{ }`) semuanya me-render langsung dari sumber data ini—tidak ada duplikasi string di markup.
- Kontrak `ProjectItem` (dengan dukungan gambar `ImageMetadata`, tautan demo/repo, dan lampiran PDF opsional) didokumentasikan di `ARCHITECTURE.md` sebagai ekstensi masa depan, tanpa dirender pada Fase 1.

---

## 5. Perilaku Interaktif & State Lokal

| State | Penyimpanan | Efek Samping |
| :--- | :--- | :--- |
| `accent` (`AccentPreset`) | `html[data-accent]` + `localStorage` (dengan `try/catch`) | Memperbarui `--accent` & `--accent-soft` di seluruh halaman termasuk tombol `Copied!` |
| `soundOn` (`boolean`) | Memori + `localStorage` (dengan `try/catch`) | Mengatur Web Audio click dan sinkronisasi ikon + `aria-pressed` pada tombol desktop & mobile |
| `hitKeys` (`Set<string>`) | Memori | Menandai mini-key `R-E-N-O`; saat lengkap 4 tombol → konfeti + toast + reset |
| `roleIdx` / `roleClicks` | Memori | Mengganti title role pill; pada klik ke-8 memicu konfeti + toast easter egg |
| `activeIndex` (`number`) | Memori (dari scroll desktop **atau** swipe mobile) | Toggle `.is-active` pada kartu & step pill, update progress bar, readout, dan `disabled` tombol `←/→` |
| `modalOpen` (`'cv' \| 'cmd' \| null`) | Class `.is-open` + fokus tersimpan | Focus trap di modal, restore fokus saat tutup, mengunci shortcut huruf tunggal |

### Urutan Prioritas Keyboard (`interactions.ts`)
1. `Cmd/Ctrl + K`: selalu buka Command Palette (`preventDefault()`).
2. `/`: buka Command Palette jika fokus bukan di `input`/`textarea`/`select`/`[contenteditable]` dan tidak ada modal terbuka.
3. `Escape`: tutup modal CV / Command Palette, popover `{ }`, dan mobile drawer.
4. `R`, `E`, `N`, `O`: memicu keycap 3D & suara hanya jika tidak sedang mengetik, tidak ada modal terbuka, dan tanpa modifier (`Ctrl`/`Cmd`/`Alt`).

---

## 6. Perbaikan Wajib dari Prototipe HTML

1. **SEO & Metadata (`BaseLayout.astro`):** tambahkan `favicon.svg`, `theme-color`, `og:title`, `og:description`, `og:image` (opsional jika file gambar tersedia), `twitter:card`, dan `canonical` berbasis konfigurasi `site`.
2. **Bahasa Indonesia konsisten:** seluruh label nav, status, heading, tombol, pengalaman/modal/command palette/toast memakai Bahasa Indonesia (`<html lang="id">`). Istilah teknis umum (mis. `Full-Stack Engineer`, nama teknologi, `WIB`) tetap natural.
3. **Tombol `Copied!` mengikuti aksen:** hapus `#4ADE80 !important`; gunakan `background-color: var(--accent)` dengan kontras teks `#0E0E0E` yang terjaga pada keempat preset aksen.
4. **Print CV bersih (`@media print`):** sembunyikan `.navbar`, `main`, `#confettiCanvas`, `#toast`, `#cmdModal`, dan `.mobile-drawer` memakai `display: none` agar halaman pertama PDF tidak kosong.
5. **Sinkronisasi swipe mobile di Experience:** pada `<768px` atau `prefers-reduced-motion: reduce`, pasang listener `scroll` pasif di `#expViewport` (`requestAnimationFrame`) untuk menghitung kartu terdekat ke tengah viewport dan memperbarui `.is-active`, step pill, progress bar, readout, dan tombol `←/→`.
6. **Tinggi navbar dinamis:** `horizontalScroll.ts` membaca tinggi aktual `.navbar` (`getBoundingClientRect().height`) daripada angka hardcode `64`.
7. **Layar laptop pendek (`<=768px` tinggi):** pastikan `.exp-card-body` mengizinkan `overflow-y: auto` saat konten melebihi tinggi kartu agar teks tidak terpotong.
8. **Aksesibilitas & detail UI:**
   - `<svg>` keycaps memakai `role="group"` (bukan `role="img"`).
   - Sinkronkan `aria-pressed` pada `mobileSoundToggle`.
   - Hapus titik Unicode ganda (`●`) pada `.active-flag-badge` (cukup `.active-dot` animasi).
   - Set `disabled` dan `aria-disabled` pada tombol `←` saat `activeIndex === 0` dan `→` saat di kartu terakhir.
   - Implementasi focus trap sederhana dan restore fokus saat modal CV / Command Palette ditutup.
   - Panggil `audioCtx.resume()` di `audio.ts` bila `audioCtx.state === 'suspended'`.
   - `IntersectionObserver` stats memanggil `observer.disconnect()` setelah animasi selesai.
   - `CommandPalette` merender teks memakai `textContent` (bukan `innerHTML` string mentah).

---

## 7. Strategi Verifikasi & Deployment

1. **Verifikasi Build & Tipe:**
   - `pnpm exec astro check` (jika `@astrojs/check` tidak dipasang, minimal `pnpm exec tsc --noEmit`) dan `pnpm build`.
   - Pastikan output `dist/` bersih, `reference/prototype.html` tidak ikut ter-copy ke `dist/`.
2. **Verifikasi Visual & Interaktif (via `pnpm preview`):**
   - Uji viewport: `390×844` (mobile), `768×1024` (tablet), `1366×768` (laptop pendek), `1440×900` (desktop), dan `1920×1080` (ultrawide).
   - Uji keempat preset aksen (`mint`, `amber`, `blue`, `lavender`) termasuk warna sukses `Copied!`.
   - Uji pinned scroll desktop, swipe horizontal mobile, dan `prefers-reduced-motion: reduce`.
   - Uji semua shortcut (`⌘K`, `/`, `Esc`, `R-E-N-O`), easter egg klik 8× role pill, dan persistensi `localStorage`.
   - Uji **Print / Save as PDF** dari CV Modal (tidak ada halaman kosong di awal).
3. **Deployment Self-Hosted:**
   - Deploy isi folder `dist/` sebagai static site di root `/` pada mini server pribadi (Nginx / Caddy / static server apa pun dengan fallback `404.html` standar).
   - Karena tidak memakai Node runtime di production, tidak ada proses server tambahan yang perlu berjalan.
