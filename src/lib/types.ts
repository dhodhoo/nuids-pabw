// File ini berisi "bentuk data" yang dipakai di seluruh aplikasi.
// TypeScript memakai tipe ini untuk memastikan data yang dikirim/dibaca tidak salah bentuk.

/** Warna status: ok (hijau), warn (kuning), danger (merah), over (ungu). */
export type StatusToken = 'ok' | 'warn' | 'danger' | 'over'

/** Warna lencana, termasuk 'info' (biru) untuk status netral seperti "Dalam Telaah". */
export type BadgeStatus = StatusToken | 'info'

/** Tingkat Growth Alert hasil hitung z-score. */
export type GrowthAlert = 'aman' | 'pemantauan' | 'konsultasi'

/** Kode tiga indeks antropometri: BB/U, TB/U, BB/TB. */
export type IndexKey = 'bbu' | 'tbu' | 'bbtb'

/** Hasil z-score untuk satu indeks (misalnya BB/U). */
export interface IndexResult {
  key: IndexKey
  label: string
  z: number
  category: string
  status: StatusToken
}

/** Hasil perhitungan lengkap untuk satu kunjungan. */
export interface ZScoreResult {
  indices: IndexResult[]
  alert: GrowthAlert
  alertLabel: string
  /** true jika ada indeks di bawah -3 SD (wajib dieskalasi) */
  needsEscalation: boolean
  tableVersion: string
}

/** Data anak yang terdaftar di Posyandu. */
export interface Child {
  id: string
  name: string
  nik: string
  birthDate: string
  sex: 'L' | 'P'
  motherName: string
  posyandu: string
  allergies: string
  preferences: string
  dailyBudget: number
  status: 'aktif' | 'menunggu-consent' | 'menunggu-profil'
}

/** Cara mengukur: telentang (panjang badan) atau berdiri (tinggi badan). */
export type MeasureType = 'telentang' | 'berdiri'

/** Kondisi anak saat kunjungan. */
export type Condition = 'sehat' | 'batuk-pilek' | 'demam'

/** Satu kunjungan/pengukuran anak. */
export interface Visit {
  id: string
  childId: string
  date: string
  weightKg: number
  heightCm: number
  measureType: MeasureType
  condition: Condition
  notes: string
  result: ZScoreResult
}

export type EscalationStatus = 'menunggu-telaah' | 'dalam-telaah' | 'selesai'

/** Kasus eskalasi yang diajukan Kader ke Konsulen. */
export interface Escalation {
  id: string
  childId: string
  visitId: string
  clinicalNote: string
  status: EscalationStatus
  submittedBy: string
  submittedAt: string
  startedAt?: string
  startedBy?: string
}

export type NotificationKind = 'info' | 'ok' | 'warn'

/** Notifikasi untuk Kader atau Konsulen. */
export interface AppNotification {
  id: string
  audience: 'kader' | 'konsulen'
  kind: NotificationKind
  title: string
  body: string
  createdAt: string
  read: boolean
}

/** Seluruh data aplikasi (data dummy awal ada di seed.ts). */
export interface AppState {
  children: Child[]
  visits: Visit[]
  escalations: Escalation[]
  notifications: AppNotification[]
  theme: 'light' | 'dark'
}
