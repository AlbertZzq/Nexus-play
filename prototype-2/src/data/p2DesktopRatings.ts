import { compactCount, type P2Rating } from './p2Catalog'

export const desktopContentCheckedOn = '2026-11-30'

function rating(source: string, platform: string, score: number, count: number, scale: P2Rating['scale'], label: string, url: string, scope: string): P2Rating {
  return { source, platform, score, count, scale, label, url, scope, checkedOn: desktopContentCheckedOn, countLabel: compactCount(count), approxCount: false }
}

function steam(appId: number, score: number, count: number) {
  return rating('Steam', 'PC', score, count, 'percent', 'Positive reviews', `https://store.steampowered.com/app/${appId}/?l=english#app_reviews_hash`, 'English-language reviews · all time')
}

function metacritic(game: string, platform: string, score: number, count: number) {
  const device = platform.toLowerCase().replaceAll(' ', '-')
  return rating('Metacritic User Score', platform, score, count, 'ten', 'User score', `https://www.metacritic.com/game/${game}/user-reviews/?platform=${device}`, 'Player ratings for this platform')
}

function nintendoLife(game: string, score: number, count: number) {
  return rating('Nintendo Life', 'Nintendo Switch', score, count, 'ten', 'Reader rating', `https://www.nintendolife.com/games/nintendo-switch/${game}`, 'Reader ratings for the Switch edition')
}

