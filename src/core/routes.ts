import type { ReactNode } from 'react'

export type Owner = 'Azka' | 'Fasya' | 'Hekal' | 'Ridho' | 'Bersama'

// Kontrak satu route modul.
export interface AppRoute {
  path: string
  label: string
  sd: string
  owner: Owner
  element: ReactNode
}
