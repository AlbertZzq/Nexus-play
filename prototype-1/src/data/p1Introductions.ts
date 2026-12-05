export interface GameIntroduction {
  key: string
  short?: string
  overview: string[]
  source: { label: string; url: string }
  spotlight?: string
  spotlightCompact?: string
  releaseNote?: string
}

function entry(overview: string[], url: string, short?: string, releaseNote?: string, label = 'Official game overview'): Omit<GameIntroduction, 'key'> {
  return { overview, source: { label, url }, short, releaseNote }
}

// P1 editorial paraphrases. Short copy is inherited from the release record when already useful.
// Spider-Man's original and Remastered editions deliberately have separate entries.
export const p1Introductions: Record<string, Omit<GameIntroduction, 'key'>> = {
  'elden-ring': entry([
    'Return as a Tarnished to the Lands Between, where the shattered Elden Ring has left rival powers fighting for control. Explore open fields and connected dungeons, learning enemy patterns as you seek to become Elden Lord.',
    'Build a character around weapons, magic and summoned allies. A difficult encounter can lead you to try a different approach or explore another route before returning with new equipment.'
  ], 'https://store.steampowered.com/app/1245620/'),
  'hades': entry([
    'As Zagreus, the son of Hades, fight to escape the Greek Underworld. Each attempt takes you through changing rooms, with weapons and gifts from Olympian gods shaping how you attack and survive.',
    'Defeat sends you back to the House of Hades, where conversations and relationships continue rather than starting over. Permanent upgrades help you prepare for another run while new combinations of boons change its rhythm.'
  ], 'https://store.steampowered.com/app/1145360/'),
  'cyberpunk-2077': entry([
    'Play V, a mercenary in Night City whose encounter with an experimental implant leaves another personality inside their head. Take on jobs and navigate competing interests while searching for a way to survive.',
    'Your character build supports approaches such as hacking, stealth or direct gunfire. Explore the city between story missions and make choices in conversations and quests; this overview describes the base game, not a promise of expansion content.'
  ], 'https://store.steampowered.com/app/1091500/'),
  'baldurs-gate-3': entry([
    'A mind flayer parasite gives you dangerous new powers and threatens to transform you. Gather companions in the Forgotten Realms and decide whether to resist that influence or use it.',
    'Turn-based encounters let you combine character abilities with the environment, while dialogue and party relationships affect your route through the story. Create a hero or choose an Origin character, and travel alone with companions or in online co-op.'
  ], 'https://store.steampowered.com/app/1086940/'),
  'hollow-knight': entry([
    'Descend beneath Dirtmouth into Hallownest, a ruined kingdom inhabited by insects. Explore connected caverns and abandoned cities, fighting with a nail and discovering what happened to the kingdom.',
    'New movement abilities and spells open routes that were previously out of reach. Charms change your abilities, while maps and landmarks help you navigate without turning the adventure into a fixed sequence of levels.'
  ], 'https://store.steampowered.com/app/367520/'),
  'stardew-valley': entry([
    'Inherit your grandfather’s overgrown farm and begin a new life in Stardew Valley. Clear land, plant seasonal crops and raise animals while deciding how to spend each day.',
    'Beyond the farm, fish, explore mines and get to know the people of Pelican Town. Community projects and personal relationships give long-term goals, while the daily routine leaves room to focus on the activities you enjoy.'
  ], 'https://store.steampowered.com/app/413150/'),
  'minecraft': entry([
    'Enter a world made of blocks that you can break, collect and rebuild. Explore generated landscapes and turn materials into tools, shelter and structures of your own design.',
    'Survival asks you to gather resources and manage threats, while Creative gives you materials to build freely. You can play alone or with others; available multiplayer options depend on the edition and platform you choose.'
  ], 'https://www.minecraft.net/en-us/about-minecraft'),
  'forza-horizon-5': entry([
    'Join the Horizon Festival in an open-world version of Mexico. Collect and tune cars, enter road and off-road events, or leave the racing line to explore deserts, towns and jungle roads.',
    'Changing weather and seasonal challenges give familiar routes different conditions. Festival activities offer a mix of competitive races, driving challenges and cooperative events rather than a single linear championship.'
  ], 'https://store.steampowered.com/app/1551360/'),
  'halo-infinite': entry([
    'Return as Master Chief to confront the Banished on Zeta Halo. The campaign combines combat areas with a broader landscape where a grappling hook helps you reach positions, recover equipment and change the approach to a fight.',
    'The separate multiplayer experience focuses on arena and larger team battles, with weapons, vehicles and equipment found on the map. Campaign and multiplayer access are distinct offers; the campaign is not implied by the free multiplayer download.'
  ], 'https://store.steampowered.com/app/1240440/'),
  'god-of-war': entry([
    'Kratos and his son Atreus set out through the Norse realms to fulfil a family promise. Kratos must teach his son to survive while confronting the anger and history he hoped to leave behind.',
    'Fight at close range with the Leviathan Axe, recall it after throwing and coordinate with Atreus. Exploration and environmental puzzles connect the encounters. This is the 2018 story and its PC release, not God of War Ragnarök.'
  ], 'https://store.steampowered.com/app/1593500/'),
  'marvels-spider-man': entry([
    'An experienced Peter Parker protects Marvel’s New York while trying to keep his personal life together. Swing between neighbourhoods and confront a growing criminal threat that draws familiar villains into the city.',
    'Combat mixes movement, aerial attacks, gadgets and web abilities, with stealth offering another way through some encounters. This release entry covers the original Marvel’s Spider-Man; the shared catalogue has a separate Remastered overview.'
  ], 'https://www.playstation.com/en-us/games/marvels-spider-man/'),
  'marvels-spider-man-remastered': entry([
    'Marvel’s Spider-Man Remastered follows an experienced Peter Parker as crime and a new threat disrupt his life in Marvel’s New York. Web-swing across the city, fight with aerial moves and gadgets, and balance hero work with personal responsibilities.',
    'The Remastered edition updates the original game’s presentation. Its PC package includes The City That Never Sleeps story chapters; platform-specific graphics features depend on compatible hardware and settings.'
  ], 'https://store.steampowered.com/app/1817070/', 'Web-swing through Marvel’s New York and combine gadgets with aerial combat in the Remastered edition of Peter Parker’s story.'),
  'zelda-tears-of-the-kingdom': entry([
    'Return as Link to a Hyrule changed by a new disaster. Search for Princess Zelda while exploring the surface, floating sky islands and the underground Depths.',
    'Ultrahand lets you join objects into devices, while Fuse combines equipment with other materials. These tools make traversal, combat and puzzles open to experimentation rather than requiring one prescribed solution.'
  ], 'https://www.nintendo.com/us/store/products/the-legend-of-zelda-tears-of-the-kingdom-switch/'),
  'super-mario-odyssey': entry([
    'Mario travels beyond the Mushroom Kingdom with Cappy to stop Bowser’s wedding plans. Explore separate kingdoms, meet their inhabitants and collect Power Moons to continue the journey.',
    'Throw Cappy to interact with objects or capture certain enemies and use their abilities. A familiar area can hide several routes and transformations, encouraging you to look around rather than simply run to an exit.'
  ], 'https://www.nintendo.com/us/store/products/super-mario-odyssey-switch/'),
  'animal-crossing-new-horizons': entry([
    'Move to a deserted island and build a home among animal neighbours. Gather materials, craft furniture, catch insects and fish, and gradually shape the island around your own ideas.',
    'The real-world clock brings daily visitors and seasonal changes. Decorating and collecting provide long-term projects without a single required route; visits and multiplayer features depend on the appropriate connection and service.'
  ], 'https://www.nintendo.com/us/store/products/animal-crossing-new-horizons-switch/'),
  'valorant': entry([
    'Join a team of agents in a round-based tactical shooter. Attackers try to plant the Spike and defenders try to stop or defuse it, with each round rewarding careful positioning and communication.',
    'Buy weapons between rounds and combine gunplay with an agent’s distinct abilities. Information tools, barriers and area control can create opportunities, but they do not replace the need to aim and coordinate with teammates.'
  ], 'https://playvalorant.com/en-us/'),
  'helldivers-2': entry([
    'Deploy as a Helldiver in Super Earth’s war against hostile forces. Complete objectives on dangerous planets with a squad, then reach extraction with the mission’s rewards.',
    'Call in stratagems for equipment and heavy support, choosing when and where to deploy them. Friendly fire makes positioning and communication important, especially when a powerful attack threatens teammates as well as enemies.'
  ], 'https://store.steampowered.com/app/553850/'),
  'star-wars-galactic-racer': entry([
    'Enter the Galactic League as Shade, a racer seeking revenge and recognition in the Outer Rim. Race repulsorcraft through an unofficial circuit where rivalries and alliances matter alongside speed.',
    'Runs link high-stakes events into a tour rather than treating every race as an isolated result. Choose between craft with different handling and durability, and prepare in the paddock with parts that suit your approach.'
  ], 'https://starwarsgalacticracer.com/'),
  'final-fantasy-resonance': entry([
    'Travel with Rain and his companions through a fantasy world threatened by destructive forces. The party fights alongside Visions: crystallised heroes whose abilities become available when their crystals are equipped.',
    'Build bonds with those Visions to unlock more abilities, and stagger opponents to create opportunities for Resonance attacks. Sanctums around the world provide a reason to explore beyond the immediate story route.'
  ], 'https://www.square-enix.com/asia/newsportal/en/topics/FFRS/post04.html'),
  'dragon-quest-monsters-the-withered-world': entry([
    'Bianca and Nera arrive in Witherwood, a kingdom whose land is losing its vitality to dark forces. Befriend and raise monsters, then build a team to fight back as you explore its troubled regions.',
    'The Waterwing Can restores shrivelled Roots of Creation and Lifebuds. Revived roots can support travel, healing and monster synthesis, connecting the work of restoring the land with preparing your party.'
  ], 'https://www.square-enix.com/asia/newsportal/en/topics/dragonquest-monsters4/post05.html'),
  'hela-of-mice-and-magic': entry([
    'Explore a countryside world from the perspective of a small mouse helping a kind witch care for the land. Forests, meadows and wetlands become large spaces to investigate at mouse scale.',
    'The witch provides a magical backpack that helps you reach further and interact with the environment. Play alone or with others as you explore and solve environmental problems; this is the announced Of Mice & Magic release.'
  ], 'https://www.microids.com/fr/hela-of-mice-magic-enchantera-les-joueurs-du-monde-entier-le-1er-decembre-2026/'),
  'tales-of-eternia-remastered': entry([
    'Reid and Farah meet Meredy, a girl from the other side of their divided world. Their search for her origins reveals the Great Fall, a collision threatening both Inferia and Celestia.',
    'Journey between the two realms and draw on elemental spirits called Greater Craymels. This Remastered edition revisits Tales of Eternia’s story and action battles; its date belongs to the remaster, not the original PlayStation release.'
  ], 'https://en.bandainamcoent.eu/tales-of/tales-of-eternia-remastered', undefined, 'Remastered edition of Tales of Eternia; this date does not describe the original release.'),
  'the-wolf-among-us-remastered': entry([
    'Investigate a murder as Bigby Wolf, the sheriff of Fabletown, where fairy-tale characters live secretly in the modern world. Question residents and decide how far to push them as a conspiracy threatens their community.',
    'Choices affect conversations and relationships across the five-episode story. The Remastered edition adds enhanced presentation and a switchable black-and-white Noir Mode; this is not The Wolf Among Us 2.'
  ], 'https://telltale.com/games/the-wolf-among-us-remastered/', undefined, 'Remastered five-episode story, distinct from The Wolf Among Us 2.'),
  'rayman-legends-retold': entry([
    'Guide Rayman through a reimagined platforming adventure, jumping through obstacle-filled stages and new musical levels. Play alone or share the same screen with up to four players in couch co-op.',
    'Retold pairs new visuals with a retold story and a new realm to explore. The announced package also includes Rayman Origins: Enhanced Edition; this entry refers to Retold rather than the original Rayman Legends launch.'
  ], 'https://www.ubisoft.com/en-us/games/rayman-legends-retold', undefined, 'Retold reimagining; not the original Rayman Legends release.'),
  'fatal-fury-city-of-the-wolves': entry([
    'Fight one-on-one in South Town using SNK’s REV system. REV actions create offensive and defensive options, but filling the REV meter causes overheating and temporarily removes those tools.',
    'Smart controls simplify special moves and combos, while Arcade uses traditional command inputs. This release coverage focuses on the Nintendo Switch 2 edition; its platform launch should not be read as the first release on every system.'
  ], 'https://www.snk-corp.co.jp/webmanual/fatalfury-cotw/battle/?lang=en-US', 'Manage the REV meter in one-on-one fights, choosing simplified Smart controls or traditional Arcade inputs.', 'Nintendo Switch 2 platform release, separate from the earlier editions.', 'SNK · REV system manual'),
  'the-witcher-3-remastered': entry([
    'Become Geralt of Rivia, a monster hunter searching for his adopted daughter Ciri before the Wild Hunt reaches her. Follow contracts and personal stories across a war-torn fantasy world.',
    'Prepare for fights with swords, magical signs and knowledge of the creature you face. The Remastered overview describes updated presentation and combat, and includes Hearts of Stone and Blood and Wine; this record concerns that edition.'
  ], 'https://www.thewitcher.com/witcher3', undefined, 'Remastered edition; the calendar date is not the original Wild Hunt launch.'),
  'resident-evil-requiem': entry([
    'Follow FBI analyst Grace Ashcroft and agent Leon S. Kennedy as their investigations converge around a new horror. Grace’s investigation of a mysterious death and Leon’s work against bioterrorism bring different perspectives to the story.',
    'Search dangerous locations, solve puzzles and manage limited supplies between encounters. First- and third-person viewpoints are available, while the two protagonists bring different balances of vulnerability and action.'
  ], 'https://store.steampowered.com/app/3764200/'),
  'pragmata': entry([
    'An investigation at a lunar research facility goes wrong, leaving Hugh dependent on Diana, an android who saves him. Together they search for a way back to Earth through a complex controlled by hostile AI.',
    'Control Hugh’s movement and shooting while using Diana’s hacking at the same time. The combination makes breaking a machine’s defences part of the fight rather than a separate activity between battles.'
  ], 'https://store.steampowered.com/app/3357650/'),
  'monster-hunter-stories-3': entry([
    'Become a Rider who raises and bonds with monsters, including a trusted Rathalos. The birth of twin Rathalos with a troubling mark connects your journey to an old conflict between Azuria and Vermeil.',
    'As natural habitats face destruction and war threatens to return, travel to discover what lies behind the crisis. Unlike the main hunting series, Stories centres its role-playing adventure on relationships with monster companions.'
  ], 'https://store.steampowered.com/app/2852190/'),
  'grand-theft-auto-vi': {
    ...entry([
      'Jason Duval is trying to move beyond a life shaped by crime, while Lucia Caminos leaves prison determined to change her prospects. An apparently simple job goes wrong and pulls them into a criminal conspiracy across Leonida. Their hopes of a better life depend on trusting each other as the danger grows.',
      'The setting stretches beyond Vice City’s neon streets. The Leonida Keys offer a tropical chain of islands with laid-back bars and dangerous waters, while Grassrivers replaces the city with wetlands and mangrove wilderness. These contrasting places give the pair’s crime story a wider setting than the city skyline alone suggests.'
    ], 'https://www.rockstargames.com/VI', 'Follow Jason and Lucia after a failed score pulls them into a criminal conspiracy across Leonida.'),
    spotlightCompact: 'Jason and Lucia chase a better life in Leonida. When an easy score goes wrong, they must trust each other to survive.',
    spotlight: 'Jason wants a way out of crime, and Lucia is fresh out of prison with a plan for a better life. When an easy score goes wrong, they must rely on each other to survive a conspiracy across Leonida.'
  },
  'fable': entry([
    'Create a new Hero in Albion, a fantasy land where your reputation changes how people react to you. Explore its settlements and countryside while choosing the kind of person your Hero becomes.',
    'Combat combines melee weapons, ranged attacks and magic. Outside a fight, work, property and relationships let you shape a life in Albion; this entry describes the new Fable reboot rather than one of the earlier numbered games.'
  ], 'https://www.fablethegame.com/'),
  'mycopunk': entry([
    'Join a squad of discarded robots hired by the SAXON corporation to investigate a planet-wide fungal disaster. Take on missions against creatures that can corrupt and reuse the planet’s technology.',
    'Fit hand-crafted upgrades into a grid to reshape weapons and robot abilities. Missions support up to four players, and the orbital dropship provides a place to regroup between jobs.',
    'This release entry tracks version 1.0, following an earlier Early Access period.'
  ], 'https://store.steampowered.com/app/3247750/', undefined, 'Version 1.0 / full release after Early Access, not the first public playable build.'),
  'halloween-the-game': entry([
    'Return to Haddonfield in a horror game based on Halloween. Its single-player story puts you behind Michael Myers’ mask as his escape leads into the events of Halloween night in 1978.',
    'Work through chapters with fixed objectives but room to choose how to stalk and approach victims. Multiplayer offers a different perspective on the conflict; the linked launch coverage distinguishes general release from Deluxe early access.'
  ], 'https://halloweengame.com/news/unleash-hell-upon-haddonfield/'),
  'control-resonant': entry([
    'Dylan Faden emerges from years of confinement into a Manhattan warped by a paranormal crisis. Fight a cosmic threat while searching for his sister Jesse and trying to hold on to his own humanity.',
    'Explore city areas where gravity and reality no longer behave normally. Shape Dylan’s powers and use the Aberrant, a melee weapon that changes form, to respond to different threats.'
  ], 'https://store.steampowered.com/app/3669870/'),
  'eletta': entry([
    'Eletta is a kidnapped girl trying to escape her captors. Her attempt to get out uncovers why she was taken and gives her another reason to stop the people responsible.',
    'Use everyday objects, distractions and environmental hazards to set traps rather than relying on straightforward attacks. Different enemies and bosses call for inventive combinations, making the room around you part of the solution.'
  ], 'https://store.steampowered.com/app/3024120/', 'Turn everyday objects into traps and use them to outsmart your enemies.'),
  'fire-emblem-fortunes-weave': entry([
    'Choose one of four warriors entering a grand tournament in the Dagdan Empire, where victory promises to grant a wish. Each protagonist has a different motive, from saving a parent to pursuing revenge.',
    'Before a match, spend limited time training, recruiting allies or taking expeditions. Turn-based tactical battles ask you to consider weapon reach and unit matchups, while each lead warrior has a special move that can change a difficult situation.'
  ], 'https://www.nintendo.com/hk/topics/article/6TmiV6zUXU8YEQzNj5NvgQ', 'Choose a warrior pursuing a wish, recruit allies and plan turn-based battles in the Dagdan Empire’s grand tournament.'),
  'zelda-ocarina-of-time': entry([
    'Follow Link’s journey through Hyrule in the Nintendo Switch 2 remake of Ocarina of Time. Explore its towns and dungeons, solve puzzles and confront the threat that makes him the Hero of Time.',
    'Nintendo describes overhauled visuals, voiced cutscenes, expanded dialogue and reworked camera and movement controls. This entry covers that remake rather than the 1998 original or the Nintendo 3DS edition.'
  ], 'https://www.nintendo.com/sg/news/article/3Uvp2H1iPLLLSnR4MJgmq1', undefined, 'Nintendo Switch 2 remake, distinct from the 1998 original and Ocarina of Time 3D.'),
  'modern-warfare-4': entry([
    'A North Korean invasion draws a young South Korean squad into a widening war, while Captain Price pursues an off-book mission. The campaign follows these connected conflicts across several locations.',
    'Multiplayer combines infantry engagements with larger vehicle maps. DMZ is a separate extraction sandbox: enter contested territory, decide which objectives and equipment are worth the risk, then try to leave with what you secured.'
  ], 'https://store.steampowered.com/app/4435490/'),
  'terraria': entry([
    'Start with simple tools in a generated 2D world, then dig for materials to build shelter and equipment. Exploration leads from the surface into caves and other biomes, where stronger threats guard new resources.',
    'Building, crafting and combat feed into each other: better tools open routes and boss encounters change what you can discover. Play alone or work with friends to prepare a shared world.'
  ], 'https://store.steampowered.com/app/105600/', 'Dig through a generated 2D world, build a base and craft the equipment needed to challenge its bosses.'),
  'counter-strike-2': entry([
    'Compete in tactical rounds where two teams fight over bomb sites. Buy weapons and utility with limited money, then coordinate positioning, information and timing to win the objective.',
    'A lost round changes the next purchase decision, so economy matters alongside aim. Smoke grenades and other utility can shape routes and sightlines, making a planned team approach different from simply chasing eliminations.'
  ], 'https://store.steampowered.com/app/730/', 'Buy weapons and utility between tactical rounds, then work with your team to plant or defuse the bomb.'),
  'civilization-6': entry([
    'Lead a civilisation from its first settlement through successive eras. Explore the map, found cities and decide how to balance research, culture, diplomacy and military power.',
    'Cities spread into specialised districts on surrounding tiles, making location and terrain part of long-term planning. Competing routes to victory let you pursue different strengths rather than requiring conquest in every game.'
  ], 'https://store.steampowered.com/app/289070/', 'Grow a civilisation across the ages and place specialised city districts to support science, culture, diplomacy or conquest.'),
  'xcom-2': entry([
    'Earth is under alien rule, and you command the resistance from a mobile base. Recruit soldiers, develop equipment and decide which operations can best support the effort to reclaim the planet.',
    'Turn-based missions rely on cover, positioning and squad abilities, with consequences when soldiers are wounded or lost. Research and base decisions between missions shape the options your team has in the field.'
  ], 'https://store.steampowered.com/app/268500/', 'Lead a resistance squad through cover-based tactical missions while developing a mobile base against alien occupation.'),
  'portal-2': entry([
    'Return to Aperture Science as Chell and navigate test chambers built around linked portals. Place entrances and exits on suitable surfaces to move yourself, objects and momentum through spaces that initially seem unreachable.',
    'New puzzle elements build on that idea throughout the story. A separate cooperative campaign gives two players their own portal devices and requires them to coordinate solutions rather than repeat the solo chambers.'
  ], 'https://store.steampowered.com/app/620/', 'Link distant surfaces with portals to solve Aperture’s test chambers, then tackle a separate two-player puzzle campaign.'),
  'celeste': entry([
    'Help Madeline climb Celeste Mountain while confronting the doubts that travel with her. Each screen presents a precise platforming problem built from jumping, climbing and a limited dash.',
    'Short retries let you learn a route by trying it, and optional strawberries invite riskier detours. Assist Mode offers ways to adjust the challenge without changing the story’s focus on persistence and self-understanding.'
  ], 'https://store.steampowered.com/app/504230/', 'Guide Madeline up Celeste Mountain with carefully timed jumps, wall climbs and a dash that must be restored between uses.'),
  'resident-evil-4': entry([
    'Leon S. Kennedy enters a remote European village to find the US president’s kidnapped daughter. The rescue becomes a fight against a hostile community and the sinister force behind it.',
    'Aim carefully, manage ammunition and use the knife to parry when you can. This is the 2023 remake, with reworked presentation and gameplay, not the original 2005 release.'
  ], 'https://store.steampowered.com/app/2050650/', 'Rescue the president’s daughter as Leon Kennedy, balancing ammunition, close-range defence and tense fights in the 2023 remake.'),
  'subnautica': entry([
    'Survive after a crash on an ocean-covered alien planet. Dive for food and materials, craft equipment and gradually build the tools and vehicles needed to reach deeper water.',
    'Different depths bring new resources and unfamiliar wildlife, while oxygen and equipment limits shape each expedition. Clues about the planet and the crash give exploration a purpose beyond building a larger base.'
  ], 'https://store.steampowered.com/app/264710/', 'Scavenge an alien ocean for supplies, build underwater shelters and craft vehicles that let you explore deeper.'),
  'the-sims-4': entry([
    'Create Sims, design their homes and guide their everyday lives. Choose personalities and aspirations, then decide how to divide their time between relationships, work and personal goals.',
    'Build Mode supports detailed house design while live play turns those spaces into a household’s daily setting. This overview covers the base game; individual expansion features require their own content.'
  ], 'https://store.steampowered.com/app/1222670/', 'Create a household, build its home and guide your Sims through careers, relationships and everyday needs.'),
  'cities-skylines': entry([
    'Build a city from roads and zoning, then supply the services that let it grow. Manage water, electricity and public services while balancing development with the city’s budget.',
    'Traffic links many decisions: the position of homes, workplaces and transport routes changes how residents move. This entry is the original Cities: Skylines, not Cities: Skylines II or a bundle of every expansion.'
  ], 'https://store.steampowered.com/app/255710/', 'Plan roads, neighbourhoods and public services, then manage the traffic and budget of a growing city.'),
  'street-fighter-6': entry([
    'Fight one-on-one with a roster of distinct styles and a shared Drive system. Spend its gauge on options such as parries, rushes and impact attacks while managing the risk of exhausting it.',
    'Fighting Ground provides traditional matches, World Tour follows a created fighter learning moves, and Battle Hub provides a space to meet opponents. Modern and Classic control options offer different ways to execute attacks.'
  ], 'https://store.steampowered.com/app/1364780/', 'Manage the Drive gauge in one-on-one fights, or learn techniques with a created fighter in World Tour.'),
  'tekken-8': entry([
    'Enter a 3D fighting game where movement across the arena, attack strings and defence all matter. Each character brings a different set of tools for opening an opponent’s guard and carrying a combo.',
    'The Heat system temporarily strengthens offensive options and encourages deliberate pressure. The story continues the Mishima family conflict, while training features let you practise outside competitive matches.'
  ], 'https://store.steampowered.com/app/1778820/', 'Use sidesteps, character combos and the temporary Heat system to pressure opponents in three-dimensional arenas.'),
  'hatsune-miku-project-diva-mega-mix': entry([
    'Follow on-screen prompts in rhythm performances starring Hatsune Miku and other virtual singers. Match button inputs to the music while a video performance plays behind the chart.',
    'Choose songs and difficulty levels, then customise the performers’ outfits. This catalogue entry is the PC Mega Mix+ edition, which offers different visual styles; it is not a claim that every other Project DIVA release has the same content.'
  ], 'https://store.steampowered.com/app/1761390/', 'Hit prompts in time with Hatsune Miku songs and customise the performers in the PC Mega Mix+ rhythm game.'),
  'balatro': entry([
    'Play poker-style hands to reach a target score, using a limited number of hands and discards. Between rounds, spend winnings on cards and upgrades that change how your deck scores.',
    'Jokers create combinations that can make an unusual hand more valuable than a conventional strong one. This is a solo deck-building game rather than multiplayer poker or real-money gambling.'
  ], 'https://store.steampowered.com/app/2379780/', 'Build a poker-style deck around Jokers and scoring combinations to beat rising targets with limited hands.'),
  'slay-the-spire': entry([
    'Climb a branching tower by building a deck as you go. Choose attacks, skills and powers during turn-based encounters, then decide which new cards are worth adding.',
    'Enemy intentions make the next danger visible, so defence and timing matter as much as damage. Relics and route choices change a run, while a crowded deck can make a useful card harder to draw.'
  ], 'https://store.steampowered.com/app/646570/', 'Build a deck during each climb and read enemy intentions to balance attacks and defence in turn-based battles.'),
  'it-takes-two': entry([
    'Cody and May become dolls after a magic spell, forcing the struggling couple to work together. Two players guide them through imaginative spaces built around their relationship and the world of their home.',
    'Each area introduces connected abilities that require cooperation to cross obstacles or solve puzzles. The adventure is designed for two players, with local and online options rather than a separate solo campaign.'
  ], 'https://store.steampowered.com/app/1426210/', 'Work with a second player as Cody and May, using paired abilities that change throughout their journey as living dolls.'),
  'overcooked-2': entry([
    'Prepare and serve meals in kitchens that make teamwork difficult on purpose. Divide chopping, cooking and washing between chefs while watching orders and the clock.',
    'Moving layouts and hazards force the team to rethink familiar routines. Throwing ingredients helps bridge gaps or save time, and local or online play supports up to four chefs.'
  ], 'https://store.steampowered.com/app/728880/', 'Share chopping, cooking and serving duties with other chefs while shifting kitchens disrupt your plans.'),
  'nba-2k25': entry([
    'Play basketball with NBA 2K25’s teams and modes, choosing between on-court play and longer-term career or team goals. MyCAREER, MyTEAM, MyNBA and The W offer different ways into the sport.',
    'ProPLAY uses real NBA footage to inform movement and animations in supported versions. Features differ by platform and edition, so this introduction does not imply that every system has identical modes or presentation.'
  ], 'https://store.steampowered.com/app/2878980/', 'Play NBA basketball and develop a career or team through modes such as MyCAREER, MyTEAM and MyNBA.'),
  'ea-sports-fc-25': entry([
    'Play club football in EA SPORTS FC 25, from full matches to the smaller five-a-side Rush format. Choose a club, manage tactical decisions or team up with friends in the available modes.',
    'FC IQ adds tools for shaping team tactics and player roles. This is the FC 25 season release; online availability and optional purchases should be checked separately from a dated game or price record.'
  ], 'https://store.steampowered.com/app/2669320/', 'Play club football in full matches or five-a-side Rush, using FC IQ to shape your team’s tactical roles.'),
  'f1-24': entry([
    'Race the cars and circuits of the 2024 Formula One season. Learn braking points, manage a race and build a career alongside the sport’s teams and drivers.',
    'F1 24 updates the career structure and handling system. This entry covers the 2024 season game rather than a current-year roster update or a guarantee that every online service remains available.'
  ], 'https://store.steampowered.com/app/2488620/', 'Race the 2024 Formula One season and develop a driving career while learning the updated handling model.'),
  'dead-cells': entry([
    'Fight through a changing castle in a side-scrolling action game where death ends the current run. Learn enemy attacks and combine weapons, skills and movement to reach the next area.',
    'Unlocked tools and abilities expand later attempts, opening different routes through the world. Progress comes from both permanent discoveries and learning when to attack, dodge or retreat.'
  ], 'https://store.steampowered.com/app/588650/', 'Fight through a changing castle, unlock new routes and rebuild your weapon combination after each failed run.'),
  'disco-elysium': entry([
    'Investigate a murder as a detective whose damaged memory makes his own identity part of the case. Question the people of Revachol and decide how to act when your skills and impulses offer conflicting advice.',
    'Conversations and skill checks drive the investigation rather than a conventional combat system. The Final Cut adds full voice acting and political vision quests to the original role-playing story.'
  ], 'https://store.steampowered.com/app/632470/', 'Question witnesses and follow your detective’s conflicting inner voices through a murder case in The Final Cut.')

}

export function introductionFor(id: string, edition: 'release' | 'shared' = 'release'): GameIntroduction {
  const key = id === 'marvels-spider-man' && edition === 'shared' ? 'marvels-spider-man-remastered' : id
  const copy = p1Introductions[key]
  if (!copy) throw new Error('Missing P1 introduction: ' + key)
  return { ...copy, key }
}
