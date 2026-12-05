import { useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from 'react'
import type { CameraCommand, CameraView } from './cameraCommand'
import type { P2Game } from '../../data/p2Catalog'
import type { createShowroom } from './createShowroom'
import '../../styles/p2-showroom.css'

export type ApplyCamera = (command: CameraCommand) => boolean

interface ShowroomViewportProps {
  games: readonly P2Game[]
  selectedId: string
  onSelect: (id: string) => void
  cameraRef: Ref<ApplyCamera>
  onViewChange: (view: CameraView | null) => void
  desktop?: boolean
  preview?: boolean
  initialView?: CameraView | null
  onOpenDetails?: (id: string) => void
  readViewRef?: RefObject<(() => CameraView | null) | null>
}

export function ShowroomViewport({ games, selectedId, onSelect, cameraRef, onViewChange, desktop = false,
  preview = false, initialView, onOpenDetails, readViewRef }: ShowroomViewportProps) {
  const host = useRef<HTMLDivElement>(null)
  const showroom = useRef<ReturnType<typeof createShowroom>>(null)
  const selection = useRef({ games, selectedId })
  const callbacks = useRef({ onSelect, onViewChange, onOpenDetails, initialView })
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [hover, setHover] = useState<string | null>(null)

  useEffect(() => {
    callbacks.current = { onSelect, onViewChange, onOpenDetails, initialView }
  }, [onSelect, onViewChange, onOpenDetails, initialView])

  useEffect(() => {
    const current = showroom.current
    if (selection.current.games !== games) current?.setGames(games)
    selection.current = { games, selectedId }
    current?.select(selectedId)
  }, [games, selectedId])

  useEffect(() => {
    let active = true
    const frame = requestAnimationFrame(() => {
      if (!window.WebGL2RenderingContext || !window.ResizeObserver) {
        setStatus('unavailable')
        return
      }
      setStatus('loading')
      setHover(null)
      void import('./createShowroom').then(({ createShowroom }) => {
        if (!active || !host.current) return
        showroom.current = createShowroom(host.current, id => callbacks.current.onSelect(id),
          available => setStatus(available ? 'ready' : 'unavailable'), view => callbacks.current.onViewChange(view), {
            desktop, preview, initialView: callbacks.current.initialView,
            onOpenDetails: id => callbacks.current.onOpenDetails?.(id), onHover: setHover,
          })
        showroom.current?.setGames(selection.current.games)
        showroom.current?.select(selection.current.selectedId)
        setStatus(showroom.current ? 'ready' : 'unavailable')
      }).catch(() => {
        if (active) setStatus('unavailable')
      })
    })
    return () => {
      active = false
      cancelAnimationFrame(frame)
      showroom.current?.dispose()
      showroom.current = null
    }
  }, [desktop, preview])

  useImperativeHandle(readViewRef, () => () => showroom.current?.getView() ?? null, [])
  useImperativeHandle(cameraRef, () => command => {
    const current = showroom.current
    if (status !== 'ready' || !current) return false
    if (command.type === 'rotate') current.rotate(command.x, command.y)
    if (command.type === 'zoom') current.zoom(command.direction === 1 ? 0.83 : 1.2)
    if (command.type === 'reset') current.reset()
    return true
  }, [status])

  return <section className={'p2-showroom-stage' + (preview ? ' p2-showroom-preview-stage' : '')} aria-label="Interactive 3D gallery">
    <div className="p2-showroom-viewport">
      {desktop && status !== 'ready' && <img className="p2-showroom-poster" src="/assets/p2-showroom-preview.png" alt="" />}
      <div className="p2-showroom-canvas" ref={host} data-ready={status === 'ready'} hidden={status === 'unavailable'} />
      <span className="p2-showroom-stage-label"><span aria-hidden="true" /> {status === 'unavailable' ? 'Cover gallery' : '3D gallery'}</span>
      {desktop && hover && status === 'ready' && <span className="p2-showroom-hover">{hover}</span>}
      {status !== 'ready' && <p className={'p2-showroom-stage-message' + (desktop ? ' p2-showroom-poster-message' : '')} role="status">
        {status === 'loading' ? 'Preparing the gallery…' : preview ? '3D is unavailable. Choose a game below.' : '3D is unavailable on this device. Select a cover below to keep browsing.'}
      </p>}
    </div>
    <div className="p2-showroom-stage-toolbar">
      <p>{desktop ? 'Drag to rotate · Click a game to preview · Click the center game for details'
        : status === 'unavailable' ? 'Browse using the game covers below.' : 'Drag to rotate · Scroll or pinch to zoom · Select a case'}</p>
      {!preview && <div className="p2-showroom-view-controls" role="group" aria-label="Camera controls">
        <button type="button" aria-label="Zoom out" disabled={status !== 'ready'} onClick={() => showroom.current?.zoom(1.2)}>−</button>
        <button type="button" aria-label="Zoom in" disabled={status !== 'ready'} onClick={() => showroom.current?.zoom(0.83)}>+</button>
        <button type="button" disabled={status !== 'ready'} onClick={() => showroom.current?.reset()}>Reset view</button>
      </div>}
    </div>
  </section>
}