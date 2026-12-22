// Kumpulan fungsi untuk mengubah data menjadi teks yang enak dibaca:
// tanggal, angka desimal (koma), rupiah, dan inisial nama.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${formatDate(iso)}, ${hh}.${mm}`
}

export function formatTime(iso: string): string {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}.${mm}`
}

/** Angka desimal gaya Indonesia; menerima koma maupun titik sebagai pemisah. */
export function parseDecimal(raw: string): number | null {
  const s = raw.trim().replace(',', '.')
  if (s === '' || !/^\d+(\.\d+)?$/.test(s)) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

export function formatDecimal(n: number, digits = 1): string {
  return n.toFixed(digits).replace('.', ',')
}

export function formatSigned(n: number): string {
  const s = formatDecimal(n, 1)
  return n > 0 ? `+${s}` : s.replace('-', '−')
}

export function formatRupiah(n: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(n)}`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export function todayISO(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function monthsLabel(months: number): string {
  if (months < 12) return `${months} bulan`
  const y = Math.floor(months / 12)
  const m = months % 12
  return m === 0 ? `${y} tahun` : `${y} tahun ${m} bulan`
}
