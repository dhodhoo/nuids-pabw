import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun } from 'lucide-react'
import type { NavItem } from '../core/navigation'
import { useAuth } from '../core/auth'
import { AppBar } from './AppBar'
import { NotificationBell } from './NotificationBell'
import { Logo } from './Logo'
import { BottomNav } from './BottomNav'

interface Props {
  title: string
  roleLabel: string
  nav: NavItem[]
  userName?: string
  userMeta?: string
  back?: boolean | string
  action?: ReactNode
  children: ReactNode
}

// Kerangka halaman bersama (Kader / Konsulen / Wali):
// < 1024px : app bar + konten + navigasi bawah (atau action bar)
// >= 1024px: sidebar 248px + konten lebar
export function AppLayout({
  title,
  roleLabel,
  nav,
  userName = 'Pengguna',
  userMeta,
  back,
  action,
  children,
}: Props) {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const { user, keluar } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const notifTo =
    user?.peran === 'kader'
      ? '/kader/notifikasi'
      : user?.peran === 'konsulen'
        ? '/konsulen/notifikasi'
        : user?.peran === 'orang_tua'
          ? '/wali/notifikasi'
          : null

  useEffect(() => {
    function temaBerubah() {
      setDark(document.documentElement.dataset.theme === 'dark')
    }
    window.addEventListener('nuids:tema', temaBerubah)
    return () => window.removeEventListener('nuids:tema', temaBerubah)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : ''
    try {
      localStorage.setItem('nuids_tema', next ? 'gelap' : 'terang')
    } catch {
      // penyimpanan tema opsional
    }
    window.dispatchEvent(new Event('nuids:tema'))
  }

  async function handleLogout() {
    await keluar()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label={`Navigasi ${roleLabel}`}>
        <div className="sidebar__brand">
          <Logo />
          <span className="h3">Nuids</span>
        </div>
        <p className="sidebar__role">{roleLabel}</p>
        <nav className="sidebar__nav">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="sidebar__item">
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <span className="avatar avatar--sm" aria-hidden="true">
            {userName.charAt(0).toUpperCase()}
          </span>
          <div className="grow">
            <p className="body-sm" style={{ fontWeight: 600 }}>
              {userName}
            </p>
            <p className="sub">{userMeta ?? roleLabel}</p>
          </div>
          <button type="button" className="iconbtn" aria-label="Keluar" onClick={handleLogout}>
            <LogOut size={18} aria-hidden="true" />
          </button>
        </div>
      </aside>

      <div className="app-main">
        <AppBar
          title={title}
          back={back}
          right={
            <>
              {notifTo && !location.pathname.endsWith('/notifikasi') ? <NotificationBell to={notifTo} /> : null}
              <button
                type="button"
                className="iconbtn appbar__desktop-only"
                aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                onClick={toggleTheme}
              >
                {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
              </button>
              <button type="button" className="iconbtn appbar__desktop-only" aria-label="Keluar" onClick={handleLogout}>
                <LogOut size={20} aria-hidden="true" />
              </button>
            </>
          }
        />
        <main className={`page ${action ? 'page--with-cta' : 'page--with-nav'}`}>{children}</main>
        {action ? (
          <div className="actionbar">{action}</div>
        ) : (
          <BottomNav items={nav.filter((n) => !n.bottomHidden)} />
        )}
      </div>
    </div>
  )
}
