# Prototype 1 内容验收记录

核查日期：2026-11-20。工作目录：F:/Codex/Workspaces/nexusplay/.worktrees/project2-showroom/prototype-1。仅修改 P1；沿用已有未提交工作。未部署、未提交 Git。

## 覆盖范围与计数方法

- 发布目录 37 条记录，共享已发售目录 36 条；其中 13 个同版游戏重合，Spider-Man 同一 ID 对应原版与 Remastered 两个不同版本。合计 59 个 ID、60 个游戏／版本。
- 新增 60 份完整概述；修订 27 份独立版本的短介绍，保留 33 份已有具体短介绍。27 = 23 个共享目录独有版本 + 4 个发布目录修订（GTA VI、Eletta、Fatal Fury、Fire Emblem）。同版复用不重复计数。
- 目录直接链接目标 73 个；另有 23 个 /games/:slug 兼容地址，合计 96 条有效详情路径。全部逐一在 Chrome 中检查标题和完整概述。
- 3 篇站内攻略保留并改善开头／任务预览；Fatal Fury 与 Galactic Racer 的实用步骤保留。GTA 清单改为平台与购买检查，避免在发售后仍称其即将推出。共享目录的 61 条外部攻略链接保持原文和来源；覆盖全部 36 个共享游戏。
- 新闻由 5 条增为 9 条，新增的 4 条分别报道 Eternia 的辅助工具、Galactic Racer 的车辆操作、Dragon Quest 的环境复原、Fire Emblem 的主角和赛前准备。不是重复报道同一公告。

## 页面差异与可演示入口

| 页面／类型 | 原先不足 | 本轮处理 | 本地例子 |
| --- | --- | --- | --- |
| Home | GTA 缺少故事介绍；主新闻无摘要；轮播只有标题 | 两句人物与导火索；主报道具体摘要；每张轮播有玩法句。保留天际线和原栏目数量 | http://127.0.0.1:5173/ |
| News | 5 条报道以发售为主，摘要偏泛 | 9 条真实原文；Releases / Updates 分类；按发表日期排序；未知日期单列 | http://127.0.0.1:5173/news |
| Games / 搜索筛选 | 同类卡片区别不明显；全局搜索无法找到仅发布目录收录的作品 | 专属玩法短句；只存在于发布目录的命中可到达正确详情 | http://127.0.0.1:5173/games?q=Eletta |
| Release catalogue | 与 Games 名称／用途相近，卡片不显示介绍 | 明确发布／版本用途；恢复卡片短介绍；保留既有筛选和排序 | http://127.0.0.1:5173/release-games?view=all |
| /games/:slug | 共享详情只有很薄的介绍 | 36 个共享版本的完整概述与官方来源；其余 23 条兼容路径同样有全文 | http://127.0.0.1:5173/games/portal-2 |
| /release-games/:slug | 点击后增加的信息有限，空关联栏目占位 | 37 条完整概述；游戏具体来源；有内容才展示站内关联攻略；保留报道、媒体和发售记录 | http://127.0.0.1:5173/release-games/grand-theft-auto-vi |
| Release Calendar | 缺少月份控件；平台过滤仍可能借用全平台日期；摘要与 Highlights 重复 | 平台／月份／状态 URL 筛选；展开版本和各商店日期；空月给实际有记录的月份和清除入口 | http://127.0.0.1:5173/calendar?platform=PC&month=2026-12 |
| Guides index | 预览未充分交代游戏和目标；GTA 被称为 upcoming | 具体任务预览；平台与购买检查分类；已有两篇实用攻略继续保留 | http://127.0.0.1:5173/guides |
| Guide details | 开头缺少游戏背景；GTA 购买文案仍面向预购 | 游戏短介绍 + 具体目标；保留 REV 过热等可观察步骤；GTA 检查硬件、许可和版本 | http://127.0.0.1:5173/guides/guide-fatal-fury-beginner |
| Experience | 导航图与文案只有泛化功能指令 | 每张既有入口说明画面中的游戏；进入 Showroom 后选择游戏会同步该游戏的玩法句与详情入口 | http://127.0.0.1:5173/experience |
| Compare / Recommendations / Library / Showroom 等共享入口 | 使用共享目录的泛化短句 | 由 P1 专属目录适配层统一提供对应文案；不改其业务逻辑或 P2 页面 | http://127.0.0.1:5173/showroom |

