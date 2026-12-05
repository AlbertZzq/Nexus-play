import { P1NewsCard } from '../components/content/P1NewsCard'
import { p1Newsroom, selectP1News } from '../data/p1Newsroom'
import { usePageQuery } from '../hooks/usePageQuery'
import '../styles/p1-news.css'

export function P1News() {
  const { params, update } = usePageQuery()
  const published = selectP1News()
  const undatedNews = p1Newsroom.filter(item => item.publishedAt === null)
  const categories = [...new Set([...published, ...undatedNews].map(item => item.category))]
  const value = params.get('category') ?? ''
  const category = categories.some(item => item === value) ? value : ''
  const matches = (item: (typeof p1Newsroom)[number]) => !category || item.category === category
  const dated = published.filter(matches)
  const undated = undatedNews.filter(matches)

  return <div className="editorial-page p1-news-page">
    <header className="p1-news-heading">
      <h1>News</h1>
      <p role="status">Top stories · {dated.length + undated.length} stories</p>
    </header>
    {categories.length > 1 && <div className="editorial-filters" role="group" aria-label="News categories">
      {['', ...categories].map(option => <button type="button" key={option} aria-pressed={category === option}
        onClick={() => update({ category: option || null })}>{option || 'All'}</button>)}
    </div>}
    <section className="editorial-results" aria-label="Published stories">
      <div className="news-list">{dated.map((item, index) => <P1NewsCard key={item.id} item={item} lead={index === 0} />)}</div>
    </section>
    {undated.length > 0 && <section className="editorial-results" aria-labelledby="p1-undated-news">
      <h2 id="p1-undated-news">Publication date unavailable</h2>
      <div className="news-list">{undated.map(item => <P1NewsCard key={item.id} item={item} />)}</div>
    </section>}
  </div>
}
