import { Navigate, Route, Routes } from 'react-router-dom'
import { QueuePage } from './features/pengukuran/QueuePage'
import { VisitStep1Page } from './features/pengukuran/VisitStep1Page'
import { VisitStep2Page } from './features/pengukuran/VisitStep2Page'
import { VisitStep3Page } from './features/pengukuran/VisitStep3Page'
import { ResultPage } from './features/pengukuran/ResultPage'
import { ChildrenPage, SyncPage } from './features/pengukuran/OtherPages'
import { EscalationFormPage, EscalationSentPage } from './features/eskalasi/EscalationPages'
import { NotificationsPage } from './features/eskalasi/NotificationsPage'
import {
  KonsulenChildrenPage,
  KonsulenReportPage,
  ReviewQueuePage,
} from './features/konsulen/KonsulenPages'

import { AuthProvider, LoginPage, RequireRole } from './features/modul128/auth'
import { DataProvider } from './features/modul128/data'
import { KaderConsentPage, WaliPage } from './features/modul128/ConsentPages'
import { KonsulenDecisionPage } from './features/modul128/DecisionPages'

export default function App() {
  return (
    <AuthProvider>
    <DataProvider>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireRole role="wali" />}>
        <Route path="/wali" element={<WaliPage />} />
      </Route>
      <Route element={<RequireRole role="kader" />}>
      <Route path="/kader/consent" element={<KaderConsentPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Kader Posyandu — SD-03 & SD-06 */}
      <Route path="/kader/antrean" element={<QueuePage />} />
      <Route path="/kader/anak" element={<ChildrenPage />} />
      <Route path="/kader/sinkron" element={<SyncPage />} />
      <Route path="/kader/kunjungan/:childId" element={<VisitStep1Page />} />
      <Route path="/kader/kunjungan/:childId/kondisi" element={<VisitStep2Page />} />
      <Route path="/kader/kunjungan/:childId/tinjau" element={<VisitStep3Page />} />
      <Route path="/kader/hasil/:childId" element={<ResultPage />} />
      <Route path="/kader/eskalasi/:childId" element={<EscalationFormPage />} />
      <Route path="/kader/eskalasi/terkirim" element={<EscalationSentPage />} />
      <Route path="/kader/notifikasi" element={<NotificationsPage />} />

      </Route>

      <Route element={<RequireRole role="konsulen" />}>
      <Route path="/konsulen/rujukan" element={<KonsulenDecisionPage />} />
      {/* Konsulen — SD-06 antrean telaah */}
      <Route path="/konsulen" element={<Navigate to="/konsulen/tinjauan" replace />} />
      <Route path="/konsulen/tinjauan" element={<ReviewQueuePage />} />
      <Route path="/konsulen/anak" element={<KonsulenChildrenPage />} />
      <Route path="/konsulen/laporan" element={<KonsulenReportPage />} />

      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
    </DataProvider>
    </AuthProvider>
  )
}
