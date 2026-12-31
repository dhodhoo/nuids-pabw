import { Check } from 'lucide-react'

// Indikator langkah form. Contoh pemakaian:
// <Stepper steps={['Pengukuran', 'Kondisi & catatan', 'Tinjau & simpan']} current={1} />
// current dimulai dari 1; langkah sebelumnya ditandai selesai (centang), langkah sesudahnya menunggu.
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol
      className="stepper"
      style={{ listStyle: 'none', margin: 0, padding: 0 }}
      aria-label="Langkah pengisian"
    >
      {steps.map((label, i) => {
        const state = i < current - 1 ? 'done' : i === current - 1 ? 'current' : 'todo'
        return (
          <li
            key={label}
            className={`stepper__item stepper__item--${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="stepper__dot" aria-hidden="true">
              {state === 'done' ? <Check size={16} strokeWidth={3} /> : i + 1}
            </span>
            <span className={'stepper__label' + (state === 'current' ? ' stepper__label--on' : '')}>
              {state === 'done' ? <span className="sr-only">Selesai: </span> : null}
              {state === 'current' ? <span className="sr-only">Sedang diisi: </span> : null}
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
