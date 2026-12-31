// Indikator langkah form. Contoh pemakaian:
// <Stepper steps={['Pengukuran', 'Kondisi & catatan', 'Tinjau & simpan']} current={1} />
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="stepper" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Langkah pengisian">
      {steps.map((label, i) => (
        <li key={label}>
          <div className={'stepper__bar' + (i < current ? ' stepper__bar--on' : '')} />
          <div className={'stepper__label' + (i === current - 1 ? ' stepper__label--on' : '')}>
            {label}
          </div>
        </li>
      ))}
    </ol>
  )
}
