import { Link, useParams, useSearchParams } from 'react-router-dom'
import { P2Games } from '../../../prototype-2/src/pages/P2Games'
import { P2Guides } from '../../../prototype-2/src/pages/P2Guides'
import { P2GameDetails } from '../../../prototype-2/src/pages/P2GameDetails'
import { p2ById, p2Games } from '../../../prototype-2/src/data/p2Catalog'
import { LocalImage } from '../components/common/LocalImage'
import { p1Catalog } from '../data/p1Catalog'
import { introductionFor } from '../data/p1Introductions'
import { p1GuideLibrary } from '../data/p1GuideLibrary'
import { Discover } from './Discover'
import { GameDetails } from './GameDetails'
import { P1Guides } from './P1Guides'

const destinations = [
  ['/games', 'Browse the shared catalogue', 'Search the released catalogue and filter by genre, platform or game mode.', 'elden-ring'],
  ['/compare', 'Compare', 'Open your current comparison, then add or replace up to three games to inspect ratings, platforms and CAD price records.', 'cyberpunk-2077'],
  ['/recommendations', 'Recommendations', 'Set your genre, platform, play mode and budget to see matching games with reasons.', 'hades'],
  ['/library', 'My Library', 'View the games saved on this device and change their Wishlist, Owned, Playing or Completed status.', 'balatro'],
  ['/showroom', '3D Showroom', 'Rotate and zoom the 3D display, select a game case, then open its details.', 'portal-2'],
  ['/mobile/a', 'Mobile Design A', 'Open the touch layout to browse, filter and compare games, or pair its Controller with a desktop Showroom.', 'baldurs-gate-3'],
] as const

export function P1Experience() {
  return <section className="p1-experience">
    <div className="p1-experience-heading">
      <h1>NexusPlay Experience</h1>
      <div><Link to="/#trailers">Official trailers</Link><Link to="/study">Usability Study</Link></div>
    </div>
    <nav aria-label="Experience navigation" className="p1-experience-grid">
      {destinations.map(([to, title, description, id]) => {
        const game = p2ById.get(id) ?? p2Games[0]
        const media = to === '/showroom' ? game.screenshots[0] ?? game.cover : game.cover
        return <Link to={to} key={to}>
          <LocalImage media={{ ...media, alt: '' }} />
          <span><strong>{title}</strong><small>{description}</small></span>
        </Link>
      })}
    </nav>
  </section>
}

export function P1Games() {
  const [params] = useSearchParams()
  const query = (params.get('q') ?? '').trim().toLocaleLowerCase('en')
  const releaseOnlyMatch = query && !p2Games.some(game => game.title.toLocaleLowerCase('en').includes(query)) && p1Catalog.some(game => game.title.toLocaleLowerCase('en').includes(query))
  const legacy = releaseOnlyMatch || params.get('sort') === 'release' || params.get('view') === 'all' || params.has('year') || params.has('rating')
  return <div className="p1-core-feature">
    <nav className="p1-catalog-links" aria-label="Game catalogues">
      <Link to="/games">Released game catalogue</Link>
      <Link to="/release-games">Release catalogue</Link>
      <Link to="/calendar">Release calendar</Link>
    </nav>
    {legacy ? <Discover mode="games" /> : <P2Games />}
  </div>
}

export function P1GameRoute() {
  const { slug } = useParams()
  if (!p2Games.some(game => game.slug === slug)) return <GameDetails />
  const hasEditorial = p1Catalog.some(game => game.slug === slug)
  const game = p2Games.find(game => game.slug === slug)!
  const introduction = introductionFor(game.id, 'shared')
  return <div className="p1-core-feature">
    <div className="p1-edition-links">{hasEditorial && <Link className="p1-editorial-link" to={'/release-games/' + slug}>{game.id === 'marvels-spider-man' ? 'Original Spider-Man release coverage' : 'View Prototype 1 release coverage'}</Link>}<a href={introduction.source.url} target="_blank" rel="noopener noreferrer">Official overview · {game.title} ↗</a>{p1GuideLibrary.filter(guide => guide.gameId === game.id).map(guide => <Link key={guide.id} to={'/guides/' + guide.id}>{guide.title} →</Link>)}</div>
    <P2GameDetails sharedGuideRoute />
  </div>
}

export function P1GuideRoute() {
  const [params] = useSearchParams()
  const shared = params.get('catalog') === 'shared'
  return <div className="p1-core-feature">
    {shared ? <Link to="/guides">Editorial guides</Link> : <Link to="/guides?catalog=shared">Browse shared game guides</Link>}
    {shared ? <P2Guides /> : <P1Guides />}
  </div>
}
