# DESIGN.md — Moreno Hernakov Portfolio

> **Single Source of Truth (Visual & Motion)** untuk portofolio **Moreno Hernakov** (Software Engineer) yang dibangun dengan **Astro + TypeScript + Vanilla CSS + `pnpm`**. Seluruh teks UI dan konten dipusatkan di `src/data/portfolio.ts`; arsip visual awal tersimpan di `reference/prototype.html` (tidak ikut di-build).

## 1. Visual Identity & Aesthetic
- **Style:** Soft Neobrutalism (perpaduan *playful* ala **Byooooob** & presisi teknis ala **Sui Overflow**).
- **Language:** Full Bahasa Indonesia (`<html lang="id">`). Istilah teknis umum (`Full-Stack Engineer`, nama teknologi) tetap natural.
- **Canvas:** `#FAF8F2` (Warm Cream — menyatu di seluruh navbar, hero, dan section).
- **Surface:** `#FFFFFF` (kartu aktif; kartu Experience ditambah gradasi diagonal tipis dari kiri-atas `135deg`, `12% → 3% → 0%` lewat `--exp-card-grad`), `#EFECE3` (kartu non-aktif/muted).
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

- **Night Mode (`html[data-theme="dark"]`):** awalnya mengikuti perangkat, lalu mengikuti pilihan pengunjung.
  - Canvas `#111318`, surface `color-mix(in srgb, var(--accent) 7%, #222631)`, ink `#F2F4F8`, border `color-mix(in srgb, var(--accent) 14%, #A4AEBF)` (`--border-color`), muted `#B8C0CF`, hard shadow `#050609`.
  - Warna `--accent` tetap sama dengan teks `#0E0E0E` di atasnya; `--accent-soft` digelapkan.
  - `--accent-text`: `mint #86EFAC`, `amber #FDE047`, `blue #93C5FD`, `lavender #D8B4FE`.
  - Lapisan kartu Experience memakai tint aksen halus (`#222631 → #181C25 → #161922 → #14171F → #12151C`), ditambah gradasi diagonal tipis dari kiri-atas (`135deg`, `14% → 4% → 0%`) lewat `--exp-card-grad` khusus di kartu Experience.
  - Footer, marquee, toast, dan popover memakai panel `#0B0D12`.

## 2. Typography
- **Display (judul Hero):** `Unbounded` (900) — stacked uppercase, `line-height: 0.88`, `letter-spacing: -0.04em`, warna `--ink-display` (`#171715`).
- **Body & UI:** `Space Grotesk` (400, 500, 600, 700)
- **Monospace & UI Tags:** `JetBrains Mono` (400, 500, 600, 700) — wajib `font-variant-numeric: tabular-nums` untuk indeks.
- **Sumber font:** disimpan di situs sendiri lewat paket `@fontsource`, bukan Google Fonts. `src/styles/fonts.css` hanya memuat subset latin; ketiga filenya di-preload di `BaseLayout`.

## 3. Section Architecture (Fase 1)
1. **Unified Sticky Navbar (`64px`, `var(--bg)`):**
   - Brand `RENO.DEV`, nav links (`Pengalaman`, `Proyek`, `Kontak`).
   - 4 Accent Dots, Theme Toggle (bulan/matahari), dan BGM Toggle (ikon speaker, musik latar opsional). Di mobile, Theme Toggle dan BGM Toggle tetap di navbar; Accent Dots di dalam drawer.
