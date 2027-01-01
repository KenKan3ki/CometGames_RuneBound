# Raising the max level
John, January 1, 2027: "Theres 9 more bosses after the lvl 50 boss. So the max level will eventually be level 100". "Keep mastery at the current possible max level so 50 and soon 60 with the new boss comming. But keep this in mind". His friend builds the bosses. Nothing here is to be built before a boss is in and John says so.

**To raise it:** add the new boss's line to `GATES` in `engine/levels.js` (level, name, sigil, boss, how). `MAX_LEVEL`, mastery, the level texts and the class bars follow by themselves. `tools/t_bars.mjs` plays it with a gate at 60.

**Mastery points** a player has stay, and so does the 1% damage each gives. Their XP counts for the next level. They earn new points at the new max, after its gate is open.

Look at these too:
- The sigil: an item, its picture (`mcrpg_<sigil>`), its lore (`engine/lore.js` reads `SIGILS`).
- `isBoss` in `engine/config.js`, or hits on the boss give a Necromancer no souls, and `BOSS_XP` in levels.js.
- The boss's health: 12,000 fits only the first one after level 50 (about 5 minutes for one player, 9,000 more for each extra player). Each next one needs more, because skills keep growing 8% a level: 4.2 times at 50, 5 at 60, 8.2 at 100 (`engine/growth.js`).
- Mobs, summons and risen stop growing at level 41 (`MAX_STAGE` in `engine/helper_growth.js`), and so do the sigil bosses (`engine/tough.js`). A level 60 player would outgrow them.
- Scrolls end at level 50, so levels 51 and up teach nothing new yet.
- At level 100: the level on the HUD card has two digits and shows 99 (`cardCodes` in hud.js, `level` in tools/hud/hud_card.py). And the Fighter's page in `class_guide.js` names the levels that give an action: add 75 and 100.
