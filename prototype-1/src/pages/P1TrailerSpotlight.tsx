import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LocalImage } from '../../../prototype-2/src/components/common/LocalImage'
import { P2MediaGallery } from '../../../prototype-2/src/components/games/P2MediaGallery'
import { p2Games } from '../../../prototype-2/src/data/p2Catalog'
import { p2Trailers } from '../../../prototype-2/src/data/p2Trailers'

const gamesWithTrailers = p2Games.filter(game => p2Trailers[game.id])

export function P1TrailerSpotlight() {
  const [selectedId, setSelectedId] = useState(gamesWithTrailers[0]?.id)
  const game = gamesWithTrailers.find(item => item.id === selectedId)
  if (!game) return null

  return <section id="trailers" className="p1-trailer-spotlight" aria-labelledby="p1-trailer-heading">
    <header className="release-section-heading">
      <h2 id="p1-trailer-heading">Official game trailers</h2>
      <Link to="/games">Browse games →</Link>
    </header>
    <div className="p1-trailer-layout">
      <P2MediaGallery key={game.id} game={game} deferArtwork>
        <h3>{game.title}</h3>
        <p>{game.cardBlurb}</p>
        <Link to={'/games/' + game.slug}>View game details →</Link>
      </P2MediaGallery>
      <div className="p1-trailer-choices" role="group" aria-label="Choose a game trailer">
        {gamesWithTrailers.map(item => <button type="button" key={item.id}
          aria-pressed={game.id === item.id} onClick={() => setSelectedId(item.id)}>
          <LocalImage media={{ ...item.cover, alt: '' }} />
          <span>{item.title}</span>
        </button>)}
      </div>
    </div>
  </section>
}
