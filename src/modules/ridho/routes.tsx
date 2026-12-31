import type { AppRoute } from '../../core/routes'
import { AntreanPage } from './pages/AntreanPage'
import { VisitPage } from './pages/VisitPage'
import { ResultPage } from './pages/ResultPage'
import { EscalationFormPage } from './pages/EscalationFormPage'
import { EscalationStatusPage } from './pages/EscalationStatusPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { SettingsPage } from './pages/SettingsPage'
import { ReviewQueuePage } from './pages/ReviewQueuePage'

// Daftar halaman milik Ridho (SD-03, SD-06, UC-04, UC-06, UC-10, UC-11).
// Tambahkan halaman baru di sini; App.tsx tidak perlu diubah.
export const ridhoRoutes: AppRoute[] = [
  {
    path: '/kader/antrean',
    label: 'Antrean hari ini',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <AntreanPage />,
  },
  {
    path: '/kader/kunjungan/:childId',
    label: 'Catat kunjungan (langkah 1: ukur)',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <VisitPage step={1} />,
  },
  {
    path: '/kader/kunjungan/:childId/kondisi',
    label: 'Catat kunjungan (langkah 2: kondisi)',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <VisitPage step={2} />,
  },
  {
    path: '/kader/kunjungan/:childId/tinjau',
    label: 'Catat kunjungan (langkah 3: tinjau)',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <VisitPage step={3} />,
  },
  {
    path: '/kader/hasil/:childId',
    label: 'Hasil pertumbuhan',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <ResultPage />,
  },
  {
    path: '/kader/eskalasi/:childId',
    label: 'Ajukan eskalasi',
    sd: 'SD-06',
    owner: 'Ridho',
    element: <EscalationFormPage />,
  },
  {
    path: '/kader/eskalasi/status/:kasusId',
    label: 'Status eskalasi',
    sd: 'SD-06',
    owner: 'Ridho',
    element: <EscalationStatusPage />,
  },
  {
    path: '/kader/notifikasi',
    label: 'Notifikasi Kader',
    sd: 'SD-06',
    owner: 'Ridho',
    element: <NotificationsPage peran="kader" />,
  },
  {
    path: '/kader/pengaturan',
    label: 'Pengaturan',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <SettingsPage />,
  },
  {
    path: '/konsulen/pengaturan',
    label: 'Pengaturan Konsulen',
    sd: 'SD-03',
    owner: 'Ridho',
    element: <SettingsPage peran="konsulen" />,
  },
  {
    path: '/konsulen/tinjauan',
    label: 'Tinjauan kasus eskalasi',
    sd: 'SD-06',
    owner: 'Ridho',
    element: <ReviewQueuePage />,
  },
  {
    path: '/konsulen/notifikasi',
    label: 'Notifikasi Konsulen',
    sd: 'SD-06',
    owner: 'Ridho',
    element: <NotificationsPage peran="konsulen" />,
  },
  {
    path: '/wali/notifikasi',
    label: 'Notifikasi Orang Tua/Wali',
    sd: 'SD-05',
    owner: 'Ridho',
    element: <NotificationsPage peran="orang_tua" />,
  },
  {
    path: '/wali/pengaturan',
    label: 'Pengaturan Orang Tua/Wali',
    sd: 'SD-09',
    owner: 'Ridho',
    element: <SettingsPage peran="orang_tua" />,
  },
]
