import { useState } from 'react'
import { introductionFor } from '../data/p1Introductions'
import { LocalImage } from '../components/common/LocalImage'
import { DesignLink } from '../components/navigation/DesignLink'
import { selectP1News } from '../data/p1Newsroom'
import { P1NewsCard } from '../components/content/P1NewsCard'
import { p1GuideLibrary } from '../data/p1GuideLibrary'
import { FeaturedCarousel } from './FeaturedCarousel'
import { P1TrailerSpotlight } from './P1TrailerSpotlight'
import '../styles/release-home.css'
import '../styles/p1-news.css'
import { p1Catalog } from '../data/p1Catalog'
import type { Game, Platform, ReleaseEvent } from '../data/types'
import { releaseDetailPath, releaseMonths, releaseWindow, selectReleaseEntries } from '../utils/p1Releases'
import { usePageQuery } from '../hooks/usePageQuery'
import type { ReleaseEntry, ReleaseFilters } from '../utils/p1Releases'
import { formatDate } from '../utils/format'
import { P1Review } from './P1Review'
function Events({ events }: { events: ReleaseEvent[] }) {
  const groups = events.reduce<{ date: string | null; labels: string[] }[]>((result, event) => {
    const group = result.find(item => item.date === event.date)
    if (group) {
      if (!group.labels.includes(event.platformLabel)) group.labels.push(event.platformLabel)
    } else result.push({ date: event.date, labels: [event.platformLabel] })
    return result
  }, [])
  return <div className="release-event-list">{groups.map(group =>
    <div className="release-event" key={group.date ?? 'tba'}>
      <strong>{group.date ? <time dateTime={group.date}>{formatDate(group.date)}</time> : 'Release date TBA'}</strong>
      <span>{group.labels.join(' · ')}</span>
    </div>
  )}</div>
}
function landscape(game: Game) { return game.screenshots[0] ?? game.cover }
function ReleaseRow({ items, recent, platform = '' }: { items: ReleaseEntry[]; recent: boolean; platform?: Platform | '' }) {
  return <div className={recent ? 'release-card-row' : 'release-upcoming-list'}>
    {items.map(({ game, events }) => <article className="release-card" key={game.id} aria-labelledby={'upcoming-' + game.id}>
      <DesignLink className="release-card-art" to={releaseDetailPath(game, platform)} aria-label={`Explore ${game.title}`}><LocalImage media={landscape(game)} /></DesignLink>
      <div className="release-card-copy"><p className="eyebrow">{game.genres.join(' / ')}</p><h3 id={'upcoming-' + game.id}><DesignLink to={releaseDetailPath(game, platform)}>{game.title}</DesignLink></h3><Events events={events} />{recent ? <P1Review game={game} compact /> : <p className="release-row-description">{game.description}</p>}</div>
      {!recent && <DesignLink className="release-row-link" to={releaseDetailPath(game, platform)} aria-label={`View ${game.title} details`}>View game →</DesignLink>}
    </article>)}
  </div>
}
function EditorialGateways() {
  const entries = [
    ...p1GuideLibrary.filter(item => p1Catalog.some(game => game.id === item.gameId)).slice(0, 3).map(guide => ({ label: 'Guide', title: guide.title, summary: guide.summary, image: landscape(p1Catalog.find(game => game.id === guide.gameId)!), to: `/guides/${guide.id}` })),
  ]
  return <section className="release-editorial"><div className="release-section-heading"><h2>Beyond the game</h2><span className="eyebrow">Guides</span></div><nav className="release-gateways" aria-label="Explore more gaming">{entries.map(entry => <DesignLink key={entry.to} to={entry.to}><LocalImage media={entry.image} /><div><span className="eyebrow">{entry.label} · Editorial</span><h3>{entry.title} →</h3><p>{entry.summary}</p></div></DesignLink>)}</nav></section>
}
export function ReleaseHome() {
  const [now] = useState(() => new Date())
  const window = releaseWindow(now)
  const latestNews = selectP1News(now).slice(0, 3)
  const { params, update } = usePageQuery()
  const allUpcoming = selectReleaseEntries(p1Catalog, 'upcoming', now)
  const platforms = (['PC', 'PlayStation', 'Xbox', 'Nintendo'] as const).filter(platform => allUpcoming.some(entry => entry.events.some(event => event.platforms.includes(platform))))
  const platformValue = params.get('upcomingPlatform') ?? ''
  const platform = platforms.find(item => item === platformValue) ?? ''
  const platformUpcoming = selectReleaseEntries(p1Catalog, 'upcoming', now, { platform, month: '' })
  const months = releaseMonths(platformUpcoming)
  const monthValue = params.get('upcomingMonth') ?? ''
  const filters: ReleaseFilters = { platform, month: months.includes(monthValue) ? monthValue : '' }
  const reset = () => update({ upcomingPlatform: null, upcomingMonth: null })
  const banner = p1Catalog.find(item => item.id === 'grand-theft-auto-vi')!
  const upcoming = selectReleaseEntries(p1Catalog, 'upcoming', now, filters)
  return <div className="release-home">
    <section className="release-banner" aria-label="Release spotlight">
      <DesignLink className="release-banner-link" to={`/release-games/${banner.slug}`} aria-label="View Grand Theft Auto VI details">
        <LocalImage media={{ ...banner.screenshots[0], alt: 'Grand Theft Auto VI — Jason and Lucia together in official Rockstar artwork' }} loading="eager" />
        <div className="release-banner-content"><div className="release-banner-copy">
        <p className="eyebrow">Release spotlight</p>
        <h1>Grand Theft Auto VI</h1>
        <p className="release-banner-introduction"><span className="release-synopsis-full">{introductionFor(banner.id).spotlight}</span><span className="release-synopsis-compact">{introductionFor(banner.id).spotlightCompact}</span></p>
        <Events events={banner.releaseInfo?.events ?? []} />
        <span className="button-link">Explore GTA VI</span>
        </div></div>
      </DesignLink>
    </section>
    {latestNews.length > 0 && <section className="release-latest-news" aria-label="Featured news">
      <div className="release-section-heading"><h2>Featured news</h2><DesignLink to="/news">All news →</DesignLink></div>
      <div className="p1-latest-grid">{latestNews.map((item, index) => <P1NewsCard key={item.id} item={item} compact lead={index === 0} />)}</div>
    </section>}
    <FeaturedCarousel now={now} />
    <section aria-label="Upcoming releases">
      <div className="release-section-heading">
        <div><p className="eyebrow">On the horizon</p><h2>Upcoming releases</h2><p className="release-section-note">{formatDate(window.upcomingStart)} – {formatDate(window.end)}</p></div>
        <DesignLink to="/release-games?sort=release">Browse release catalogue →</DesignLink>
      </div>
      <div className="release-filters" role="group" aria-label="Upcoming release filters">
        <div><label htmlFor="upcoming-platform">Platform</label><select id="upcoming-platform" value={filters.platform} onChange={event => {
          const nextPlatform = platforms.find(item => item === event.target.value) ?? ''
          const nextMonths = releaseMonths(selectReleaseEntries(p1Catalog, 'upcoming', now, { platform: nextPlatform, month: '' }))
          update({ upcomingPlatform: nextPlatform || null, upcomingMonth: nextMonths.includes(filters.month) ? filters.month : null })
        }}><option value="">All platforms</option>{platforms.map(platform => <option key={platform}>{platform}</option>)}</select></div>
        <div><label htmlFor="upcoming-month">Month</label><select id="upcoming-month" value={filters.month} onChange={event => update({ upcomingMonth: event.target.value || null })}><option value="">All months</option>{months.map(month => <option key={month} value={month}>{new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month + '-01T00:00:00Z'))}</option>)}</select></div>
        <button type="button" onClick={reset}>Reset filters</button>
      </div>
      <p className="release-section-note" role="status">{upcoming.length} {upcoming.length === 1 ? 'game' : 'games'}</p>
      {upcoming.length ? <ReleaseRow items={upcoming} recent={false} platform={platform} /> : <div className="release-empty">
        <p>No matching releases.</p><p>Try another platform or month, or reset the release filters.</p>
      </div>}
    </section>
    <P1TrailerSpotlight />
    <EditorialGateways />
  </div>
}
