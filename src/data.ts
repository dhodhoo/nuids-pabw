// ============================================================
// DATA DUMMY (STATIS) UNTUK SELURUH APLIKASI
// ------------------------------------------------------------
// Semua isi halaman diambil dari file ini. Tidak ada backend,
// tidak ada localStorage, dan tidak ada perhitungan otomatis.
// Tanggal, umur, z-score, dan status ditulis langsung di sini.
// ============================================================

export type StatusToken = 'ok' | 'warn' | 'danger' | 'over'
export type BadgeStatus = StatusToken | 'info'

export interface IndexResult {
  key: string
  label: string // contoh: "BB/U"
  category: string // contoh: "Berat badan kurang"
  z: string // contoh: "−2,2 SD"
  status: StatusToken
}

export interface Visit {
  id: string
  date: string
  age: string
  weightKg: string // contoh: "5,8" (satuan kg ditulis di tampilan)
  heightCm: string // contoh: "60" (satuan cm ditulis di tampilan)
  measureType: string
  condition: string
  notes: string
  alert: 'aman' | 'pemantauan' | 'konsultasi'
  alertLabel: string
  indices: IndexResult[]
}

export interface Escalation {
  id: string
  childId: string
  visitId: string
  clinicalNote: string
  status: 'menunggu-telaah' | 'dalam-telaah' | 'selesai'
  submittedBy: string
  submittedAt: string
  startedAt?: string
  startedBy?: string
}

export interface Child {
  id: string
  name: string
  initials: string
  nik: string
  sex: 'L' | 'P'
  age: string // contoh: "8 bulan"
  motherName: string
  posyandu: string
  allergies: string
  preferences: string
  dailyBudget: string
  measuredToday: boolean
  visits: Visit[] // urut dari lama ke baru
  chartPoints: { x: number; y: number }[] // titik grafik (sudah dalam koordinat SVG)
}

export interface AppNotification {
  id: string
  audience: 'kader' | 'konsulen'
  kind: 'info' | 'ok' | 'warn'
  title: string
  body: string
  date: string
  read: boolean
}

// Status z-score Aisyah (Perlu Konsultasi) — dipakai ulang di beberapa halaman.
const aisyahIndices: IndexResult[] = [
  { key: 'bbu', label: 'BB/U', category: 'Berat badan kurang', z: '−2,2 SD', status: 'warn' },
  { key: 'tbu', label: 'TB/U', category: 'Sangat pendek', z: '−3,3 SD', status: 'danger' },
  { key: 'bbtb', label: 'BB/TB', category: 'Berisiko gizi lebih', z: '+1,1 SD', status: 'warn' },
]

const citraIndices: IndexResult[] = [
  { key: 'bbu', label: 'BB/U', category: 'Berat badan kurang', z: '−2,1 SD', status: 'warn' },
  { key: 'tbu', label: 'TB/U', category: 'Sangat pendek', z: '−3,1 SD', status: 'danger' },
  { key: 'bbtb', label: 'BB/TB', category: 'Gizi baik', z: '−0,4 SD', status: 'ok' },
]

const dinaIndices: IndexResult[] = [
  { key: 'bbu', label: 'BB/U', category: 'Berat badan kurang', z: '−2,4 SD', status: 'warn' },
  { key: 'tbu', label: 'TB/U', category: 'Sangat pendek', z: '−3,2 SD', status: 'danger' },
  { key: 'bbtb', label: 'BB/TB', category: 'Gizi baik', z: '−0,8 SD', status: 'ok' },
]

const bagasIndices: IndexResult[] = [
  { key: 'bbu', label: 'BB/U', category: 'Berat badan normal', z: '−0,6 SD', status: 'ok' },
  { key: 'tbu', label: 'TB/U', category: 'Normal', z: '−0,8 SD', status: 'ok' },
  { key: 'bbtb', label: 'BB/TB', category: 'Gizi baik', z: '−0,5 SD', status: 'ok' },
]

