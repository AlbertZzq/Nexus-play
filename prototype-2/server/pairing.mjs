import { randomBytes, randomUUID } from 'node:crypto'
import { Server } from 'socket.io'

export function attachPairing(http, { origins = [], graceMs = 90_000, codeTtlMs = 600_000 } = {}) {
  const io = new Server(http, {
    path: '/socket.io/',
    transports: ['websocket'],
    cors: { origin: origins },
    allowRequest: (request, allow) => {
      const origin = request.headers.origin
      allow(null, origins.length ? origins.includes(origin) : !origin ||
        ['http://', 'https://'].some(scheme => origin === scheme + request.headers.host))
    },
    maxHttpBufferSize: 2048,
  })
  const codes = new Map()
  const hosts = new Map()

  function issueCode(session) {
    let code
    do { code = randomBytes(3).toString('hex').toUpperCase() } while (codes.has(code))
    codes.delete(session.code)
    session.code = code
    session.expiresAt = Date.now() + codeTtlMs
    codes.set(code, session)
  }

  function controllerState(session) {
    return session.phone ? 'connected' : session.phoneToken ? 'reconnecting' : 'available'
  }

  function hostState(session) {
    return { code: session.code, token: session.hostToken, controller: controllerState(session), expiresAt: session.expiresAt }
  }

  function end(session) {
    clearTimeout(session.phoneExpiry)
    clearTimeout(session.expiry)
    codes.delete(session.code)
    hosts.delete(session.hostToken)
    session.phone?.emit('pair:ended')
  }

  io.on('connection', socket => {
    let hosted
    let joined
    let attempts = 0
    let windowStart = Date.now()

    socket.on('host:open', (token, ack) => {
      if (typeof ack !== 'function' || joined) return
      if (hosted?.host === socket && hosts.has(hosted.hostToken)) {
        if (hosted.expiresAt <= Date.now() && !hosted.phoneToken) issueCode(hosted)
        return ack(hostState(hosted))
      }
      const previous = typeof token === 'string' ? hosts.get(token) : undefined
      const previousHost = previous?.host
      if (previous) {
        hosted = previous
        clearTimeout(hosted.expiry)
      } else {
        if (codes.size >= 500) return ack({ error: 'Pairing service is busy. Try again shortly.' })
        hosted = { hostToken: randomUUID() }
        issueCode(hosted)
        hosts.set(hosted.hostToken, hosted)
      }
      hosted.host = socket
      previousHost?.disconnect()
      ack(hostState(hosted))
      hosted.phone?.emit('pair:host', true)
    })

    socket.on('phone:join', (request, ack) => {
      if (typeof ack !== 'function' || hosted || joined || !request) return
      if (Date.now() - windowStart >= 60_000) {
        attempts = 0
        windowStart = Date.now()
      }
      if (++attempts > 12) return ack({ error: 'Too many attempts. Wait one minute and try again.' })
      const session = codes.get(request.code)
      if (!session || (!session.host && (!session.phoneToken || session.phoneToken !== request.token))) {
        return ack({ error: 'Showroom unavailable. Check the pairing code and try again.' })
      }
      if (session.phoneToken && !request.token) {
        return ack({ error: session.phone ? 'This Showroom already has a controller.' : 'Its controller is reconnecting. Try again when the Showroom is ready.' })
      }
      if (request.token && request.token !== session.phoneToken) return ack({ error: 'Pairing ended. Enter the current code again.' })
      if (!request.token && session.expiresAt <= Date.now()) {
        return ack({ error: 'This pairing code expired. Generate a new code on the desktop.' })
      }
      clearTimeout(session.phoneExpiry)
      const previousPhone = session.phone
      session.phone = socket
      session.phoneToken = request.token || randomUUID()
      joined = session
      previousPhone?.disconnect()
      ack({ token: session.phoneToken, online: Boolean(session.host), gameId: session.gameId, view: session.view ?? null })
      session.host?.emit('host:controller', 'connected')
    })

    socket.on('host:game', id => {
      if (hosted?.host !== socket || hosts.get(hosted.hostToken) !== hosted ||
          typeof id !== 'string' || !/^[a-z0-9-]{1,100}$/.test(id)) return
      hosted.gameId = id
      hosted.phone?.emit('pair:game', id)
    })

    socket.on('host:view', view => {
      if (hosted?.host !== socket || hosts.get(hosted.hostToken) !== hosted) return
      if (view !== null && (!view || !Number.isInteger(view.yaw) || Math.abs(view.yaw) > 180 ||
          !Number.isInteger(view.pitch) || Math.abs(view.pitch) > 90 ||
          !Number.isInteger(view.zoom) || view.zoom < 1 || view.zoom > 300)) return
      hosted.view = view === null ? null : { yaw: view.yaw, pitch: view.pitch, zoom: view.zoom }
      hosted.phone?.emit('pair:view', hosted.view)
    })

    socket.on('phone:camera', (command, ack) => {
      if (typeof ack !== 'function') return
      if (!joined || joined.phone !== socket || codes.get(joined.code) !== joined || !joined.host?.connected) return ack(false)
      let view
      if (command?.type === 'reset') view = { type: 'reset' }
      if (command?.type === 'zoom' && (command.direction === -1 || command.direction === 1)) {
        view = { type: 'zoom', direction: command.direction }
      }
      if (command?.type === 'rotate' && Number.isFinite(command.x) && Number.isFinite(command.y) &&
          Math.abs(command.x) <= 1 && Math.abs(command.y) <= 1) {
        view = { type: 'rotate', x: command.x, y: command.y }
      }
      if (!view) return ack(false)
      joined.host.timeout(1200).emit('host:camera', view, (error, accepted) => ack(!error && accepted === true))
    })

    socket.on('phone:step', (step, ack) => {
      if (typeof ack !== 'function') return
      if ((step !== -1 && step !== 1) || !joined || joined.phone !== socket || codes.get(joined.code) !== joined || !joined.host?.connected) {
        return ack(false)
      }
      joined.host.emit('host:step', step)
      ack(true)
    })

    function detachPhone(forget) {
      if (joined?.phone === socket && codes.get(joined.code) === joined) {
        joined.phone = undefined
        if (forget) joined.phoneToken = undefined
        else {
          const session = joined
          session.phoneExpiry = setTimeout(() => {
            session.phoneToken = undefined
            session.host?.emit('host:controller', 'available')
          }, graceMs)
          session.phoneExpiry.unref()
        }
        joined.host?.emit('host:controller', controllerState(joined))
      }
      joined = undefined
    }
    socket.on('phone:leave', ack => {
      detachPhone(true)
      if (typeof ack === 'function') ack()
    })
    socket.on('host:end', () => {
      if (hosted?.host === socket) end(hosted)
      hosted = undefined
    })
    socket.on('disconnect', () => {
      detachPhone(false)
      if (hosted?.host !== socket) return
      hosted.host = undefined
      hosted.phone?.emit('pair:host', false)
      const session = hosted
      session.expiry = setTimeout(() => end(session), graceMs)
      session.expiry.unref()
    })
  })
  return io
}
