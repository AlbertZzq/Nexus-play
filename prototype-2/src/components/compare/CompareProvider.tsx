import { useEffect, useState, type ReactNode } from 'react'
import { p2ById } from '../../data/p2Catalog'
import { CompareContext, compareLimit, compareStorageKey } from './compareContext'

function loadSelection(studyKey?: string): string[] {
  try {
    const value: unknown = JSON.parse((studyKey ? sessionStorage.getItem(studyKey) : localStorage.getItem(compareStorageKey)) ?? '[]')
    if (Array.isArray(value)) {
      return [...new Set(value.filter((id): id is string => typeof id === 'string' && p2ById.has(id)))].slice(0, compareLimit)
    }
  } catch {
    // The current tab can still compare games when storage is unavailable.
  }
  return []
}

export function CompareProvider({ children, studyKey }: { children: ReactNode; studyKey?: string }) {
  const [ids, setIds] = useState(() => loadSelection(studyKey))
  useEffect(() => {
    try {
      if (studyKey) sessionStorage.setItem(studyKey, JSON.stringify(ids))
      else localStorage.setItem(compareStorageKey, JSON.stringify(ids))
    } catch { /* Keep the in-memory selection. */ }
  }, [ids, studyKey])
  return <CompareContext.Provider value={{
    ids,
    add: id => setIds(current => current.length < compareLimit && !current.includes(id) && p2ById.has(id) ? [...current, id] : current),
    replace: (id, next) => setIds(current => current.includes(id) && !current.includes(next) && p2ById.has(next) ? current.map(item => item === id ? next : item) : current),
    remove: id => setIds(current => current.filter(item => item !== id)),
    clear: () => setIds([]),
  }}>{children}</CompareContext.Provider>
}
