import { expect, it } from 'vitest'
import { p1Catalog } from './p1Catalog'
import { p1GuideLibrary, prepGuides, releasedGuides } from './p1GuideLibrary'

const practicalIds = ['guide-stardew-first-week', 'guide-elden-ring-starting-class']

it('adds two internal practical guides while preserving the three existing articles', () => {
  expect(p1GuideLibrary).toHaveLength(5)
  expect(releasedGuides.map(guide => guide.id)).toEqual([
    'guide-star-wars-start', 'guide-fatal-fury-beginner', ...practicalIds,
  ])
  expect(prepGuides.map(guide => guide.id)).toEqual(['guide-gta-vi-prep'])
  expect(releasedGuides.slice(0, 3)).toHaveLength(3)
})

it.each([
  [practicalIds[0], 'stardew-valley', 'Spend wisely in your first Stardew Valley week', '2026-11-29'],
  [practicalIds[1], 'elden-ring', 'Choose your Elden Ring starting class', '2026-11-22'],
])('provides usable card data and a complete article for %s', (id, gameId, title, updatedDate) => {
  const guide = p1GuideLibrary.find(item => item.id === id)!
  expect(guide).toBeDefined()
  expect(guide).toMatchObject({ gameId, title, kind: 'guide', difficulty: 'Beginner', updatedDate })
  expect(guide.summary.length).toBeGreaterThan(60)
  expect(guide.body[0].length).toBeGreaterThan(100)
  expect(guide.goal.length).toBeGreaterThan(60)
  expect(guide.sections).toHaveLength(3)
  guide.sections.forEach((section, index) => {
    expect(section.title).toMatch(new RegExp(`^${index + 1}\\.`))
    expect(section.steps.length).toBeGreaterThanOrEqual(3)
    expect(section.steps.some(step => step.startsWith('Progress check:'))).toBe(true)
  })
  expect(guide.cautions.length).toBeGreaterThanOrEqual(2)
  const game = p1Catalog.find(item => item.id === gameId)!
  expect(game).toBeDefined()
  const images = guide.sections.flatMap(section => section.media ? [section.media] : [])
  expect(images).toHaveLength(1)
  expect([game.cover, ...game.screenshots].some(image => image.src === images[0].src)).toBe(true)
  expect(guide.sections.find(section => section.media)?.caption).toContain('Catalogue artwork')
  expect(guide.sources.length).toBeGreaterThanOrEqual(2)
  guide.sources.forEach(source => expect(new URL(source.url).protocol).toBe('https:'))
})

it('makes the Stardew budget actionable without giving Meadowlands free parsnip seeds', () => {
  const guide = p1GuideLibrary.find(item => item.id === practicalIds[0])!
  expect(guide).toBeDefined()
  const copy = [...guide.body, ...guide.sections.flatMap(section => section.steps), ...guide.cautions].join(' ')
  const opening = guide.body[0].split(/[.!?]/)[0]
  expect(opening).toMatch(/^Use the free Parsnip Seeds first/i)
  expect(opening).toMatch(/buy[^;]*few extra seeds[^;]*water/i)
  expect(opening).toMatch(/save[^;]*gold/i)
  expect(guide.body[0]).toMatch(/15 Parsnip Seeds; Meadowlands[^.]*15 hay[^.]*two chickens[^.]*instead/)
  expect(copy.match(/\b200g\b/g)).toHaveLength(1)
  expect(copy).toContain('10 seeds')
  expect(copy).toContain('20g')
  expect(copy).toContain('editorial spending cap')
  expect(copy).toMatch(/Meadowlands[^.]*hay[^.]*chickens[^.]*instead/)
  expect(copy).toContain('four days')
  expect(copy).toContain('2,000g')
  expect(guide.sources.some(source => source.url === 'https://stardewvalleywiki.com/Parsnip_Seeds')).toBe(true)
})

it('compares three base-game class choices without promising a permanent build or optimal stats', () => {
  const guide = p1GuideLibrary.find(item => item.id === practicalIds[1])!
  expect(guide).toBeDefined()
  const copy = [...guide.body, ...guide.sections.flatMap(section => section.steps), ...guide.cautions].join(' ')
  for (const option of ['Vagabond', 'Samurai', 'Astrologer']) expect(copy).toContain(option)
  expect(copy).toContain('base-game')
  expect(copy).toContain('does not lock')
  expect(copy).toContain('no DLC is required')
  expect(copy).not.toMatch(/only ten classes|all ten classes|guaranteed win|optimal stats|respec/i)
  for (const character of ['vagabond', 'samurai', 'astrologer']) {
    expect(guide.sources.some(source => source.url === `https://en.bandainamcoent.eu/elden-ring/elden-ring/characters/${character}`)).toBe(true)
  }
})
