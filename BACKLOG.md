# Runebound backlog

Up to date for version 0.59.0. This is the only backlog: every session reads and changes it here.

**How to update it:** pull first, then move or edit the row in the same commit as the work. John decides the order, and nothing gets built from here until he says so. New ideas from him go under Next. Numbers in brackets are the version's note in `docs/notes/`.

## Waits on John

| Item | What John asked for | What he needs to decide or do |
| --- | --- | --- |
| Armor sets | At least 10 sets for every class | Pick from the 85 new ones listed in [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#armor-sets). Two per class at a time, because each one needs a lot of drawing |
| More seals | At least 30 new seals. 12 are in (0.51.0) | Pick from the other 23 listed in [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#seals). A seal is always on or adds a power to your hits. Five that went off by themselves are Guard scrolls now |
| Trinket Pouch | One hotbar slot that holds three trinkets ("I like the pouch"). How it works and how to build it: [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#trinkets) | Try the pouch in the test pack and send a picture of its results page |
| More trinkets | 15 are in the add-on, 12 more are planned | Pick which come next: [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#trinkets) |
| Fishing | The seventh side skill | Try the fishing test pack in game and send a picture of its result page. Fishing stays off until then (0.30.0) |
| Main and sub scrolls for the other nine classes | "yes it feels better". The Mage has them since 0.54.0. Rules: [scroll rework](docs/plans/scroll-rework.md) | Play a Mage, and say if a button with two to four scrolls feels better than one |
| Toad and tree summons | "the toad and the tree summon will be replaced soon": Summon Bog Toad and Summon Ancient Treant. He didn't say with what. **Don't polish these two meanwhile** | Bring what replaces them |

## Next

| Item | What John asked for |
| --- | --- |
| **High:** no error text on the screen | "all the error messages like "imbued seal is 23% charged…." Need to disappear and instead be replaced by smt like sound or effects since the errors take up alot of your screeb. WE NEED TO REMOVE ALL OF THEM" (Dec 30). Not started. It replaces his earlier wish to move them "below the health,mana,exp card". For the bars he already said what he wants: "make the mana bar glow or smt instead", for every class. **Where:** `warn()` in `engine/notify.js` draws all of them (about 110 calls), as a red box under the crosshair, so the text can be turned off in one place. **Groups that could each get a sound or effect, our idea:** not enough mana or another resource (`engine/cast.js` pay and payRes, `engine/songs.js`, also the Mage's "press again to overcharge"), not ready yet (seals, trinkets), no target, wrong class or none, no room, and a few about blocks. **Ask him when it's built:** what to do with those that explain something no sound can, like picking a class first or a table that must be broken and placed again. And if the news at the left edge (`notify`) and the word under the crosshair (`aim`) stay, since they aren't errors |
| Weapons take the enchantments of their vanilla match | "the weapons need to be enchantable like the vanguards hammer can have the same enchants as a mace" (Dec 30). Not started. **Today** (`minecraft:enchantable` in behavior_pack/items): hammers, sabres, daggers, scythes, the Bone Maul and Dawnhammer take a sword's, great axes an axe's. Wands, sceptres, most staffs and the instruments take none. **Check before building:** if a custom item can take the mace's (Density, Breach, Wind Burst), and if those do anything on it, since the hammer's fall bonus is our own code (`HAMMER_FALL`) and Density may need the same. **Ask him:** what a caster weapon should take |
| Main and sub scrolls: show which is which | "Add it to the backlog" (Dec 30), after he asked if anything marks them. Not started. Today it's only words: "sub" behind the name in the Arcane Table, a line when you add one, and "As a sub" in the Grimoire. **Our idea:** in the table's circle, the main scroll's slot is bigger with a gold ring and the subs are smaller. Draw a picture for him before building it |
| Hawk: a sitting pose | "Hawk doesnt have a sitting pose". It can be told to sit, but looks the same as when it stands (`perch` in `hawk.animation.json`). |
| Hawk for every class | "Any class should have access to the hawk since if you tame it and switch, its still your pet and follows you anyways". It does follow and fight after a switch, but only a Ranger can tame one, and only a Ranger gets Focus, XP and its sure hits (`engine/hawk.js`, `helper_hits.js` watchHelpers). Since 0.52.0 it grows with its Ranger's level and keeps that strength after a switch; with this it would grow with the level of the class you play |
| Star Compass: a needle that turns | "the compass doesnt move its needle like the normal compass". A needle that turns toward your bed is made. He tries it in the test pack first, then it goes in the add-on |
| Vanguard: Resolve from being close | "being hit gives more and you passively regen some when being close", so nobody has to get hit on purpose. Today only hits fill it, 10 for each heart you lose, and it fades 10 seconds after a fight (`RESOURCES.resolve` in `engine/classes.js`). He noticed it in game on Dec 30: "the vanguards bar doesnt fill up from being close to mobs". Then "Not now": the weapon swings come first. **Numbers we offered, not confirmed:** 3 Resolve a second while a hostile mob is within 5 blocks, and 15 for each heart lost |
| Spells go off with no mob there | "those spells should activate regardless", with their sound and particles: "i dont want to limit the player in any way". 45 scrolls show "No mob in reach" or "Look at a mob", take their price and do nothing (Headbutt, Shadow Strike, Curse, Chain Lightning...). Five more wait for a poisoned or bleeding mob, two mobs, or a third hit. Ask him if a cast that hits nobody still costs its full price |
| Summon count on the card | "For the summoner and necromancer, in the hp,mana,exp card, there should be how many summons x/x you have active." The Necromancer shows x/x: the limit is 3, or 4 from level 10. The Summoner has no limit in number (minions lock mana), so it shows only how many are active: "for the summoner, you can list how many summons are active at once in that case" (Dec 29) |
| Organise the creative inventory | "add smt to organise the creative inventory for the new foods/carcases and so on". The 178 food items have no group of their own: 17 carcasses and 49 raw cuts sit in Minecraft's Raw Food, 48 cooked cuts, 49 meals and the cheese in Cooked Food, 7 crops and 6 seeds in its Crops and Seeds, and the Cleaver is loose. Suggested, not confirmed by him: five groups of our own (Carcasses, Raw meat, Cooked meat, Meals, Crops and seeds), with the Cleaver beside the tables. It goes in `behavior_pack/item_catalog/crafting_item_catalog.json`, where the scrolls already have theirs, with a name for each group in the .lang files |

## Found in the audit (December 30, 2026)

Bugs and gaps from a read of the code, checked again in 0.55.0. **High:** players lose something for good. **Medium:** something works wrong in play or in the tools. **Low:** small, or can't happen yet. Nothing here is started.

| Importance | Item | What goes wrong | Smallest fix |
| --- | --- | --- | --- |
| **High** | Soulbound gear is lost if you quit on the death screen | The seal takes the gear off the ground and keeps it only in memory until you respawn. Leaving clears that memory, so the item is gone. Happened in the mock game (`engine/seals.js` onPlayerDeath, `events/life.js` playerLeave) | When the player leaves, drop the waiting gear where they died, before `forget()`. Also test closing the whole world on the death screen: this may not cover it |
| **Medium** | Wounded mobs heal when they load again | The game also sends `entitySpawn` for a mob that loads back in, and `growMob` then fills its health. From level 11 on, walking away and coming back undoes a fight. The healing happened in the mock game (`events/life.js`, `engine/levels.js` growMob) | Skip `growMob` when the event's `cause` is `Loaded` |
| **Medium** | Mobs that burn to death give you nothing | A death by fire names no player, so there is no XP, no "Kill a mob" trigger and no Worn Scroll, also from Old Strawjack. Happened in the mock game; that Minecraft names nobody isn't confirmed (`events/life.js` creditOf and killerOf, `skills/worn.js`) | Remember which player last hurt a mob, and give them the kill if it dies within a few seconds |
| **Medium** | The pitchfork's crow hurts your own summons and pets | It hurts whatever it touches first, except players: a summoned wolf, a tamed wolf and a villager each lost 3 health in the mock game (`mobs/pitchfork.js`) | Skip friends with `isFriend` (`engine/helper_aim.js`), and villagers |
| **Medium** | Skills hurt Strawjack while he is a flock of crows | The game blocks damage then, but quick skills take health directly: 8 hits took 30 of his 160 in the mock game (`engine/hits.js` takeHealth) | `takeHealth` does nothing while his `mcrpg:state` is 2 |
| **Medium** | Strawjack can be called endlessly for Worn Scrolls | A call costs a pumpkin and a hay bale, and he gives back 1 to 3 bales and always a Worn Scroll. Those teach 140 hidden skills (`mobs/strawjack.js`, `skills/worn.js`) | John decides. Idea: the sure scroll once every few Minecraft days for each player, a small chance after that |
| **Medium** | The test run reports success when a test fails | `tools/runall.sh` prints the failure but ends with exit code 0, and `tools/pack.py` doesn't run it, so a broken version can be zipped | End with exit code 1 if anything failed, and run it from pack.py |
| **Low** | The old Arcane Table screens can't be reached | They only open if the game can't give the table slots, and a game that old can't load the table. The rules for placing scrolls exist twice because of them (`engine/stand_screen.js`, parts of `weapon_screen.js`, `gear_edit.js` and `book_screen.js`) | Delete them, about 250 lines. Keep what the chest and the Grimoire use, and change the tests that use them |
| **Low** | Skills also send the pitchfork's crows | The text says one hit in four, but a Fighter skill's hits count too: 200 of them sent 47 crows in the mock game (`mobs/pitchfork.js`) | Send them only where `events/damage.js` knows it was a swing (`swungNow`). First check that a spear jab counts as one |
| **Low** | Crows over a grave can be farmed | Killed ones are replaced within seconds: 30 in a minute in the mock game, for feathers (`mobs/crow.js` vigil) | Make them once per death |
| **Low** | The add-on allows Minecraft versions that are too old | The manifests say 1.21.130, but the Arcane Table, Kitchen Counter and Scribing Desk use format 1.26.20. Not tried on an old version | Set `min_engine_version` to 1.26.20 |
| **Low** | Imbue seals can stop refilling | The refill uses the world clock. If the clock is set back, the seal stays at 0% until the clock catches up. Not checked: which time commands do that in the real game (`engine/imbue.js` chargeOf) | Treat the seal as full if its saved time is in the future |
| **Low** | Owner Lock doesn't stop imbue seals | `tryImbue` never checks the owner. It can't happen yet: no seal in the add-on turns Owner Lock on | Check the owner in `tryImbue` before an Owner Lock seal is added |
| **Low** | One small list is never emptied | `cooldown` in `engine/elements.js` keeps every mob that had a reaction until the world restarts | Clear old entries past 300, as `marks` in the same file does |

Not in this repo: the mob, armor and item skill. John's other session has those files.

| Importance | Item | What goes wrong | Smallest fix |
| --- | --- | --- | --- |
| **Low** | The skill's motion check gives false alarms | It counts flat smoke as a solid part and reports turns too big (`scripts/anim_tool.py` check). It no longer misses clipping: the skill has a check for that since v25 | Leave out flat sheets and measure the real turn |
| **Low** | The same helper code exists two or three times | Older examples have their own copies, so a fix in one doesn't reach the others | Import them from the skill's `scripts/` folder |

## On hold

| Item | What John asked for |
| --- | --- |
| Dungeon generator | Goes inside the Bedrock Painter app, not this repo. On hold until John says so |
| Mini bosses, the other four | The first one is in: Old Strawjack, level 5 (0.55.0). The rest wait until John brings them up. "One of my friend Is currently making bosses that go after the last sigil. but I would also like mini bosses". So the bosses after level 50 come from his friend, and our Runebinder idea is dropped. Ours are the mini bosses. **Decided:** you find them in the world and can also call them, "both since we will also be making a custom server with a custom adventure to follow". So for that server they should also be placeable by hand or with a command. **Suggested, no objection so far:** five optional ones (level 5 is done; 15, 25, 35 and 45 are left), a fight of 2 to 4 minutes you can do alone, with two or three moves to learn and dodge, and each always drops a Worn Scroll and sometimes something only it has |

## Built, to try in game

The tests pass for all of these, but only John can say if they work in Minecraft.

| Item | What John asked for | What to check |
| --- | --- | --- |
| Six new summons | His own models for the toad, raven, beetle, manta, treant and dragon (0.48.0) | If the Sky Manta spawns now (0.48.1). Then how it steers, and if crouch + tap with an empty hand sends it away |
| Summons and risen | Hit what they attack, take no fall damage, beat a zombie and grow with the enemies (0.38.0, 0.46.1, 0.47.0) | If any still misses, and if the flying ones flash red when they land |
| Summon modes | Standby, attack on sight, attack only what I hit, defend, one mode for all of them (0.43.0) | If they stop at once when the mode changes |
| Scrolls | Around 30 for every class: all 300 are in, 30 per class (0.26.0 to 0.48.0) | If the new models of 0.46.0 show and move right |
| Trinkets | Six new ones, "Yes, all on charges", and found in chests: "trinkets shouldnt be craftable" (0.49.0) | If the charge bar shows on phone and TV and the item stays still when a charge comes back, how the Vine Hook pulls, if the Echo Bell's marks show on walls, and if you see and breathe under water with the Tide Pearl |
| The Ranger's hawk | It grows with your Ranger level like the summons, and beats a zombie at every stage: 14 hearts and 2.5 a hit at first, 42 and about 10 at level 41 (0.52.0) | If a hawk he already had gets stronger too, and if it stays that way after he closes and reopens the world |
| Old Strawjack | "add it to runebound": the scarecrow mini boss, found at night in plains or called with a pumpkin on a hay bale (0.55.0) | The fight itself worked in his test pack. With Runebound: if it is a good fight at level 5 with scrolls and seals, and if he drops the Worn Scroll |
| Strawjack's Pitchfork | Held in both hands like the scythe, jabs like the spear, sends crows (0.55.0). No Hold for now (`noHold` in `RELICS`), because a use time may change its jab | If it still looks right with Runebound on, if scrolls on Hit a mob and combos go off with the jab, and if the scythe and the others still look the same. If the jab works, ask if it needs Hold too |
| Wild crows | Flee, warn of monsters, steal shiny things, remember who feeds them, circle over your last death (0.55.0) | Feeding (hearts or smoke), gifts, theft and the circling. Fear and flight worked in his test pack |
| Blink goes through plants | "Tp through grass is what i mean": Blink and seven others no longer take grass, flowers and crops for a wall, and they work from paths, slabs and snow (0.59.0) | If Blink takes you through tall grass and along a village path |
| Choppy weapon swings | "The hammer, sabre, great axe, dagger and scythe's hits look like they're moving at 2fps", in first and third person (0.57.0). Those five no longer use keyframes, like the Amethyst Sword and the pitchfork, which were smooth (0.58.0). The cause is likely, not proven | If all five are smooth now, in both views. If not, 0.58.0 names what to look at next |
| Scrolls in level order | "in the category in the creative menu, the scrolls go from lowest level required to higherst level required": every scroll group does (0.58.0) | If the groups show in that order |
| Hammers, sabres and great axes | "yes hammers", a "curved sabre" and a "double axe", from wood to netherite, for the Vanguard, Fighter and Barbarian, each with its own swing. Vanilla swords, axes and the mace still take scrolls, without Hold (0.55.0) | How they look and swing in your hand, if the hammer's fall bonus is fun or too strong, and if the damage feels right |
| Hold on class weapons | "its just good to have another possible action": a held cast is 50% stronger for the same price, on caster weapons, the new weapons and daggers (0.55.0), and "Yes, add Hold" on the relic melee weapons, like the Amethyst Sword (0.57.0). Strawjack's Pitchfork has none until its jab is tried in Minecraft | It works for him on a Mage with a scroll in the Hold spot (Dec 30). Since 0.59.0, aiming at a block no longer casts the Right-click scroll first: if that hold starts clean. And if it works with the melee weapons and on the phone |
| 14 Strike and five Guard scrolls | Every class has at least three Strike scrolls, and the five Guard ones are for every class (0.55.0) | Which Strike goes off too often or too rarely, if Cinderproof and Gillstone go off in time, and if he finds where they go |
| Main and sub scrolls, for the Mage | The first scroll on a button is the main one, up to three more go off where it lands, at half power and half price. On armor, all scrolls on one trigger go off together (0.54.0) | If it feels better and the bar lasts, if the subs go off soon enough and he can see them, and if armor going off all at once but less often is better |
| Level 1 | "Yes, at level 1": new Clerics also start with Mend, new Necromancers with Raise Dead (0.54.0) | If a new Necromancer manages with Raise Dead, which needs a fresh kill |
| How weapons look in your hand | "yes, fix them all and show me": wand, sceptre, staff and daggers are turned like Minecraft's own sword in first person (0.54.0) | How they look in your hand on the phone and on the PS5 |
| The four kinds of scrolls | Active on buttons, Strike every few hits, Guard on armor, Hybrid on both. Strike and Guard never use the bar, and the creative menu has a group for each class and kind (0.53.0) | If a Strike goes off at the right count on touch and PS5 and often enough, if Guard goes off when it should, if scrolls that no longer fit come back to the bag (also a full one), and if the 39 groups show their names |
| 12 new seals | "Those 12 are good": Momentum, First Blood, Pin, Toll, Huntsman, Venom, Bramble, Soft Landing, Barbed, Evergreen, Everlast and Gleaner, all craftable (0.51.0) | If the item in your hand jumps with Everlast, if all drops go in the bag with Gleaner, if Soft Landing saves you from a deadly fall (about 25 blocks), if Bramble stops a mob fully, and if Barbed's damage shows |
| His five armor sets | A class and a bonus: Knight for the Fighter, Castle for the Vanguard, Frost Warden for the Mage, Atlas for the Ranger, Washi for the Rogue. Recipes for Atlas and Washi armor (0.50.0) | If empty maps work in the Atlas recipe, if Atlas's Speed comes and goes smoothly, and if taunted mobs feel weaker |
| New scroll pictures | "we need to redesign the base and every item": all 300 redrawn (0.48.2). Rules and scripts: [art_scripts/scroll_redesign](art_scripts/scroll_redesign/STYLE.md) | If they read well in the bag, the Grimoire, the Arcane Table and the spell row |
| Arcane Table | A chest screen that shows all your gear, in the book look (0.45.0). "yes fit it": the rows and the circle no longer blink when you press, and it answers sooner (0.57.0). A short wait on each press stays | On the phone and the PS5: if the rows and circle stay still when you change trigger, if a quick-moved scroll goes on the open trigger, and if changing weapons quickly still feels slow |
| Party switch | Spells work on other players, with a quick on and off (0.42.0) | Spells on a second player, with the switch on and off |
| Kitchen Counter and Scribing Desk | Like a crafting table, no wait, less text (0.40.0, 0.41.0, 0.43.1) | John said both work, likely on an older version. Pressing the finished item isn't confirmed |
| Food | A butcher table where carcasses are cut into ribs, loins and other parts, new crops, and more recipes like sandwiches. Seven crops and 49 meals are in (0.29.0 to 0.36.0) | Chopping, crops and what the meals do |
| Meat from more mobs | Every mob that makes sense drops a carcass, like goats and horses (0.29.0, 0.33.0, 0.34.0) | The drops |
| Side skills | Farming, Mining, Woodcutting, Butchering, Cooking and Scribing, and scrolls you learn, then copy (0.30.0, 0.31.0) | XP, perks, and learning a scroll with a tap |
| Spell hotbar | Every spell on your active weapon in a row, added on to the current slot, on touch too (0.25.0, 0.25.2, 0.27.1) | Seen on TV. Its new place beside the hotbar and the touch layout aren't confirmed |
| HUD | A more RPG style: the character card (0.24.0, 0.25.2) | Seen on TV. The touch layout isn't confirmed |
| Scythe | Held in both hands, and the swing is a horizontal slash, with a short wait between hits. In first person it's turned like Minecraft's sword, because "it looks a little flat on the screen" (0.21.0, 0.22.1, 0.55.0) | How it looks now, and the wait |
| Daggers | Held backwards, with a 3D model that looks the same as the item. After the cut they come straight back, without the spin that looked "weird in 1st person" (0.21.0, 0.22.1, 0.54.0) | The new swing in first person, and the wait between hits |
| Hold animation | Wands, staffs, scythes and the rest stop playing the eating animation. Each gets one that suits it (0.21.0, 0.22.1) | How it looks |
| Staffs, wands and sceptres | 3D models, pixel style like the spear and the scythe (0.21.0) | How they look |
| Runes | 30 general ones and 3 for each class (0.22.0) | If each one visibly does something |
| Item lore | Text when you hover an item: mana cost, minimum level, class and other important facts (0.23.0) | If it shows |
| Stats screen | A place, HUD or book to see your stats, skill levels and class level (0.23.0) | If it opens from the Grimoire |
| Code cleanup | Optimise the code, and show snippets to check it against a developer's standard (0.23.1) | If it still plays the same |
| Grimoire entries | Every entry gives at least as much information as the item lore (0.24.1) | If the pages fit |
| Hold skills | The five hold to cast skills go on any button (0.24.1, and only buttons since 0.53.0) | Casting them on another button |

## Later

From the design plan in [docs/plans/classes-design-and-research.md](docs/plans/classes-design-and-research.md), not started:

- Real parties: a list with invite and leave, shared XP, then combos between classes. The Party switch stands in for now (`engine/party.js`)
- The world: small structures, dungeons built from rooms, new mobs and elites, quest givers, a guide book
- Talents and subclasses, Smithing, which class gets the trident, and save versions before release
- 16 more runes (content plan) and four wild crops ([food plan](docs/plans/food-and-side-skills.md))

## Offered or found, not asked for

- Offered, no answer from John yet: a wolf for the Ranger, recipes for the Washi and Atlas tools (the armor has them since 0.50.0), and HUD extras like minion health or a level-up banner (0.24.0)
- Xbox players have no button to switch the button pictures since the Arcane Table became a chest (0.45.0)
- A hopper under the Kitchen Counter or Scribing Desk could pull out the pictures in their slots. Only the Arcane Table checks for one (0.45.0)
- The Golden Sceptre's icon has three loose pixels that may float in the hand (0.16.0)
- John's other session had its own 0.19.2. This add-on only got the scythe files from it, so any origami or relic fixes there still need comparing

## Adding new content

A new rune, spell or seal is one small file with a function in it. The trinkets in the add-on carry their own function too. `docs/README.md` says which note explains each.
