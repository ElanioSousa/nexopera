import { getApiUrl } from '@/config/env'
import { getAccessToken } from '@/auth/token-store'
import { isSafeEndpoint, sanitizeBody } from '@/lib/validation'

export class ApiError extends Error {
  status: number
  fields?: Record<string, string[]>

  constructor(message: string, status: number, fields?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

const REQUEST_TIMEOUT_MS = 15_000
const UNAUTHORIZED_EVENT = 'auth:unauthorized'

function buildHeaders(hasBody: boolean): HeadersInit {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  }
  if (hasBody) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getAccessToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

function assertSafeEndpoint(endpoint: string): void {
  if (!isSafeEndpoint(endpoint)) {
    throw new ApiError('Endpoint inválido.', 400)
  }
}

async function parseResponse<T>(response: Response, hadAuth: boolean): Promise<T> {
  if (!response.ok) {
    let message: string | undefined
    let fields: Record<string, string[]> | undefined
    try {
      const data = (await response.clone().json()) as { erro?: string; campos?: Record<string, string[]> }
      if (typeof data?.erro === 'string') message = data.erro
      if (data?.campos) fields = data.campos
    } catch {
      // non-JSON error body — fall back to generic message below
    }

    if (response.status === 401 && hadAuth) {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    }

    if (!message) {
      const statusMessages: Record<number, string> = {
        400: 'Requisição inválida. Verifique os dados enviados.',
        401: 'Sessão expirada. Faça login novamente.',
        403: 'Acesso negado. Você não tem permissão.',
        404: 'Recurso não encontrado.',
        408: 'Tempo de resposta excedido. Tente novamente.',
        429: 'Muitas tentativas. Aguarde um momento.',
        500: 'Erro interno do servidor. Tente novamente mais tarde.',
        502: 'Servidor indisponível no momento.',
        503: 'Serviço temporariamente indisponível.',
        504: 'Gateway do servidor demorou a responder.',
      }
      message = statusMessages[response.status] ?? `Erro na requisição: ${response.statusText}`
    }
    throw new ApiError(message, response.status, fields)
  }
  const text = await response.text()
  if (!text) return undefined as T
  try {
    return JSON.parse(text) as T
  } catch {
    return text as T
  }
}

async function request<T>(
  endpoint: string,
  init: RequestInit & { timeoutMs?: number },
): Promise<T> {
  assertSafeEndpoint(endpoint)
  const url = getApiUrl(endpoint)
  const method = (init.method ?? 'GET').toUpperCase()
  const idempotent = method === 'GET' || method === 'HEAD' || method === 'PUT' || method === 'DELETE' || method === 'OPTIONS'
  const maxAttempts = idempotent ? 3 : 1
  const hadAuth = !!(init.headers as Record<string, string> | undefined)?.Authorization

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), init.timeoutMs ?? REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch(url, { ...init, credentials: 'include', signal: controller.signal })
      if (response.status >= 500 && response.status < 600) {
        throw new ApiError(`Servidor indisponível (${response.status}).`, response.status)
      }
      return await parseResponse<T>(response, hadAuth)
    } catch (err) {
      const isTransient = !(err instanceof ApiError && (err.status === 400 || err.status === 401 || err.status === 403 || err.status === 404))
      if (attempt === maxAttempts - 1 || !isTransient) {
        if (err instanceof ApiError) throw err
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw new ApiError('Tempo de requisição excedido.', 408)
        }
        throw new ApiError('Falha de conexão com o servidor.', 0)
      }
      await new Promise((resolve) => setTimeout(resolve, 300 * Math.pow(2, attempt)))
    } finally {
      window.clearTimeout(timeout)
    }
  }

  throw new ApiError('Falha de conexão com o servidor.', 0)
}

export async function fetcher<T>(endpoint: string): Promise<T> {
  return request<T>(endpoint, { headers: buildHeaders(false) })
}

export async function postFetcher<T>(endpoint: string, data: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: 'POST',
    headers: buildHeaders(true),
    body: JSON.stringify(sanitizeBody(data)),
  })
}

/** POST with no body — for endpoints like /auth/refresh and /auth/logout that reject an empty JSON body. */
export async function postEmptyFetcher<T>(endpoint: string): Promise<T> {
  return request<T>(endpoint, { method: 'POST', headers: buildHeaders(false) })
}

export async function patchFetcher<T>(endpoint: string, data: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: 'PATCH',
    headers: buildHeaders(true),
    body: JSON.stringify(sanitizeBody(data)),
  })
}

/** DELETE — usado pela exclusao de chamado (restrita a ADMIN no back-end). */
export async function deleteFetcher<T>(endpoint: string): Promise<T> {
  return request<T>(endpoint, { method: 'DELETE', headers: buildHeaders(false) })
}

export function onUnauthorized(listener: () => void): () => void {
  const handler = () => listener()
  window.addEventListener(UNAUTHORIZED_EVENT, handler)
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, handler)
}
