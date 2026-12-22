// Halaman untuk Konsulen:
// - ReviewQueuePage       : antrean eskalasi + panel telaah (SD-06.4 & SD-06.5)
// - KonsulenChildrenPage  : daftar anak di Posyandu binaan
// - KonsulenReportPage    : ringkasan cakupan & sebaran Growth Alert

import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Bell, FileText, LayoutDashboard, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../components/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, formatDateTime, formatDecimal, formatSigned, initials } from '../../lib/format'
import { alertStatus, escalationLabel, escalationStatus, indexColor } from '../../lib/status'
import { useStore } from '../../lib/store'
import type { Escalation, Visit } from '../../lib/types'

const NAV = [
  { to: '/konsulen/tinjauan', label: 'Tinjauan', Icon: LayoutDashboard },
  { to: '/konsulen/anak', label: 'Anak', Icon: Users },
  { to: '/konsulen/laporan', label: 'Laporan', Icon: FileText },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">
          N
        </span>
        <span className="h3">Nuids</span>
      </div>
      <p className="sidebar__role">Konsulen</p>
      <nav className="sidebar__nav" aria-label="Navigasi konsulen">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className="sidebar__item">
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <span className="avatar avatar--sm" aria-hidden="true">
          R
        </span>
        <div>
          <p className="body-sm" style={{ fontWeight: 600 }}>
            dr. Ratna Sari
          </p>
          <p className="sub">Konsulen · SIP 1102</p>
        </div>
      </div>
    </aside>
  )
}

export function KonsulenShell({ title, children }: { title: string; children: ReactNode }) {
  const { state } = useStore()
  const unread = state.notifications.filter((n) => n.audience === 'konsulen' && !n.read).length
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <header className="topbar">
          <span className="body-sm muted grow">{title}</span>
          <button type="button" className="iconbtn" aria-label="Notifikasi" style={{ position: 'relative' }}>
            <Bell size={20} aria-hidden="true" />
            {unread ? (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: 'var(--danger-fg)',
                }}
              />
            ) : null}
          </button>
        </header>
        <nav className="konsulen-nav" aria-label="Navigasi konsulen">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className="konsulen-nav__item">
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="content">{children}</div>
      </div>
    </div>
  )
}

