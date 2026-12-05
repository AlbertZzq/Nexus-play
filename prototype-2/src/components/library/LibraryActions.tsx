import type { P2Game } from '../../data/p2Catalog'
import { libraryStatuses, useLibrary } from './libraryContext'
import '../../styles/p2-library.css'

export function LibraryStatusSelect({ game }: { game: P2Game }) {
  const { entries, setStatus } = useLibrary()
  return <label className="p2-library-control">Collection status
    <select aria-label={game.title + ' collection status'} value={entries[game.id] ?? ''} onChange={event => {
      const next = libraryStatuses.find(status => status.id === event.target.value)
      setStatus(game.id, next?.id ?? '')
    }}>
      <option value="">Not saved</option>
      {libraryStatuses.map(status => <option key={status.id} value={status.id}>{status.label}</option>)}
    </select>
  </label>
}

export function WishlistToggle({ game }: { game: P2Game }) {
  const { entries, setStatus } = useLibrary()
  const status = entries[game.id]
  if (status && status !== 'wishlist') return <span className="p2-library-saved">In My Library</span>
  return <button type="button" className="p2-wishlist-toggle" aria-pressed={status === 'wishlist'}
    aria-label={status ? 'Remove ' + game.title + ' from wishlist' : 'Add ' + game.title + ' to wishlist'}
    onClick={() => setStatus(game.id, status ? '' : 'wishlist')}>
    {status ? '✓ Wishlisted' : '+ Wishlist'}
  </button>
}
