import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DemoGuide } from '../components/navigation/DemoGuide'
import { emitStudyAction } from '../utils/p2Study'
import { p2ById } from '../data/p2Catalog'
import type { CameraCommand, CameraView } from '../components/showroom/cameraCommand'
import { pairingConfigMessage, pairingOrigin, pairingSocket } from '../components/showroom/pairingSocket'
import '../components/showroom/pairing.css'
import { HandsetController, type ControllerStatus } from './HandsetController'

const narrowQuery = '(max-width: 767px)'
const narrowScreen = () => window.matchMedia?.(narrowQuery).matches ?? false
function watchWidth(update: () => void) {
  const query = window.matchMedia?.(narrowQuery)
  query?.addEventListener('change', update)
  return () => query?.removeEventListener('change', update)
}
function watchNetwork(update: () => void) {
  window.addEventListener('online', update)
  window.addEventListener('offline', update)
  return () => {
    window.removeEventListener('online', update)
    window.removeEventListener('offline', update)
  }
}
const isOffline = () => !navigator.onLine

type Pairing = { code: string; token?: string }
type SavedPairing = { code: string; token: string }
type JoinResult = { token?: string; online?: boolean; gameId?: string; view?: CameraView | null; error?: string }
function readMobilePairing(mobilePairingKey: string): SavedPairing | null {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(mobilePairingKey) ?? 'null')
    if (!saved || typeof saved !== 'object' || !('code' in saved) || !('token' in saved)) return null
    if (typeof saved.code !== 'string' || !/^[A-F0-9]{6}$/.test(saved.code) ||
        typeof saved.token !== 'string' || !/^[a-f0-9-]{36}$/i.test(saved.token)) return null
    return { code: saved.code, token: saved.token }
  } catch { return null }
}

function saveMobilePairing(mobilePairingKey: string, value: SavedPairing | null) {
  try {
    if (value) sessionStorage.setItem(mobilePairingKey, JSON.stringify(value))
    else sessionStorage.removeItem(mobilePairingKey)
  } catch { /* Pairing still works until the tab is refreshed. */ }
}

function releasePairing(socket: ReturnType<typeof pairingSocket> | null, done?: (confirmed: boolean) => void) {
  if (!socket?.connected) {
    socket?.disconnect()
    done?.(false)
    return
  }
  socket.timeout(1800).emit('phone:leave', (error: Error | null) => {
    socket.disconnect()
    done?.(!error)
  })
}

const rotateKeys: Record<string, [number, number]> = {
  ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08],
}

