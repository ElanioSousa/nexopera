import type { AuthUser } from '@/types'
import { fetcher, postFetcher, postEmptyFetcher } from '@/lib/api'
import { getAccessToken, setAccessToken } from '@/auth/token-store'
import { securityLogger } from '@/lib/security-logger'

export class AuthError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

type Papel = 'CLIENTE' | 'TECNICO' | 'ADMIN'

// Backend só conhece três papéis; mapeados para os rótulos que o sistema de
// permissões (src/auth/permissions.ts) já usa.
const roleLabels: Record<Papel, string> = {
  ADMIN: 'Administrador',
  TECNICO: 'Coordenador',
  CLIENTE: 'Usuário',
}

interface LoginResponse {
  accessToken: string
  usuario?: { id: string; nome: string; papel: Papel }
  precisaTrocarSenha?: boolean
}

interface MeResponse {
  id: string
  nome: string
  email: string
  papel: Papel
  ultimoLogin: string | null
}

function toAuthUser(data: { id: string; nome: string; email: string; papel: Papel }): AuthUser {
  return {
    id: data.id,
    name: data.nome,
    email: data.email,
    role: roleLabels[data.papel],
    createdAt: '',
  }
}

// Synchronous snapshot of the current user, for callers (e.g. ticket-store's
// client-side permission checks) that can't await a network round trip.
// Kept in sync by every function below that resolves or clears the session.
let cachedUser: AuthUser | null = null

export function getStoredUser(): AuthUser | null {
  return cachedUser
}

/** Clears local session state without calling the server — for reacting to a 401 mid-session. */
export function clearSession(): void {
  setAccessToken(null)
  cachedUser = null
}

export interface LoginResult {
  user: AuthUser | null
  mustChangePassword: boolean
}

export async function login(email: string, senha: string): Promise<LoginResult> {
  const response = await postFetcher<LoginResponse>('/auth/login', { email, senha })
  setAccessToken(response.accessToken)

  if (response.precisaTrocarSenha) {
    cachedUser = null
    securityLogger.log({ type: 'auth_login', email, details: { successful: true, mustChangePassword: true } })
    return { user: null, mustChangePassword: true }
  }

  if (!response.usuario) {
    throw new AuthError('invalid_response', 'Resposta inesperada do servidor.')
  }

  securityLogger.log({ type: 'auth_login', userId: response.usuario.id, email, details: { successful: true } })
  cachedUser = toAuthUser({ ...response.usuario, email })
  return { user: cachedUser, mustChangePassword: false }
}

/** Called on app boot: trades the httpOnly refresh cookie for a fresh access token. */
export async function restoreSession(): Promise<AuthUser | null> {
  try {
    const response = await postEmptyFetcher<{ accessToken: string }>('/auth/refresh')
    setAccessToken(response.accessToken)
    return await me()
  } catch {
    setAccessToken(null)
    return null
  }
}

export async function me(): Promise<AuthUser | null> {
  if (!getAccessToken()) {
    cachedUser = null
    return null
  }
  try {
    const data = await fetcher<MeResponse>('/auth/me')
    cachedUser = toAuthUser(data)
    return cachedUser
  } catch {
    cachedUser = null
    return null
  }
}

/** First-access flow: uses the restricted TROCA_SENHA token issued by login(). No new session is opened afterwards — the user must log in again. */
export async function trocarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
  await postFetcher<void>('/auth/trocar-senha', { senhaAtual, novaSenha })
  setAccessToken(null)
  cachedUser = null
  securityLogger.log({ type: 'password_change', details: { successful: true, firstAccess: true } })
}

/** Voluntary change from a logged-in session. Backend revokes all sessions, so the user is logged out too. */
export async function alterarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
  await postFetcher<void>('/auth/alterar-senha', { senhaAtual, novaSenha })
  setAccessToken(null)
  cachedUser = null
  securityLogger.log({ type: 'password_change', details: { successful: true } })
}

/**
 * Pede o link de redefinicao.
 *
 * O back-end responde 204 tanto para email cadastrado quanto para
 * inexistente -- de proposito. Nao ha como (nem porque) o front distinguir:
 * a tela mostra a mesma mensagem nos dois casos.
 */
export async function solicitarRecuperacao(email: string): Promise<void> {
  await postFetcher<void>('/auth/esqueci-senha', {
    email: email.trim().toLowerCase(),
  })
}

/** Redefine a senha usando o token do link recebido por email. */
export async function redefinirSenha(token: string, novaSenha: string): Promise<void> {
  await postFetcher<void>('/auth/redefinir-senha', { token, novaSenha })
}

export async function logout(): Promise<void> {
  const token = getAccessToken()
  setAccessToken(null)
  cachedUser = null
  try {
    await postEmptyFetcher('/auth/logout')
  } catch {
    // best effort — the access token is already cleared client-side
  }
  if (token) {
    securityLogger.log({ type: 'auth_logout', details: { successful: true } })
  }
}
