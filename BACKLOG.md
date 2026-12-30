# Runebound backlog

Up to date for version 0.48.0. This is the only backlog: every session reads and changes it here.

**How to update it:** pull first, then move or edit the row in the same commit as the work. John decides the order, and nothing gets built from here until he says so. New ideas from him go under Next. Numbers in brackets are the version's note in `docs/notes/`.

## Waits on John

| Item | What John asked for | What he needs to decide or do |
| --- | --- | --- |
| Armor sets | At least 10 sets for every class | Pick from the 85 listed in [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md) |
| Seals | At least 30 new seals | Pick from the 40 listed in the content plan. Six are in the add-on |
| Trinkets | Work out what they are. They draw mana from the environment like seals do, to do certain actions. Each holds a couple of charges, based on how annoying it is to refill. To look into more | Pick from the 18 listed in the content plan. The nine in the add-on still have cooldowns, not charges. Also say if only the first three trinkets in the hotbar should work |
| Bosses | Lore and fights, to figure out soon | Say if the pitched story fits: five optional apprentice bosses before the level gates (levels 5 to 45), then the Runebinder after 50, called at an altar with an item from a biome |
| Fishing | The seventh side skill | Try the fishing test pack in game and send a picture of its result page. Fishing stays off until then (0.30.0) |
| Classes for his five sets | Not his ask, a suggestion: give Knight, Castle, Frost Warden, Atlas and Washi a class and a set bonus | Say if these fit: Knight for the Fighter, Castle for the Vanguard, Frost Warden for the Mage, Atlas for the Ranger, Washi for the Rogue |

## Next

| Item | What John asked for |
| --- | --- |
| Fix the hawk | The Ranger's hawk doesn't get stronger with your level like the summons do, so it can lose to a zombie from level 11 (0.47.0) |

## Found in the audit (December 30, 2026)

Bugs and gaps from a read of the code, checked again in 0.48.0. **High:** players lose something for good. **Medium:** something works wrong in play or in the tools. **Low:** small, or can't happen yet. Nothing here is started.

| Importance | Item | What goes wrong | Smallest fix |
| --- | --- | --- | --- |
| **High** | Soulbound gear is lost if you quit on the death screen | The seal takes the gear off the ground and keeps it only in memory until you respawn. Leaving clears that memory, so the item is gone. Happened in the mock game (`engine/seals.js` onPlayerDeath, `events/life.js` playerLeave) | When the player leaves, drop the waiting gear where they died, before `forget()`. Also test closing the whole world on the death screen: this may not cover it |
| **Medium** | Wounded mobs heal when they load again | The game also sends `entitySpawn` for a mob that loads back in, and `growMob` then fills its health. From level 11 on, walking away and coming back undoes a fight. The healing happened in the mock game (`events/life.js`, `engine/levels.js` growMob) | Skip `growMob` when the event's `cause` is `Loaded` |
| **Low** | Imbue seals can stop refilling | The refill uses the world clock. If the clock is set back, the seal stays at 0% until the clock catches up. Not checked: which time commands do that in the real game (`engine/imbue.js` chargeOf) | Treat the seal as full if its saved time is in the future |
| **Low** | Trinket cooldowns reset when you rejoin | They are only in memory (`engine/relics.js` useTrinket) | Leave it if trinkets get charges (see Waits on John). Save the charges on the player then |
| **Low** | Owner Lock doesn't stop imbue seals | `tryImbue` never checks the owner. It can't happen yet: no seal in the add-on turns Owner Lock on | Check the owner in `tryImbue` before an Owner Lock seal is added |
| **Low** | One small list is never emptied | `cooldown` in `engine/elements.js` keeps every mob that had a reaction until the world restarts | Clear old entries past 300, as `marks` in the same file does |

Not in this repo: the mob, armor and item skill, and its test mob Snuffwick. John's other session has those files.

| Importance | Item | What goes wrong | Smallest fix |
| --- | --- | --- | --- |
| **Medium** | Snuffwick gets stuck on one candle and slams twice | It always goes to the nearest candle, even one that is already out, and its busy time (1.74 s) is longer than its slam (1.6 s) | Pick a random candle, and shorten the second timer from 0.9 to 0.6 |
| **Medium** | The skill's preview can load the wrong model | It accepts any model whose name starts the same: `wisp` can load `wisp_bolt` (`scripts/simulate.py`) | Compare the exact name |
| **Medium** | The skill's motion check gives false alarms and misses clipping | It counts flat smoke as a solid part, reports turns too big, and only checks the parts you name (`scripts/anim_tool.py`) | Leave out flat sheets, measure the real turn, and add the "deeper than at rest" check |
| **Medium** | The skill's release test isn't saved | The script that builds the examples before each release is in a temporary folder | Move it next to `build.py` |
| **Low** | The same helper code exists two or three times | Older examples have their own copies, so a fix in one doesn't reach the others | Import them from the skill's `scripts/` folder |