/** SD-06.4 & SD-06.5 Antrean telaah Konsulen */
export function ReviewQueuePage() {
  const { state, childById, startReview } = useStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState<'eskalasi' | 'validasi'>('eskalasi')

  // Urutkan eskalasi dari yang paling baru diajukan.
  const escalations = [...state.escalations].sort((a, b) =>
    b.submittedAt.localeCompare(a.submittedAt),
  )
  const selected: Escalation | undefined =
    escalations.find((e) => e.id === selectedId) ?? escalations[0]

  const [reviewing, setReviewing] = useState(false)

  const child = selected ? childById(selected.childId) : undefined
  const visit = selected ? state.visits.find((v) => v.id === selected.visitId) : undefined
  const history: Visit[] = child
    ? state.visits
        .filter((v) => v.childId === child.id && v.id !== visit?.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : []

  const waiting = escalations.filter((e) => e.status === 'menunggu-telaah').length

  const onStart = () => {
    if (!selected) return
    setReviewing(true)
    window.setTimeout(() => {
      startReview(selected.id)
      setReviewing(false)
    }, 300)
  }

  return (
    <KonsulenShell title="Tinjauan">
      <div>
        <h1 className="h1">Tinjauan</h1>
        <p className="sub">Antrean eskalasi dan validasi rekomendasi pada Posyandu binaan Anda.</p>
      </div>

      <div className="tabs" role="tablist" aria-label="Jenis antrean">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'eskalasi'}
          className="tabs__btn"
          onClick={() => setTab('eskalasi')}
        >
          Eskalasi ({waiting})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'validasi'}
          className="tabs__btn"
          onClick={() => setTab('validasi')}
        >
          Validasi (0)
        </button>
      </div>

      {tab === 'validasi' ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p className="h3">Belum ada draf rekomendasi</p>
          <p className="sub" style={{ marginTop: 4 }}>
            Draf Rekomendasi Gizi dari Kader akan muncul di sini untuk ditelaah.
          </p>
        </div>
      ) : (
        <div className="review">
          <div className="queue" aria-label="Antrean kasus eskalasi">
            {escalations.length === 0 ? (
              <div className="card">
                <p className="h3">Belum ada kasus eskalasi</p>
                <p className="sub" style={{ marginTop: 4 }}>
                  Kasus dengan Growth Alert Perlu Konsultasi akan masuk ke antrean ini.
                </p>
              </div>
            ) : null}
            {escalations.map((e) => {
              const c = childById(e.childId)
              const v = state.visits.find((x) => x.id === e.visitId)
              if (!c) return null
              return (
                <button
                  key={e.id}
                  type="button"
                  className="queue__row"
                  aria-current={selected?.id === e.id ? 'true' : undefined}
                  onClick={() => setSelectedId(e.id)}
                >
                  <span className={`avatar avatar--${v?.result.alert === 'konsultasi' ? 'danger' : 'warn'}`} aria-hidden="true">
                    {initials(c.name)}
                  </span>
                  <span className="grow">
                    <span className="row row--between" style={{ alignItems: 'flex-start' }}>
                      <span className="childcard__name">{c.name}</span>
                      <StatusBadge
                        label={escalationLabel(e.status)}
                        status={escalationStatus(e.status)}
                        size="sm"
                      />
                    </span>
                    <span className="childcard__meta" style={{ display: 'block' }}>
                      {c.name.split(' ')[0]} · {v?.result.alertLabel ?? 'Perlu Konsultasi'}
                    </span>
                    <span className="childcard__meta" style={{ display: 'block' }}>
                      {e.id} ·{' '}
                      {e.status === 'menunggu-telaah'
                        ? `Diajukan ${formatDateTime(e.submittedAt)}`
                        : `Diambil Konsulen ${formatDateTime(e.startedAt ?? e.submittedAt)}`}
                    </span>
                  </span>
                </button>
              )
            })}
            <p className="sub">
              {escalations.length} kasus · {waiting} menunggu telaah
            </p>
          </div>

          {selected && child && visit ? (
            <section className="panel" aria-label="Panel telaah kasus">
              <div className="panel__head">
                <div>
                  <h2 className="h2">{child.name}</h2>
                  <p className="sub">
                    {formatAge(child.birthDate)} · Ibu {child.motherName} · {child.posyandu}
                  </p>
                  <div className="row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                    <StatusBadge
                      label={escalationLabel(selected.status)}
                      status={escalationStatus(selected.status)}
                      size="sm"
                    />
                    <span className="sub">
                      {selected.id} · Diajukan {formatDateTime(selected.submittedAt)}
                    </span>
                  </div>
                </div>
                {selected.status === 'menunggu-telaah' ? (
                  <Button onClick={onStart} loading={reviewing} loadingLabel="Memulai…">
                    Mulai telaah
                  </Button>
                ) : null}
              </div>

              {selected.status === 'menunggu-telaah' ? (
                <div className="callout callout--warn">
                  <span className="callout__icon" aria-hidden="true">
                    !
                  </span>
                  <span>
                    Kasus baru masuk antrean. Mulai telaah untuk mengubah status menjadi Dalam Telaah dan mencatat
                    verifikasi hasil ukur.
                  </span>
                </div>
              ) : (
                <div className="callout callout--info">
                  <span className="callout__icon" aria-hidden="true">
                    i
                  </span>
                  <span>
                    Kasus sedang ditelaah Konsulen sejak {formatDateTime(selected.startedAt ?? selected.submittedAt)}.
                    Kader dan orang tua sudah menerima notifikasi perubahan status.
                  </span>
                </div>
              )}

              <div className="panel__section">
                <div className="row row--between">
                  <h3 className="body-sm" style={{ fontWeight: 600 }}>
                    Hasil ukur terakhir
                  </h3>
                  <span className="sub">
                    {formatDate(visit.date)} · {formatDecimal(visit.weightKg)} kg · {visit.heightCm} cm
                  </span>
                </div>
                {visit.result.indices.map((idx) => (
                  <div key={idx.key} className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="row" style={{ gap: 16 }}>
                      <span className="sub" style={{ fontWeight: 600, width: 52 }}>
                        {idx.label}
                      </span>
                      <StatusBadge label={idx.category} status={idx.status} size="sm" />
                    </span>
                    <span className="body-sm" style={{ fontWeight: 600, color: indexColor(idx.status) }}>
                      {formatSigned(idx.z)} SD
                    </span>
                  </div>
                ))}
              </div>

              <div className="panel__section">
                <h3 className="body-sm" style={{ fontWeight: 600 }}>
                  Catatan klinis Kader
                </h3>
                <p className="body-sm">{selected.clinicalNote}</p>
                {visit.notes ? <p className="sub">Catatan kunjungan: {visit.notes}</p> : null}
              </div>

              <div className="panel__section">
                <div className="row row--between">
                  <h3 className="body-sm" style={{ fontWeight: 600 }}>
                    Riwayat kunjungan
                  </h3>
                  <span className="sub">{history.length} kunjungan sebelumnya</span>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <caption className="sr-only">Riwayat kunjungan sebelum hasil ukur terakhir</caption>
                    <thead>
                      <tr>
                        <th scope="col">Tanggal</th>
                        <th scope="col">BB</th>
                        <th scope="col">TB</th>
                        <th scope="col">BB/U</th>
                        <th scope="col">TB/U</th>
                        <th scope="col">Alert</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h) => (
                        <tr key={h.id}>
                          <td>{formatDate(h.date)}</td>
                          <td>{formatDecimal(h.weightKg)} kg</td>
                          <td>{h.heightCm} cm</td>
                          <td>{formatSigned(h.result.indices[0].z)}</td>
                          <td>{formatSigned(h.result.indices[1].z)}</td>
                          <td>
                            <StatusBadge
                              label={h.result.alertLabel}
                              status={alertStatus(h.result.alert)}
                              size="sm"
                            />
                          </td>
                        </tr>
                      ))}
                      {history.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="sub">
                            Belum ada kunjungan sebelumnya.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      )}
    </KonsulenShell>
  )
}