2. **Seamless Sticky Split Hero (`#hero`):**
   - **Background:** Full-width blueprint grid (`48px × 48px`, biru lembut) dengan combined horizontal + vertical mask yang memudar halus ke kiri dan bawah.
   - **Grid Split:** `grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr)` di desktop, `overflow-x: clip` agar kolom kanan tetap sticky.
   - **Left Column — 2 Beat dengan Gap Napas:**
     - **Beat 1 (Intro, `min-height: calc(100svh - var(--nav-h))`):** Judul bertumpuk `MORENO` / `HERNAKOV` (Unbounded 900, **tanpa** spinner/badge/stiker di samping `MORENO`), subtitle `Full-Stack Software Engineer · Core Banking & Fintech`, 2 baris meta (`Peran Saat Ini`, `Domisili & Status` dari `HERO_META`), dan 3 tombol: `Unduh CV ↓` (beraksen, langsung mengunduh PDF), `Pengalaman ↗` (netral, ke `#experience`), dan `Proyek ↗` (netral, ke `#projects`). Di bawah `560px`, tombol CV selebar layar dan dua tombol netral berbagi baris di bawahnya.
     - **Gap Napas (~45–55vh di desktop):** ruang kosong vertikal dari sisa `min-height: 100svh` Beat 1 (konten Beat 1 di-center dengan padding vertikal simetris `40px`) + ruang kosong atas Beat 2.
     - **Beat 2 (About, `#about`):** 3 paragraf narasi dari `PROFILE.bioParagraphs`; paragraf tengah memakai `color: var(--accent-text)`. Blok memakai `min-height: calc(100svh - var(--nav-h))` dan `justify-content: center` dengan padding vertikal simetris, sehingga saat hero mentok bawah (hero bottom = viewport bottom) paragraf berada tepat di tengah vertikal dengan ruang atas dan bawah sama.
   - **Mobile/Tablet (`<1024px`):** grid menumpuk 1 kolom dengan urutan Beat 1 → keycap R-E-N-O → Beat 2, kolom kanan `position: relative`, `min-height: auto`, gap napas dinonaktifkan. Judul `clamp(2.15rem, 11.5vw, 3.5rem)` / `clamp(1.75rem, 9.3vw, 2.85rem)` agar kedua baris selebar satu sama lain.
   - **Right Sticky Column:** Frameless 3D isometric SVG **R-E-N-O** keycaps (`overflow: visible`, `role="group"`), `{ }` clickable code popover (di-render dari `CODE_SNIPPET` di `src/data/portfolio.ts`), comic arrow cursor, Web Audio API mechanical switch click, dan confetti easter egg saat keempat tombol ditekan.
3. **Infinite Tech Stack Marquee (Pita Hitam):**
   - CSS-only marquee berlatar `var(--panel)` dengan teks `var(--on-panel)` (berhenti saat hover di desktop, atau lewat tombol jeda di ujung kanan pada layar sentuh; di desktop tombol hanya muncul saat difokuskan dengan keyboard, dan disembunyikan saat reduced motion), diduplikasi otomatis dari `TECH_STACK` di `src/data/portfolio.ts`.
   - Berfungsi sebagai garis pemisah tegas antara Hero dan Experience. Setelah pita, ada ruang kosong `var(--bg)` (`margin-bottom: clamp(2.25rem, 5vw, 4rem)`) sebelum header `<experience> 01 / PERJALANAN </experience>` — memberi mata istirahat dan transisi cepat.
   - **Tidak ada stat cards** (4 kartu metrik dihapus; `STATS`/`StatItem` sudah tidak ada di `src/data/portfolio.ts`).
