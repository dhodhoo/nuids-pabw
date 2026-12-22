import { createContext, useContext, useEffect, useReducer } from 'react'
import type { ReactNode } from 'react'
import { seedState } from './seed'
import { computeZScore } from './zscore'
import type { AppNotification, AppState, Child, Escalation, Visit } from './types'

// ============================================================
// STORE APLIKASI (data dummy di memori React)
// ------------------------------------------------------------
// Semua data disimpan di useState/useReducer React, BUKAN di
// localStorage. Jadi saat halaman di-refresh, data kembali ke
// data dummy awal dari seed.ts.
// ============================================================

/** Daftar "perintah" yang bisa mengubah state. */
type Action =
  | { type: 'theme'; theme: 'light' | 'dark' }
  | { type: 'visit/add'; visit: Visit }
  | { type: 'escalation/add'; escalation: Escalation; notifications?: AppNotification[] }
  | { type: 'escalation/start'; id: string; by: string; at: string; notification?: AppNotification }
  | { type: 'notification/read'; id: string }

/**
 * Reducer = fungsi yang menerima state lama + action,
 * lalu mengembalikan state baru. Tidak mengubah state lama langsung.
 */
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'theme':
      return { ...state, theme: action.theme }

    case 'visit/add':
      return { ...state, visits: [...state.visits, action.visit] }

    case 'escalation/add':
      return {
        ...state,
        escalations: [action.escalation, ...state.escalations],
        notifications: action.notifications
          ? [...action.notifications, ...state.notifications]
          : state.notifications,
      }

    case 'escalation/start':
      return {
        ...state,
        escalations: state.escalations.map((e) =>
          e.id === action.id
            ? { ...e, status: 'dalam-telaah', startedAt: action.at, startedBy: action.by }
            : e,
        ),
        notifications: action.notification
          ? [action.notification, ...state.notifications]
          : state.notifications,
      }

    case 'notification/read':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n,
        ),
      }

    default:
      return state
  }
}

/** Membuat ID eskalasi berikutnya, misalnya ESK-2026-0143. */
function nextId(escalations: Escalation[]): string {
  let max = 0
  for (const e of escalations) {
    const match = /^ESK-2026-(\d+)$/.exec(e.id)
    if (match) max = Math.max(max, Number(match[1]))
  }
  return `ESK-2026-${String(max + 1).padStart(4, '0')}`
}

// Bentuk data yang dibagikan lewat React Context ke semua halaman.
interface Store {
  state: AppState
  setTheme: (theme: 'light' | 'dark') => void
  childById: (id: string) => Child | undefined
  visitsOf: (childId: string) => Visit[]
  latestVisitOf: (childId: string) => Visit | undefined
  escalationFor: (visitId: string) => Escalation | undefined
  latestEscalationOf: (childId: string) => Escalation | undefined
  addVisit: (
    child: Child,
    input: {
      date: string
      weightKg: number
      heightCm: number
      measureType: Visit['measureType']
      condition: Visit['condition']
      notes: string
    },
  ) => Visit
  addEscalation: (input: {
    childId: string
    visitId: string
    clinicalNote: string
  }) => { escalation: Escalation; created: boolean }
  startReview: (id: string) => void
  markRead: (id: string) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  // State awal = data dummy dari seed.ts (disimpan di memori saja).
  const [state, dispatch] = useReducer(reducer, undefined, seedState)