## 重要内容关联与版本修复

- 同版作品在两个目录详情复用一份概述；Spider-Man 原版与 Remastered 分开。原版记录的 PC 平台和 Remastered 素材混用已修正，原版采用 PlayStation 官方 PS4 宣传图与截图。P2 原始数据及图片不变。
- Hela 的 12 月 1 日记录来自 Microids 公告。Dragon Quest Monsters 的平台记录来自 Square Enix 同一篇官方报道：主机和 Xbox on PC 是 12 月 3 日，Steam 是 12 月 4 日。没有改变其聚合游戏日期来掩盖差异。
- Fire Emblem 的原“跨越时间”介绍已用官方四名参赛战士／愿望竞技祭资料替换。
- 日历无平台发售记录时明确写 Platform date not recorded，不把其他平台的日期当成目标平台已确认日期。
- Experience 实际示例：点击 3D Showroom → Select any game 选择 Portal 2 → 右侧介绍传送门连通表面与独立双人解谜 → View game details 进入完整概述。没有把 Experience 导航页误写成新游戏系统。

## GTA VI 最终文案

### Home
Jason wants a way out of crime, and Lucia is fresh out of prison with a plan for a better life. When an easy score goes wrong, they must rely on each other to survive a conspiracy across Leonida.

### Details
Jason Duval is trying to move beyond a life shaped by crime, while Lucia Caminos leaves prison determined to change her prospects. An apparently simple job goes wrong and pulls them into a criminal conspiracy across Leonida. Their hopes of a better life depend on trusting each other as the danger grows.

The setting stretches beyond Vice City’s neon streets. The Leonida Keys offer a tropical chain of islands with laid-back bars and dangerous waters, while Grassrivers replaces the city with wetlands and mangrove wilderness. These contrasting places give the pair’s crime story a wider setting than the city skyline alone suggests.

来源：https://www.rockstargames.com/VI 及 https://www.rockstargames.com/VI/only-in-leonida 。地点信息也从 Rockstar 页面原始内容中的 Leonida Keys／Grassrivers 描述核实，没有添加任务、地图边界或未公布活动。

## 两个其他示例

### Eletta

Turn everyday objects into traps and use them to outsmart your enemies.

Eletta is a kidnapped girl trying to escape her captors. Her attempt to get out uncovers why she was taken and gives her another reason to stop the people responsible.

Use everyday objects, distractions and environmental hazards to set traps rather than relying on straightforward attacks. Different enemies and bosses call for inventive combinations, making the room around you part of the solution.

来源：https://store.steampowered.com/app/3024120/

### FATAL FURY: City of the Wolves

Manage the REV meter in one-on-one fights, choosing simplified Smart controls or traditional Arcade inputs.

Fight one-on-one in South Town using SNK’s REV system. REV actions create offensive and defensive options, but filling the REV meter causes overheating and temporarily removes those tools.

Smart controls simplify special moves and combos, while Arcade uses traditional command inputs. This release coverage focuses on the Nintendo Switch 2 edition; its platform launch should not be read as the first release on every system.

来源：https://www.snk-corp.co.jp/webmanual/fatalfury-cotw/battle/?lang=en-US

## 验证及边界

