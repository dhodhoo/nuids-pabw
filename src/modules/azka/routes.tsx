import type { AppRoute } from '../../core/routes';
import { DaftarAnakPage } from './pages/DaftarAnakPage';
import { TambahAnakPage } from './pages/TambahAnakPage';
import { DetailAnakPage } from './pages/DetailAnakPage';
import { WaliConsentPage } from './pages/WaliConsentPage';
import { PanelPosyanduPage } from './pages/PanelPosyanduPage';
import { PanelPosyanduKonsulenPage } from './pages/PanelPosyanduKonsulenPage';

// Daftar halaman milik Azka (SD-01, SD-02, UC-02, UC-03).
export const azkaRoutes: AppRoute[] = [
  {
    path: '/kader/anak',
    label: 'Daftar anak',
    sd: 'SD-02',
    owner: 'Azka',
    element: <DaftarAnakPage />,
  },
  {
    path: '/kader/anak/tambah',
    label: 'Tambah anak',
    sd: 'SD-02',
    owner: 'Azka',
    element: <TambahAnakPage />,
  },
  {
    path: '/kader/anak/:childId',
    label: 'Detail anak',
    sd: 'SD-02',
    owner: 'Azka',
    element: <DetailAnakPage />,
  },
  {
    path: '/wali/consent',
    label: 'Consent & hak data',
    sd: 'SD-02',
    owner: 'Azka',
    element: <WaliConsentPage />,
  },
  {
    path: '/kader/posyandu',
    label: 'Posyandu & verifikasi',
    sd: 'SD-01',
    owner: 'Azka',
    element: <PanelPosyanduPage />,
  },
  {
    path: '/konsulen/posyandu',
    label: 'Tautan Posyandu',
    sd: 'SD-01',
    owner: 'Azka',
    element: <PanelPosyanduKonsulenPage />,
  },
];
