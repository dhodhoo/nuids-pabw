// Halaman daftar notifikasi untuk Kader (eskalasi, status telaah, pengingat).
// Menekan notifikasi menandainya sudah dibaca (hanya di memori tampilan).

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { KaderLayout } from '../../components/KaderLayout'
import { notifications } from '../../data'

const KIND_STYLE = {
  ok: { bg: 'var(--ok-bg)', fg: 'var(--ok-fg)', glyph: '✓' },
  warn: { bg: 'var(--warn-bg)', fg: 'var(--warn-fg)', glyph: '!' },
  info: { bg: 'var(--info-bg)', fg: 'var(--info-fg)', glyph: 'i' },
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const [onlyUnread, setOnlyUnread] = useState(false)
  const [dibaca, setDibaca] = useState<string[]>([])

  // Notifikasi yang ditampilkan: semua atau hanya yang belum dibaca.
  const daftar = notifications
    .filter((n) => n.audience === 'kader')
    .filter((n) => (onlyUnread ? !n.read && !dibaca.includes(n.id) : true))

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

        {daftar.length === 0 ? (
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
          {daftar.map((n) => {
            const s = KIND_STYLE[n.kind]
            const sudah = n.read || dibaca.includes(n.id)
            return (
              <li key={n.id}>
                <button
                  type="button"
                  className="card"
                  onClick={() => setDibaca([...dibaca, n.id])}
                  style={{
                    display: 'flex',
                    gap: 12,
                    width: '100%',
                    textAlign: 'left',
                    alignItems: 'flex-start',
                    borderColor: sudah ? 'var(--border)' : 'var(--primary-200)',
                    background: sudah ? 'var(--surface)' : 'var(--primary-50)',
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
                    <strong className="body-sm">{n.title}</strong>
                    <span className="sub" style={{ display: 'block', marginTop: 2 }}>
                      {n.body}
                    </span>
                    <span className="sub" style={{ display: 'block', marginTop: 8 }}>
                      {n.date}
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
