# AGENTS.md — Moreno Hernakov Portfolio

Portofolio satu halaman pribadi untuk Moreno Hernakov (Software Engineer), dibangun ulang dari prototipe HTML menjadi proyek statis yang ringan, rapi, dan siap di-host mandiri.
**Stack terkunci:** Astro (`output: 'static'`) + TypeScript (`strict`) + Vanilla CSS + `pnpm`, output `dist/` dilayani dari root `/`, UI penuh **Bahasa Indonesia** (`<html lang="id">`).

## Source of Truth
- Visual, token warna, tipografi, section, & motion: baca [DESIGN.md](./docs/DESIGN.md).
- Arsitektur Astro + TS, kontrak data, state, keyboard router, & ekstensi masa depan: baca [ARCHITECTURE.md](./docs/ARCHITECTURE.md).
- Arsip visual awal (jangan ikut di-build): `reference/prototype.html`.
- Seluruh konten & label UI wajib berasal dari `src/data/portfolio.ts`.

## Hard Constraints
- **Jangan** menambahkan framework UI (`react`, `vue`, `svelte`, `solid`).
- **Jangan** menambahkan Tailwind CSS.
- **Jangan** menambahkan library animasi/scroll berat (`gsap`, `lenis`, `framer-motion`).
- **Jangan** menambahkan section **FAQ** atau **About Me terpisah** (narasi About berada di Beat 2 kolom kiri Hero).
- Sebelum mengubah section **Projects** (`#projects`), baca [PROJECTS.md](./docs/PROJECTS.md).
- Gunakan `overflow-x: clip` (bukan `hidden`) pada `html` dan `body` agar `position: sticky` tetap bekerja.
- Warna wajib lewat token di `src/styles/tokens.css` agar mode terang dan gelap sinkron. Teks di atas `var(--accent)` selalu `var(--on-accent)`.
- **Jangan** mengarang data pribadi, pengalaman kerja, tautan, atau metrik baru — isi `src/data/portfolio.ts` bersumber dari CV pemilik. Data di `reference/prototype.html` hanya contoh, jangan dipakai.
- Hormati `@media (prefers-reduced-motion: reduce)` di CSS maupun JS (marquee, konfeti, lerp cascade Experience).

## Commands
```bash
pnpm dev      # server pengembangan lokal
pnpm build    # build statis ke dist/
pnpm preview  # preview hasil dist/
pnpm check    # pengecekan tipe TypeScript (tsc --noEmit)
```

## Verification Checklist
- [ ] `pnpm check` dan `pnpm build` lulus tanpa error; `reference/prototype.html` tidak masuk `dist/`.
- [ ] Viewport dicek: `390×664` (ponsel dengan bilah browser), `390×844`, `768×1024`, `1366×650` (laptop dengan bilah browser), `1366×768`, `1440×900`, `1920×1080`.
- [ ] Isi semua kartu Experience muat tanpa scroll di dalam kartu, dan teksnya tidak di bawah `11px`; pada zoom 200% (mis. `720×450`) section beralih ke mode daftar.
- [ ] Saat scroll hero mentok bawah di desktop, paragraf Beat 2 center vertikal (ruang atas = ruang bawah) dan kolom kanan tetap sticky.
- [ ] Keempat accent preset (`mint`, `amber`, `blue`, `lavender`) termasuk `--accent-text` di Beat 2 sinkron dan terbaca di mode terang maupun gelap.
- [ ] Kontrol sentuh punya area minimal `44px` (`.hit-area`), dan isi drawer/popover yang tertutup tidak bisa difokuskan lewat Tab.
- [ ] Shortcut aktif sesuai fungsi: `Esc` menutup popover/drawer dan `R-E-N-O` mengaktifkan keycap; tidak ada shortcut Command Palette/CV.
- [ ] `localStorage` (`portfolio_accent`, `portfolio_theme`) dan `audioCtx.resume()` berfungsi aman; musik latar mati pada kunjungan baru.
- [ ] `prefers-reduced-motion: reduce` menonaktifkan marquee, konfeti, lerp cascade Experience, transisi tema, dan transisi lompat section dengan rapi.
- [ ] Section Projects: daftar periksa di [PROJECTS.md](./docs/PROJECTS.md) terpenuhi.
- [ ] Cascade Experience: kartu aktif lurus `0deg` + hard shadow `8px 8px 0`, kartu belakang miring tipis tanpa shadow, lapis ke-4 tidak terpotong, dan tidak ada wheel lock/`preventDefault`.

- Panduan deploy: baca [DEPLOY.md](./docs/DEPLOY.md).

## Deployment Contract
- Situs statis: build menghasilkan `dist/`; runtime produksi cukup web server ringan, tanpa Node.js.
- Image ARM64 rilis dibangun GitHub Actions, bukan di server. Image hanya berisi aset statis dan konfigurasi web server.
- Repo ini publik. Jangan memasukkan alamat IP, hostname, akun, kredensial, token, atau detail infrastruktur.
- Deploy otomatis hanya lewat tag versi `vX.Y.Z` pada commit di `main`, dan tag itu hanya dibuat serta di-push atas perintah pemilik. Build atau verifikasi tidak boleh men-deploy.
- Perubahan deploy diverifikasi lokal dengan `pnpm check` dan `pnpm build`.
