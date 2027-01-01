# ARCHITECTURE.md — Moreno Hernakov Portfolio

> **Single Source of Truth (Teknis)** yang berpasangan dengan `DESIGN.md` dan arsip visual `reference/prototype.html`. Proyek ini menggunakan **Astro (`output: 'static'`) + TypeScript (`strict`) + Vanilla CSS + `pnpm`** dan di-build menjadi situs statis `dist/` untuk di-hosting mandiri (*self-hosted*) di root `/`.

---

## 1. Prinsip Arsitektur

1. **Zero-Bloat & Native-First:** Output Astro statis menghasilkan **0 KB framework JS** di browser. Dilarang menambahkan `react`, `vue`, `svelte`, Tailwind CSS, `gsap`, `lenis`, `framer-motion`, atau aset audio/ikon eksternal tanpa instruksi eksplisit. Satu-satunya aset audio adalah musik latar `public/audio/2-23-am.mp3`, yang baru diunduh saat pengunjung menyalakannya.
2. **Single Source of Truth untuk Konten:** Seluruh teks UI (`<html lang="id">`), profil, pengalaman, pendidikan, stack, tautan, dan snippet kode dipusatkan di `src/data/portfolio.ts` — tidak di-*hardcode* tersebar di markup.
3. **Graceful Degradation:** Fitur interaktif (*cascade stack scroll*, audio mekanikal, konfeti) memiliki *fallback* otomatis untuk perangkat tanpa audio context dan `prefers-reduced-motion: reduce` (lerp dimatikan, progres langsung mengikuti scroll).
4. **Sticky Preservation:** Root `html` dan `body` wajib memakai `overflow-x: clip` (bukan `hidden`) agar `position: sticky` di *hero* kanan dan *experience* berfungsi normal.

---

## 2. Peta Halaman & Scope Fase 1

Halaman terdiri dari **5 blok utama** dan toast notification global. Tombol `Unduh CV ↓` di hero mengunduh PDF (`CV_PATH`) secara langsung. Bagian **FAQ** dan **About Me terpisah** tidak dibangun.

```text
[Unified Sticky Navbar (64px)]
  ├── Brand (RENO.DEV) + Nav (Pengalaman, Proyek, Kontak)
  └── Accent Dots (4) + Theme Toggle + BGM Toggle

[Seamless Sticky Split Hero (#hero)]
  ├── Left Column — Beat 1 Intro (MORENO/HERNAKOV Unbounded + subtitle + 2 meta baris + CTA Unduh CV ↓, Pengalaman ↗, Proyek ↗)
  ├── Gap Napas (~45–55vh) → Beat 2 About (#about, 3 paragraf, paragraf tengah var(--accent-text))
  ├── Right Sticky Column (Frameless 3D Isometric R-E-N-O SVG + { } Code Popover + Arrow Cursor)
  └── <1024px: satu kolom, Beat 1 → keycap R-E-N-O → Beat 2 (.hero-left display: contents + order)

[Tech Stack Marquee (Pita Hitam)]
  ├── Infinite CSS Tech Stack Marquee (duplikasi otomatis dari TECH_STACK, bg var(--panel), teks var(--on-panel))
  └── Ruang kosong var(--bg) (margin-bottom clamp) sebelum Experience

[Cascade Stack Experience (#experience)]
  ├── Header (<experience> 01 / PERJALANAN </experience>)
  ├── Deck Viewport + Stage (5 exp-card bertumpuk absolute, cascade kanan-bawah)
  └── Footer Controls (Progress Bar + Step Pills 01–05 + Live Readout + Prev/Next)

[Projects (#projects)]
  ├── Header (<projects> 02 / KARYA </projects>) + pilihan Kartu/Daftar
  ├── Kartu: 1 jumbo → 4|6 → 6|4, lalu daftar "Proyek lainnya"
  └── <dialog> detail (satu proyek tampil)

[Contact Footer (#contact)]
  └── Refined Dark Card di luar <main>: eyebrow (status + domisili) + Kirim Email → + Unduh CV ↓ + GitHub/LinkedIn berikon monokrom + Email & Salin + Colophon & ↑ Ke Atas (<a href="#hero">)

[Global Overlays]
  ├── Toast Notification
  └── Confetti Canvas Overlay
```