- 全数据自动检查：60 个版本均有专属短介绍、完整概述和官方来源 URL；没有重复的短介绍或完整概述。两目录同版文案一致、Spider-Man 版本独立。
- 真实 Chrome 自动浏览：96 条详情路径；18 组页面与分辨率组合（Home、Games、发布目录、GTA、Portal 2、Fatal Fury × 1920×1080、1440×900、1024×768）。均无页面横向溢出。
- 首页在 1440×900、1024×768 下 GTA 介绍和至少一条新闻标题均在首屏可见。全部 5 张当前近期轮播在 1024px 下正文和操作按钮未超出卡片。
- 实走：新闻原文导航请求、GTA 详情／官方源、Eletta 全局搜索、Puzzle+PC 筛选→Portal 2→共享攻略、PC+12月日历→Dragon Quest、空月恢复、REV 攻略→Fatal Fury→反向攻略、Experience→Showroom→选择 Portal 2→详情、轮播切换／截图悬停／大图。
- 目视截图：Home（含 1024px）、Games、Portal 2（1024px）、GTA、News、展开的 PC 日历。浏览器 pageerror 为 0，检查脚本失败项为 0。
- TypeScript、ESLint、22 项 Vitest 和生产构建通过。现有延迟加载 Three.js chunk 约 566 kB，构建仍有体积提示；本轮没有重构 3D。
- P2 本地 /games/portal-2 实际页面仍显示原先短介绍，确认 P1 内容适配没有应用到 P2。
- 未专项重测 Socket.IO、用户实验或新移动端功能；本轮没有修改这些系统。

## 资料缺口与外站限制

- SNK Switch 2 briefing 与 StarWars.com 车辆课程的原文能核对内容，但本轮读取未获得可确认的新闻发表时间。保持 null 并在 Publication date unavailable 下展示，不用 URL、发售日或旧攻略备注推算新闻日期。
- 有聚合发售日但没有平台事件的旧记录，仍需后续查证各平台时间。日历不会自行补齐。
- 价格和评分沿用既有有来源记录，本轮未重新采集实时价格或统计数据。
- 课堂机器 Chrome 点击 Call of Duty 原文链接已发出正确外站请求，但原站响应受网络影响；报道正文通过原始官方 URL 的网页读取核查。没有把外站完整浏览器加载标为通过。

## 代表性截图

- [1440 首页](.cache/content/home-1440.png)
- [1024 首页](.cache/content/home-1024.png)
- [GTA 详情](.cache/content/gta-1440.png)
- [Portal 2 详情](.cache/content/portal-1024.png)
- [Games](.cache/content/games-1440.png)
- [News](.cache/content/news-1440.png)
- [PC 日历展开记录](.cache/content/calendar-1440.png)
- [REV 攻略](.cache/content/guide-1440.png)
- 自动浏览证据：[browser-results.json](.cache/content/browser-results.json)

## 游戏与版本清单

下表按版本去重。两个目录都出现的同版只算一次；Spider-Man 原版和 Remastered 分别计数。每行概述来自 src/data/p1Introductions.ts；有用的原短句保留在原发布记录中。

