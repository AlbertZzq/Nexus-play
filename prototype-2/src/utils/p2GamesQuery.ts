import { p2Games, p2Genres } from '../data/p2Catalog'
import type { Platform } from '../data/types'
import { supportsP2Mode } from '../data/p2PlatformModes'

export const p2Platforms: readonly Platform[] = ['PC', 'PlayStation', 'Xbox', 'Nintendo']
export const p2Modes = ['Single-player', 'Multiplayer', 'Online co-op', 'Local co-op', 'Local versus', 'Online PvP'] as const

export function parseGamesQuery(params: URLSearchParams, desktop = false) {
  const q = (params.get('q') ?? '').trim()
  const genre = p2Genres.includes(params.get('genre') ?? '') ? params.get('genre')! : ''
  const platform: Platform | '' = p2Platforms.includes(params.get('platform') as Platform) ? params.get('platform') as Platform : ''
  const mode = p2Modes.find(value => value === params.get('mode')) ?? ''
  const rawSort = params.get('sort')
  const sort: 'reviews' | 'name' | 'price-asc' | 'price-desc' = rawSort === 'name' || (desktop && (rawSort === 'price-asc' || rawSort === 'price-desc')) ? rawSort : 'reviews'
  const view = params.get('view') === 'list' ? 'list' : 'grid'
  const values: Record<string, string> = { q, genre, platform, mode, sort, view }
  const canonical = new URLSearchParams()
  const ignored: string[] = []
  for (const [key, value] of params) {
    if (!(key in values) || canonical.has(key)) continue
    if (value && (key === 'q' || value === values[key])) canonical.set(key, values[key])
    else if (value) ignored.push(`${key} “${value}”`)
  }
  return { q, genre, platform, mode, sort, view, canonical, ignored }
}

export function filterP2Games({ q, genre, platform, mode }: ReturnType<typeof parseGamesQuery>, desktop = false) {
  const title = q.toLowerCase()
  return p2Games.filter(game =>
    (!title || game.title.toLowerCase().includes(title)) &&
    (!genre || game.genres.includes(genre)) &&
    (!platform || game.platforms.includes(platform)) &&
    (!mode || (desktop ? supportsP2Mode(game, platform, mode) : [...game.modes, ...(game.multiplayer ?? [])].includes(mode))))
}
