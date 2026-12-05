import type { FormEvent } from 'react'
import { useP2Desktop } from '../app/p2Desktop'
import { desktopRatingsForGame } from '../data/p2DesktopContent'
import { getP2Price } from '../utils/p2Prices'
import { supportsP2Mode } from '../data/p2PlatformModes'
import { CompareTray } from '../components/compare/CompareTray'
import { EmptyState } from '../components/common/EmptyState'
import { PageHeader } from '../components/common/PageHeader'
import { P2GameCard } from '../components/games/P2GameCard'
import { compareMostReviewed, p2Games, p2Genres } from '../data/p2Catalog'
import { usePageQuery } from '../hooks/usePageQuery'
import { useP2ReturnScroll } from '../hooks/useP2ReturnScroll'
import { filterP2Games, parseGamesQuery, p2Platforms as platforms, p2Modes as modes } from '../utils/p2GamesQuery'
import '../styles/ratings-design.css'
import '../styles/p2-games-storefront.css'

const sortLabels = {
  reviews: 'Most reviewed',
  name: 'Name A–Z',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
}

export function P2Games() {
  const desktop = useP2Desktop()
  const { params, update } = usePageQuery()
  const query = parseGamesQuery(params, desktop)
  const { q, genre, platform, mode, sort, view, ignored: ignoredFilters } = query
  const results = filterP2Games(query, desktop)
    .map(game => ({ game, price: desktop ? getP2Price(game, platform, undefined, mode) : undefined }))
    .sort((a, b) => {
      const byTitle = a.game.title.localeCompare(b.game.title, 'en')
      if (sort === 'name') return byTitle
      if (sort === 'reviews') {
        if (!desktop) return compareMostReviewed(a.game, b.game)
        return (desktopRatingsForGame(b.game)[0]?.count ?? 0) - (desktopRatingsForGame(a.game)[0]?.count ?? 0) || byTitle
      }
      if (!a.price || !b.price) return Number(Boolean(b.price)) - Number(Boolean(a.price)) || byTitle
      const difference = a.price.cents - b.price.cents
      return (sort === 'price-asc' ? difference : -difference) || byTitle
    })
  const reset = () => update({ q: null, genre: null, platform: null, mode: null, sort: null })
  const active = [
    q && { key: 'q', label: `Search: ${q}` },
    genre && { key: 'genre', label: genre },
    platform && { key: 'platform', label: platform },
    mode && { key: 'mode', label: mode },
  ].filter(Boolean) as { key: string; label: string }[]

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    update({ q: value || null })
  }

  useP2ReturnScroll()

  return <div className="p2-games-page">
    <PageHeader title="Games" description={`${p2Games.length} released games across PC, PlayStation, Xbox and Nintendo.`} />
    {ignoredFilters.length > 0 && <p className="p2-filter-warning" role="status">Unknown filter value{ignoredFilters.length === 1 ? '' : 's'} ignored: {ignoredFilters.join(', ')}. Use Reset filters to clear the URL.</p>}
    <div className="p2-games-tools">
      <form className="p2-search" role="search" onSubmit={search}>
        <label htmlFor="p2-game-search">Search by name</label>
        <div><input key={q} id="p2-game-search" name="q" type="search" defaultValue={q} placeholder="Try Elden Ring, Hades, Balatro…" /><button type="submit">Search</button></div>
      </form>
      <div className="p2-filters">
        <label>Genre<select value={genre} onChange={event => update({ genre: event.target.value || null })}><option value="">All genres</option>{p2Genres.map(item => <option key={item} value={item}>{item} ({p2Games.filter(game => game.genres.includes(item)).length})</option>)}</select></label>
        <label>Platform<select value={platform} onChange={event => update({ platform: event.target.value || null })}><option value="">All platforms</option>{platforms.map(item => <option key={item} value={item}>{item} ({p2Games.filter(game => game.platforms.includes(item)).length})</option>)}</select></label>
        <label>Game mode<select value={mode} onChange={event => update({ mode: event.target.value || null })}><option value="">All modes</option>{modes.map(item => <option key={item} value={item}>{item} ({p2Games.filter(game => desktop ? supportsP2Mode(game, '', item) : [...game.modes, ...(game.multiplayer ?? [])].includes(item)).length})</option>)}</select></label>
        <label>Sort<select value={sort} onChange={event => update({ sort: event.target.value === 'reviews' ? null : event.target.value })}><option value="reviews">Most reviewed</option><option value="name">Name A–Z</option>{desktop && <><option value="price-asc">{sortLabels['price-asc']}</option><option value="price-desc">{sortLabels['price-desc']}</option></>}</select></label>
        <button className="p2-reset" type="button" onClick={reset}>Reset filters</button>
      </div>
      <p className="p2-filter-note">Filter counts show the whole {p2Games.length}-game library; genre counts overlap because a game can have several genres.</p>
      {active.length > 0 && <div className="p2-active-filters" aria-label="Active filters"><span>Active filters</span>{active.map(item => <button key={item.key} type="button" onClick={() => update({ [item.key]: null })}>{item.label} <span aria-hidden="true">×</span></button>)}<button className="p2-clear-all" type="button" onClick={reset}>Clear all</button></div>}
    </div>
    <div className="p2-results-heading" id="results"><div><h2>Game library</h2><p role="status" aria-live="polite">{results.length} {results.length === 1 ? 'game' : 'games'} · {sortLabels[sort]}{q ? ` · “${q}”` : ''}</p></div>
      <div className="p2-games-view" role="group" aria-label="Display mode">
        <button type="button" aria-pressed={view === 'grid'} onClick={() => update({ view: null }, { replace: true })}>Grid View</button>
        <button type="button" aria-pressed={view === 'list'} onClick={() => update({ view: 'list' }, { replace: true })}>List View</button>
      </div>
    </div>
    {results.length ? <div className="p2-game-grid" data-view={view}>{results.map(({ game, price }) => <P2GameCard key={game.id} game={game} platform={platform} desktopPrice={price} />)}</div> : <EmptyState title="No games found" description="No game matches this combination. Clear the search or reset the filters to see the full library." onReset={reset} />}
    <CompareTray />
  </div>
}
