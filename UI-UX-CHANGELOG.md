# Catatan Perbaikan UI/UX — Nuids Frontend

Ringkasan perubahan tampilan dan pengalaman pakai pada aplikasi Nuids (Kader, Konsulen,
Orang Tua/Wali). Tidak ada perubahan alur bisnis, kontrak API, atau rute — semua perubahan
ada di lapisan tampilan (token desain, stylesheet, komponen bersama) dan beberapa halaman.

## 1. Sistem desain (`src/styles/tokens.css`, `src/styles/app.css`)

- **Kedalaman & hierarki**: kartu kini memakai bayangan lembut berlapis, garis tepi lebih
  tipis, sudut lebih membulat (10/14/20/28 px), dan jarak antar kartu lebih lega.
  Kartu yang bisa diklik "terangkat" saat disentuh kursor.
- **Warna**: palet netral lebih bersih (`--bg`, `--surface`, `--border`), token status
  (ok/warn/danger/over/info) dibuat lebih lembut, token baru `--text-faint`,
  `--accent`, `--shadow-*`, `--ring`, `--surface-glass`. Tema gelap ikut disetel ulang
  agar kontras setara tema terang.
- **Tipografi**: judul lebih tegas (h1 800, letter-spacing rapat), angka statistik memakai
  angka tabular agar rapi, dan ukuran teks bantu lebih konsisten.
- **Tombol**: tombol utama diberi bayangan warna dan efek angkat saat disentuh kursor,
  tombol sekunder berupa garis tepi lembut, status `aria-busy` saat memuat.
- **Lencana (badge)**: gaya "tinted" tanpa garis tepi tebal supaya tidak bersaing dengan isi.
- **Input**: garis tepi lebih ramah (tetap ≥ 3:1 agar batas input terlihat), cincin fokus berwarna, teks placeholder lebih pudar (tetap ≥ 4.5:1).
- **Tabel**: kepala tabel huruf besar kecil (uppercase), baris yang disentuh kursor disorot,
  angka rapi (tabular). Bayangan gulir di tepi kiri/kanan hanya tampil bila masih ada kolom
  tersembunyi. **Tabel riwayat** (hasil, status eskalasi, detail anak, detail anak binaan,
  grafik wali) di HP ditampilkan sebagai daftar label–nilai per kunjungan
  (`.table--stack` + `data-label`) sehingga tidak perlu menggulir ke samping.
- **Stepper**: indikator langkah berubah dari tiga batang menjadi lingkaran bernomor yang
  terhubung garis; langkah selesai diberi centang; langkah aktif disorot (`aria-current="step"`).
- **Navigasi**: sidebar mendapat label peran, item aktif dengan garis penanda + latar biru
  muda; navigasi bawah (HP) kini semi-transparan dengan "pill" di belakang ikon aktif.
- **Bilah atas & bilah aksi**: latar kaca (blur) agar konten tetap terasa menyatu.
- **Animasi**: halaman masuk dengan fade lembut; semua animasi mematuhi
  `prefers-reduced-motion`.

## 2. Komponen bersama (`src/components`)

- `GrowthChart`: ditambah *zona normal* (pita antara -2 SD dan +2 SD), titik anak diwarnai
  menurut status (biru normal, kuning -2 SD, merah -3 SD), cincin penanda pada titik terakhir,
  garis kisi putus-putus, label sumbu, tooltip per titik, dan legenda yang menjelaskan warna titik.
- `Stepper`: struktur baru (lihat di atas), tetap dipakai dengan properti yang sama
  (`steps`, `current`).
- `EmptyState`: ikon di dalam lingkaran bernada, teks terpusat, ruang lebih lega.
- `Toast`: kelas `toast--error` untuk galat (peran `alert`), ukuran ikon lebih besar.
- `BottomNav`: ikon dibungkus `.bottomnav__icon` untuk indikator aktif.
- `AppLayout`: di layar < 1024 px kini ada **menu akun** (avatar di bilah atas) berisi ganti
  tema, Pengaturan, dan Keluar — sebelumnya aksi ini hanya tersedia di desktop. Di desktop,
  tombol Pengaturan ditambahkan di bilah atas. Menu menutup dengan Escape/klik luar, fokus
  dikembalikan ke tombol pembuka.
- `Button`: `aria-busy` saat memuat.
- `auth.tsx`: layar tunggu sesi memakai logo + indikator putar (sebelumnya hanya teks).
- `main.tsx`: flag `future` React Router v7 (menghilangkan peringatan konsol).

## 3. Halaman

- **Login**: panel brand diberi ilustrasi kurva pertumbuhan dan tiga poin keunggulan; tautan
  "Daftar sebagai Kader/Konsulen" kini tombol terpisah (sebelumnya menempel tanpa spasi);
  pemisah "atau masuk cepat dengan akun demo".
- **Antrean Kader**: kartu statistik diberi warna sesuai makna (hijau = sudah diukur,
  merah = belum dieskalasi bila > 0, kuning = menunggu consent) dengan garis penanda atas;
  keadaan kosong memakai `EmptyState`.
- **Login / Lupa sandi / Daftar / Aktivasi**: kartu formuler lebih lega dan sudut membulat;
  di layar sempit tombol daftar bertumpuk agar label tidak terpotong.

## 4. Performa & ketahanan

