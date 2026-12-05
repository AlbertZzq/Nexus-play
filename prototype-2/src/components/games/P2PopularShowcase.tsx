import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatP2Price, getP2Price } from '../../utils/p2Prices'
import type { P2Game } from '../../data/p2Catalog'
import { LocalImage } from '../common/LocalImage'
import { useMediaVisibility, useReducedMotion } from './mediaPreferences'
import { P2MediaGallery } from './P2MediaGallery'

export function P2PopularShowcase({ games }: { games: readonly P2Game[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [rotation, setRotation] = useState<boolean>()
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const reduced = useReducedMotion()
  const [ref, visible] = useMediaVisibility<HTMLElement>(0.2)
  const game = games[activeIndex]
  const activeRotation = rotation ?? !reduced
  const price = getP2Price(game)

  useEffect(() => {
    if (!activeRotation || !visible || hover || focus || games.length < 2) return
    const timer = window.setTimeout(() => setActiveIndex(index => (index + 1) % games.length), 16000)
    return () => clearTimeout(timer)
  }, [activeIndex, activeRotation, focus, games.length, hover, visible])

  function select(index: number) {
    setRotation(false)
    setActiveIndex((index + games.length) % games.length)
  }

  return <section className="p2-featured" data-artwork={game.id} ref={ref} aria-label="Featured & recommended"
    onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    onFocusCapture={() => setFocus(true)} onBlurCapture={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false)
    }}>
    <div className="p2-featured-heading">
      <h2>Featured &amp; recommended</h2>
      <Link to="/games">Browse all games <span aria-hidden="true">→</span></Link>
    </div>
    <P2MediaGallery game={game} featured key={game.id} onInteraction={() => setRotation(false)}>
      <h1>{game.title}</h1>
      <p>{game.cardBlurb}</p>
      <ul className="p2-featured-tags" aria-label="Game tags">{game.tags.slice(0, 4).map(tag => <li key={tag}>{tag}</li>)}</ul>
      <div className="p2-featured-price">
        <strong>{price ? formatP2Price(price) : 'No verified CAD price'}</strong>
        {price && <small>{price.label} · {price.store} · {price.platform} · {price.edition} · {price.checkedOn}</small>}
        <Link className="p2-feature-cta" to={'/games/' + game.slug + (price ? '?platform=' + price.platform : '')}>View game <span aria-hidden="true">→</span></Link>
      </div>
    </P2MediaGallery>
    <div className="p2-featured-controls">
      <button type="button" aria-label="Previous featured game" onClick={() => select(activeIndex - 1)}>←</button>
      <button type="button" onClick={() => setRotation(!activeRotation)}>{activeRotation ? 'Pause rotation' : 'Resume rotation'}</button>
      <button type="button" aria-label="Next featured game" onClick={() => select(activeIndex + 1)}>→</button>
    </div>
    <div className="p2-featured-games" role="group" aria-label="Featured games">
      {games.map((choice, index) => <button type="button" key={choice.id} aria-pressed={index === activeIndex}
        aria-label={'Show ' + choice.title} onClick={() => select(index)}>
        <LocalImage media={choice.cover} /><span>{choice.title}</span>
      </button>)}
    </div>
  </section>
}
