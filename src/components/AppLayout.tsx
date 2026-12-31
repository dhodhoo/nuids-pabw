import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronRight, LogOut, Moon, Settings, Sun, X } from 'lucide-react'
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
// < 1024px : app bar + konten + navigasi bawah (atau action bar); aksi akun (tema, pengaturan,
//            keluar) di menu akun yang dibuka dari avatar di app bar.
// >= 1024px: sidebar 256px + konten lebar; aksi akun sebagai ikon di app bar.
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
  const [menuOpen, setMenuOpen] = useState(false)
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
  const pengaturanTo = nav.find((n) => n.to.endsWith('/pengaturan'))?.to ?? '/'

  useEffect(() => {
    function temaBerubah() {
      setDark(document.documentElement.dataset.theme === 'dark')
    }
    window.addEventListener('nuids:tema', temaBerubah)
    return () => window.removeEventListener('nuids:tema', temaBerubah)
  }, [])

  // Pindah halaman → tutup menu akun dan kembali ke atas.
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Menu akun: fokus masuk ke lembar, Escape menutup, fokus kembali ke tombol pembuka.
  const menuRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)
  const closeMenu = useRef(() => {})
  closeMenu.current = () => setMenuOpen(false)
  useEffect(() => {
    if (!menuOpen) return
    menuRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      openerRef.current?.focus()
    }
  }, [menuOpen])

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
    setMenuOpen(false)
    await keluar()
    navigate('/login', { replace: true })
  }

  const initial = userName.charAt(0).toUpperCase()

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label={`Navigasi ${roleLabel}`}>
        <div className="sidebar__brand">
          <Logo />
          <span className="h3">Nuids</span>
        </div>
        <p className="sidebar__role">{roleLabel}</p>
        <nav className="sidebar__nav" aria-label="Menu utama">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="sidebar__item">
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <span className="avatar avatar--sm" aria-hidden="true">
            {initial}
          </span>
          <div className="grow">
            <p className="body-sm" style={{ fontWeight: 700 }}>
              {userName}
            </p>
            <p className="sub">{userMeta ?? roleLabel}</p>
          </div>
          <button
            type="button"
            className="iconbtn"
            aria-label="Keluar"
            title="Keluar"
            onClick={() => void handleLogout()}
          >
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
                title={dark ? 'Mode terang' : 'Mode gelap'}
                onClick={toggleTheme}
              >
                {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="iconbtn appbar__desktop-only"
                aria-label="Pengaturan"
                title="Pengaturan"
                onClick={() => navigate(pengaturanTo)}
              >
                <Settings size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="iconbtn appbar__desktop-only"
                aria-label="Keluar"
                title="Keluar"
                onClick={() => void handleLogout()}
              >
                <LogOut size={20} aria-hidden="true" />
              </button>
              <button
                ref={openerRef}
                type="button"
                className="iconbtn appbar__mobile-only"
                aria-label={`Menu akun: ${userName}`}
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              >
                <span className="avatar avatar--sm" aria-hidden="true">
                  {initial}
                </span>
              </button>
            </>
          }
        />
        <main className={`page ${action ? 'page--with-cta' : 'page--with-nav'}`}>{children}</main>
        {action ? <div className="actionbar">{action}</div> : <BottomNav items={nav.filter((n) => !n.bottomHidden)} />}

        {menuOpen ? (
          <>
            <div className="scrim" onClick={() => setMenuOpen(false)} />
            <div className="sheet" role="dialog" aria-modal="true" aria-label="Menu akun" ref={menuRef} tabIndex={-1}>
              <div className="sheet__head">
                <span className="avatar" aria-hidden="true">
                  {initial}
                </span>
                <div className="grow">
                  <p className="body-sm" style={{ fontWeight: 700 }}>
                    {userName}
                  </p>
                  <p className="sub">{userMeta ?? roleLabel}</p>
                </div>
                <button type="button" className="iconbtn" aria-label="Tutup menu" onClick={() => setMenuOpen(false)}>
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
              <button type="button" className="sheet__item" onClick={toggleTheme}>
                {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
                {dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              </button>
              <Link className="sheet__item" to={pengaturanTo}>
                <Settings size={20} aria-hidden="true" />
                Pengaturan
                <ChevronRight size={20} style={{ marginLeft: 'auto', color: 'var(--text-faint)' }} aria-hidden="true" />
              </Link>
              <button type="button" className="sheet__item sheet__item--danger" onClick={() => void handleLogout()}>
                <LogOut size={20} aria-hidden="true" />
                Keluar
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
