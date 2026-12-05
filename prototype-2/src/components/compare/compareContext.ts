import { createContext, useContext } from 'react'

export const compareLimit = 3
export const compareStorageKey = 'nexusplay.p2.compare'
export const CompareContext = createContext<{
  ids: readonly string[]
  add(id: string): void
  replace(id: string, next: string): void
  remove(id: string): void
  clear(): void
} | null>(null)

export function useCompare() {
  const compare = useContext(CompareContext)
  if (!compare) throw new Error('Missing CompareProvider')
  return compare
}
