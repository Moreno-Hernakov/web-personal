# DESIGN.md — Moreno Hernakov Portfolio

> **Single Source of Truth (Visual & Motion)** untuk portofolio **Moreno Hernakov** (Software Engineer) yang dibangun dengan **Astro + TypeScript + Vanilla CSS + `pnpm`**. Seluruh teks UI dan konten dipusatkan di `src/data/portfolio.ts`; arsip visual awal tersimpan di `reference/prototype.html` (tidak ikut di-build).

## 1. Visual Identity & Aesthetic
- **Style:** Soft Neobrutalism (perpaduan *playful* ala **Byooooob** & presisi teknis ala **Sui Overflow**).
- **Language:** Full Bahasa Indonesia (`<html lang="id">`). Istilah teknis umum (`Full-Stack Engineer`, nama teknologi, `WIB`) tetap natural.
- **Canvas:** `#FAF8F2` (Warm Cream — menyatu di seluruh navbar, hero, dan section).
- **Surface:** `#FFFFFF` (kartu aktif), `#EFECE3` (kartu non-aktif/muted).
- **Ink / Border:** `#0E0E0E` (`2px solid` standar, `3px solid` kartu aktif).
- **Hard Shadows:**
  - Small: `3px 3px 0px #0E0E0E`
  - Medium: `4px 4px 0px #0E0E0E`
  - Large: `8px 8px 0px #0E0E0E` / `10px 10px 0px #0E0E0E` (kartu experience aktif)
- **Live Accent Switcher (`html[data-accent]`):**
  - `mint` (default): `#4ADE80` / soft `#DCFCE7`
  - `amber`: `#FACC15` / soft `#FEF9C3`
  - `blue`: `#60A5FA` / soft `#DBEAFE`
  - `lavender`: `#C084FC` / soft `#F3E8FF`
  - `--accent-text` (teks aksen kontras di atas cream): `mint #166534`, `amber #854D0E`, `blue #1D4ED8`, `lavender #7E22CE`

## 2. Typography
- **Display (judul Hero):** `Unbounded` (900) — stacked uppercase, `line-height: 0.88`, `letter-spacing: -0.04em`, warna `--ink-display` (`#171715`).
- **Body & UI:** `Space Grotesk` (400, 500, 600, 700)
- **Monospace & UI Tags:** `JetBrains Mono` (400, 500, 600, 700) — wajib `font-variant-numeric: tabular-nums` untuk jam WIB dan indeks.

## 3. Section Architecture (Fase 1)
1. **Unified Sticky Navbar (`64px`, `#FAF8F2`):**
   - Brand `MORENO.DEV { }`, nav links (`Pengalaman`, `Kontak`).
   - Live WIB Clock (`<time> HH:MM:SS WIB </time>`), 4 Accent Dots, dan Sound Toggle (`🔊`). Tombol unduh CV ditambahkan setelah PDF tersedia.
