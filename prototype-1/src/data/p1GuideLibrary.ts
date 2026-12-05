import type { Guide, Media } from './types'
import { p1Catalog } from './p1Catalog'

export interface P1Guide extends Guide {
  kind: 'guide' | 'prep'
  goal: string
  sections: { title: string; steps: string[]; media?: Media; caption?: string }[]
  cautions: string[]
  sources: { title: string; url: string }[]
}

// Editorial practice sequences grounded in the sources linked in each article.
// Existing unsupported short entries are omitted rather than presented as walkthroughs.
export const releasedGuides: readonly P1Guide[] = [
  {
    id: 'guide-star-wars-start', gameId: 'star-wars-galactic-racer',
    title: 'Start strong in the Galactic League', type: 'Beginner', difficulty: 'Beginner', updatedDate: '2026-11-20', kind: 'guide',
    summary: 'In STAR WARS: Galactic Racer, choose a repulsorcraft and prepare a first tour without confusing handling, upgrades and crash risk.',
    body: ['Galactic Racer is built around high-stakes runs in the lawless Outer Rim. This practice sequence uses the official vehicle lessons and launch briefing; it is not a tested fastest-route build.'],
    goal: 'Finish a first learning tour knowing your vehicle’s cornering tradeoff, how to fit parts and what to review after a crash.',
    sections: [
      { title: '1. Choose a handling tradeoff', steps: [
        'Watch the official Under the Hood vehicle lessons linked below before choosing a craft. Compare handling with durability rather than selecting on speed alone.',
        'Skim speeders use Knife Edge for sharp corners but accelerate slowly. Speeder bikes offer Kinetic Burst speed at the cost of control and have little armor.',
        'If choosing a podracer, practise a tight corner with its airbrake and notice the speed loss. Repeat the corner to find a balance you can control; this is a learning exercise, not a prescribed racing line.',
      ], media: { src: '/assets/star-wars-galactic-racer-scene-1.jpg', alt: 'STAR WARS: Galactic Racer official gameplay image', kind: 'official' }, caption: 'Official game image · vehicle behavior is explained in the linked Under the Hood lessons.' },
      { title: '2. Prepare in the paddock', steps: [
        'Visit Hibi’s workshop in the planetary paddock. Inspect parts earned through runs or available to buy, including their stat boosts and abilities.',
        'Fit parts that support the handling problem you identified. For a useful comparison, change one choice at a time and note the result on your next attempt.',
        'In Campaign, read the available event choices before continuing the tour. The official briefing confirms branching events and different unlocks; it does not prescribe a single best route.',
      ] },
      { title: '3. Review the run before restarting', steps: [
        'Treat repeated crashes as a tour risk: too many crashes end the tour. When a tour ends, regroup and inspect your available options before beginning again.',
        'Check which perks and unlocks carried forward. The official briefing confirms some persist; it does not say every upgrade survives.',
        'Choose one focus for the next attempt, such as keeping a difficult corner under control. Compare that result before making another vehicle or parts change.',
      ] },
    ],
    cautions: ['Button mappings depend on your platform and settings; use the in-game controls rather than assuming a universal input.', 'This is a beginner practice plan. No guaranteed wins, optimal parts, unlock order or exact crash allowance are claimed.'],
    sources: [
      { title: 'StarWars.com · Under the Hood vehicle lessons (September 29, 2026)', url: 'https://www.starwars.com/news/star-wars-galactic-racer-vehicle-guide' },
      { title: 'StarWars.com · Launch briefing, paddocks and runs (October 6, 2026)', url: 'https://www.starwars.com/news/star-wars-galactic-racer' },
    ],
  },
  {
    id: 'guide-fatal-fury-beginner', gameId: 'fatal-fury-city-of-the-wolves',
    title: 'Learn the REV system before you queue', type: 'Beginner', difficulty: 'Beginner', updatedDate: '2026-11-20', kind: 'guide',
    summary: 'Practise Fatal Fury’s REV actions, recognise overheating and choose a control style before your first unranked match.',
    body: ['Use SNK’s official web manual alongside the in-game tutorial. The sequence below is an editorial practice plan, with no character-specific combo or patch-dependent damage claims.'],
    goal: 'Recognize REV overheating and choose a comfortable control style before entering a match that affects your rank.',
    sections: [
      { title: '1. Learn in Practice first', steps: [
        'Open Battle Coliseum, then Practice and Tutorial to work through basic controls and game mechanics.',
        'Choose Smart for button-based specials and auto-combos, or Arcade for command inputs. Test the same character in Training and keep the style whose inputs you can repeat reliably.',
        'Use your platform’s control screen or button configuration. The web manual illustrates default PS5 inputs; those labels are not a Switch 2 button guide.',
      ], media: { src: '/assets/fatal-fury-city-of-the-wolves-scene-1.jpg', alt: 'FATAL FURY City of the Wolves official Switch 2 gameplay image', kind: 'official' }, caption: 'Official Switch 2 game image · consult your platform’s controls for button labels.' },
      { title: '2. Observe the REV meter', steps: [
        'In Training, perform a REV action described in the tutorial and watch the REV meter. Ordinary blocking also raises it.',
        'Observe what happens when it fills: overheat disables REV actions. While overheated, blocking reduces the guard gauge and a depleted guard gauge causes guard crush.',
        'Watch it return to zero to end overheat. SNK says approaching the opponent and landing hits speeds cooling; practise recognizing the state before relying on another REV action.',
        'Check whether S.P.G. is active before trying a REV Blow: it requires that active state. Do not confuse S.P.G., the REV meter and the power gauge.',
      ] },
      { title: '3. Make the first online match unranked', steps: [
        'Return to Battle Coliseum and choose Casual Match when you want online practice without rank or score changes. Ranked Match affects both.',
        'Use a single learning objective, such as noticing an overheat before attempting another REV action. Winning is not the measurement for this exercise.',
        'After the match, return to Practice to repeat the situation that caused trouble. Review the current in-game News for version changes before following older character advice.',
      ] },
    ],
    cautions: ['Character moves and balance can change with updates; use current move lists for specific commands.', 'Manual menu and feature availability may vary by version. Follow the labels in your installed edition; no cross-platform button equivalence is assumed.'],
    sources: [
      { title: 'SNK web manual · Mode Select and Practice', url: 'https://www.snk-corp.co.jp/webmanual/fatalfury-cotw/mainmenu/?lang=en-US' },
      { title: 'SNK web manual · Control styles, gauges and battle mechanics', url: 'https://www.snk-corp.co.jp/webmanual/fatalfury-cotw/battle/?lang=en-US' },
    ],
  },
  {
    id: 'guide-stardew-first-week', gameId: 'stardew-valley',
    title: 'Spend wisely in your first Stardew Valley week', type: 'Farming', difficulty: 'Beginner', updatedDate: '2026-11-29', kind: 'guide',
    summary: 'Start with a manageable crop bed, cap optional seed purchases and choose a useful savings goal before your first week ends.',
    body: ['Use the free Parsnip Seeds first; buy only a few extra seeds if you can water them, and save the rest of your gold. Most farms receive 15 Parsnip Seeds; Meadowlands starts with 15 hay and two chickens instead, so choose a small purchased crop bed only if you want crops alongside your animals. This plan assumes a new, unmodded spring save.'],
    goal: 'Reach the end of day seven with a repeatable crop routine, a record of what you spent and one clear reason for your next purchase.',
    sections: [
      { title: '1. Day one: use what you already have', steps: [
        'Open the package inside your home and check your supplies before shopping.',
        'Clear only enough space for your first bed, then hoe, plant and water the seeds you have chosen to grow.',
        'Before visiting Pierre, set a maximum of 200g for optional Parsnip Seeds: at 20g each, that buys 10 seeds. This is an editorial spending cap, not a target you must spend. Buy fewer, or none, if the first bed already fills your morning.',
        'Progress check: count the seeds you planted, note your seed spending and read the gold still available on screen. Do not expand the bed unless you can explain how you will water the extra tiles.',
      ], media: p1Catalog.find(game => game.id === 'stardew-valley')!.cover, caption: 'Catalogue artwork · a game illustration, not an annotated layout or a demonstration of this spending plan.' },
      { title: '2. Days two to four: protect the first planting', steps: [
        'Check the crop bed each morning and water every growing crop that needs it. Rain waters outdoor crops; a dry day without watering delays growth. Finish this routine before spending time clearing distant parts of the farm.',
        'Hold off on more seeds until you know whether the existing bed leaves time and energy for exploring. A bargain still creates daily work after you buy it.',
        'Keep your watering can available while you depend on it. Before paying for any tool upgrade, check its requirements and how you will manage without that tool; an upgrade is a later decision if it interrupts this crop routine.',
        'Progress check: before leaving the farm, inspect the whole planted bed and confirm there are no dry growing crops. Your next seed purchase should follow a manageable morning, not an empty wallet.',
      ] },
      { title: '3. Days five to seven: reinvest with a reason', steps: [
        'Inspect the parsnips for harvest rather than buying replacement seeds on a fixed deadline. They take four days to mature with the required watering; a day-one planting can be ready on day five, but missed watering or lost crops changes the result.',
        'After you receive income, write down the amount actually earned. As an editorial rule, keep at least half of that new income unspent before choosing another planting; do not plan purchases using an assumed harvest value.',
        'Choose one savings goal. If carrying space repeatedly stops your trips, compare saving for Pierre’s 2,000g Large Pack with expanding the crop bed. Defer that purchase if it would consume money you need for your chosen next planting.',
        'Progress check: by the end of day seven, record seed costs, actual income, gold kept in reserve and your next purchase. If watering felt rushed, keep the next bed the same size or smaller.',
      ] },
    ],
    cautions: ['Meadowlands needs an animal-care routine as well as any crops you choose to grow. This crop budget does not cover feeding or managing chickens.', 'Seed prices and growth facts below refer to the standard game. Mods and missed watering can change the plan; crop losses and sale quality mean income is not guaranteed.', 'A backpack is an optional savings goal; weigh it against the needs of your next planting.'],
    sources: [
      { title: 'Stardew Valley Wiki · Getting Started, farm gifts and watering', url: 'https://stardewvalleywiki.com/Getting_Started' },
      { title: 'Stardew Valley Wiki · Parsnip Seeds, spring price and growth time', url: 'https://stardewvalleywiki.com/Parsnip_Seeds' },
      { title: 'Stardew Valley Wiki · Backpack upgrades and Large Pack price', url: 'https://stardewvalleywiki.com/Backpack' },
    ],
  },
  {
    id: 'guide-elden-ring-starting-class', gameId: 'elden-ring',
    title: 'Choose your Elden Ring starting class', type: 'Beginner', difficulty: 'Beginner', updatedDate: '2026-11-22', kind: 'guide',
    summary: 'Compare Vagabond, Samurai and Astrologer, then choose the starting tools that match how you want to learn your first encounters.',
    body: ['Pick the way you want to practise first, then choose a class that supports it. If you are undecided and want an armored melee starting point, begin with Vagabond. Samurai suits interest in a katana and longbow; Astrologer suits interest in sorcery. This guide compares three standard base-game choices; no DLC is required to select them.'],
    goal: 'Choose a starting class for a concrete reason, identify the tools you want to practise and use the tutorial to check whether that opening style feels comfortable.',
    sections: [
      { title: '1. Decide what you want to practise', steps: [
        'Choose your first learning focus: facing an enemy up close, mixing a blade with bow attacks, or casting sorceries. Think about which actions you want to repeat while learning, rather than a class name that sounds strongest.',
        'If your answer is close combat and you want an armor-clad origin, shortlist Vagabond. If you want katana combat with a longbow option, shortlist Samurai. If casting is the attraction, shortlist Astrologer.',
        'Treat this as a choice of opening tools. Bandai Namco says class is a starting point, and it does not lock your entire playstyle. You do not need to solve a late-game build before beginning.',
        'Progress check: finish the sentence, “I am choosing this class because I want to practise…” with one concrete action, such as katana attacks or sorcery casting.',
      ], media: p1Catalog.find(game => game.id === 'elden-ring')!.cover, caption: 'Catalogue artwork · promotional game art, not a class-selection screen or a demonstration of the recommended practice.' },
      { title: '2. Compare the three starting points', steps: [
        'Vagabond: the official description presents an exiled knight with an armor-clad origin. Choose it for a grounded melee starting point if you want to learn close-range encounters; armor is not a reason to ignore enemy attacks.',
        'Samurai: the official description highlights a katana and longbows. Choose it if you want to explore both of those weapon types. Before an encounter, decide which one you are practising so switching tools does not become your only plan.',
        'Astrologer: the official description identifies a scholar of glintstone sorcery. Choose it if you want to learn spellcasting. Read your equipped spell and casting-tool descriptions in the game; distance alone will not make an encounter safe.',
        'Progress check: compare your shortlisted class with one alternative. Keep the choice whose opening tools match your stated practice goal, rather than assuming one class is best for every beginner.',
      ] },
      { title: '3. Confirm the choice in your first practice', steps: [
        'At character creation, read the selected class’s displayed attributes and equipment before confirming. Use the descriptions in your installed game rather than copying an unexplained stat allocation from an older build.',
        'Work through the tutorial with the in-game control prompts. Practise an attack, a defensive action and the tool that motivated your choice, such as the Samurai’s bow or the Astrologer’s sorcery. Check any resource or equipment requirement you do not understand before repeating it.',
        'After the practice, identify one comfortable action and one that needs work. Keep your next encounter focused on that weaker action; if the opening style does not appeal, review the alternatives before investing more time in this character.',
        'Progress check: you can name your chosen class, explain its appeal and repeat your chosen practice action using your own platform’s controls. Success here is understanding your tools, not defeating a particular boss.',
      ] },
    ],
    cautions: ['This is a starting-choice guide, not an exhaustive class list or a damage ranking. Editions with extra content may show additional choices; the three compared here are base-game options.', 'Class affects your opening setup without defining every future choice. Read the requirements on new equipment and spells before spending levels around them.', 'Controls, installed content and updates can differ. Follow the current in-game prompts; these practice suggestions do not promise a particular boss result.'],
    sources: [
      { title: 'Bandai Namco · Elden Ring classes and choosing your origin', url: 'https://en.bandainamcoent.eu/elden-ring/elden-ring/classes' },
      { title: 'Bandai Namco · Vagabond origin', url: 'https://en.bandainamcoent.eu/elden-ring/elden-ring/characters/vagabond' },
      { title: 'Bandai Namco · Samurai origin', url: 'https://en.bandainamcoent.eu/elden-ring/elden-ring/characters/samurai' },
      { title: 'Bandai Namco · Astrologer origin', url: 'https://en.bandainamcoent.eu/elden-ring/elden-ring/characters/astrologer' },
    ],
  },
]

