import type { P2Game, P2Rating } from './p2Catalog'
import { desktopGuides } from './p2DesktopGuides'
import { desktopRatingSnapshots } from './p2DesktopRatings'

export { desktopGuides }

export function desktopGuidesForGame(gameId: string) {
  return desktopGuides.filter(guide => guide.gameId === gameId)
}

export function desktopRatingsForGame(game: P2Game): readonly P2Rating[] {
  return desktopRatingSnapshots[game.id] ?? []
}