  // Tema terang/gelap dipasang sebagai atribut <html data-theme="dark">.
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme === 'dark' ? 'dark' : ''
  }, [state.theme])

  // ---- Fungsi bantu untuk membaca data ----

  function childById(id: string) {
    return state.children.find((c) => c.id === id)
  }

  function visitsOf(childId: string) {
    return state.visits
      .filter((v) => v.childId === childId)
      .sort((a, b) => b.date.localeCompare(a.date)) // terbaru di atas
  }

  function latestVisitOf(childId: string) {
    return visitsOf(childId)[0]
  }

  function escalationFor(visitId: string) {
    return state.escalations.find((e) => e.visitId === visitId)
  }

  function latestEscalationOf(childId: string) {
    return state.escalations.find((e) => e.childId === childId)
  }

  // ---- Fungsi aksi yang dipanggil dari halaman ----

  function setTheme(theme: 'light' | 'dark') {
    dispatch({ type: 'theme', theme })
  }

  /** Hitung z-score lalu simpan kunjungan baru. */
  function addVisit(
    child: Child,
    input: {
      date: string
      weightKg: number
      heightCm: number
      measureType: Visit['measureType']
      condition: Visit['condition']
      notes: string
    },
  ) {
    const result = computeZScore({
      birthDate: child.birthDate,
      sex: child.sex,
      measuredAt: input.date,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      measureType: input.measureType,
    })

    const visit: Visit = {
      id: `v-${Date.now()}`,
      childId: child.id,
      date: input.date,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      measureType: input.measureType,
      condition: input.condition,
      notes: input.notes,
      result,
    }

    dispatch({ type: 'visit/add', visit })
    return visit
  }

  /** Buat eskalasi baru. Kalau kunjungan ini sudah pernah dieskalasi, kembalikan yang lama. */
  function addEscalation(input: { childId: string; visitId: string; clinicalNote: string }) {
    const existing = state.escalations.find((e) => e.visitId === input.visitId)
    if (existing) return { escalation: existing, created: false }

    const id = nextId(state.escalations)
    const now = new Date().toISOString()
    const escalation: Escalation = {
      id,
      childId: input.childId,
      visitId: input.visitId,
      clinicalNote: input.clinicalNote,
      status: 'menunggu-telaah',
      submittedBy: 'Rina',
      submittedAt: now,
    }

    const child = state.children.find((c) => c.id === input.childId)
    const name = child?.name ?? 'anak'

    // Dua notifikasi: satu untuk Kader, satu untuk Konsulen.
    const notifications: AppNotification[] = [
      {
        id: `n-${Date.now()}-k`,
        audience: 'kader',
        kind: 'ok',
        title: 'Kasus masuk antrean',
        body: `Eskalasi ${name} diterima Konsulen dan menunggu telaah.`,
        createdAt: now,
        read: false,
      },
      {
        id: `n-${Date.now()}-c`,
        audience: 'konsulen',
        kind: 'warn',
        title: 'Eskalasi baru menunggu telaah',
        body: `${name} · ${id} · Growth Alert Perlu Konsultasi.`,
        createdAt: now,
        read: false,
      },
    ]

    dispatch({ type: 'escalation/add', escalation, notifications })
    return { escalation, created: true }
  }

  /** Konsulen menekan "Mulai telaah": status menjadi Dalam Telaah + notifikasi untuk Kader. */
  function startReview(id: string) {
    const esc = state.escalations.find((e) => e.id === id)
    const child = esc ? state.children.find((c) => c.id === esc.childId) : undefined
    const now = new Date().toISOString()

    dispatch({
      type: 'escalation/start',
      id,
      by: 'dr. Ratna Sari',
      at: now,
      notification: {
        id: `n-${Date.now()}-r`,
        audience: 'kader',
        kind: 'info',
        title: 'Eskalasi sedang ditelaah',
        body: `dr. Ratna Sari mulai menelaah kasus ${child?.name ?? 'anak'} (${id}).`,
        createdAt: now,
        read: false,
      },
    })
  }

  function markRead(id: string) {
    dispatch({ type: 'notification/read', id })
  }

  return (
    <StoreContext.Provider
      value={{
        state,
        setTheme,
        childById,
        visitsOf,
        latestVisitOf,
        escalationFor,
        latestEscalationOf,
        addVisit,
        addEscalation,
        startReview,
        markRead,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

/** Hook untuk memakai store di halaman mana pun. */
export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return ctx
}
