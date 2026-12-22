# Rimba Enggang — Jejak Sanggau

Aplikasi **Next.js (App Router + TypeScript + Vanilla CSS)** yang memadukan hero interaktif **Rimba Enggang** berbasis Three.js & GLSL shader dengan pengalaman penjelajahan cerita rakyat Kabupaten Sanggau.

## Fitur Utama

- **Hero Interaktif Three.js (`RimbaEnggangHero`)**
  - Lapisan parallax hutan Kalimantan prosedural (gunung, kabut, pepohonan jauh/tengah/dekat, semak pakis, dan kunang-kunang/serbuk cahaya).
  - Tiga burung enggang dengan sayap berartikulasi (`bahu` & `siku`) yang mengepakkan sayap lebih cepat saat pengguna menggulir halaman.
  - Shader awan volumetrik GLSL di bagian bawah yang naik seiring progres scroll.
  - **Waktu & Cuaca Real-Time**: otomatis membaca jam lokal pengguna (`is_day`) dan cuaca langsung dari lokasi pengguna (Browser Geolocation → fallback IP → default Sanggau) melalui Open-Meteo, lengkap dengan tombol override manual pagi/malam & hujan serta tombol sinkronisasi ulang.
- **Tipografi**
  - `Young Serif` untuk judul dan `Figtree` untuk isi/antarmuka (dimuat melalui `next/font/google`).
- **Halaman Jelajah Cerita Rakyat**
  - `/` — Beranda dengan hero Rimba Enggang, pengenalan *Si petani hutan*, cerita pilihan, dan portal petualangan.
  - `/peta` — Peta perkamen interaktif Kabupaten Sanggau dengan filter kecamatan & jenis cerita serta kontrol zoom.
  - `/cerita` — Katalog cerita rakyat dengan pencarian, filter kategori & daerah, penyimpanan bookmark (`localStorage`), status dibaca, dan pengurutan.
  - `/cerita/[slug]` — Pembaca buku cerita digital dengan mode **Baca**, **Bergambar** (navigasi halaman), dan **Narasi Audio** (`speechSynthesis` `id-ID`).
  - `/kuis` — Halaman kuis tiga kolom dengan pewaktu, indikator progres, pembahasan jawaban, skor tersimpan, dan peringkat contoh.
  - `/ekspedisi` — Permainan peta petualangan **Ekspedisi Sang Enggang** dengan nyawa, XP, koleksi artefak, dan tantangan dari bank soal yang sama.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di peramban.

Untuk build produksi:

```bash
npm run build
npm run start
```
