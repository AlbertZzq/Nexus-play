import { describe, expect, it } from 'vitest'
import { p2ById, type P2Discount, type P2Game } from '../data/p2Catalog'
import { formatP2Price, getP2Price, getP2PriceHistory } from './p2Prices'

const terraria = p2ById.get('terraria')!
const eldenRing = p2ById.get('elden-ring')!

describe('desktop Canadian price records', () => {
  it('uses the least expensive recorded store for the platform and identifies the price kind', () => {
    const price = getP2Price(terraria, 'PC', '2026-11-30')!
    expect(price).toMatchObject({ cents: 1099, platform: 'PC', store: 'GOG', kind: 'regular' })
    expect(formatP2Price(price)).toBe('From CA$10.99')
    expect(getP2Price(terraria, 'Nintendo')?.cents).toBe(3999)
    expect(getP2Price(eldenRing, 'Xbox')).toBeUndefined()
    expect(getP2Price(p2ById.get('halo-infinite')!, 'PC')?.cents).toBe(0)
    expect(getP2Price(p2ById.get('super-mario-odyssey')!)?.edition).toBe('Physical Edition')
  })

  it('uses prices for the platform and game mode the player can actually play', () => {
    expect(getP2Price(terraria, '', undefined, 'Local co-op')).toMatchObject({ cents: 3999, platform: 'Nintendo' })
    expect(getP2Price(terraria, 'PC', undefined, 'Local co-op')).toBeUndefined()
    const halo = p2ById.get('halo-infinite')!
    expect(getP2Price(halo, 'PC', undefined, 'Single-player')).toBeUndefined()
    expect(getP2Price(halo, 'PC', undefined, 'Online PvP')).toMatchObject({ cents: 0, edition: 'Free multiplayer' })
  })

  it('selects the same offer across platforms, supersedes a regular quote and ignores an expired promotion', () => {
    const offer = { ...terraria.discounts[0], status: 'active', verifiedOn: '2026-10-02', endDate: '2026-10-03' } as const
    const game: P2Game = { ...terraria, discounts: [offer] }
    expect(getP2Price(game, '', '2026-10-03')).toMatchObject({ cents: 649, kind: 'promotion' })
    expect(getP2Price(game, 'PC', '2026-10-04')).toMatchObject({ cents: 1099, kind: 'regular' })
    expect(getP2Price(p2ById.get('subnautica')!, '', '2026-11-30')).toMatchObject({ cents: 999, kind: 'snapshot', platform: 'Nintendo' })
  })

  it('keeps a documented store low separate from the lowest dated evidence across stores', () => {
    const { low, storeLow, promotions } = getP2PriceHistory(terraria, 'PC')
    expect(storeLow).toMatchObject({ store: 'Steam', cents: 549 })
    expect(low).toMatchObject({ store: 'Humble Store', cents: 439, date: '2020-08-07' })
    expect(promotions.map(record => record.date)).toEqual(['2026-10-01', '2026-06-17', '2020-08-07'])
    expect(getP2PriceHistory(eldenRing, 'PlayStation')).toMatchObject({ low: null, storeLow: null, promotions: [] })
  })

  it('draws three recent promotions and the historical minimum from all verified comparable history', () => {
    const base = terraria.discounts[0]
    const promotion = (date: string, finalCents: number, status: P2Discount['status'] = 'ended') => ({ ...base, date, finalCents, status })
    const game = { ...terraria, discounts: [
      promotion('2020-03-01', 100), promotion('2022-01-01', 800), promotion('2025-01-01', 400),
      promotion('2024-01-01', 600), promotion('2026-01-01', 5, 'unverified'),
      { ...promotion('2026-02-01', 1), edition: 'Deluxe Edition' },
    ] }
    const { low, promotions } = getP2PriceHistory(game, 'PC')
    expect(low?.cents).toBe(100)
    expect(promotions.map(record => record.date)).toEqual(['2025-01-01', '2024-01-01', '2022-01-01'])
  })
})
