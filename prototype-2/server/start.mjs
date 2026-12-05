import { createServer } from 'node:http'
import { attachPairing } from './pairing.mjs'

const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3102)
const origins = (process.env.PAIRING_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean)
if (process.env.NODE_ENV === 'production' && (!origins.length || origins.some(origin => {
  try { const url = new URL(origin); return url.protocol !== 'https:' || url.origin !== origin } catch { return true }
}))) {
  throw new Error('PAIRING_ORIGINS must list exact HTTPS frontend origins in production.')
}
const http = createServer((request, response) => {
  const healthy = request.url === '/health'
  response.writeHead(healthy ? 200 : 404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' })
  response.end(healthy ? 'OK' : 'Not found')
})
attachPairing(http, { origins })
http.listen(port, host, () => console.log('Pairing service listening on ' + host + ':' + port))
