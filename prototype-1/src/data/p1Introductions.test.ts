import { expect, it } from 'vitest'
import { p1Catalog } from './p1Catalog'
import { p2Games } from './p1SharedCatalog'
import { introductionFor } from './p1Introductions'

it('covers every reachable game edition with specific short and full introductions', () => {
  const records = [
    ...p1Catalog.map(game => ({ game, edition: 'release' as const })),
    ...p2Games.map(game => ({ game, edition: 'shared' as const })),
  ]
  expect(records).toHaveLength(73)
  const editions = new Set<string>()
  for (const { game, edition } of records) {
    const introduction = introductionFor(game.id, edition)
    expect(introduction, game.title).toBeDefined()
    expect(introduction.overview.join(' ').length, game.title).toBeGreaterThan(130)
    expect(introduction.source.url, game.title).toMatch(/^https:\/\//)
    expect(introduction.overview.join(' ')).not.toMatch(/lorem ipsum|description coming soon/i)
    const short = 'cardBlurb' in game ? game.cardBlurb : game.description
    expect(short.length, game.title).toBeGreaterThan(40)
    editions.add(introduction.key)
  }
  expect(editions.size).toBe(60)
})

it('reuses copy across the same edition and separates the Spider-Man editions', () => {
  for (const game of p2Games) {
    const release = p1Catalog.find(item => item.id === game.id)
    if (release && game.id !== 'marvels-spider-man') {
      expect(game.cardBlurb).toBe(release.description)
      expect(game.description).toBe(introductionFor(game.id).overview.join('\n\n'))
    }
  }
  expect(introductionFor('marvels-spider-man', 'shared')).not.toEqual(introductionFor('marvels-spider-man'))
  expect(introductionFor('marvels-spider-man', 'shared').overview.join(' ')).toContain('Remastered')
})

it('gives GTA a two-sentence spotlight and two fuller paragraphs about Leonida', () => {
  const gta = introductionFor('grand-theft-auto-vi')
  expect(gta.spotlight?.match(/[.!?](?:\s|$)/g)).toHaveLength(2)
  expect(gta.overview).toHaveLength(2)
  const full = gta.overview.join(' ')
  expect(full.split(/\s+/).length).toBeGreaterThanOrEqual(80)
  expect(full.split(/\s+/).length).toBeLessThanOrEqual(120)
  for (const word of ['Jason', 'Lucia', 'Vice City', 'Leonida Keys', 'Grassrivers']) expect(full).toContain(word)
})

it('keeps the original PS4 game out of PC filters without changing Remastered', () => {
  const original = p1Catalog.find(game => game.id === 'marvels-spider-man')!
  const remaster = p2Games.find(game => game.id === 'marvels-spider-man')!
  expect(original.platforms).toEqual(['PlayStation'])
  expect(original.cover.alt).not.toContain('Remastered')
  expect(original.screenshots.every(image => !image.alt.includes('Remastered'))).toBe(true)
  expect(remaster.platforms).toContain('PC')
  expect(remaster.title).toContain('Remastered')
})
