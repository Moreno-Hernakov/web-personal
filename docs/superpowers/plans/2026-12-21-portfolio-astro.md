# Portfolio Moreno Hernakov (Astro + TypeScript) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun ulang portofolio satu halaman Moreno Hernakov dari prototipe HTML tunggal menjadi proyek **Astro + TypeScript + Vanilla CSS + `pnpm`** yang rapi, full Bahasa Indonesia, bebas duplikasi data, siap dikembangkan ke proyek/bilingual di masa depan, dan siap di-deploy statis ke mini server pribadi.

**Architecture:** Menggunakan Astro dalam mode `output: 'static'` dengan **0 KB framework JS** di browser. Seluruh konten dan label UI dipusatkan di `src/data/portfolio.ts`, design tokens & shared primitives di `src/styles/tokens.css`, komponen UI di `src/components/*.astro`, serta logika interaktif di modul TypeScript terpisah `src/lib/*.ts` yang dirangkai oleh `src/scripts/main.ts`.

**Tech Stack:** Astro (latest v5), TypeScript (`strict`), Vanilla CSS, `pnpm`, Web Audio API, Canvas 2D API.

## Global Constraints

- Tanpa framework UI berat (`react`, `vue`, `svelte`, `solid`) dan tanpa library animasi/scroll berat (`gsap`, `lenis`, `framer-motion`).
- Tanpa Tailwind CSS — gunakan CSS custom properties di `src/styles/tokens.css` dan scoped `<style>` di komponen `.astro`.
- Bahasa UI Fase 1 wajib **Bahasa Indonesia** (`<html lang="id">`). Istilah teknis umum (`Full-Stack Engineer`, nama teknologi, `WIB`) tetap natural.
- `overflow-x: clip` pada `html` dan `body` (bukan `hidden`) agar `position: sticky` tetap berfungsi.
- Warna sukses tombol `Copied!` wajib mengikuti `var(--accent)` (bukan `#4ADE80 !important`).
- Self-hosted static build: `dist/` dilayani dari root `/`, tanpa adapter SSR/cloud vendor.
- Tanpa section **Projects**, **FAQ**, atau **About Me terpisah** di Fase 1.
- Jangan mengarang data pribadi, pengalaman, atau metrik baru — gunakan data awal dari `reference/prototype.html` yang dipusatkan di `src/data/portfolio.ts`.
- Menghormati `@media (prefers-reduced-motion: reduce)`.
- `reference/prototype.html` disimpan sebagai acuan visual di luar `src/` dan `public/` agar tidak ikut masuk `dist/`.

---

## File Map

