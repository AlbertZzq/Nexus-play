import { lazy, Suspense, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { LocalImage } from '../components/common/LocalImage'
import { CompareToggle } from '../components/compare/CompareToggle'
import { LibraryStatusSelect } from '../components/library/LibraryActions'
import { getP2Price } from '../utils/p2Prices'
import { useCompare } from '../components/compare/compareContext'
import { P2MediaGallery } from '../components/games/P2MediaGallery'
import { formatCad, formatRating, p2ById, p2BySlug, p2Genres, primaryRating, type P2Game } from '../data/p2Catalog'
import { P2Compare } from '../pages/P2Compare'
import { filterP2Games, p2Modes, p2Platforms, parseGamesQuery } from '../utils/p2GamesQuery'
import { emitStudyAction, studyPath } from '../utils/p2Study'
import { DemoGuide } from '../components/navigation/DemoGuide'
import { MobileMasthead, MobileDock, PhoneIcon } from './MobileChrome'
import './mobile.css'
import { MobileHome } from './MobileHome'

const Controller = lazy(() => import('../pages/P2Controller'))

type MobileView = { base: string; design: 'a' | 'b'; study: boolean }

function paramsWith(params: URLSearchParams, key: string, value: string) {
  const next = new URLSearchParams(params)
  if (value) next.set(key, value)
  else next.delete(key)
  return next
}

function queryUrl(path: string, params: URLSearchParams) {
  return path + (params.size ? '?' + params.toString() : '')
}

function GameCard({ game, base, params }: {
  game: P2Game; base: string; params: URLSearchParams
}) {
  const { platform } = parseGamesQuery(params)
  const rating = primaryRating(game)
  const price = getP2Price(game, platform)
  return <article className="np-mobile-game">
    <Link className="np-mobile-game-link" aria-label={game.title} to={queryUrl(base + '/discover/game/' + game.slug, params)}>
      <LocalImage media={{ ...game.cover, alt: '' }} />
      <div>
        <p className="np-card-genre">{game.primaryGenre}</p><h3>{game.title}</h3>
        <p>{game.platforms.join(' · ')}</p>
        {rating && <p>{formatRating(rating)} · {rating.source} · {rating.platform}</p>}
        <p>{price ? 'From ' + formatCad(price.cents) + ' · ' + price.store : 'No verified CAD price'}</p>
      </div>
    </Link>
    <CompareToggle id={game.id} title={game.title} />
  </article>
}

function SearchBox({ value, onChange }: { value: string; onChange(value: string): void }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  return <div className="np-mobile-search">
    <label htmlFor={id}>Search game titles</label>
    <div>
      <input id={id} ref={input} type="search" placeholder="Search by title" enterKeyHint="search" value={value}
        onChange={event => onChange(event.target.value)} />
      {value && <button type="button" aria-label="Clear search" onClick={() => {
        onChange('')
        input.current?.focus()
      }}>Clear</button>}
    </div>
  </div>
}

function MobileDiscover({ base, design }: MobileView) {
  const [params, setParams] = useSearchParams()
  const { query: { genre, platform, mode }, range, results } = mobileResults(params)
  const conditions = [genre, platform, mode, range ? formatCad(range.min * 100) + ' – ' + formatCad(range.max * 100) : ''].filter(Boolean)

  return <>
    <header className="np-index-title"><p className="np-kicker">{design === 'a' ? 'The game index' : 'Game catalogue'}</p><h1>Discover</h1></header>
    <div className="np-mobile-discover-controls">
      <SearchBox value={params.get('q') ?? ''} onChange={value => setParams(paramsWith(params, 'q', value), { replace: true })} />
      <Link className="np-mobile-primary" to={queryUrl(base + '/discover/filters', params)}><PhoneIcon name="filter" />Filters</Link>
    </div>
    {design === 'b' && <label className="np-mobile-quick-platform">Quick platform
      <select value={platform} onChange={event => setParams(paramsWith(params, 'platform', event.target.value), { replace: true })}>
        <option value="">All platforms</option>
        {p2Platforms.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>}
    {conditions.length > 0 && <ul className="np-mobile-conditions" aria-label="Active filters">
      {conditions.map(condition => <li key={condition}>{condition}</li>)}
    </ul>}
    <p role="status">{results.length} {results.length === 1 ? 'game' : 'games'} found</p>
    {results.length ? <div className="np-mobile-results">{results.map(game =>
      <GameCard key={game.id} base={base} game={game} params={params} />)}
    </div> : <div className="np-mobile-empty">
      <h2>No games match</h2>
      <p>Try a different title or adjust your filters.</p><button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear search and filters</button>
    </div>}
  </>
}

function ChipGroup({ label, options, value, onChange }: {
  label: string; options: readonly string[]; value: string; onChange(value: string): void
}) {
  return <fieldset className="np-mobile-chips">
    <legend>{label}</legend>
    <div>{['', ...options].map(option => <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
      {option || 'Any'}
    </button>)}</div>
  </fieldset>
}

const maxMobileBudget = 150
const defaultMobileRange = { min: 0, max: 60 }

function readMobileRange(params: URLSearchParams) {
  function read(key: string) {
    const value = params.get(key)
    return value !== null && /^\d{1,3}$/.test(value) && Number(value) <= maxMobileBudget ? Number(value) : null
  }

  const min = read('minPrice')
  const max = read('budget')
  if (min === null && max === null) return null
  return { min: Math.min(min ?? 0, max ?? maxMobileBudget), max: max ?? maxMobileBudget }
}

function mobileResults(params: URLSearchParams) {
  const query = parseGamesQuery(params)
  const range = readMobileRange(params)
  const results = filterP2Games(query).filter(game => {
    if (!range) return true
    const price = getP2Price(game, query.platform)
    return price !== undefined && price.cents >= range.min * 100 && price.cents <= range.max * 100
  })
  return { query, range, results }
}

function MobileFilters({ base, study }: MobileView) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { query: { genre, platform, mode }, range, results } = mobileResults(params)
  const selected = range ?? defaultMobileRange
  const back = queryUrl(base + '/discover', params)
  const hasFilters = Boolean(genre || platform || mode || range)

  function choose(key: string, value: string) {
    setParams(current => paramsWith(current, key, value), { replace: true })
  }

  function chooseRange(value: { min: number; max: number } | null) {
    setParams(current => paramsWith(
      paramsWith(current, 'minPrice', value?.min ? String(value.min) : ''),
      'budget', value ? String(value.max) : '',
    ), { replace: true })
  }

  function apply() {
    if (study) emitStudyAction({ type: 'filter', genre, platform, mode, priceLimited: Boolean(range) })
    void navigate(back, { replace: true })
  }

  function reset() {
    const next = new URLSearchParams(params)
    for (const key of ['genre', 'platform', 'mode', 'minPrice', 'budget']) next.delete(key)
    setParams(next, { replace: true })
  }

  return <>
    <Link className="np-mobile-back" to={back} replace>← Discover</Link>
    <header className="np-index-title"><p className="np-kicker">Refine discovery</p><h1>Filters</h1></header>
    <ChipGroup label="Genre" options={p2Genres} value={genre} onChange={value => choose('genre', value)} />
    <ChipGroup label="Platform" options={p2Platforms} value={platform} onChange={value => choose('platform', value)} />
    <ChipGroup label="Game mode" options={p2Modes} value={mode} onChange={value => choose('mode', value)} />
    <fieldset className="np-mobile-budget">
      <legend>CAD price range</legend>
      <label className="np-mobile-budget-toggle"><input type="checkbox" checked={Boolean(range)}
        onChange={event => chooseRange(event.target.checked ? defaultMobileRange : null)} /> Set a price range</label>
      <div className="np-mobile-slider">
        <span><label htmlFor="np-mobile-min-price">Minimum price</label><output htmlFor="np-mobile-min-price">{formatCad(selected.min * 100)}</output></span>
        <input id="np-mobile-min-price" type="range" min={0} max={selected.max} step={1} value={selected.min}
          disabled={!range} aria-valuetext={formatCad(selected.min * 100)}
          onChange={event => chooseRange({ ...selected, min: Number(event.target.value) })} />
      </div>
      <div className="np-mobile-slider">
        <span><label htmlFor="np-mobile-budget">Price cap</label><output htmlFor="np-mobile-budget">{formatCad(selected.max * 100)}</output></span>
        <input id="np-mobile-budget" type="range" min={selected.min} max={maxMobileBudget} step={1} value={selected.max}
          disabled={!range} aria-valuetext={formatCad(selected.max * 100)}
          onChange={event => chooseRange({ ...selected, max: Number(event.target.value) })} />
      </div>
      <p className="np-mobile-subtle">Uses the lowest verified CAD price on the selected platform. Games without a verified price are excluded.</p>
    </fieldset>
    <div className="np-mobile-actions np-mobile-filter-actions">
      <p role="status">{results.length} matching {results.length === 1 ? 'game' : 'games'}</p>
      <button type="button" onClick={reset} disabled={!hasFilters}>Reset</button>
      <button className="np-mobile-primary" type="button" onClick={apply}>Apply filters</button>
    </div>
  </>
}


function MobileDetails({ base, study, design }: MobileView) {
  const { key: visitId, state } = useLocation()
  const fromCompare = (state as { fromMobileCompare?: boolean } | null)?.fromMobileCompare === true
  const { slug } = useParams()
  const [params] = useSearchParams()
  const game = slug ? p2BySlug.get(slug) : undefined
  const { platform: initial } = parseGamesQuery(params)
  useEffect(() => { if (study && game) emitStudyAction({ type: 'find', gameId: game.id, visitId }) }, [game, study, visitId])
  const back = queryUrl(base + (fromCompare ? '/compare' : '/discover'), params)
  if (!game) return <><h1>Game not found</h1><Link to={back}>Return to {fromCompare ? 'Compare' : 'Discover'}</Link></>

  return <MobileGameDetails key={game.id + ':' + initial} game={game} initial={initial} back={back} fromCompare={fromCompare} study={study} design={design} />
}

function MobileGameDetails({ game, initial, back, fromCompare, study, design }: { design: MobileView['design']; game: P2Game; initial: string; back: string; fromCompare: boolean; study: boolean }) {
  const [platform, setPlatform] = useState(initial)
  const selectedPlatform = game.platforms.find(item => item === platform) ?? game.platforms[0]
  const price = getP2Price(game, selectedPlatform)
  const rating = primaryRating(game)
  return <>
    <Link className="np-mobile-back" to={back}>← {fromCompare ? 'Compare' : 'Discover'}</Link>
    <div className="np-mobile-detail-header">
      <LocalImage media={game.cover} loading="eager" />
      <div><p className="np-kicker">{game.primaryGenre}</p><h1>{game.title}</h1><p>{game.platforms.join(' · ')}</p></div>
    </div>
    {design === 'b' ? <>
      <div className="np-store-facts" aria-label="Game at a glance">
        <a href="#np-ratings"><span>Player rating</span><strong>{rating ? formatRating(rating) : 'No record'}</strong><small>{rating ? rating.source + ' · ' + rating.platform : 'Source unavailable'}</small></a>
        <a href="#np-prices"><span>{selectedPlatform} price</span><strong>{price ? formatCad(price.cents) : 'No record'}</strong><small>{price ? price.store + ' · CAD' : 'No verified quote'}</small></a>
      </div>
      <details className="np-store-about"><summary>About {game.title}</summary><p>{game.description}</p></details>
    </> : <p className="np-game-story">{game.description}</p>}
    <div className="np-mobile-detail-actions">
      {!study && <LibraryStatusSelect game={game} />}
      <CompareToggle id={game.id} title={game.title} />
    </div>
    <section className="np-mobile-detail-block" aria-label="Game information">
      <h2>Game information</h2>
      <dl>
        <dt>Genre</dt><dd>{game.genres.join(', ')}</dd>
        <dt>Game modes</dt><dd>{[...game.modes, ...(game.multiplayer ?? [])].join(', ')}</dd>
        <dt>Platforms</dt><dd>{game.platformDetails.join(', ')}</dd>
        <dt>Release date</dt><dd><time dateTime={game.releaseDate}>{game.releaseDate}</time></dd>
      </dl>
    </section><section id="np-ratings" className="np-mobile-detail-block"><h2>Player ratings</h2>
      {game.ratings.length > 0 ? <ul>{game.ratings.map(rating =>
        <li key={rating.url}><a href={rating.url} target="_blank" rel="noopener noreferrer">{formatRating(rating)} · {rating.source} · {rating.platform} ↗</a> · {rating.countLabel} ratings</li>
      )}</ul> : <p>No verified player ratings.</p>}
    </section><section id="np-prices" className="np-mobile-detail-block"><h2>Recorded prices</h2>
      <label className="np-mobile-price-selector">CAD price platform
        <select value={selectedPlatform} onChange={event => setPlatform(event.target.value)}>
          {game.platforms.map(item => <option key={item}>{item}</option>)}
        </select>
      </label>
      {price ? <p><a href={price.url} target="_blank" rel="noopener noreferrer">{formatCad(price.cents)} · {price.store} ↗</a> · Checked <time dateTime={price.checkedOn}>{price.checkedOn}</time></p>
        : <p>No verified CAD price for {selectedPlatform}.</p>}
    </section>
    <P2MediaGallery key={game.id} game={game} deferArtwork />
  </>
}

function MobileCompare({ base, study }: MobileView) {
  const { ids, add } = useCompare()
  useEffect(() => { if (study && ids.length === 2) emitStudyAction({ type: 'compare', ids }) }, [ids, study])
  return <>
    <P2Compare basePath={base} study={study} />
    {!study && !ids.length && <section className="np-pair-pick" aria-label="Suggested comparison">
      <div className="np-pair-art">{['hades', 'elden-ring'].map(id => {
        const game = p2ById.get(id)!
        return <LocalImage key={id} media={{ ...game.cover, alt: '' }} />
      })}</div>
      <div><p className="np-kicker">Suggested pairing</p><h2>Hades &amp; Elden Ring</h2>
        <p>Short escape attempts or a long journey through the Lands Between?</p>
        <button className="np-mobile-primary" type="button" onClick={() => { add('hades'); add('elden-ring') }}>Compare this pair</button>
      </div>
    </section>}
  </>
}

export function MobileApp({ study = false, taskPrompt }: { study?: boolean; taskPrompt?: string } = {}) {
  const { design } = useParams()
  const location = useLocation()
  const { ids, remove } = useCompare()

  const { pathname, search } = location
  const discoverKey = /\/mobile\/[ab]\/discover$/.test(pathname) ? pathname + search : ''
  useEffect(() => {
    const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
    if (!viewport || viewport.content.includes('viewport-fit')) return
    const original = viewport.content
    viewport.content = original + ', viewport-fit=cover'
    return () => { viewport.content = original }
  }, [])
  const lastPath = useRef('')
  const discoverScroll = useRef(new Map<string, number>())

  useLayoutEffect(() => {
    if (pathname !== lastPath.current) {
      lastPath.current = pathname
      window.scrollTo({ top: discoverScroll.current.get(discoverKey) ?? 0, behavior: 'instant' })
    }
    if (!discoverKey) return
    const remember = () => discoverScroll.current.set(discoverKey, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [discoverKey, pathname])

  if (design !== 'a' && design !== 'b') return <Navigate to="/mobile/a" replace />
  const base = (study ? studyPath : '') + '/mobile/' + design
  const view: MobileView = { base, design, study }
  const subpath = location.pathname.slice(base.length)
  const browseSearch = subpath.startsWith('/discover') || subpath === '/compare' ? location.search : ''
  const showTray = ids.length > 0 && subpath.startsWith('/discover') && subpath !== '/discover/filters'

  return <div className={'np-mobile np-mobile-' + design} data-mobile-design={design}>
    <a href="#np-mobile-content" className="np-mobile-skip">Skip to content</a>
    <MobileMasthead key={pathname} base={base} design={design} study={study} />
    <MobileDock base={base} browseSearch={browseSearch} count={ids.length} />
    <main className="np-mobile-content" id="np-mobile-content" tabIndex={-1}>
      {!study && <DemoGuide />}
      {study && <aside className="np-mobile-study-task">
        <p role="status">{taskPrompt}</p>
        <Link className="np-mobile-study-link" to={studyPath}>Return to usability study</Link>
      </aside>}
      <Routes>
        <Route index element={<MobileHome {...view} />} />
        <Route path="discover" element={<MobileDiscover {...view} />} />
        <Route path="discover/filters" element={<MobileFilters {...view} />} />
        <Route path="discover/game/:slug" element={<MobileDetails {...view} />} />
        <Route path="compare" element={<MobileCompare {...view} />} />
        <Route path="controller" element={<Suspense fallback={<p role="status">Loading Controller…</p>}><Controller embedded study={study} /></Suspense>} />
        <Route path="*" element={<Navigate to={base} replace />} />
      </Routes>
    </main>
    {showTray && <aside className="np-mobile-tray" aria-label="Compare tray">
      <p className="np-mobile-tray-status" role="status">{ids.length === 1 ? 'Select one more to compare' : ids.length === 3 ? 'Comparison full' : 'Ready to compare'}</p>
      <ul>{ids.map(id => <li key={id}><button type="button" aria-label={'Remove ' + p2ById.get(id)?.title} onClick={() => remove(id)}>
        {p2ById.get(id)?.title} <span aria-hidden="true">×</span>
      </button></li>)}</ul>
      <Link className="np-mobile-primary" to={base + '/compare' + browseSearch}>Compare ({ids.length}/3)</Link>
    </aside>}
  </div>
}
