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
// Ikon diletakkan di dalam lingkaran bernada agar mudah dikenali.
export function EmptyState({ title, description, icon: Icon = Inbox, action }: Props) {
  return (
    <div className="card stack emptystate">
      <span className="emptystate__icon" aria-hidden="true">
        <Icon size={28} strokeWidth={1.8} />
      </span>
      <h3 className="h3">{title}</h3>
      {description ? <p className="sub">{description}</p> : null}
      {action}
    </div>
  )
}
