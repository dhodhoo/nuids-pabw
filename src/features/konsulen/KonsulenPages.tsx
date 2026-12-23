// Halaman untuk Konsulen:
// - ReviewQueuePage       : antrean eskalasi + panel telaah (SD-06.4 & SD-06.5)
// - KonsulenChildrenPage  : daftar anak di Posyandu binaan
// - KonsulenReportPage    : ringkasan cakupan & sebaran Growth Alert

import { useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { Bell, FileText, LayoutDashboard, Users } from 'lucide-react'
import { Button } from '../../components/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { children, escalations, latestVisit, notifications } from '../../data'

const NAV = [
  { to: '/konsulen/tinjauan', label: 'Tinjauan', Icon: LayoutDashboard },
  { to: '/konsulen/anak', label: 'Anak', Icon: Users },
  { to: '/konsulen/laporan', label: 'Laporan', Icon: FileText },
]

// Label dan warna lencana untuk status eskalasi.
const STATUS_LABEL = { 'menunggu-telaah': 'Menunggu Telaah', 'dalam-telaah': 'Dalam Telaah', selesai: 'Selesai' }
const STATUS_WARNA = { 'menunggu-telaah': 'warn', 'dalam-telaah': 'info', selesai: 'ok' } as const

// Sidebar untuk layar lebar (>= 1024px).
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

// Kerangka halaman Konsulen: sidebar + topbar + tab navigasi untuk layar kecil.
export function KonsulenShell({ title, children }: { title: string; children: ReactNode }) {
  const unread = notifications.filter((n) => n.audience === 'konsulen' && !n.read).length
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <header className="topbar">
          <span className="body-sm muted grow">{title}</span>
          <button type="button" className="iconbtn" aria-label="Notifikasi">
            <Bell size={20} aria-hidden="true" />
            {unread > 0 ? (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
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
  const [selectedId, setSelectedId] = useState(escalations[0].id)
  const [tab, setTab] = useState('eskalasi')
  const [statusTelaah, setStatusTelaah] = useState<string[]>([]) // id yang sudah "Dalam Telaah"

  const selected = escalations.find((e) => e.id === selectedId) ?? escalations[0]
  const child = children.find((c) => c.id === selected.childId)!
  const visit = latestVisit(child)
  const history = child.visits.filter((v) => v.id !== visit.id).reverse()

  // Status tampil: kalau sudah diklik "Mulai telaah", ubah jadi dalam-telaah.
  const status = statusTelaah.includes(selected.id) ? 'dalam-telaah' : selected.status
  const waiting = escalations.filter((e) => e.status === 'menunggu-telaah' && !statusTelaah.includes(e.id)).length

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
            {escalations.map((e) => {
              const c = children.find((x) => x.id === e.childId)!
              const v = latestVisit(c)
              const st = statusTelaah.includes(e.id) ? 'dalam-telaah' : e.status
              return (
                <button
                  key={e.id}
                  type="button"
                  className="queue__row"
                  aria-current={selected.id === e.id ? 'true' : undefined}
                  onClick={() => setSelectedId(e.id)}
                >
                  <span className={'avatar avatar--' + (v.alert === 'konsultasi' ? 'danger' : 'warn')} aria-hidden="true">
                    {c.initials}
                  </span>
                  <span className="grow">
                    <span className="row row--between" style={{ alignItems: 'flex-start' }}>
                      <span className="childcard__name">{c.name}</span>
                      <StatusBadge label={STATUS_LABEL[st]} status={STATUS_WARNA[st]} size="sm" />
                    </span>
                    <span className="childcard__meta" style={{ display: 'block' }}>
                      {c.name.split(' ')[0]} · {v.alertLabel}
                    </span>
                    <span className="childcard__meta" style={{ display: 'block' }}>
                      {e.id} · Diajukan {e.submittedAt}
                    </span>
                  </span>
                </button>
              )
            })}
            <p className="sub">
              {escalations.length} kasus · {waiting} menunggu telaah
            </p>
          </div>

          <section className="panel" aria-label="Panel telaah kasus">
            <div className="panel__head">
              <div>
                <h2 className="h2">{child.name}</h2>
                <p className="sub">
                  {child.age} · Ibu {child.motherName} · {child.posyandu}
                </p>
                <div className="row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                  <StatusBadge label={STATUS_LABEL[status]} status={STATUS_WARNA[status]} size="sm" />
                  <span className="sub">
                    {selected.id} · Diajukan {selected.submittedAt}
                  </span>
                </div>
              </div>
              {status === 'menunggu-telaah' ? (
                <Button onClick={() => setStatusTelaah([...statusTelaah, selected.id])}>Mulai telaah</Button>
              ) : null}
            </div>

            {status === 'menunggu-telaah' ? (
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
                  Kasus sedang ditelaah Konsulen. Kader dan orang tua sudah menerima notifikasi perubahan status.
                </span>
              </div>
            )}

            <div className="panel__section">
              <div className="row row--between">
                <h3 className="body-sm" style={{ fontWeight: 600 }}>
                  Hasil ukur terakhir
                </h3>
                <span className="sub">
                  {visit.date} · {visit.weightKg} kg · {visit.heightCm} cm
                </span>
              </div>
              {visit.indices.map((idx) => (
                <div key={idx.key} className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="row" style={{ gap: 16 }}>
                    <span className="sub" style={{ fontWeight: 600, width: 52 }}>
                      {idx.label}
                    </span>
                    <StatusBadge label={idx.category} status={idx.status} size="sm" />
                  </span>
                  <span className="body-sm" style={{ fontWeight: 600, color: 'var(--' + idx.status + '-fg)' }}>
                    {idx.z}
                  </span>
                </div>
              ))}
            </div>

            <div className="panel__section">
              <h3 className="body-sm" style={{ fontWeight: 600 }}>
                Catatan klinis Kader
              </h3>
              <p className="body-sm">{selected.clinicalNote}</p>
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
                        <td>{h.date}</td>
                        <td>{h.weightKg} kg</td>
                        <td>{h.heightCm} cm</td>
                        <td>{h.indices[0].z}</td>
                        <td>{h.indices[1].z}</td>
                        <td>
                          <StatusBadge
                            label={h.alertLabel}
                            status={h.alert === 'konsultasi' ? 'danger' : h.alert === 'pemantauan' ? 'warn' : 'ok'}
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
        </div>
      )}
    </KonsulenShell>
  )
}

