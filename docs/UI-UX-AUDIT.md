# Audit Design & UI/UX

Tanggal audit: 2026-12-22  
Produk: portfolio satu halaman Moreno Hernakov  
Stack: Astro static + TypeScript strict + Vanilla CSS

## Status per 2026-12-26

Temuan di bawah adalah catatan saat audit; nomor baris dan ukurannya mengikuti kode waktu itu.

| Temuan | Status |
| :--- | :--- |
| P1 — Drawer mobile tertutup masih bisa difokuskan | **Selesai:** `inert` saat tertutup, fokus kembali ke tombol menu; popover `{ }` ikut diperbaiki |
| P1 — Teks kartu Experience terlalu kecil | **Selesai:** teks dampak minimal `12px`, teks terkecil di kartu `11px` |
| P1 — Hit area kontrol terlalu kecil | **Selesai:** 44px untuk sentuhan; titik aksen 24px untuk mouse |
| P2 — Marquee tanpa kontrol pause | **Selesai:** tombol jeda di ujung pita untuk layar sentuh; di desktop pita berhenti saat hover dan tombol muncul saat difokuskan dengan keyboard |
| P2 — Pola keyboard tab Experience | **Selesai:** satu tab dalam urutan fokus, `←`/`→`/`Home`/`End`, dan `tabpanel` terhubung |
| P2 — Live update kartu aktif | **Selesai:** diumumkan sekali setelah kartu diam; belum diuji dengan pembaca layar sungguhan |
| P2 — Label status footer keluar dari kartu | **Selesai:** muat di `320–1920px` |
| Tambahan — Kartu Experience tergulir di dalam saat zoom 200% | **Selesai:** kartu menjadi daftar biasa bila isinya tidak muat; hero, menu, dan footer aman di zoom 200% |
| P3 — Nama brand berbeda dari nama hero | **Ditutup:** `RENO.DEV` memang disengaja |

## Ringkasan

Bahasa visual portofolio terasa khas dan cukup konsisten: warm cream, aksen warna yang dapat dipilih, border gelap tegas, hard shadow, dan tipografi display. Hirarki halaman mudah dipindai dari hero menuju pengalaman dan kontak.

Risiko terbesar ada pada aksesibilitas keyboard dan keterbacaan di mobile: drawer yang tertutup masih dapat difokuskan, teks kartu pengalaman mengecil drastis pada viewport pendek, dan sebagian kontrol punya hit area terlalu kecil. Ada pula interaksi marquee yang hanya bisa dijeda dengan hover, serta struktur keyboard tab Experience yang belum lengkap.

## Temuan berdasarkan prioritas

### P1 — Drawer mobile tertutup masih berada di urutan fokus

**Bukti:** `src/components/Navbar.astro:240-281` menyembunyikan drawer dengan `opacity: 0` dan `pointer-events: none`, tetapi tautan serta tombol di dalamnya tidak dikeluarkan dari urutan fokus. Uji browser pada drawer tertutup menunjukkan elemen drawer tetap berpotensi menerima fokus keyboard.

**Dampak:** pengguna keyboard dapat berpindah ke navigasi yang tidak terlihat; fokus dan posisi yang terlihat menjadi tidak sinkron.

**Saran:** gunakan `inert` atau `hidden` saat drawer tertutup dan pulihkan saat terbuka; pertahankan semantik tombol pemicu (`aria-expanded`, `aria-controls`). Pastikan `Escape` menutup drawer dan uji urutan Tab setelah buka/tutup.

### P1 — Teks kartu Experience terlalu kecil pada viewport pendek

**Bukti:** pada `@media (max-width: 859px) and (max-height: 700px)`, `src/components/ExperienceTimeline.astro:776-824` menurunkan ringkasan ke `0.66rem` (10.56px), teks pencapaian ke `0.56rem` (8.96px), metric ke `0.56rem`, dan tag ke `0.54rem`. Screenshot browser 375×667 memperlihatkan konten kartu padat.

**Dampak:** keterbacaan turun pada tampilan yang lazim di ponsel. Pedoman tipografi skill menyarankan teks isi minimal 12px; itu pedoman pemeriksaan, bukan klaim kepatuhan WCAG.

**Saran:** jangan kompres seluruh isi kartu di bawah ukuran yang nyaman. Pertahankan ukuran baca dan beri ruang lebih: kurangi elemen dekoratif, atur ulang tata letak kartu, atau izinkan konten kartu memiliki ruang vertikal yang memadai.

### P1 — Hit area beberapa kontrol terlalu kecil

**Bukti:** `.accent-dot` berukuran `14×14px` di `src/components/Navbar.astro:206-214`. Tombol Experience memakai ukuran kecil; screenshot pada mobile menunjukkan step pill dan panah ringkas. Di viewport desktop yang diperiksa, tautan navigasi juga hanya memiliki padding vertikal `0.2rem`.

**Dampak:** target sulit diketuk dan berdekatan dapat meningkatkan salah sentuh.

**Saran:** perluas area interaktif (tidak harus memperbesar elemen visual) menuju 44×44px untuk target mobile yang nyaman; minimal pertimbangkan pedoman web 24×24 CSS px dan jarak sekitar 8px antar-target. Uji semua kontrol aksen, pill, panah, dan link pada sentuhan.

### P2 — Marquee otomatis tidak punya mekanisme pause yang memadai

**Bukti:** `src/components/TechMarquee.astro:39-45` menjalankan animasi 32 detik berulang dan menjeda hanya lewat `.marquee-band:hover`. Reduced motion memang sudah menghentikan animasi.

