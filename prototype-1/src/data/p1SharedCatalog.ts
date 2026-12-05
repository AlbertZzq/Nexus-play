import { p2Games as baseGames } from '../../../prototype-2/src/data/p2Catalog'
import { p1Catalog } from './p1Catalog'
import { introductionFor } from './p1Introductions'
export * from '../../../prototype-2/src/data/p2Catalog'

// P1-only adapter: shared page logic sees editorial copy without mutating P2 records.
export const p2Games = baseGames.map(game => {
  const introduction = introductionFor(game.id, 'shared')
  const release = game.id === 'marvels-spider-man' ? undefined : p1Catalog.find(item => item.id === game.id)
  return { ...game, cardBlurb: introduction.short ?? release?.description ?? game.cardBlurb, description: introduction.overview.join('\n\n') }
})
export const p2ById = new Map(p2Games.map(game => [game.id, game]))
export const p2BySlug = new Map(p2Games.map(game => [game.slug, game]))
