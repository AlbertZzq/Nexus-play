import { afterEach, expect, it, vi } from 'vitest'
import { releaseWindow } from './p1Releases'
import { calendarStatus } from './p1Calendar'
import { releaseStatus } from '../data/p1GameFacts'
import { p1Catalog } from '../data/p1Catalog'
import { readP1ListPosition, rememberP1ListPosition, safeP1ListReturn } from './p1ListReturn'

afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear() })

it('keeps Home, Calendar and details on the local calendar day when UTC has advanced', () => {
  const evening = new Date('2026-11-30T07:30:00Z')
  vi.spyOn(evening, 'getFullYear').mockReturnValue(2026)
  vi.spyOn(evening, 'getMonth').mockReturnValue(10)
  vi.spyOn(evening, 'getDate').mockReturnValue(29)
  expect(releaseWindow(evening)).toMatchObject({ today: '2026-11-29', upcomingStart: '2026-11-30', end: '2027-02-28' })
  expect(calendarStatus('2026-11-30', evening)).toBe('Upcoming')
  expect(releaseStatus({ ...p1Catalog[0], releaseDate: '2026-11-30' }, evening)).toBe('Upcoming')
})

it('accepts only the two internal catalogue routes as a return destination', () => {
  for (const invalid of ['https://example.com', '//example.com/games', '/games\\elsewhere', '/games#anchor', '/games?q=%ZZ', '/games/elden-ring', '/compare']) {
    expect(safeP1ListReturn(invalid, '/release-games')).toBe('/release-games')
  }
  expect(safeP1ListReturn('/games?q=Hades&platform=PC')).toBe('/games?q=Hades&platform=PC')
  expect(safeP1ListReturn('/release-games?view=all&q=a')).toBe('/release-games?view=all&q=a')
})

it('restores a saved position only for the exact list and tolerates malformed stored data', () => {
  rememberP1ListPosition('/release-games?q=a&platform=PC', 680)
  expect(readP1ListPosition('/release-games?q=a&platform=PC')).toBe(680)
  expect(readP1ListPosition('/release-games?q=Hela')).toBeUndefined()
  sessionStorage.setItem('p1:list-position', '{broken')
  expect(readP1ListPosition('/release-games?q=a&platform=PC')).toBeUndefined()
})
