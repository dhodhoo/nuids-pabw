import { NavLink } from 'react-router-dom'
import { ListChecks, UserRound, RefreshCw } from 'lucide-react'

const ITEMS = [
  { to: '/kader/antrean', label: 'Antrean', Icon: ListChecks },
  { to: '/kader/anak', label: 'Anak', Icon: UserRound },
  { to: '/kader/sinkron', label: 'Sinkron', Icon: RefreshCw },
]

export function BottomNav() {
  return (
    <nav className="bottomnav" aria-label="Navigasi utama">
      {ITEMS.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className="bottomnav__item">
          <Icon size={24} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