// Each count is paired with the score for the same language, platform and edition.
export const desktopRatingSnapshots: Readonly<Record<string, readonly P2Rating[]>> = {
  'elden-ring': [
    steam(1245620, 94, 440392),
    metacritic('elden-ring', 'PlayStation 5', 8.5, 27015),
    metacritic('elden-ring', 'PC', 7.7, 7074),
    metacritic('elden-ring', 'Xbox Series X', 8, 3323),
    metacritic('elden-ring', 'PlayStation 4', 7.5, 1254),
  ],
  'hades': [
    steam(1145360, 98, 143567),
    metacritic('hades', 'PC', 8.5, 5763),
    metacritic('hades', 'Nintendo Switch', 9, 995),
    metacritic('hades', 'PlayStation 5', 8.6, 567),
    metacritic('hades', 'Xbox Series X', 8.6, 373),
  ],
  'cyberpunk-2077': [
    steam(1091500, 89, 405561),
    metacritic('cyberpunk-2077', 'PC', 7.4, 41652),
    metacritic('cyberpunk-2077', 'PlayStation 4', 3.8, 10885),
    metacritic('cyberpunk-2077', 'Xbox One', 5.1, 4391),
    metacritic('cyberpunk-2077', 'PlayStation 5', 8, 1600),
  ],
  'baldurs-gate-3': [
    steam(1086940, 96, 455791),
    metacritic('baldurs-gate-3', 'PC', 9.1, 22836),
    metacritic('baldurs-gate-3', 'PlayStation 5', 8.8, 1471),
    metacritic('baldurs-gate-3', 'Xbox Series X', 7.1, 234),
  ],
  'hollow-knight': [
    steam(367520, 97, 187212),
    metacritic('hollow-knight', 'Nintendo Switch', 9.1, 7198),
    metacritic('hollow-knight', 'PC', 9.1, 3015),
    metacritic('hollow-knight', 'PlayStation 4', 8.9, 495),
    metacritic('hollow-knight', 'Xbox One', 8, 95),
  ],
  'stardew-valley': [
    steam(413150, 98, 398559),
    metacritic('stardew-valley', 'PC', 8.8, 3733),
    metacritic('stardew-valley', 'Nintendo Switch', 8.7, 780),
    metacritic('stardew-valley', 'PlayStation 4', 8.1, 287),
    metacritic('stardew-valley', 'Xbox One', 8, 153),
  ],
  'terraria': [
    steam(105600, 97, 606734),
    metacritic('terraria', 'PC', 8.8, 3174),
    metacritic('terraria', 'Xbox 360', 8.5, 1590),
    metacritic('terraria', 'PlayStation 4', 7.7, 159),
    metacritic('terraria', 'PlayStation Vita', 8.1, 120),
  ],
  'forza-horizon-5': [
    steam(1551360, 88, 92956),
    metacritic('forza-horizon-5', 'Xbox Series X', 8.1, 6367),
    metacritic('forza-horizon-5', 'PC', 6.9, 1364),
    metacritic('forza-horizon-5', 'Xbox One', 6.7, 233),
    metacritic('forza-horizon-5', 'PlayStation 5', 6.8, 77),
  ],
  'halo-infinite': [
    steam(1240440, 68, 139428),
    metacritic('halo-infinite', 'Xbox Series X', 7.9, 6571),
    metacritic('halo-infinite', 'PC', 7, 1216),
    metacritic('halo-infinite', 'Xbox One', 7.3, 301),
  ],
  'god-of-war': [
    steam(1593500, 96, 61596),
    metacritic('god-of-war', 'PlayStation 4', 9, 32734),
  ],
  'marvels-spider-man': [
    steam(1817070, 96, 58507),
    metacritic('marvels-spider-man-remastered', 'PC', 8.4, 3583),
    metacritic('marvels-spider-man-remastered', 'PlayStation 5', 8.7, 294),
  ],
  'zelda-tears-of-the-kingdom': [
    metacritic('the-legend-of-zelda-tears-of-the-kingdom', 'Nintendo Switch', 8.6, 17857),
    nintendoLife('legend_of_zelda_tears_of_the_kingdom', 9.1, 1827),
  ],
  'super-mario-odyssey': [
    metacritic('super-mario-odyssey', 'Nintendo Switch', 9, 13480),
    nintendoLife('super_mario_odyssey', 9.1, 4063),
  ],
  'animal-crossing-new-horizons': [
    metacritic('animal-crossing-new-horizons', 'Nintendo Switch', 6, 7886),
    nintendoLife('animal_crossing_new_horizons', 8.6, 1582),
    metacritic('animal-crossing-new-horizons', 'Nintendo Switch 2', 9, 11),
  ],
  'counter-strike-2': [
    steam(730, 85, 2656636),
    metacritic('counter-strike-2', 'PC', 5.6, 1616),
  ],
  'helldivers-2': [
    steam(553850, 78, 648497),
    metacritic('helldivers-2', 'PlayStation 5', 7.5, 3215),
    metacritic('helldivers-2', 'PC', 6.7, 899),
    metacritic('helldivers-2', 'Xbox Series X', 8.2, 20),
  ],
  'civilization-6': [
    steam(289070, 85, 108346),
    metacritic('sid-meiers-civilization-vi', 'PC', 7.3, 2451),
    metacritic('sid-meiers-civilization-vi', 'PlayStation 4', 6.8, 261),
    metacritic('sid-meiers-civilization-vi', 'Nintendo Switch', 7.5, 238),
    metacritic('sid-meiers-civilization-vi', 'Xbox One', 6.5, 40),
  ],
  'xcom-2': [
    steam(268500, 85, 45548),
    metacritic('xcom-2', 'PC', 7.5, 2013),
    metacritic('xcom-2', 'PlayStation 4', 7.2, 535),
    metacritic('xcom-2', 'Xbox One', 7.4, 125),
  ],
  'portal-2': [
    steam(620, 98, 175292),
    metacritic('portal-2', 'PC', 9.1, 9504),
    metacritic('portal-2', 'Xbox 360', 8.9, 4471),
    metacritic('portal-2', 'PlayStation 3', 8.6, 1102),
  ],
  'celeste': [
    steam(504230, 97, 63290),
    metacritic('celeste', 'Nintendo Switch', 8.7, 3080),
    metacritic('celeste', 'PC', 8.5, 1137),
    metacritic('celeste', 'PlayStation 4', 7.8, 553),
    metacritic('celeste', 'Xbox One', 7.8, 473),
  ],
  'resident-evil-4': [
    steam(2050650, 96, 74932),
    metacritic('resident-evil-4', 'PlayStation 5', 9, 11151),
    metacritic('resident-evil-4', 'PC', 8.7, 1795),
    metacritic('resident-evil-4', 'Xbox Series X', 8.5, 653),
    metacritic('resident-evil-4', 'PlayStation 4', 8.4, 354),
  ],
  'subnautica': [
    steam(264710, 96, 190609),
    metacritic('subnautica', 'PC', 8.5, 2687),
    metacritic('subnautica', 'PlayStation 4', 7.6, 274),
    metacritic('subnautica', 'Xbox One', 8.3, 109),
    metacritic('subnautica', 'PlayStation 5', 7.7, 43),
  ],
  'the-sims-4': [
    steam(1222670, 86, 108529),
    metacritic('the-sims-4', 'PC', 4.5, 3190),
    metacritic('the-sims-4', 'PlayStation 4', 4.2, 327),
    metacritic('the-sims-4', 'Xbox One', 3.9, 75),
  ],
  'cities-skylines': [
    steam(255710, 92, 101105),
    metacritic('cities-skylines', 'PC', 8.5, 2793),
    metacritic('cities-skylines', 'PlayStation 4', 7.2, 156),
    metacritic('cities-skylines', 'Xbox One', 6.7, 95),
    metacritic('cities-skylines', 'Nintendo Switch', 7, 62),
  ],
  'street-fighter-6': [
    steam(1364780, 83, 21373),
    metacritic('street-fighter-6', 'PlayStation 5', 7.5, 1385),
    metacritic('street-fighter-6', 'PC', 7.3, 312),
    metacritic('street-fighter-6', 'Xbox Series X', 5.6, 116),
    metacritic('street-fighter-6', 'PlayStation 4', 6.6, 68),
  ],
  'tekken-8': [
    steam(1778820, 59, 28000),
    metacritic('tekken-8', 'PlayStation 5', 7.4, 1397),
    metacritic('tekken-8', 'PC', 6.2, 140),
    metacritic('tekken-8', 'Xbox Series X', 6.9, 48),
  ],
  'hatsune-miku-project-diva-mega-mix': [
    steam(1761390, 95, 10546),
    metacritic('hatsune-miku-project-diva-megamix-plus', 'PC', 8.1, 47),
  ],
  'balatro': [
    steam(2379780, 98, 106179),
    metacritic('balatro', 'PC', 8.4, 2299),
    metacritic('balatro', 'PlayStation 5', 8.1, 53),
    metacritic('balatro', 'Nintendo Switch', 8.3, 52),
    metacritic('balatro', 'Xbox Series X', 8.5, 26),
  ],
  'slay-the-spire': [
    steam(646570, 97, 77667),
    metacritic('slay-the-spire', 'PC', 7.9, 1568),
    metacritic('slay-the-spire', 'PlayStation 4', 7.5, 148),
    metacritic('slay-the-spire', 'Nintendo Switch', 8.5, 129),
    metacritic('slay-the-spire', 'Xbox One', 7.6, 36),
  ],
  'it-takes-two': [
    steam(1426210, 95, 48814),
    metacritic('it-takes-two', 'PlayStation 5', 8.8, 3661),
    metacritic('it-takes-two', 'PC', 8.8, 858),
    metacritic('it-takes-two', 'PlayStation 4', 8.9, 674),
    metacritic('it-takes-two', 'Xbox Series X', 8.9, 474),
  ],
  'overcooked-2': [
    steam(728880, 93, 14758),
    metacritic('overcooked-2', 'Nintendo Switch', 7.8, 460),
    metacritic('overcooked-2', 'PlayStation 4', 8, 165),
    metacritic('overcooked-2', 'PC', 7.7, 113),
    metacritic('overcooked-2', 'Xbox One', 7, 52),
  ],
  'nba-2k25': [
    steam(2878980, 62, 16787),
    metacritic('nba-2k25', 'PlayStation 5', 4.8, 281),
    metacritic('nba-2k25', 'PC', 3.6, 13),
    metacritic('nba-2k25', 'Xbox Series X', 5.1, 9),
    metacritic('nba-2k25', 'PlayStation 4', 2.1, 7),
  ],
  'ea-sports-fc-25': [
    steam(2669320, 53, 30206),
    metacritic('ea-sports-fc-25', 'PlayStation 5', 3, 1313),
    metacritic('ea-sports-fc-25', 'PC', 2, 150),
    metacritic('ea-sports-fc-25', 'Xbox Series X', 3.3, 53),
    metacritic('ea-sports-fc-25', 'PlayStation 4', 3.4, 20),
  ],
  'f1-24': [
    steam(2488620, 72, 6339),
    metacritic('f1-24', 'PC', 5, 172),
    metacritic('f1-24', 'PlayStation 5', 4.7, 26),
    metacritic('f1-24', 'Xbox Series X', 4.9, 14),
    metacritic('f1-24', 'PlayStation 4', 4.2, 5),
  ],
  'dead-cells': [
    steam(588650, 96, 44958),
    metacritic('dead-cells', 'Nintendo Switch', 8.3, 1538),
    metacritic('dead-cells', 'PC', 8.2, 890),
    metacritic('dead-cells', 'PlayStation 4', 7.9, 322),
    metacritic('dead-cells', 'Xbox One', 8.3, 209),
  ],
  'disco-elysium': [
    steam(632470, 92, 58712),
    metacritic('disco-elysium-the-final-cut', 'PlayStation 5', 8.3, 2235),
    metacritic('disco-elysium-the-final-cut', 'PC', 8.4, 1307),
    metacritic('disco-elysium-the-final-cut', 'PlayStation 4', 8, 133),
    metacritic('disco-elysium-the-final-cut', 'Nintendo Switch', 7.6, 114),
  ],
}
