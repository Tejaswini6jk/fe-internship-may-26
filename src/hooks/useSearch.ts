import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Incrementing request ID to track the latest request and discard stale responses
  const requestIdRef = useRef(0)

  useEffect(() => {
    // 1. DEBOUNCE — wait 300 ms after the user stops typing
    const timerId = setTimeout(async () => {
      // Increment request ID for this invocation
      const currentRequestId = ++requestIdRef.current

      // 2. ASYNC SEARCH
      setIsLoading(true)
      setError(null)

      try {
        const data = await searchItems(query)

        // 3. STALE-RESPONSE PREVENTION
        // Only apply results if this is still the most recent request
        if (currentRequestId === requestIdRef.current) {
          setResults(data)
          setIsLoading(false)
        }
      } catch (err) {
        // Only update error state if this is still the latest request
        if (currentRequestId === requestIdRef.current) {
          setError(err instanceof Error ? err.message : 'An unexpected error occurred')
          setIsLoading(false)
        }
      }
    }, 300)

    // 4. CLEANUP — cancel the pending timer on new keystroke or unmount
    return () => {
      clearTimeout(timerId)
    }
  }, [query])

  return { query, setQuery, results, isLoading, error }
}
