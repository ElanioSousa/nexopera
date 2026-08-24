import { Navigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { hasPermission } from './permissions'
import type { Permission } from './permissions'
import type { ReactNode } from 'react'

interface PermissionGuardProps {
  permission: Permission | Permission[]
  children: ReactNode
  fallback?: ReactNode
}

export function PermissionGuard({ permission, children, fallback }: PermissionGuardProps) {
  const { user } = useAuth()
  
  const hasAccess = Array.isArray(permission)
    ? permission.some(p => hasPermission(user, p))
    : hasPermission(user, permission)

  if (!hasAccess) {
    return fallback || <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
