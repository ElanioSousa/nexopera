import { Check, X } from 'lucide-react'
import { evaluatePassword } from '@/lib/password-strength'

interface PasswordStrengthMeterProps {
  password: string
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  if (!password) return null

  const { score, label, color, checks } = evaluatePassword(password)
  const filledSegments = Math.ceil(score / 20)

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ backgroundColor: index < filledSegments ? color : 'rgba(255,255,255,0.08)' }}
          />
        ))}
      </div>
      <p className="text-xs mt-1.5" style={{ color }}>
        {label}
      </p>
      <ul className="mt-2 space-y-1">
        {checks.map((check) => (
          <li key={check.label} className="flex items-center gap-1.5 text-xs">
            {check.passed ? (
              <Check size={12} className="text-nex-success shrink-0" />
            ) : (
              <X size={12} className="text-gray-600 shrink-0" />
            )}
            <span className={check.passed ? 'text-gray-300' : 'text-gray-500'}>{check.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}