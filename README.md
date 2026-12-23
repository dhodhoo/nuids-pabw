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
| `/kader/hasil/:visitId` | Hasil pertumbuhan (z-score, grafik, ajukan eskalasi) |
| `/kader/eskalasi/:childId` | Form eskalasi / cegah duplikasi |
| `/kader/eskalasi/terkirim` | Status "Menunggu Telaah" |
| `/kader/notifikasi` | Notifikasi Kader |
| `/konsulen/tinjauan` | Antrean telaah Konsulen + panel telaah |

## Struktur folder

```
src/
  lib/
    types.ts       bentuk data (anak, kunjungan, eskalasi)
    seed.ts        DATA DUMMY awal (ubah data contoh di sini)
    store.tsx      state aplikasi (useReducer + Context, di memori)
    zscore.ts      hitung z-score & Growth Alert (Permenkes 2/2020)
    reference.ts   tabel rujukan median/SD + interpolasi
    status.ts      helper warna/label status
    format.ts      format tanggal, angka, rupiah
  components/      komponen tampilan (Button, StatusBadge, GrowthChart, dll)
  features/
    pengukuran/    SD-03: antrean, 3 langkah form, hasil
    eskalasi/      SD-06: form eskalasi, status, notifikasi
    konsulen/      SD-06: antrean telaah Konsulen
  styles/
    tokens.css     warna, tipografi, radius (terang & gelap)
    app.css        gaya komponen + responsif
```

## Penting untuk dijelaskan

- **Data dummy di memori.** Semua data ada di `src/lib/seed.ts` dan disimpan di state React (`useReducer`). Tidak ada localStorage/backend; refresh halaman mengembalikan data ke contoh awal.
- **Z-score di klien.** `src/lib/zscore.ts` memakai tabel rujukan sederhana di `reference.ts` (versi `simulasi-permenkes-2-2020-v1`). Di sistem final, perhitungan pindah ke backend NestJS.
- **Alur data:** `seed.ts` -> `store.tsx` (`useStore()`) -> halaman -> aksi (`addVisit`, `addEscalation`, `startReview`) -> `reducer` mengubah state -> tampilan diperbarui.
- **Responsif:** < 1024px memakai app bar + navigasi bawah; >= 1024px memakai sidebar 248px. Titik henti: < 600px satu kolom, 600–1023px dua kolom, >= 1024px sidebar.