---

## 3. Struktur Direktori Proyek

```text
/
├── AGENTS.md                   # Guardrails ringkas (~45–60 baris) untuk AI agent
├── docs/
│   ├── ARCHITECTURE.md         # Dokumen ini
│   ├── DESIGN.md               # Visual identity, tokens, tipografi, section spec, motion
│   ├── PROJECTS.md            # Aturan section Projects: tampilan, data, dan daftar periksa
│   ├── DEPLOY.md               # Panduan rilis, pemasangan server, dan rollback
│   └── UI-UX-AUDIT.md          # Hasil audit tampilan
├── astro.config.mjs            # output: 'static', site config, sitemap
├── package.json                # astro + sitemap + typescript, skrip dev/build/preview/check
├── tsconfig.json               # extends astro/tsconfigs/strict
├── .gitignore                  # node_modules/, dist/, .astro/, .env*
├── public/
│   ├── robots.txt              # Izin crawl + alamat sitemap
│   ├── favicon.ico             # Ikon 16/32/48 px; versi 16 dan 32 disederhanakan agar terbaca
│   ├── assets/
│   │   ├── favicon.svg         # Ikon utama (vektor, tanpa font). Jika diubah, buat ulang favicon.ico, favicon-96.png, dan apple-touch-icon.png
│   │   ├── favicon-96.png      # Cadangan PNG 96×96
│   │   ├── apple-touch-icon.png  # Ikon layar utama iOS 180×180, latar penuh
│   │   ├── CV-Moreno-Hernakov.pdf  # CV versi publik; hapus nomor HP sebelum mengganti file ini
│   │   └── og-image.png        # Pratinjau link 1200×630 (statis; buat ulang jika nama atau peran berubah). Keycap di tengah agar aman saat dipotong kotak
│   └── audio/
│       └── 2-23-am.mp3         # Musik latar opsional (preload="none")
├── reference/
│   └── prototype.html          # Arsip prototipe HTML lama (di luar src/ & public/, tidak masuk dist/)
└── src/
    ├── assets/                 # Gambar yang dioptimasi otomatis oleh astro:assets
    │   └── project-covers/     # SVG sampul proyek, dipasang inline oleh ProjectCover.astro
    ├── data/
    │   └── portfolio.ts        # Single Source of Truth seluruh teks UI & data
    ├── styles/
    │   ├── fonts.css           # @font-face tiga font (subset latin, dari paket @fontsource)
    │   └── tokens.css          # Reset, :root, [data-accent], [data-theme], utilities, theme reveal, reduced-motion
    ├── layouts/
    │   └── BaseLayout.astro    # <head> SEO/OG/Twitter/canonical/sitemap/JSON-LD/favicon/fonts, skrip tema inline, #confettiCanvas, #toast, <audio>
    ├── components/
    │   ├── Navbar.astro
    │   ├── ThemeToggle.astro
    │   ├── HeroSplit.astro
    │   ├── RenoKeyboard3D.astro
    │   ├── TechMarquee.astro
    │   ├── ExperienceTimeline.astro
    │   ├── ProjectsSection.astro   # Header, kartu, dan daftar proyek
    │   ├── ProjectCover.astro      # Sampul SVG + bentuk geometris
    │   ├── ProjectDialog.astro     # Detail semua proyek dalam satu <dialog>
    │   └── ContactFooter.astro
    ├── lib/
    │   ├── personSchema.ts     # JSON-LD ProfilePage/Person dari data portfolio.ts (saat build)
    │   ├── toast.ts            # Controller toast notification tunggal
    │   ├── theme.ts            # Mode terang/gelap: toggle, localStorage, ikut perangkat, transisi lingkaran
    │   ├── audio.ts            # Procedural mechanical click + audioCtx.resume()
    │   ├── bgm.ts              # Musik latar opsional: play/pause, fade, status tombol
    │   ├── confetti.ts         # Canvas confetti (patuh prefers-reduced-motion)
    │   ├── experienceCascade.ts # Cascade stack scroll-scrubbed + lerp rAF + reading plateau + tinggi section dinamis
    │   ├── projects.ts         # Pilihan Kartu/Daftar dan buka/tutup/pindah detail proyek
    │   ├── sectionJump.ts      # Tautan section dan kembali ke atas: lompat bila melewati Experience
    │   └── interactions.ts     # Accent switcher, drawer, popover, dan RENO
    ├── scripts/
    │   └── main.ts             # Entrypoint tipis pengorkestrasi semua modul src/lib/*
    └── pages/
        ├── 404.astro           # Halaman tidak ditemukan, dilayani nginx dengan status 404; tidak memuat main.ts
        └── index.astro         # Perakitan semua komponen dan memuat src/scripts/main.ts
```

