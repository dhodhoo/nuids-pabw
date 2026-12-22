# Desain Sistem Frontend Nuids

Aplikasi pencatatan gizi anak untuk kader posyandu, konsulen, dan orang tua.

## 1. Prinsip

1. **Status terbaca tanpa menebak.** Status gizi selalu tampil sebagai warna, ikon, dan teks sekaligus.
2. **Cepat di meja posyandu.** Kader mengisi dengan satu tangan, di HP kecil, sambil antrean berjalan.
3. **Tidak menakuti orang tua.** Pakai bahasa sehari-hari dan selalu sertakan langkah berikutnya.
4. **Data salah dicegah sejak awal.** Nilai janggal dikonfirmasi sebelum disimpan.

## 2. Token

### 2.1 Warna utama (biru)

| Token | Hex | Pakai untuk |
|---|---|---|
| primary-50 | #EFF6FF | Latar baris terpilih |
| primary-100 | #DBEAFE | Latar chip aktif |
| primary-200 | #BFDBFE | Garis elemen terpilih |
| primary-300 | #93C5FD | Primer di mode gelap |
| primary-400 | #60A5FA | Ilustrasi, grafik |
| primary-500 | #3B82F6 | Ikon aktif |
| primary-600 | #1D4ED8 | Tombol dan tautan utama |
| primary-700 | #1E40AF | Hover |
| primary-800 | #1E3A8A | Ditekan |
| primary-900 | #172554 | Judul di latar primary-50 |

### 2.2 Netral

| Token | Terang | Gelap | Pakai untuk |
|---|---|---|---|
| bg | #F6F8FC | #0E1524 | Latar halaman |
| surface | #FFFFFF | #161F32 | Kartu, dialog |
| surface-alt | #EBF0F8 | #1F2A40 | Header tabel, input nonaktif |
| border | #CDD6E5 | #33415C | Garis pemisah dan kartu |
| border-input | #6B7C99 | #7B8CAB | Garis input |
| text | #152036 | #E8EEF9 | Teks utama |
| text-muted | #4B5A75 | #AAB8D0 | Keterangan |

### 2.3 Status (teks / latar / garis)

| Status | Terang | Gelap |
|---|---|---|
| ok | #17603A / #E3F4EA / #8FCBA8 | #8FE0B0 / #12331F / #2F6B47 |
| warn | #7A4B00 / #FFF1CC / #E5BC55 | #FFD57A / #3A2A05 / #806016 |
| danger | #9B1C1C / #FDE5E5 / #EE9C9C | #FFADAD / #401616 / #8C3636 |
| over | #5B2A86 / #F1E6FA / #C3A0E0 | #D7B5F5 / #2D1A40 / #654087 |
| info | #1D4E9E / #E6EFFC / #9BBAEA | #A9C8FF / #14264A / #355A99 |

### 2.4 Grafik pertumbuhan

| Elemen | Warna | Gaya |
|---|---|---|
| Median | #17603A | 2px utuh |
| ±2 SD | #A86800 | 1,5px putus 6-4 |
| ±3 SD | #9B1C1C | 1,5px putus 2-3 |
| Data anak | #1D4ED8 | 3px, titik 8px |

### 2.5 Tipografi

Plus Jakarta Sans, cadangan `system-ui, sans-serif`.

| Token | Ukuran / tinggi baris | Bobot | Pakai untuk |
|---|---|---|---|
| display | 32 / 40px | 700 | Angka BB dan TB |
| h1 | 24 / 32px | 700 | Judul halaman |
| h2 | 20 / 28px | 700 | Judul bagian |
| h3 | 18 / 26px | 600 | Judul kartu |
| body | 16 / 24px | 400 | Isi |
| body-sm | 14 / 20px | 400 | Tabel |
| label | 14 / 20px | 600 | Label, tombol kecil |
| caption | 13 / 18px | 400 | Tanggal, bantuan |

### 2.6 Jarak, sudut, garis, bayangan

| Token | Nilai | Pakai untuk |
|---|---|---|
| space | 4, 8, 12, 16, 20, 24, 32, 40, 48px | Kelipatan 4 |
| radius-xs | 4px | Kotak centang, tooltip |
| radius-sm | 8px | Tombol, input |
| radius-md | 12px | Kartu, toast |
| radius-lg | 16px | Dialog |
| radius-xl | 24px | Sudut atas bottom sheet |
| radius-full | 999px | Lencana, chip, avatar |
| border-1 | 1px | Kartu, pemisah, input |
| border-2 | 2px | Input fokus atau galat |
| shadow-0 | none | Kartu (cukup garis) |
| shadow-1 | 0 2px 8px rgb(21 32 54 / .10) | Dropdown, bar menempel |
| shadow-2 | 0 12px 32px rgb(21 32 54 / .20) | Dialog, bottom sheet |

### 2.7 Ikon, gerak, lapisan

