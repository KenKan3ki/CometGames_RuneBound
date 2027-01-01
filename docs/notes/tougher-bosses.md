# Tougher bosses (branch `tougher-bosses`, for the version after 0.74.2)
John, December 31: "do 2": the other sigil bosses get tougher, like the Warden in 0.73.0. Built and tested here, not tried in Minecraft. He gave no fight length, so the health is our pick.

## Health, by the level of the nearest player
| Boss | Its own (up to level 10) | 11 to 20 | 21 to 30 | 31 to 40 | 41 to 50 |
| --- | --- | --- | --- | --- | --- |
| Elder Guardian | 80 | **400** | 600 | 800 | 1,000 |
| Ender Dragon | 200 | 500 | **750** | 1,000 | 1,250 |
| Wither | 600 (less on easier difficulties) | 1,000 | 1,500 | **2,000** | 2,500 |
| Warden (as in 0.73.0) | 500 | 1,000 | 1,500 | 2,000 | **2,500** |

Bold: the level where its gate holds you. **The Breeze stays as it is:** trials send several of them, and at level 10 your skills haven't started to grow. Their hits, drops and XP stay the game's.

## How it works (`engine/tough.js`, all numbers in `TOUGH`)
- **The health is set when a fight starts,** not when the boss appears: once a second while it's unhurt, or at the first hit, by the nearest player within 160 blocks. An Elder Guardian can stand there since you were level 5, and the dragon appears 100 blocks away. It never changes in the middle of a fight.
- **Elder Guardian:** Health Boost. It can give up to about 1,000 in all.
- **Wither, dragon, Warden:** the first two are immune to Health Boost, and their files stay untouched for other add-ons. Their bar stays the game's, and each tick it's put where it belongs. It isn't a straight line (`bend`): it goes down slowly at first and faster at the end. In 0.73.0 it was straight, and a big hit killed the Warden with up to half its health left, because a hit bigger than the bar kills.
- So the Wither's second half (its shield and skeletons) starts with about a third of its health left.
- End crystals give the dragon the same share of its health back as in the game. The Wither's own healing too.
- Saved on the boss as `mcrpg:boss_health`. One that was already fighting when the add-on is updated starts over from its bar.

## Measured in the tests' copy of the game
One player at the gate's level, a target that stands still and takes every hit, in seconds. Before: the Wither 8 to 39, the Elder Guardian 3 to 5 (Bard 24).

| Class | Elder, 20 | Dragon, 30 | Wither, 40 | Warden, 50 |
| --- | --- | --- | --- | --- |
| Mage | 23 | 30 | 61 | 10 (a full bar on Arcane Barrage) |
| Fighter | 20 | 33 | 59 | 45 |
| Vanguard | 19 | 36 | 94 | 115 |
| Barbarian | 18 | 16 | 35 | 39 |
| Ranger | 20 | 31 | 24 | 26 |
| Rogue | 12 | 18 | 38 | 39 |
| Cleric | 24 | 42 | 88 | 66 |
| Bard | 67 | 96 | 171 | 112 |
| Necromancer | 22 | 40 | 100 | 109 |

- A real dragon fight is much longer: it flies, its body takes a quarter of a hit, and the crystals heal it. That's why it got less.
- **Run the Necromancer's four again** once `necro-bosses` is joined. The Summoner wasn't timed.
- How: `mcrpg/balance/` in our shared folder (fight.mjs, boss.sh).

## For whoever joins it
- Changed: engine/tough.js (rewritten), engine/levels.js (`TOUGH` and the Warden's line in `growMob` are gone), tools/t_growth.mjs, BACKLOG.md, docs/README.md. HANDOFF.md isn't touched here: its rows about this build and the line "`TOUGH` in `engine/levels.js`" have to go when it's joined.
- No version number and no zip: the Necromancer build makes one for both.

## Ask John after he plays
- Does the Wither at level 40 take about a minute, and does its bar look right (slow, then faster)?
- The dragon: can scripts change its health at all in Minecraft, and do the crystals still matter?
- A monument has three Elder Guardians: is 400 each too long under water?
