import type { ReactNode } from 'react'
import type { Child } from '../data'

interface Props {
  child: Child
  meta?: ReactNode
  right?: ReactNode
  onClick?: () => void
  compact?: boolean
}

// Kartu anak: avatar, nama, umur, nama ibu, posyandu, dan lencana status.
export function ChildCard({ child, meta, right, onClick, compact }: Props) {
  const isi = (
    <>
      <span className="avatar" aria-hidden="true">
        {child.initials}
      </span>
      <span className="grow">
        <span className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
          <span className="childcard__name">{child.name}</span>
          {right}
        </span>
        <span className="childcard__meta" style={{ display: 'block' }}>
          {compact
            ? `${child.age} · Ibu ${child.motherName}`
            : `${child.age} · Ibu ${child.motherName} · ${child.posyandu}`}
        </span>
        {meta ? (
          <span className="childcard__meta" style={{ display: 'block' }}>
            {meta}
          </span>
        ) : null}
      </span>
    </>
  )

  if (onClick) {
    return (
      <button type="button" className="childcard" onClick={onClick}>
        {isi}
      </button>
    )
  }
  return <div className="childcard">{isi}</div>
}
