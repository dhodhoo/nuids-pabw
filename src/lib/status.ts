import type { BadgeStatus, EscalationStatus, GrowthAlert } from './types'

// Kumpulan fungsi kecil untuk menerjemahkan data menjadi warna/label.
// Tujuannya: halaman tidak perlu menulis if/ternary panjang berulang kali.

/** Warna lencana untuk tiap tingkat Growth Alert. */
export function alertStatus(alert: GrowthAlert): BadgeStatus {
  if (alert === 'konsultasi') return 'danger'
  if (alert === 'pemantauan') return 'warn'
  return 'ok'
}

/** Warna teks angka z-score sesuai status indeks. */
export function indexColor(status: BadgeStatus): string {
  if (status === 'ok') return 'var(--ok-fg)'
  if (status === 'warn') return 'var(--warn-fg)'
  if (status === 'danger') return 'var(--danger-fg)'
  return 'var(--over-fg)'
}

/** Label teks untuk status eskalasi. */
export function escalationLabel(status: EscalationStatus): string {
  if (status === 'menunggu-telaah') return 'Menunggu Telaah'
  if (status === 'dalam-telaah') return 'Dalam Telaah'
  return 'Selesai'
}

/** Warna lencana untuk status eskalasi. */
export function escalationStatus(status: EscalationStatus): BadgeStatus {
  if (status === 'menunggu-telaah') return 'warn'
  if (status === 'dalam-telaah') return 'info'
  return 'ok'
}
