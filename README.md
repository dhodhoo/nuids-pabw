# Nuids Frontend

Frontend React 18 + Vite + TypeScript untuk **Nuids — Pemantauan Gizi Anak Posyandu**.
Aplikasi melayani tiga peran: **Kader Posyandu**, **Konsulen**, dan **Orang Tua/Wali**.

## Menjalankan

```bash
npm install
cp .env.example .env        # sesuaikan VITE_API_URL dengan backend
npm run dev                 # http://localhost:5173
```

Default backend lokal: `http://localhost:3000/api`.

### Akun demo (setelah `npm run seed` di backend)

Kata sandi semua akun demo: `nuids123`.

| Peran | Identitas | Halaman awal |
|---|---|---|
| Kader Posyandu Melati | `rina.kader` / `kader@nuids.test` | `/kader/antrean` |
| Kader Posyandu Mawar | `budi.kader` / `kader2@nuids.test` | `/kader/antrean` |
| Konsulen Posyandu Melati | `ratna.konsulen` / `konsulen@nuids.test` | `/konsulen/tinjauan` |
| Konsulen Posyandu Mawar | `andi.konsulen` / `konsulen2@nuids.test` | `/konsulen/tinjauan` |
| Wali Aisyah | `sari.wali` / `wali.aisyah@nuids.test` | `/wali` |
| Wali Rizky | `rizky.wali` / `wali.rizky@nuids.test` | `/wali` |

Halaman `/login` juga menyediakan tombol masuk cepat untuk akun demo Kader, Konsulen, dan Orang Tua.

## Script

- `npm run dev` — server pengembangan Vite.
- `npm run build` — cek route unik (`scripts/check-routes.mjs`), typecheck TypeScript, lalu build produksi ke `dist/`.
- `npm run preview` — pratinjau hasil build.
- `npm run check:routes` — cek bentrok path route antar modul.

## Deploy ke Vercel

1. Import repo ini di Vercel (framework preset **Vite**).
2. Build command `npm run build`, output directory `dist`.
3. Set environment variable `VITE_API_URL` ke URL backend produksi (mis. `https://<backend>.vercel.app/api`).
4. `vercel.json` sudah mengatur rewrite SPA (`/(.*)` → `/index.html`) sehingga route seperti `/wali/grafik` dapat dibuka langsung.

## Struktur

- `src/core/` — API client (`api.ts`), sesi login & guard (`auth.tsx`), halaman auth publik (`LoginPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `RegisterKaderPage`, `RegisterKonsulenPage`, `AktivasiWaliPage`, `TerimaAjakanPage`), tipe (`types.ts`), endpoint (`endpoints.ts`), navigasi (`navigation.ts`), registry route (`registry.ts`).
- `src/components/` — komponen UI bersama: `AppLayout`, `AppBar`, `BottomNav`, `Button`, `Field`, `StatusBadge`, `GrowthChart`, `ConfirmDialog`, `Toast`, `EmptyState`, `Skeleton`, `OfflineBanner`, `Logo`, `NotificationBell`, `Stepper`.
- `src/styles/` — token warna (`tokens.css`) dan stylesheet aplikasi (`app.css`), termasuk mode gelap dan gaya cetak dokumen.
- `public/` — logo Nuids (`nuids-logo.png`) dan font Plus Jakarta Sans yang di-host sendiri (`fonts/`, lisensi OFL) — tidak ada permintaan ke CDN.
- `UI-UX-CHANGELOG.md` — catatan perbaikan UI/UX terbaru (apa yang berubah dan di file mana).
- `src/modules/` — halaman per pemilik modul; setiap folder wajib punya `routes.tsx` dan path unik:
  - `azka/` — daftar/tambah/detail anak, panel Posyandu (Kader & Konsulen), consent wali.
  - `fasya/` — rekomendasi gizi Kader, beranda/grafik/riwayat/saran/dokumen rujukan wali.
  - `hekal/` — reminder kunjungan, anak binaan & laporan Konsulen.
  - `ridho/` — antrean, kunjungan 3 langkah, hasil z-score, eskalasi, tinjauan Konsulen, notifikasi, pengaturan.

### Route utama

| Prefix | Halaman |
|---|---|
| Publik | `/login`, `/lupa-kata-sandi`, `/reset-kata-sandi`, `/daftar-kader`, `/daftar-konsulen`, `/aktivasi`, `/terima-ajakan` |
| Kader | `/kader/antrean`, `/kader/anak`, `/kader/reminder`, `/kader/posyandu`, `/kader/pengaturan`, `/kader/kunjungan/:childId`, `/kader/hasil/:childId`, `/kader/rekomendasi/:childId`, `/kader/eskalasi/:childId`, `/kader/notifikasi` |
| Konsulen | `/konsulen/tinjauan`, `/konsulen/anak`, `/konsulen/laporan`, `/konsulen/posyandu`, `/konsulen/pengaturan`, `/konsulen/notifikasi` |
| Wali | `/wali`, `/wali/grafik`, `/wali/riwayat`, `/wali/saran`, `/wali/consent`, `/wali/dokumen-rujukan/:kasusId`, `/wali/notifikasi`, `/wali/pengaturan` |

## Autentikasi

Semua akses data melalui backend NestJS (tidak ada akses langsung ke database dari browser).
Token JWT dari `POST /api/auth/login` disimpan di `sessionStorage` (`nuids_token`, `nuids_user`);
route `/kader/*`, `/konsulen/*`, dan `/wali/*` dilindungi `RequireAuth` sesuai peran pengguna.
