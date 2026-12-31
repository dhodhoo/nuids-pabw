import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface Props {
  title: string
  description?: string
  icon?: LucideIcon
  action?: ReactNode
}

// Tampilan kosong yang ramah (belum ada data / filter tidak cocok).
export function EmptyState({ title, description, icon: Icon = Inbox, action }: Props) {
  return (
    <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 32 }}>
      <Icon size={28} aria-hidden="true" color="var(--text-muted)" />
      <h3 className="h3">{title}</h3>
      {description ? <p className="sub">{description}</p> : null}
      {action}
    </div>
  )
}
