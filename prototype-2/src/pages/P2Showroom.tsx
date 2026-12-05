import { useDesktopShowroom } from '../hooks/useDesktopShowroom'
import { useShowroomVisit } from '../hooks/useShowroomVisit'
import { useP2Desktop } from '../app/p2Desktop'
import { CompareToggle } from '../components/compare/CompareToggle'
import { DesktopLinkLabels } from '../components/navigation/desktopLinkLabels'
import { useContext, useCallback, useEffect, useRef, useState } from 'react'
import type { CameraCommand, CameraView } from '../components/showroom/cameraCommand'
import { Link, useSearchParams } from 'react-router-dom'
import { rememberReturnClick } from '../utils/p2ReturnContext'
import { useP2ReturnScroll } from '../hooks/useP2ReturnScroll'
import { LocalImage } from '../components/common/LocalImage'
import { PageHeader } from '../components/common/PageHeader'
import { ShowroomPairing } from '../components/showroom/ShowroomPairing'
import { ShowroomViewport, type ApplyCamera } from '../components/showroom/ShowroomViewport'
import { formatRating, p2Games } from '../data/p2Catalog'
import { desktopRatingsForGame } from '../data/p2DesktopContent'
import { mostReviewedRating } from '../utils/p2Rankings'
import '../styles/p2-showroom.css'

const shelfSize = 6
const shelves = Array.from({ length: Math.ceil(p2Games.length / shelfSize) }, (_, i) =>
  p2Games.slice(i * shelfSize, (i + 1) * shelfSize),
)

export default function P2Showroom() {
  const desktop = useP2Desktop()
  const [pairingOpen, setPairingOpen] = useState(false)
  const { internalArrow } = useContext(DesktopLinkLabels)
  const camera = useRef<ApplyCamera>(null)
  const sendView = useRef<((view: CameraView | null) => void)>(null)
  const reportView = useCallback((view: CameraView | null) => sendView.current?.(view), [])
  const controlCamera = useCallback((command: CameraCommand) => camera.current?.(command) ?? false, [])
  const [params] = useSearchParams()
  const interactive = useDesktopShowroom()
  const { initialGame, initialView, readViewRef, openDetails } = useShowroomVisit('showroom', interactive)
  useP2ReturnScroll(desktop && !interactive)
  useEffect(() => {
    if (interactive && pairingOpen) sendView.current?.(readViewRef.current?.() ?? null)
  }, [interactive, pairingOpen, readViewRef])
  const [selectedIndex, setSelectedIndex] = useState(() => desktop
    ? Math.max(0, p2Games.findIndex(item => item.id === (initialGame ?? params.get('game'))))
    : 0)
  const shelf = Math.floor(selectedIndex / shelfSize)
  const games = shelves[shelf]
  const game = p2Games[selectedIndex]
  const returnTo = '/showroom?' + new URLSearchParams({ game: game.id })
  const detailHref = '/games/' + game.slug + (desktop ? '?' + new URLSearchParams({ returnTo }) : '')
  const rating = desktop ? desktopRatingsForGame(game)[0] : mostReviewedRating(game)

  const selectGame = useCallback((id: string) => {
    const index = p2Games.findIndex(item => item.id === id)
    if (index >= 0) setSelectedIndex(index)
  }, [])

  const stepGame = useCallback((step: number) => {
    setSelectedIndex(index => (index + step + p2Games.length) % p2Games.length)
  }, [])

  function changeShelf(next: number) {
    setSelectedIndex(next * shelfSize)

  }

  return <div className="p2-showroom">
    <header className="p2-showroom-header">
      <p className="eyebrow">NexusPlay / Game library</p>
      <PageHeader title="3D Game Showroom" description="Explore the library in 3D. Pick a case to see how players rated the game and where you can play it." />
    </header>

    {!desktop && <ShowroomPairing onStep={stepGame} onCamera={controlCamera} gameId={game.id} viewRef={sendView} />}

    <div className="p2-showroom-layout">
      <ShowroomViewport games={games} selectedId={game.id} onSelect={selectGame} cameraRef={camera} onViewChange={reportView}
        desktop={interactive} initialView={initialView} readViewRef={readViewRef} onOpenDetails={openDetails} />

      <section className="p2-showroom-detail" aria-label="Selected game">
        <div className="p2-showroom-game-nav" role="group" aria-label="Game navigation">
          <button type="button" aria-label="Previous game" onClick={() => stepGame(-1)}>←</button>
          <span aria-live="polite">{String(selectedIndex + 1).padStart(2, '0')} / {p2Games.length}</span>
          <button type="button" aria-label="Next game" onClick={() => stepGame(1)}>→</button>
        </div>
        <div key={game.id} className="p2-showroom-game">
          <LocalImage className="p2-showroom-detail-cover" media={game.cover} loading="eager" />
          <div className="p2-showroom-detail-copy">
            <p className="eyebrow">On display / {game.primaryGenre}</p>
            <h2>{game.title}</h2>
            <p className="p2-showroom-blurb">{game.cardBlurb}</p>
            {rating ? <div className="p2-showroom-rating">
              <strong>{formatRating(rating)}</strong>
              <span>{rating.source} · {rating.platform}<br />{rating.countLabel} player ratings</span>
            </div> : <p className="p2-showroom-blurb">No verified player rating available.</p>}
            <ul className="p2-showroom-platforms" aria-label="Platforms">{game.platforms.map(platform => <li key={platform}>{platform}</li>)}</ul>
            {desktop && <div className="p2-showroom-compare"><CompareToggle id={game.id} title={game.title} /><Link to="/compare">View comparison →</Link></div>}
            <Link className="button-link p2-showroom-link" to={detailHref}
              onClick={desktop ? event => {
                if (interactive && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
                  event.preventDefault()
                  openDetails(game.id)
                } else rememberReturnClick(event, game.id, returnTo)
              } : undefined}>View game details <span aria-hidden="true">{internalArrow}</span></Link>
          </div>
        </div>
      </section>
    </div>

    <section className="p2-showroom-shelves" aria-labelledby="p2-showroom-shelves-heading">
      <div className="p2-showroom-shelf-heading">
        <div>
          <h2 id="p2-showroom-shelves-heading">Browse the shelves</h2>
          <p role="status">Shelf {shelf + 1} of {shelves.length} · {p2Games.length} games</p>
        </div>
        <div className="p2-showroom-shelf-actions">
          <select aria-label="Select any game" value={game.id} onChange={event => selectGame(event.target.value)}>
            {p2Games.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          <button type="button" aria-label="Previous shelf" disabled={shelf === 0} onClick={() => changeShelf(shelf - 1)}>←</button>
          <button type="button" aria-label="Next shelf" disabled={shelf === shelves.length - 1} onClick={() => changeShelf(shelf + 1)}>→</button>
        </div>
      </div>
      <div className="p2-showroom-covers" role="group" aria-label="Games on display">
        {games.map(item => <button type="button" key={item.id} aria-label={item.title} aria-pressed={item.id === game.id} onClick={() => selectGame(item.id)}>
          <LocalImage media={item.cover} />
          <span>{item.title}</span>
        </button>)}
      </div>
    </section>
    {desktop && <details className="p2-optional-controller" onToggle={event => { if (event.currentTarget.open) setPairingOpen(true) }}>
      <summary>Pair a phone controller</summary>
      {pairingOpen && <ShowroomPairing onStep={stepGame} onCamera={controlCamera} gameId={game.id} viewRef={sendView} />}
    </details>}
  </div>
}
