# PROJECTS.md — Section Projects (`#projects`)

Panduan untuk membangun dan mengubah section Projects. Dokumen ini melengkapi `DESIGN.md` dan `ARCHITECTURE.md`; kalau ada yang bertentangan soal section ini, ikuti dokumen ini.

---

## 1. Konsep

Tiap proyek tampil sebagai **jendela aplikasi**: bilah hitam dengan tiga titik, gambar yang menjelaskan cara kerja sistemnya, lalu teks singkat. Sebagian besar proyek tidak punya tautan publik, jadi gambar dan detailnya yang bercerita.

- Letak: setelah Experience, sebelum Contact. Tag: `<projects> 02 / KARYA </projects>`.
- Dua tampilan: **Kartu** (bawaan) dan **Daftar**. Pilihan tidak disimpan. Di bawah `860px` kartu menjadi carousel yang diusap ke samping.
- Detail dibuka di atas halaman, tanpa pindah alamat.

## 2. File

| File | Isi |
| :--- | :--- |
| `src/data/portfolio.ts` | Tipe `ProjectItem`, array `PROJECTS`, label `UI_COPY.projects` dan `UI_COPY.nav.projects` |
| `src/components/ProjectsSection.astro` | Header, pilihan tampilan, kartu, dan daftar |
| `src/components/ProjectCover.astro` | Sampul SVG dan bentuk geometris di belakangnya |
| `src/components/ProjectDialog.astro` | Detail semua proyek di dalam satu `<dialog>` |
| `src/lib/projects.ts` | Ganti tampilan; buka, tutup, dan pindah detail |
| `src/assets/project-covers/<id>.svg` | Satu sampul per proyek, nama file = `id` |

## 3. Susunan kartu

Grid 10 kolom di layar `≥1024px`, jarak `32px 30px`.

| Baris | Kiri | Kanan |
| :--- | :--- | :--- |
| 1 | `core` (`hero`, 10 kolom) | – |
| 2 | `ibank` (`narrow`, 4) | `ibb` (`wide`, 6) |
| 3 | `omnipos` (`wide`, 6) | `stb` (`narrow`, 4) |
| Proyek lainnya | `omp`, `lian` (`row`) | |

- **Hanya satu kartu jumbo.** Kartu lain selalu berpasangan `4|6`, lalu `6|4` di baris berikutnya, supaya garis potongnya zig-zag.
- **Jangan memakai `3|7`.** Kartu kecil tidak muat untuk dua tombol.
- Proyek baru masuk sebagai `row` dulu. Kalau dinaikkan jadi kartu, turunkan kartu lain supaya jumlahnya tetap genap di bawah jumbo.
- Di bawah `1024px` semua kartu satu kolom. Di bawah `860px` kartu dan baris dipadatkan: sampul `140px`, stack disembunyikan, dan baris hanya punya tombol Detail. Stack dan tautan repo tetap ada di detail.
- **Carousel (di bawah `860px`):** murni `scroll-snap` CSS, tanpa menahan gulir halaman. Lebar kartu `86%` (maksimal `420px`) supaya kartu berikutnya mengintip. Skrip hanya mengurus penanda posisi dan tombol `←` `→`.

### Anatomi

| Bagian | Aturan |
| :--- | :--- |
| Bingkai | `var(--border)`, radius `16px`, bayangan `6px 6px 0 var(--shadow-color)` |
| Bilah atas | `36px`, `var(--panel)`, titik `#FB923C` `#FACC15` `#4ADE80`, nama file mono |
| Jumbo | Gambar `1.4fr`, teks `1fr`, batas miring `64px` lewat `clip-path` |
| Kartu lebar | Gambar mengisi sisa tinggi, jadi lebih tinggi dari kartu di sebelahnya dan tidak ada ruang kosong di atas tombol |
| Kartu sempit | Tinggi gambar tetap `268px`, tanpa bentuk geometris |
| Isi | Badge dan status kode → judul → peran · perusahaan → ringkasan → stack → tombol |
| Hover | Naik `2px`, bayangan `9px`, tombol detail berubah ke `var(--accent)` |
| Ditekan | `translate(2px, 2px)`, bayangan `2px` |

