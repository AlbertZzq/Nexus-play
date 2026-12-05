import { useEffect, useState, type MouseEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LocalImage } from '../components/common/LocalImage'
import { PageHeader } from '../components/common/PageHeader'
import { WishlistToggle } from '../components/library/LibraryActions'
import { CompareToggle } from '../components/compare/CompareToggle'
import { useCompare } from '../components/compare/compareContext'
import { formatCad, formatRating } from '../data/p2Catalog'
import { useP2ReturnScroll } from '../hooks/useP2ReturnScroll'
import { compareFrom, recommendationsReturnTo, rememberReturnClick } from '../utils/p2ReturnContext'
import { useP2Desktop } from '../app/p2Desktop'
import { formatP2Price, formatP2PriceHistory, getP2PriceHistory } from '../utils/p2Prices'
import { budgetIsValid, defaults, fields, matchP2Recommendations, rankP2Recommendations, validatedPrefs, type P2Preferences } from '../utils/p2Recommendations'
import '../styles/p2-recommendations.css'

const storageKey = 'nexusplay-p2-recommendation-preferences'
function readPreferences(key = storageKey, desktop = false) {
  try {
    const record = localStorage.getItem(key) ?? (desktop ? localStorage.getItem(storageKey) : null)
    return validatedPrefs(JSON.parse(record ?? 'null'), desktop)
  } catch {
    return defaults
  }
}
function LegacyRecommendations() {
  const [prefs, setPrefs] = useState(() => readPreferences())
  const { ids } = useCompare()
  const invalidBudget = prefs.budget !== '' && !budgetIsValid(prefs.budget)
  const budget = prefs.budget && !invalidBudget ? Math.round(Number(prefs.budget) * 100) : null

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ genre: prefs.genre, platform: prefs.platform, mode: prefs.mode, budget: prefs.budget }))
    } catch {
      // Preferences still work for the current visit when storage is unavailable.
    }
  }, [prefs])

  const results = invalidBudget ? [] : rankP2Recommendations({ ...prefs, budget }).slice(0, 6)

  return <div className="p2-recommendations">
    <PageHeader title="Personalized Recommendations" description="Choose what you like to play and find games that fit your platform and budget." />
    <PreferenceForm prefs={prefs} onChange={setPrefs} invalidBudget={invalidBudget} />
    <p className="p2-recommendation-rules">Platform and budget filter the catalogue. Each matching genre or game mode adds one point. Ties use the number of player ratings, then game title. Games without a verified CAD price are excluded when a budget is set.</p>
    <div className="p2-recommendation-heading">
      <h2>Recommended games</h2>
      <Link to="/compare">View comparison{ids.length ? ' (' + ids.length + '/3)' : ''}</Link>
    </div>
    <p role="status">{invalidBudget ? 'Enter a non-negative CAD amount with up to two decimal places.'
      : results.length ? 'Showing ' + results.length + (results.length === 1 ? ' game' : ' games') + '.'
        : 'No games match your platform and budget. Try another platform, increase your budget, or clear it to include games without verified prices.'}</p>
    <div className="p2-game-grid">{results.map(({ game, price, rating, matches }) => {
      const detail = '/games/' + game.slug + (prefs.platform ? '?platform=' + encodeURIComponent(prefs.platform) : '')
      const reason = matches.length ? 'Matches ' + matches.join(' and ') + '.'
        : prefs.genre || prefs.mode ? 'No genre or game mode preference matched.' : 'Ranked by player rating count.'
      return <article key={game.id} className="p2-game-card" aria-labelledby={'recommend-' + game.id}>
        <Link to={detail} className="p2-card-cover" tabIndex={-1}><LocalImage media={game.cover} /></Link>
        <div className="p2-card-body">
          <h3 id={'recommend-' + game.id}><Link to={detail}>{game.title}</Link></h3>
          <p className="p2-card-platforms">{game.platformDetails.join(' · ')}</p>
          <div className="p2-card-rating">
            {rating ? <><strong>{formatRating(rating)}</strong><span>{rating.source} · {rating.platform} · {rating.countLabel} ratings</span></> : <span>No verified player rating</span>}
          </div>
          <div className="p2-library-price">{price ? <>
            <strong>{formatCad(price.cents)}</strong>
            <span>{price.platform} · {price.store} · {game.currentPrices?.includes(price) ? 'Price snapshot' : 'Regular price record'} · <time dateTime={price.checkedOn}>{price.checkedOn}</time></span>
          </> : <span>No verified CAD price{prefs.platform && ' · ' + prefs.platform}</span>}</div>
          <p className="p2-recommendation-reason">{reason}{prefs.platform && ' Available on ' + prefs.platform + '.'}{budget !== null && ' Within your CAD budget.'}</p>
          <CompareToggle id={game.id} title={game.title} />
          <WishlistToggle game={game} />
        </div>
      </article>
    })}</div>
  </div>
}

