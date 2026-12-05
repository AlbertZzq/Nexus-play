import { io } from 'socket.io-client'

const localHost = /^(?:localhost|.+\.localhost|127\.[\d.]+|0\.0\.0\.0|\[::1\])$/i

export const pairingConfigMessage = 'Phone pairing is unavailable. This build needs a valid HTTPS pairing service origin.'

export function resolvePairingOrigin(value: string | undefined, dev: boolean, pageOrigin: string): string | null | undefined {
  if (!value?.trim()) return dev ? undefined : null
  try {
    const url = new URL(value.trim())
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null
    if (dev && localHost.test(url.hostname) && !localHost.test(new URL(pageOrigin).hostname)) return undefined
    if (url.protocol !== 'https:' && !(dev && url.protocol === 'http:')) return null
    if (!dev && localHost.test(url.hostname)) return null
    return url.origin
  } catch { return null }
}

export function pairingOrigin() {
  return resolvePairingOrigin(import.meta.env.VITE_PAIRING_URL, import.meta.env.DEV, window.location.origin)
}

export function pairingSocket(origin: string | undefined) {
  return io(origin, { path: '/socket.io/', autoConnect: false, forceNew: true, transports: ['websocket'] })
}

