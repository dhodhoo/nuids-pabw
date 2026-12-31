import type { ReactNode } from 'react'
import { Button } from './Button'
import { useDialogA11y } from './useDialogA11y'

interface Props {
  open: boolean
  title: string
  description?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
  children?: ReactNode
}

// Dialog konfirmasi (mis. cabut consent, hapus data, tolak rekomendasi).
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  tone = 'default',
  loading = false,
  onConfirm,
  onCancel,
  children,
}: Props) {
  const ref = useDialogA11y(open, onCancel)
  if (!open) return null
  return (
    <>
      <div className="scrim" onClick={loading ? undefined : onCancel} />
      <div className="dialog" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}>
        <h2 className="h2">{title}</h2>
        {description ? <div className="sub" style={{ marginTop: 8 }}>{description}</div> : null}
        {children ? <div style={{ marginTop: 12 }}>{children}</div> : null}
        <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </>
  )
}
