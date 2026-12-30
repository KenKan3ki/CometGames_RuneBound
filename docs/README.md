# Runebound: which note to open
Read HANDOFF.md first (rules, state, tests, zipping). What to do next: ../BACKLOG.md. This page only says where the details are: one file per version, notes/<version>.md. A "> Newer" line at the top of a note says what a later version changed.

## Where the code is (behavior_pack/scripts/)
main.js only starts things. events/ = what the game tells us. engine/ = classes, casting, hits, screens, HUD, summons. content/ = one file per spell, rune, seal. food/ = Butcher Table, crops, kitchen. mobs/ = Old Strawjack, the crow, his pitchfork. skills/ = side skills, learning, Scribing Desk. File by file: 0.23.1.

## Before you touch scrolls
- **The scroll rework** (all in: the four kinds, 0.53.0, main and sub for the Mage, 0.54.0, for every class, 0.62.0, weapons with Hold and 19 scrolls, 0.55.0): plans/scroll-rework.md. Read it before you touch triggers, casting, scrolls or their pictures.

## To add something, open
- **A scroll:** 0.26.0 (steps, skill_kit.js), 0.22.0 (`shapes`, `does`), 0.24.1 (`stats`), 0.30.0 (how it's learned), 0.37.0 (its test), 0.42.0 (targets and party), 0.48.2 (its picture), 0.53.0 (its `kind` and `charge`), 0.55.0 (for every class, `goes`, `starts`), 0.62.0 (what it does as a sub), 0.63.0 (with no mob there: `ctx.target`). The steps are also at the top of tools/add_spells.py.
- **A 3D model for a scroll:** 0.46.0. **A rune:** 0.22.0. **A seal:** 0.23.1, 0.51.0 (damage, wear, falls), 0.60.0 (imbue seals), 0.65.0 (reach, areas, Hold, XP, reactions, effects, Prism).
- **A summon or risen:** 0.47.0 (health and hits), 0.38.0 (shots and reach), 0.43.0 (modes), 0.46.1 (fall damage), 0.48.0 (abilities, a ride), 0.48.1 (a new format_version), 0.66.0 (KINDS in helper_fight.js, how they fly, tools/summon_fight.py, tools/check_smooth_keys.py).
- **A weapon or armor piece:** 0.21.0 (tags, animations), 0.55.0 (tools/add_weapons.py, art_scripts/held_weapons/blades/), 0.17.0 and 0.50.0 (set bonuses), 0.45.0 (gear names). **A trigger:** 0.25.0 and 0.45.0.
- **A mini boss or a mob with a script:** 0.55.0 (mobs/, tools/mobs).
- **An animal or cut of meat:** 0.33.0, 0.34.0. **A crop:** 0.29.0. **A meal:** 0.35.0. **A side skill:** 0.23.0, 0.30.0.
- **A block with slots:** 0.31.0, 0.43.1, 0.45.0 and crafting-screens.md. **A book screen:** 0.23.0. **A HUD part or message:** 0.63.0 (when something doesn't work: refuse.js, never a text), 0.24.0, 0.25.2, 0.27.1 (no variable inside a size or offset list).

## By subject, oldest first (the last one is the newest)
- **Base and first classes** (Mage, Fighter, Barbarian, Vanguard, Rogue, before 0.8.0): basics
- **Classes:** Ranger 0.8.0, Cleric 0.10.0, Bard 0.11.0, Summoner 0.12.0, Necromancer 0.13.0 (also the first handoff, Dec 23)
- **Casting and damage:** 0.22.1 waits, Hold, Hit a mob; 0.24.1 Hold skills on any trigger; 0.25.1 no hearts on swings; 0.37.0 every spell tested; 0.42.0 other players, Party switch; 0.53.0 Strike and Guard charge up (engine/charge.js); 0.54.0 main and sub scrolls (cast.js runChain), 0.62.0 for every class; 0.55.0 a held cast is 50% stronger, the hammer's fall; 0.57.0 which weapons have Hold; 0.59.0 what counts as a wall (plants don't), Hold on blocks; 0.61.0 kills by fire and falls count (hits.js `blame`); 0.63.0 skills go off with no mob there; 0.64.0 Resolve near mobs
- **Scrolls:** 0.26.0 to 0.28.0 (104, 154, 204; skills on armor, low health skills); 0.30.0 learning; 0.39.0 (254); 0.44.0 (280); 0.46.0 (294, models); 0.48.0 (300); 0.48.2 (new pictures); 0.53.0 the four kinds, charges, creative groups; 0.54.0 main and sub scrolls, the Mage; 0.62.0 for every class; 0.55.0 (319) 14 Strike, five Guard for every class; 0.58.0 creative groups in level order
- **Runes and seals:** 0.22.0 runes; 0.23.1 seals; 0.51.0 12 new seals; 0.60.0 imbue seals: bursts, kills, refill, the last burst; 0.61.0 Soulbound survives leaving; 0.62.0 a Curse as a sub pays half; 0.65.0 the other 23 seals
- **Summons and risen:** 0.14.0 four minions, Dunelatch; 0.20.0 13 risen, sending away; 0.20.1 Wisp, Spirit Wolf; 0.38.0 hitting; 0.43.0 modes; 0.46.1 fall damage; 0.47.0 numbers and growth; 0.48.0 John's six; 0.48.1 Sky Manta fix, mana back; 0.52.0 the Ranger's hawk grows; 0.64.0 the hawk for every class, its sitting pose; 0.65.1 floating down from the Sky Manta; 0.66.0 they fight, fly and shoot by script; 0.68.0 the Spindle Spider and the Frost Mammoth instead of the toad and the treant, how to rename a skill
- **Armor and weapons:** 0.16.0 John's art, ten sets; 0.16.1 scythe size; 0.17.0 set bonuses; 0.18.0 Origami Armory; 0.19.1 John's own build, relics; 0.21.0 held models; 0.50.0 bonuses for John's five sets; 0.54.0 first-person holds and the dagger's swing; 0.55.0 hammers, sabres, great axes, the scythe's hold; 0.57.0 Hold on the relics; 0.58.0 swings are formulas, never keyframes; 0.64.0 enchantments, the mace's books on hammers
- **Mini bosses and wild mobs:** 0.55.0 Old Strawjack, the crow, the pitchfork; 0.61.0 the pitchfork's crows, the flock, his Worn Scroll, grave crows, mobs that load again
- **Trinkets:** 0.19.1 the first nine; 0.49.0 charges, six new ones, chests; 0.66.0 the turning Star Compass, a smooth Vine Hook. The pouch and the ones still to come: plans/armor-scrolls-seals-trinkets-runes.md
- **Book screens:** 0.14.1 old pipeline; 0.15.0 layouts; 0.15.1 spell texts; 0.20.2 the name Grimoire; 0.23.0 lore, stats screen; 0.24.1 Grimoire pages; 0.45.0 Arcane Table; 0.57.0 the table stays still; 0.61.0 the old table screens are gone; 0.65.0 MAIN and SUB name tags; 0.66.0 what a slot's name draws no longer blinks (kitchen_ui.py `data`), conditions joined two by two; 0.67.0 the three empty screens, which shapes of a condition work in the game (tools/check_conditions.py)
- **HUD:** 0.15.2 orbs; 0.24.0 character card; 0.25.0 spell row; 0.25.2 touch; 0.27.1 the row's place; 0.63.0 no error text: sounds, puffs and glowing bars; 0.64.0 how many summons
- **Food:** 0.29.0 Butcher Table, crops; 0.31.0 Kitchen Counter; 0.33.0, 0.34.0 meats; 0.35.0 49 meals; 0.36.0 one picture; 0.40.0 no cooking time; 0.43.1 log warnings; 0.66.0 one scrolling list, 54 slots; 0.67.0 nothing over a hopper; 0.64.0 groups in the creative menu (tools/food/creative_groups.py)
- **Side skills and Scribing Desk:** 0.30.0, 0.32.0, 0.41.0; 0.66.0 one scrolling list with lines that open, Fishing on
- **Code cleanup, comparing two versions:** 0.23.1; 0.61.0 tests that stop a zip, min_engine_version
