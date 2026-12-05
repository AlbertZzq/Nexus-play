import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'
import { p2Games, p2Guides } from './p2Catalog'
import { desktopGuides, desktopGuidesForGame, desktopRatingsForGame } from './p2DesktopContent'

describe('verified standalone desktop catalogue', () => {
  it('gives every game three different articles, separate from its directory', () => {
    expect(p2Games).toHaveLength(36)
    expect(new Set(desktopGuides.map(guide => guide.url)).size).toBe(desktopGuides.length)
    expect(new Set(desktopGuides.map(guide => guide.id)).size).toBe(desktopGuides.length)
    for (const game of p2Games) {
      const articles = desktopGuidesForGame(game.id)
      expect(articles, game.title).toHaveLength(3)
      for (const article of articles) {
        expect(article.url).toMatch(/^https:\/\//)
        expect(article.url).not.toBe(game.guideHubUrl)
        expect(article.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect([article.source, article.title, article.summary, article.type, article.author, article.platform].every(Boolean)).toBe(true)
      }
    }
  })

  it('keeps legacy data isolated and hides the Animal Crossing index from selected articles', () => {
    const group = 'animal-crossing-new-horizons'
    const previous = p2Guides.filter(guide => guide.gameId === group)
    expect(previous).toHaveLength(1)
    expect(desktopGuidesForGame(group).map(guide => guide.url)).not.toContain(previous[0].url)
    expect(p2Games.find(game => game.id === 'elden-ring')?.ratings).toHaveLength(2)
  })

  it('filters the desktop directory using its own categories and direct articles', () => {
    renderApp(['/guides?game=animal-crossing-new-horizons&type=Fishing'])
    expect(screen.getByRole('status')).toHaveTextContent('1 game · 1 selected guide')
    expect(screen.getByRole('link', { name: /Fishing tips for island residents/ })).toHaveAttribute('href', 'https://play.nintendo.com/news-tips/tips-tricks/fishing-new-horizons-tips-and-tricks/')
    expect(screen.getByRole('link', { name: 'Browse more guides ↗' })).toHaveAttribute('href', 'https://www.ign.com/wikis/animal-crossing-new-horizons')
    expect(screen.getByText(/108 guides across 36 games/)).toBeVisible()
  })

  it('uses native rating scales and pairs ranked counts with the exact source and device', () => {
    for (const game of p2Games) {
      const ratings = desktopRatingsForGame(game)
      expect(ratings.length, game.title).toBeGreaterThan(0)
      expect(ratings.length).toBeLessThanOrEqual(5)
      expect(new Set(ratings.map(r => r.url)).size).toBe(ratings.length)
      expect(ratings.map(r => r.count)).toEqual(ratings.map(r => r.count).sort((a, b) => b - a))
      for (const rating of ratings) {
        expect(Number.isSafeInteger(rating.count) && rating.count > 0).toBe(true)
        expect(rating.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(rating.score).toBeGreaterThan(0)
        expect(rating.score).toBeLessThanOrEqual(rating.scale === 'percent' ? 100 : 10)
        const url = new URL(rating.url)
        if (rating.source === 'Steam') {
          expect(rating.platform).toBe('PC')
          expect(rating.scope).toContain('English-language')
          expect(rating.scale).toBe('percent')
        } else if (rating.source === 'Metacritic User Score') {
          expect(url.searchParams.get('platform')).toBe(rating.platform.toLowerCase().replaceAll(' ', '-'))
          expect(rating.scale).toBe('ten')
        } else {
          expect(rating.source).toBe('Nintendo Life')
          expect(rating.platform).toBe('Nintendo Switch')
          expect(rating.scale).toBe('ten')
        }
      }
    }
  })
})
