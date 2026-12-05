import { supportsP2Mode } from '../data/p2PlatformModes'
import { p2Modes } from '../utils/p2GamesQuery'
import { useP2Desktop } from '../app/p2Desktop'
import { getP2Price, formatP2Price, getP2PriceHistory, formatP2PriceHistory } from '../utils/p2Prices'
import { desktopGuidesForGame, desktopRatingsForGame } from '../data/p2DesktopContent'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { LocalImage } from '../components/common/LocalImage'
import { PageHeader } from '../components/common/PageHeader'
import { WishlistToggle } from '../components/library/LibraryActions'
import { compareLimit, useCompare } from '../components/compare/compareContext'
import { formatCad, formatRating, guidesForGame, p2ById, p2Games, type P2Game, type P2Rating } from '../data/p2Catalog'
import type { Platform } from '../data/types'
import { useP2ReturnScroll } from '../hooks/useP2ReturnScroll'
import { readP2Return, rememberReturnClick, returnLabel, safeGamesReturnTo, safeListReturnTo, safeP2ReturnTo } from '../utils/p2ReturnContext'
import '../styles/p2-compare.css'

const catalogue = [...p2Games].sort((a, b) => a.title.localeCompare(b.title, 'en'))

function Price({ game }: { game: P2Game }) {
  const [platform, setPlatform] = useState<Platform>(game.platforms.includes('PC') ? 'PC' : game.platforms[0])
  const snapshot = game.currentPrices?.find(record => record.platform === platform)
  const base = game.basePrices.find(record => record.platform === platform && record.store === 'Steam')
    ?? game.basePrices.find(record => record.platform === platform)
  const record = snapshot ?? base
  return <>
    <label className="p2-compare-price-label">Price platform
      <select aria-label={game.title + ' price platform'} value={platform} onChange={event => {
        const next = game.platforms.find(item => item === event.target.value)
        if (next) setPlatform(next)
      }}>{game.platforms.map(item => <option key={item}>{item}</option>)}</select>
    </label>
    {record ? <div className="p2-compare-price">
      <strong>{record.cents === 0 ? 'Free to play' : formatCad(record.cents)}</strong>
      <p>{snapshot ? 'Price snapshot' : 'Regular price record'} · {record.store} · {record.device} · {record.edition}</p>
      <p>Checked <time dateTime={record.checkedOn}>{record.checkedOn}</time></p>
      {record.url && <a href={record.url} target="_blank" rel="noopener noreferrer">Price source ↗</a>}
    </div> : <p>No verified CAD price for {platform}.</p>}
  </>
}

function Ratings({ game, source }: { game: P2Game; source: string }) {
  const ratings = game.ratings.filter(rating => rating.source === (source === 'Metacritic' ? 'Metacritic User Score' : source))
  return ratings.length ? <ul className="p2-compare-values">{ratings.map(rating => <li key={rating.platform + rating.url}>
    <a href={rating.url} target="_blank" rel="noopener noreferrer"><strong>{formatRating(rating)}</strong> · {rating.platform} ↗</a>
    <p>{rating.label} · {rating.countLabel} ratings</p>
  </li>)}</ul> : <p>No verified {source} rating.</p>
}

function ratingMetric(rating: P2Rating) {
  return rating.source === 'Metacritic User Score' ? 'Metacritic user score' : rating.source + ' ' + rating.label.toLowerCase()
}

function RatingRecords({ games }: { games: P2Game[] }) {
  return <details className="p2-rating-records">
    <summary>Rating sources and other platforms</summary>
    <section aria-label="Rating records">
      {games.map(game => <div key={game.id}>
        <h3>{game.title} ratings</h3>
        <ul className="p2-compare-values">{desktopRatingsForGame(game).map(rating => {
          const label = ratingMetric(rating) + ' · ' + rating.platform
          return <li key={rating.url}>
            <a href={rating.url} target="_blank" rel="noopener noreferrer" aria-label={game.title + ' · ' + label + ' · ' + formatRating(rating)}>
              {label} · <strong>{formatRating(rating)}</strong> ↗
            </a>
            <p>{rating.scope && rating.scope + ' · '}{rating.count ? (rating.approxCount ? 'About ' : '') + rating.count.toLocaleString('en-CA') + ' ratings' : 'Review count unavailable'} · Checked <time dateTime={rating.checkedOn}>{rating.checkedOn}</time></p>
          </li>
        })}</ul>
      </div>)}
    </section>
  </details>
}

