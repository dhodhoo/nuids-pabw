import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'md' | 'sm'
  loading?: boolean
  loadingLabel?: string
  block?: boolean
}

// Tombol standar. Hanya mengatur tampilan, logika klik ada di halaman.
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel = 'Menyimpan…',
  block = false,
  disabled,
  children,
  className = '',
  ...rest
}: Props) {
  let cls = 'btn'
  if (variant === 'secondary') cls += ' btn--secondary'
  if (variant === 'danger') cls += ' btn--danger'
  if (size === 'sm') cls += ' btn--sm'
  if (block) cls += ' btn--block'
  if (className) cls += ' ' + className

  return (
    <button
      type="button"
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <>
          <span className="spinner" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}
