// Halaman eskalasi untuk Kader:
// 1) EscalationFormPage   : isi catatan klinis lalu kirim ke Konsulen (SD-06.1)
// 2) AlreadySubmitted     : pengajuan sudah pernah ada -> cegah duplikasi (SD-06.2)
// 3) EscalationSentPage   : status "Menunggu Telaah" setelah terkirim (SD-06.3)

import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Check, Info, TriangleAlert } from 'lucide-react'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, formatDateTime, formatDecimal, formatSigned } from '../../lib/format'
import { escalationLabel, escalationStatus } from '../../lib/status'
import { useStore } from '../../lib/store'
import { ageInMonths } from '../../lib/zscore'

function ageText(birthDate: string): string {
  const m = ageInMonths(birthDate, new Date())
  if (m < 12) return `${m} bulan`
  const y = Math.floor(m / 12)
  const r = m % 12
  return r ? `${y} tahun ${r} bulan` : `${y} tahun`
}

/** SD-06.1 Form ajukan eskalasi */
export function EscalationFormPage() {
  const { childId = '' } = useParams()
  const navigate = useNavigate()
  const { childById, latestVisitOf, escalationFor, addEscalation, visitsOf } = useStore()
  const child = childById(childId)
  const visit = child ? latestVisitOf(child.id) : undefined
  const existing = visit ? escalationFor(visit.id) : undefined

  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const history = child ? visitsOf(child.id) : []

  if (!child || !visit) {
    return (
      <KaderLayout title="Ajukan eskalasi" back="/kader/antrean">
        <p className="h3">Belum ada pengukuran untuk dieskalasi</p>
        <p className="sub">Catat pengukuran terlebih dahulu.</p>
      </KaderLayout>
    )
  }

  // Jalur alt SD-06: sudah pernah diajukan → cegah duplikasi
  if (existing) {
    return <AlreadySubmitted escalationId={existing.id} childId={child.id} />
  }

  const submit = () => {
    const trimmed = note.trim()
    if (trimmed.length < 10) {
      setError('Tulis catatan klinis minimal 10 karakter agar Konsulen punya konteks.')
      return
    }
    setError('')
    setSending(true)
    const { escalation } = addEscalation({ childId: child.id, visitId: visit.id, clinicalNote: trimmed })
    window.setTimeout(() => {
      navigate('/kader/eskalasi/terkirim', { replace: true, state: { escalationId: escalation.id } })
    }, 250)
  }

  return (
    <KaderLayout
      title="Ajukan eskalasi"
      back={`/kader/hasil/${visit.id}`}
      action={
        <>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Batal
          </Button>
          <Button onClick={submit} loading={sending} loadingLabel="Mengirim…">
            Kirim ke Konsulen
          </Button>
        </>
      }
    >
      <div className="form-column">
        <ChildCard child={child} compact />

        <div className="alertbanner">
          <div>
            <StatusBadge label={visit.result.alertLabel} status="danger" />
          </div>
          <p style={{ fontSize: 14, fontWeight: 600 }}>
            {child.name} · {ageText(child.birthDate)}
          </p>
          <p className="sub" style={{ color: 'inherit' }}>
            {visit.result.indices.map((i) => `${i.label} ${formatSigned(i.z)} SD`).join(' · ')}
          </p>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="note">
            Catatan klinis untuk Konsulen
          </label>
          <div className={`field__control${error ? ' field__control--error' : ''}`}>
            <textarea
              id="note"
              rows={4}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Kondisi anak, keluhan, perubahan berat, dan hal lain yang perlu diketahui Konsulen"
              aria-describedby="note-help"
            />
          </div>
          <div className="row row--between">
            {error ? (
              <p className="field__error" role="alert">
                {error}
              </p>
            ) : (
              <p className="field__helper" id="note-help">
                Minimal 10 karakter.
              </p>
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
              <caption className="sr-only">Riwayat kunjungan yang disertakan</caption>
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">BB</th>
                  <th scope="col">TB</th>
                </tr>
              </thead>
              <tbody>
                {history.map((v) => (
                  <tr key={v.id}>
                    <td>{formatDate(v.date)}</td>
                    <td>{formatDecimal(v.weightKg)} kg</td>
                    <td>{v.heightCm} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sub" style={{ marginTop: 12 }}>
            {history.length} kunjungan disertakan. Tidak dapat diubah setelah dikirim.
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
  const { state, childById } = useStore()
  const escalation = state.escalations.find((e) => e.id === escalationId)
  const child = childById(childId)
  if (!escalation || !child) return null
  const visit = state.visits.find((v) => v.id === escalation.visitId)

  return (
    <KaderLayout
      title="Ajukan eskalasi"
      back={`/kader/hasil/${escalation.visitId}`}
      action={<Button disabled>Ajukan eskalasi</Button>}
    >
      <div className="form-column">
        <ChildCard child={child} compact />

        <div className="callout callout--warn">
          <TriangleAlert size={18} className="callout__icon" aria-hidden="true" />
          <div>
            <strong style={{ display: 'block' }}>Pengajuan sudah pernah dikirim</strong>
            <span>
              Kasus ini sudah masuk antrean Konsulen sejak {formatDateTime(escalation.submittedAt)}. Pengajuan kedua
              tidak dibuat agar tidak ada duplikasi.
            </span>
          </div>
        </div>

        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Status pengajuan
        </h2>
        <section className="card" aria-label="Status pengajuan">
          <dl style={{ margin: 0 }}>
            {[
              ['ID Kasus', escalation.id],
              ['Diajukan', `${formatDateTime(escalation.submittedAt)} · Kader ${escalation.submittedBy}`],
              ['Diterima', escalation.startedAt ? formatDateTime(escalation.startedAt) : 'Belum ditelaah'],
            ].map(([k, v], i) => (
              <div
                key={k}
                className="row row--between"
                style={{ padding: '10px 0', borderTop: i === 0 ? undefined : '1px solid var(--border)' }}
              >
                <dt className="sub">{k}</dt>
                <dd className="body-sm" style={{ margin: 0, fontWeight: 600, textAlign: 'right' }}>
                  {v}
                </dd>
              </div>
            ))}
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Status</dt>
              <dd style={{ margin: 0 }}>
                <StatusBadge
                  label={escalationLabel(escalation.status)}
                  status={escalationStatus(escalation.status)}
                  size="sm"
                />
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

        {visit ? (
          <Button variant="secondary" block onClick={() => navigate(`/kader/hasil/${visit.id}`)}>
            Lihat hasil pertumbuhan
          </Button>
        ) : null}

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
  const location = useLocation()
  const { state, childById, visitsOf } = useStore()
  const passed = (location.state as { escalationId?: string } | null)?.escalationId
  const escalation = state.escalations.find((e) => e.id === passed) ?? state.escalations[0]
  const child = escalation ? childById(escalation.childId) : undefined
  const visit = escalation ? state.visits.find((v) => v.id === escalation.visitId) : undefined
  const [toast, setToast] = useState(true)

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(false), 3500)
    return () => window.clearTimeout(t)
  }, [toast])

  if (!escalation || !child || !visit) {
    return (
      <KaderLayout title="Status eskalasi" back="/kader/antrean">
        <p className="h3">Belum ada eskalasi</p>
        <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </Button>
      </KaderLayout>
    )
  }

  const history = visitsOf(child.id)
  const timeline: { title: string; meta: string; dot: 'on' | 'warn' | '' }[] = [
    {
      title: 'Diajukan Kader',
      meta: `${formatDateTime(escalation.submittedAt)} · ${escalation.submittedBy}`,
      dot: 'on',
    },
    {
      title: 'Notifikasi terkirim ke Konsulen',
      meta: `${formatDateTime(escalation.submittedAt)} · dalam aplikasi`,
      dot: 'warn',
    },
  ]
  if (escalation.startedAt) {
    timeline.push({
      title: 'Dalam Telaah',
      meta: `${formatDateTime(escalation.startedAt)} · ${escalation.startedBy ?? 'Konsulen'}`,
      dot: 'on',
    })
  } else {
    timeline.push({ title: 'Menunggu Telaah', meta: 'Konsulen belum membuka kasus', dot: '' })
  }

  return (
    <KaderLayout title="Status eskalasi" back="/kader/antrean" action={<Button onClick={() => navigate('/kader/antrean')}>Selesai</Button>}>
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
            <StatusBadge
              label={escalationLabel(escalation.status)}
              status={escalationStatus(escalation.status)}
              size="sm"
            />
          </div>
          <p className="sub">
            {child.name} · {ageText(child.birthDate)} · Ibu {child.motherName}
          </p>

          <ol className="timeline" style={{ marginTop: 16, listStyle: 'none', padding: 0 }}>
            {timeline.map((t) => (
              <li key={t.title} className="timeline__item">
                <span
                  className={`timeline__dot${t.dot === 'on' ? ' timeline__dot--on' : t.dot === 'warn' ? ' timeline__dot--warn' : ''}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="body-sm" style={{ fontWeight: 600, color: t.dot ? undefined : 'var(--text-muted)' }}>
                    {t.title}
                  </p>
                  <p className="sub">{t.meta}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Kunjungan dan hasil ukur yang disertakan
        </h2>
        <section className="card" aria-label="Kunjungan disertakan">
          <div className="row row--between">
            <span className="body-sm">{formatDate(visit.date)}</span>
            <span className="body-sm" style={{ fontWeight: 600 }}>
              {formatDecimal(visit.weightKg)} kg · {visit.heightCm} cm
            </span>
          </div>
          <p className="sub" style={{ marginTop: 6 }}>
            {history.length} kunjungan disertakan pada catatan klinis
          </p>
          <button
            type="button"
            className="link"
            style={{ marginTop: 8 }}
            onClick={() => navigate(`/kader/hasil/${visit.id}`)}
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