function CompareOverview({ games, platformFor }: { games: P2Game[]; platformFor: (game: P2Game) => Platform }) {
  function overviewRow(title: string, content: (game: P2Game, platform: Platform) => ReactNode) {
    return <tr><th scope="row">{title}</th>{games.map(game => <td key={game.id}>{content(game, platformFor(game))}</td>)}</tr>
  }
  return <section className="p2-compare-overview">
    <h2 id="p2-overview-title">At a glance</h2>
    <div className="p2-compare-scroll" role="region" aria-label="Comparison overview" tabIndex={0}>
      <table aria-labelledby="p2-overview-title">
        <thead><tr><th scope="col">Game</th>{games.map(game => <th scope="col" key={game.id}>{game.title}</th>)}</tr></thead>
        <tbody>
          {overviewRow('Gameplay', game => game.cardBlurb || 'No gameplay summary recorded.')}
          {overviewRow('Co-op', (game, platform) => {
            const modes = ['Local co-op', 'Online co-op'].filter(mode => supportsP2Mode(game, platform, mode))
            return <>{modes.join(' · ') || 'No co-op listed'}<p>{platform}</p></>
          })}
          {overviewRow('CAD price', (game, platform) => {
            const price = getP2Price(game, platform)
            if (!price) return <p>No verified CAD price for {platform}.</p>
            return <><strong>{formatP2Price(price)}</strong>{price.edition !== 'Standard Edition' && ' · ' + price.edition}
              <p>{platform} · Observed <time dateTime={price.checkedOn}>{price.checkedOn}</time></p></>
          })}
        </tbody>
      </table>
    </div>
  </section>
}

