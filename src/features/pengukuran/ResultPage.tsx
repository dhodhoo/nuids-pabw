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
import { childById, escalationOf, latestVisit } from '../../data'

// Kalimat penjelasan untuk tiap tingkat Growth Alert.
const ALERT_COPY = {
  aman: 'Berat dan tinggi anak sesuai perkiraan umurnya. Lanjutkan pemantauan rutin.',
  pemantauan: 'Ada indeks yang perlu dipantau. Berikan saran gizi dan periksa lagi bulan depan.',
  konsultasi: 'Ada indeks di bawah −3 SD atau di atas +3 SD. Kasus ini perlu dieskalasi ke Konsulen hari ini.',
}

const NEXT_STEP_COPY = {
  aman: 'Lanjutkan pemantauan rutin bulan depan.',
  pemantauan: 'Berikan saran gizi dan jadwalkan pengukuran ulang bulan depan.',
  konsultasi: 'Eskalasi kasus ini ke Konsulen hari ini agar hasil ukur diverifikasi.',
}

// Ikon kecil di sebelah nama indeks (BB/U, TB/U, BB/TB).
const STATUS_ICON = { ok: Check, warn: Info, danger: TriangleAlert, over: TriangleAlert }

// Warna angka z-score sesuai status.
const STATUS_COLOR = {
  ok: 'var(--ok-fg)',
  warn: 'var(--warn-fg)',
  danger: 'var(--danger-fg)',
  over: 'var(--over-fg)',
}

export function ResultPage() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const child = childById(childId ?? '')
  const visit = child ? latestVisit(child) : undefined

  // Toast "Pengukuran disimpan" muncul kalau datang dari langkah 3.
  const [toast, setToast] = useState(Boolean((location.state as { justSaved?: boolean } | null)?.justSaved))
  const [showTable, setShowTable] = useState(false)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(false), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  if (!child || !visit) {
    return (
      <KaderLayout title="Hasil pertumbuhan" back="/kader/antrean">
        <p className="h3">Hasil pengukuran tidak ditemukan</p>
        <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </Button>
      </KaderLayout>
    )
  }

  const escalation = escalationOf(child.id)
  const needsEscalation = visit.alert === 'konsultasi' && !escalation
  const bannerClass =
    'alertbanner' + (visit.alert === 'pemantauan' ? ' alertbanner--warn' : '') + (visit.alert === 'aman' ? ' alertbanner--info' : '')

  return (
    <KaderLayout title="Hasil pertumbuhan" back="/kader/antrean">
      <div className="result-column">
        <ChildCard child={child} compact meta={`Diukur ${visit.date}`} />

        <div className={bannerClass}>
          <div>
            <StatusBadge label={visit.alertLabel} status={visit.alert === 'konsultasi' ? 'danger' : visit.alert === 'pemantauan' ? 'warn' : 'ok'} />
          </div>
          <p style={{ fontSize: 14, lineHeight: '20px' }}>{ALERT_COPY[visit.alert]}</p>
        </div>

        <div className="result-grid">
          <section className="card" aria-label="Status gizi">
            <div className="row row--between" style={{ marginBottom: 4 }}>
              <h2 className="body-sm" style={{ fontWeight: 600 }}>
                Status gizi
              </h2>
              <span className="sub">Permenkes 2/2020</span>
            </div>
            {visit.indices.map((idx) => {
              const Icon = STATUS_ICON[idx.status]
              return (
                <div key={idx.key} className="zrow">
                  <StatusBadge label={idx.category} status={idx.status} />
                  <div className="zrow__meta">
                    <span className="zrow__index">
                      <Icon size={12} strokeWidth={2.4} style={{ verticalAlign: '-1px', marginRight: 4 }} aria-hidden="true" />
                      {idx.label}
                    </span>
                    <span className="zrow__value" style={{ color: STATUS_COLOR[idx.status] }}>
                      {idx.z}
                    </span>
                  </div>
                </div>
              )
            })}
            <p className="sub" style={{ marginTop: 8 }}>
              Tabel rujukan simulasi-permenkes-2-2020-v1. Z-score dihitung sistem dari tabel Permenkes No. 2/2020.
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
              Berat badan menurut umur (BB/U) · 0–24 bulan
            </p>
            {showTable ? (
              <div className="table-wrap">
                <table className="table">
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
                    {[...child.visits].reverse().map((v) => (
                      <tr key={v.id}>
                        <td>{v.date}</td>
                        <td>{v.age}</td>
                        <td>{v.weightKg} kg</td>
                        <td>{v.heightCm} cm</td>
                        <td>{v.indices[0].z}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <GrowthChart
                sex={child.sex}
                points={child.chartPoints}
                lastAge={visit.age}
                lastWeight={`${visit.weightKg} kg`}
              />
            )}
          </section>
        </div>

        <div className="result-followup">
          <h2 className="h3">Langkah berikutnya</h2>
          <p className="body-sm muted">{NEXT_STEP_COPY[visit.alert]}</p>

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
              <Button block style={{ marginTop: 16 }} onClick={() => navigate(`/kader/eskalasi/${child.id}`)}>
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
                {escalation.submittedAt.split(',')[0]}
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
