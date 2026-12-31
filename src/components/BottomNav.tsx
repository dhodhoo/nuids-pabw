import { NavLink } from 'react-router-dom'
import type { NavItem } from '../core/navigation'

// Navigasi bawah untuk layar HP. Item diambil dari preset di core/navigation.ts.
export function BottomNav({ items }: { items: NavItem[] }) {
  return (
    <nav
      className="bottomnav"
      style={{
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        fontSize: items.length > 5 ? 12 : undefined,
      }}
      aria-label="Navigasi utama"
    >
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottomnav__item">
          <Icon size={24} aria-hidden="true" />
          <span className="bottomnav__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
