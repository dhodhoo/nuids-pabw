import type { AppRoute } from '../../core/routes';
import { RekomendasiPage } from './pages/RekomendasiPage';
import { WaliBerandaPage } from './pages/WaliBerandaPage';
import { WaliGrafikPage } from './pages/WaliGrafikPage';
import { WaliRiwayatPage } from './pages/WaliRiwayatPage';
import { WaliSaranPage } from './pages/WaliSaranPage';
import { WaliDokumenPage } from './pages/WaliDokumenPage';

// Daftar halaman milik Fasya (SD-04, SD-09, UC-05, UC-08, UC-14).
export const fasyaRoutes: AppRoute[] = [
  {
    path: '/kader/rekomendasi/:childId',
    label: 'Rekomendasi Gizi',
    sd: 'SD-04',
    owner: 'Fasya',
    element: <RekomendasiPage />,
  },
  {
    path: '/wali',
    label: 'Beranda anak',
    sd: 'SD-09',
    owner: 'Fasya',
    element: <WaliBerandaPage />,
  },
  {
    path: '/wali/grafik',
    label: 'Grafik pertumbuhan',
    sd: 'SD-09',
    owner: 'Fasya',
    element: <WaliGrafikPage />,
  },
  {
    path: '/wali/riwayat',
    label: 'Riwayat perkembangan',
    sd: 'SD-09',
    owner: 'Fasya',
    element: <WaliRiwayatPage />,
  },
  {
    path: '/wali/saran',
    label: 'Saran gizi',
    sd: 'SD-09',
    owner: 'Fasya',
    element: <WaliSaranPage />,
  },
  {
    path: '/wali/dokumen-rujukan/:kasusId',
    label: 'Dokumen rujukan',
    sd: 'SD-08',
    owner: 'Fasya',
    element: <WaliDokumenPage />,
  },
];
