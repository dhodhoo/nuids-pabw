// Halaman eskalasi untuk Kader:
// 1) EscalationFormPage   : isi catatan klinis lalu kirim ke Konsulen (SD-06.1)
// 2) AlreadySubmitted     : pengajuan sudah pernah ada -> cegah duplikasi (SD-06.2)
// 3) EscalationSentPage   : status "Menunggu Telaah" setelah terkirim (SD-06.3)

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, Info, TriangleAlert } from 'lucide-react'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { childById, escalationOf, latestVisit } from '../../data'

// Label dan warna lencana untuk status eskalasi.
const STATUS_LABEL = { 'menunggu-telaah': 'Menunggu Telaah', 'dalam-telaah': 'Dalam Telaah', selesai: 'Selesai' }
const STATUS_WARNA = { 'menunggu-telaah': 'warn', 'dalam-telaah': 'info', selesai: 'ok' } as const

/** SD-06.1 Form ajukan eskalasi */
export function EscalationFormPage() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const child = childById(childId ?? '')
  const visit = child ? latestVisit(child) : undefined
  const existing = child ? escalationOf(child.id) : undefined

  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  if (!child || !visit) {
    return (
      <KaderLayout title="Ajukan eskalasi" back="/kader/antrean">
        <p className="h3">Belum ada pengukuran untuk dieskalasi</p>
        <p className="sub">Catat pengukuran terlebih dahulu.</p>
      </KaderLayout>
    )
  }

  // Jalur alt SD-06: sudah pernah diajukan -> cegah duplikasi
  if (existing) {
    return <AlreadySubmitted escalationId={existing.id} childId={child.id} />
  }

  function submit() {
    if (note.trim().length < 10) {
      setError('Tulis catatan klinis minimal 10 karakter agar Konsulen punya konteks.')
      return
    }
    navigate('/kader/eskalasi/terkirim')
  }

  return (
    <KaderLayout
      title="Ajukan eskalasi"
      back={`/kader/hasil/${child.id}`}
      action={
        <>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Batal
          </Button>
          <Button onClick={submit}>Kirim ke Konsulen</Button>
        </>
      }
    >
      <div className="form-column">
        <ChildCard child={child} compact />

        <div
          className={
            'alertbanner' +
            (visit.alert === 'pemantauan' ? ' alertbanner--warn' : '') +
            (visit.alert === 'aman' ? ' alertbanner--info' : '')
          }
        >
          <div>
            <StatusBadge
              label={visit.alertLabel}
              status={visit.alert === 'konsultasi' ? 'danger' : visit.alert === 'pemantauan' ? 'warn' : 'ok'}
            />
          </div>
          <p style={{ fontSize: 14, fontWeight: 600 }}>
            {child.name} · {child.age}
          </p>
          <p className="sub" style={{ color: 'inherit' }}>
            {visit.indices.map((i) => `${i.label} ${i.z}`).join(' · ')}
          </p>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="note">
            Catatan klinis untuk Konsulen
          </label>
          <div className={'field__control' + (error ? ' field__control--error' : '')}>
            <textarea
              id="note"
              rows={4}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Kondisi anak, keluhan, perubahan berat, dan hal lain yang perlu diketahui Konsulen"
            />
          </div>
          <div className="row row--between">
            {error ? (
              <p className="field__error" role="alert">
                {error}
              </p>
            ) : (
              <p className="field__helper">Minimal 10 karakter.</p>
            )}
            <p className="field__helper">{note.length} / 300</p>
          </div>
        </div>

        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Riwayat kunjungan yang disertakan
        </h2>
        <div className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">BB</th>
                  <th scope="col">TB</th>
                </tr>
              </thead>
              <tbody>
                {child.visits.map((v) => (
                  <tr key={v.id}>
                    <td>{v.date}</td>
                    <td>{v.weightKg} kg</td>
                    <td>{v.heightCm} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sub" style={{ marginTop: 12 }}>
            {child.visits.length} kunjungan disertakan. Tidak dapat diubah setelah dikirim.
          </p>
        </div>

        <p className="sub">
          Konsulen akan menerima notifikasi dan menelaah kasus ini. Orang tua dapat melihat status pengajuan.
        </p>
      </div>
    </KaderLayout>
  )
}

/** SD-06.2 Sudah pernah diajukan: duplikasi dicegah */
function AlreadySubmitted({ escalationId, childId }: { escalationId: string; childId: string }) {
  const navigate = useNavigate()
  const child = childById(childId)
  const escalation = child ? escalationOf(child.id) : undefined
  if (!child || !escalation) return null

  return (
    <KaderLayout
      title="Ajukan eskalasi"
      back={`/kader/hasil/${child.id}`}
      action={<Button disabled>Ajukan eskalasi</Button>}
    >
      <div className="form-column">
        <ChildCard child={child} compact />

        <div className="callout callout--warn">
          <TriangleAlert size={18} className="callout__icon" aria-hidden="true" />
          <div>
            <strong style={{ display: 'block' }}>Pengajuan sudah pernah dikirim</strong>
            <span>
              Kasus ini sudah masuk antrean Konsulen sejak {escalation.submittedAt}. Pengajuan kedua tidak dibuat agar
              tidak ada duplikasi.
            </span>
          </div>
        </div>

        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Status pengajuan
        </h2>
        <section className="card" aria-label="Status pengajuan">
          <dl style={{ margin: 0 }}>
            <div className="row row--between" style={{ padding: '10px 0' }}>
              <dt className="sub">ID Kasus</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {escalationId}
              </dd>
            </div>
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Diajukan</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {escalation.submittedAt} · Kader {escalation.submittedBy}
              </dd>
            </div>
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Diterima</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {escalation.startedAt ? escalation.startedAt : 'Belum ditelaah'}
              </dd>
            </div>
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Status</dt>
              <dd style={{ margin: 0 }}>
                <StatusBadge label={STATUS_LABEL[escalation.status]} status={STATUS_WARNA[escalation.status]} size="sm" />
              </dd>
            </div>
            <div style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Catatan klinis</dt>
              <dd className="body-sm" style={{ margin: '4px 0 0' }}>
                {escalation.clinicalNote}
              </dd>
            </div>
          </dl>
        </section>

        <Button variant="secondary" block onClick={() => navigate(`/kader/hasil/${child.id}`)}>
          Lihat hasil pertumbuhan
        </Button>

        <div className="callout callout--info">
          <Info size={18} className="callout__icon" aria-hidden="true" />
          <span>Anda akan mendapat notifikasi saat Konsulen mulai menelaah.</span>
        </div>
      </div>
    </KaderLayout>
  )
}

/** SD-06.3 Pengajuan terkirim: Menunggu Telaah */
export function EscalationSentPage() {
  const navigate = useNavigate()
  const [toast, setToast] = useState(true)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(false), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  // Data contoh: eskalasi terbaru untuk Aisyah.
  const child = childById('c1')!
  const escalation = escalationOf('c1')!
  const visit = latestVisit(child)

  return (
    <KaderLayout
      title="Status eskalasi"
      back="/kader/antrean"
      action={<Button onClick={() => navigate('/kader/antrean')}>Selesai</Button>}
    >
      <div className="form-column">
        <div className="callout callout--ok">
          <Check size={18} className="callout__icon" aria-hidden="true" />
          <div>
            <strong style={{ display: 'block' }}>Kasus masuk antrean telaah</strong>
            <span>Notifikasi eskalasi sudah dikirim ke Konsulen.</span>
          </div>
        </div>

        <section className="card" aria-label="Status eskalasi">
          <div className="row row--between" style={{ marginBottom: 4 }}>
            <span className="body-sm" style={{ fontWeight: 600 }}>
              {escalation.id}
            </span>
            <StatusBadge label={STATUS_LABEL[escalation.status]} status={STATUS_WARNA[escalation.status]} size="sm" />
          </div>
          <p className="sub">
            {child.name} · {child.age} · Ibu {child.motherName}
          </p>

          <ol className="timeline" style={{ marginTop: 16, listStyle: 'none', padding: 0 }}>
            <li className="timeline__item">
              <span className="timeline__dot timeline__dot--on" aria-hidden="true" />
              <div>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  Diajukan Kader
                </p>
                <p className="sub">{escalation.submittedAt} · {escalation.submittedBy}</p>
              </div>
            </li>
            <li className="timeline__item">
              <span className="timeline__dot timeline__dot--warn" aria-hidden="true" />
              <div>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  Notifikasi terkirim ke Konsulen
                </p>
                <p className="sub">{escalation.submittedAt} · dalam aplikasi</p>
              </div>
            </li>
            <li className="timeline__item">
              <span className="timeline__dot" aria-hidden="true" />
              <div>
                <p className="body-sm" style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                  Menunggu Telaah
                </p>
                <p className="sub">Konsulen belum membuka kasus</p>
              </div>
            </li>
          </ol>
        </section>

        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Kunjungan dan hasil ukur yang disertakan
        </h2>
        <section className="card" aria-label="Kunjungan disertakan">
          <div className="row row--between">
            <span className="body-sm">{visit.date}</span>
            <span className="body-sm" style={{ fontWeight: 600 }}>
              {visit.weightKg} kg · {visit.heightCm} cm
            </span>
          </div>
          <p className="sub" style={{ marginTop: 6 }}>
            {child.visits.length} kunjungan disertakan pada catatan klinis
          </p>
          <button
            type="button"
            className="link"
            style={{ marginTop: 8 }}
            onClick={() => navigate(`/kader/hasil/${child.id}`)}
          >
            Lihat hasil pertumbuhan
          </button>
        </section>

        <p className="sub">Orang tua dapat memantau status ini di halaman anak.</p>
      </div>

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          <Check size={18} aria-hidden="true" style={{ color: 'var(--ok-bg)' }} />
          Eskalasi diajukan ke Konsulen
        </div>
      ) : null}
    </KaderLayout>
  )
}