- **Font di-host sendiri**: Plus Jakarta Sans (variable woff2, lisensi OFL di
  `public/fonts/`) dimuat dari `public/fonts` alih-alih Google Fonts — tanpa permintaan ke
  CDN, tidak ada pergantian font saat koneksi lambat, dan tetap tampil saat CDN terblokir.
  `index.html` sudah tidak lagi memuat `fonts.googleapis.com` dan menambahkan `preload`.

## 5. Aksesibilitas

- Target sentuh tautan diperbesar di layar sentuh (≥ 44 px).
- Cincin fokus berwarna untuk tombol dan input, status error memakai cincin merah.
- `aria-expanded`/`aria-haspopup` pada tombol menu akun, dialog dengan `aria-modal`,
  `role="alert"` untuk toast galat, `sr-only` pada label langkah stepper.
- Warna teks dan latar dijaga ≥ 4.5:1 pada tema terang dan gelap.

## Cara menjalankan

Tidak berubah: `npm install`, lalu `npm run dev` (lihat README). Pastikan folder
`public/fonts/` ikut terdeploy bersama `public/nuids-logo.png`.

---

# Tahap 2 — Tata letak & kemudahan dipahami (2026-12-31)

Pada tahap ini tata letak boleh diubah. Fokusnya: halaman yang paling sering dipakai dan alur
yang paling sering membingungkan. Tidak ada perubahan kontrak API atau rute; logika bisnis tetap.

## Halaman Antrean Kader (halaman awal Kader) — `modules/ridho/pages/AntreanPage.tsx`

- **Kartu cakupan hari ini**: angka besar "2 / 10 anak sudah diukur", persentase (berwarna
  hijau/kuning/merah), dan bilah kemajuan — menggantikan 5 angka statistik mentah.
- **4 KPI yang bisa diklik**: dalam pemantauan (→ daftar anak), perlu tindak lanjut (mengaktifkan
  filter), belum dieskalasi, menunggu consent.
- **Jadwal Posyandu** menjadi strip ringkas dengan tombol "Atur reminder" (sebelumnya kartu tebal).
- **Chip filter menampilkan jumlah** ("Belum diukur hari ini 8").
- **Kartu anak**: garis warna di tepi kiri sesuai status terakhir (merah = konsultasi, kuning =
  pemantauan, hijau = aman); lencana yang berulang ("Belum diukur hari ini", "Pemantauan") dihapus
  karena sudah dijelaskan oleh judul kelompok dan status; status eskalasi ditampilkan sebagai lencana.
- **Anak yang sudah diukur** ditampilkan sebagai baris ringkas (nama · status · hasil · "Lihat hasil"),
  jauh lebih pendek daripada kartu penuh, sehingga daftar 30+ anak tetap cepat dipindai.
- **Keadaan "semua sudah diukur"** menampilkan pesan berhasil; keadaan kosong memakai `EmptyState`
  dengan tombol "Tambah anak" bila memang belum ada anak.
- **Legenda "Apa arti status pada kartu anak?"** (dapat dibuka-tutup) menjelaskan arti
  Perlu Konsultasi / Perlu Pemantauan / Aman dan garis warna kartu.

## Halaman Hasil pertumbuhan — `modules/ridho/pages/ResultPage.tsx`

- Di HP urutan kartu kini **z-score → tindak lanjut/eskalasi → grafik → riwayat** (aksi dulu, baru
  grafik); di desktop tetap dua kolom mandiri.
- **"Cara membaca z-score"**: penjelas singkat + legenda Normal / Pemantauan / Konsultasi beserta
  arti BB/U, TB/U, BB/TB — membantu Kader baru memahami angka yang baru dihitung.
- Versi tabel (WHO 2006) ditampilkan sebagai pil.

## Halaman Catat kunjungan — `modules/ridho/pages/VisitPage.tsx`

- Judul langkah 1 "Hasil pengukuran" → **"Masukkan hasil pengukuran"** (lebih jelas bahwa ini form
  isian, bukan hasil).
- Nilai pengukuran terakhir/sebelumnya ditampilkan sebagai **kotak rujukan** (label + angka tebal +
  tanggal), bukan kalimat panjang.

## Beranda Orang Tua/Wali — `modules/fasya/pages/WaliBerandaPage.tsx`

- **Kartu "Posyandu berikutnya" selalu tampil** (sebelumnya hanya ≤ 3 hari lagi) dengan pil hitungan
  mundur ("10 hari lagi" / "Besok" / "Hari ini") dan saran persiapan; disorot bila ≤ 3 hari.

## Pendaftaran Kader & Konsulen — `core/RegisterKaderPage.tsx`, `core/RegisterKonsulenPage.tsx`

- Formulir panjang dipecah menjadi **bagian bernomor** (1 Pilih cara mendaftar · 2 Data Kader ·
  3 Posyandu · 4 Pernyataan & kirim; Konsulen: 1 Data akun · 2 Data izin praktik · 3 Pernyataan)
  agar tidak terlihat seperti satu formulir tak berujung.

## Tata letak umum — `styles/app.css`

- Grid kartu anak maksimal **dua kolom** (sebelumnya tiga di layar lebar sehingga kartu sempit).
- Kelas baru: `.antrean-*`, `.ref-box`, `.zscore-legend`, `.jadwal--segera`, `.pill--*`,
  `.authform-step`, `.result-col`.
- Preferensi Anda dipertahankan: logo tanpa latar tile, navigasi Wali tanpa item Notifikasi,
  `.table-wrap` dengan `background-color: var(--surface)`.
