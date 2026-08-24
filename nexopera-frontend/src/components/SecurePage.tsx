import { useEffect, type ReactNode } from 'react'

interface SecurePageProps {
  children: ReactNode
}

export function SecurePage({ children }: SecurePageProps) {
  useEffect(() => {
    // Prevent caching of sensitive pages
    const metaCache = document.createElement('meta')
    metaCache.httpEquiv = 'Cache-Control'
    metaCache.content = 'no-cache, no-store, must-revalidate'
    document.head.appendChild(metaCache)

    const metaPragma = document.createElement('meta')
    metaPragma.httpEquiv = 'Pragma'
    metaPragma.content = 'no-cache'
    document.head.appendChild(metaPragma)

    const metaExpires = document.createElement('meta')
    metaExpires.httpEquiv = 'Expires'
    metaExpires.content = '0'
    document.head.appendChild(metaExpires)

    return () => {
      // Cleanup meta tags on unmount
      document.head.removeChild(metaCache)
      document.head.removeChild(metaPragma)
      document.head.removeChild(metaExpires)
    }
  }, [])

  return <>{children}</>
}
