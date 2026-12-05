import { useEffect, useState } from 'react'
import { p2Games, type P2Game } from '../data/p2Catalog'
import { getP2RecordedQuotes } from '../utils/p2Prices'

export interface PriceTarget {
  platform: string
  edition: string
  cents: number
}

export function targetEditions(game: P2Game, platform: string): string[] {
  const editions = new Set(getP2RecordedQuotes(game, platform).map(price => price.edition))
  if (game.historicalLow?.platform === platform) editions.add(game.historicalLow.edition)
  for (const offer of game.discounts) {
    if (offer.platform === platform && offer.status !== 'unverified' && offer.url) editions.add(offer.edition)
  }
  if (!editions.size) editions.add('Standard Edition')
  return [...editions].sort((a, b) => Number(b === 'Standard Edition') - Number(a === 'Standard Edition') || a.localeCompare(b))
}

export function latestTargetQuote(game: P2Game, target: PriceTarget, today?: string) {
  return getP2RecordedQuotes(game, target.platform, today)
    .filter(price => price.edition === target.edition)
    .sort((a, b) => b.checkedOn.localeCompare(a.checkedOn) || a.cents - b.cents || a.store.localeCompare(b.store))[0]
}

export function isWithinTarget(game: P2Game, target?: PriceTarget) {
  const quote = target && latestTargetQuote(game, target)
  return Boolean(target && quote && quote.cents <= target.cents)
}

const keyPrefix = 'nexusplay-p2-wishlist-target:'
type Targets = Partial<Record<string, PriceTarget>>

function loadTargets(): Targets {
  const targets: Targets = {}
  for (const game of p2Games) {
    try {
      const raw = localStorage.getItem(keyPrefix + game.id)
      if (!raw) continue
      const value = JSON.parse(raw)
      if (value && game.platforms.includes(value.platform) && typeof value.edition === 'string' && value.edition.trim() &&
        Number.isSafeInteger(value.cents) && value.cents >= 0) {
        targets[game.id] = { platform: value.platform, edition: value.edition, cents: value.cents }
      }
    } catch { /* An unavailable record leaves this game without a saved target. */ }
  }
  return targets
}

export function useWishlistTargets(enabled = true) {
  const [targets, setTargets] = useState<Targets | undefined>(() => enabled ? loadTargets() : undefined)
  if (enabled && !targets) setTargets(loadTargets())
  if (!enabled && targets) setTargets(undefined)
  useEffect(() => {
    if (!enabled) return
    function reload(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(keyPrefix)) setTargets(loadTargets())
    }
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [enabled])

  function setTarget(gameId: string, target: PriceTarget | undefined) {
    if (!enabled) return
    try {
      if (target) localStorage.setItem(keyPrefix + gameId, JSON.stringify(target))
      else localStorage.removeItem(keyPrefix + gameId)
    } catch { /* Keep this visit's target when browser storage is unavailable. */ }
    setTargets(previous => ({ ...previous, [gameId]: target }))
  }
  return { targets: targets ?? {}, setTarget }
}