4. **Experience — Cascade Stack (`#experience`):**
   - Pinned (`position: sticky; top: var(--nav-h); height: calc(100svh - var(--nav-h))`) di semua viewport dengan **native scroll-scrubbed** — tanpa wheel lock dan tanpa `preventDefault`. Scroll halaman dipetakan ke progres 0 → `total - 1`.
   - **Arah tumpukan:** kartu aktif di tengah, kartu berikutnya menunggu ke **kanan-bawah**, kartu yang sudah lewat terkelupas satu arah ke **kiri**.
   - **Reading Plateau:** 28% awal tiap segmen menahan kartu diam di tengah agar nyaman dibaca, lalu kartu terkelupas keluar dengan ease-in-out pada sisanya. Di bawah `860px` zona diamnya 14% dan easing setengahnya, supaya kartu cepat merespons geseran jari. Setelah jari lepas dan halaman berhenti di luar plateau, scroll dilanjutkan ke tengah plateau kartu berikutnya searah scroll terakhir, sehingga kartu aktif selalu berhenti lurus tanpa menarik halaman balik.
   - **Sudut & shadow:** kartu aktif (`depth === 0`) lurus `0deg` + `box-shadow: 8px 8px 0 #171715`; kartu belakang (`depth >= 1`) miring tipis (`depth × TILT_DEG`) dan **tanpa** box-shadow agar tidak menjadi gumpalan hitam.
   - **Lapisan kertas:** `#FFFFFF → #F3EFE6 → #E8E1D2 → #DDD4C2 → #D2C8B3`; kedalaman hanya dari warna kertas. Isi kartu tidak diberi `opacity` per frame, `.exp-card` tidak memakai `overflow: hidden`, dan animasi titik hanya berjalan di kartu aktif, agar GPU tidak menjatuhkan frame di desktop HiDPI.
   - **Parameter responsif:** Desktop `≥1024` (`OFFSET_X 36`, `OFFSET_Y 23`, `MAX_VISIBLE 4`, `TILT 1.0`, `STEP_VH 0.55`); tablet `860–1023` (`26 / 18 / 3 / 0.9 / 0.55`); mobile `<860` (`12 / 12 / 2 / 0 / 0.7`). Layar pendek (`≤780px`): `OFFSET_Y 14`, `MAX_VISIBLE 3`, `TILT 0.9`, total tilt maksimum `2.4°`. `SCALE_STEP 0.03`, `LERP 0.1` untuk semua.
   - **Layout:** `.exp-sticky` flex kolom tiga zona (header / deck / footer); footer `z-index: 20` dengan latar `var(--bg)` agar tidak pernah tertimpa tumpukan. `.deck-viewport` memberi `padding-right: clamp(72px, 8vw, 110px)` dan `padding-bottom: clamp(88px, 11vh, 116px)` agar lapis ke-4 + hard shadow + drop rotasi tidak menyentuh footer (clearance terukur 29px di `1280×720` dan 53px di `1440×900`). `.deck-stage` `max-width: 960px`, tinggi `min(440px, 100%)`; di layar pendek `min(400px, 100%)`. Di bawah `860px` semua kartu setinggi isi kartu terpanjang (dibatasi sisa layar) dengan padding bawah 42–48px, dan judul, kartu, serta kontrol berkumpul di tengah layar.
   - **Isi kartu:** di lebar `≥860px`, kolom kiri berisi peran, ringkasan, dan Tech Stack di bagian bawah; kolom kanan berisi poin dampak. Di bawah `860px` semuanya satu kolom dengan Tech Stack paling bawah.
   - **Ukuran teks kartu (ringkasan / dampak):** desktop `16 / 14px`, tinggi layar `≤780px` `15 / 13px`, tablet `860–1023px` `14.4 / 13px`, di bawah `860px` `13 / 12px`. Teks kartu tidak boleh di bawah `11px`.
   - **Kalau ruang kurang, sembunyikan elemen pendukung, jangan kecilkan teks:** subjudul section di lebar `≤480px`, lebar `860–1023px`, dan layar pendek; tag section di tinggi `≤700px` (desktop) atau `≤740px` (di bawah `860px`); ringkasan di ponsel dengan tinggi `≤820px`; label `Dampak Utama` dan `Tech Stack` di ponsel dengan tinggi `≤700px` atau lebar `≤374px`; badge `Peran Saat Ini` di lebar `≤374px`.
   - **Batas isi:** ringkasan ≤160 karakter, tiap dampak ≤80 karakter, maksimal 4 dampak per kartu. Isi yang lebih panjang membuat section beralih ke mode daftar di layar yang lebih pendek.
   - **Mode daftar (`.is-list`):** kalau isi salah satu kartu tidak muat (zoom besar, jendela sangat pendek), tumpukan diganti daftar kartu biasa yang digulir bersama halaman. Semua kartu tampil penuh, ringkasan dan label kembali muncul, dan kontrol section disembunyikan. Tidak boleh ada scroll di dalam kartu.
   - **Tidak ada kartu di belakang yang bisa diklik:** hanya kartu `depth < 0.25` yang `pointer-events: auto`.
   - **Controls:** Progress bar (`scaleX` dari progres), step pills `01–05`, live readout, tombol panah `← / →` (`disabled` + `aria-disabled` di ujung). Pill/panah menggulir halaman ke progres kartu target, jadi mekanisme scroll tetap satu (native).
   - **Reduced motion:** lerp dimatikan — progres langsung mengikuti scroll (`currentProgress = targetProgress`).
