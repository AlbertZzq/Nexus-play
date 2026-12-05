import type { Media, NewsCategory } from './types'
import { p1Catalog } from './p1Catalog'
export interface P1NewsStory {
  id: string; title: string; category: NewsCategory; summary: string; image: Media
  source: string; sourceUrl: string; publishedAt: string | null; updatedAt: string | null
  releaseDate: string | null; gameIds: string[]; sourceKind: 'article' | 'official-page'
}
function story(id: string, gameId: string, title: string, summary: string, source: string, sourceUrl: string, publishedAt: string | null, sourceKind: P1NewsStory['sourceKind'] = 'article', category: NewsCategory = 'Releases'): P1NewsStory {
  const game = p1Catalog.find(game => game.id === gameId)!
  return { id, title, summary, source, sourceUrl, publishedAt, sourceKind, category, updatedAt: null, releaseDate: game.releaseDate, gameIds: [gameId], image: game.screenshots[0] ?? game.cover }
}
// Publication dates verified independently; see docs/p1-content-source-audit.md.
export const p1Newsroom: readonly P1NewsStory[] = [
  story('news-mw4-launch', 'modern-warfare-4', 'Modern Warfare 4 details its campaign, multiplayer maps and DMZ', 'The launch briefing lists 20 multiplayer maps, including the modular Kill Block training facility, and explains how DMZ runs end with a decision to extract or risk the equipment you carry.', 'Call of Duty', 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-live-worldwide-now', '2026-10-23T12:00:00-07:00'),
  story('news-control-resonant', 'control-resonant', 'CONTROL Resonant: inside the genre mix', 'Dylan Faden’s shift to melee combat brings separate upgrade paths for weapon forms, while defeating a Resonant Entity makes its area of warped Manhattan more dangerous.', 'Xbox Wire', 'https://news.xbox.com/en-us/2026/09/23/control-resonant-launch-genre-details/', '2026-09-23T13:00:00Z'),
  story('news-halloween-launch', 'halloween-the-game', 'Halloween: launch and early access explained', 'The Haddonfield horror game launches with four multiplayer maps and a civilian Perk Card system; IllFonic separates September 4 Deluxe early access from the September 8 general release.', 'Halloween: The Game', 'https://halloweengame.com/news/halloween-the-game-launch-and-early-access/', '2026-09-03'),
  story('news-fatal-fury-switch2', 'fatal-fury-city-of-the-wolves', 'Fatal Fury: Switch 2 edition briefing', 'The Switch 2 version brings South Town’s REV-meter fights to handheld play, with Smart inputs for simplified specials or traditional Arcade commands; the physical release is a separate event.', 'SNK', 'https://www.snk-corp.co.jp/us/press/2026/fatal-fury-city-of-the-wolves-now-available-on-nintendo-switch-2-take-the-heat-of-battle-anywhere-anytime/', null),
  story('news-star-wars-racer', 'star-wars-galactic-racer', 'Star Wars: Galactic Racer launches on PC and consoles', 'The Outer Rim racing campaign links events into tours: too many crashes end a run, but some perks and unlocks carry into the next attempt.', 'Star Wars: Galactic Racer', 'https://starwarsgalacticracer.com/news/star-wars-galactic-racer-is-out-now/', '2026-10-06T09:34:02Z'),
  story('news-eternia-remaster-tools', 'tales-of-eternia-remastered', 'Tales of Eternia Remastered adds encounter toggles and battle retries', 'The two-world RPG keeps its original adventure but adds destination icons, optional random encounters and Battle Retry, letting players spend more time on the story or practise a difficult fight.', 'Bandai Namco', 'https://en.bandainamcoent.eu/tales-of/news/everything-new-tales-of-eternia-remastered-coming-october-16', '2026-10-08', 'article', 'Updates'),
  story('news-star-wars-vehicles', 'star-wars-galactic-racer', 'Galactic Racer vehicle lessons explain the tradeoff between speed and control', 'Podracers lose speed when airbraking into tight turns, while speeder bikes trade control for a Kinetic Burst; the official lessons show why choosing a craft changes a racing line.', 'StarWars.com', 'https://www.starwars.com/news/star-wars-galactic-racer-vehicle-guide', null, 'article', 'Updates'),
  story('news-dq-restoration', 'dragon-quest-monsters-the-withered-world', 'Dragon Quest Monsters reveals how the Waterwing Can restores the land', 'Bianca and Nera can revive withered roots to create travel, healing and monster-synthesis points, linking their monster-raising journey to restoring the regions around Witherwood.', 'Square Enix', 'https://www.square-enix.com/asia/newsportal/en/topics/dragonquest-monsters4/post05.html', '2026-08-21', 'article', 'Updates'),
  story('news-fire-emblem-tournament', 'fire-emblem-fortunes-weave', 'Fire Emblem: Fortune’s Weave introduces four tournament protagonists', 'Nintendo outlines a wish-granting tournament with four distinct stories, plus limited preparation time for training, recruiting and expeditions before turn-based tactical battles.', 'Nintendo', 'https://www.nintendo.com/hk/topics/article/6TmiV6zUXU8YEQzNj5NvgQ', '2026-06-09', 'article', 'Updates'),
]
export function selectP1News(now = new Date()): P1NewsStory[] {
  return p1Newsroom.filter(story => story.publishedAt !== null && new Date(story.publishedAt).getTime() <= now.getTime())
    .sort((a, b) => new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime() || a.id.localeCompare(b.id))
}
