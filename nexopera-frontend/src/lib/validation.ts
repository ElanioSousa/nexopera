/* eslint-disable no-control-regex */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const ALL_WHITESPACE = /\s+/g
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface SanitizeOptions {
  maxLength?: number
  preserveNewlines?: boolean
}

function stripControlChars(value: string, preserveNewlines: boolean): string {
  return value.replace(CONTROL_CHARS, (char) => {
    if (preserveNewlines && char === '\n') return char
    return ''
  })
}

function capLength(value: string, maxLength?: number): string {
  if (maxLength && value.length > maxLength) return value.slice(0, maxLength)
  return value
}

/** Remove controle characters and cap length. Preserves newlines when requested. */
export function sanitizeText(value: string, options: SanitizeOptions = {}): string {
  const { maxLength, preserveNewlines = false } = options
  return capLength(stripControlChars(value, preserveNewlines), maxLength)
}

/** Single-line text: trims, collapses runs of whitespace to a single space, strips control chars. */
export function normalizeSingleLine(value: string, maxLength = 200): string {
  return sanitizeText(value.replace(ALL_WHITESPACE, ' ').trim(), { maxLength })
}

/** Free text: strips control chars, trims, collapses consecutive spaces per line, caps length, keeps line breaks. */
export function normalizeText(value: string, maxLength = 2000): string {
  const perLine = value
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
  return sanitizeText(perLine, { maxLength, preserveNewlines: true }).trim()
}

/** Keeps only digits — for numeric inputs (blocks letters and symbols). */
export function onlyDigits(value: string, maxLength = 20): string {
  return value.replace(/\D/g, '').slice(0, maxLength)
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase().slice(0, 254)
}

export function isValidEmail(value: string): boolean {
  return value.length > 0 && value.length <= 254 && EMAIL_REGEX.test(value)
}

export function isValidPassword(value: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  if (value.length < 8) errors.push('Mínimo 8 caracteres')
  if (!/[A-Z]/.test(value)) errors.push('Pelo menos uma letra maiúscula')
  if (!/[a-z]/.test(value)) errors.push('Pelo menos uma letra minúscula')
  if (!/[0-9]/.test(value)) errors.push('Pelo menos um número')
  if (!/[!@#$%^&*()_+\-=[\]{};:"\\|,.<>/?]/.test(value)) errors.push('Pelo menos um caractere especial')
  return { valid: errors.length === 0, errors }
}


export function isValidName(value: string): boolean {
  const normalized = normalizeSingleLine(value)
  return normalized.length >= 2
}

const DANGEROUS_KEYS = new Set(['__proto__', 'prototype', 'constructor'])

/**
 * Recursively sanitizes a request body before sending:
 * removes prototype-pollution keys and control characters.
 * Deep-clones the input (never mutates the caller's object).
 */
export function sanitizeBody<T>(value: T, depth = 0): T {
  if (value === null || value === undefined) return value

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeBody(item, depth + 1)) as unknown as T
  }

  if (typeof value === 'string') {
    return stripControlChars(value, true) as unknown as T
  }

  if (typeof value === 'object') {
    const result: Record<string, unknown> = {}
    for (const key of Object.keys(value)) {
      if (DANGEROUS_KEYS.has(key)) continue
      const source = (value as Record<string, unknown>)[key]
      if (typeof source === 'function' || typeof source === 'symbol') continue
      result[key] = depth > 8 ? source : sanitizeBody(source, depth + 1)
    }
    return result as T
  }

  return value
}

/**
 * Validates an API endpoint path. Blocks URL schemes, protocol-relative URLs,
 * hostnames and path traversal attempts (defense against SSRF / open redirects).
 */
export function isSafeEndpoint(endpoint: string): boolean {
  if (typeof endpoint !== 'string' || endpoint.length === 0 || endpoint.length > 500) return false
  if (/^[a-z][a-z0-9+.-]*:/i.test(endpoint)) return false
  if (endpoint.startsWith('//')) return false
  if (endpoint === '..' || endpoint.startsWith('../') || /\/\.\.($|\/)/.test(endpoint)) return false
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(endpoint)) return false
  return true
}

/** Parses a numeric string into a positive integer, or null if invalid. */
export function parsePositiveInt(value: string): number | null {
  const cleaned = onlyDigits(value)
  if (!cleaned) return null
  const parsed = Number(cleaned)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null
  return parsed
}