import { NavLink } from 'react-router-dom'
import type { NavItem } from '../core/navigation'

// Navigasi bawah untuk layar HP. Item diambil dari preset di core/navigation.ts.
// Ikon dibungkus .bottomnav__icon agar item aktif mendapat "pill" di belakang ikon.
export function BottomNav({ items }: { items: NavItem[] }) {
  return (
    <nav
      className="bottomnav"
      style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}
      aria-label="Navigasi utama"
    >
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottomnav__item">
          <span className="bottomnav__icon">
            <Icon size={24} aria-hidden="true" />
          </span>
          <span className="bottomnav__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
