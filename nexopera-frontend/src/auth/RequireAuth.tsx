import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { SecurePage } from '@/components/SecurePage'

export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  useEffect(() => {
    // Prevent browser cache of authenticated pages
    window.history.scrollRestoration = 'manual'
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-nex-gray flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Carregando...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return (
    <SecurePage>
      <Outlet />
    </SecurePage>
  )
}