export default function P2Controller({ embedded = false, study = false }: { embedded?: boolean; study?: boolean }) {
  const [params] = useSearchParams()
  const origin = pairingOrigin()
  const narrow = useSyncExternalStore(watchWidth, narrowScreen)
  const offline = useSyncExternalStore(watchNetwork, isOffline)
  const mobilePairingKey = study ? 'nexusplay-mobile-pairing:study-controller' : 'nexusplay-mobile-pairing'
  const Container = embedded ? 'section' : 'main'
  const drag = useRef<{ pointer: number; x: number; y: number; dx: number; dy: number; last: number } | null>(null)
  const [gameId, setGameId] = useState('')
  const [view, setView] = useState<CameraView | null>(null)
  const connection = useRef<ReturnType<typeof pairingSocket> | null>(null)
  const pairing = useRef<Pairing | null>(null)
  const [resume, setResume] = useState(() => embedded ? readMobilePairing(mobilePairingKey) : null)
  const [code, setCode] = useState(() => {
    const prefilled = params.get('code')?.toUpperCase() ?? ''
    return /^[A-F0-9]{6}$/.test(prefilled) ? prefilled : resume?.code ?? ''
  })
  const [status, setStatus] = useState<ControllerStatus>('idle')
  const [message, setMessage] = useState('Enter the code shown on the desktop Showroom.')

  useEffect(() => () => {
    const socket = connection.current
    pairing.current = null
    connection.current = null
    if (embedded && socket) saveMobilePairing(mobilePairingKey, null)
    releasePairing(socket)
  }, [embedded, mobilePairingKey])

  function connect(event: FormEvent) {
    event.preventDefault()
    if (origin === null || !/^[A-F0-9]{6}$/.test(code) || pairing.current) return
    const request: Pairing = resume?.code === code ? { ...resume } : { code }
    pairing.current = request
    setGameId('')
    setView(null)
    setStatus('pairing')
    setMessage('Connecting…')
    const socket = pairingSocket(origin)
    connection.current = socket

    function clear(text: string, nextStatus: ControllerStatus) {
      if (pairing.current !== request) return
      pairing.current = null
      connection.current = null
      socket.disconnect()
      if (embedded) saveMobilePairing(mobilePairingKey, null)
      setResume(null)
      setStatus(nextStatus)
      setMessage(text)
    }
    socket.on('connect', () => {
      if (pairing.current !== request) return
      socket.timeout(3500).emit('phone:join', request, (error: Error | null, result?: JoinResult) => {
        if (pairing.current !== request) return
        if (error && !socket.connected) return
        if (error || !result?.token) {
          if (study && !request.token && /Check the pairing code|pairing code expired/.test(result?.error ?? '')) {
            emitStudyAction({ type: 'error', reason: 'pairing_rejected' })
          }
          clear(result?.error || 'Pairing did not respond. Try again.', result?.error ? 'rejected' : 'unavailable')
          return
        }
        request.token = result.token
        if (embedded) saveMobilePairing(mobilePairingKey, { code: request.code, token: result.token })
        setGameId(result.gameId ?? '')
        setView(result.view ?? null)
        setStatus(result.online ? 'paired' : 'reconnecting')
        setMessage(result.online ? 'Connected to the desktop Showroom.' : 'Waiting for the desktop to reconnect…')
      })
    })
    socket.on('disconnect', () => {
      if (pairing.current !== request) return
      setStatus('reconnecting')
      setMessage('Connection lost. Reconnecting…')
    })
    socket.on('connect_error', () => {
      if (pairing.current !== request) return
      if (!request.token) {
        clear('Pairing service unavailable. Check your network and make sure the desktop service is running.', 'unavailable')
        return
      }
      setStatus('reconnecting')
      setMessage('Pairing service unavailable. Check Wi-Fi and confirm the desktop service is running. Retrying…')
    })
    socket.on('pair:host', online => {
      if (pairing.current !== request) return
      setStatus(online ? 'paired' : 'reconnecting')
      setMessage(online ? 'Connected to the desktop Showroom.' : 'Waiting for the desktop to reconnect…')
    })
    socket.on('pair:game', id => {
      if (pairing.current === request && typeof id === 'string') setGameId(id)
    })
    socket.on('pair:view', (next: CameraView | null) => {
      if (pairing.current === request) setView(next)
    })
    socket.on('pair:ended', () => clear('The desktop ended this pairing. Enter its new code to connect.', 'disconnected'))
    socket.connect()
  }

  function leave() {
    const socket = connection.current
    const hadPairing = Boolean(pairing.current?.token)
    pairing.current = null
    connection.current = null
    if (embedded) saveMobilePairing(mobilePairingKey, null)
    setResume(null)
    setStatus('unpairing')
    setMessage('Disconnecting…')
    releasePairing(socket, confirmed => {
      setStatus(hadPairing ? 'disconnected' : 'idle')
      setMessage(hadPairing && !confirmed
        ? 'Disconnected here. Use Disconnect phone on the desktop if it is still waiting to reconnect.'
        : hadPairing ? 'Unpaired. Enter a Showroom code to connect again.' : 'Enter the code shown on the desktop Showroom.')
    })
  }

  function send(event: 'phone:step' | 'phone:camera', value: number | CameraCommand) {
    const socket = connection.current
    if (status !== 'paired' || !socket?.connected) return
    socket.timeout(2500).emit(event, value, (error: Error | null, accepted?: boolean) => {
      if (connection.current === socket && socket.connected && (error || !accepted)) {
        setMessage(event === 'phone:camera' ? '3D view did not respond. Check the desktop gallery and connection.'
          : 'The desktop did not receive the command. Check the connection and try again.')
      } else if (connection.current === socket && accepted) {
        if (study && event === 'phone:step') emitStudyAction({ type: 'control', command: 'step' })
        if (study && typeof value !== 'number' && value.type === 'rotate') emitStudyAction({ type: 'control', command: 'rotate' })
        setMessage('Connected to the desktop Showroom.')
      }
    })
  }

  function movePad(event: PointerEvent<HTMLButtonElement>) {
    const point = drag.current
    if (!point || event.pointerId !== point.pointer) return
    point.dx += event.clientX - point.x
    point.dy += event.clientY - point.y
    point.x = event.clientX
    point.y = event.clientY
    if (event.type !== 'pointerup' && event.timeStamp - point.last < 33) return
    if (point.dx || point.dy) {
      const clamp = (value: number) => Math.max(-1, Math.min(1, value))
      const rect = event.currentTarget.getBoundingClientRect()
      send('phone:camera', { type: 'rotate', x: clamp(point.dx / rect.width), y: clamp(point.dy / rect.height) })
      point.dx = point.dy = 0
      point.last = event.timeStamp
    }
  }

  const ready = status === 'paired'
  const canControlView = ready && view !== null
  const pad = <button type="button" className={embedded || narrow ? "hc-pad" : "showroom-gesture-pad"} disabled={!canControlView}
        aria-label="Rotate view. Drag or use the arrow keys."
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, last: event.timeStamp }
        }}
        onPointerMove={movePad}
        onPointerUp={event => { movePad(event); drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
        onLostPointerCapture={() => { drag.current = null }}
        onKeyDown={event => {
          const movement = rotateKeys[event.key]
          if (!movement) return
          event.preventDefault()
          send('phone:camera', { type: 'rotate', x: movement[0], y: movement[1] })
        }}>
        <span aria-hidden="true">↔</span>
        Drag to rotate
      </button>
  const formVisible = ['idle', 'disconnected', 'rejected', 'unavailable'].includes(status)
  const statusMessage = status === 'idle' && resume?.code === code ? 'Saved pairing found. Resume to check the connection.' : message
  if (embedded || narrow) return <HandsetController embedded={embedded} status={status} message={statusMessage}
    blocked={origin === null} offline={offline} code={code} setCode={setCode} resume={resume?.code === code}
    connect={connect} leave={leave} game={p2ById.get(gameId)} view={view} pad={pad}
    step={step => send('phone:step', step)} camera={command => send('phone:camera', command)} />
  return <Container className={embedded ? 'showroom-controller showroom-controller-embedded' : 'showroom-controller'} data-connection={status}>
    {!embedded && <><DemoGuide /><Link to="/showroom">← Desktop Showroom</Link></>}
    <h1>Showroom Controller</h1>
    <p role="status">{origin === null ? pairingConfigMessage : statusMessage}</p>
    {formVisible ? <>
      <ol className="showroom-controller-instructions">
        <li>Keep the Showroom open on the computer.</li>
        <li>On a local demo, connect both devices to the same Wi-Fi.</li>
        <li>Enter its code and tap Connect. The current game appears when connected.</li>
      </ol>
      <form onSubmit={connect}>
      <label htmlFor="showroom-code">Pairing code</label>
      <input id="showroom-code" aria-describedby="showroom-code-hint" value={code} autoComplete="off" autoCapitalize="characters" maxLength={6}
        onChange={event => setCode(event.target.value.toUpperCase().replace(/[^A-F0-9]/g, ''))} />
      <small id="showroom-code-hint">Use six characters, using 0–9 and A–F.</small>
      <button type="submit" disabled={origin === null || code.length !== 6}>{resume?.code === code ? 'Resume connection' : 'Connect'}</button>
      </form>
    </> : <>
      <div className="showroom-controller-current" aria-live="polite">
        <span>{ready ? 'Current game' : 'Last synced game'}</span><strong>{p2ById.get(gameId)?.title ?? 'Waiting for game selection…'}</strong>
      </div>
      <div className="showroom-controller-actions">
        <button type="button" disabled={!ready} onClick={() => send('phone:step', -1)}>Previous</button>
        <button type="button" disabled={!ready} onClick={() => send('phone:step', 1)}>Next</button>
      </div>
      <div className="showroom-controller-view" role="group" aria-label="Desktop camera">
        <span>{ready ? 'Live desktop view' : 'Last synced view'}</span>
        {view ? <dl>
          <div><dt>Rotation</dt><dd>{view.yaw}°</dd></div>
          <div><dt>Tilt</dt><dd>{view.pitch}°</dd></div>
          <div><dt>Zoom</dt><dd>{view.zoom}%</dd></div>
        </dl> : <small>{ready ? 'Waiting for the desktop 3D view. Game switching is available.' : 'Camera data will appear after pairing.'}</small>}
      </div>
      {pad}
      <div className="showroom-controller-camera" role="group" aria-label="View controls">
        <button type="button" disabled={!canControlView} onClick={() => send('phone:camera', { type: 'zoom', direction: -1 })}>Zoom out</button>
        <button type="button" disabled={!canControlView} onClick={() => send('phone:camera', { type: 'zoom', direction: 1 })}>Zoom in</button>
        <button type="button" disabled={!canControlView} onClick={() => send('phone:camera', { type: 'reset' })}>Reset view</button>
      </div>
      {!ready && status !== 'unpairing' && <small>Leave the desktop Showroom open while reconnecting. If the code has changed, unpair and enter the new one.</small>}
      <button type="button" className="showroom-unpair" onClick={leave} disabled={status === 'unpairing'}>
        {status === 'unpairing' ? 'Disconnecting…' : status === 'pairing' ? 'Cancel connection' : 'Unpair'}
      </button>
    </>}
  </Container>
}
