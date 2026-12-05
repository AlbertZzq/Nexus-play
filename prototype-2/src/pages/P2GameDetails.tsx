import { supportsP2Mode } from '../data/p2PlatformModes'
import { p2Modes } from '../utils/p2GamesQuery'
import { getP2Price } from '../utils/p2Prices'
import { useP2Desktop } from '../app/p2Desktop'
import { desktopGuidesForGame, desktopRatingsForGame } from '../data/p2DesktopContent'
import { featuredDescriptions, editorialSimilar } from '../data/p2DesktopEditorial'
import { DesktopLinkLabels } from '../components/navigation/desktopLinkLabels'
import { useContext, useEffect, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { P2MediaGallery } from '../components/games/P2MediaGallery'
import { P2PricePanel } from '../components/games/P2PricePanel'
import { CompareToggle } from '../components/compare/CompareToggle'
import { LibraryStatusSelect } from '../components/library/LibraryActions'
import { LocalImage } from '../components/common/LocalImage'
import { PageHeader } from '../components/common/PageHeader'
import { formatRating, guidesForGame, p2BySlug, p2Games, type P2Game } from '../data/p2Catalog'
import type { Platform } from '../data/types'
import { formatDate } from '../utils/format'
import { readP2Return, returnLabel, safeP2ReturnTo } from '../utils/p2ReturnContext'
import '../styles/ratings-design.css'
import '../styles/p2-prices.css'
import '../styles/p2-details-storefront.css'

export function P2GameDetails({ sharedGuideRoute = false }: { sharedGuideRoute?: boolean } = {}) {
  const { slug } = useParams()
  const location = useLocation()
  const routeState = location.state as { fromGames?: string; scrollY?: number } | null
  const rawReturnTo = new URLSearchParams(location.search).get('returnTo')
  const desktop = useP2Desktop()
  const origin = safeP2ReturnTo(rawReturnTo ?? routeState?.fromGames)
  const backTo = !desktop && (origin.startsWith('/?showroomGame=') || /^\/(compare|recommendations|library|showroom)(?:\?|$)/.test(origin)) ? '/games' : origin
  const game = slug ? p2BySlug.get(slug) : undefined
  const restoreScroll = backTo.startsWith('/guides') ? (game ? readP2Return(game.id, backTo) : undefined) : typeof routeState?.scrollY === 'number' ? routeState.scrollY : game ? readP2Return(game.id, backTo) : undefined
  const backLabel = returnLabel(backTo)

  if (!game) return <div className="p2-detail-page">
    <PageHeader title="Game not found" description="This game is not in the Prototype 2 catalogue." />
    <Link className="button-link" to={backTo}>Back to {backLabel}</Link>
  </div>

  return <P2GameDetailView key={game.id} game={game} backTo={backTo} backLabel={backLabel} restoreScroll={restoreScroll} sharedGuideRoute={sharedGuideRoute} />
}

function P2GameDetailView({ game, backTo, backLabel, restoreScroll, sharedGuideRoute }: { game: P2Game; backTo: string; backLabel: string; restoreScroll?: number; sharedGuideRoute: boolean }) {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    if (location.hash === '#p2-prices') document.getElementById('p2-prices')?.focus({ preventScroll: true })
  }, [location.hash])
  const desktop = useP2Desktop()
  const { internalArrow } = useContext(DesktopLinkLabels)
  const guides = desktop ? desktopGuidesForGame(game.id) : guidesForGame(game.id)
  const ratings = desktop ? desktopRatingsForGame(game) : [...game.ratings].filter(rating => Number.isFinite(rating.score) && rating.score > 0 && rating.score <= (rating.scale === 'percent' ? 100 : 10)).sort((a, b) => b.count - a.count)
  const guideTypes = [...new Set(guides.map(guide => guide.type))]
  const similar = desktop ? editorialSimilar(game, p2Games) : p2Games.filter(item => item.id !== game.id).map(item => {
    const shared = item.genres.filter(genre => game.genres.includes(genre))
    const tags = item.tags.filter(tag => game.tags.includes(tag))
    return { item, shared, relevance: shared.length * 2 + tags.length + (item.primaryGenre === game.primaryGenre ? 2 : 0) }
  }).filter(({ shared }) => shared.length > 0)
    .sort((a, b) => b.relevance - a.relevance || a.item.title.localeCompare(b.item.title, 'en'))
    .slice(0, 4)
  const requestedPlatform = new URLSearchParams(location.search).get('platform')
  const fallbackPlatform = game.platforms.includes('PC')
    ? 'PC'
    : game.platforms.find(platform => game.basePrices.some(price => price.platform === platform)) ?? game.platforms[0]
  const selectedPlatform = game.platforms.find(platform => platform === requestedPlatform)
    ?? (desktop ? getP2Price(game)?.platform : undefined) ?? fallbackPlatform

  const showroomVisit = desktop ? location.state?.showroomVisit : undefined
  const backState = showroomVisit || restoreScroll !== undefined ? { restoreScroll, showroomVisit } : undefined
  const relatedState = showroomVisit || restoreScroll !== undefined ? { scrollY: restoreScroll, showroomVisit } : undefined

  function platformHref(platform: Platform) {
    const params = new URLSearchParams(location.search)
    params.set('platform', platform)
    return `/games/${game.slug}?${params.toString()}${location.hash}`
  }

  function jumpToSection(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    const hash = event.currentTarget.hash
    const region = document.getElementById(hash.slice(1))
    if (!region) return
    void navigate({ pathname: location.pathname, search: location.search, hash }, { replace: true, state: location.state, preventScrollReset: true })
    requestAnimationFrame(() => {
      window.scrollTo({ top: Math.max(0, window.scrollY + region.getBoundingClientRect().top - 16) })
      region.focus({ preventScroll: true })
    })
  }

  return <div className="p2-detail-page">
    <Link className="p2-back" to={backTo} state={backState}>← Back to {backLabel}</Link>
    <section className="p2-detail-hero" data-artwork={desktop ? game.id : undefined} aria-label="Game overview">
      <div className="p2-detail-media" id="p2-media" tabIndex={-1}><P2MediaGallery game={game} /></div>
      <div className="p2-detail-intro">
        <div className="p2-detail-cover"><LocalImage media={game.cover} loading="eager" /></div>
        <p className="eyebrow">{game.primaryGenre} · {game.tags.join(' · ')}</p>
        <h1>{game.title}</h1>
        <p className="p2-detail-description">{(desktop && featuredDescriptions[game.id]) || game.description}</p>
        <div className="p2-detail-library-actions">
          <LibraryStatusSelect game={game} />
          <CompareToggle id={game.id} title={game.title} />
          <Link to={desktop && backLabel === 'Comparison' ? backTo : '/compare'} state={desktop && backLabel === 'Comparison' ? { restoreScroll } : { fromGames: backTo, scrollY: restoreScroll }}>View comparison{desktop && <span aria-hidden="true"> →</span>}</Link>
        </div>
        <dl className="p2-facts">
          <div><dt>{game.releaseDates?.length ? 'Original release' : 'Released'}</dt><dd><time dateTime={game.releaseDate}>{formatDate(game.releaseDate)}</time></dd></div>
          {game.releaseDates?.map(release => <div key={`${release.platform}-${release.date}`}><dt>{release.platform} release</dt><dd><a href={release.sourceUrl} target="_blank" rel="noopener noreferrer"><time dateTime={release.date}>{formatDate(release.date)}</time></a></dd></div>)}
          <div><dt>Genres</dt><dd>{game.genres.join(' · ')}</dd></div>
          <div><dt>Developer</dt><dd>{game.developer}</dd></div>
          <div><dt>Publisher</dt><dd>{game.publisher}</dd></div>
          <div><dt>Platforms</dt><dd>{game.platformDetails.join(' · ')}</dd></div>
          <div><dt>Play modes{desktop && ' · ' + selectedPlatform}</dt><dd>{(desktop ? p2Modes.filter(mode => supportsP2Mode(game, selectedPlatform, mode)) : [...game.modes, ...(game.multiplayer ?? [])]).join(' · ')}</dd></div>
        </dl>
        {game.modes.includes('Multiplayer') && <p className="p2-mode-note">Online modes require an internet connection; local co-op is same-device play. Cross-play is not implied.</p>}
      </div>
    </section>

    <nav className="p2-detail-jump" aria-label="On this page">
      <a href="#p2-media" onClick={jumpToSection}>Media</a>
      <a href="#p2-ratings" onClick={jumpToSection}>Ratings</a>
      <a href="#p2-prices" onClick={jumpToSection}>Prices</a>
      <a href="#p2-guides" onClick={jumpToSection}>Guides</a>
      <a href="#p2-similar" onClick={jumpToSection}>Similar Games</a>
    </nav>

    <div className="p2-detail-layout">
      <div className="p2-detail-main">
        <section className="p2-detail-section" id="p2-ratings" tabIndex={-1} aria-labelledby="p2-ratings-heading">
          <div className="p2-section-heading"><div><p className="eyebrow">What players say</p><h2 id="p2-ratings-heading">External player ratings</h2></div></div>
          <p className="p2-section-note">{desktop ? 'Records are ordered by rating count. Each score applies to the platform and audience shown.' : 'Steam reports the share of positive reviews. Metacritic reports a user score out of 10. Each score applies to its listed platform.'}</p>
          <details className="p2-rating-method"><summary>How to read these scores</summary><p>{desktop ? 'Steam shows the percentage of positive English-language reviews over the game’s lifetime. Metacritic and Nintendo Life report player scores out of 10 for the named platform or edition. Each source keeps its own scale.' : 'Steam’s percentage is the share of positive reviews, not an average out of 10. Metacritic’s User Score is a 10-point average. The two scales are not converted or combined, and each number belongs only to the platform listed beside it. Sources with no reliable count are not used for ordering.'}</p></details>
          {desktop && ratings.length > 0 && <p className="p2-section-note"><strong>Recorded platforms</strong> · {[...new Set(ratings.map(rating => rating.platform))].join(' · ')}</p>}
          {ratings.length ? <div className="p2-rating-list">{ratings.map(rating => <article className="p2-rating-row" data-scale={rating.scale} key={`${rating.source}-${rating.url}`}>
            <div className="p2-rating-score">{formatRating(rating)}<small>{rating.scale === 'percent' ? 'Positive reviews' : 'User score'}</small></div>
            <div className="p2-rating-copy"><h3>{rating.source}</h3><p>{rating.label} · {rating.platform}{rating.scope ? ` · ${rating.scope}` : ''}</p><p>{rating.approxCount ? `${rating.countLabel} player ratings (approximately)` : `${rating.count.toLocaleString('en-US')} player ratings`} · Checked {rating.checkedOn}</p><a href={rating.url} target="_blank" rel="noopener noreferrer">Original player rating page ↗</a></div>
          </article>)}</div> : <p className="p2-empty">No reliable player ratings found for this game.</p>}
        </section>

      </div>

      <P2PricePanel key={selectedPlatform} game={game} selectedPlatform={selectedPlatform} platformLinks={game.platforms.map(platform =>
        <Link key={platform} to={platformHref(platform)} state={location.state} aria-current={platform === selectedPlatform ? 'page' : undefined}>{platform}</Link>
      )} />

      <section className="p2-detail-section p2-detail-guides" id="p2-guides" tabIndex={-1} aria-labelledby="p2-guides-heading">
        <div className="p2-section-heading"><div><p className="eyebrow">Go deeper</p><h2 id="p2-guides-heading">Selected guides for {game.title}</h2></div><Link to={`/guides?game=${game.id}${sharedGuideRoute ? '&catalog=shared' : ''}`}>All guides for this game <span aria-hidden="true">{internalArrow}</span></Link></div>
        {guides.length ? <div className="p2-guide-groups">{guideTypes.map(type => <section key={type} aria-label={type}>
          <h3 className="p2-guide-category">{type}</h3>
          <div className="p2-guide-links">{guides.filter(guide => guide.type === type).map(guide => <article key={guide.id}>
            <p className="p2-guide-source">{guide.source} · {guide.platform}</p>
            <h4><a href={guide.url} target="_blank" rel="noopener noreferrer">{guide.title} ↗</a></h4>
            <p className="p2-guide-byline">By {guide.author} · Checked {guide.checkedOn}</p>
            {guide.versionNote && <p className="p2-guide-version">{guide.versionNote}</p>}
            <p>{guide.summary}</p>
            {guide.selection && <p className="p2-guide-selection">{guide.selection}</p>}
          </article>)}</div>
        </section>)}</div> : <p className="p2-empty">No verified external guides in the catalogue for this game.</p>}
         <a className="p2-guide-browse" href={game.guideHubUrl} target="_blank" rel="noopener noreferrer">Browse more guides (directory) ↗</a>

      </section>
    </div>
    <section className="p2-detail-section" id="p2-similar" tabIndex={-1} aria-labelledby="p2-similar-heading">
      <h2 id="p2-similar-heading">Similar Games</h2>
      {similar.length ? <div className="p2-similar-grid">{similar.map(({ item, shared }) =>
        <Link key={item.id} to={'/games/' + item.slug + '?' + new URLSearchParams({ returnTo: backTo })} state={relatedState}>
          <LocalImage media={item.cover} />
          <div><h3>{item.title}</h3><p>{shared.join(' · ')}</p></div>
        </Link>,
      )}</div> : <p className="p2-empty">{desktop ? 'No specific gameplay match is recorded in this catalogue.' : 'No other games in this catalogue share this genre.'}</p>}
    </section>
  </div>
}
