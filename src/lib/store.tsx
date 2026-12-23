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

  | { type: 'theme'; theme: 'light' | 'dark' }
  | { type: 'visit/add'; visit: Visit }
  | { type: 'escalation/add'; escalation: Escalation; notifications?: AppNotification[] }
  | { type: 'escalation/start'; id: string; by: string; at: string; notification?: AppNotification }
  | { type: 'notification/read'; id: string }
    case 'theme':
      return { ...state, theme: action.theme }
    case 'visit/add':
      return { ...state, visits: [...state.visits, action.visit] }
    case 'escalation/add':
      }
    case 'escalation/start':
            ? { ...e, status: 'dalam-telaah', startedAt: action.at, startedBy: action.by }
      }
    case 'notification/read':
      }
      return state
  let max = 0
    const match = /^ESK-2026-(\d+)$/.exec(e.id)
    if (match) max = Math.max(max, Number(match[1]))
  return `ESK-2026-${String(max + 1).padStart(4, '0')}`
  state: AppState
  setTheme: (theme: 'light' | 'dark') => void
  childById: (id: string) => Child | undefined
  visitsOf: (childId: string) => Visit[]
  latestVisitOf: (childId: string) => Visit | undefined
  escalationFor: (visitId: string) => Escalation | undefined
  latestEscalationOf: (childId: string) => Escalation | undefined
      date: string
      weightKg: number
      heightCm: number
      measureType: Visit['measureType']
      condition: Visit['condition']
      notes: string
  ) => Visit
    childId: string
    visitId: string
    clinicalNote: string
  }) => { escalation: Escalation; created: boolean }
  startReview: (id: string) => void
  markRead: (id: string) => void
const StoreContext = createContext<Store | null>(null)
  const [state, dispatch] = useReducer(reducer, undefined, seedState)
    document.documentElement.dataset.theme = state.theme === 'dark' ? 'dark' : ''
  }, [state.theme])
    return state.children.find((c) => c.id === id)
      .sort((a, b) => b.date.localeCompare(a.date)) // terbaru di atas
    return visitsOf(childId)[0]
    return state.escalations.find((e) => e.visitId === visitId)
    return state.escalations.find((e) => e.childId === childId)
  function setTheme(theme: 'light' | 'dark') {
    dispatch({ type: 'theme', theme })
      date: string
      weightKg: number
      heightCm: number
      measureType: Visit['measureType']
      condition: Visit['condition']
      notes: string
    })
    }
    dispatch({ type: 'visit/add', visit })
    return visit
  function addEscalation(input: { childId: string; visitId: string; clinicalNote: string }) {
    const existing = state.escalations.find((e) => e.visitId === input.visitId)
    if (existing) return { escalation: existing, created: false }
    const id = nextId(state.escalations)
    const now = new Date().toISOString()
      status: 'menunggu-telaah',
      submittedBy: 'Rina',
    }
    const child = state.children.find((c) => c.id === input.childId)
    const name = child?.name ?? 'anak'
        audience: 'kader',
        kind: 'ok',
        title: 'Kasus masuk antrean',
        audience: 'konsulen',
        kind: 'warn',
        title: 'Eskalasi baru menunggu telaah',
    ]
    dispatch({ type: 'escalation/add', escalation, notifications })
    return { escalation, created: true }
    const esc = state.escalations.find((e) => e.id === id)
    const child = esc ? state.children.find((c) => c.id === esc.childId) : undefined
    const now = new Date().toISOString()
      type: 'escalation/start',
      by: 'dr. Ratna Sari',
        audience: 'kader',
        kind: 'info',
        title: 'Eskalasi sedang ditelaah',
        body: `dr. Ratna Sari mulai menelaah kasus ${child?.name ?? 'anak'} (${id}).`,
    })
    dispatch({ type: 'notification/read', id })
  )
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return ctx