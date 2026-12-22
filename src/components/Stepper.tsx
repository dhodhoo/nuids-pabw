const LABELS = ['Pengukuran', 'Kondisi & catatan', 'Tinjau & simpan']

export function Stepper({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol className="stepper" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Langkah pengisian">
      {LABELS.map((label, i) => {
        const on = i === step - 1
        return (
          <li key={label}>
            <div className={`stepper__bar${i < step ? ' stepper__bar--on' : ''}`} />
            <div className={`stepper__label${on ? ' stepper__label--on' : ''}`}>
              <span className="sr-only">Langkah {i + 1} dari 3: </span>
              {label}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
