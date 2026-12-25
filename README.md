# Moreno Hernakov — Portfolio

Portofolio satu halaman milik Moreno Hernakov, Software Engineer.

**Lihat langsung: [renooo.biz.id](https://renooo.biz.id)**

## Fitur

- Mode terang dan gelap, awalnya mengikuti pengaturan perangkat
- Empat pilihan warna aksen yang tersimpan di browser
- Keycap 3D `R` `E` `N` `O` yang bisa diklik atau ditekan lewat keyboard
- Kartu pengalaman kerja bertumpuk yang bergerak mengikuti scroll
- Bunyi klik keycap dan musik latar opsional yang mati secara default
- Animasi dikurangi otomatis untuk pengguna `prefers-reduced-motion`

## Teknologi

[Astro](https://astro.build) (statis), TypeScript, dan CSS biasa, tanpa framework UI. Rilis dikemas sebagai image nginx ARM64.

## Menjalankan di komputer sendiri

Butuh Node.js dan pnpm 10.

```bash
pnpm install
pnpm dev      # server pengembangan
pnpm check    # cek tipe TypeScript
pnpm build    # hasil di dist/
```

Semua teks dan data ada di `src/data/portfolio.ts`.

## Rilis

Tag `vX.Y.Z` pada `main` membuat GitHub Actions menerbitkan image baru. Server mengambil, menguji, lalu memasangnya sendiri, dan kembali ke versi lama kalau gagal. Detailnya di [docs/DEPLOY.md](docs/DEPLOY.md).

## Dokumentasi

- [Arsitektur](docs/ARCHITECTURE.md)
- [Desain](docs/DESIGN.md)
- [Deploy](docs/DEPLOY.md)
- [Audit UI/UX](docs/UI-UX-AUDIT.md)
