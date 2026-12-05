import { expect, it } from 'vitest'
import { resolvePairingOrigin } from './pairingSocket'

it('only accepts public HTTPS origins for a production build', () => {
  for (const invalid of [undefined, 'http://pairing.example.com', 'https://localhost', 'https://127.0.0.2', 'https://[::1]', 'https://pairing.example.com/socket.io', 'https://pairing.example.com?key=value', 'https://name:secret@pairing.example.com']) {
    expect(resolvePairingOrigin(invalid, false, 'https://front.example.com')).toBeNull()
  }
  expect(resolvePairingOrigin(' https://pairing.example.com/ ', false, 'https://front.example.com')).toBe('https://pairing.example.com')
})

it('keeps the dev proxy and accepts an explicit dev backend from localhost', () => {
  expect(resolvePairingOrigin(undefined, true, 'http://127.0.0.1:5175')).toBeUndefined()
  expect(resolvePairingOrigin('http://127.0.0.1:3192', true, 'http://10.0.0.24:5175')).toBeUndefined()
  expect(resolvePairingOrigin('http://127.0.0.1:3192', true, 'http://127.0.0.1:5175')).toBe('http://127.0.0.1:3192')
})