---

## 4. Kontrak Data (`src/data/portfolio.ts`)

### Tipe Utama (Fase 1)
```ts
export type AccentPreset = 'mint' | 'amber' | 'blue' | 'lavender';

export interface HeroMetaItem {
  label: string;
  value: string;
}

// Field PROFILE yang dipakai Hero:
// - nickname / address → hanya untuk JSON-LD; samakan address dengan HERO_META dan bio
// - headlineLine1 / headlineLine2 → judul bertumpuk Beat 1 (MORENO / HERNAKOV)
// - heroSubtitle → subtitle Beat 1
// - bioParagraphs (3 string) → paragraf Beat 2; index 1 memakai var(--accent-text)
// Field UI_COPY.hero: sectionAria, ctaExperience, ctaProjects, ctaCv, keycapsAria, braceAria, closePopoverAria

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
  context: string; // produk, lokasi, atau jenis kerja di samping nama perusahaan
  summary: string;
  impacts: ExperienceImpact[]; // grid 2 kolom, maksimal 4 item
  stack: string[];
}

// Field SocialLink dipakai footer (GitHub/LinkedIn) dan JSON-LD (sameAs untuk external: true)
export interface SocialLink {
  id?: 'email' | 'github' | 'linkedin';
  label: string;
  href: string;
  external: boolean;
  primary?: boolean;
}

```

### Konstanta Data Wajib
Seluruh konstanta berikut diekspor dari `src/data/portfolio.ts`:
- `EMAIL`
- `CV_PATH`
- `SITE_META`
- `PROFILE`
- `UI_COPY`
- `BGM`
- `ACCENT_LABELS`
- `HERO_META`
- `KEY_MEANINGS`
- `TECH_STACK`
- `EXPERIENCES`
- `PROJECTS`
- `SOCIAL_LINKS`
- `CODE_SNIPPET`

### Data Proyek (`ProjectItem`)
Tipe `ProjectItem` dan array `PROJECTS` ada di `src/data/portfolio.ts`. Urutan array menentukan urutan kartu, daftar, dan tombol `←` `→` di detail. Arti tiap field dan aturan isinya ada di `PROJECTS.md`.

---

## 5. Manajemen State & Event Global

