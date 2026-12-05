import { DesktopLinkLabels } from '../navigation/desktopLinkLabels'
import { useContext, useCallback, useId, useState, type ReactNode } from 'react'
import type { P2Game } from '../../data/p2Catalog'
import { p2Trailers } from '../../data/p2Trailers'
import { LocalImage } from '../common/LocalImage'
import { useMediaVisibility } from './mediaPreferences'
import { P2Trailer } from './P2Trailer'
import '../../styles/p2-media.css'

export function P2MediaGallery({ game, featured = false, deferArtwork = false, children, onInteraction }: {
  game: P2Game; featured?: boolean; deferArtwork?: boolean; children?: ReactNode; onInteraction?(): void
}) {
  const { trailerLabel } = useContext(DesktopLinkLabels)
  const trailer = p2Trailers[game.id]
  const stageId = useId()
  const [selection, setSelection] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const [stage, visible] = useMediaVisibility<HTMLDivElement>()
  const choices = [...game.screenshots, game.cover]
  const selectionValue = selection ?? choices[0].src
  const showingTrailer = selectionValue === 'trailer' && trailer && !failed
  const image = selectionValue === 'trailer' ? (featured && !failed ? choices[0] : game.cover) : choices.find(item => item.src === selectionValue) ?? game.cover
  const fail = useCallback(() => setFailed(true), [])

  function choose(value: string) {
    onInteraction?.()
    if (value === 'trailer') setFailed(false)
    setSelection(value)
  }

  return <section className={featured ? 'p2-media p2-media-featured' : 'p2-media'} aria-label={featured ? 'Featured game media' : 'Trailer & Screenshots'}>
    {!featured && <div className="p2-detail-media-heading">
      <h2>Trailer &amp; Screenshots</h2>
      {document.fullscreenEnabled && <button type="button" onClick={() => {
        const element = stage.current
        setFullscreenError(false)
        if (element?.requestFullscreen) void element.requestFullscreen().catch(() => setFullscreenError(true))
        else setFullscreenError(true)
      }}>Fullscreen</button>}
      {fullscreenError && <p role="status">Fullscreen is unavailable. You can still view the media here.</p>}
    </div>}
    <div className="p2-media-stage" id={stageId} ref={stage}>
      <LocalImage media={image} loading={deferArtwork ? "lazy" : "eager"} priority={featured} fallbackAlt={'Artwork unavailable for ' + game.title} />
      {showingTrailer && <P2Trailer id={trailer.id} title={game.title} visible={visible} onFailure={fail} />}
    </div>
    <div className="p2-media-side">
      {children}
      <div className="p2-media-thumbnails" role="group" aria-label="Game media">
        {trailer && <button type="button" aria-controls={stageId} aria-pressed={Boolean(showingTrailer)} onClick={() => choose(showingTrailer ? (featured ? choices[0].src : game.cover.src) : 'trailer')}>
          {featured ? <><span aria-hidden="true">{showingTrailer ? '■' : '▶'}</span> {showingTrailer ? 'Stop trailer' : 'Play trailer'}</> : showingTrailer ? '■ Stop Trailer' : '▶ Trailer'}
        </button>}
        {choices.map((item, index) => <button type="button" key={item.src}
          aria-label={item === game.cover ? 'Show cover art' : 'Show screenshot ' + (index + 1)}
          aria-controls={stageId} aria-pressed={!showingTrailer && image.src === item.src} onClick={() => choose(item.src)}>
          <LocalImage media={item} />
        </button>)}
      </div>
      {failed && selectionValue === 'trailer' && <p role="status" className="p2-media-notice">Trailer unavailable. Showing cover art.</p>}
      {trailer && <a className="p2-media-source" href={'https://www.youtube.com/watch?v=' + trailer.id} target="_blank" rel="noopener noreferrer" title={trailerLabel ? trailer.publisher : undefined}>{trailerLabel ?? `Official video · ${trailer.publisher}`} ↗</a>}
    </div>
  </section>
}