- Ikon Lucide, garis 2px: 16px (dalam teks), 20px (tombol), 24px (navigasi).
- Durasi: 120ms (tekan), 200ms (buka/tutup), 300ms (sheet). Easing `cubic-bezier(.2,0,0,1)`.
- z-index: bar 10, dropdown 20, scrim 30, dialog 40, toast 50.

### 2.8 CSS siap pakai

```css
:root {
  --bg:#F6F8FC; --surface:#FFF; --surface-alt:#EBF0F8;
  --border:#CDD6E5; --border-input:#6B7C99;
  --text:#152036; --text-muted:#4B5A75;
  --primary:#1D4ED8; --primary-hover:#1E40AF; --primary-press:#1E3A8A; --on-primary:#FFF;
  --ok-fg:#17603A; --ok-bg:#E3F4EA; --ok-line:#8FCBA8;
  --warn-fg:#7A4B00; --warn-bg:#FFF1CC; --warn-line:#E5BC55;
  --danger-fg:#9B1C1C; --danger-bg:#FDE5E5; --danger-line:#EE9C9C;
  --over-fg:#5B2A86; --over-bg:#F1E6FA; --over-line:#C3A0E0;
  --info-fg:#1D4E9E; --info-bg:#E6EFFC; --info-line:#9BBAEA;
  --focus:#B45309;
  --font:"Plus Jakarta Sans",system-ui,sans-serif;
  --radius-xs:4px; --radius-sm:8px; --radius-md:12px; --radius-lg:16px; --radius-xl:24px; --radius-full:999px;
  --shadow-1:0 2px 8px rgb(21 32 54/.10); --shadow-2:0 12px 32px rgb(21 32 54/.20);
  --tap:48px;
}
:root[data-theme="dark"] {
  --bg:#0E1524; --surface:#161F32; --surface-alt:#1F2A40;
  --border:#33415C; --border-input:#7B8CAB;
  --text:#E8EEF9; --text-muted:#AAB8D0;
  --primary:#93C5FD; --primary-hover:#BFDBFE; --primary-press:#DBEAFE; --on-primary:#172554;
  --ok-fg:#8FE0B0; --ok-bg:#12331F; --ok-line:#2F6B47;
  --warn-fg:#FFD57A; --warn-bg:#3A2A05; --warn-line:#806016;
  --danger-fg:#FFADAD; --danger-bg:#401616; --danger-line:#8C3636;
  --over-fg:#D7B5F5; --over-bg:#2D1A40; --over-line:#654087;
  --info-fg:#A9C8FF; --info-bg:#14264A; --info-line:#355A99;
  --focus:#FBBF24;
}
body { background:var(--bg); color:var(--text); font:400 1rem/1.5 var(--font); }
:focus-visible { outline:3px solid var(--focus); outline-offset:2px; }
```

## 3. Status gizi

Kategori mengikuti Permenkes No. 2 Tahun 2020 (anak 0–60 bulan). Konfirmasikan dengan konsulen sebelum rilis. Z-score dihitung di backend, bukan di komponen tampilan.

| Indeks | Z-score (SD) | Kategori | Token |
|---|---|---|---|
| BB/U | < −3 | Berat badan sangat kurang | danger |
| BB/U | −3 sampai < −2 | Berat badan kurang | warn |
| BB/U | −2 sampai +1 | Berat badan normal | ok |
| BB/U | > +1 | Risiko berat badan lebih | over |
| PB/U atau TB/U | < −3 | Sangat pendek | danger |
| PB/U atau TB/U | −3 sampai < −2 | Pendek | warn |
| PB/U atau TB/U | −2 sampai +3 | Normal | ok |
| PB/U atau TB/U | > +3 | Tinggi | over |
| BB/PB atau BB/TB | < −3 | Gizi buruk | danger |
| BB/PB atau BB/TB | −3 sampai < −2 | Gizi kurang | warn |
| BB/PB atau BB/TB | −2 sampai +1 | Gizi baik | ok |
| BB/PB atau BB/TB | > +1 sampai +2 | Berisiko gizi lebih | warn |
| BB/PB atau BB/TB | > +2 sampai +3 | Gizi lebih | over |
| BB/PB atau BB/TB | > +3 | Obesitas | over |

## 4. Komponen

| Komponen | Aturan |
|---|---|
| Tombol | Utama (isi `primary`), sekunder (garis), bahaya (`danger-fg`). Tinggi minimal `--tap`. Satu tombol utama per layar. |
| Input ukur | Label di atas, satuan menempel (kg, cm), `inputmode="decimal"`, terima koma dan titik. |
| Kartu anak | Nama, umur dalam bulan, nama ibu/wali, tanggal ukur terakhir, lencana status. |
| Lencana status | Ikon + teks kategori + indeks. Ikon: ✓ ok, ! warn, ▲ danger, ● over. |
| Grafik pertumbuhan | Sumbu X umur, garis median dan ±2, ±3 SD, titik anak bergaris tebal. Sediakan tampilan tabel. |
| Tabel | Untuk konsulen: bisa diurutkan dan difilter; di HP berubah menjadi daftar kartu. |
| Dialog konfirmasi | Menyebut nilai yang dipertanyakan, misalnya “Berat 21 kg untuk anak 8 bulan. Sudah benar?” |
| Toast | Mengulang nama aksi: tombol “Simpan pengukuran”, toast “Pengukuran disimpan”. |

