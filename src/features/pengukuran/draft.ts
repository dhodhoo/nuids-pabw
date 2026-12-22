import type { Condition, MeasureType } from '../../lib/types'
import { todayISO } from '../../lib/format'

export interface Draft {
  date: string
  weightRaw: string
  heightRaw: string
  measureType: MeasureType
  condition: Condition
  notes: string
}

export function emptyDraft(): Draft {
  return {
    date: todayISO(),
    weightRaw: '',
    heightRaw: '',
    measureType: 'telentang',
    condition: 'sehat',
    notes: '',
  }
}

// Draft disimpan di memori (Map), bukan localStorage/sessionStorage.
// Hilang saat halaman di-refresh; cukup untuk alur antar-langkah di prototipe ini.
const drafts = new Map<string, Draft>()

export function readDraft(childId: string): Draft {
  return { ...emptyDraft(), ...drafts.get(childId) }
}

export function writeDraft(childId: string, draft: Draft): void {
  drafts.set(childId, draft)
}

export function clearDraft(childId: string): void {
  drafts.delete(childId)
}
