import { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'

// Banner status koneksi (PDF §2.5: tanpa sinkronisasi luring).
export function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (!offline) return null
  return (
    <div className="alertbanner alertbanner--warn" role="status">
      <WifiOff size={18} aria-hidden="true" />
      <span>Anda sedang offline. Data terbaru belum dapat diambil.</span>
    </div>
  )
}