export const prepGuides: readonly P1Guide[] = [
  {
    id: 'guide-gta-vi-prep', gameId: 'grand-theft-auto-vi',
    title: 'Check your GTA VI platform and edition', type: 'Beginner', difficulty: 'Beginner', updatedDate: '2026-11-20', kind: 'prep',
    summary: 'Check the console generation, game licence and edition contents before buying Grand Theft Auto VI.',
    body: ['Use this purchase checklist to confirm that your hardware and the item you are buying match Grand Theft Auto VI. Its story follows Jason and Lucia after a failed score; the steps here cover platform and edition checks, not missions.'],
    goal: 'Confirm a supported console, distinguish the game from merchandise and keep launch details tied to official announcements.',
    sections: [
      { title: '1. Verify your platform and date', steps: [
        'Open the official Rockstar game page and check its current release date against this site’s game details and calendar.',
        'Confirm the exact console generation: Rockstar lists PlayStation 5 and Xbox Series X|S. An older console or a PC is not interchangeable with those listed versions.',
        'If your platform is not listed, wait for an explicit official announcement rather than treating a retailer placeholder as confirmation.',
      ], media: { src: '/assets/grand-theft-auto-vi-scene-1.jpg', alt: 'Grand Theft Auto VI official promotional screenshot', kind: 'official' }, caption: 'Official promotional screenshot · this preparation article does not demonstrate playable mission steps.' },
      { title: '2. Check what you are buying', steps: [
        'Follow the official game page’s purchase options to the relevant platform listing. Check the title, edition and included game content on that listing.',
        'Read any bonus conditions separately from the base game. Do not assume a promotional pack is required to play.',
        'Keep merchandise and collector products separate from a game purchase. Verify whether the item explicitly includes a game license before checkout.',
      ] },
      { title: '3. Recheck the launch information', steps: [
        'Use the game details link below for the canonical release record and official source; use the release calendar to track the date alongside other games.',
        'Check Rockstar’s Newswire and your platform listing for any published download or unlock instructions. Follow only details actually published there.',
        'Do not plan around an assumed storage requirement, universal midnight unlock or PC launch. This checklist provides none of those unverified details.',
      ] },
    ],
    cautions: ['Dates and purchase offers can change. Recheck the official listing at the time of purchase.', 'No mission strategy, performance mode, download size or preload schedule is asserted here.'],
    sources: [
      { title: 'Rockstar Games · GTA VI official game, platforms and editions', url: 'https://www.rockstargames.com/VI' },
      { title: 'Xbox · GTA VI official platform listing', url: 'https://www.xbox.com/en-us/games/grand-theft-auto-vi' },
      { title: 'Rockstar Games · GTA VI Newswire', url: 'https://www.rockstargames.com/newswire?tag=722' },
    ],
  },
]

export const p1GuideLibrary: readonly P1Guide[] = [...releasedGuides, ...prepGuides]
