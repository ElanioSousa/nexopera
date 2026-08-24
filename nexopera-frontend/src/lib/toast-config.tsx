import { useEffect, useState } from 'react'
import { Toaster } from 'react-hot-toast'

const MOBILE_QUERY = '(max-width: 640px)'

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches,
  )

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY)
    const onChange = () => setIsMobile(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isMobile
}

export const ToastConfig = () => {
  const isMobile = useIsMobile()

  return (
    <Toaster
      position={isMobile ? 'bottom-center' : 'top-right'}
      containerStyle={isMobile ? { bottom: 16, left: 12, right: 12 } : undefined}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--color-nex-card)',
          color: 'var(--color-nex-text)',
          border: '1px solid var(--color-nex-card-border)',
          borderRadius: '12px',
          fontSize: '14px',
          padding: '12px 16px',
          maxWidth: isMobile ? '100%' : undefined,
        },
      }}
    />
  )
}
