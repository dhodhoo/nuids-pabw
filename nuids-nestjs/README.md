# Nuids: frontend SD-05 dan SD-07

## Menjalankan (Node.js 20.19+ atau 22.12+)
Saat mengembangkan: `cd client && npm install && npm run dev`, lalu buka http://localhost:5173

Lewat NestJS:
1. `cd client && npm install && npm run build`
2. `cd ../server && npm install && npm start`
3. Buka http://localhost:3000

## Halaman
| URL | Peran | Use case |
|---|---|---|
| /kader/reminder | Kader | UC-07 |
| /orang-tua/notifikasi | Orang tua | UC-09 |
| /konsulen/telaah | Konsulen | UC-11, UC-12 |

## Batasan
- Frontend saja. Data contoh disimpan di localStorage browser.
- Email dan jadwal H-3/H-0 belum benar-benar dikirim; itu tugas backend.
- Z-score, Growth Alert, dan garis grafik hanya contoh, bukan untuk keputusan medis.
- Hak akses per peran harus ditegakkan di server. Menu peran di atas hanya untuk demo.
- Belum dibuat: navigasi bawah/samping lengkap, mode luring, urut/filter tabel, sakelar mode gelap.
