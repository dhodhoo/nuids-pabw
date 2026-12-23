// Data SD-01, SD-02, SD-08. Disimpan di memori; data awal diambil dari src/data.ts.
import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { children as seedChildren, escalations as seedEscalations } from '../../data'

export interface Child {
  id: string; name: string; nik: string; motherName: string; waliEmail?: string
  birthDate?: string; sex?: 'L' | 'P'
  allergies?: string; preferences?: string; dailyBudget?: number
  status: 'aktif' | 'menunggu-consent' | 'menunggu-profil' | 'ditangguhkan'
  consentLog?: string[]; deletionRequested?: boolean
}
export interface Decision { type: 'rujuk' | 'posyandu'; reason: string; instruction: string; by: string; at: string }
export interface Escalation {
  id: string; childId: string; clinicalNote: string
  status: 'menunggu-telaah' | 'dalam-telaah' | 'selesai'
  decision?: Decision
}

export const now = () => new Date().toLocaleString('id-ID')

function useData() {
  const [children, setChildren] = useState<Child[]>(() =>
    seedChildren.map((c) => ({ id: c.id, name: c.name, nik: c.nik, motherName: c.motherName, allergies: 'Tidak ada alergi', status: 'aktif' })),
  )
  const [escalations, setEscalations] = useState<Escalation[]>(() =>
    seedEscalations.map((e) => ({ id: e.id, childId: e.childId, clinicalNote: e.clinicalNote, status: e.status })),
  )
  const patch = (id: string, p: Partial<Escalation>) =>
    setEscalations((l) => l.map((e) => (e.id === id && !e.decision ? { ...e, ...p } : e)))
  return {
    state: { children, escalations },
    childById: (id: string) => children.find((c) => c.id === id),
    saveChild: (child: Child) =>
      setChildren((l) => (l.some((c) => c.id === child.id) ? l.map((c) => (c.id === child.id ? child : c)) : [...l, child])),
    startReview: (id: string) => patch(id, { status: 'dalam-telaah' }),
    decide: (id: string, input: Pick<Decision, 'type' | 'reason' | 'instruction'>) =>
      patch(id, { status: 'selesai', decision: { ...input, by: 'dr. Ratna Sari', at: now() } }),
  }
}

const Ctx = createContext<ReturnType<typeof useData> | null>(null)
export const useStore = () => useContext(Ctx)!
export function DataProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useData()}>{children}</Ctx.Provider>
}
