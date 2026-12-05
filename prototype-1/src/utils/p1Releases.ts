import type { Game, Platform, ReleaseEvent } from '../data/types'
export type ReleaseFilters = { platform: Platform | ''; month: string }
export type ReleaseEntry = { game: Game; events: ReleaseEvent[] }
export function releaseWindow(now: Date) {
  const shift = (months: number) => {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() + months, 1))
    const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
    date.setUTCDate(Math.min(now.getDate(), last))
    return date.toISOString().slice(0, 10)
  }
  const tomorrow = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + 1))
  return { start: shift(-2), today: shift(0), upcomingStart: tomorrow.toISOString().slice(0, 10), end: shift(3) }
}
export function selectReleaseEntries(games: readonly Game[], section: 'recent' | 'upcoming', now: Date, filters: ReleaseFilters = { platform: '', month: '' }): ReleaseEntry[] {
  const { start, today, end } = releaseWindow(now)
  return games.flatMap(game => {
    const events = (game.releaseInfo?.events ?? []).filter(event => event.date !== null
      && (section === 'recent' ? event.date >= start && event.date <= today : event.date > today && event.date <= end)
      && (!filters.platform || event.platforms.includes(filters.platform))
      && (!filters.month || event.date.startsWith(filters.month)))
    return events.length ? [{ game, events }] : []
  }).sort((a, b) => {
    const aDate = a.events.map(event => event.date!).sort()[section === 'recent' ? a.events.length - 1 : 0]
    const bDate = b.events.map(event => event.date!).sort()[section === 'recent' ? b.events.length - 1 : 0]
    return (section === 'recent' ? bDate.localeCompare(aDate) : aDate.localeCompare(bDate)) || a.game.title.localeCompare(b.game.title)
  })
}

export function releaseMonths(entries: readonly ReleaseEntry[]): string[] {
  return [...new Set(entries.flatMap(entry => entry.events.flatMap(event => event.date ? [event.date.slice(0, 7)] : [])))].sort()
}
export function releaseDetailPath(game: Pick<Game, 'slug'>, platform: Platform | '' = '') {
  return '/release-games/' + game.slug + (platform ? '?' + new URLSearchParams({ platform }) : '')
}