Seluruh kartu bisa diklik lewat `::after` milik tombol detail. Tautan repo berada di atasnya dengan `z-index: 1`. Jangan membungkus kartu dengan `<a>`.

### Latar sampul

| Nilai | Dipakai | Latar |
| :--- | :--- | :--- |
| `hot` | Jumbo dan detail | `var(--accent)` |
| `soft` | `ibb` | `var(--accent-soft)` |
| `dark` | `omnipos` | `var(--panel)` |
| `plain` | Kartu sempit | `var(--layer-1)` |

## 4. Sampul SVG

- Gambar menunjukkan **cara kerja** sistem, bukan logo atau tangkapan layar. Tidak ada nama bank, nama produk internal, atau data nasabah.
- `viewBox` `640×270` untuk `core`, `omnipos`, `omp`, dan `stb`; `520×270` untuk lainnya.
- Gaya: sisi depan datar, sisi samping gradasi, bayangan padat `#0E0E0E`, garis `2.5px`, kemiringan maksimal `9deg`, teks JetBrains Mono.
- Warna benda di dalam SVG boleh hex. Garis panah wajib `var(--ink)` supaya terbaca di mode gelap dan di latar `dark`.
- SVG dipasang **inline**, bukan lewat `<img>`, karena memakai variabel CSS dan font situs.
- `ProjectCover` memberi awalan unik pada `id` gradasi. Jangan dihapus: gradasi di dalam elemen `display: none` tidak bisa dipakai SVG lain yang `id`-nya sama.

## 5. Detail proyek

Urutan isi. Bagian yang datanya kosong tidak ditampilkan.

1. Sampul (`hot`)
2. Judul dan kalimat pembuka (`lead`)
3. Angka (`stats`)
4. Tantangan (`challenge`)
5. Kolom samping: peran, perusahaan atau jenis, periode, stack
6. Alur bernomor (`flow`), 4 sampai 5 langkah, selebar dialog
7. Yang saya kerjakan (`highlights`)
8. Kotak samping (`aside`): `rows` biasa, `sum` untuk hitungan, `bars` untuk persentase
9. Bagian tersulit (`hardest`)

**Perilaku**
- Memakai `<dialog>` dengan `showModal()`. Esc, jebakan fokus, dan elemen di belakang diurus browser. Jangan diganti overlay buatan sendiri.
- Hanya `.pd-scroll` yang bergulir. Bilah atas dan baris tombol selalu terlihat. `min-height: 0` di `.pd-scroll` wajib ada; tanpa itu isi tidak bisa digulir.
- Halaman di belakang dikunci dengan `overflow: hidden` dan `scrollbar-gutter: stable`, supaya lebar halaman tidak berubah dan kartu Experience tidak bergeser.
- Tombol `←` `→` berputar dari proyek terakhir ke pertama, mengembalikan gulir ke atas, dan memindahkan fokus ke tombol yang sama.
- Saat ditutup, fokus kembali ke tombol yang membukanya.
- Selama dialog terbuka, tombol `R` `E` `N` `O` tidak memicu keycap (penjaga di `src/lib/interactions.ts`).
- Proyek dengan `repo` menampilkan `Lihat Repo` atau `Lihat PR`. Proyek tanpa `repo` menampilkan `Tanya Proyek Ini` (email) dan keterangan `Kode milik perusahaan`.
- Di bawah `860px` alur bernomor menjadi urutan ke bawah.

## 6. Aturan isi

