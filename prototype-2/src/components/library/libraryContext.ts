import { createContext, useContext } from 'react'

export const libraryStatuses = [
  { id: 'owned', label: 'Owned' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'playing', label: 'Playing' },
  { id: 'completed', label: 'Completed' },
] as const

export type LibraryStatus = typeof libraryStatuses[number]['id']
export const LibraryContext = createContext<{
  entries: Partial<Record<string, LibraryStatus>>
  setStatus: (id: string, status: LibraryStatus | '') => void
} | null>(null)

export function useLibrary() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Missing LibraryProvider')
  return library
}
