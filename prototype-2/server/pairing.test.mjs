import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { io } from 'socket.io-client'
import { attachPairing } from './pairing.mjs'

test('requires an exact allowed browser origin when an allowlist is configured', { timeout: 5000 }, async () => {
  const http = createServer()
  const allowed = 'https://preview.example.com'
  const server = attachPairing(http, { origins: [allowed] })
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  const sockets = []
  function connect(origin) {
    const socket = io('http://127.0.0.1:' + http.address().port, {
      autoConnect: false, transports: ['websocket'], forceNew: true, reconnection: false,
      extraHeaders: origin ? { Origin: origin } : undefined,
    })
    sockets.push(socket)
    const outcome = Promise.race([once(socket, 'connect').then(() => true), once(socket, 'connect_error').then(() => false)])
    socket.connect()
    return outcome
  }
  try {
    assert.deepEqual(await Promise.all([connect(allowed), connect('https://other.example.com'), connect(undefined)]), [true, false, false])
  } finally {
    for (const socket of sockets) socket.disconnect()
    await server.close()
  }
})

test('pairs only the matching desktop and resumes after both kinds of disconnect', { timeout: 8000 }, async () => {
  const http = createServer()
  const server = attachPairing(http, { codeTtlMs: 1800, graceMs: 500 })
  const clients = []
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  async function client() {
    const socket = io('http://127.0.0.1:' + http.address().port, {
      transports: ['websocket'], forceNew: true, reconnection: false,
    })
    clients.push(socket)
    await once(socket, 'connect')
    return socket
  }
  const event = (socket, name) => once(socket, name, { signal: AbortSignal.timeout(2000) })
  const emit = (socket, name, value) => socket.timeout(1000).emitWithAck(name, value)
  try {
    let hostA = await client()
    const hostB = await client()
    const a = await emit(hostA, 'host:open', null)
    const b = await emit(hostB, 'host:open', null)
    assert.notEqual(a.code, b.code)
    let phoneA = await client()
    const phoneB = await client()
    const invalid = await emit(phoneA, 'phone:join', { code: 'INVALID' })
    assert.match(invalid.error, /unavailable/)
    const pair = await emit(phoneA, 'phone:join', { code: a.code })
    assert.equal(pair.online, true)
    const duplicate = await emit(phoneB, 'phone:join', { code: a.code })
    assert.match(duplicate.error, /already has/)
    assert.equal((await emit(phoneB, 'phone:join', { code: b.code })).online, true)

    const currentGame = once(phoneA, 'pair:game')
    hostA.emit('host:game', 'elden-ring')
    assert.deepEqual(await currentGame, ['elden-ring'])

    const firstView = { yaw: 12, pitch: 18, zoom: 100 }
    const secondView = { yaw: -23, pitch: 24, zoom: 121 }
    const receivedView = event(phoneA, 'pair:view')
    const unrelatedViews = []
    phoneB.on('pair:view', view => unrelatedViews.push(view))
    hostA.emit('host:view', firstView)
    assert.deepEqual(await receivedView, [firstView])
    hostA.emit('host:view', { ...firstView, zoom: -100 })
    phoneB.emit('host:view', firstView)
    const receivedSecondView = event(phoneA, 'pair:view')
    hostA.emit('host:view', secondView)
    assert.deepEqual(await receivedSecondView, [secondView])
    assert.deepEqual(unrelatedViews, [])

    const cameraCommands = []
    hostA.on('host:camera', (command, ack) => { cameraCommands.push(command); ack(true) })
    hostB.on('host:camera', (_, ack) => { ack(false); assert.fail('Camera action leaked to another room') })
    const rotate = { type: 'rotate', x: 0.2, y: -0.12 }
    const zoom = { type: 'zoom', direction: 1 }
    const reset = { type: 'reset' }
    for (const command of [rotate, zoom, reset]) assert.equal(await emit(phoneA, 'phone:camera', command), true)
    assert.deepEqual(cameraCommands, [rotate, zoom, reset])
    assert.equal(await emit(phoneA, 'phone:camera', { type: 'rotate', x: 2, y: 0 }), false)

    let firstSteps = 0
    let secondSteps = 0
    hostA.on('host:step', () => firstSteps++)
    hostB.on('host:step', () => secondSteps++)
    const moveA = once(hostA, 'host:step')
    assert.equal(await emit(phoneA, 'phone:step', 1), true)
    assert.deepEqual(await moveA, [1])
    const moveB = once(hostB, 'host:step')
    assert.equal(await emit(phoneB, 'phone:step', -1), true)
    assert.deepEqual(await moveB, [-1])
    assert.equal(firstSteps, 1)
    assert.equal(secondSteps, 1)
    assert.equal(await emit(phoneA, 'phone:step', 2), false)

    const hostSeesDrop = event(hostA, 'host:controller')
    phoneA.disconnect()
    assert.deepEqual(await hostSeesDrop, ['reconnecting'])
    const guest = await client()
    assert.match((await emit(guest, 'phone:join', { code: a.code })).error, /reconnecting/)
    phoneA = await client()
    const resumed = await emit(phoneA, 'phone:join', { code: a.code, token: pair.token })
    assert.equal(resumed.token, pair.token)
    assert.equal(resumed.gameId, 'elden-ring')
    assert.deepEqual(resumed.view, secondView)

    const phoneSeesDrop = once(phoneA, 'pair:host')
    hostA.disconnect()
    assert.deepEqual(await phoneSeesDrop, [false])
    assert.equal(await emit(phoneA, 'phone:step', 1), false)
    hostA = await client()
    const phoneSeesHost = once(phoneA, 'pair:host')
    assert.equal((await emit(hostA, 'host:open', a.token)).code, a.code)
    assert.deepEqual(await phoneSeesHost, [true])
    const afterResume = once(hostA, 'host:step')
    assert.equal(await emit(phoneA, 'phone:step', -1), true)
    assert.deepEqual(await afterResume, [-1])

    const hostSeesUnpair = event(hostA, 'host:controller')
    await phoneA.timeout(1000).emitWithAck('phone:leave')
    assert.deepEqual(await hostSeesUnpair, ['available'])
    assert.equal(await emit(phoneA, 'phone:step', 1), false)
    assert.equal((await emit(phoneA, 'phone:join', { code: a.code })).online, true)
    const invalidatedView = event(phoneA, 'pair:view')
    hostA.emit('host:view', null)
    assert.deepEqual(await invalidatedView, [null])
    const hostSeesExpiry = event(hostA, 'host:controller')
    phoneA.disconnect()
    assert.deepEqual(await hostSeesExpiry, ['reconnecting'])
    assert.deepEqual(await event(hostA, 'host:controller'), ['available'])
    phoneA = await client()
    assert.equal((await emit(phoneA, 'phone:join', { code: a.code })).online, true)
    const phoneSeesEnd = once(phoneA, 'pair:ended')
    const oldPhoneDisconnects = event(server.sockets.sockets.get(phoneA.id), 'disconnect')
    hostA.emit('host:end')
    await phoneSeesEnd
    const newSession = await emit(hostA, 'host:open', null)
    assert.equal(newSession.controller, 'available')
    assert.notEqual(newSession.code, a.code)
    const lateStatuses = []
    hostA.on('host:controller', status => lateStatuses.push(status))
    assert.equal(await emit(phoneA, 'phone:step', 1), false)
    phoneA.disconnect()
    await oldPhoneDisconnects
    await emit(hostA, 'host:open', null)
    assert.deepEqual(lateStatuses, [])
    const hostC = await client()
    const c = await emit(hostC, 'host:open', null)
    await new Promise(resolve => setTimeout(resolve, 1850))
    const freshPhone = await client()
    const expired = await emit(freshPhone, 'phone:join', { code: c.code })
    assert.match(expired.error, /expired/)
    const renewed = await emit(hostC, 'host:open', c.token)
    assert.notEqual(renewed.code, c.code)
    assert.equal((await emit(freshPhone, 'phone:join', { code: renewed.code })).online, true)
  } finally {
    for (const socket of clients) socket.disconnect()
    await server.close()
  }
})
