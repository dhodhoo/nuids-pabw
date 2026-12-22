import { Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './lib/store'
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

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/kader/antrean" replace />} />

        {/* Kader Posyandu — SD-03 & SD-06 */}
        <Route path="/kader/antrean" element={<QueuePage />} />
        <Route path="/kader/anak" element={<ChildrenPage />} />
        <Route path="/kader/sinkron" element={<SyncPage />} />
        <Route path="/kader/kunjungan/:childId" element={<VisitStep1Page />} />
        <Route path="/kader/kunjungan/:childId/kondisi" element={<VisitStep2Page />} />
        <Route path="/kader/kunjungan/:childId/tinjau" element={<VisitStep3Page />} />
        <Route path="/kader/hasil/:visitId" element={<ResultPage />} />
        <Route path="/kader/eskalasi/:childId" element={<EscalationFormPage />} />
        <Route path="/kader/eskalasi/terkirim" element={<EscalationSentPage />} />
        <Route path="/kader/notifikasi" element={<NotificationsPage />} />

        {/* Konsulen — SD-06 antrean telaah */}
        <Route path="/konsulen" element={<Navigate to="/konsulen/tinjauan" replace />} />
        <Route path="/konsulen/tinjauan" element={<ReviewQueuePage />} />
        <Route path="/konsulen/anak" element={<KonsulenChildrenPage />} />
        <Route path="/konsulen/laporan" element={<KonsulenReportPage />} />

        <Route path="*" element={<Navigate to="/kader/antrean" replace />} />
      </Routes>
    </StoreProvider>
  )
}
