import type { ReactNode } from 'react'
import { initials, monthsLabel } from '../lib/format'
import { ageInMonths } from '../lib/zscore'
import type { Child } from '../lib/types'

interface Props {
  child: Child
  meta?: ReactNode
  right?: ReactNode
  selected?: boolean
  onClick?: () => void
  compact?: boolean
}

export function ChildCard({ child, meta, right, selected, onClick, compact }: Props) {
  const age = monthsLabel(ageInMonths(child.birthDate, new Date()))
  const content = (
    <>
      <span className="avatar" aria-hidden="true">
        {initials(child.name)}
      </span>
      <span className="grow">
        <span className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
          <span className="childcard__name">{child.name}</span>
          {right}
        </span>
        <span className="childcard__meta" style={{ display: 'block' }}>
          {compact ? `${age} · Ibu ${child.motherName}` : `${age} · Ibu ${child.motherName} · ${child.posyandu}`}
        </span>
        {meta ? (
          <span className="childcard__meta" style={{ display: 'block' }}>
            {meta}
          </span>
        ) : null}
      </span>
    </>
  )
  const cls = `childcard${selected ? ' childcard--selected' : ''}`
  if (onClick) {
    return (
      <button type="button" className={cls} onClick={onClick} aria-pressed={selected}>
        {content}
      </button>
    )
  }
  return <div className={cls}>{content}</div>
}
