// Halaman "Hasil pertumbuhan": menampilkan 3 z-score, Growth Alert,
// grafik pertumbuhan, dan tombol untuk mengajukan eskalasi ke Konsulen.

import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Check, Info, TriangleAlert } from 'lucide-react'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { GrowthChart } from '../../components/GrowthChart'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, formatDecimal, formatSigned } from '../../lib/format'
import { alertStatus, indexColor } from '../../lib/status'
import { useStore } from '../../lib/store'
import { ageInMonths } from '../../lib/zscore'
import type { StatusToken, Visit } from '../../lib/types'

const ALERT_COPY: Record<Visit['result']['alert'], string> = {
  aman: 'Berat dan tinggi anak sesuai perkiraan umurnya. Lanjutkan pemantauan rutin.',
  pemantauan: 'Ada indeks yang perlu dipantau. Berikan saran gizi dan periksa lagi bulan depan.',
  konsultasi: 'Ada indeks di bawah −3 SD atau di atas +3 SD. Kasus ini perlu dieskalasi ke Konsulen hari ini.',
}

const NEXT_STEP_COPY: Record<Visit['result']['alert'], string> = {
  aman: 'Lanjutkan pemantauan rutin bulan depan.',
  pemantauan: 'Berikan saran gizi dan jadwalkan pengukuran ulang bulan depan.',
  konsultasi: 'Eskalasi kasus ini ke Konsulen hari ini agar hasil ukur diverifikasi.',
}

const STATUS_ICON: Record<StatusToken, typeof Check> = {
  ok: Check,
  warn: Info,
  danger: TriangleAlert,
  over: TriangleAlert,
}

