import { DesktopLinkLabels } from '../navigation/desktopLinkLabels'
import { useContext, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Link } from 'react-router-dom'
import { useDemo } from '../../app/demoContext'
import type { CameraCommand, CameraView } from './cameraCommand'
import { pairingConfigMessage, pairingOrigin, pairingSocket } from './pairingSocket'
import './pairing.css'

type ControllerState = 'available' | 'connected' | 'reconnecting'
type HostState = { code?: string; token?: string; controller?: ControllerState; expiresAt?: number; error?: string }

export function ShowroomPairing({ onStep, onCamera, gameId, viewRef }: {
  onStep: (step: number) => void
  onCamera: (command: CameraCommand) => boolean
  gameId: string
  viewRef: Ref<(view: CameraView | null) => void>
}) {
  const { internalArrow } = useContext(DesktopLinkLabels)
  const { mode: demoMode } = useDemo()
  const origin = pairingOrigin()
  const [code, setCode] = useState('')
  const [expiresAt, setExpiresAt] = useState(0)
  const [expired, setExpired] = useState(false)
  const [controller, setController] = useState<ControllerState>('available')
  const [online, setOnline] = useState(false)
  const [error, setError] = useState('')
  const connection = useRef<ReturnType<typeof pairingSocket> | null>(null)
  const openPairing = useRef<() => void>(null)
  const disconnectPhone = useRef<() => void>(null)
  const selectedId = useRef(gameId)
  const currentView = useRef<CameraView | null>(null)

  useImperativeHandle(viewRef, () => view => {
    currentView.current = view
    if (connection.current?.connected) connection.current.emit('host:view', view)
  }, [])

  useEffect(() => {
    selectedId.current = gameId
    if (connection.current?.connected) connection.current.emit('host:game', gameId)
  }, [gameId])

  useEffect(() => {
    if (!expiresAt) return
    const timer = window.setTimeout(() => setExpired(true), Math.max(0, expiresAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [expiresAt])

  useEffect(() => {
    if (origin === null) return
    const socket = pairingSocket(origin)
    connection.current = socket
    let token: string | undefined
    let active = true
    function open() {
      socket.timeout(3500).emit('host:open', token, (failure: Error | null, result?: HostState) => {
        if (!active || !socket.connected) return
        if (failure || !result?.code) {
          setError(result?.error || 'Pairing service did not respond.')
          return
        }
        token = result.token
        setCode(result.code)
        setController(result.controller ?? 'available')
        setOnline(true)
        setExpiresAt(result.expiresAt ?? 0)
        setExpired(Boolean(result.expiresAt && result.expiresAt <= Date.now()))
        setError('')
        socket.emit('host:game', selectedId.current)
        socket.emit('host:view', currentView.current)
      })
    }
    openPairing.current = open
    disconnectPhone.current = () => {
      if (!socket.connected) return
      socket.emit('host:end')
      token = undefined
      setOnline(false)
      setController('available')
      open()
    }
    socket.on('connect', open)
    socket.on('host:step', step => { if (step === -1 || step === 1) onStep(step) })
    socket.on('host:camera', (command: CameraCommand, ack: (applied: boolean) => void) => ack(onCamera(command)))
    socket.on('host:controller', setController)
    socket.on('disconnect', () => setOnline(false))
    socket.on('connect_error', () => setOnline(false))
    socket.connect()
    return () => {
      active = false
      openPairing.current = null
      disconnectPhone.current = null
      connection.current = null
      if (socket.connected) socket.emit('host:end')
      socket.disconnect()
    }
  }, [onStep, onCamera, origin])

  const available = controller === 'available'
  const needsCode = expired && available
  const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  const controllerPath = demoMode === 'a' || demoMode === 'b' ? '/mobile/' + demoMode + '/controller' : '/controller'
  const params = new URLSearchParams()
  if (online && available && !expired && code) params.set('code', code)
  if (demoMode) params.set('demo', demoMode)
  const quickPath = controllerPath + (params.size ? '?' + params : '')
  const quickUrl = new URL(quickPath, window.location.origin).href
  return <section className="showroom-pairing" aria-label="Phone pairing">
    <div>
      <h2>Phone controller</h2>
      <p>Open Design A or B on the phone, go to 3D Controller, and enter the code. For a local demo, use the same Wi-Fi.</p>
      {isLoopback && <p>For a phone link, reopen this Showroom using the computer’s Wi-Fi IP address.</p>}
    </div>
    <div className="showroom-pairing-code">
      <strong aria-label="Pairing code">{online && !needsCode ? code : '••••••'}</strong>
      <span role="status">{(origin === null ? pairingConfigMessage : error) || (!online ? 'Pairing service offline or connecting'
        : controller === 'connected' ? 'Phone connected'
        : controller === 'reconnecting' ? 'Waiting for phone to reconnect…'
        : needsCode ? 'Pairing code expired' : 'Ready to pair')}</span>
      {online && !available && <button type="button" onClick={() => disconnectPhone.current?.()}>Disconnect phone</button>}
      {online && needsCode && <button type="button" onClick={() => openPairing.current?.()}>Generate new code</button>}
    </div>
    <div className="showroom-pairing-share">
      <Link to={quickPath} target="_blank" rel="noopener">Open Controller {internalArrow}</Link>
      {online && available && !isLoopback && !expired && code && <label>Phone link
        <input readOnly value={quickUrl} onFocus={event => event.currentTarget.select()} />
      </label>}
    </div>
  </section>
}