## On hold

| Item | What John asked for |
| --- | --- |
| Dungeon generator | Goes inside the Bedrock Painter app, not this repo. On hold until John says so |

## Built, to try in game

The tests pass for all of these, but only John can say if they work in Minecraft.

| Item | What John asked for | What to check |
| --- | --- | --- |
| Six new summons | His own models for the toad, raven, beetle, manta, treant and dragon (0.48.0) | How the Sky Manta steers, and if crouch + tap with an empty hand sends it away |
| Summons and risen | Hit what they attack, take no fall damage, beat a zombie and grow with the enemies (0.38.0, 0.46.1, 0.47.0) | If any still misses, and if the flying ones flash red when they land |
| Summon modes | Standby, attack on sight, attack only what I hit, defend, one mode for all of them (0.43.0) | If they stop at once when the mode changes |
| Scrolls | Around 30 for every class: all 300 are in, 30 per class (0.26.0 to 0.48.0) | If the new models of 0.46.0 show and move right |
| Arcane Table | A chest screen that shows all your gear, in the book look (0.45.0) | If presses work with the PS5 controller and on the phone |
| Party switch | Spells work on other players, with a quick on and off (0.42.0) | Spells on a second player, with the switch on and off |
| Kitchen Counter and Scribing Desk | Like a crafting table, no wait, less text (0.40.0, 0.41.0, 0.43.1) | John said both work, likely on an older version. Pressing the finished item isn't confirmed |
| Food | A butcher table where carcasses are cut into ribs, loins and other parts, new crops, and more recipes like sandwiches. Seven crops and 49 meals are in (0.29.0 to 0.36.0) | Chopping, crops and what the meals do |
| Meat from more mobs | Every mob that makes sense drops a carcass, like goats and horses (0.29.0, 0.33.0, 0.34.0) | The drops |
| Side skills | Farming, Mining, Woodcutting, Butchering, Cooking and Scribing, and scrolls you learn, then copy (0.30.0, 0.31.0) | XP, perks, and learning a scroll with a tap |
| Spell hotbar | Every spell on your active weapon in a row, added on to the current slot, on touch too (0.25.0, 0.25.2, 0.27.1) | Seen on TV. Its new place beside the hotbar and the touch layout aren't confirmed |
| HUD | A more RPG style: the character card (0.24.0, 0.25.2) | Seen on TV. The touch layout isn't confirmed |
| Scythe | Held in both hands, and the swing is a horizontal slash, with a short wait between hits (0.21.0, 0.22.1) | How it looks and the wait |
| Daggers | Held backwards, with a 3D model that looks the same as the item, and a nice animation (0.21.0, 0.22.1) | How they look and the wait |
| Hold animation | Wands, staffs, scythes and the rest stop playing the eating animation. Each gets one that suits it (0.21.0, 0.22.1) | How it looks |
| Staffs, wands and sceptres | 3D models, pixel style like the spear and the scythe (0.21.0) | How they look |
| Runes | 30 general ones and 3 for each class (0.22.0) | If each one visibly does something |
| Item lore | Text when you hover an item: mana cost, minimum level, class and other important facts (0.23.0) | If it shows |
| Stats screen | A place, HUD or book to see your stats, skill levels and class level (0.23.0) | If it opens from the Grimoire |
| Code cleanup | Optimise the code, and show snippets to check it against a developer's standard (0.23.1) | If it still plays the same |
| Grimoire entries | Every entry gives at least as much information as the item lore (0.24.1) | If the pages fit |
| Hold skills | The five hold to cast skills go on any trigger (0.24.1) | Casting them on another trigger |

## Later

From the design plan in [docs/plans/classes-design-and-research.md](docs/plans/classes-design-and-research.md), not started:

- Real parties: a list with invite and leave, shared XP, then combos between classes. The Party switch stands in for now (`engine/party.js`)
- The world: small structures, dungeons built from rooms, new mobs and elites, quest givers, a guide book
- Talents and subclasses, Smithing, which class gets the trident, and save versions before release
- 16 more runes (content plan) and four wild crops ([food plan](docs/plans/food-and-side-skills.md))

## Offered or found, not asked for

- Offered, no answer from John yet: a wolf for the Ranger, recipes for the Washi and Atlas gear, and HUD extras like minion health or a level-up banner (0.24.0)
- Xbox players have no button to switch the button pictures since the Arcane Table became a chest (0.45.0)
- A hopper under the Kitchen Counter or Scribing Desk could pull out the pictures in their slots. Only the Arcane Table checks for one (0.45.0)
- The Golden Sceptre's icon has three loose pixels that may float in the hand (0.16.0)
- John's other session had its own 0.19.2. This add-on only got the scythe files from it, so any origami or relic fixes there still need comparing

## Adding new content

A new rune, spell or seal is one small file with a function in it. The nine trinkets in the add-on carry their own function too. `docs/README.md` says which note explains each.