export function ResultPage() {
  const { visitId = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { state, childById, visitsOf, escalationFor } = useStore()

  const visit = state.visits.find((v) => v.id === visitId)
  const child = visit ? childById(visit.childId) : undefined
  const [toast, setToast] = useState<boolean>(Boolean((location.state as { justSaved?: boolean } | null)?.justSaved))
  const [showTable, setShowTable] = useState(false)

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(false), 3200)
    return () => window.clearTimeout(t)
  }, [toast])

  if (!visit || !child) {
    return (
      <KaderLayout title="Hasil pertumbuhan" back="/kader/antrean">
        <p className="h3">Hasil pengukuran tidak ditemukan</p>
        <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </Button>
      </KaderLayout>
    )
  }

  const escalation = escalationFor(visit.id)
  const history = visitsOf(child.id)
  const chartPoints = [...history]
    .reverse()
    .map((v) => ({ age: ageInMonths(child.birthDate, v.date), weight: v.weightKg }))
  const age = ageInMonths(child.birthDate, visit.date)
  const needsEscalation = visit.result.needsEscalation && !escalation
  const escalate = () => navigate(`/kader/eskalasi/${child.id}`)

  return (
    <KaderLayout title="Hasil pertumbuhan" back="/kader/antrean">
      <div className="result-column">
        <ChildCard child={child} compact meta={`Diukur ${formatDate(visit.date)}`} />

        <div
          className={`alertbanner${visit.result.alert === 'pemantauan' ? ' alertbanner--warn' : ''}${visit.result.alert === 'aman' ? ' alertbanner--info' : ''}`}
        >
          <div>
            <StatusBadge label={visit.result.alertLabel} status={alertStatus(visit.result.alert)} />
          </div>
          <p style={{ fontSize: 14, lineHeight: '20px' }}>{ALERT_COPY[visit.result.alert]}</p>
        </div>

        <div className="result-grid">
          <section className="card" aria-label="Status gizi">
            <div className="row row--between" style={{ marginBottom: 4 }}>
              <h2 className="body-sm" style={{ fontWeight: 600 }}>
                Status gizi
              </h2>
              <span className="sub">Permenkes 2/2020</span>
            </div>
            {visit.result.indices.map((idx) => {
              const Icon = STATUS_ICON[idx.status]
              return (
                <div key={idx.key} className="zrow">
                  <StatusBadge label={idx.category} status={idx.status} />
                  <div className="zrow__meta">
                    <span className="zrow__index">
                      <Icon size={12} strokeWidth={2.4} style={{ verticalAlign: '-1px', marginRight: 4 }} aria-hidden="true" />
                      {idx.label}
                    </span>
                    <span className="zrow__value" style={{ color: indexColor(idx.status) }}>
                      {formatSigned(idx.z)} SD
                    </span>
                  </div>
                </div>
              )
            })}
            <p className="sub" style={{ marginTop: 8 }}>
              Tabel rujukan {visit.result.tableVersion}. Z-score dihitung sistem dari tabel Permenkes No. 2/2020.
            </p>
          </section>

          <section className="card" aria-label="Grafik pertumbuhan">
            <div className="row row--between" style={{ marginBottom: 4 }}>
              <h2 className="body-sm" style={{ fontWeight: 600 }}>
                Grafik pertumbuhan
              </h2>
              <button type="button" className="link" onClick={() => setShowTable((v) => !v)} aria-expanded={showTable}>
                {showTable ? 'Lihat grafik' : 'Lihat tabel'}
              </button>
            </div>
            <p className="sub" style={{ marginBottom: 12 }}>
              Berat badan menurut umur (BB/U) · 0–{Math.max(24, Math.ceil((age + 3) / 6) * 6)} bulan
            </p>
            {showTable ? (
              <div className="table-wrap">
                <table className="table">
                  <caption className="sr-only">Riwayat berat badan menurut umur</caption>
                  <thead>
                    <tr>
                      <th scope="col">Tanggal</th>
                      <th scope="col">Umur</th>
                      <th scope="col">BB</th>
                      <th scope="col">TB</th>
                      <th scope="col">BB/U</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].reverse().map((v) => (
                      <tr key={v.id}>
                        <td>{formatDate(v.date)}</td>
                        <td>{ageInMonths(child.birthDate, v.date)} bln</td>
                        <td>{formatDecimal(v.weightKg)} kg</td>
                        <td>{v.heightCm} cm</td>
                        <td>{formatSigned(v.result.indices[0].z)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <GrowthChart sex={child.sex} ageMonths={age} points={chartPoints} />
            )}
          </section>
        </div>

        <div className="result-followup">
        <h2 className="h3">Langkah berikutnya</h2>
        <p className="body-sm muted">{NEXT_STEP_COPY[visit.result.alert]}</p>

        {needsEscalation ? (
          <section className="card" aria-label="Ajukan eskalasi">
            <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
              <TriangleAlert size={20} color="var(--danger-fg)" aria-hidden="true" style={{ flex: 'none', marginTop: 2 }} />
              <div>
                <h3 className="body-sm" style={{ fontWeight: 600 }}>
                  Ajukan eskalasi ke Konsulen
                </h3>
                <p className="sub">Sertakan catatan klinis dan riwayat kunjungan.</p>
              </div>
            </div>
            <Button block style={{ marginTop: 16 }} onClick={escalate}>
              Ajukan eskalasi
            </Button>
          </section>
        ) : null}

        {escalation ? (
          <section className="card" aria-label="Status eskalasi">
            <h3 className="body-sm" style={{ fontWeight: 600 }}>
              Eskalasi {escalation.id}
            </h3>
            <p className="sub" style={{ marginTop: 4 }}>
              Status: {escalation.status === 'menunggu-telaah' ? 'Menunggu Telaah' : 'Dalam Telaah'} ·{' '}
              {formatDate(escalation.submittedAt)}
            </p>
            <Button variant="secondary" block style={{ marginTop: 12 }} onClick={() => navigate('/kader/eskalasi/terkirim')}>
              Lihat status eskalasi
            </Button>
          </section>
        ) : null}

        <p className="sub">
          Hasil ini bersifat informatif dan bukan diagnosis. Konsulen tetap memverifikasi hasil ukur.
        </p>
        </div>
      </div>

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          <Check size={18} aria-hidden="true" style={{ color: 'var(--ok-bg)' }} />
          Pengukuran disimpan
        </div>
      ) : null}
    </KaderLayout>
  )
}
