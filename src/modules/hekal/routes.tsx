import type { AppRoute } from '../../core/routes';
import { ReminderPage } from './pages/ReminderPage';
import { KonsulenAnakPage } from './pages/KonsulenAnakPage';
import { KonsulenAnakDetailPage } from './pages/KonsulenAnakDetailPage';
import { LaporanPage } from './pages/LaporanPage';

// Daftar halaman milik Hekal (SD-05, SD-07, SD-10, UC-07, UC-09, UC-11, UC-12).
export const hekalRoutes: AppRoute[] = [
  {
    path: '/kader/reminder',
    label: 'Reminder kunjungan',
    sd: 'SD-05',
    owner: 'Hekal',
    element: <ReminderPage />,
  },
  {
    path: '/konsulen/anak',
    label: 'Anak binaan',
    sd: 'SD-10',
    owner: 'Hekal',
    element: <KonsulenAnakPage />,
  },
  {
    path: '/konsulen/anak/:childId',
    label: 'Detail anak binaan',
    sd: 'SD-10',
    owner: 'Hekal',
    element: <KonsulenAnakDetailPage />,
  },
  {
    path: '/konsulen/laporan',
    label: 'Laporan Posyandu',
    sd: 'SD-10',
    owner: 'Hekal',
    element: <LaporanPage />,
  },
];
