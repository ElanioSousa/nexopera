import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export function useOfflineStatus() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const onOnline = () => { setIsOffline(false); toast.success('Conexão restabelecida') }
    const onOffline = () => { setIsOffline(true); toast.error('Você está offline.') }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline) }
  }, [])
  return isOffline
}