export function KonsulenChildrenPage() {
  return (
    <KonsulenShell title="Anak">
      <div>
        <h1 className="h1">Anak</h1>
        <p className="sub">Daftar anak pada Posyandu binaan Anda.</p>
      </div>
      <div className="stack">
        {children.map((c) => {
          const v = latestVisit(c)
          return (
            <div key={c.id} className="queue__row" style={{ alignItems: 'center' }}>
              <span className="avatar" aria-hidden="true">
                {c.initials}
              </span>
              <span className="grow">
                <span className="childcard__name">{c.name}</span>
                <span className="childcard__meta" style={{ display: 'block' }}>
                  {c.age} · Ibu {c.motherName} · {c.posyandu}
                </span>
                <span className="childcard__meta" style={{ display: 'block' }}>
                  Ukur terakhir {v.date} · {v.alertLabel}
                </span>
              </span>
              <StatusBadge
                label={v.alertLabel}
                status={v.alert === 'konsultasi' ? 'danger' : v.alert === 'pemantauan' ? 'warn' : 'ok'}
                size="sm"
              />
            </div>
          )
        })}
      </div>
    </KonsulenShell>
  )
}

export function KonsulenReportPage() {
  return (
    <KonsulenShell title="Laporan">
      <div>
        <h1 className="h1">Laporan</h1>
        <p className="sub">Ringkasan cakupan penimbangan dan status gizi Posyandu binaan.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {[
          ['Anak terdaftar', children.length],
          ['Kunjungan bulan ini', 6],
          ['Perlu Konsultasi', 5],
          ['Perlu Pemantauan', 0],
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
            <tr>
              <td>
                <StatusBadge label="Aman" status="ok" size="sm" />
              </td>
              <td>2</td>
            </tr>
            <tr>
              <td>
                <StatusBadge label="Perlu Pemantauan" status="warn" size="sm" />
              </td>
              <td>0</td>
            </tr>
            <tr>
              <td>
                <StatusBadge label="Perlu Konsultasi" status="danger" size="sm" />
              </td>
              <td>5</td>
            </tr>
          </tbody>
        </table>
      </div>
    </KonsulenShell>
  )
}
