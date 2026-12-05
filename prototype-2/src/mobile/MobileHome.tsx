import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LocalImage } from '../components/common/LocalImage'
import { formatCad, formatRating, p2ById, primaryRating, type P2Game } from '../data/p2Catalog'
import { getP2Price } from '../utils/p2Prices'
import { PhoneIcon } from './MobileChrome'
import './mobile-home.css'

type HomeProps = { base: string; design: 'a' | 'b'; study: boolean }
const dateFormat = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const dateLabel = (date: string) => dateFormat.format(new Date(date + 'T00:00:00Z'))
const gameById = (id: string) => p2ById.get(id)!
const detail = (base: string, game: P2Game) => base + '/discover/game/' + game.slug

const features = [
  { id: 'elden-ring', label: 'The Lands Between', copy: 'Follow the golden trail beyond Limgrave, or leave it behind and see what waits over the next ridge.' },
  { id: 'cyberpunk-2077', label: 'Night City', copy: 'Slip into the passenger seat with a fixer’s number and a contract somewhere in the neon sprawl.' },
  { id: 'forza-horizon-5', label: 'Horizon Festival', copy: 'Leave the starting grid behind and follow the open road from Mexico’s coast to its volcanic highlands.' },
]

const stories = [
  { id: 'baldurs-gate-3', title: 'Baldur’s Gate 3 gives every class a new path', date: '2025-04-15', source: 'Larian Studios',
    url: 'https://baldursgate3.game/news/the-final-patch-new-subclasses-photo-mode-and-cross-play_138' },
  { id: 'helldivers-2', title: 'The Illuminate take the fight into Helldivers 2’s city streets', date: '2024-12-12', source: 'PlayStation.Blog',
    url: 'https://blog.playstation.com/2024/12/12/new-helldivers-2-update-omens-of-tyranny-live-now-features-the-return-of-the-illuminate-faction/' },
]

function Journal({ base, study }: Pick<HomeProps, 'base' | 'study'>) {
  const [page, setPage] = useState(0)
  const origin = useRef<[number, number] | null>(null)
  const swiped = useRef(false)
  // Keep the fixed study target off the front page in both designs.
  const slides = study ? features.filter(entry => entry.id !== 'elden-ring') : features
  const feature = slides[page]
  const game = gameById(feature.id)
  const date = game.releaseDate.slice(0, 4)
  const next = (n: number) => setPage(current => (current + n + slides.length) % slides.length)
  return <div className="mh-journal">
    <h1 className="mh-hidden">Find your next game</h1>
    <section className="mh-feature" aria-label="Featured games carousel" aria-roledescription="carousel"
      onPointerDown={event => {
        swiped.current = false
        origin.current = event.pointerType === 'mouse' || !event.isPrimary ? null : [event.clientX, event.clientY]
      }}
      onPointerCancel={() => { origin.current = null }}
      onPointerUp={event => {
        const start = origin.current
        origin.current = null
        if (!start) return
        const dx = event.clientX - start[0]
        if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(event.clientY - start[1]) * 1.35) return
        swiped.current = true
        next(dx < 0 ? 1 : -1)
      }}
      onClickCapture={event => { if (swiped.current && event.detail) { event.preventDefault(); event.stopPropagation() } }}>
      <LocalImage className="mh-feature-art" media={{ ...game.screenshots[0], alt: '' }} priority loading="eager" />
      <div className="mh-feature-label"><i /> Editor’s pick</div>
      <div className="mh-feature-text" aria-live="polite">
        <span className="mh-overline">{feature.label} <b> / </b> {date}</span>
        <h2>{game.title}</h2><p>{feature.copy}</p>
        <Link className="mh-read" to={detail(base, game)}>Explore {game.title} <PhoneIcon name="arrow" /></Link>
      </div>
      <div className="mh-feature-bar" role="group" aria-label="Featured carousel controls">
        <span className="mh-index">0{page + 1}<small> / 0{slides.length}</small></span>
        <span className="mh-markers" aria-hidden="true">{slides.map((entry, i) => <i key={entry.id} className={page === i ? 'is-active' : ''} />)}</span>
        <button type="button" aria-label="Previous featured game" onClick={() => next(-1)}>‹</button>
        <button type="button" aria-label="Next featured game" onClick={() => next(1)}>›</button>
      </div>
    </section>
    <div className="mh-section-head"><h2>Publisher stories</h2><span className="mh-overline">Archive</span></div>
    <div className="mh-stories">{stories.map(story => {
      const content = <><LocalImage media={{ ...gameById(story.id).screenshots[0], alt: '' }} />
        <div><span className="mh-story-source">{story.source}</span><h3>{story.title}</h3><time dateTime={story.date}>{dateLabel(story.date)}</time></div></>
      return study ? <article key={story.id} className="mh-story">{content}</article>
        : <a className="mh-story" key={story.id} href={story.url} target="_blank" rel="noreferrer">{content}</a>
    })}</div>
    <div className="mh-section-head"><h2>Release archive</h2><Link to={base + '/discover'}>Discover games <span aria-hidden="true">→</span></Link></div>
    <div className="mh-releases">{[study ? 'street-fighter-6' : 'balatro', 'tekken-8'].map(id => {
      const item = gameById(id)
      return <Link key={id} to={detail(base, item)}><LocalImage media={{ ...item.cover, alt: '' }} />
        <time dateTime={item.releaseDate}>{dateLabel(item.releaseDate)}</time><h3>{item.title}</h3></Link>
    })}</div>
  </div>
}

