import { useCallback, useState } from 'react'

const KEY = 'freshcart.activeList'

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function useActiveListId(): [string | null, (id: string) => void] {
  const [id, setId] = useState<string | null>(read)
  const set = useCallback((next: string) => {
    setId(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* private mode: ignore */
    }
  }, [])
  return [id, set]
}
