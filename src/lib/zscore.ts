// Mesin perhitungan z-score (BB/U, TB/U, BB/TB) dan penentuan Growth Alert.
// Ambang kategori mengikuti Permenkes No. 2/2020 (Tabel 3 DESIGN_SYSTEM_Nuids.md).
// Pada sistem lengkap, perhitungan ini dilakukan backend; di prototipe ini dihitung di klien.

import { refAt, referenceTable, REF_VERSION } from './reference'
import type { GrowthAlert, IndexResult, StatusToken, ZScoreResult } from './types'

/** Hitung umur anak dalam bulan penuh pada tanggal ukur. */
export function ageInMonths(birthDate: string, at: string | Date): number {
  const b = new Date(birthDate)
  const d = typeof at === 'string' ? new Date(at) : at
  let months = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth())
  if (d.getDate() < b.getDate()) months -= 1
  return Math.max(0, months)
}

/** Rumus z-score: (nilai terukur - median) / SD, dibulatkan 1 desimal. */
function z(measured: number, median: number, sd: number): number {
  return Math.round(((measured - median) / sd) * 10) / 10
}

/** Kategori BB/U (Berat Badan menurut Umur). */
function classifyBbu(v: number): { category: string; status: StatusToken } {
  if (v < -3) return { category: 'Berat badan sangat kurang', status: 'danger' }
  if (v < -2) return { category: 'Berat badan kurang', status: 'warn' }
  if (v <= 1) return { category: 'Berat badan normal', status: 'ok' }
  return { category: 'Risiko berat badan lebih', status: 'over' }
}

/** Kategori TB/U (Tinggi Badan menurut Umur). */
function classifyTbu(v: number): { category: string; status: StatusToken } {
  if (v < -3) return { category: 'Sangat pendek', status: 'danger' }
  if (v < -2) return { category: 'Pendek', status: 'warn' }
  if (v <= 3) return { category: 'Normal', status: 'ok' }
  return { category: 'Tinggi', status: 'over' }
}

/** Kategori BB/TB (Berat Badan menurut Tinggi Badan). */
function classifyBbtb(v: number): { category: string; status: StatusToken } {
  if (v < -3) return { category: 'Gizi buruk', status: 'danger' }
  if (v < -2) return { category: 'Gizi kurang', status: 'warn' }
  if (v <= 1) return { category: 'Gizi baik', status: 'ok' }
  if (v <= 2) return { category: 'Berisiko gizi lebih', status: 'warn' }
  if (v <= 3) return { category: 'Gizi lebih', status: 'over' }
  return { category: 'Obesitas', status: 'over' }
}

/** Tentukan Growth Alert: ambil tingkat tertinggi dari ketiga indeks. */
function alertOf(bbu: number, tbu: number, bbtb: number): GrowthAlert {
  // Tabel 2.1: ambil tingkat tertinggi; urutan konsultasi > pemantauan > aman
  if (bbu < -3 || tbu < -3 || bbtb < -3 || bbtb > 3) return 'konsultasi'
  if (tbu < -2 || tbu > 3) return 'pemantauan'
  if (bbu < -2) return 'pemantauan'
  if (bbtb < -2 || bbtb > 1) return 'pemantauan'
  return 'aman'
}

export const ALERT_LABEL: Record<GrowthAlert, string> = {
  aman: 'Aman',
  pemantauan: 'Perlu Pemantauan',
  konsultasi: 'Perlu Konsultasi',
}

export const ALERT_STATUS: Record<GrowthAlert, StatusToken> = {
  aman: 'ok',
  pemantauan: 'warn',
  konsultasi: 'danger',
}

/**
 * Hitung z-score BB/U, TB/U, BB/TB untuk anak pada tanggal ukur.
 * Semua komponen tampilan hanya membaca hasil ini.
 */
export function computeZScore(input: {
  birthDate: string
  sex: 'L' | 'P'
  measuredAt: string
  weightKg: number
  heightCm: number
  measureType: 'telentang' | 'berdiri'
}): ZScoreResult {
  const age = ageInMonths(input.birthDate, input.measuredAt)
  const wfa = refAt(referenceTable('wfa', input.sex), age)
  const wfl = refAt(referenceTable('wfl', input.sex), input.heightCm)
  // PB telentang untuk anak 24 bulan ke atas dikonversi ke TB berdiri (-0,7 cm)
  const heightForHfa = input.measureType === 'telentang' && age >= 24 ? input.heightCm - 0.7 : input.heightCm
  const hfaRef = refAt(referenceTable('hfa', input.sex), age)

  const zBbu = z(input.weightKg, wfa.median, wfa.sd)
  const zTbu = z(heightForHfa, hfaRef.median, hfaRef.sd)
  const zBbtb = z(input.weightKg, wfl.median, wfl.sd)

  const cBbu = classifyBbu(zBbu)
  const cTbu = classifyTbu(zTbu)
  const cBbtb = classifyBbtb(zBbtb)

  const indices: IndexResult[] = [
    { key: 'bbu', label: 'BB/U', z: zBbu, ...cBbu },
    { key: 'tbu', label: 'TB/U', z: zTbu, ...cTbu },
    { key: 'bbtb', label: 'BB/TB', z: zBbtb, ...cBbtb },
  ]

  const alert = alertOf(zBbu, zTbu, zBbtb)

  return {
    indices,
    alert,
    alertLabel: ALERT_LABEL[alert],
    needsEscalation: alert === 'konsultasi',
    tableVersion: REF_VERSION,
  }
}