**Dampak:** pengguna layar sentuh tidak memiliki hover untuk menjeda; pengguna keyboard tidak memiliki kontrol pause.

**Saran:** jadikan pita statis atau tambahkan kontrol pause yang dapat diakses dengan keyboard dan sentuhan. Jangan mengandalkan hover sebagai satu-satunya mekanisme.

### P2 — Semantik tab Experience belum disertai keyboard tab pattern

**Bukti:** `src/components/ExperienceTimeline.astro:95-105` memakai `role="tablist"`/`role="tab"`; handler di `src/lib/experienceCascade.ts:95-150` memperbarui `aria-selected`, tetapi tidak menunjukkan navigasi dengan tombol panah atau roving `tabindex`.

**Dampak:** kontrol dapat diumumkan sebagai tab kepada pembaca layar, sementara pola keyboard tab tidak lengkap.

**Saran:** terapkan perilaku tab penuh (satu tab dalam urutan fokus, navigasi panah, aktivasi sesuai desain) atau gunakan tombol biasa bila kontrol ini berfungsi sebagai tombol lompat.

### P2 — Status aktif Experience belum disampaikan sebagai live update

**Bukti:** readout `#expLiveReadout` diperbarui di `src/lib/experienceCascade.ts`, tetapi markup yang diperiksa tidak memiliki `aria-live` atau mekanisme pengumuman lain.

**Dampak:** perubahan kartu dapat terlihat secara visual namun tidak diumumkan dengan andal kepada pengguna pembaca layar. Perlu uji langsung sebelum memastikan dampak assistive technology.

**Saran:** putuskan apakah pergantian karena scroll perlu diumumkan. Jika ya, pilih status yang tepat dan hindari mengumumkan setiap frame/progres; uji dengan pembaca layar dan navigasi keyboard.

### P2 — Label status footer dapat melampaui lebar kartu di mobile

**Bukti:** `.section-tag` memakai `white-space: nowrap` di `src/styles/tokens.css:160-180`. Screenshot halaman pada lebar 390px menunjukkan pill status kontak memanjang melewati tepi kartu footer.

**Dampak:** elemen dekoratif/status menembus batas kontainer walau scrollbar horizontal mungkin tidak tampak karena `overflow-x: clip`.

**Saran:** izinkan label status footer membungkus atau beri aturan ukuran/padding khusus pada layar sempit. Validasi ulang di 390px dan 375px.

### P3 — Nama brand navbar berbeda dari nama pada hero

**Bukti:** `PROFILE.brand` bernilai `RENO.DEV`, sedangkan nama hero adalah `Moreno Hernakov` (`src/data/portfolio.ts:48-55`).

**Dampak:** dapat disengaja sebagai nama brand, tetapi bisa menimbulkan kebingungan tentang nama situs/pemilik.

**Saran:** konfirmasi bahwa `RENO.DEV` memang identitas brand yang dikehendaki; bila bukan, selaraskan label navbar.

## Catatan yang sudah ditangani

- **Command Palette dan shortcut-nya:** sudah dihapus. `⌘K`/`Ctrl+K` serta `/` tidak lagi membuka UI.
- **Preview CV/modal print:** sudah dihapus. CTA CV disembunyikan sementara sampai PDF tersedia; rencana saat PDF ada adalah unduhan langsung tanpa modal.
- **Focus ring dasar:** stylesheet memiliki `:focus-visible` global (`src/styles/tokens.css`), jadi temuan audit sebelumnya tentang hilangnya indikator fokus khusus input Command Palette sudah tidak relevan setelah palette dihapus.
- **Kontras teks:** warna paragraf utama yang diperiksa pada cream memiliki kontras memadai. Token teks aksen gelap dipakai terpisah dari warna aksen mint/amber/blue/lavender; jangan gunakan warna aksen terang itu sendiri untuk teks biasa di atas cream tanpa pengukuran kontras per pasangan.

## Hal yang sudah berjalan baik

- Token visual dan gaya neobrutalist konsisten di hero, Experience, dan footer.
- Arah konten mudah dipindai dan CTA utama menuju pengalaman terlihat jelas.
- Reduced-motion menonaktifkan marquee dan mengubah perilaku animasi cascade; keycap RENO dan drawer masih merespons keyboard.
- Tombol email, navigasi utama, dan kartu Experience punya identitas visual yang jelas.

## Cakupan dan batas audit

- Pemeriksaan viewport dilakukan di `390×844`, `768×1024`, `1366×768`, `1440×900`, dan `1920×1080`. Screenshot tambahan dilakukan di `375×667` untuk kondisi layar pendek.
- Browser untuk audit visual adalah WebKit. Permintaan Google Fonts gagal karena keterbatasan TLS di lingkungan audit, sehingga screenshot tidak membuktikan font eksternal termuat.
- Pemeriksaan keyboard interaktif mencakup penghapusan shortcut palette, buka/tutup drawer lewat keyboard, dan aktivasi keycap `R`.
- Audit ini belum mencakup uji pembaca layar, zoom 200%, mode kontras tinggi, atau pengujian manual seluruh kontrol dengan pembesaran target.
- Panduan rujukan skill UI/UX untuk fokus, ukuran target, dan jarak sentuh digunakan sebagai rekomendasi; temuan yang tidak diuji langsung diberi batasan di atas.

## Yang tersisa

- Uji dengan pembaca layar sungguhan (NVDA, VoiceOver, atau TalkBack), terutama pengumuman kartu Experience.
- Uji mode kontras tinggi.
