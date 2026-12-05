import type { P2Game } from './p2Catalog'
import type { Platform } from './types'

// Local co-op means two people sharing one device. LAN and online modes do not qualify.
const allPlatforms: readonly Platform[] = ['PC', 'PlayStation', 'Xbox', 'Nintendo']
const localCoop: Readonly<Record<string, readonly Platform[]>> = {
  'baldurs-gate-3': ['PC', 'PlayStation', 'Xbox'],
  'stardew-valley': allPlatforms,
  'terraria': ['PlayStation', 'Xbox', 'Nintendo'],
  'super-mario-odyssey': ['Nintendo'],
  'animal-crossing-new-horizons': ['Nintendo'],
  'portal-2': allPlatforms,
  'it-takes-two': allPlatforms,
  'overcooked-2': allPlatforms,
  'ea-sports-fc-25': allPlatforms,
  'nba-2k25': ['PC', 'Xbox'],
}

// Store/publisher records for differences from the game-level catalogue:
// https://store.steampowered.com/app/105600/ (PC has no shared-screen co-op)
// https://terraria.org/news/terraria-1-3-1-now-available-for-playstation-4-xbox-one
// https://terraria.wiki.gg/wiki/Console_version_history#1.0.1168.9
// https://store.steampowered.com/app/2878980/ and https://www.xbox.com/games/store/9PL2XQ4GF10R
// https://www.nintendo.com/en-ca/store/products/sid-meiers-civilization-vi-switch/
export function supportsP2Mode(game: P2Game, platform: string, mode: string): boolean {
  return game.platforms.some(device => {
    if (platform && platform !== device) return false
    if (!mode) return true
    // https://www.playstation.com/en-ca/games/helldivers-2/community-and-support/
    if (game.id === 'helldivers-2' && mode === 'Single-player') return false
    if (mode === 'Local co-op') return localCoop[game.id]?.includes(device) ?? false
    if (game.id === 'civilization-6' && device === 'Nintendo' && mode.startsWith('Online ')) return false
    if (game.id === 'portal-2' && device === 'PlayStation' && mode === 'Online co-op') return false
    return [...game.modes, ...(game.multiplayer ?? [])].includes(mode)
  })
}
