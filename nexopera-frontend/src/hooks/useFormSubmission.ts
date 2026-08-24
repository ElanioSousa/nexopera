import { useState, useCallback, useRef } from 'react'

export function useFormSubmission() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  const handleSubmit = useCallback(async <T>(
    submitFn: () => Promise<T>
  ): Promise<T | null> => {
    if (submittingRef.current) {
      return null
    }

    submittingRef.current = true
    setIsSubmitting(true)

    try {
      const result = await submitFn()
      return result
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }, [])

  return { isSubmitting, handleSubmit }
}
