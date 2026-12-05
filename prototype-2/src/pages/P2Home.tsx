import { supportsP2Mode } from '../data/p2PlatformModes'
import { Link } from 'react-router-dom'
import { P2PopularShowcase } from '../components/games/P2PopularShowcase'
import { P2HomeCollections } from '../components/games/P2HomeCollections'
import { P2Rankings } from '../components/games/P2Rankings'
import { desktopRatingsForGame } from '../data/p2DesktopContent'
import { compactCount, p2Games, p2Genres } from '../data/p2Catalog'
import type { Platform } from '../data/types'
import '../styles/ratings-design.css'
import '../styles/p2-home-storefront.css'

const platforms: readonly Platform[] = ['PC', 'PlayStation', 'Xbox', 'Nintendo']
const modes = ['Single-player', 'Multiplayer'] as const


export function P2Home() {
  const popular = [...p2Games].sort((a, b) => (desktopRatingsForGame(b)[0]?.count ?? 0) - (desktopRatingsForGame(a)[0]?.count ?? 0) || a.title.localeCompare(b.title, 'en')).slice(0, 6)
  const featured = [...popular.filter(game => game.id === 'elden-ring'), ...popular.filter(game => game.id !== 'elden-ring')]
  const gameCount = p2Games.length
  const genreCounts = p2Genres.map(genre => ({ genre, count: p2Games.filter(game => game.genres.includes(genre)).length }))
  const totalReviews = p2Games.reduce((sum, game) => sum + (desktopRatingsForGame(game)[0]?.count ?? 0), 0)
  const quickGenres = [...genreCounts].sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre, 'en')).slice(0, 8)

  return <div className="p2-home">
    <P2PopularShowcase games={featured} />

    <div className="p2-home-meta">
      <p className="p2-home-stat">{gameCount} games · {compactCount(totalReviews)} player ratings</p>
      <details className="p2-methodology">
        <summary>How these numbers are counted</summary>
        <p>Each game contributes only its most-reviewed external source, never a sum of sources. Review counts are not unique players or live player numbers.</p>
      </details>
    </div>

    <nav className="p2-recommendation-shortcuts" aria-label="Recommendation shortcuts">
      <Link to="/recommendations?platform=PC&mode=Local+co-op&budget=20">Local co-op under CA$20 <span aria-hidden="true">→</span></Link>
      <Link to="/recommendations?platform=PC&budget=0&freeToPlay=1">Free-to-play on PC <span aria-hidden="true">→</span></Link>
      <Link to="/recommendations?genre=RPG&mode=Single-player">Single-player RPGs <span aria-hidden="true">→</span></Link>
    </nav>

    <P2HomeCollections popular={popular} genres={genreCounts} />

    <P2Rankings />

    <nav className="p2-quick-filters" aria-label="Quick filters">
      <div className="p2-quick-group"><span>Genres</span>{quickGenres.map(({ genre, count }) => <Link key={genre} to={`/games?genre=${encodeURIComponent(genre)}`}>{genre} <small>{count}</small></Link>)}</div>
      <div className="p2-quick-group"><span>Platforms</span>{platforms.map(platform => <Link key={platform} to={`/games?platform=${encodeURIComponent(platform)}`}>{platform} <small>{p2Games.filter(game => game.platforms.includes(platform)).length}</small></Link>)}</div>
      <div className="p2-quick-group"><span>Mode</span>{modes.map(mode => <Link key={mode} to={`/games?mode=${encodeURIComponent(mode)}`}>{mode} <small>{p2Games.filter(game => supportsP2Mode(game, '', mode)).length}</small></Link>)}</div>
    </nav>

  </div>
}