function Store({ base, study }: Pick<HomeProps, 'base' | 'study'>) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const pick = gameById('stardew-valley')
  return <div className="mh-store">
    <header className="mh-store-intro"><span className="mh-overline">Game catalogue <b> / </b> Canada</span>
      <h1>Find your next game</h1>
      <form role="search" onSubmit={event => {
        event.preventDefault()
        const text = query.trim()
        void navigate(base + '/discover' + (text ? '?' + new URLSearchParams({ q: text }) : ''))
      }}>
        <PhoneIcon name="Discover" /><input type="search" aria-label="Search game titles" placeholder="Search game titles" enterKeyHint="search" value={query} onChange={event => setQuery(event.target.value)} />
        <button type="submit" aria-label="Search"><PhoneIcon name="arrow" /></button>
      </form>
    </header>
    <Link className="mh-store-feature" to={detail(base, pick)}>
      <div className="mh-store-art"><LocalImage media={{ ...pick.screenshots[0], alt: '' }} priority loading="eager" />
        <span className="mh-pick-badge">✦ &nbsp; Store pick</span></div>
      <div className="mh-store-feature-body"><div><span className="mh-overline">On the farm</span><h2>{pick.title}</h2><p>Crops, fishing and a fresh start in Pelican Town.</p></div><span className="mh-round-arrow" aria-hidden="true"><PhoneIcon name="arrow" /></span></div>
    </Link>
    <div className="mh-section-head"><h2>Indie shelf</h2><Link to={base + '/discover'}>Discover games <span aria-hidden="true">→</span></Link></div>
    <p className="mh-shelf-note">Recorded PC prices in Canadian dollars</p>
    <div className="mh-products">{(study ? ['hollow-knight', 'terraria', 'celeste', 'dead-cells'] : ['hollow-knight', 'balatro', 'celeste', 'hades']).map(id => {
      const game = gameById(id)
      const price = getP2Price(game, 'PC')
      const rating = primaryRating(game)
      return <Link className="mh-product" key={id} to={detail(base, game)}>
        <LocalImage media={{ ...game.cover, alt: '' }} />
        <div><h3>{game.title}</h3>{rating && <span className="mh-product-rating"><b aria-hidden="true">★</b> {formatRating(rating)} · {rating.source} · {rating.platform}</span>}
          {price && <span className="mh-product-quote"><strong>{formatCad(price.cents)}</strong> {price.store} · {price.platform}</span>}</div>
        <span className="mh-product-more" aria-hidden="true">›</span>
      </Link>
    })}</div>
  </div>
}

export function MobileHome({ base, design, study }: HomeProps) {
  return design === 'a' ? <Journal base={base} study={study} /> : <Store base={base} study={study} />
}
