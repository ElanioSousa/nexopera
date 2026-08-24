// Sem VITE_API_URL definido (ex.: sem .env.development criado localmente),
// cai num default sensato em dev para não depender de configurar o arquivo
// toda vez que o backend sobe em localhost:3333.
const DEFAULT_DEV_API_URL = 'http://localhost:3333'

export const env = {
  apiUrl: (import.meta.env.VITE_API_URL as string) || (import.meta.env.DEV ? DEFAULT_DEV_API_URL : ''),
  appEnv: import.meta.env.VITE_APP_ENV as string,
  appName: import.meta.env.VITE_APP_NAME as string,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const

export function getApiUrl(path = ''): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (!env.apiUrl) return normalizedPath
  const base = env.apiUrl.replace(/\/$/, '')
  return `${base}${normalizedPath}`
}
