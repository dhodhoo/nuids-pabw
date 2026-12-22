/**
 * Tabel rujukan sederhana untuk simulasi perhitungan di sisi klien.
 * Pada sistem sebenarnya z-score dihitung backend memakai tabel
 * Standar Antropometri Anak Permenkes No. 2/2020 (WHO Child Growth Standards).
 * Ganti isi modul ini dengan panggilan API tanpa mengubah komponen tampilan.
 */

export interface RefPoint {
  /** umur (bulan) untuk BB/U dan TB/U, atau panjang/tinggi (cm) untuk BB/TB */
  x: number
  median: number
  sd: number
}

export const REF_VERSION = 'simulasi-permenkes-2-2020-v1'

const WFA_BOYS: RefPoint[] = [
  { x: 0, median: 3.3, sd: 0.45 }, { x: 1, median: 4.5, sd: 0.55 }, { x: 2, median: 5.6, sd: 0.65 },
  { x: 3, median: 6.4, sd: 0.72 }, { x: 4, median: 7.0, sd: 0.78 }, { x: 5, median: 7.5, sd: 0.82 },
  { x: 6, median: 7.9, sd: 0.86 }, { x: 8, median: 8.6, sd: 0.92 }, { x: 10, median: 9.2, sd: 0.98 },
  { x: 12, median: 9.6, sd: 1.05 }, { x: 15, median: 10.3, sd: 1.12 }, { x: 18, median: 10.9, sd: 1.18 },
  { x: 21, median: 11.5, sd: 1.22 }, { x: 24, median: 12.2, sd: 1.28 }, { x: 30, median: 13.3, sd: 1.42 },
  { x: 36, median: 14.3, sd: 1.55 }, { x: 42, median: 15.3, sd: 1.68 }, { x: 48, median: 16.3, sd: 1.8 },
  { x: 54, median: 17.3, sd: 1.92 }, { x: 60, median: 18.3, sd: 2.05 },
]

const WFA_GIRLS: RefPoint[] = [
  { x: 0, median: 3.2, sd: 0.42 }, { x: 1, median: 4.2, sd: 0.5 }, { x: 2, median: 5.1, sd: 0.58 },
  { x: 3, median: 5.8, sd: 0.65 }, { x: 4, median: 6.4, sd: 0.7 }, { x: 5, median: 6.9, sd: 0.74 },
  { x: 6, median: 7.3, sd: 0.78 }, { x: 8, median: 7.9, sd: 0.84 }, { x: 10, median: 8.5, sd: 0.9 },
  { x: 12, median: 8.9, sd: 0.98 }, { x: 15, median: 9.6, sd: 1.06 }, { x: 18, median: 10.2, sd: 1.13 },
  { x: 21, median: 10.9, sd: 1.2 }, { x: 24, median: 11.5, sd: 1.28 }, { x: 30, median: 12.7, sd: 1.45 },
  { x: 36, median: 13.9, sd: 1.62 }, { x: 42, median: 15.0, sd: 1.78 }, { x: 48, median: 16.1, sd: 1.94 },
  { x: 54, median: 17.2, sd: 2.1 }, { x: 60, median: 18.2, sd: 2.25 },
]

const HFA_BOYS: RefPoint[] = [
  { x: 0, median: 49.9, sd: 1.9 }, { x: 1, median: 54.7, sd: 1.95 }, { x: 2, median: 58.4, sd: 2.0 },
  { x: 3, median: 61.4, sd: 2.05 }, { x: 4, median: 63.9, sd: 2.1 }, { x: 5, median: 65.9, sd: 2.12 },
  { x: 6, median: 67.6, sd: 2.15 }, { x: 8, median: 70.6, sd: 2.2 }, { x: 10, median: 73.3, sd: 2.25 },
  { x: 12, median: 75.7, sd: 2.3 }, { x: 15, median: 79.1, sd: 2.38 }, { x: 18, median: 82.3, sd: 2.45 },
  { x: 21, median: 85.1, sd: 2.52 }, { x: 24, median: 87.8, sd: 2.6 }, { x: 30, median: 91.9, sd: 2.72 },
  { x: 36, median: 96.1, sd: 2.85 }, { x: 42, median: 99.9, sd: 2.98 }, { x: 48, median: 103.3, sd: 3.1 },
  { x: 54, median: 106.7, sd: 3.22 }, { x: 60, median: 110.0, sd: 3.35 },
]

