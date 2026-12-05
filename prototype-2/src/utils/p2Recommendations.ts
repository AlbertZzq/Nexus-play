import { supportsP2Mode } from '../data/p2PlatformModes'
import { desktopRatingsForGame } from '../data/p2DesktopContent'
import { getP2Price } from './p2Prices'
import { formatCad, p2Games, primaryRating, type P2BasePrice, type P2Game } from '../data/p2Catalog'

export function findP2Price(game: P2Game, platform: string): P2BasePrice | undefined {
  const snapshots = game.currentPrices ?? []
  const regular = game.basePrices.filter(base => !snapshots.some(snapshot =>
    snapshot.platform === base.platform && snapshot.store === base.store &&
    snapshot.device === base.device && snapshot.edition === base.edition))
  return [...snapshots, ...regular]
    .filter(price => (!platform || price.platform === platform) && game.platforms.includes(price.platform))
    .sort((a, b) => a.cents - b.cents)[0]
}

export function rankP2Recommendations(
  { genre = '', platform = '', mode = '', budget = null }: {
    genre?: string; platform?: string; mode?: string; budget?: number | null
  } = {},
) {
  return p2Games
    .filter(game => !platform || game.platforms.some(value => value === platform))
    .map(game => ({
      game,
      price: findP2Price(game, platform),
      rating: primaryRating(game),
      matches: [
        genre && game.genres.includes(genre) ? genre : '',
        mode && [...game.modes, ...(game.multiplayer ?? [])].includes(mode) ? mode : '',
      ].filter(Boolean),
    }))
    .filter(({ price }) => budget === null || (price && price.cents <= budget))
    .sort((a, b) => b.matches.length - a.matches.length ||
      (b.rating?.count ?? 0) - (a.rating?.count ?? 0) ||
      a.game.title.localeCompare(b.game.title, 'en'))
}

export type P2Preferences = { genre: string; platform: string; mode: string; budget: string; freeToPlay: boolean }

export const defaults: P2Preferences = { genre: '', platform: '', mode: '', budget: '', freeToPlay: false }
export const fields = [
  { key: 'genre', label: 'Genre', options: [...new Set(p2Games.flatMap(game => game.genres))].sort() },
  { key: 'platform', label: 'Platform', options: ['PC', 'PlayStation', 'Xbox', 'Nintendo'] },
  { key: 'mode', label: 'Game mode', options: [...new Set(p2Games.flatMap(game => [...game.modes, ...(game.multiplayer ?? [])]))].sort() },
] as const

export function budgetIsValid(value: unknown): value is string {
  return typeof value === 'string' && /^\d+(?:\.\d{0,2})?$/.test(value) && Number.isSafeInteger(Math.round(Number(value) * 100))
}

export function validatedPrefs(saved: Record<string, unknown> | null, desktop = false): P2Preferences {
  const result = { ...defaults }
  for (const { key, options } of fields) {
    const value = saved?.[key]
    if (typeof value === 'string' && options.some(option => option === value)) result[key] = value
  }
  if (typeof saved?.budget === 'string' && (desktop || budgetIsValid(saved.budget))) result.budget = saved.budget
  if (desktop) result.freeToPlay = saved?.freeToPlay === true || saved?.freeToPlay === '1'
  return result
}

export function matchP2Recommendations(prefs: P2Preferences, budget: number | null) {
  const { platform, genre, mode, freeToPlay } = prefs
  const selectedCount = [platform, genre, mode, freeToPlay, budget !== null].filter(Boolean).length
  const candidates = p2Games.filter(game => supportsP2Mode(game, platform, '')).map(game => {
    const platforms = game.platforms.filter(device => supportsP2Mode(game, device, mode) && (!platform || device === platform))
    const price = getP2Price(game, platform, undefined, platforms.length ? mode : '')
    // Halo's free multiplayer record does not cover the separately sold campaign.
    // https://support.halowaypoint.com/hc/en-us/articles/4408071328020-What-is-Halo-Infinite
    const paidCampaign = game.id === 'halo-infinite' && mode === 'Single-player'
    const detailPlatform = platform || price?.platform || platforms[0] || game.platforms[0]
    const missing: string[] = []
    if (mode && !platforms.length) missing.push(mode + ' is unconfirmed' + (platform ? ' on ' + platform : '') + '.')
    if (genre && !game.genres.includes(genre)) missing.push('Genre is ' + game.genres.join(' / ') + ' (wanted ' + genre + ').')
    if (freeToPlay && (!game.isFree || paidCampaign)) missing.push('Requires a paid game or campaign.')
    if (budget !== null && !price) missing.push('No verified CAD price for ' + (paidCampaign ? 'the campaign on ' : '') + detailPlatform + '.')
    else if (budget !== null && price && price.cents > budget) missing.push(formatCad(price.cents) + ' exceeds your ' + formatCad(budget) + ' budget.')
    return { game, price, rating: desktopRatingsForGame(game)[0], detailPlatform, missing }
  }).sort((a, b) => (b.rating?.count ?? 0) - (a.rating?.count ?? 0) || a.game.title.localeCompare(b.game.title, 'en'))
  return {
    primary: candidates.filter(item => !item.missing.length),
    partial: selectedCount > 1 ? candidates.filter(item => item.missing.length === 1) : [],
  }
}
