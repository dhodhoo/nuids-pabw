import { Bell, Building2, CalendarClock, ChartLine, LayoutDashboard, ListChecks, Settings, ShieldCheck, UserRound, Users, Utensils } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  // true = hanya aktif persis pada path ini (mis. /wali tidak boleh aktif di /wali/grafik)
  end?: boolean
  // true = tidak tampil di navigasi bawah HP (tetap tampil di sidebar desktop)
  bottomHidden?: boolean
}

// Navigasi bawah/samping untuk halaman Kader Posyandu.
export const kaderNav: NavItem[] = [
  { to: '/kader/antrean', label: 'Antrean', icon: ListChecks },
  { to: '/kader/anak', label: 'Anak', icon: Users },
  { to: '/kader/wali', label: 'Wali', icon: UserRound },
  { to: '/kader/reminder', label: 'Reminder', icon: CalendarClock },
  { to: '/kader/posyandu', label: 'Posyandu', icon: ShieldCheck, bottomHidden: true },
  { to: '/kader/pengaturan', label: 'Pengaturan', icon: Settings },
]

// Navigasi bawah/samping untuk halaman Konsulen.
export const konsulenNav: NavItem[] = [
  { to: '/konsulen/tinjauan', label: 'Tinjauan', icon: LayoutDashboard },
  { to: '/konsulen/anak', label: 'Anak', icon: UserRound },
  { to: '/konsulen/laporan', label: 'Laporan', icon: ChartLine },
  { to: '/konsulen/posyandu', label: 'Posyandu', icon: Building2 },
  { to: '/konsulen/pengaturan', label: 'Pengaturan', icon: Settings },
]

// Navigasi bawah/samping untuk halaman Orang Tua/Wali.
export const waliNav: NavItem[] = [
  { to: '/wali', label: 'Anak', icon: UserRound, end: true },
  { to: '/wali/grafik', label: 'Grafik', icon: ChartLine },
  { to: '/wali/saran', label: 'Saran', icon: Utensils },
  { to: '/wali/notifikasi', label: 'Notifikasi', icon: Bell },
  { to: '/wali/pengaturan', label: 'Pengaturan', icon: Settings },
]

// Item tambahan khusus notifikasi (dipakai tombol lonceng di AppBar halaman).
export const navBell = { to: '/kader/notifikasi', label: 'Notifikasi', icon: Bell } as const
