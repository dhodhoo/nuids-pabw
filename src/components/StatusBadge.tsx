import { Check, Info, TriangleAlert, CircleDot } from 'lucide-react'
import type { BadgeStatus } from '../lib/types'

// Ikon untuk setiap status. Lencana selalu menampilkan ikon + teks + warna,
// supaya status tetap terbaca walau pembaca tidak bisa membedakan warna.
const ICON: Record<BadgeStatus, typeof Check> = {
  ok: Check,
  warn: Info,
  danger: TriangleAlert,
  over: CircleDot,
  info: Info,
}

interface Props {
  label: string
  status: BadgeStatus
  size?: 'sm' | 'md'
}

/** Lencana status gizi/eskalasi: ikon + teks + warna. */
export function StatusBadge({ label, status, size = 'md' }: Props) {
  const Icon = ICON[status]
  return (
    <span className={`badge badge--${status}${size === 'sm' ? ' badge--sm' : ''}`}>
      <Icon size={size === 'sm' ? 13 : 15} strokeWidth={2.4} aria-hidden="true" />
      {label}
    </span>
  )
}