export function P2Compare({ basePath, study = false }: { basePath?: string; study?: boolean } = {}) {
  const desktop = useP2Desktop() && !basePath
  useP2ReturnScroll(desktop)
  const [params, setParams] = useSearchParams()
  const differencesOnly = desktop && params.get('differences') === '1'
  const { ids, add, replace, remove, clear } = useCompare()
  const location = useLocation()
  const context = location.state as { fromGames?: string; scrollY?: number } | null
  const listOrigin = desktop ? safeListReturnTo(params.get('from') ?? context?.fromGames) : safeGamesReturnTo(context?.fromGames)
  const back = basePath ? basePath + '/discover' + location.search : listOrigin
  const compareQuery = new URLSearchParams(params)
  if (desktop && context?.fromGames && !compareQuery.has('from')) compareQuery.set('from', back)
  const comparePath = safeP2ReturnTo('/compare?' + compareQuery)
  const previousScroll = context?.scrollY ?? (desktop && params.has('from') ? readP2Return('compare', back) : undefined)
  function changeSetting(key: string, value: string) {
    if (value) compareQuery.set(key, value)
    else compareQuery.delete(key)
    setParams(compareQuery, { replace: true, preventScrollReset: true, state: location.state })
  }
  function detailLink(game: P2Game) {
    if (basePath) return { to: basePath + '/discover/game/' + game.slug + location.search, state: { fromMobileCompare: true } }
    const detail = new URLSearchParams({ returnTo: desktop ? comparePath : back })
    if (desktop) detail.set('platform', pricePlatform(game))
    const to = '/games/' + game.slug + '?' + detail
    if (desktop) return { to, onClick: (event: MouseEvent<HTMLAnchorElement>) => rememberReturnClick(event, game.id, comparePath) }
    return { to, state: { fromGames: back, scrollY: context?.scrollY } }
  }
  const games = ids.map(id => p2ById.get(id)!)
  const options = catalogue.filter(game => !ids.includes(game.id))
  function pricePlatform(game: P2Game) {
    return game.platforms.find(platform => platform === params.get('platform.' + game.id)) ?? getP2Price(game)?.platform ?? game.platforms[0]
  }
  function gameModes(game: P2Game) {
    return desktop ? p2Modes.filter(mode => supportsP2Mode(game, pricePlatform(game), mode)) : [...game.modes, ...(game.multiplayer ?? [])]
  }
  function desktopPrice(game: P2Game) {
    const platform = pricePlatform(game)
    const quote = getP2Price(game, platform)
    if (!quote) return <p>No verified CAD price for {platform}.</p>
    const { low } = getP2PriceHistory(game, platform, quote.edition)
    return <div className="p2-compare-price">
      <strong>{formatP2Price(quote)}</strong>
      <p>{quote.store} · {platform} · {quote.edition}</p>
      <p>{quote.label} · Observed <time dateTime={quote.checkedOn}>{quote.checkedOn}</time></p>
      <p>{formatP2PriceHistory(low, platform)}</p>
      {quote.url && <a href={quote.url} target="_blank" rel="noopener noreferrer">Price source ↗</a>}
    </div>
  }
  function desktopRatingRows() {
    const selectedPlatforms = [...new Set(games.map(pricePlatform))]
    const ratingsByMetric = new Map<string, Map<string, P2Rating>>()
    for (const game of games) {
      for (const rating of desktopRatingsForGame(game)) {
        if (!selectedPlatforms.some(platform => rating.platform.startsWith(platform))) continue
        const title = ratingMetric(rating) + ' · ' + rating.platform
        const records = ratingsByMetric.get(title) ?? new Map<string, P2Rating>()
        records.set(game.id, rating)
        ratingsByMetric.set(title, records)
      }
    }
    if (!ratingsByMetric.size) return row('Ratings', game => 'No verified score for ' + pricePlatform(game) + '.')
    return [...ratingsByMetric].map(([title, records]) => {
      function score(game: P2Game) {
        const record = records.get(game.id)
        return record ? formatRating(record) : 'No verified score'
      }
      return row(title, score, game => [score(game)], records.size === games.length ? 'complete' : 'incomplete')
    })
  }
  function row(title: string, content: (game: P2Game) => ReactNode, comparable?: (game: P2Game) => readonly string[], ratingCoverage?: 'complete' | 'incomplete') {
    const differs = comparable && new Set(games.map(game => [...comparable(game)].sort().join('|'))).size > 1
    if (desktop && differencesOnly && games.length > 1 && !differs) return null
    let status = differs ? 'Differs' : undefined
    if (ratingCoverage === 'incomplete') status = 'Incomplete'
    else if (ratingCoverage && games.length > 1 && !differs) status = 'Match'
    return <tr key={title} className={differs ? 'p2-compare-different' : undefined}>
      <th scope="row">{title}{status && <small className="p2-compare-status">{status}</small>}</th>
      {games.map(game => <td key={game.id}>{content(game)}</td>)}
    </tr>
  }

  return <div className="p2-compare-page">
    <Link to={back} state={{ restoreScroll: previousScroll }}>← Back to {basePath ? 'Discover' : returnLabel(back)}</Link>
    <PageHeader title="Compare Games" description="Compare two or three games side by side. Prices use Canadian dollar records." />
    <div className="p2-compare-toolbar">
      {ids.length < compareLimit ? <label>Add a game<select value="" onChange={event => add(event.target.value)}>
        <option value="" disabled>Choose a game</option>
        {options.map(game => <option key={game.id} value={game.id}>{game.title}</option>)}
      </select></label> : <p>3 games selected. Replace or remove a game to change your selection.</p>}
      {desktop && games.length > 1 && <label className="p2-differences-toggle">
        <input type="checkbox" aria-describedby="p2-compare-help" checked={differencesOnly} onChange={event => changeSetting('differences', event.target.checked ? '1' : '')} /> Differences only
      </label>}
      {desktop && ids.length === 0 && <button type="button" onClick={() => { add('stardew-valley'); add('terraria') }}>
        Compare Stardew Valley and Terraria
      </button>}
      {ids.length > 0 && <button type="button" onClick={clear}>Clear all</button>}
    </div>
    {games.length < 2 && <p role="status" className="p2-compare-empty">Choose {games.length ? 'one more game' : 'at least two games'} to compare.</p>}
    {games.length > 0 && <>
      {desktop && <CompareOverview games={games} platformFor={pricePlatform} />}
      {desktop && <h2 className="p2-compare-section-title">Detailed comparison</h2>}
      {games.length > 1 && <p id="p2-compare-help" className="p2-compare-help">{desktop ? 'Use Differences only to filter the detailed table. Highlighted rows show different values or missing records.' : 'Highlighted rows have different types, modes or platforms.'} Steam percentages and Metacritic scores use their original scales. Scroll the table horizontally on smaller screens.</p>}
      <div className="p2-compare-scroll" role="region" aria-label="Game comparison table" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Game</th>{games.map(game => <th key={game.id} scope="col">
            <Link className="p2-compare-cover" {...detailLink(game)}><LocalImage media={game.cover} /></Link>
            <h2><Link {...detailLink(game)}>{game.title}</Link></h2>
            <label className="p2-compare-replace">Replace game
              <select aria-label={'Replace ' + game.title} value="" onChange={event => replace(game.id, event.target.value)}>
                <option value="" disabled>Choose replacement</option>
                {options.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </label>
            <button type="button" aria-label={'Remove ' + game.title} onClick={() => remove(game.id)}>Remove</button>
            {desktop && <label className="p2-compare-price-label">Price platform
              <select aria-label={game.title + ' price platform'} value={pricePlatform(game)} onChange={event => {
                const platform = game.platforms.find(item => item === event.target.value)
                if (platform) changeSetting('platform.' + game.id, platform)
              }}>{game.platforms.map(platform => <option key={platform}>{platform}</option>)}</select>
            </label>}
            {!study && <WishlistToggle game={game} />}
          </th>)}</tr></thead>
          <tbody>
            {row('Genres', game => game.genres.join(' · '), game => game.genres)}
            {row('Game modes', game => gameModes(game).join(' · '), gameModes)}
            {row('Platforms', game => game.platformDetails.join(' · '), game => desktop ? game.platformDetails : game.platforms)}
            {desktop ? desktopRatingRows() : <>
              {row('Steam ratings', game => <Ratings game={game} source="Steam" />)}
              {row('Metacritic ratings', game => <Ratings game={game} source="Metacritic" />)}
            </>}
            {row('CAD price', game => desktop ? desktopPrice(game) : <Price game={game} />, desktop ? game => {
              const platform = pricePlatform(game)
              const quote = getP2Price(game, platform)
              const low = quote && getP2PriceHistory(game, platform, quote.edition).low
              return [platform, quote?.edition, quote?.cents, quote?.store, quote?.kind, quote?.checkedOn, low?.cents, low?.store].map(String)
            } : undefined)}
            {row('Guides', game => {
              const guides = desktop ? desktopGuidesForGame(game.id) : guidesForGame(game.id)
              return guides.length ? <ul className="p2-compare-values">{guides.map(guide =>
                <li key={guide.id}><a href={guide.url} target="_blank" rel="noopener noreferrer">{guide.title} ↗</a><p>{guide.type} · {guide.source}</p></li>
              )}</ul> : <p>No verified guides.</p>
            }, desktop ? game => desktopGuidesForGame(game.id).map(guide => guide.url) : undefined)}
          </tbody>
        </table>
      </div>
      {desktop && <RatingRecords games={games} />}
    </>}
  </div>
}