function PreferenceForm({ prefs, onChange, invalidBudget, desktop = false }: {
  prefs: P2Preferences; onChange: (next: P2Preferences) => void; invalidBudget: boolean; desktop?: boolean
}) {
  return <form className="p2-recommendation-preferences" onSubmit={event => event.preventDefault()}>
    {fields.map(({ key, label, options }) => <label key={key}><span id={'recommendation-label-' + key}>{label}</span>
      <select aria-labelledby={'recommendation-label-' + key} value={prefs[key]} onChange={event => onChange({ ...prefs, [key]: event.target.value })}>
        <option value="">Any</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>)}
    <label>Maximum budget (CAD)
      <input type="number" min="0" step="0.01" value={prefs.budget} placeholder="No limit"
        aria-invalid={invalidBudget || undefined}
        onChange={event => onChange({ ...prefs, budget: event.target.value })} />
    </label>
    <button type="button" onClick={() => onChange(defaults)}>Reset preferences</button>
    {desktop && <label className="p2-free-pref"><input type="checkbox" checked={prefs.freeToPlay}
      onChange={event => onChange({ ...prefs, freeToPlay: event.target.checked })} /> Free-to-play only</label>}
  </form>
}

function DesktopRecommendations() {
  const [params, setParams] = useSearchParams()
  useP2ReturnScroll()
  const savedKey = storageKey + '-desktop'
  const [saved, setSaved] = useState(() => readPreferences(savedKey, true))
  const hasQuery = Object.keys(defaults).some(key => params.has(key))
  const prefs = hasQuery ? validatedPrefs(Object.fromEntries(params), true) : saved
  const { ids } = useCompare()
  const personalized = Object.values(prefs).some(Boolean)
  const invalidBudget = prefs.budget !== '' && !budgetIsValid(prefs.budget)
  const budget = prefs.budget && !invalidBudget ? Math.round(Number(prefs.budget) * 100) : null
  const partialOpen = params.get('partial') === '1'
  const returnTo = recommendationsReturnTo(prefs, partialOpen)
  const { primary, partial } = matchP2Recommendations(prefs, budget)
  const results = invalidBudget ? [] : personalized ? primary : primary.slice(0, 6)
  const { genre, platform, mode, freeToPlay } = prefs
  const preferenceText = [genre, mode, platform, freeToPlay && 'free-to-play', budget !== null && (formatCad(budget) + ' budget')].filter(Boolean).join(' · ')

  useEffect(() => {
    try { localStorage.setItem(savedKey, JSON.stringify({ genre, platform, mode, budget: prefs.budget, freeToPlay })) }
    catch { /* Preferences remain available in the URL. */ }
  }, [savedKey, genre, platform, mode, prefs.budget, freeToPlay])

  function change(next: P2Preferences) {
    const query = new URLSearchParams(params)
    query.delete('partial')
    for (const [key, value] of Object.entries(next)) {
      if (value) query.set(key, value === true ? '1' : String(value))
      else query.delete(key)
    }
    setSaved(next)
    setParams(query, { replace: true, preventScrollReset: true })
  }

  function card({ game, price, rating, detailPlatform, missing }: (typeof primary)[number]) {
    const detail = '/games/' + game.slug + '?' + new URLSearchParams({ platform: detailPlatform, returnTo })
    const remember = (event: MouseEvent<HTMLAnchorElement>) => rememberReturnClick(event, game.id, returnTo)
    // Catalogue descriptions introduce the genre, then describe what the player does.
    const gameplay = game.description.split(/(?<=[.!?])\s+/)[1] ?? game.cardBlurb
    return <article key={game.id} className="p2-game-card" aria-labelledby={'recommend-' + game.id}>
      <Link to={detail} onClick={remember} className="p2-card-cover" tabIndex={-1}><LocalImage media={game.cover} /></Link>
      <div className="p2-card-body">
        <h3 id={'recommend-' + game.id}><Link to={detail} onClick={remember}>{game.title}</Link></h3>
        {!missing.length && <p>{gameplay}</p>}
        <p className="p2-card-platforms">{game.platformDetails.join(' · ')}
          {!missing.length && mode && !platform && ' · ' + mode + ' on ' + detailPlatform}
        </p>
        <div className="p2-card-rating">
          {rating ? <><strong>{formatRating(rating)}</strong><span>{rating.source} · {rating.platform} · {rating.countLabel} ratings</span></> : <span>No verified player rating</span>}
        </div>
        <div className="p2-library-price">{price ? <>
          <strong>{formatP2Price(price)}</strong>
          <span>{price.store} · {price.platform} · {price.edition} · {price.label} · <time dateTime={price.checkedOn}>{price.checkedOn}</time></span>
          <span>{formatP2PriceHistory(getP2PriceHistory(game, price.platform, price.edition).low, price.platform)}</span>
        </> : <span>No verified CAD price · {detailPlatform}</span>}</div>
        {missing.length > 0 && <p className="p2-recommendation-reason">{missing.join(' ')}</p>}
        <CompareToggle id={game.id} title={game.title} />
        <WishlistToggle game={game} />
      </div>
    </article>
  }

  return <div className="p2-recommendations">
    <PageHeader title="Personalized Recommendations" description="Choose what you like to play and find games that fit your platform and budget." />
    <PreferenceForm prefs={prefs} onChange={change} invalidBudget={invalidBudget} desktop />
    <p className="p2-recommendation-rules">Matches meet every selected preference. Budgets use a recorded CAD price on a platform that supports the selected mode. Local co-op means playing together on one device.</p>
    <div className="p2-recommendation-heading">
      <h2>{personalized ? 'Matches for your preferences' : 'Popular games by rating count'}</h2>
      <Link to={compareFrom(returnTo)} onClick={event => rememberReturnClick(event, 'compare', returnTo)}>View comparison{ids.length ? ' (' + ids.length + '/3)' : ''} <span aria-hidden="true">→</span></Link>
    </div>
    <p role="status">{invalidBudget ? 'Enter a non-negative CAD amount with up to two decimal places.'
      : !personalized ? 'Choose preferences above to personalize these six games.'
      : !results.length ? 'No games match all selected preferences. Change a preference to see more games.'
      : results.length + (results.length === 1 ? ' game matches ' : ' games match ') + preferenceText + '.'}</p>
    <section aria-label={personalized ? "Exact matches" : "Popular games"} className="p2-game-grid">{results.map(card)}</section>
    {!invalidBudget && partial.length > 0 && <details key={preferenceText} className="p2-partial-matches" open={partialOpen}>
      <summary onClick={event => {
        event.preventDefault()
        const next = new URLSearchParams(params)
        if (partialOpen) next.delete('partial')
        else next.set('partial', '1')
        setParams(next, { replace: true, preventScrollReset: true })
      }}>Partial matches ({partial.length})</summary>
      <p>Each game below misses one selected preference.</p>
      <div className="p2-game-grid">{partial.map(card)}</div>
    </details>}
  </div>
}

export function P2Recommendations() {
  return useP2Desktop() ? <DesktopRecommendations /> : <LegacyRecommendations />
}
