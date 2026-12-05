import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatRating, p2Games } from '../../data/p2Catalog'
import { desktopRatingsForGame } from '../../data/p2DesktopContent'
import { useShowroomVisit } from '../../hooks/useShowroomVisit'
const ShowroomViewport = lazy(() => import('./ShowroomViewport').then(module => ({ default: module.ShowroomViewport })))

function PreviewPoster() {
  return <img className="p2-home-preview-poster" src="/assets/p2-showroom-preview.png" width="736" height="456"
    alt="NexusPlay Showroom with game covers arranged around the selected game in 3D" loading="lazy" />
}

export function HomeShowroomPreview() {
  const { initialGame, initialView, readViewRef, remember, openDetails } = useShowroomVisit('home', true)
  const [games] = useState(() => {
    const index = Math.max(0, p2Games.findIndex(item => item.id === initialGame))
    const start = Math.floor(index / 6) * 6
    return p2Games.slice(start, start + 6)
  })
  const [selectedId, setSelectedId] = useState(initialGame ?? games[0].id)
  const game = games.find(item => item.id === selectedId) ?? games[0]
  const rating = desktopRatingsForGame(game)[0]
  const panel = useRef<HTMLDivElement>(null)
  const [nearby, setNearby] = useState(false)

  useEffect(() => {
    if (!window.IntersectionObserver || !panel.current) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNearby(true)
        observer.disconnect()
      }
    }, { rootMargin: '240px 0px' })
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [])

  return <section className="p2-home-showroom p2-home-showroom-live" aria-labelledby="p2-home-showroom-heading">
    <div className="p2-home-preview" ref={panel}>
      {nearby ? <Suspense fallback={<PreviewPoster />}><ShowroomViewport desktop preview games={games} selectedId={game.id} onSelect={setSelectedId}
        cameraRef={null} onViewChange={() => {}} initialView={initialView} onOpenDetails={openDetails} readViewRef={readViewRef} /></Suspense>
        : <PreviewPoster />}
      <div className="p2-home-preview-caption">
        <div aria-live="polite" aria-atomic="true">
          <h3><button type="button" aria-label={'View details for ' + game.title} onClick={() => openDetails(game.id)}>{game.title}</button></h3>
          <p>{rating ? formatRating(rating) + ' · ' + rating.source + ' · ' + rating.platform : 'Rating unavailable'}</p>
          <p>{game.platforms.join(' · ')}</p>
        </div>
        <label>Preview game
          <select value={game.id} onChange={event => setSelectedId(event.target.value)}>
            {games.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
      </div>
    </div>
    <div>
      <h2 id="p2-home-showroom-heading">3D Game Showroom</h2>
      <p>Choose a game from the shelf, then enter the showroom to explore the full catalogue.</p>
      <Link className="button-link p2-home-showroom-button" to={'/showroom?' + new URLSearchParams({ game: game.id })}
        onClick={event => {
          if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) remember(game.id)
        }}>Enter Showroom <span aria-hidden="true">→</span></Link>
    </div>
  </section>
}