5. **Projects (`#projects`):** satu kartu jumbo, empat kartu bersusun `4|6` lalu `6|4`, daftar "Proyek lainnya", pilihan tampilan Kartu/Daftar, dan detail di `<dialog>`. Aturan lengkap ada di `PROJECTS.md`.
6. **Contact Footer (`#contact`):**
   - Berada di luar `<main>` sebagai landmark `contentinfo`: **Refined Dark Card** (`var(--panel)` di mode terang, `color-mix(in srgb, var(--accent) 4%, #181C25)` di mode gelap) dengan border tebal dan shadow `8px 8px 0 var(--accent)`.
   - Baris atas tenang (eyebrow): status dengan `.pulse-dot` (`Terbuka untuk peluang kerja`) di kiri dan domisili (`Surabaya, Indonesia`) di kanan.
   - Isi utama: heading, ringkasan fokus recruiter, baris aksi horizontal (`Kirim Email →` beraksen, `Unduh CV ↓` netral, serta link teks polos `GitHub ↗` & `LinkedIn ↗` berikon SVG monokrom `15px`), diikuti alamat email + tombol `Salin` yang berubah sementara jadi `Tersalin ✓` dan memicu toast.
   - Baris colophon di bawah: copyright, versi dari `package.json`, kredit BGM (aman turun baris), pemisah `|`, dan tautan `<a href="#hero">↑ Ke Atas</a>` yang juga bekerja tanpa JS.

**Halaman 404:** angka `404` memakai font display, satu kalimat penjelasan, dan tombol kembali ke beranda. Tanpa navbar; tema dan aksen tersimpan tetap dipakai.

*Catatan: Section **FAQ** dan **About Me terpisah** sengaja tidak dibangun agar portofolio tetap fokus dan ringkas. Narasi About Me kini menjadi Beat 2 di dalam kolom kiri Hero (`#about`).*

## 4. Motion System
- **Stagger Entrance:** `460ms cubic-bezier(0.22, 1, 0.36, 1)` dengan jeda `50ms` per elemen.
- **Asymmetric Exit:** Masuk `240ms` (`ease-out`), keluar `140ms` (`ease-in`).
- **Theme Reveal:** Tema baru menyebar sebagai lingkaran dari tombol ke seluruh layar (`620ms`, View Transitions API) sambil ikon berputar masuk. Browser tanpa dukungan dan `prefers-reduced-motion: reduce` langsung berganti tanpa animasi.
- **Lompat Section:** Tautan section dan tombol kembali ke atas yang jalurnya melewati Experience tidak menggulir, tetapi memudar ke tujuan (`230ms`, View Transitions API) dengan navbar tetap diam. Jalur lain tetap scroll halus. Browser tanpa dukungan dan `prefers-reduced-motion: reduce` langsung berpindah.
- **Tactile Press:** Tombol/kartu menggeser `translate(2px, 2px)` dan menutup hard shadow saat ditekan.
- **Cascade Stack (Experience):** Posisi kartu ditulis lewat inline `transform`/`opacity` dari satu rAF loop dengan lerp `0.1` per frame (dinormalisasi ke 60fps: `1 - (1 - 0.1)^(dt/16.67)`), berhenti saat selisih `< 0.0005`. Progres target = `(scrollY - expStartY - edgeBuffer) / stepPx` (`stepPx` = `55vh` desktop); plateau `0.28` menahan kartu di tengah sebelum terkelupas. `.exp-card` dan seluruh isinya wajib tanpa `transition` agar gerak tidak bertabrakan dengan loop dan kartu tidak dicat ulang saat bergerak.
- **Reduced Motion:** Wajib hormati `@media (prefers-reduced-motion: reduce)` — matikan marquee, confetti, dan lerp cascade (progres langsung mengikuti scroll). Sticky cascade tetap aktif karena masih dikendalikan scroll native.

## 5. Styling & Technical Rules
- Kontrol kecil memakai kelas `.hit-area` agar area sentuhnya minimal `44px` tanpa memperbesar tampilan; jarak antar-pusat kontrol harus minimal sebesar itu (`42px` untuk step pill di layar `<360px`). Titik aksen memakai `--hit: 24px` di desktop dengan mouse dan `44px` di drawer serta layar sentuh.
- Gunakan Vanilla CSS: token global & primitives di `src/styles/tokens.css`, styling spesifik komponen di scoped `<style>` pada file `src/components/*.astro`.
- Gunakan `overflow-x: clip` (bukan `hidden`) pada `html`/`body` agar `position: sticky` tetap bekerja.
- Dilarang menambah Tailwind CSS, framework UI berat (`react`, `vue`, `svelte`), atau library animasi/scroll berat (`gsap`, `lenis`, `framer-motion`).
