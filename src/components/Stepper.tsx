const LABELS = ['Pengukuran', 'Kondisi & catatan', 'Tinjau & simpan']

// Indikator 3 langkah form pengukuran. step = langkah yang sedang dibuka (1, 2, atau 3).
export function Stepper({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol className="stepper" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Langkah pengisian">
      {LABELS.map((label, i) => (
        <li key={label}>
          <div className={'stepper__bar' + (i < step ? ' stepper__bar--on' : '')} />
          <div className={'stepper__label' + (i === step - 1 ? ' stepper__label--on' : '')}>
            {label}
          </div>
        </li>
      ))}
    </ol>
  )
}