| Path | Responsibility |
| :--- | :--- |
| `AGENTS.md` | Guardrails ringkas selalu aktif (~50 baris) untuk AI agent |
| `DESIGN.md` | Visual identity, tokens, tipografi, section spec, motion (rename & sync) |
| `ARCHITECTURE.md` | Arsitektur Astro + TS, kontrak data termasuk `ProjectItem` masa depan, state & keyboard router (rename & sync) |
| `reference/prototype.html` | Arsip `moreno_hernakov_software_engineer_portfolio.html` (tidak di-build) |
| `astro.config.mjs` | Konfigurasi Astro `output: 'static'` |
| `package.json` | Dependensi minimal (`astro`, `typescript`) dan skrip `dev`/`build`/`preview`/`check` |
| `tsconfig.json` | `extends astro/tsconfigs/strict` |
| `.gitignore` | Abaikan `node_modules/`, `dist/`, `.astro/`, `.env*` |
| `public/assets/favicon.svg` | Favicon vektor Soft Neobrutalism |
| `src/data/portfolio.ts` | Single Source of Truth seluruh teks UI, profil, pengalaman, stats, stack, links |
| `src/styles/tokens.css` | Reset, `:root`, `[data-accent]`, utilities, `.btn`, `.copy-btn`, `.modal-*`, `.toast`, reduced-motion, `@media print` |
| `src/lib/toast.ts` | Controller toast notification tunggal |
| `src/lib/clipboard.ts` | `copyText()` dengan fallback `<textarea>` |
| `src/lib/clock.ts` | Live clock `Asia/Jakarta` (WIB) |
| `src/lib/audio.ts` | Procedural mechanical switch click + `resume()` + `localStorage` |
| `src/lib/confetti.ts` | Canvas confetti yang menghormati `prefers-reduced-motion` |
| `src/lib/horizontalScroll.ts` | Hero sticky progress + pinned horizontal scroll desktop + mobile swipe sync + tinggi navbar dinamis + `disabled` tombol panah |
| `src/lib/interactions.ts` | Accent switcher + `localStorage`, mobile drawer, code popover, role pill (easter egg 8×), RENO tracker, modal focus trap & restore focus, Command Palette (`textContent`), keydown priority router, rolling stats observer |
| `src/scripts/main.ts` | Entrypoint tipis pengorkestrasi semua modul `src/lib/*` |
| `src/layouts/BaseLayout.astro` | `<head>` lengkap (SEO/OG/Twitter/canonical/theme-color/favicon/fonts), `#confettiCanvas`, `#toast` |
| `src/components/Navbar.astro` | Sticky navbar 64px `#FAF8F2` + mobile drawer |
| `src/components/RenoKeyboard3D.astro` | SVG 3D isometrik R-E-N-O (`role="group"`) + popover kode `{ }` |
| `src/components/HeroSplit.astro` | Blueprint grid mask, kolom kiri sticky split hero, menyematkan `RenoKeyboard3D` |
| `src/components/MarqueeStats.astro` | Tech stack marquee (duplikasi otomatis) + 4 rolling stat cards |
| `src/components/ExperienceTimeline.astro` | Pinned horizontal experience cards + kontrol footer |
| `src/components/ContactFooter.astro` | Dark CTA card + copy email + social links + footer actions |
| `src/components/CvPreviewModal.astro` | Print-ready CV preview (render dinamis dari `portfolio.ts`) |
| `src/components/CommandPalette.astro` | Modal Command Palette (`⌘K` / `/`) |
| `src/pages/index.astro` | Merakit semua komponen dan memuat `src/scripts/main.ts` |

---

### Task 1: Project Scaffolding, Arsip Prototipe, Docs Sync & `AGENTS.md`

**Files:**
- Move: `moreno_hernakov_software_engineer_portfolio.html` → `reference/prototype.html`
- Rename & Modify: `design_system_ai_agent_guide.md` → `DESIGN.md`
- Rename & Modify: `architecture_technical_spec.md` → `ARCHITECTURE.md`
- Create: `AGENTS.md`, `.gitignore`, `package.json`, `astro.config.mjs`, `tsconfig.json`, `public/assets/favicon.svg`

**Interfaces:**
- Produces: Workspace Astro + TypeScript siap build via `pnpm`, dokumen sinkron (`AGENTS.md`, `DESIGN.md`, `ARCHITECTURE.md`), dan `reference/prototype.html` sebagai acuan visual.

- [ ] **Step 1: Arsipkan prototipe & rename dokumen lama**

Jalankan perintah PowerShell untuk membuat folder `reference/`, `public/assets/`, `src/assets/`, memindahkan prototipe, dan me-rename kedua dokumen `.md`.

- [ ] **Step 2: Buat `.gitignore`, `package.json`, `astro.config.mjs`, `tsconfig.json`, dan `public/assets/favicon.svg`**

Konfigurasi `package.json`:
```json
{
  "name": "moreno-portfolio",
  "type": "module",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "tsc --noEmit"
  },
  "dependencies": {
    "astro": "^5.0.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0"
  }
}
```
Konfigurasi `astro.config.mjs`:
```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://moreno.local',
});
```
Konfigurasi `tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "reference"]
}
```
*(Catatan: nilai `site` adalah default lokal yang mudah diganti ke domain asli saat deploy di mini server.)*

- [ ] **Step 3: Sinkronkan `DESIGN.md` dan `ARCHITECTURE.md` + buat `AGENTS.md`**