2. **Seamless Sticky Split Hero (`#hero`):**
   - **Background:** Full-width blueprint grid (`48px × 48px`, biru lembut) dengan combined horizontal + vertical mask yang memudar halus ke kiri dan bawah.
   - **Grid Split:** `grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr)` di desktop, `overflow-x: clip` agar kolom kanan tetap sticky.
   - **Left Column — 2 Beat dengan Gap Napas:**
     - **Beat 1 (Intro, `min-height: calc(100svh - var(--nav-h))`):** Judul bertumpuk `MORENO` / `HERNAKOV` (Unbounded 900, **tanpa** spinner/badge/stiker di samping `MORENO`), subtitle `Software Engineer · Backend & Web Systems`, 2 baris meta (`Peran Saat Ini`, `Domisili & Status` dari `HERO_META`), dan 1 CTA `Lihat Pengalaman ↗` ke `#experience`.
     - **Gap Napas (~45–55vh di desktop):** ruang kosong vertikal dari sisa `min-height: 100svh` Beat 1 (konten Beat 1 di-center dengan padding vertikal simetris `40px`) + ruang kosong atas Beat 2.
     - **Beat 2 (About, `#about`):** 3 paragraf narasi dari `PROFILE.bioParagraphs`; paragraf tengah memakai `color: var(--accent-text)`. Blok memakai `min-height: calc(100svh - var(--nav-h))` dan `justify-content: center` dengan padding vertikal simetris, sehingga saat hero mentok bawah (hero bottom = viewport bottom) paragraf berada tepat di tengah vertikal dengan ruang atas dan bawah sama.
   - **Mobile/Tablet (`<1024px`):** grid menumpuk 1 kolom, kolom kanan `position: relative`, `min-height: auto`, gap napas dinonaktifkan.
   - **Right Sticky Column:** Frameless 3D isometric SVG **R-E-N-O** keycaps (`overflow: visible`, `role="group"`), `{ }` clickable code popover (di-render dari `CODE_SNIPPET` di `src/data/portfolio.ts`), comic arrow cursor, Web Audio API mechanical switch click, dan confetti easter egg saat keempat tombol ditekan.
3. **Infinite Tech Stack Marquee (Pita Hitam):**
   - CSS-only marquee berlatar `var(--ink)` dengan teks `var(--bg)` (pause on hover), diduplikasi otomatis dari `TECH_STACK` di `src/data/portfolio.ts`.
   - Berfungsi sebagai garis pemisah tegas antara Hero dan Experience. Setelah pita, ada ruang kosong `#FAF8F2` (`margin-bottom: clamp(2.25rem, 5vw, 4rem)`) sebelum header `<experience> 01 / JOURNEY </experience>` — memberi mata istirahat dan transisi cepat.
   - **Tidak ada stat cards** (4 kartu metrik dihapus; `STATS`/`StatItem` sudah tidak ada di `src/data/portfolio.ts`).
4. **Experience — Cascade Stack (`#experience`):**
   - Pinned (`position: sticky; top: var(--nav-h); height: calc(100svh - var(--nav-h))`) di semua viewport dengan **native scroll-scrubbed** — tanpa wheel lock dan tanpa `preventDefault`. Scroll halaman dipetakan ke progres 0 → `total - 1`.
   - **Arah tumpukan:** kartu aktif di tengah, kartu berikutnya menunggu ke **kanan-bawah**, kartu yang sudah lewat terkelupas satu arah ke **kiri**.
   - **Reading Plateau:** `PLATEAU = 0.28`; 28% awal tiap segmen menahan kartu diam di tengah agar nyaman dibaca, 72% sisanya kartu terkelupas keluar. Easing ease-in-out hanya pada 72% tersebut. Saat lerp berhenti di luar plateau, scroll di-snap ke tengah plateau kartu terdekat agar kartu aktif selalu berhenti lurus.
   - **Sudut & shadow:** kartu aktif (`depth === 0`) lurus `0deg` + `box-shadow: 8px 8px 0 #171715`; kartu belakang (`depth >= 1`) miring tipis (`depth × TILT_DEG`) dan **tanpa** box-shadow agar tidak menjadi gumpalan hitam.
   - **Lapisan kertas:** `#FFFFFF → #F3EFE6 → #E8E1D2 → #DDD4C2 → #D2C8B3`; isi kartu belakang diredupkan kontinu (`opacity 1 - depth × 0.3`, minimum `0.18`).
   - **Parameter responsif:** Desktop `≥1024` (`OFFSET_X 36`, `OFFSET_Y 23`, `MAX_VISIBLE 4`, `TILT 1.0`, `STEP_VH 0.8`); tablet `860–1023` (`26 / 18 / 3 / 0.9 / 0.78`); mobile `<860` (`12 / 12 / 2 / 0 / 0.7`). Layar pendek (`≤780px`): `OFFSET_Y 14`, `MAX_VISIBLE 3`, `TILT 0.9`, total tilt maksimum `2.4°`. `SCALE_STEP 0.03`, `LERP 0.1` untuk semua.
   - **Layout:** `.exp-sticky` flex kolom tiga zona (header / deck / footer); footer `z-index: 20` dengan latar `var(--bg)` agar tidak pernah tertimpa tumpukan. `.deck-viewport` memberi `padding-right: clamp(72px, 8vw, 110px)` dan `padding-bottom: clamp(88px, 11vh, 116px)` agar lapis ke-4 + hard shadow + drop rotasi tidak menyentuh footer (clearance minimum terukur 64–80px di `1280×720`/`1440×900`). `.deck-stage` `max-width: 960px`, tinggi `min(410px, 100%)`; di layar pendek `min(370px, 100%)`. Mobile: stage mengisi sisa ruang (`flex: 1`) dengan padding bawah 42–48px.
   - **Tidak ada kartu di belakang yang bisa diklik:** hanya kartu `depth < 0.25` yang `pointer-events: auto`.
   - **Controls:** Progress bar (`scaleX` dari progres), step pills `01–05`, live readout, tombol panah `← / →` (`disabled` + `aria-disabled` di ujung). Pill/panah menggulir halaman ke progres kartu target, jadi mekanisme scroll tetap satu (native).
   - **Reduced motion:** lerp dimatikan — progres langsung mengikuti scroll (`currentProgress = targetProgress`).