| 游戏／版本 | ID／版本键 | 代表性详情路径 | 官方来源 |
| --- | --- | --- | --- |
| Elden Ring | elden-ring | /games/elden-ring | https://store.steampowered.com/app/1245620/ |
| Hades | hades | /games/hades | https://store.steampowered.com/app/1145360/ |
| Cyberpunk 2077 | cyberpunk-2077 | /games/cyberpunk-2077 | https://store.steampowered.com/app/1091500/ |
| Baldur's Gate 3 | baldurs-gate-3 | /games/baldurs-gate-3 | https://store.steampowered.com/app/1086940/ |
| Hollow Knight | hollow-knight | /games/hollow-knight | https://store.steampowered.com/app/367520/ |
| Stardew Valley | stardew-valley | /games/stardew-valley | https://store.steampowered.com/app/413150/ |
| Minecraft | minecraft | /release-games/minecraft | https://www.minecraft.net/en-us/about-minecraft |
| Forza Horizon 5 | forza-horizon-5 | /games/forza-horizon-5 | https://store.steampowered.com/app/1551360/ |
| Halo Infinite | halo-infinite | /games/halo-infinite | https://store.steampowered.com/app/1240440/ |
| God of War | god-of-war | /games/god-of-war | https://store.steampowered.com/app/1593500/ |
| Marvel's Spider-Man | marvels-spider-man | /release-games/marvels-spider-man | https://www.playstation.com/en-us/games/marvels-spider-man/ |
| The Legend of Zelda: Tears of the Kingdom | zelda-tears-of-the-kingdom | /games/zelda-tears-of-the-kingdom | https://www.nintendo.com/us/store/products/the-legend-of-zelda-tears-of-the-kingdom-switch/ |
| Super Mario Odyssey | super-mario-odyssey | /games/super-mario-odyssey | https://www.nintendo.com/us/store/products/super-mario-odyssey-switch/ |
| Animal Crossing: New Horizons | animal-crossing-new-horizons | /games/animal-crossing-new-horizons | https://www.nintendo.com/us/store/products/animal-crossing-new-horizons-switch/ |
| Valorant | valorant | /release-games/valorant | https://playvalorant.com/en-us/ |
| HELLDIVERS 2 | helldivers-2 | /games/helldivers-2 | https://store.steampowered.com/app/553850/ |
| STAR WARS: Galactic Racer | star-wars-galactic-racer | /release-games/star-wars-galactic-racer | https://starwarsgalacticracer.com/ |
| FINAL FANTASY RESONANCE | final-fantasy-resonance | /release-games/final-fantasy-resonance | https://www.square-enix.com/asia/newsportal/en/topics/FFRS/post04.html |
| DRAGON QUEST MONSTERS: The Withered World | dragon-quest-monsters-the-withered-world | /release-games/dragon-quest-monsters-the-withered-world | https://www.square-enix.com/asia/newsportal/en/topics/dragonquest-monsters4/post05.html |
| Hela: Of Mice & Magic | hela-of-mice-and-magic | /release-games/hela-of-mice-and-magic | https://www.microids.com/fr/hela-of-mice-magic-enchantera-les-joueurs-du-monde-entier-le-1er-decembre-2026/ |
| Tales of Eternia Remastered | tales-of-eternia-remastered | /release-games/tales-of-eternia-remastered | https://en.bandainamcoent.eu/tales-of/tales-of-eternia-remastered |
| The Wolf Among Us Remastered | the-wolf-among-us-remastered | /release-games/the-wolf-among-us-remastered | https://telltale.com/games/the-wolf-among-us-remastered/ |
| Rayman Legends Retold | rayman-legends-retold | /release-games/rayman-legends-retold | https://www.ubisoft.com/en-us/games/rayman-legends-retold |
| FATAL FURY: City of the Wolves | fatal-fury-city-of-the-wolves | /release-games/fatal-fury-city-of-the-wolves | https://www.snk-corp.co.jp/webmanual/fatalfury-cotw/battle/?lang=en-US |
| The Witcher 3: Wild Hunt — Remastered | the-witcher-3-remastered | /release-games/the-witcher-3-remastered | https://www.thewitcher.com/witcher3 |
| Resident Evil Requiem | resident-evil-requiem | /release-games/resident-evil-requiem | https://store.steampowered.com/app/3764200/ |
| PRAGMATA | pragmata | /release-games/pragmata | https://store.steampowered.com/app/3357650/ |
| Monster Hunter Stories 3: Twisted Reflection | monster-hunter-stories-3 | /release-games/monster-hunter-stories-3 | https://store.steampowered.com/app/2852190/ |
| Grand Theft Auto VI | grand-theft-auto-vi | /release-games/grand-theft-auto-vi | https://www.rockstargames.com/VI |
| Fable | fable | /release-games/fable | https://www.fablethegame.com/ |
| Mycopunk | mycopunk | /release-games/mycopunk | https://store.steampowered.com/app/3247750/ |
| Halloween: The Game | halloween-the-game | /release-games/halloween-the-game | https://halloweengame.com/news/unleash-hell-upon-haddonfield/ |
| CONTROL Resonant | control-resonant | /release-games/control-resonant | https://store.steampowered.com/app/3669870/ |
| Eletta | eletta | /release-games/eletta | https://store.steampowered.com/app/3024120/ |
| Fire Emblem: Fortune's Weave | fire-emblem-fortunes-weave | /release-games/fire-emblem-fortunes-weave | https://www.nintendo.com/hk/topics/article/6TmiV6zUXU8YEQzNj5NvgQ |
| The Legend of Zelda: Ocarina of Time | zelda-ocarina-of-time | /release-games/zelda-ocarina-of-time | https://www.nintendo.com/sg/news/article/3Uvp2H1iPLLLSnR4MJgmq1 |
| Call of Duty: Modern Warfare 4 | modern-warfare-4 | /release-games/modern-warfare-4 | https://store.steampowered.com/app/4435490/ |
| Terraria | terraria | /games/terraria | https://store.steampowered.com/app/105600/ |
| Marvel's Spider-Man Remastered | marvels-spider-man-remastered | /games/marvels-spider-man | https://store.steampowered.com/app/1817070/ |
| Counter-Strike 2 | counter-strike-2 | /games/counter-strike-2 | https://store.steampowered.com/app/730/ |
| Sid Meier's Civilization VI | civilization-6 | /games/civilization-6 | https://store.steampowered.com/app/289070/ |
| XCOM 2 | xcom-2 | /games/xcom-2 | https://store.steampowered.com/app/268500/ |
| Portal 2 | portal-2 | /games/portal-2 | https://store.steampowered.com/app/620/ |
| Celeste | celeste | /games/celeste | https://store.steampowered.com/app/504230/ |
| Resident Evil 4 | resident-evil-4 | /games/resident-evil-4 | https://store.steampowered.com/app/2050650/ |
| Subnautica | subnautica | /games/subnautica | https://store.steampowered.com/app/264710/ |
| The Sims 4 | the-sims-4 | /games/the-sims-4 | https://store.steampowered.com/app/1222670/ |
| Cities: Skylines | cities-skylines | /games/cities-skylines | https://store.steampowered.com/app/255710/ |
| Street Fighter 6 | street-fighter-6 | /games/street-fighter-6 | https://store.steampowered.com/app/1364780/ |
| TEKKEN 8 | tekken-8 | /games/tekken-8 | https://store.steampowered.com/app/1778820/ |
| Hatsune Miku: Project DIVA Mega Mix+ | hatsune-miku-project-diva-mega-mix | /games/hatsune-miku-project-diva-mega-mix | https://store.steampowered.com/app/1761390/ |
| Balatro | balatro | /games/balatro | https://store.steampowered.com/app/2379780/ |
| Slay the Spire | slay-the-spire | /games/slay-the-spire | https://store.steampowered.com/app/646570/ |
| It Takes Two | it-takes-two | /games/it-takes-two | https://store.steampowered.com/app/1426210/ |
| Overcooked! 2 | overcooked-2 | /games/overcooked-2 | https://store.steampowered.com/app/728880/ |
| NBA 2K25 | nba-2k25 | /games/nba-2k25 | https://store.steampowered.com/app/2878980/ |
| EA SPORTS FC 25 | ea-sports-fc-25 | /games/ea-sports-fc-25 | https://store.steampowered.com/app/2669320/ |
| F1 24 | f1-24 | /games/f1-24 | https://store.steampowered.com/app/2488620/ |
| Dead Cells | dead-cells | /games/dead-cells | https://store.steampowered.com/app/588650/ |
| Disco Elysium - The Final Cut | disco-elysium | /games/disco-elysium | https://store.steampowered.com/app/632470/ |

