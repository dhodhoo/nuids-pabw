# Nuids — Frontend (ReactJS)

Prototipe antarmuka **Nuids: Sistem Pemantauan Gizi Anak untuk Posyandu**.
Cakupan: **SD-03** (Catat Kunjungan & z-Score) dan **SD-06** (Ajukan & Terima Eskalasi).

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
```

Deploy Vercel: `vercel --prod` (framework Vite terdeteksi otomatis).

## Alur halaman

| URL | Halaman |
|---|---|
| `/kader/antrean` | Antrean anak hari ini (cari, filter, klik kartu) |
| `/kader/kunjungan/:childId` | Langkah 1: Pengukuran |
| `/kader/kunjungan/:childId/kondisi` | Langkah 2: Kondisi & catatan |
| `/kader/kunjungan/:childId/tinjau` | Langkah 3: Tinjau + dialog konfirmasi |
| `/kader/hasil/:childId` | Hasil pertumbuhan (z-score, grafik, ajukan eskalasi) |
| `/kader/eskalasi/:childId` | Form eskalasi / cegah duplikasi |
| `/kader/eskalasi/terkirim` | Status "Menunggu Telaah" |
| `/kader/notifikasi` | Notifikasi Kader |
| `/konsulen/tinjauan` | Antrean telaah Konsulen + panel telaah |

## Struktur folder

```
src/
  data.ts          SEMUA DATA DUMMY STATIS (anak, kunjungan, eskalasi, notifikasi)
  App.tsx          daftar URL (Routes)
  main.tsx         titik masuk React + BrowserRouter
  components/      komponen tampilan (Button, ChildCard, Field, StatusBadge, GrowthChart, dll)
  features/
    pengukuran/    SD-03: antrean, 3 langkah form, hasil
    eskalasi/      SD-06: form eskalasi, status, notifikasi
    konsulen/      SD-06: antrean telaah Konsulen
  styles/
    tokens.css     warna, tipografi, radius (terang & gelap)
    app.css        gaya komponen + responsif
```

## Penting untuk dijelaskan

- **Semua data statis di `src/data.ts`.** Nama anak, umur, tanggal, berat, tinggi, z-score, status, dan titik grafik ditulis langsung sebagai teks. Tidak ada perhitungan, tidak ada backend, tidak ada localStorage.
- **Interaksi hanya tampilan.** Pencarian, filter, pilih kartu, pindah langkah, dialog konfirmasi, toast, dan tombol "Mulai telaah" memakai `useState` biasa di halaman. Refresh halaman mengembalikan tampilan ke data awal.
- **Grafik pertumbuhan statis.** `GrowthChart.tsx` hanya menggambar garis SVG dari koordinat teks yang sudah jadi (tidak ada rumus di komponen).
- **Responsif:** < 1024px memakai app bar + navigasi bawah; >= 1024px memakai sidebar 248px. Titik henti: < 600px satu kolom, 600–1023px dua kolom, >= 1024px sidebar.