// Daftar anak + riwayat kunjungannya.
export const children: Child[] = [
  {
    id: 'c1',
    name: 'Aisyah Putri',
    initials: 'AP',
    nik: '3273010101200001',
    sex: 'P',
    age: '8 bulan',
    motherName: 'Sari',
    posyandu: 'Posyandu Melati',
    allergies: 'Tidak ada alergi',
    preferences: 'Bubur, telur, sayur',
    dailyBudget: 'Rp 25.000',
    measuredToday: false,
    visits: [
      {
        id: 'v-c1-2',
        date: '14 Okt 2026',
        age: '6 bulan',
        weightKg: '5,6',
        heightCm: '59',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'konsultasi',
        alertLabel: 'Perlu Konsultasi',
        indices: aisyahIndices,
      },
      {
        id: 'v-c1-1',
        date: '14 Nov 2026',
        age: '7 bulan',
        weightKg: '5,8',
        heightCm: '60',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'konsultasi',
        alertLabel: 'Perlu Konsultasi',
        indices: aisyahIndices,
      },
    ],
    chartPoints: [
      { x: 103.0, y: 95.8 },
      { x: 114.8, y: 94.2 },
      { x: 126.7, y: 92.5 },
    ],
  },
  {
    id: 'c2',
    name: 'Bagas Ramadhan',
    initials: 'BR',
    nik: '3273010101200002',
    sex: 'L',
    age: '11 bulan',
    motherName: 'Dewi',
    posyandu: 'Posyandu Melati',
    allergies: 'Telur',
    preferences: 'Nasi lembut, ikan',
    dailyBudget: 'Rp 30.000',
    measuredToday: false,
    visits: [
      {
        id: 'v-c2-2',
        date: '14 Okt 2026',
        age: '9 bulan',
        weightKg: '8,4',
        heightCm: '72',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'aman',
        alertLabel: 'Aman',
        indices: bagasIndices,
      },
      {
        id: 'v-c2-1',
        date: '14 Nov 2026',
        age: '10 bulan',
        weightKg: '8,6',
        heightCm: '73',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'aman',
        alertLabel: 'Aman',
        indices: bagasIndices,
      },
    ],
    chartPoints: [
      { x: 138.5, y: 72.7 },
      { x: 150.3, y: 71.9 },
      { x: 162.2, y: 71.0 },
    ],
  },
  {
    id: 'c3',
    name: 'Citra Nabila',
    initials: 'CN',
    nik: '3273010101200003',
    sex: 'P',
    age: '6 bulan',
    motherName: 'Rina',
    posyandu: 'Posyandu Melati',
    allergies: 'Tidak ada alergi',
    preferences: 'ASI, bubur',
    dailyBudget: 'Rp 20.000',
    measuredToday: false,
    visits: [
      {
        id: 'v-c3-2',
        date: '14 Okt 2026',
        age: '4 bulan',
        weightKg: '5,0',
        heightCm: '56',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'konsultasi',
        alertLabel: 'Perlu Konsultasi',
        indices: citraIndices,
      },
      {
        id: 'v-c3-1',
        date: '14 Nov 2026',
        age: '5 bulan',
        weightKg: '5,1',
        heightCm: '57',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'konsultasi',
        alertLabel: 'Perlu Konsultasi',
        indices: citraIndices,
      },
    ],
    chartPoints: [
      { x: 79.3, y: 100.8 },
      { x: 91.2, y: 99.9 },
      { x: 103.0, y: 99.1 },
    ],
  },
  {
    id: 'c4',
    name: 'Dina Lestari',
    initials: 'DL',
    nik: '3273010101200004',
    sex: 'P',
    age: '9 bulan',
    motherName: 'Yuni',
    posyandu: 'Posyandu Melati',
    allergies: 'Tidak ada alergi',
    preferences: 'Bubur, buah',
    dailyBudget: 'Rp 22.000',
    measuredToday: true,
    visits: [
      {
        id: 'v-c4-1',
        date: '23 Des 2026',
        age: '9 bulan',
        weightKg: '6,8',
        heightCm: '64',
        measureType: 'Telentang',
        condition: 'Sehat',
        notes: '',
        alert: 'konsultasi',
        alertLabel: 'Perlu Konsultasi',
        indices: dinaIndices,
      },
    ],
    chartPoints: [{ x: 138.5, y: 85.9 }],
  },
]

// Kasus eskalasi yang sudah diajukan Kader ke Konsulen.
export const escalations: Escalation[] = [
  {
    id: 'ESK-2026-0142',
    childId: 'c1',
    visitId: 'v-c1-1',
    clinicalNote:
      'Anak tampak lesu, nafsu makan menurun 3 hari. Ibu mengatakan anak sering diare. Berat turun 0,4 kg dari kunjungan sebelumnya.',
    status: 'menunggu-telaah',
    submittedBy: 'Rina',
    submittedAt: '23 Des 2026, 09.12',
  },
  {
    id: 'ESK-2026-0139',
    childId: 'c4',
    visitId: 'v-c4-1',
    clinicalNote: 'Berat badan tidak naik selama dua bulan. Nafsu makan baik, tetapi sering batuk pilek.',
    status: 'menunggu-telaah',
    submittedBy: 'Rina',
    submittedAt: '22 Nov 2026, 15.40',
  },
]

// Notifikasi untuk Kader.
export const notifications: AppNotification[] = [
  {
    id: 'n1',
    audience: 'kader',
    kind: 'ok',
    title: 'Kasus masuk antrean',
    body: 'Eskalasi Aisyah Putri diterima Konsulen dan menunggu telaah.',
    date: '23 Des 2026',
    read: false,
  },
  {
    id: 'n2',
    audience: 'kader',
    kind: 'warn',
    title: 'Pengingat kunjungan H-3',
    body: 'Jadwal Posyandu berikutnya 3 hari lagi. Bawa buku KIA.',
    date: '20 Des 2026',
    read: true,
  },
]

// Fungsi bantu sederhana: cari anak berdasarkan id.
export function childById(id: string): Child | undefined {
  return children.find((c) => c.id === id)
}

// Fungsi bantu sederhana: cari eskalasi milik anak.
export function escalationOf(childId: string): Escalation | undefined {
  return escalations.find((e) => e.childId === childId)
}

// Fungsi bantu sederhana: kunjungan terakhir anak.
export function latestVisit(child: Child): Visit {
  return child.visits[child.visits.length - 1]
}
