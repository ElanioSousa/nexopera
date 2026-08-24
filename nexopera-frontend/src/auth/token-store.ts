// Access token in-memory only — never persisted (localStorage is XSS-readable).
// The backend keeps the refresh token in an httpOnly cookie instead.
let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
}
