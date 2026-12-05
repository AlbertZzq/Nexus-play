import { render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { p2ById, type P2Game } from '../../data/p2Catalog'
import { isWithinTarget, latestTargetQuote, useWishlistTargets } from '../../hooks/useWishlistTargets'
import { WishlistTarget } from './WishlistTarget'

const elden = p2ById.get('elden-ring')!
const pc = elden.basePrices[0]
const target = { platform: 'PC', edition: 'Standard Edition', cents: 5000 }
const fixture: P2Game = {
  ...elden,
  basePrices: [
    { ...pc, cents: 5100, checkedOn: '2026-10-26', store: 'Steam' },
    { ...pc, cents: 5000, checkedOn: '2026-10-26', store: 'GameBillet' },
    { ...pc, cents: 100, edition: 'Deluxe Edition', checkedOn: '2026-11-01' },
    { ...pc, cents: 1, platform: 'PlayStation', checkedOn: '2026-11-01' },
  ],
  currentPrices: [{ ...pc, cents: 2500, store: 'GameBillet', checkedOn: '2026-10-25' }],
}

beforeEach(() => localStorage.clear())

it('compares only the selected edition and platform using the cheapest record on the latest observation date', () => {
  expect(latestTargetQuote(fixture, target)).toMatchObject({ store: 'GameBillet', cents: 5000, checkedOn: '2026-10-26' })
  expect(isWithinTarget(fixture, target)).toBe(true)
  expect(isWithinTarget(fixture, { ...target, cents: 4999 })).toBe(false)
  expect(isWithinTarget(fixture)).toBe(false)
  const historyOnly = { ...fixture, basePrices: [], currentPrices: [] }
  expect(historyOnly.historicalLow?.cents).toBeLessThan(target.cents)
  expect(latestTargetQuote(historyOnly, target)).toBeUndefined()
  expect(isWithinTarget(historyOnly, target)).toBe(false)
  expect(latestTargetQuote(p2ById.get('halo-infinite')!, target)).toBeUndefined()
  expect(isWithinTarget(p2ById.get('halo-infinite')!, { ...target, edition: 'Free multiplayer', cents: 0 })).toBe(true)
})

it('uses a verified active offer only while eligible, and prefers a later regular observation', () => {
  const base = { ...pc, store: 'Example Store', checkedOn: '2026-10-26', cents: 5000 }
  const active = { ...elden.discounts[0], store: base.store, platform: pc.platform, edition: pc.edition, status: 'active' as const,
    date: '2026-10-27', verifiedOn: '2026-10-28', endDate: '2026-10-30', finalCents: 4500, offerUrl: pc.url }
  const game = { ...elden, basePrices: [base], currentPrices: [], discounts: [active] }
  expect(latestTargetQuote(game, target, '2026-10-29')).toMatchObject({ kind: 'promotion', cents: 4500, checkedOn: '2026-10-28' })
  expect(latestTargetQuote(game, target, '2026-10-31')?.kind).toBe('regular')
  expect(latestTargetQuote({ ...game, discounts: [{ ...active, offerUrl: null }] }, target, '2026-10-29')?.kind).toBe('regular')
  expect(latestTargetQuote({ ...game, basePrices: [{ ...base, checkedOn: '2026-10-29' }] }, target, '2026-10-29')?.kind).toBe('regular')
})

it('avoids target storage in the shared library and loads saved targets when enabled', () => {
  localStorage.setItem('nexusplay-p2-wishlist-target:elden-ring', JSON.stringify(target))
  const read = vi.spyOn(Storage.prototype, 'getItem')
  const listener = vi.spyOn(window, 'addEventListener')
  try {
    const { rerender, result } = renderHook(({ enabled }) => useWishlistTargets(enabled), { initialProps: { enabled: false } })
    expect(read).not.toHaveBeenCalled()
    expect(listener.mock.calls.some(([type]) => type === 'storage')).toBe(false)
    rerender({ enabled: true })
    expect(result.current.targets['elden-ring']).toEqual(target)
  } finally {
    read.mockRestore()
    listener.mockRestore()
  }
})

function Card() {
  const { targets, setTarget } = useWishlistTargets()
  return <WishlistTarget game={fixture} target={targets[fixture.id]} onChange={next => setTarget(fixture.id, next)} />
}

it('sets, reloads, edits and clears a target while retaining collection status', async () => {
  const user = userEvent.setup()
  const saved = JSON.stringify({ 'elden-ring': 'wishlist', terraria: 'playing' })
  localStorage.setItem('nexusplay-p2-library', saved)
  const first = render(<Card />)
  expect(localStorage.length).toBe(1)
  await user.click(screen.getByRole('button', { name: 'Set price target' }))
  const amount = screen.getByLabelText('Target price (CAD)')
  await user.type(amount, '-1')
  await user.click(screen.getByRole('button', { name: 'Save target' }))
  expect(screen.getByRole('alert')).toBeVisible()
  await user.clear(amount)
  await user.type(amount, '52')
  await user.click(screen.getByRole('button', { name: 'Save target' }))
  first.unmount()
  render(<Card />)
  expect(screen.getByText('CA$2.00 under target')).toBeVisible()
  expect(screen.getByText(/GameBillet/)).toHaveTextContent('GameBillet · 2026-10-26')
  await user.click(screen.getByRole('button', { name: 'Edit target' }))
  const edit = screen.getByLabelText('Target price (CAD)')
  expect(edit).toHaveValue('52.00')
  await user.clear(edit)
  await user.type(edit, '47.51')
  await user.click(screen.getByRole('button', { name: 'Save target' }))
  expect(screen.getByText('CA$2.49 above target')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Edit target' }))
  await user.selectOptions(screen.getByLabelText('Target platform'), 'Xbox')
  await user.click(screen.getByRole('button', { name: 'Save target' }))
  expect(screen.getByText(/No comparable recorded price/)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Clear target' }))
  expect(screen.getByRole('button', { name: 'Set price target' })).toHaveFocus()
  expect(localStorage.length).toBe(1)
  expect(localStorage.getItem('nexusplay-p2-library')).toBe(saved)
})
