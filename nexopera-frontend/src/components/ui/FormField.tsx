import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface FormFieldProps {
  label: string
  error?: string
  helperText?: string
  className?: string
}

type InputProps = InputHTMLAttributes<HTMLInputElement>
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

type FieldProps = FormFieldProps & (InputProps | TextareaProps)

export const FormField = forwardRef<HTMLInputElement | HTMLTextAreaElement, FieldProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    const id = useId()
    const isTextArea = 'cols' in props || ('rows' in props && !('type' in props))
    const base = `w-full px-3 py-2.5 bg-[var(--color-nex-card)] border rounded-xl text-sm text-nex-text placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 ${className}`
    const border = error ? 'border-red-500/50' : 'border-[var(--color-nex-card-border)] focus:border-nex-yellow'
    const inputClassName = `${base} ${border}`
    const describedBy = error ? `${id}-error` : helperText ? `${id}-hint` : undefined

    return (
      <div className="space-y-1.5">
        <label htmlFor={id} className="block text-sm font-medium text-nex-text">
          {label}
        </label>
        {isTextArea ? (
          <textarea
            id={id}
            ref={ref as React.Ref<HTMLTextAreaElement>}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={inputClassName}
            {...(props as TextareaProps)}
          />
        ) : (
          <input
            id={id}
            ref={ref as React.Ref<HTMLInputElement>}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={inputClassName}
            {...(props as InputProps)}
          />
        )}
        {error && (
          <p id={`${id}-error`} role="alert" className="text-xs text-red-400">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${id}-hint`} className="text-xs text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    )
  },
)
FormField.displayName = 'FormField'