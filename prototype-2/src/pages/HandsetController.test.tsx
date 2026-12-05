import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import P2Controller from './P2Controller'

const { socket, origin } = vi.hoisted(() => ({ socket: vi.fn(), origin: vi.fn() }))
vi.mock('../components/showroom/pairingSocket', () => ({ pairingSocket: socket, pairingOrigin: origin, pairingConfigMessage: 'Unavailable' }))

type Handler = (...args: unknown[]) => void
function fakeSocket() {
  const events = new Map<string, Handler>()
  const connection = {
    connected: true,
    on(event: string, fn: Handler) { events.set(event, fn) },
    connect() { events.get('connect')?.() },
    disconnect: vi.fn(), emit: vi.fn(), timeout() { return connection },
  }
  socket.mockReturnValueOnce(connection)
  return { connection, notify: (event: string, ...args: unknown[]) => act(() => { events.get(event)?.(...args) }) }
}
function open(embedded = true) {
  return render(<MemoryRouter initialEntries={['/controller?code=ABC123']}><P2Controller embedded={embedded} study /></MemoryRouter>)
}
beforeEach(() => { sessionStorage.clear(); socket.mockReset(); origin.mockReset() })

it('shows the live selection and sends controls only while the host is online', () => {
  const { connection, notify } = fakeSocket()
  open()
  fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
  expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
  const ack = connection.emit.mock.calls[0][2]
  act(() => ack(null, { token: 'token', online: true, gameId: 'hades', view: null }))
  expect(screen.getByRole('heading', { name: 'Hades' })).toBeVisible()
  expect(document.querySelector('.hc-now img')).toHaveAttribute('src', '/assets/hades-cover.jpg')
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(connection.emit).toHaveBeenLastCalledWith('phone:step', 1, expect.any(Function))
  expect(screen.queryByRole('button', { name: /Rotate view/ })).toBeNull()
  notify('pair:view', { yaw: 0, pitch: 0, zoom: 120 })
  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
  expect(connection.emit).toHaveBeenLastCalledWith('phone:camera', { type: 'zoom', direction: 1 }, expect.any(Function))
  notify('pair:host', false)
  expect(screen.getByRole('status')).toHaveTextContent('Connection lost')
  expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
  notify('pair:ended')
  expect(screen.getByRole('status')).toHaveTextContent('Disconnected')
  expect(screen.getByRole('button', { name: 'Connect' })).toBeEnabled()
})
it('lets the phone retry after a failed connection and correct a rejected code', () => {
  const first = fakeSocket(), next = fakeSocket()
  open()
  fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
  first.notify('connect_error')
  expect(screen.getByRole('status')).toHaveTextContent('Pairing unavailable')
  fireEvent.click(screen.getByRole('button', { name: 'Retry connection' }))
  act(() => next.connection.emit.mock.calls[0][2](null, { error: 'Check the pairing code.' }))
  expect(screen.getByRole('status')).toHaveTextContent('Check the pairing code.')
  expect(screen.getByLabelText('Pairing code')).toHaveValue('ABC123')
})
it('keeps desktop standalone unchanged and does not offer pairing without configuration', () => {
  const first = open(false)
  expect(document.querySelector('main.showroom-controller')).toBeVisible()
  first.unmount()
  origin.mockReturnValue(null)
  open()
  expect(screen.getByRole('status')).toHaveTextContent('Pairing unavailable')
  expect(screen.queryByRole('button', { name: 'Connect' })).toBeNull()
})
