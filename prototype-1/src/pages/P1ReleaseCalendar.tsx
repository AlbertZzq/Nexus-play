import { DesignLink } from '../components/navigation/DesignLink'
import { storeLinks } from '../data/p1GameFacts'
import { calendarDate, calendarEvents, calendarStatus } from '../utils/p1Calendar'
import { releaseDetailPath } from '../utils/p1Releases'
import { introductionFor } from '../data/p1Introductions'
import { PageHeader } from '../components/common/PageHeader'
import { EmptyState } from '../components/common/EmptyState'
import { LocalImage } from '../components/common/LocalImage'
import { p1Catalog } from '../data/p1Catalog'
import { anticipatedGroupLabel, anticipatedGroupKey, anticipatedPlatforms, anticipatedStatuses, p1Anticipated } from '../data/p1Anticipated'
import type { AnticipatedStatus } from '../data/p1Anticipated'
import type { Game, Platform } from '../data/types'
import { usePageQuery } from '../hooks/usePageQuery'
import { formatDate } from '../utils/format'
import { p1HeroArt } from '../data/p1HeroArt'
import '../styles/pages.css'

function artwork(game: Game) {
  if (p1HeroArt[game.id]) return { src: p1HeroArt[game.id], alt: `${game.title} — official artwork`, kind: 'official' as const }
  return game.screenshots[0] ?? game.cover
}

export function P1ReleaseCalendar() {
  const { params, update } = usePageQuery()
  const platformValue = params.get('platform') ?? ''
  const platform = anticipatedPlatforms.includes(platformValue as Platform) ? platformValue as Platform : ''
  const statusValue = params.get('status') ?? ''
  const status: AnticipatedStatus | '' = anticipatedStatuses.includes(statusValue as AnticipatedStatus) ? statusValue as AnticipatedStatus : ''
  const monthValue = params.get('month') ?? ''
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthValue) ? monthValue : ''
  const rows = p1Anticipated
    .map(entry => ({ entry, game: p1Catalog.find(game => game.id === entry.gameId) }))
    .filter((row): row is { entry: (typeof p1Anticipated)[number]; game: Game } => Boolean(row.game))
    .filter(({ game }) => !platform || game.platforms.includes(platform))
    .map(row => ({ ...row, date: calendarDate(row.game, platform) }))
    .filter(({ date }) => !status || calendarStatus(date) === status)
    .sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'))
  const availableMonths = [...new Set(rows.flatMap(row => row.date ? [row.date.slice(0, 7)] : []))]
  const visibleRows = rows.filter(row => !month || row.date?.startsWith(month))
  const groups = [...new Set(visibleRows.map(({ date }) => anticipatedGroupKey(date)))]
    .map(key => ({ key, label: anticipatedGroupLabel(key), rows: visibleRows.filter(({ date }) => anticipatedGroupKey(date) === key) }))
  const nextMonth = availableMonths.find(value => value > month) ?? availableMonths[0]
  const reset = () => update({ platform: null, status: null, month: null })

  return <div className="calendar-page anticipated-calendar">
    <p className="eyebrow">A date for your next adventure</p>
    <PageHeader title="Release Calendar" description="Selected Releases — editorial highlights with release dates and platform information." />
    <p className="details-meta">Choose a platform for its recorded launch date. Expand a release for edition notes and separate storefront dates.</p>
    <div className="anticipated-filters">
      <div className="anticipated-filter-group">
        <span className="eyebrow">Platform</span>
        <div className="editorial-filters" role="group" aria-label="Filter by platform">
          {['', ...anticipatedPlatforms].map(option => <button type="button" key={option || 'all'} aria-pressed={platform === option} onClick={() => update({ platform: option || null })}>{option || 'All'}</button>)}
        </div>
      </div>
      <div className="anticipated-filter-group">
        <span className="eyebrow">Status</span>
        <div className="editorial-filters" role="group" aria-label="Filter by release status">
          {['', ...anticipatedStatuses].map(option => <button type="button" key={option || 'all'} aria-pressed={status === option} onClick={() => update({ status: option || null })}>{option || 'All'}</button>)}
        </div>
      </div>
      <label className="p1-calendar-month">Release month<input type="month" value={month} onChange={event => update({ month: event.target.value || null })} /></label>
      <button type="button" onClick={reset}>Clear calendar filters</button>
    </div>
    <div className="anticipated-count"><p role="status" aria-live="polite">{visibleRows.length} of {p1Anticipated.length} releases</p></div>
    {groups.length ? <div className="anticipated-months">{groups.map(group => <section key={group.key} aria-label={group.label} className="anticipated-month">
      <div className="anticipated-month-heading"><h2>{group.label}</h2><span>{group.rows.length} {group.rows.length === 1 ? 'release' : 'releases'}</span></div>
      <div className="anticipated-grid">{group.rows.map(({ entry, game, date }) => {
        const stores = storeLinks(game)
        return <article className="anticipated-card" key={game.id} aria-labelledby={`anticipated-${game.id}`}>
          <div className="anticipated-art"><LocalImage media={artwork(game)} /></div>
          <div className="anticipated-body">
            <div className="anticipated-meta">
              <span className={`anticipated-status status-${calendarStatus(date).toLowerCase().replaceAll(' ', '-')}`}>{calendarStatus(date)}</span>
              {entry.edition && <span className="anticipated-edition">{entry.edition}</span>}
              {date ? <time dateTime={date}>{formatDate(date)}</time> : <span>Platform date not recorded</span>}
              {entry.wishlistAvailable && <span className="anticipated-edition">Store wishlist available</span>}
            </div>
            <h3 id={`anticipated-${game.id}`}><DesignLink to={releaseDetailPath(game, platform)}>{game.title}</DesignLink></h3>
            <p className="anticipated-facts">{game.platforms.join(' · ')}<span className="anticipated-dot">·</span>{game.genres.join(' · ')}</p>
            <details className="p1-calendar-detail">
              <summary>Overview & platform launches</summary>
              <p>{game.description}</p>
              {introductionFor(game.id).releaseNote && <p>{introductionFor(game.id).releaseNote}</p>}
              {calendarEvents(game).length > 0 ? <ul>{calendarEvents(game).map((event, index) => <li key={index}>
                <strong>{event.platformLabel}</strong>: {event.date ? formatDate(event.date) : 'Date TBA'} · {event.kind} · <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer">Release source ↗</a>
              </li>)}</ul> : <p>The catalogue records this edition’s date; separate platform launch dates have not been recorded.</p>}
              <DesignLink to={releaseDetailPath(game, platform)}>Full game overview & media →</DesignLink>
            </details>
            <div className="anticipated-links">
              <a className="anticipated-official" href={entry.officialUrl} target="_blank" rel="noopener noreferrer">Publisher game page <span aria-hidden="true">↗</span></a>
              <div className="anticipated-stores">{stores.map(store => <a key={store.label} href={store.url} target="_blank" rel="noopener noreferrer">{store.label} <span aria-hidden="true">↗</span></a>)}</div>
            </div>
          </div>
        </article>
      })}</div>
    </section>)}</div> : <div>
      <EmptyState title="No releases found" description={month ? 'No recorded launches match this month and these filters.' : 'Try another platform or status to find a recorded release.'} onReset={reset} />
      {nextMonth && <button type="button" onClick={() => update({ month: nextMonth })}>Show releases in {anticipatedGroupLabel(nextMonth)}</button>}
      <DesignLink to="/release-games?sort=release">Browse recent & upcoming releases →</DesignLink>
    </div>}
  </div>
}