| State | Lokasi Penyimpanan | Efek Samping (Side Effect) |
| :--- | :--- | :--- |
| `accent` (`AccentPreset`) | `html[data-accent]` + `localStorage` (`portfolio_accent`, dibungkus `try/catch`) | Memperbarui `--accent`, `--accent-soft`, dan `--accent-text` di seluruh halaman termasuk paragraf tengah Beat 2 |
| `theme` (`Theme`) | `html[data-theme]` + `localStorage` (`portfolio_theme`, hanya setelah pengunjung memilih) | Mengganti token netral, lapisan kartu, dan `meta[name="theme-color"]`. Tanpa pilihan tersimpan, mengikuti `prefers-color-scheme`. Skrip inline di `<head>` (`BaseLayout.astro`) memasangnya sebelum halaman tampil agar tidak berkedip |
| Musik latar | Memori saja (`src/lib/bgm.ts`); selalu mati pada kunjungan baru | Memutar/menjeda `<audio>` dengan fade, serta mengatur ikon, `aria-label`, dan `aria-pressed` semua `[data-bgm-toggle]` |
| `hitKeys` (`Set<string>`) | Memori | Menandai keycap `[R][E][N][O]`; jika `size === 4` → konfeti + toast + reset |
| `targetProgress` / `currentProgress` (`number`) | Memori (`src/lib/experienceCascade.ts`) | Progres hasil pemetaan scroll dan posisi lerp saat ini; menentukan `transform`/`opacity` tiap kartu, progress bar, dan kartu aktif |
| `activeIndex` (`number`) | Memori (turunan dari `Math.round(eased)`) | Toggle `.is-active` kartu & step pill, live readout, serta `disabled`/`aria-disabled` tombol `←` dan `→` |

### Aturan Prioritas Keyboard (`src/lib/interactions.ts`)
0. **Detail proyek terbuka:** router berhenti lebih awal; `Escape` diurus `<dialog>`.
1. **`Escape`:** Menutup popover `{ }` dan *mobile drawer*. Panel yang tertutup diberi `inert` agar isinya tidak bisa difokuskan, dan fokus di dalamnya kembali ke tombol pemicu (`setPanelOpen()`).
2. **`←`, `→`, `Home`, `End`:** Berpindah kartu saat fokus ada di step pill Experience (`src/lib/experienceCascade.ts`).
3. **`R`, `E`, `N`, `O`:** Memicu keycap 3D dan suara hanya jika tidak sedang mengetik dan tanpa modifier (`Ctrl`/`Cmd`/`Alt`).

---

## 6. Mekanisme Teknis Utama