function formatAge(birthDate: string): string {
  const b = new Date(birthDate)
  const d = new Date()
  let m = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth())
  if (d.getDate() < b.getDate()) m -= 1
  m = Math.max(0, m)
  return m < 12 ? `${m} bulan` : `${Math.floor(m / 12)} tahun ${m % 12} bulan`.trim()
}

export function KonsulenChildrenPage() {
  const { state, latestVisitOf, latestEscalationOf } = useStore()
  const navigate = useNavigate()
  return (
    <KonsulenShell title="Anak">
      <div>
        <h1 className="h1">Anak</h1>
        <p className="sub">Daftar anak pada Posyandu binaan Anda.</p>
      </div>
      <div className="stack">
        {state.children.map((c) => {
          const v = latestVisitOf(c.id)
          const e = latestEscalationOf(c.id)
          return (
            <button
              key={c.id}
              type="button"
              className="queue__row"
              onClick={() => navigate(`/konsulen/tinjauan`)}
              style={{ alignItems: 'center' }}
            >
              <span className="avatar" aria-hidden="true">
                {initials(c.name)}
              </span>
              <span className="grow">
                <span className="childcard__name">{c.name}</span>
                <span className="childcard__meta" style={{ display: 'block' }}>
                  {formatAge(c.birthDate)} · Ibu {c.motherName} · {c.posyandu}
                </span>
                {v ? (
                  <span className="childcard__meta" style={{ display: 'block' }}>
                    Ukur terakhir {formatDate(v.date)} · {e ? `Eskalasi ${e.id}` : 'Belum dieskalasi'}
                  </span>
                ) : null}
              </span>
              {v ? (
                <StatusBadge label={v.result.alertLabel} status={alertStatus(v.result.alert)} size="sm" />
              ) : null}
            </button>
          )
        })}
      </div>
    </KonsulenShell>
  )
}

export function KonsulenReportPage() {
  const { state } = useStore()
  const total = state.children.length
  const visitsThisMonth = state.visits.filter((v) => new Date(v.date).getMonth() === new Date().getMonth()).length
  const alerts = state.visits.reduce<Record<string, number>>((acc, v) => {
    acc[v.result.alert] = (acc[v.result.alert] ?? 0) + 1
    return acc
  }, {})

  return (
    <KonsulenShell title="Laporan">
      <div>
        <h1 className="h1">Laporan</h1>
        <p className="sub">Ringkasan cakupan penimbangan dan status gizi Posyandu binaan.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {[
          ['Anak terdaftar', total],
          ['Kunjungan bulan ini', visitsThisMonth],
          ['Perlu Konsultasi', alerts.konsultasi ?? 0],
          ['Perlu Pemantauan', alerts.pemantauan ?? 0],
        ].map(([label, value]) => (
          <div key={label} className="card">
            <p className="sub">{label}</p>
            <p className="h1" style={{ marginTop: 4 }}>
              {value}
            </p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Sebaran Growth Alert
        </h2>
        <table className="table" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th scope="col">Alert</th>
              <th scope="col">Jumlah kunjungan</th>
            </tr>
          </thead>
          <tbody>
            {(['aman', 'pemantauan', 'konsultasi'] as const).map((k) => (
              <tr key={k}>
                <td>
                    <StatusBadge
                      label={k === 'aman' ? 'Aman' : k === 'pemantauan' ? 'Perlu Pemantauan' : 'Perlu Konsultasi'}
                      status={alertStatus(k)}
                      size="sm"
                    />
                </td>
                <td>{alerts[k] ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </KonsulenShell>
  )
}
