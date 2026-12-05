import type { Game, Platform } from '../data/types'
import { releaseWindow } from './p1Releases'

export function calendarEvents(game: Game, platform: Platform | '' = '') {
  return (game.releaseInfo?.events ?? []).filter(event => event.kind !== 'Early access' && (!platform || event.platforms.includes(platform)))
}
export function calendarDate(game: Game, platform: Platform | '' = ''): string | null {
  if (!platform) return game.releaseDate
  return calendarEvents(game, platform).flatMap(event => event.date ? [event.date] : []).sort()[0] ?? null
}
export function calendarStatus(date: string | null, now = new Date()): 'Released' | 'Upcoming' | 'Date TBA' {
  return !date ? 'Date TBA' : date <= releaseWindow(now).today ? 'Released' : 'Upcoming'
}
