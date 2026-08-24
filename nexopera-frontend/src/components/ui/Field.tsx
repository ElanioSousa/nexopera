import { useState, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { normalizeSingleLine, onlyDigits, sanitizeText } from '@/lib/validation'

interface BaseFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  autoComplete?: string
  maxLength?: number
  error?: string | null
  hint?: string
  icon?: ReactNode
  autoFocus?: boolean
  className?: string
}

interface TextFieldProps extends BaseFieldProps {
  type?: 'text' | 'email' | 'password'
  multiline?: boolean
  rows?: number
  showPasswordToggle?: boolean
}

interface NumberFieldProps extends BaseFieldProps {}

const baseInputClass =
  'w-full px-3 py-2.5 bg-[var(--color-nex-card)] border rounded-lg text-sm text-nex-text placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 transition-all'

function fieldBorderClass(hasError: boolean): string {
  return hasError
    ? 'border-nex-error focus:border-nex-error focus:ring-nex-error/30'
    : 'border-[var(--color-nex-card-border)] focus:border-nex-yellow'
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
  maxLength,
  error,
  hint,
  icon,
  autoFocus,
  className = '',
  type = 'text',
  multiline = false,
  rows = 4,
  showPasswordToggle = false,
}: TextFieldProps) {
  const [visible, setVisible] = useState(false)
  const hasError = !!error
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const effectiveType = type === 'password' && visible ? 'text' : type

  function handleChange(raw: string) {
    const clean = multiline
      ? sanitizeText(raw, { maxLength: maxLength ?? 2000, preserveNewlines: true })
      : type === 'password'
        ? sanitizeText(raw, { maxLength: maxLength ?? 128 })
        : normalizeSingleLine(raw, maxLength ?? (type === 'email' ? 254 : 200))
    onChange(clean)
  }

  const padLeft = icon ? 'pl-9' : ''
  const padRight = showPasswordToggle && type === 'password' ? 'pr-10' : ''

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-nex-text mb-1.5">
        {label}
        {required && <span className="text-nex-error ml-0.5">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            {icon}
          </span>
        )}

        {multiline ? (
          <textarea
            id={id}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            autoFocus={autoFocus}
            required={required}
            maxLength={maxLength ?? 2000}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={`${baseInputClass} ${fieldBorderClass(hasError)} resize-none ${padLeft}`}
          />
        ) : (
          <input
            id={id}
            type={effectiveType}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            required={required}
            maxLength={maxLength ?? (type === 'password' ? 128 : type === 'email' ? 254 : 200)}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={`${baseInputClass} ${fieldBorderClass(hasError)} ${padLeft} ${padRight}`}
          />
        )}

        {showPasswordToggle && type === 'password' && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-nex-text transition-colors"
            aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-nex-error text-xs mt-1.5" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-gray-500 text-xs mt-1.5">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
  maxLength = 15,
  error,
  hint,
  icon,
  autoFocus,
  className = '',
}: NumberFieldProps) {
  const hasError = !!error
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-nex-text mb-1.5">
        {label}
        {required && <span className="text-nex-error ml-0.5">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={autoComplete ?? 'off'}
          value={value}
          onChange={(e) => onChange(onlyDigits(e.target.value, maxLength))}
          placeholder={placeholder}
          autoFocus={autoFocus}
          required={required}
          maxLength={maxLength}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          className={`${baseInputClass} ${fieldBorderClass(hasError)} ${icon ? 'pl-9' : ''}`}
        />
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-nex-error text-xs mt-1.5" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-gray-500 text-xs mt-1.5">
          {hint}
        </p>
      ) : null}
    </div>
  )
}