### 6.1 Cascade Stack Experience (`src/lib/experienceCascade.ts`)
- **Hero 2-Beat (CSS-only):** Kolom kiri Hero memakai dua beat vertikal (Beat 1 Intro + Beat 2 About `#about`) dengan gap napas via padding/min-height; tidak ada JS hero progress/readout. Kolom kanan sticky di desktop (`>=1024px`). Kedua beat memakai `min-height: calc(100svh - var(--nav-h))`, `justify-content: center`, dan padding vertikal simetris `40px`, sehingga saat hero mentok bawah (hero bottom = viewport bottom) konten Beat 2 tepat di tengah vertikal (ruang atas = ruang bawah).
- **Tinggi Navbar Dinamis:** Membaca tinggi aktual `.navbar` via `getBoundingClientRect().height` (tidak *hardcode* `64`) untuk menghitung `expStartY`.
- **Geometri:** `stepPx = max(240, round(tinggi * STEP_VH))` dengan `STEP_VH` `0.55 / 0.55 / 0.7` (desktop / tablet / mobile), `maxScroll = stepPx * (total - 1)`, `edgeBuffer = round(min(120, tinggi * 0.12))`, dan tinggi section = `(tinggi - navHeight) + maxScroll + 2 * edgeBuffer`. `tinggi` diambil dari `100svh` (tinggi `.exp-sticky` + navbar), bukan `innerHeight`, supaya bilah alamat ponsel yang naik-turun tidak menggeser kartu.
- **Pemetaan Progres:** `targetProgress = clamp((scrollY - expStartY - edgeBuffer) / stepPx, 0, total - 1)`. Tidak ada wheel lock maupun `preventDefault`; halaman keluar dari section secara normal di kedua ujung.
- **Lerp rAF:** `currentProgress += (targetProgress - currentProgress) * (1 - (1 - 0.1)^(dt/16.67))`; loop berhenti saat selisih < `0.0005`. `render(progress)` memetakan tiap kartu lewat `computeEased()` (`plateau` dan `easing` dari `getConfig()`) dan menulis `transform`/`opacity` tiap frame; properti paint (`visibility`, `background`, `box-shadow`, `pointer-events`) di-cache agar hanya ditulis saat berubah. `.exp-card` dan seluruh isinya wajib tanpa `transition`.
- **Snap Plateau:** `snapToPlateau()` hanya berjalan setelah jari lepas (`touchend`), halaman berhenti (`scrollend`, bila didukung), dan lerp diam, ditambah jeda `170ms`. Selama jari menempel, scroll tidak pernah disentuh skrip. Fungsi ini memeriksa posisi; jika berada di luar plateau, `window.scrollTo()` ke tengah plateau kartu berikutnya **searah scroll terakhir**, sehingga halaman tidak pernah ditarik balik melawan arah scroll. Tombol pill/panah langsung memakai titik tengah plateau kartu target.
- **Guard Render:** `updateControls()` keluar lebih awal bila `Math.round(eased)` sama; hanya saat indeks berubah ia menyentuh kelas `.is-active`, step pill, readout, dan status tombol panah. Kalau tombol panah yang sedang fokus dinonaktifkan di ujung, fokus pindah ke step pill aktif.
- **Semantik:** Step pill = `tablist`/`tab` dengan roving `tabindex`, kartu = `tabpanel`; hanya kartu aktif yang tidak `aria-hidden`. `#expAnnouncer` (`role="status"`) diisi sekali setelah kartu diam di plateau dan hanya saat section terlihat, bukan di setiap perubahan scroll.
- **Kontrol:** Step pill dan tombol panah memanggil `goToCard()` → `scrollToCard()`, yaitu `window.scrollTo({ top, behavior: smooth })` ke posisi progres target. Scroll handler tetap satu-satunya yang menggerakkan kartu.
- **Reduced motion:** `currentProgress = targetProgress` dan `render()` langsung dipanggil pada setiap event scroll; tidak ada loop lerp maupun snap. Susunan dan kemiringan tumpukan tetap sama.
- **Mode Daftar:** `updateListMode()` mengukur `scrollHeight` tiap `.exp-card-body` saat dimuat, setelah font siap, dan saat ukuran layar berubah. Bila ada yang tidak muat, `.is-list` dipasang di section: gaya inline kartu dilepas, atribut tab dicabut, dan loop scroll berhenti. Saat ukuran layar atau mode berubah, halaman tetap di kartu yang sedang dibaca. Ukuran teks per layar dan batas panjang isi ada di `DESIGN.md` bagian Experience.
- **Clearance Footer:** `.exp-sticky` = flex kolom (header / deck / footer). `.exp-footer` `position: relative; z-index: 20; background: var(--bg)`. `.deck-viewport` punya `padding-bottom: clamp(88px, 11vh, 116px)` (layar pendek `72–92px`, mobile `42–48px`) sehingga sudut tumpukan + shadow + drop rotasi tidak pernah menyentuh footer. Rotasi total dibatasi `2.4°`.

### 6.2 Audio
**Klik keycap (`src/lib/audio.ts`)**
- Dibangkitkan dengan `OscillatorNode` (`triangle`, `220Hz → 65Hz`, `~55ms`) + `GainNode` — 0 KB aset audio eksternal.
- Wajib memanggil `audioCtx.resume()` ketika `audioCtx.state === 'suspended'` sebelum memainkan bunyi.

**Musik latar (`src/lib/bgm.ts`)**
- Mati secara default, tanpa autoplay dan tanpa menyimpan status. File baru diunduh saat tombol ditekan (`preload="none"`).
- Fade-in ±700ms ke volume `0.2`, fade-out ±300ms sebelum pause.

