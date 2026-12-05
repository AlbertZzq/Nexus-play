import type { P2Game } from './p2Catalog'

// Featured catalogue copy describes the play loop and the audience for it.
export const featuredDescriptions: Record<string, string> = {
  'baldurs-gate-3': 'Travel with a party through the Forgotten Realms, talk your way past trouble, or position each companion for a turn-based fight. If you enjoy trying a different spell or a different answer to see what changes, the quests leave room for both.',
  'elden-ring': 'Ride across the Lands Between, explore dungeons, and change weapons or spells when a boss stops your progress. If you enjoy reading attack patterns and trying a different build after a defeat, the next attempt gives you room to experiment.',
  'cyberpunk-2077': 'Take contracts in Night City and use cyberware, hacking or gunplay to get through each job. Players who like choosing their approach and following character-driven side stories will find plenty to do between main missions.',
  'stardew-valley': 'Plant and water crops, then spend the rest of the day fishing, mining or getting to know your neighbours. It suits players who like planning a short daily routine and deciding for themselves when to expand.',
  terraria: 'Dig for ore, build shelter and craft equipment for the next boss in a world you can reshape block by block. If you like setting your own building projects between combat challenges, both pursuits feed into the same adventure.',
  'counter-strike-2': 'Buy equipment at the start of a round, coordinate with your team and fight over a bomb site. It suits players who enjoy learning maps and making a limited equipment budget count across several rounds.',
  'helldivers-2': 'Drop onto a hostile planet, call in stratagems and finish objectives before your squad extracts. Players who enjoy coordinating under pressure will have to watch both the enemy and their teammates’ lines of fire.',
}
const connections: { ids: string[]; reason: string }[] = [
  { ids: ['elden-ring', 'hollow-knight', 'dead-cells'], reason: 'Learn boss attack patterns and time your movement to find an opening.' },
  { ids: ['elden-ring', 'cyberpunk-2077', 'zelda-tears-of-the-kingdom', 'marvels-spider-man'], reason: 'Leave the main objective to explore an open world at your own pace.' },
  { ids: ['cyberpunk-2077', 'disco-elysium', 'baldurs-gate-3'], reason: 'Build a character whose skills and dialogue choices shape encounters.' },
  { ids: ['terraria', 'subnautica'], reason: 'Gather raw materials to craft equipment and build a base for longer expeditions.' },
  { ids: ['terraria', 'stardew-valley'], reason: 'Head underground for materials you can use to improve your equipment.' },
  { ids: ['stardew-valley', 'animal-crossing-new-horizons'], reason: 'Set your own daily routine around fishing and getting to know your neighbours.' },
  { ids: ['the-sims-4', 'animal-crossing-new-horizons'], reason: 'Design and furnish homes as part of everyday life.' },
  { ids: ['cities-skylines', 'civilization-6'], reason: 'Decide where a city should expand and which infrastructure to build first.' },
  { ids: ['xcom-2', 'baldurs-gate-3'], reason: 'Position party members individually and plan combat one turn at a time.' },
  { ids: ['counter-strike-2', 'halo-infinite'], reason: 'Coordinate with teammates in objective-based first-person multiplayer matches.' },
  { ids: ['helldivers-2', 'halo-infinite'], reason: 'Fight through sci-fi missions alongside other players in online co-op.' },
  { ids: ['portal-2', 'it-takes-two'], reason: 'Solve puzzles with a partner who has a different part of the solution.' },
  { ids: ['it-takes-two', 'overcooked-2'], reason: 'Split tasks with a co-op partner and coordinate when to act.' },
  { ids: ['slay-the-spire', 'balatro'], reason: 'Adapt your deck to the cards and upgrades offered during each run.' },
  { ids: ['hades', 'dead-cells', 'slay-the-spire'], reason: 'Start fresh runs and adapt your build to the upgrades you find.' },
  { ids: ['tekken-8', 'street-fighter-6'], reason: 'Learn a fighter’s moves and practise punishing an opponent’s mistakes in a duel.' },
  { ids: ['forza-horizon-5', 'f1-24'], reason: 'Learn a racing line and adjust your braking to improve your next lap.' },
  { ids: ['nba-2k25', 'ea-sports-fc-25'], reason: 'Build a sports team and take it into matches against an opponent.' },
  { ids: ['celeste', 'hollow-knight', 'dead-cells'], reason: 'Time jumps and dashes to navigate tightly spaced 2D hazards.' },
  { ids: ['god-of-war', 'resident-evil-4'], reason: 'Fight from an over-the-shoulder view and visit merchants to upgrade your weapons between encounters.' },
  { ids: ['god-of-war', 'zelda-tears-of-the-kingdom'], reason: 'Alternate combat encounters with environmental puzzles as you explore.' },
  { ids: ['super-mario-odyssey', 'zelda-tears-of-the-kingdom'], reason: 'Experiment with movement abilities to reach hidden collectibles.' },
]
export function editorialSimilar(game: P2Game, catalogue: readonly P2Game[]) {
  const reasons = new Map<string, string>()
  for (const connection of connections) {
    if (connection.ids.includes(game.id)) {
      for (const id of connection.ids) if (id !== game.id && !reasons.has(id)) reasons.set(id, connection.reason)
    }
  }
  return [...reasons].flatMap(([id, reason]) => {
    const item = catalogue.find(candidate => candidate.id === id)
    return item ? [{ item, shared: [reason] }] : []
  }).slice(0, 4)
}
