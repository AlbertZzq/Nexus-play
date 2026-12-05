import { LocalImage } from '../common/LocalImage'
import { DesignLink } from '../navigation/DesignLink'
import { p1Catalog } from '../../data/p1Catalog'
import { selectedGameDate, releaseStatus } from '../../data/p1GameFacts'
import type { P1NewsStory } from '../../data/p1Newsroom'
import { formatDate } from '../../utils/format'

export function P1NewsCard({ item, compact = false, lead = false }: { item: P1NewsStory; compact?: boolean; lead?: boolean }) {
  const games = item.gameIds.flatMap(id => p1Catalog.filter(game => game.id === id))
  return <article id={item.id} className={'editorial-card news-card p1-news-card' + (lead ? ' p1-news-lead' : '')} aria-labelledby={`${item.id}-title`}>
    <a className="p1-news-image-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer"
      aria-label={`Read original article: ${item.title} (external)`}>
      <LocalImage media={{ ...item.image, alt: '' }} className="editorial-card-image" />
    </a>
    <div className="editorial-card-content">
      <div className="editorial-meta">
        <span>{item.source}</span>
        {item.publishedAt ? <span>Published <time dateTime={item.publishedAt}>{formatDate(item.publishedAt.slice(0, 10))}</time></span>
          : <span>Publication date unavailable</span>}
      </div>
      <h3 id={`${item.id}-title`}><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.title} <span aria-label="external article">↗</span></a></h3>
      {compact && lead && <p className="editorial-summary">{item.summary}</p>}
      {!compact && <>
        <p className="editorial-summary">{item.summary}</p>
        {item.updatedAt && <p>Updated {formatDate(item.updatedAt.slice(0, 10))}</p>}
        {games.map(game => <p key={game.id} className="p1-news-release">
          {releaseStatus(game)} · {selectedGameDate(game) ? `Catalog release: ${formatDate(selectedGameDate(game)!)}` : 'Release date TBA'}
          {' · '}<DesignLink to={`/release-games/${game.slug}`}>{game.title} details</DesignLink>
        </p>)}
        <a className="news-read-more" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">Read original · {item.source} ↗</a>
      </>}
    </div>
  </article>
}
