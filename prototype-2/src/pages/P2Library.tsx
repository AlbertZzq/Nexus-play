import { CompareTray } from '../components/compare/CompareTray'
import { CompareToggle } from '../components/compare/CompareToggle'
import { useP2Desktop } from '../app/p2Desktop'
import { useState, type MouseEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { libraryFilterParams, rememberReturnClick } from '../utils/p2ReturnContext'
import { useP2ReturnScroll } from '../hooks/useP2ReturnScroll'
import { useWishlistTargets, isWithinTarget } from '../hooks/useWishlistTargets'
import { WishlistTarget } from '../components/library/WishlistTarget'
import { LocalImage } from '../components/common/LocalImage'
import { PageHeader } from '../components/common/PageHeader'
import { LibraryStatusSelect } from '../components/library/LibraryActions'
import { useLibrary } from '../components/library/libraryContext'
import { p2Games } from '../data/p2Catalog'

const genres = [...new Set(p2Games.flatMap(game => game.genres))].sort()
const platforms = [...new Set(p2Games.flatMap(game => game.platforms))].sort()
const sections = [
  { id: 'owned-all', label: 'Owned games' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'playing', label: 'Playing' },
  { id: 'completed', label: 'Completed' },
]

export function P2Library() {
  const desktop = useP2Desktop()
  const { entries } = useLibrary()
  const [params, setParams] = useSearchParams()
  const [legacyFilters, setLegacyFilters] = useState(() => new URLSearchParams())
  const filters = desktop ? libraryFilterParams(params) : legacyFilters
  const status = filters.get('status') ?? ''
  const genre = filters.get('genre') ?? ''
  const platform = filters.get('platform') ?? ''
  const returnTo = '/library' + (filters.size ? '?' + filters : '')
  const { targets, setTarget } = useWishlistTargets(desktop)
  useP2ReturnScroll(desktop)

  function changeFilter(key?: string, value?: string) {
    const next = new URLSearchParams(desktop ? params : legacyFilters)
    if (!key) {
      for (const field of ['status', 'genre', 'platform']) next.delete(field)
    } else if (value) next.set(key, value)
    else next.delete(key)
    if (desktop) setParams(next, { replace: true, preventScrollReset: true })
    else setLegacyFilters(next)
  }
  const saved = p2Games.filter(game => entries[game.id])
  const owned = saved.filter(game => entries[game.id] !== 'wishlist')
  const totals = [owned.length, ...sections.slice(1).map(section => saved.filter(game => entries[game.id] === section.id).length)]
  const byStatus = status === 'within-target'
    ? saved.filter(game => entries[game.id] === 'wishlist' && (!platform || targets[game.id]?.platform === platform) && isWithinTarget(game, targets[game.id]))
    : saved.filter(game => !status || (status === 'owned-all' ? entries[game.id] !== 'wishlist' : entries[game.id] === status))
  const results = byStatus.filter(game =>
    (!genre || game.genres.includes(genre)) &&
    (!platform || game.platforms.some(item => item === platform)),
  ).sort((a, b) => a.title.localeCompare(b.title))
  const distribution = Object.entries(saved.reduce<Record<string, number>>((counts, game) => {
    counts[game.primaryGenre] = (counts[game.primaryGenre] ?? 0) + 1
    return counts
  }, {})).sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))

  return <div className="p2-library-page">
    <PageHeader title="My Library" description="Keep track of games you own, want to play, are playing, or have completed. Your collection is saved on this browser." />
    <section aria-labelledby="library-summary">
      <h2 id="library-summary">Collection overview</h2>
      <div className="p2-library-stats">{sections.map((section, index) =>
        <button type="button" key={section.id} aria-pressed={status === section.id} onClick={() => changeFilter('status', status === section.id ? '' : section.id)}>
          <strong>{totals[index]}</strong>{section.label}
        </button>,
      )}</div>
      {distribution.length > 0 && <div className="p2-library-chart">
        <h3>Saved games by primary genre</h3>
        <ul>{distribution.map(([label, count]) => <li key={label}>
          <span>{label}</span><meter aria-label={label + ' game count'} min={0} max={saved.length} value={count} /><strong>{count}</strong>
        </li>)}</ul>
      </div>}
    </section>
    <section aria-labelledby="library-games-heading">
      <h2 id="library-games-heading">Saved games</h2>
      <div className="p2-library-filters">
        <label className="p2-library-control">Status
          <select aria-label="Filter by status" value={status} onChange={event => changeFilter('status', event.target.value)}>
            <option value="">All saved</option>
            {desktop && <option value="within-target">Within my target</option>}
            {sections.map(section => <option key={section.id} value={section.id}>{section.label}</option>)}
          </select>
        </label>
        <label className="p2-library-control">Genre
          <select aria-label="Filter by genre" value={genre} onChange={event => changeFilter('genre', event.target.value)}>
            <option value="">All genres</option>{genres.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="p2-library-control">Platform
          <select aria-label="Filter by platform" value={platform} onChange={event => changeFilter('platform', event.target.value)}>
            <option value="">All platforms</option>{platforms.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button type="button" className="p2-wishlist-toggle" onClick={() => changeFilter()}>Reset filters</button>
      </div>
      <p role="status">{results.length} {results.length === 1 ? 'game' : 'games'} shown</p>
      {results.length ? <div className="p2-game-grid">{results.map(game => {
        const detailLink = {
          to: '/games/' + game.slug + (desktop ? '?' + new URLSearchParams({ returnTo }) : ''),
          onClick: desktop ? (event: MouseEvent<HTMLAnchorElement>) => rememberReturnClick(event, game.id, returnTo) : undefined,
        }
        return <article key={game.id} className="p2-game-card" aria-labelledby={'saved-' + game.id}>
          <Link {...detailLink} className="p2-card-cover" tabIndex={-1}><LocalImage media={game.cover} /></Link>
          <div className="p2-card-body">
            <h3 id={'saved-' + game.id}><Link {...detailLink}>{game.title}</Link></h3>
            <p>{game.genres.join(' · ')}</p><p className="p2-card-platforms">{game.platformDetails.join(' · ')}</p>
            <LibraryStatusSelect game={game} />
            {desktop && entries[game.id] === 'wishlist' && <WishlistTarget game={game} target={targets[game.id]} onChange={next => setTarget(game.id, next)} />}
            {desktop && <CompareToggle id={game.id} title={game.title} />}
          </div>
        </article>
      })}</div> : <div className="p2-library-chart">
        {saved.length ? <p>{status === 'within-target' ? 'No wishlisted games match these filters with a recorded price at or below your target.' : 'No saved games match these filters.'}</p> : <p>Your collection is empty. Open a game to save it or add it to your wishlist. <Link to="/games">Browse games</Link></p>}
      </div>}
    </section>
    {desktop && <CompareTray />}
  </div>
}