5. **Contact Footer (`#contact`):**
   - Dark card `#0E0E0E` dengan shadow `8px 8px 0 var(--accent)`, morph copy email, tautan sosial dari `SOCIAL_LINKS` (`GitHub`, `LinkedIn`, `Email`), dan tombol kembali ke atas.

*Catatan: Section **Projects**, **FAQ**, dan **About Me terpisah** sengaja tidak dibangun di Fase 1 agar portofolio tetap fokus dan ringkas. Narasi About Me kini menjadi Beat 2 di dalam kolom kiri Hero (`#about`).*

## 4. Motion System
- **Stagger Entrance:** `460ms cubic-bezier(0.22, 1, 0.36, 1)` dengan jeda `50ms` per elemen.
- **Asymmetric Exit:** Masuk `240ms` (`ease-out`), keluar `140ms` (`ease-in`).
- **Morph Button (`Tersalin!`):** Warna sukses tombol `Tersalin!` mengikuti **`background-color: var(--accent)`** dengan teks `#0E0E0E` + animasi ikon centang SVG.
- **Tactile Press:** Tombol/kartu menggeser `translate(2px, 2px)` dan menutup hard shadow saat ditekan.
- **Cascade Stack (Experience):** Posisi kartu ditulis lewat inline `transform`/`opacity` dari satu rAF loop dengan lerp `0.1` per frame (dinormalisasi ke 60fps: `1 - (1 - 0.1)^(dt/16.67)`), berhenti saat selisih `< 0.0005`. Progres target = `(scrollY - expStartY - edgeBuffer) / stepPx` (`stepPx` = `80vh` desktop); plateau `0.28` menahan kartu di tengah sebelum terkelupas. `.exp-card` wajib `transition: none` agar gerak tidak bertabrakan dengan loop.
- **Reduced Motion:** Wajib hormati `@media (prefers-reduced-motion: reduce)` — matikan marquee, confetti, dan lerp cascade (progres langsung mengikuti scroll). Sticky cascade tetap aktif karena masih dikendalikan scroll native.

## 5. Styling & Technical Rules
- Gunakan Vanilla CSS: token global & primitives di `src/styles/tokens.css`, styling spesifik komponen di scoped `<style>` pada file `src/components/*.astro`.
- Gunakan `overflow-x: clip` (bukan `hidden`) pada `html`/`body` agar `position: sticky` tetap bekerja.
- Dilarang menambah Tailwind CSS, framework UI berat (`react`, `vue`, `svelte`), atau library animasi/scroll berat (`gsap`, `lenis`, `framer-motion`).
