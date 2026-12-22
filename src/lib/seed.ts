// DATA DUMMY AWAL APLIKASI.
// File ini menentukan isi aplikasi saat pertama dibuka (tanpa backend, tanpa localStorage).
// Ubah data di sini kalau ingin mengganti nama anak, kunjungan, atau eskalasi contoh.

import { computeZScore } from './zscore'
import type { AppState, Child, Escalation, Visit } from './types'

const NOW = new Date()
const iso = (d: Date) => d.toISOString()

function monthsAgo(n: number, day = 14): string {
  const d = new Date(NOW.getFullYear(), NOW.getMonth() - n, day, 9, 0, 0)
  return iso(d)
}

function birthFromAge(months: number): string {
  const d = new Date(NOW.getFullYear(), NOW.getMonth() - months, 12)
  return d.toISOString().slice(0, 10)
}

// Tiga anak contoh untuk Posyandu Melati.
const children: Child[] = [
  {
    id: 'c1',
    name: 'Aisyah Putri',
    nik: '3273010101200001',
    birthDate: birthFromAge(8),
    sex: 'P',
    motherName: 'Sari',
    posyandu: 'Posyandu Melati',
    allergies: 'Tidak ada alergi',
    preferences: 'Bubur, telur, sayur',
    dailyBudget: 25000,
    status: 'aktif',
  },
  {
    id: 'c2',
    name: 'Bagas Ramadhan',
    nik: '3273010101200002',
    birthDate: birthFromAge(11),
    sex: 'L',
    motherName: 'Dewi',
    posyandu: 'Posyandu Melati',
    allergies: 'Telur',
    preferences: 'Nasi lembut, ikan',
    dailyBudget: 30000,
    status: 'aktif',
  },
  {
    id: 'c3',
    name: 'Citra Nabila',
    nik: '3273010101200003',
    birthDate: birthFromAge(6),
    sex: 'P',
    motherName: 'Rina',
    posyandu: 'Posyandu Melati',
    allergies: 'Tidak ada alergi',
    preferences: 'ASI, bubur',
    dailyBudget: 20000,
    status: 'aktif',
  },
]

// Kunjungan contoh; z-score dihitung otomatis dari data berat/tinggi di bawah.
function seedVisits(): Visit[] {
  const out: Visit[] = []
  const push = (
    childId: string,
    monthsBack: number,
    day: number,
    weightKg: number,
    heightCm: number,
    measureType: Visit['measureType'],
  ) => {
    const child = children.find((c) => c.id === childId)!
    const date = monthsAgo(monthsBack, day)
    const result = computeZScore({
      birthDate: child.birthDate,
      sex: child.sex,
      measuredAt: date,
      weightKg,
      heightCm,
      measureType,
    })
    out.push({
      id: `v-${childId}-${monthsBack}`,
      childId,
      date,
      weightKg,
      heightCm,
      measureType,
      condition: 'sehat',
      notes: '',
      result,
    })
  }
  // Aisyah: 2 kunjungan lalu, status Perlu Konsultasi (TB/U < -3 SD)
  push('c1', 2, 14, 5.6, 59, 'telentang')
  push('c1', 1, 14, 5.8, 60, 'telentang')
  // Bagas: gizi baik
  push('c2', 2, 14, 8.4, 72, 'telentang')
  push('c2', 1, 14, 8.6, 73, 'telentang')
  // Citra: pendek, perlu konsultasi
  push('c3', 1, 14, 5.2, 57, 'telentang')
  return out
}

const visits = seedVisits()

// Dua kasus eskalasi contoh untuk ditampilkan di antrean Konsulen.
const escalations: Escalation[] = [
  {
    id: 'ESK-2026-0142',
    childId: 'c1',
    visitId: 'v-c1-1',
    clinicalNote:
      'Anak tampak lesu, nafsu makan menurun 3 hari. Ibu mengatakan anak sering diare. Berat turun 0,4 kg dari kunjungan sebelumnya.',
    status: 'menunggu-telaah',
    submittedBy: 'Rina',
    submittedAt: monthsAgo(0, 23).replace(/T.*/, 'T09:12:00'),
  },
  {
    id: 'ESK-2026-0139',
    childId: 'c3',
    visitId: 'v-c3-1',
    clinicalNote: 'Berat badan tidak naik selama dua bulan. Nafsu makan baik, tetapi sering batuk pilek.',
    status: 'menunggu-telaah',
    submittedBy: 'Rina',
    submittedAt: monthsAgo(1, 22).replace(/T.*/, 'T15:40:00'),
  },
]

/** Mengembalikan seluruh state awal aplikasi (dipanggil store saat pertama kali). */
export function seedState(): AppState {
  return {
    children,
    visits,
    escalations,
    notifications: [
      {
        id: 'n1',
        audience: 'kader',
        kind: 'ok',
        title: 'Kasus masuk antrean',
        body: 'Eskalasi Aisyah Putri diterima Konsulen dan menunggu telaah.',
        createdAt: monthsAgo(0, 23).replace(/T.*/, 'T09:12:00'),
        read: false,
      },
      {
        id: 'n2',
        audience: 'kader',
        kind: 'warn',
        title: 'Pengingat kunjungan H-3',
        body: 'Jadwal Posyandu berikutnya 3 hari lagi. Bawa buku KIA.',
        createdAt: monthsAgo(0, 20).replace(/T.*/, 'T08:00:00'),
        read: true,
      },
    ],
    theme: 'light',
  }
}