- Semua teks berasal dari `src/data/portfolio.ts`. Jangan menulis teks di komponen.
- **Jangan mengarang** angka, hasil, peran, atau tanggal. Data yang belum ada dibiarkan kosong, dan bagiannya tidak tampil. Jangan menampilkan teks seperti `[Isi: ...]`.
- Proyek perusahaan ditulis secara umum: peran, stack, dan masalah yang diselesaikan. Tanpa kode, contoh hitungan, atau jumlah commit dan repo. Alur boleh ditulis sebatas praktik umum perbankan, misalnya maker-checker.
- Peran, periode, dan angka proyek kerja harus sama dengan `EXPERIENCES`.
- `stb` bercerita tentang barang mangkrak yang jadi berguna, lalu peran tiap bagian. Kondisi fisiknya boleh disebut. Jangan menulis tipe perangkat, versi, alamat, port, hostname, atau akun.
- Jangan menyebut nama produk internal, nama bank, alamat server, atau isi dokumen perusahaan.
- Jangan menulis bahwa sebuah sistem sudah dipakai di produksi kecuali pemilik memastikannya.
- Jangan memakai kata "dari nol" untuk pekerjaan yang dikerjakan bersama tim.
- `ibank` dan `ibb` masing-masing satu paket: `ibank` berisi web nasabah dan portal admin, `ibb` berisi web nasabah, sysadmin, dan web admin. Di `ibank`, pemilik memperbaiki bug dan mengerjakan login admin; jangan menulis bahwa ia membangun BI-FAST, dashboard, atau CI/CD-nya. CI/CD dan angka `15+` isu keamanan (temuan pentest dan hasil scan) ada di `ibb`.
- `omnipos` adalah kerja tim. Bagian anggota lain selalu disebut sebagai kerja anggota tim, tanpa nama atau NIM.
- `Lian-Router` milik ReXooGen. Perannya selalu `Kontributor`, dan tautannya ke daftar PR.

| Field | Batas |
| :--- | :--- |
| `badge` | ≤ 18 karakter |
| `summary` | ≤ 140 karakter |
| `lead` | ≤ 150 karakter |
| `flow.steps[].text` | ≤ 80 karakter |
| `highlights` | 2 sampai 4 poin |
| `cardStack` | ≤ 4 teknologi |

**Gaya bahasa:** buka dengan kejadian yang bisa dibayangkan, bukan daftar teknologi. Contoh: "Satu payroll bisa melewati empat orang sebelum uangnya keluar." Kalimat pendek, kata kerja aktif, orang pertama "saya".

## 7. Daftar periksa

- [ ] `pnpm check` dan `pnpm build` lulus.
- [ ] `390×664`, `768×1024`, `1366×768`, `1920×1080`: tidak ada gulir ke samping dan teks tidak terpotong.
- [ ] Desktop: baris 2 bersusun `4|6`, baris 3 `6|4`, tidak ada ruang kosong di atas tombol kartu lebar.
- [ ] Keempat aksen di mode terang dan gelap: garis panah, titik, dan batas miring jumbo terbaca.
- [ ] Carousel di ponsel: usapan berpindah satu kartu, penanda posisi benar sampai kartu terakhir, dan gulir ke bawah di atas kartu tetap menggulir halaman.
- [ ] Tampilan Daftar memuat semua proyek, dan sampul di detail tetap berwarna saat dibuka dari Daftar.
- [ ] Detail bisa digulir di `1366×650` dan `390×664`. Baris tombol tetap terlihat.
- [ ] Detail tertutup dengan Esc, tombol Tutup, dan klik di luar. Fokus kembali ke tombol pembuka.
- [ ] Mengklik badan kartu membuka detail; mengklik `Lihat Repo` membuka GitHub saja.
- [ ] Tab dari kartu ke kartu berurutan, dan fokus tidak keluar dari dialog.
- [ ] Semua tombol minimal `44px`.
- [ ] `prefers-reduced-motion: reduce`: dialog dan kartu tanpa animasi.
- [ ] Cascade Experience tetap berjalan seperti sebelumnya.