- `DESIGN.md`: perbarui referensi ke Astro + `src/data/portfolio.ts`, bahasa Indonesia (`lang="id"`), warna sukses tombol `Copied!` mengikuti `var(--accent)`, tombol `Scroll Experience ↓`, tandai angka stats sebagai contoh awal, dan catat penghapusan titik ganda pada badge aktif.
- `ARCHITECTURE.md`: perbarui struktur direktori ke Astro + TS, samakan daftar konstanta data (`EMAIL`, `PROFILE`, `UI_COPY`, `QUICK_SPECS`, `ROLES`, `KEY_MEANINGS`, `TECH_STACK`, `STATS`, `EXPERIENCES`, `EDUCATION`, `SOCIAL_LINKS`, `CODE_SNIPPET`), dokumentasikan ekstensi masa depan `ProjectItem`, `roleClicks` easter egg 8×, `localStorage` (`accent`/`soundOn`), mobile swipe sync, tinggi navbar dinamis, focus trap, dan `@media print` bersih.
- `AGENTS.md`: ~50 baris berisi ringkasan proyek, stack final, pointer ke `DESIGN.md` & `ARCHITECTURE.md`, guardrails tegas (*do/don't*), perintah `pnpm`, dan checklist verifikasi.

- [ ] **Step 4: Install dependensi dengan `pnpm install`**

Run: `pnpm install`
Expected: `node_modules/` terbentuk tanpa error dan `pnpm exec astro --version` menampilkan versi Astro.

---

### Task 2: Data Layer (`src/data/portfolio.ts`) & Design Tokens (`src/styles/tokens.css`)

**Files:**
- Create: `src/data/portfolio.ts`
- Create: `src/styles/tokens.css`

**Interfaces:**
- Produces:
  - Types: `AccentPreset`, `QuickSpecItem`, `StatItem`, `ExperienceImpact`, `ExperienceItem`, `SocialLink`, `CommandItemConfig`, `CodeSnippetConfig`
  - Constants: `EMAIL`, `SITE_META`, `PROFILE`, `UI_COPY`, `ACCENT_LABELS`, `QUICK_SPECS`, `ROLES`, `KEY_MEANINGS`, `TECH_STACK`, `STATS`, `EXPERIENCES`, `EDUCATION`, `SOCIAL_LINKS`, `CODE_SNIPPET`, `COMMAND_CONFIG`
  - Global CSS classes & tokens di `src/styles/tokens.css`: `:root`, `html[data-accent="*"]`, `.container`, `.mono`, `.tabular`, `.stagger`, `.section-tag`, `.btn`, `.btn-primary`, `.btn-sm`, `.copy-btn`, `.pulse-dot`, `.modal-backdrop`, `.modal-card`, `.modal-head`, `.modal-body`, `.toast`, `#confettiCanvas`, `@media (prefers-reduced-motion: reduce)`, `@media print`.

- [ ] **Step 1: Buat `src/data/portfolio.ts`**

Pindahkan seluruh konten dari `reference/prototype.html` ke `src/data/portfolio.ts` dengan seluruh label UI diterjemahkan natural ke **Bahasa Indonesia**, beri komentar penanda pada data yang perlu diganti dengan data asli pemilik sebelum rilis publik (email, tautan GitHub/LinkedIn, pengalaman, pendidikan, stats).

- [ ] **Step 2: Buat `src/styles/tokens.css`**

Pindahkan token warna, reset (`overflow-x: clip` pada `html` & `body`), utility, animasi stagger, gaya tombol tactile, gaya morph `.copy-btn` (ubah `.copy-btn.is-copied` agar memakai `background-color: var(--accent)` tanpa `!important` `#4ADE80`), gaya modal/toast/confetti, aturan `prefers-reduced-motion: reduce`, dan perbaikan `@media print` (`display: none` pada `.navbar`, `main`, `#confettiCanvas`, `#toast`, `#cmdModal`, `.mobile-drawer` sehingga `#cvModal` tampil bersih tanpa halaman kosong di awal).

- [ ] **Step 3: Verifikasi TypeScript**

Run: `pnpm exec tsc --noEmit`
Expected: Exit code `0` tanpa error tipe.

---

### Task 3: Modul Logika Interaktif (`src/lib/*` & `src/scripts/main.ts`)

**Files:**
- Create: `src/lib/toast.ts`
- Create: `src/lib/clipboard.ts`
- Create: `src/lib/clock.ts`
- Create: `src/lib/audio.ts`
- Create: `src/lib/confetti.ts`
- Create: `src/lib/horizontalScroll.ts`
- Create: `src/lib/interactions.ts`
- Create: `src/scripts/main.ts`

**Interfaces:**
- Consumes: `ACCENT_LABELS`, `COMMAND_CONFIG`, `EMAIL`, `EXPERIENCES`, `KEY_MEANINGS`, `ROLES`, `UI_COPY` dari `src/data/portfolio.ts`.
- Produces:
  - `initToast()`, `showToast(msg: string)`
  - `copyText(text: string): Promise<void>`
  - `initClock()`
  - `initAudio(): { playSwitchClick: () => void; toggleSound: () => void; isSoundOn: () => boolean }`
  - `initConfetti(): { launchConfetti: () => void }`
  - `initHorizontalScroll(totalExp: number, companyNames: string[])`
  - `initInteractions(deps)`
  - `src/scripts/main.ts` yang otomatis dijalankan saat DOM siap.

- [ ] **Step 1: Implementasi utilitas kecil (`toast.ts`, `clipboard.ts`, `clock.ts`, `audio.ts`, `confetti.ts`)**

Detail wajib:
- `audio.ts`: memanggil `audioCtx.resume()` jika `audioCtx.state === 'suspended'`, menyimpan `soundOn` di `localStorage` (`portfolio_sound`) dengan `try/catch`, memperbarui ikon **dan** `aria-pressed` pada `#soundToggle` dan `#mobileSoundToggle`.
- `confetti.ts`: berhenti total bila `prefers-reduced-motion: reduce`.
- `clipboard.ts`: `navigator.clipboard.writeText()` dengan fallback `<textarea>` untuk konteks non-HTTPS.

- [ ] **Step 2: Implementasi `src/lib/horizontalScroll.ts`**

Detail wajib:
- Membaca tinggi aktual `.navbar` (`getBoundingClientRect().height`) daripada hardcode `64`.
- Menghitung `expStartY = expSection.getBoundingClientRect().top + window.scrollY - navHeight`.
- Desktop (`>=768px` dan tidak reduced motion): pinned vertical-to-horizontal scroll + `ResizeObserver` + `document.fonts.ready`.
- Mobile (`<768px` atau reduced motion): listener `scroll` pasif pada `#expViewport` (`requestAnimationFrame`) untuk menghitung kartu terdekat ke tengah viewport dan memperbarui `.is-active`, step pills, progress bar, live readout, serta status `disabled` + `aria-disabled` tombol `←` dan `→`.

- [ ] **Step 3: Implementasi `src/lib/interactions.ts` dan `src/scripts/main.ts`**

Detail wajib:
- Accent switcher dengan persistensi `localStorage` (`portfolio_accent`, fallback `'mint'`).
- Role pill cycler + easter egg klik ke-8 memicu konfeti + toast.
- Interactive 3D `R-E-N-O` keycaps & `{ }` code popover (update `aria-expanded` pada `{ }`).
- Focus trap sederhana + simpan/restore elemen fokus saat membuka/menutup CV Modal dan Command Palette.
- Command Palette merender setiap item memakai `document.createElement` + `textContent` (tanpa `innerHTML` string mentah).
- Keyboard router tunggal: `Cmd/Ctrl + K` → `/` (abaikan `input`/`textarea`/`select`/`[contenteditable]` & modal terbuka) → `Escape` → `R/E/N/O`.
- `IntersectionObserver` stats memanggil `observer.disconnect()` setelah animasi selesai.

- [ ] **Step 4: Verifikasi TypeScript**

Run: `pnpm exec tsc --noEmit`
Expected: Exit code `0` tanpa error.

---

### Task 4: Base Layout, Komponen `.astro` & Halaman Utama

**Files:**
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/Navbar.astro`
- Create: `src/components/RenoKeyboard3D.astro`
- Create: `src/components/HeroSplit.astro`
- Create: `src/components/MarqueeStats.astro`
- Create: `src/components/ExperienceTimeline.astro`
- Create: `src/components/ContactFooter.astro`
- Create: `src/components/CvPreviewModal.astro`
- Create: `src/components/CommandPalette.astro`
- Create: `src/pages/index.astro`

**Interfaces:**
- Consumes: Semua konstanta dari `src/data/portfolio.ts`, `src/styles/tokens.css`, dan `src/scripts/main.ts`.
- Produces: Halaman statis lengkap siap build di `src/pages/index.astro`.

- [ ] **Step 1: Buat `BaseLayout.astro`**

Isi `<html lang="id" data-accent="mint">`, `<head>` lengkap (`charset`, `viewport`, `title`, `description`, `theme-color`, `canonical`, `favicon.svg`, `og:title`, `og:description`, `og:type`, `twitter:card`, Google Fonts `Space Grotesk` & `JetBrains Mono`), import `../styles/tokens.css`, `<canvas id="confettiCanvas">`, `<slot />`, `<div id="toast">`.

- [ ] **Step 2: Buat komponen Navbar, HeroSplit, RenoKeyboard3D, MarqueeStats**

- Pertahankan seluruh visual & geometri SVG isometrik 3D dari `reference/prototype.html`.
- Pada `RenoKeyboard3D.astro`: ganti `role="img"` pada `<svg>` menjadi `role="group"`, tambah `aria-expanded="false"` pada tombol `{ }`, dan render isi popover dari `CODE_SNIPPET`.
- Pada `Navbar.astro`: tambah `aria-pressed="true"` di `#mobileSoundToggle`.
- Pada `MarqueeStats.astro`: duplikasi `.marquee-group` otomatis dari `TECH_STACK` (1 array sumber).

- [ ] **Step 3: Buat komponen ExperienceTimeline, ContactFooter, CvPreviewModal, CommandPalette**

- `ExperienceTimeline.astro`: hapus titik Unicode ganda (`●`) pada `.active-flag-badge` (cukup `<span class="active-dot"></span>`), pastikan `.exp-card-body` mengizinkan `overflow-y: auto` pada layar pendek (`@media (max-height: 768px)`), dan beri `disabled` awal pada `#expPrevBtn`.
- `CvPreviewModal.astro`: render `PROFILE`, `EXPERIENCES`, `EDUCATION`, `TECH_STACK`, dan `EMAIL` langsung dari `src/data/portfolio.ts`.
- `ContactFooter.astro`: render tautan dari `SOCIAL_LINKS` dan email dari `EMAIL`.

- [ ] **Step 4: Buat `src/pages/index.astro`**

Rakit semua komponen dan muat `<script src="../scripts/main.ts"></script>`.

---

### Task 5: Build, Verifikasi Menyeluruh & Audit Akhir

**Files:**
- Verify: `dist/` (hasil build)

- [ ] **Step 1: Jalankan pengecekan TypeScript & build produksi**

Run: `pnpm exec tsc --noEmit; pnpm build`
Expected: Keduanya exit code `0`, folder `dist/` terbentuk berisi `index.html`, `_astro/`, dan `assets/favicon.svg`, serta **tidak** berisi `reference/prototype.html`.

- [ ] **Step 2: Verifikasi isi `dist/index.html` & smoke test server preview**

Jalankan `pnpm preview`, pastikan HTTP `200`, tidak ada reference path broken ke `/assets/favicon.svg`, tidak ada teks placeholder `#4ADE80 !important`, dan `lang="id"` terpasang.

- [ ] **Step 3: Verifikasi visual & interaktif checklist**

Cek (via browser / audit DOM):
- Viewport `390×844` (mobile swipe sync di `#expViewport`), `768×1024`, `1366×768` (isi kartu experience tidak terpotong), `1440×900`, `1920×1080`.
- Keempat accent preset (`mint`, `amber`, `blue`, `lavender`) termasuk warna sukses tombol `Copied!`.
- Shortcut `⌘K`, `/`, `Esc`, `R-E-N-O`, easter egg klik 8× role pill, persistensi `localStorage`.
- `@media print` CV Modal bebas halaman kosong.
- `prefers-reduced-motion: reduce`.

- [ ] **Step 4: Laporkan hasil verifikasi & panduan deploy singkat ke mini server**

Sertakan daftar file data di `src/data/portfolio.ts` yang nanti tinggal diganti user dengan data pribadi asli (email, link GitHub/LinkedIn, pengalaman, stats, domain `site` di `astro.config.mjs`).
