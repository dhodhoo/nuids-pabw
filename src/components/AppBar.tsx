import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Props {
  title: string
  back?: boolean | string
  right?: ReactNode
}

export function AppBar({ title, back = false, right }: Props) {
  const navigate = useNavigate()
  return (
    <header className="appbar">
      {back ? (
        <button
          type="button"
          className="iconbtn"
          aria-label="Kembali"
          onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </button>
      ) : null}
      <h1 className="appbar__title" title={title}>{title}</h1>
      {right}
    </header>
  )
}
