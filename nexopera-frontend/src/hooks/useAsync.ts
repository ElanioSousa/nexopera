import { useState, useCallback, useRef, useEffect } from 'react'

interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export function useAsync<T>() {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: false,
    error: null
  })
  
  const cancelledRef = useRef(false)
  const mountedRef = useRef(true)
  const runIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      cancelledRef.current = true
    }
  }, [])

  const execute = useCallback(async <R>(
    asyncFn: () => Promise<R>
  ): Promise<R | null> => {
    const runId = ++runIdRef.current
    if (!mountedRef.current) return null
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const result = await asyncFn()
      if (cancelledRef.current || !mountedRef.current || runId !== runIdRef.current) return null
      
      setState({ data: result as T, loading: false, error: null })
      return result
    } catch (error) {
      if (cancelledRef.current || !mountedRef.current || runId !== runIdRef.current) return null
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Erro inesperado'
      
      setState({ data: null, loading: false, error: errorMessage })
      return null
    }
  }, [])

  const cancel = useCallback(() => {
    cancelledRef.current = true
    runIdRef.current++
    setState(prev => ({ ...prev, loading: false }))
  }, [])

  const reset = useCallback(() => {
    cancelledRef.current = false
    runIdRef.current++
    setState({ data: null, loading: false, error: null })
  }, [])

  return {
    ...state,
    execute,
    cancel,
    reset
  }
}