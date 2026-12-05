import { supportsP2Mode } from '../data/p2PlatformModes'
import { formatCad, type P2BasePrice, type P2Discount, type P2Game, type P2HistoricalLow } from '../data/p2Catalog'

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function isCurrentP2Offer(discount: P2Discount, today = new Date().toISOString().slice(0, 10)) {
  if (discount.status !== 'active' || !validDate(today) || !validDate(discount.date) || !validDate(discount.verifiedOn)) return false
  if (discount.date > today || discount.verifiedOn > today) return false
  if (discount.endDate) return validDate(discount.endDate) && discount.endDate >= today
  return discount.verifiedOn === today
}

export interface P2Price extends P2BasePrice {
  kind: 'promotion' | 'snapshot' | 'regular'
  label: string
}

export function getP2RecordedQuotes(game: P2Game, platform = '', today?: string): P2Price[] {
  const quotes: P2Price[] = []
  function record(price: P2Price) {
    if ((platform && price.platform !== platform) || !game.platforms.includes(price.platform)) return
    // The free Halo Infinite store listing covers multiplayer. Its campaign is sold separately.
    if (game.id === 'halo-infinite' && price.cents === 0) price = { ...price, edition: 'Free multiplayer' }
    quotes.push(price)
  }
  for (const price of game.basePrices) record({ ...price, kind: 'regular', label: 'Regular price record' })
  for (const price of game.currentPrices ?? []) record({ ...price, kind: 'snapshot', label: 'Store price snapshot' })
  for (const offer of game.discounts) {
    if (!offer.offerUrl || !isCurrentP2Offer(offer, today)) continue
    record({ ...offer, cents: offer.finalCents, region: 'Canada', currency: 'CAD', checkedOn: offer.verifiedOn,
      url: offer.offerUrl, source: offer.store, kind: 'promotion', label: 'Recorded promotional price' })
  }
  return quotes
}

// One effective quote per platform, device, store and edition. A dated store snapshot
// supersedes the regular record for that item; an eligible offer supersedes both.
export function getP2StorePrices(game: P2Game, platform = '', today?: string): P2Price[] {
  const records = new Map<string, P2Price>()
  for (const price of getP2RecordedQuotes(game, platform, today)) {
    const key = JSON.stringify([price.platform, price.device, price.store, price.edition])
    const previous = records.get(key)
    if (previous?.kind === price.kind && previous.checkedOn > price.checkedOn) continue
    records.set(key, price)
  }
  return [...records.values()].sort((a, b) => a.cents - b.cents ||
    a.store.localeCompare(b.store, 'en') || a.platform.localeCompare(b.platform, 'en') ||
    a.edition.localeCompare(b.edition, 'en') || a.device.localeCompare(b.device, 'en'))
}

export function getP2Price(game: P2Game, platform = '', today?: string, mode = ''): P2Price | undefined {
  const prices = getP2StorePrices(game, platform, today).filter(price => !mode || (
    supportsP2Mode(game, price.platform, mode) && !(price.edition === 'Free multiplayer' && mode === 'Single-player')
  ))
  return prices.find(price => price.edition === 'Standard Edition') ?? prices[0]
}

export function formatP2Price(price: P2Price) {
  return price.cents === 0 ? 'Free to play' : 'From ' + formatCad(price.cents)
}

export function getP2PriceHistory(game: P2Game, platform: string, edition = 'Standard Edition') {
  const documented = game.historicalLow
  const storeLow = documented?.platform === platform && documented.edition === edition ? documented : null
  const verified = game.discounts.filter(offer => offer.platform === platform && offer.edition === edition &&
    offer.status !== 'unverified' && offer.url && validDate(offer.date) && validDate(offer.verifiedOn))
    .sort((a, b) => b.date.localeCompare(a.date) || a.store.localeCompare(b.store, 'en'))
  let low: P2HistoricalLow | null = null
  for (const offer of verified) {
    if (!low || offer.finalCents < low.cents) {
      low = { platform: offer.platform, edition: offer.edition, store: offer.store, cents: offer.finalCents, date: offer.date, url: offer.url }
    }
  }
  if (storeLow && (!low || storeLow.cents < low.cents)) low = storeLow
  return { low, storeLow, promotions: verified.slice(0, 3) }
}

export function formatP2PriceHistory(low: P2HistoricalLow | null, platform: string) {
  return low ? `Tracked historical low: ${formatCad(low.cents)} · ${low.store} · ${low.date}`
    : `No verified price history for ${platform}.`
}
