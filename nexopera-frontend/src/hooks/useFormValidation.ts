import { useState, useCallback, useRef } from 'react'

interface FormErrors {
  [key: string]: string | undefined
}

export function useFormValidation<T extends Record<string, any>>() {
  const [values, setValues] = useState<T>({} as T)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const valuesRef = useRef<T>({} as T)
  const validatedRef = useRef(false)

  const setValue = useCallback((name: keyof T, value: any) => {
    setValues(prev => {
      const next = { ...prev, [name]: value }
      valuesRef.current = next
      return next
    })
    // Clear error when user types
    setErrors(prev => {
      if (!prev[name as string]) return prev
      const next = { ...prev, [name as string]: undefined }
      return next
    })
  }, [])

  const setFieldTouched = useCallback((name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }))
  }, [])

  const validate = useCallback((validators: Record<string, (value: any) => string | undefined>) => {
    const current = valuesRef.current
    const newErrors: FormErrors = {}

    Object.keys(validators).forEach(key => {
      const validator = validators[key]
      const error = validator(current[key])
      if (error) {
        newErrors[key] = error
      }
    })

    setErrors(newErrors)
    validatedRef.current = true
    return Object.keys(newErrors).length === 0
  }, [])

  const reset = useCallback(() => {
    valuesRef.current = {} as T
    validatedRef.current = false
    setValues({} as T)
    setErrors({})
    setTouched({})
  }, [])

  const isValid = useCallback(() => {
    if (!validatedRef.current) return false
    return Object.keys(errors).length === 0
  }, [errors])

  return {
    values,
    errors,
    touched,
    setValue,
    setFieldTouched,
    validate,
    reset,
    isValid,
    setValues: (updater: T | ((prev: T) => T)) => {
      setValues(prev => {
        const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater
        valuesRef.current = next
        return next
      })
    }
  }
}