### 6.3 Peran Warna (`src/styles/tokens.css`)
- `--ink` untuk teks dan border (berbalik di mode gelap); `--shadow-color` untuk hard shadow.
- `--panel` / `--on-panel` untuk footer, marquee, toast, dan popover: gelap di kedua mode.
- `--on-accent` untuk teks dan ikon di atas `--accent`: gelap di kedua mode.
- `--layer-0…4` dan `--card-shadow` dipakai `experienceCascade.ts` lewat `var()`.
- Paragraf aksen Beat 2 memakai `var(--accent-text)` agar kontras di atas kanvas untuk keempat preset di kedua mode.
- Aksen di Experience hanya muncul pada bar dan nomor kartu aktif, badge `AKTIF`, step pill aktif, progress fill, dan highlight metric; lapisan kertas tetap netral di semua preset.

### 6.4 Transisi Tema (`src/lib/theme.ts`)
- Klik tombol memanggil `document.startViewTransition()`. Posisi tombol dikirim ke CSS lewat `--reveal-x`, `--reveal-y`, dan `--reveal-r`; animasi `themeReveal` ada di `tokens.css`.
- Kelas `is-theme-switching` pada `<html>` mematikan `transition` elemen selama animasi, supaya warna di balik lingkaran langsung final.
- Browser mengabaikan klik selama View Transition berjalan (±620ms).
- Perubahan tema dari perangkat, `prefers-reduced-motion: reduce`, dan browser tanpa dukungan langsung berganti tanpa animasi.

### 6.5 Lompat Section (`src/lib/sectionJump.ts`)
- Satu listener klik di `document` menangani semua `a[href^="#"]`. Bila jalurnya melewati lebih dari setengah layar di dalam Experience, scroll halus diganti `document.startViewTransition()`; selain itu perilaku browser tidak disentuh.
- Perpindahan memakai `location.hash`, jadi tombol kembali di browser dan urutan Tab tetap seperti tautan biasa.
- Tombol kembali dan maju di browser memulihkan posisi secara langsung (Navigation API). Browser tanpa dukungan tetap menggulir halus.
- Kelas `is-jumping` pada `<html>` memilih animasi `jumpFade`, supaya tidak memakai animasi lingkaran milik transisi tema.
- `experienceCascade.ts` melewati lerp bila posisi berpindah lebih dari 1,5 layar dalam satu event scroll.

### 6.6 SEO & Data Terstruktur
- `sitemap-index.xml` hanya dibuat oleh `pnpm build`; di `pnpm dev` alamat itu memang 404. Halaman baru masuk otomatis.
- Jika `SITE_META.title` diubah, pastikan teks yang dicari smoke test di `.github/workflows/deploy.yml` masih ada di HTML. Jika tidak, rilis gagal.
- Nama situs di Google dan pratinjau link berasal dari `SITE_META.siteName`, dipakai oleh `og:site_name` dan JSON-LD `WebSite`. Schema `WebSite` hanya untuk halaman utama.
- `jobTitle` dan `worksFor` di JSON-LD diambil dari item `EXPERIENCES` dengan `current: true`. Kota tidak otomatis: ubah `PROFILE.address`, `HERO_META`, title, dan bio bersamaan.
- `BaseLayout` menerima prop `title` dan `noindex`. `noindex` (dipakai halaman 404) juga menghapus canonical dan JSON-LD.
- Description dan JSON-LD `ProfilePage` masih sama di semua halaman yang diindeks. Sebelum menambah halaman seperti itu, jadikan description prop, dan pasang `ProfilePage` hanya di halaman utama.
- `llms.txt` dan blok FAQ khusus AI sengaja tidak dipakai; Google Search mengabaikan `llms.txt`.

---

## 7. Deployment Self-Hosted
- Jalankan `pnpm build` untuk menghasilkan folder statis `dist/`.
- Isi `dist/` dilayani dari root path `/` oleh image nginx. Tidak diperlukan runtime Node.js di produksi.
- `deploy/nginx.conf` menyimpan `/_astro/` di cache selama 1 tahun karena nama filenya ber-hash; HTML selalu dicek ulang. Header keamanan dipasang di tingkat `server`.
- `site` di `astro.config.mjs` berisi domain produksi dan dipakai untuk URL canonical.
- Alur rilis, pemasangan server, dan rollback ada di `DEPLOY.md`.