### 4.1 Spesifikasi ukuran

| Komponen | Tinggi | Padding | Sudut | Huruf |
|---|---|---|---|---|
| Tombol besar | 48px | 0 20px | 8px | 16/600 |
| Tombol kecil (desktop) | 36px | 0 12px | 8px | 14/600 |
| Input | 48px | 0 12px | 8px | 16/400 |
| Kartu | mengikuti isi | 16px | 12px | 16/400 |
| Lencana status | min. 28px | 4px 10px | 999px | 14/600 |
| Chip filter | 36px (area sentuh 48px) | 0 12px | 999px | 14/600 |
| Baris tabel | 48px | 12px 16px | 0 | 14/400 |
| Dialog (maks. 400px) | mengikuti isi | 24px | 16px | 16/400 |
| App bar | 56px | 0 16px | 0 | 20/700 |
| Navigasi bawah | 64px | 8px 0 | 0 | 13/600 |
| Sidebar konsulen | penuh, lebar 248px | 16px | 0 | 14/600 |

### 4.2 Keadaan tombol utama

| Keadaan | Tampilan |
|---|---|
| Normal | Latar primary, teks on-primary |
| Hover | Latar primary-hover |
| Ditekan | Latar primary-press |
| Fokus | Garis luar 3px warna focus, jarak 2px |
| Memuat | Spinner 20px + “Menyimpan…”, tidak bisa diklik ganda |
| Nonaktif | Latar surface-alt, teks text-muted |

### 4.3 Keadaan input

| Keadaan | Tampilan |
|---|---|
| Normal | Garis 1px border-input |
| Fokus | Garis 2px primary |
| Galat | Garis 2px danger-fg + pesan 13px di bawah |
| Nonaktif | Latar surface-alt |

## 5. Layar per peran

| | Kader | Konsulen | Orang tua |
|---|---|---|---|
| Perangkat | HP | Laptop/tablet | HP |
| Beranda | Cari anak, antrean hari ini | Daftar anak perlu tindak lanjut | Profil anak dan status terakhir |
| Aksi utama | Catat pengukuran | Beri catatan dan saran | Lihat perkembangan |
| Navigasi | Bawah: Antrean, Anak, Sinkron | Samping: Tinjauan, Anak, Laporan | Bawah: Anak, Grafik, Saran |
| Akses data | Anak di posyandunya | Anak yang dirujuk/ditugaskan | Anaknya sendiri, hanya baca |

Hak akses harus ditegakkan di server. Menyembunyikan menu saja tidak cukup.

**Alur kader:** cari anak → isi tanggal, BB, PB/TB, cara ukur (telentang/berdiri) → tinjau → simpan → lihat status.

## 6. Bahasa

| Situasi | Kader/konsulen | Orang tua |
|---|---|---|
| Gizi kurang | Gizi kurang (BB/TB) | Berat anak masih kurang untuk tingginya. Temui petugas gizi. |
| Pendek | Pendek (TB/U) | Tinggi anak di bawah perkiraan umurnya. Konsultasikan dengan petugas kesehatan. |
| Gizi buruk | Gizi buruk, rujuk | Anak perlu segera diperiksa. Bawa ke puskesmas hari ini. |

## 7. Keadaan layar

- **Kosong:** “Belum ada pengukuran. Catat pengukuran pertama.”
- **Memuat:** kerangka (skeleton) sesuai bentuk isi.
- **Luring:** pita “Tersimpan di HP, belum terkirim (3)”. Data tidak boleh hilang saat aplikasi ditutup.
- **Gagal:** sebut penyebab dan tombol “Coba lagi”. Isian tetap ada.

## 8. Responsif dan aksesibilitas

- Titik henti: < 600px (satu kolom), 600–1023px (dua kolom), ≥ 1024px (navigasi samping).
- Kontras teks minimal 4,5:1; uji ulang setiap pasangan warna baru.
- Semua aksi bisa dijalankan dengan keyboard; setiap input punya label.
- Teks bisa diperbesar 200% tanpa terpotong.
- Hormati `prefers-reduced-motion`.

## 9. Struktur folder yang disarankan

```
src/
  styles/tokens.css
  components/        # Button, MeasureInput, StatusBadge, GrowthChart
  features/          # pengukuran, anak, konsultasi
  roles/             # kader, konsulen, orang-tua
  lib/               # format tanggal, sinkronisasi luring
```
