import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authService from '@/auth/auth-service'
import { onUnauthorized } from '@/lib/api'
import type { AuthUser } from '@/types'

// Access token lives 15 minutes server-side; refresh a bit before it expires.
const SILENT_REFRESH_MS = 12 * 60 * 1000

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  pendingPasswordChange: boolean
  login: (email: string, password: string) => Promise<{ mustChangePassword: boolean }>
  logout: () => Promise<void>
  trocarSenha: (senhaAtual: string, novaSenha: string) => Promise<void>
  alterarSenha: (currentPassword: string, newPassword: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [pendingPasswordChange, setPendingPasswordChange] = useState(false)

  useEffect(() => {
    let cancelled = false
    authService.restoreSession().then((restoredUser) => {
      if (!cancelled) {
        setUser(restoredUser)
        setIsLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return onUnauthorized(() => {
      authService.clearSession()
      setUser(null)
    })
  }, [])

  // Silent refresh keeps the session alive while the tab stays open.
  useEffect(() => {
    if (!user) return
    const timer = window.setInterval(() => {
      authService.restoreSession().then((refreshedUser) => {
        if (!refreshedUser) setUser(null)
      })
    }, SILENT_REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [user])

  const login = useCallback(async (email: string, password: string) => {
    const result = await authService.login(email, password)
    if (result.mustChangePassword) {
      setPendingPasswordChange(true)
      setUser(null)
      return { mustChangePassword: true }
    }
    setPendingPasswordChange(false)
    setUser(result.user)
    return { mustChangePassword: false }
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    setPendingPasswordChange(false)
  }, [])

  const trocarSenha = useCallback(async (senhaAtual: string, novaSenha: string) => {
    await authService.trocarSenha(senhaAtual, novaSenha)
    setPendingPasswordChange(false)
  }, [])

  const alterarSenha = useCallback(async (currentPassword: string, newPassword: string) => {
    await authService.alterarSenha(currentPassword, newPassword)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      pendingPasswordChange,
      login,
      logout,
      trocarSenha,
      alterarSenha,
    }),
    [user, isLoading, pendingPasswordChange, login, logout, trocarSenha, alterarSenha],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.')
  }
  return context
}
