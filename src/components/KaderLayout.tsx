import { useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Bell, ListChecks, Moon, RefreshCw, Sun, UserRound } from 'lucide-react'
import { AppBar } from './AppBar'
import { BottomNav } from './BottomNav'
import { notifications } from '../data'

const NAV = [
  { to: '/kader/antrean', label: 'Antrean', Icon: ListChecks },
  { to: '/kader/anak', label: 'Anak', Icon: UserRound },
  { to: '/kader/sinkron', label: 'Sinkron', Icon: RefreshCw },
]

interface Props {
  title: string
  back?: boolean | string
  children: ReactNode
  /** Tombol aksi bawah (fixed di HP, menempel di bawah konten pada desktop). */
  action?: ReactNode
}

// Kerangka halaman Kader.
// < 1024px : app bar + konten + navigasi bawah
// >= 1024px: sidebar 248px + konten lebar
export function KaderLayout({ title, back, children, action }: Props) {
  const navigate = useNavigate()
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const unread = notifications.filter((n) => n.audience === 'kader' && !n.read).length

  // Ganti tema terang/gelap: cukup ubah atribut data-theme di <html>.
  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : ''
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navigasi kader">
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">
            N
          </span>
          <span className="h3">Nuids</span>
        </div>
        <p className="sidebar__role">Kader Posyandu</p>
        <nav className="sidebar__nav">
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
              Rina
            </p>
            <p className="sub">Kader · Posyandu Melati</p>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <AppBar
          title={title}
          back={back}
          right={
            <>
              <button
                type="button"
                className="iconbtn iconbtn--badge"
                aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ''}`}
                onClick={() => navigate('/kader/notifikasi')}
              >
                <Bell size={20} aria-hidden="true" />
                {unread > 0 ? (
                  <span className="iconbtn__count" aria-hidden="true">
                    {unread}
                  </span>
                ) : null}
              </button>
              <button
                type="button"
                className="iconbtn"
                aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                onClick={toggleTheme}
              >
                {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
              </button>
            </>
          }
        />
        <main className={`page ${action ? 'page--with-cta' : 'page--with-nav'}`}>{children}</main>
        {action ? <div className="actionbar">{action}</div> : <BottomNav />}
      </div>
    </div>
  )
}