const HFA_GIRLS: RefPoint[] = [
  { x: 0, median: 49.1, sd: 1.85 }, { x: 1, median: 53.7, sd: 1.9 }, { x: 2, median: 57.1, sd: 1.95 },
  { x: 3, median: 59.8, sd: 2.0 }, { x: 4, median: 62.1, sd: 2.05 }, { x: 5, median: 64.0, sd: 2.08 },
  { x: 6, median: 65.7, sd: 2.12 }, { x: 8, median: 68.7, sd: 2.18 }, { x: 10, median: 71.5, sd: 2.24 },
  { x: 12, median: 74.0, sd: 2.3 }, { x: 15, median: 77.5, sd: 2.38 }, { x: 18, median: 80.7, sd: 2.46 },
  { x: 21, median: 83.7, sd: 2.54 }, { x: 24, median: 86.4, sd: 2.62 }, { x: 30, median: 90.7, sd: 2.76 },
  { x: 36, median: 95.1, sd: 2.9 }, { x: 42, median: 99.0, sd: 3.04 }, { x: 48, median: 102.7, sd: 3.18 },
  { x: 54, median: 106.2, sd: 3.32 }, { x: 60, median: 109.4, sd: 3.46 },
]

const WFL_BOYS: RefPoint[] = [
  { x: 45, median: 2.4, sd: 0.35 }, { x: 50, median: 3.2, sd: 0.45 }, { x: 55, median: 4.3, sd: 0.55 },
  { x: 60, median: 5.5, sd: 0.65 }, { x: 65, median: 6.6, sd: 0.75 }, { x: 70, median: 7.6, sd: 0.85 },
  { x: 75, median: 8.5, sd: 0.95 }, { x: 80, median: 9.3, sd: 1.05 }, { x: 85, median: 10.1, sd: 1.15 },
  { x: 90, median: 10.9, sd: 1.25 }, { x: 95, median: 11.7, sd: 1.35 }, { x: 100, median: 12.5, sd: 1.45 },
  { x: 105, median: 13.3, sd: 1.6 }, { x: 110, median: 14.2, sd: 1.75 },
]

const WFL_GIRLS: RefPoint[] = [
  { x: 45, median: 2.3, sd: 0.34 }, { x: 50, median: 3.0, sd: 0.43 }, { x: 55, median: 4.0, sd: 0.52 },
  { x: 60, median: 5.1, sd: 0.62 }, { x: 65, median: 6.1, sd: 0.72 }, { x: 70, median: 7.0, sd: 0.82 },
  { x: 75, median: 7.9, sd: 0.92 }, { x: 80, median: 8.7, sd: 1.02 }, { x: 85, median: 9.5, sd: 1.12 },
  { x: 90, median: 10.3, sd: 1.22 }, { x: 95, median: 11.1, sd: 1.32 }, { x: 100, median: 11.9, sd: 1.42 },
  { x: 105, median: 12.8, sd: 1.56 }, { x: 110, median: 13.7, sd: 1.7 },
]

export function referenceTable(kind: 'wfa' | 'hfa' | 'wfl', sex: 'L' | 'P'): RefPoint[] {
  if (kind === 'wfa') return sex === 'L' ? WFA_BOYS : WFA_GIRLS
  if (kind === 'hfa') return sex === 'L' ? HFA_BOYS : HFA_GIRLS
  return sex === 'L' ? WFL_BOYS : WFL_GIRLS
}

/** Interpolasi linear median dan SD pada titik x (dijepit ke rentang tabel). */
export function refAt(table: RefPoint[], x: number): { median: number; sd: number } {
  if (x <= table[0].x) return { median: table[0].median, sd: table[0].sd }
  const last = table[table.length - 1]
  if (x >= last.x) return { median: last.median, sd: last.sd }
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i]
    const b = table[i + 1]
    if (x >= a.x && x <= b.x) {
      const t = (x - a.x) / (b.x - a.x)
      return { median: a.median + (b.median - a.median) * t, sd: a.sd + (b.sd - a.sd) * t }
    }
  }
  return { median: last.median, sd: last.sd }
}