## 本轮主要代码位置

- src/data/p1Introductions.ts、p1SharedCatalog.ts、p1Catalog.ts：统一短／长介绍及版本数据。
- vite.config.ts：P1 运行时将共享目录入口接到 P1 文案适配器；P2 的配置和文件没有改变。
- src/data/p1Newsroom.ts、p1GuideLibrary.ts：报道、预览和购买清单。
- src/pages/ReleaseHome.tsx、FeaturedCarousel.tsx、GameDetails.tsx、P1Experience.tsx、Discover.tsx、GuideDetail.tsx、P1Guides.tsx、P1News.tsx、P1ReleaseCalendar.tsx。
- src/components/content/P1NewsCard.tsx、src/components/games/GameCard.tsx、src/utils/p1Calendar.ts、src/styles/p1-content.css、src/main.tsx。
- src/data/p1HeroArt.ts、public/assets/p1-spider-man-original-art.jpg、p1-spider-man-original-scene.jpg：原版 PS4 对应素材，来源为 PlayStation 原版产品页。
- src/data/p1Introductions.test.ts、src/app/EditorialContent.test.tsx、src/app/Standalone.test.tsx：覆盖、版本、关联、日历与搜索回归。

运行方式：在本目录执行 npm.cmd run dev；实际访问 http://127.0.0.1:5173/ 。
