import type { ReactNode } from 'react'

interface Props {
  label: string
  htmlFor: string
  unit?: string
  helper?: string
  error?: string
  children: ReactNode
}

// Pembungkus input: label di atas, satuan menempel (kg/cm), pesan bantuan atau galat.
export function Field({ label, htmlFor, unit, helper, error, children }: Props) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      <div className={'field__control' + (error ? ' field__control--error' : '')}>
        {children}
        {unit ? <span className="field__unit">{unit}</span> : null}
      </div>
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="field__helper">{helper}</p>
      ) : null}
    </div>
  )
}
