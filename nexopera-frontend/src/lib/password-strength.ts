export function isStrongPassword(password: string): { valid: boolean; errors: string[]; score: number } {
  const errors: string[] = []
  let score = 0

  if (password.length >= 12) {
    score += 25
  } else if (password.length >= 8) {
    score += 15
  } else {
    errors.push('Mínimo 8 caracteres')
    return { valid: false, errors, score: 0 }
  }

  if (/[A-Z]/.test(password)) {
    score += 25
  } else {
    errors.push('Pelo menos uma letra maiúscula')
  }

  if (/[a-z]/.test(password)) {
    score += 25
  } else {
    errors.push('Pelo menos uma letra minúscula')
  }

  if (/[0-9]/.test(password)) {
    score += 12.5
  } else {
    errors.push('Pelo menos um número')
  }

  if (/[!@#$%^&*()_+\-=[\]{};:"\\|,.<>/?]/.test(password)) {
    score += 12.5
  } else {
    errors.push('Pelo menos um caractere especial')
  }

  return {
    valid: errors.length === 0 && score >= 80,
    errors,
    score
  }
}

export function getPasswordStrength(password: string): 'fraca' | 'média' | 'forte' | 'muito forte' {
  const strength = isStrongPassword(password)

  if (strength.score >= 90) return 'muito forte'
  if (strength.score >= 70) return 'forte'
  if (strength.score >= 50) return 'média'
  return 'fraca'
}

const strengthColors: Record<ReturnType<typeof getPasswordStrength>, string> = {
  fraca: '#ef4444',
  média: '#f59e0b',
  forte: '#10b981',
  'muito forte': '#22c55e',
}

export function evaluatePassword(password: string) {
  const { score } = isStrongPassword(password)
  const label = getPasswordStrength(password)

  const checks = [
    { label: 'Mínimo 12 caracteres', passed: password.length >= 12 },
    { label: 'Letra maiúscula', passed: /[A-Z]/.test(password) },
    { label: 'Letra minúscula', passed: /[a-z]/.test(password) },
    { label: 'Número', passed: /[0-9]/.test(password) },
    { label: 'Caractere especial', passed: /[!@#$%^&*()_+\-=[\]{};:"\\|,.<>/?]/.test(password) },
  ]

  return { score, label, color: strengthColors[label], checks }
}
