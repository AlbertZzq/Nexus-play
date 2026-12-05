import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatCad, formatRating, p2Games, type P2Game } from '../../data/p2Catalog'
import { isCurrentP2Offer } from '../../utils/p2Prices'
import { desktopRatingsForGame } from '../../data/p2DesktopContent'
import { useDesktopShowroom } from '../../hooks/useDesktopShowroom'
import { HomeShowroomPreview } from '../showroom/HomeShowroomPreview'
import { LocalImage } from '../common/LocalImage'
import '../../styles/p2-home-collections.css'

type Genre = { genre: string; count: number }

function genreArtwork(genres: readonly Genre[]) {
  const used = new Set<string>()
  return genres.map(entry => {
    const candidates = p2Games.filter(game => game.genres.includes(entry.genre))
    const game = candidates.find(game => game.primaryGenre === entry.genre && !used.has(game.id))
      ?? candidates.find(game => !used.has(game.id))
      ?? candidates[0]
    if (game) used.add(game.id)
    return { ...entry, artwork: game?.screenshots[0] ?? game?.cover }
  })
}

export function P2HomeCollections({ popular, genres }: { popular: readonly P2Game[]; genres: readonly Genre[] }) {
  const [genresExpanded, setGenresExpanded] = useState(false)
  const desktopShowroom = useDesktopShowroom()
  const today = new Date().toISOString().slice(0, 10)
  const offers = p2Games.flatMap(game => game.discounts.flatMap(offer => {
    if (!offer.offerUrl?.startsWith('https://') || !isCurrentP2Offer(offer, today)
      || !Number.isSafeInteger(offer.originalCents) || !Number.isSafeInteger(offer.finalCents)
      || offer.finalCents < 0 || offer.originalCents <= offer.finalCents) return []
    const cut = Math.round(100 * (offer.originalCents - offer.finalCents) / offer.originalCents)
    return cut > 0 ? [{ game, offer, cut }] : []
  }))
  const genreCards = genreArtwork(genresExpanded ? genres : genres.slice(0, 8))

  return <div className="p2-home-collections">
    <section aria-labelledby="p2-popular-games">
      <div className="p2-collection-heading">
        <div><h2 id="p2-popular-games">Popular Games</h2><p>Most reviewed in the catalogue by single-source player rating count.</p></div>
        <Link to="/games">Browse all games <span aria-hidden="true">→</span></Link>
      </div>
      <div className="p2-collection-grid">
        {popular.map(game => {
          const rating = desktopRatingsForGame(game)[0]
          return <Link className="p2-collection-card" key={game.id} to={'/games/' + game.slug}>
            <div className="p2-collection-cover"><LocalImage media={game.cover} /></div>
            <div className="p2-collection-copy">
              <h3>{game.title}</h3>
              {rating ? <p><strong>{formatRating(rating)}</strong> <span>{rating.source} · {rating.platform}</span></p> : <p>Rating unavailable</p>}
              <span className="p2-collection-action">View details <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        })}
      </div>
    </section>

    {offers.length > 0 && <section aria-labelledby="p2-special-offers">
      <div className="p2-collection-heading"><h2 id="p2-special-offers">Special Offers</h2></div>
      <div className="p2-collection-grid">
        {offers.map(({ game, offer, cut }) => <article className="p2-collection-card" key={[game.id, offer.platform, offer.store, offer.edition, offer.offerUrl].join(':')}>
          <Link className="p2-collection-cover" to={'/games/' + game.slug}><LocalImage media={game.cover} /></Link>
          <div className="p2-collection-copy">
            <h3><Link to={'/games/' + game.slug}>{game.title}</Link></h3>
            <p className="p2-offer-prices"><span className="p2-offer-cut">−{cut}%</span> <del>{formatCad(offer.originalCents)}</del> <strong>{formatCad(offer.finalCents)}</strong></p>
            <p>{offer.store} · {offer.platform} · {offer.edition}</p>
            <p>Verified {offer.verifiedOn}</p>
            <a className="p2-collection-action" href={offer.offerUrl!} target="_blank" rel="noopener noreferrer">Check store ↗</a>
          </div>
        </article>)}
      </div>
    </section>}

    <section aria-labelledby="p2-genres-heading">
      <div className="p2-collection-heading">
        <h2 id="p2-genres-heading">Browse by Genre</h2>
        {genres.length > 8 && <button type="button" aria-expanded={genresExpanded} aria-controls="p2-genre-cards" onClick={() => setGenresExpanded(!genresExpanded)}>
          {genresExpanded ? 'Show fewer genres' : 'Show all ' + genres.length + ' genres'}
        </button>}
      </div>
      <div className="p2-collection-genres" id="p2-genre-cards">{genreCards.map(({ genre, count, artwork }) =>
        <Link key={genre} className="p2-collection-genre" to={'/games?genre=' + encodeURIComponent(genre)}>
          {artwork && <LocalImage media={artwork} />}
          <div><h3>{genre}</h3><span>{count} {count === 1 ? 'game' : 'games'}</span></div>
        </Link>,
      )}</div>
    </section>

    {desktopShowroom ? <HomeShowroomPreview /> : <section className="p2-home-showroom" aria-labelledby="p2-home-showroom-heading">
      <img src="/assets/p2-showroom-preview.png" alt="NexusPlay Showroom with game covers arranged around the selected game in 3D" loading="lazy" />
      <div>
        <h2 id="p2-home-showroom-heading">3D Game Showroom</h2>
        <p>Explore the catalogue in 3D. Rotate the scene, zoom in and select a game to see its details.</p>
        <Link className="button-link p2-home-showroom-button" to="/showroom">Enter Showroom <span aria-hidden="true">→</span></Link>
      </div>
    </section>}
  </div>
}
