// Halaman daftar notifikasi untuk Kader (eskalasi, status telaah, pengingat).
// Menekan notifikasi menandainya sudah dibaca.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { KaderLayout } from '../../components/KaderLayout'
import { formatDate } from '../../lib/format'
import { useStore } from '../../lib/store'

const KIND_STYLE = {
  ok: { bg: 'var(--ok-bg)', fg: 'var(--ok-fg)', glyph: '✓' },
  warn: { bg: 'var(--warn-bg)', fg: 'var(--warn-fg)', glyph: '!' },
  info: { bg: 'var(--info-bg)', fg: 'var(--info-fg)', glyph: 'i' },
} as const

export function NotificationsPage() {
  const navigate = useNavigate()
  const { state, markRead } = useStore()
  const [onlyUnread, setOnlyUnread] = useState(false)
  const items = state.notifications
    .filter((n) => n.audience === 'kader')
    .filter((n) => (onlyUnread ? !n.read : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <KaderLayout title="Notifikasi" back="/kader/antrean">
      <div className="form-column">
        <div className="chips" role="group" aria-label="Filter notifikasi">
          <button type="button" className="chip" aria-pressed={!onlyUnread} onClick={() => setOnlyUnread(false)}>
            Semua
          </button>
          <button type="button" className="chip" aria-pressed={onlyUnread} onClick={() => setOnlyUnread(true)}>
            Belum dibaca
          </button>
        </div>

        {items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center' }}>
            <Bell size={24} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
            <p className="h3" style={{ marginTop: 8 }}>
              Belum ada notifikasi
            </p>
            <p className="sub" style={{ marginTop: 4 }}>
              Notifikasi eskalasi dan pengingat kunjungan akan muncul di sini.
            </p>
          </div>
        ) : null}

        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack">
          {items.map((n) => {
            const s = KIND_STYLE[n.kind]
            return (
              <li key={n.id}>
                <button
                  type="button"
                  className="card"
                  onClick={() => markRead(n.id)}
                  style={{
                    display: 'flex',
                    gap: 12,
                    width: '100%',
                    textAlign: 'left',
                    alignItems: 'flex-start',
                    borderColor: n.read ? 'var(--border)' : 'var(--primary-200)',
                    background: n.read ? 'var(--surface)' : 'var(--primary-50)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 999,
                      background: s.bg,
                      color: s.fg,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 14,
                      flex: 'none',
                    }}
                  >
                    {s.glyph}
                  </span>
                  <span className="grow">
                    <span className="row row--between" style={{ alignItems: 'baseline' }}>
                      <strong className="body-sm">{n.title}</strong>
                      {!n.read ? <span className="sr-only">Belum dibaca</span> : null}
                    </span>
                    <span className="sub" style={{ display: 'block', marginTop: 2 }}>
                      {n.body}
                    </span>
                    <span className="sub" style={{ display: 'block', marginTop: 8 }}>
                      {formatDate(n.createdAt)}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <button type="button" className="link" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </button>
      </div>
    </KaderLayout>
  )
}
