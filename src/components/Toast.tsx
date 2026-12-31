import { useEffect } from 'react'
import { CheckCircle2, TriangleAlert } from 'lucide-react'

interface Props {
  message: string
  tone?: 'ok' | 'error'
  onDone?: () => void
}

// Toast singkat 4 detik (pesan berhasil/gagal).
export function Toast({ message, tone = 'ok', onDone }: Props) {
  useEffect(() => {
    if (!onDone) return
    const t = setTimeout(onDone, 4000)
    return () => clearTimeout(t)
  }, [message, onDone])

  return (
    <div className={'toast' + (tone === 'error' ? ' toast--error' : '')} role={tone === 'error' ? 'alert' : 'status'}>
      {tone === 'ok' ? (
        <CheckCircle2 size={20} aria-hidden="true" />
      ) : (
        <TriangleAlert size={20} aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  )
}
