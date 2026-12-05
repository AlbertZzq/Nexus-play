import { useEffect, useState, type ReactNode } from 'react'
import { p2ById } from '../../data/p2Catalog'
import { LibraryContext, libraryStatuses, type LibraryStatus } from './libraryContext'

const storageKey = 'nexusplay-p2-library'

function loadLibrary(): Partial<Record<string, LibraryStatus>> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      return Object.fromEntries(Object.entries(saved).filter(([id, status]) =>
        p2ById.has(id) && libraryStatuses.some(option => option.id === status)))
    }
  } catch {
    // The collection can still be edited during this visit.
  }
  return {}
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState(loadLibrary)
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(entries)) } catch { /* Keep this visit's collection. */ }
  }, [entries])
  return <LibraryContext.Provider value={{
    entries,
    setStatus: (id, status) => setEntries(previous => {
      if (!p2ById.has(id)) return previous
      const next = { ...previous }
      if (status) next[id] = status
      else delete next[id]
      return next
    }),
  }}>{children}</LibraryContext.Provider>
}
