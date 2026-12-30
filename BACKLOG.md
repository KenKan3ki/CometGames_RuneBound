# Runebound backlog

Up to date for version 0.66.0. This is the only backlog: every session reads and changes it here.

**How to update it:** pull first, then move or edit the row in the same commit as the work. John decides the order, and nothing gets built from here until he says so. New ideas from him go under Next. Numbers in brackets are the version's note in `docs/notes/`.

## Waits on John

| Item | What John asked for | What he needs to decide or do |
| --- | --- | --- |
| Armor sets | At least 10 sets for every class | Pick from the 85 new ones listed in [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#armor-sets). Two per class at a time, because each one needs a lot of drawing |
| Trinket Pouch | One hotbar slot that holds three trinkets ("I like the pouch"). On his PS5: "i couldnt put any trinkets inside of it". Not in 0.66.0. Likely cause, the test that settles it and a way round: [trinket pouch](docs/plans/trinket-pouch.md). What it does: [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#trinkets) | Play the pouch test in the next test pack |
| Test pack on the phone | "I wont do the phone right now, just add it to the backlog if its still pertinent" (Dec 30). It is: touch controls and the small screen haven't been tried. The PS5 run is done | Play the next test pack on the phone too and send a picture of its results page |
| More trinkets | 15 are in the add-on, 12 more are planned | Pick which come next: [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md#trinkets) |
| Toad and tree summons | "the toad and the tree summon will be replaced soon": Summon Bog Toad and Summon Ancient Treant. He didn't say with what. **Don't polish these two meanwhile** | Bring what replaces them |

## Next

| Item | What John asked for |
| --- | --- |
| Texts from outside Runebound that start with a digit | **Found by us on December 30, John didn't ask for it. Not built.** They can break our screens. A `/title` countdown like "3" may hide the number and blank the character card, and another add-on's form called "1. Something" or an action bar like "10 coins" may do the same kind of thing. It matters for his own server. **Seen in game** only for form titles (his PS5, test pack 1.0.7), the rest is worked out. **Likely cause:** in `text - flag` the game reads a text that starts with a digit as a number. **Where:** `server_form.json` and `hud_screen.json` in `resource_pack/ui`. **A possible fix, not tried in Minecraft:** compare the start of the text with the flag, `('%.15s' * #title_text) = flag`, and keep our screens hidden until it matches. To try the countdown: `/title @s title 3` |

## Found in the audit (December 30, 2026)

Nothing open from the audit itself; a later find, texts that start with a digit, is under Next. Every row about the add-on is fixed in 0.61.0 (three of them in 0.60.0): [docs/notes/0.61.0.md](docs/notes/0.61.0.md). The two about the mob, armor and item skill, which isn't in this repo, are in version 32 of that skill, from John's other session.

## On hold

| Item | What John asked for |
| --- | --- |
| Dungeon generator | Goes inside the Bedrock Painter app, not this repo. On hold until John says so |
| Mini bosses, the other four | The first one is in: Old Strawjack, level 5 (0.55.0). The rest wait until John brings them up. "One of my friend Is currently making bosses that go after the last sigil. but I would also like mini bosses". So the bosses after level 50 come from his friend, and our Runebinder idea is dropped. Ours are the mini bosses. **Decided:** you find them in the world and can also call them, "both since we will also be making a custom server with a custom adventure to follow". So for that server they should also be placeable by hand or with a command. **Suggested, no objection so far:** five optional ones (level 5 is done; 15, 25, 35 and 45 are left), a fight of 2 to 4 minutes you can do alone, with two or three moves to learn and dodge, and each always drops a Worn Scroll and sometimes something only it has |

## Built, to try in game

The tests pass for all of these, but only John can say if they work in Minecraft.

| Item | What John asked for | What to check |
| --- | --- | --- |
| Crafting recipes the game skipped | "Non of the armors for any class appeared" in the crafting table. 231 of our 258 crafting recipes had no `unlock`, so Minecraft threw them away: class armor, hammers, sabres, great axes, runes, seals and more. All have it now, and "Move the armor up": armor comes right after our tables (0.66.0) | Crafting table, Equipment tab: if the class armor is there, with hammers and sabres after it. Then make a Knight Helmet (iron helmet and 2 white wool) |
| Summons, risen and the hawk fight by script | "the hawks dive doesnt work", the same for every flyer, and many hit nothing. Now a script flies them, lands their blows and moves their shots (0.66.0). What he saw on his PS5: [his words and results](docs/ps5-test-dec30.md) | **First:** if the hawk dives and hits, and the raven reaches its target. If they look smooth beside you, stay out of your way and come along into a house and a cave. If all eleven hurt something. If the hawk stays when told to sit |
| Summon modes | "The summons dont stop their aggression when switching between modes": a switch ends the fight at once (0.66.0) | Attack on sight, then Attack what I hit in the middle of a fight: if they stop at once |
| Wisp, Ember Imp, Frost Sprite and Rune Sentinel shots | They missed, or died on grass or a tree, and he heard it. Now they start at chest height, pass grass, follow their target and end without a sound (0.66.0) | In tall grass and between trees: if the shots get there, and if the dying sound is gone. If the Wisp, Frost Sprite and Spirit Dragon are too strong, since they win against a zombie unhurt now |
| Animations that jumped | The Tollshell shrank and grew again and again. 17 of our files had keyframes written the same way, and all are mended (0.66.0) | If the hawk, raven, golem, treant and Strawjack move without jumps |
| Arcane Table on the PS5 | "Use" and "Crouch + use" lay over the row's name, "The menu still gets fully redrawn when picking up a item", "The selecting item in your bag doesnt always work too": all three fixed (0.66.0) | If only one name shows above the circle, if all stays still when he picks a scroll up with X, and if each press on "In your bag" picks that piece. The same stillness on the Kitchen Counter and Scribing Desk |
| Recipe lists that scroll | "The left side should be a scroll and not arrows", "Same for the kitchen counter", then "Build them": one list each, no arrows or pages. The desk has lines you press to open, one at a time (0.66.0) | **PS5 first:** if the right stick scrolls the list, if he can press what he scrolled to, and if the tabs and button on the counter answer. Phone: if a drag scrolls without pressing. If a counter that already stood there gives its food back |
| Star Compass: a needle that turns | "the compass doesnt move its needle like the normal compass": it turns toward your bed now. On his PS5 it pointed right but the arm moved, which is fixed (0.66.0) | If the arm stays still while the needle turns, and if the compass looks the same in the hand |
| Vine Hook | The pull wasn't smooth: now one steady speed, and it sets you down on the ledge (0.66.0) | If the pull is smooth, and if it puts him on top |
| Fishing | The seventh side skill is on. It passed its test on his PS5 (0.66.0) | If it gives its XP line, and if the extra fish reach him |
| Bear Trap, Net Shot and Snare Trap | The Bear Trap never showed in his test, likely because the arrow hit nothing. After a second and a half the trap now comes down under where you aimed (0.66.0) | If a trap shot too high comes down where he expects |
| Atlas armor recipe | It asks for the empty map by the name Mojang's own recipes use (0.66.0) | If the four pieces can be made |
| Floating down from the Sky Manta | "If you go too far up with the manta, you run out of slow falling and can die from fall damage": slow falling now lasts until you are on the ground or in water, and you have it while you ride too (0.65.1) | If he lands unhurt from very high up, and if the slow falling icon while riding bothers him |
| Main and sub name tags | "For the arcane table, go with name tags": MAIN on a gold tag and SUB on a grey one, in the Arcane Table's circle (0.65.0). A scroll on its own, a Strike scroll and a song have no tag, our choice | If the tags read well on the phone and on the TV |
| The other 23 seals | "For the seals, go with your pick": five imbue seals, twelve for weapons, five for armor and one for any gear, 41 in all, all craftable (0.65.0). The numbers and the items they cost are ours | If Deep Breath looks off (the skill goes off at 1.2 seconds, the arm still charges for 1.5), if Purity makes poison end sooner, if the weapon moves in your hand when Trophy writes its count, and if Rift pulls mobs in without them flying past you |
| Enchantments on class weapons | "the weapons need to be enchantable like the vanguards hammer can have the same enchants as a mace" (0.64.0). Minecraft has no mace setting for custom items, so a hammer takes a sword's at the table, and Density, Breach and Wind Burst from a book: hold it and tap an anvil. The pitchfork takes a spear's, and casters' weapons a sword's, our choice | **First:** if the book goes on the hammer at the anvil, on the phone and the PS5. How high Wind Burst throws him, if Density V is too strong, if Breach does anything on a mob in armor, and if the table offers something for a wand |
| Vanguard: Resolve from being close | "being hit gives more and you passively regen some when being close": 3 a second with a hostile mob within 5 blocks, and 15 for each heart lost, up from 10 (0.64.0). The numbers are ours | If the bar fills at the right speed, and if 5 blocks is right |
| Summon count on the card | "there should be how many summons x/x you have active": the Necromancer has 3/4, the Summoner a paw and a number (0.64.0) | If he can read it on the TV and the phone |
| Food groups in the creative menu | "add smt to organise the creative inventory for the new foods/carcases and so on": Carcasses, Raw Meat, Cooked Meat, Meals, and Crops and Seeds, with the Cleaver beside the Butcher Table (0.64.0). The five groups are our choice | If they show with their names |
| The hawk, for every class | "Any class should have access to the hawk": anyone can tame one. It grows with the level of the class you play, so it gets weaker when you switch to a class of a lower level (0.64.0). "Hawk doesnt have a sitting pose": it has one now, from John's other session. It beats a zombie at every stage: 14 hearts and 2.5 a hit at first, 42 and about 10 at level 41 (0.52.0) | If it sits down on the ground when he taps it and stays put, if a hawk he already had gets stronger too, and if it stays that way after he closes and reopens the world |
| No error text on the screen | "WE NEED TO REMOVE ALL OF THEM" and "make the mana bar glow or smt instead": the red box is gone. Your class bar glows white when you can't pay, the health bar red, the class picture orange when it's not your class or level, and the rest is a sound with a small puff (0.63.0). He was away, so what replaces the messages that explained something is our choice, listed in 0.63.0. News at the left edge and the word under the crosshair stay | If the glow is easy to see on the phone and the TV, since the card is at the top left, and if it's clear which sound means what |
| Spells go off with no mob there | "those spells should activate regardless", "i dont want to limit the player in any way": 53 scrolls play on the spot you look at (0.63.0). Our choice: they cost what they always cost, and what feeds on a kill, raises the dead or needs a minion still says no, for free | If the melee ones look right on empty air, if a cast that hits nobody should cost less, and if the ones that still say no should go off too |
| Main and sub scrolls, every class | The first scroll on a button is the main one, up to three more go off where it lands, at half power and half price. On armor, all scrolls on one trigger go off together. The Mage came first (0.54.0): "The mage spells feel alot better yes", then "You can start on all the other classes too" (0.62.0). He was away, so what a sub costs and does in the other nine is our choice, listed in [the scroll rework](docs/plans/scroll-rework.md) | If a Fighter's button of two to four scrolls feels right for the actions it takes, if half-strength minions are worth a sub's place, and if it's clear in a fight which scroll was the main one. Still to hear about the Mage: if the bar lasts, and if armor going off all at once but less often is better |
| Six new summons | His own models for the toad, raven, beetle, manta, treant and dragon (0.48.0) | The Sky Manta spawns and flies (John rode it on Dec 30). Still to hear: how it steers, and if crouch + tap with an empty hand sends it away |
| Scrolls | Around 30 for every class: all 300 are in, 30 per class (0.26.0 to 0.48.0) | If the new models of 0.46.0 show and move right |
| Trinkets | Six new ones, "Yes, all on charges", and found in chests: "trinkets shouldnt be craftable" (0.49.0) | If the charge bar shows on phone and TV and the item stays still when a charge comes back, how the Vine Hook pulls, if the Echo Bell's marks show on walls, and if you see and breathe under water with the Tide Pearl |
| Old Strawjack | "add it to runebound": the scarecrow mini boss, found at night in plains or called with a pumpkin on a hay bale (0.55.0) | The fight itself worked in his test pack. With Runebound: if it is a good fight at level 5 with scrolls and seals, and if he drops the Worn Scroll |
| Strawjack's Pitchfork | Held in both hands like the scythe, jabs like the spear, sends crows (0.55.0). No Hold for now (`noHold` in `RELICS`), because a use time may change its jab | If it still looks right with Runebound on, if scrolls on Hit a mob and combos go off with the jab, and if the scythe and the others still look the same. If the jab works, ask if it needs Hold too |
| Wild crows | Flee, warn of monsters, steal shiny things, remember who feeds them, circle over your last death (0.55.0) | Feeding (hearts or smoke), gifts, theft and the circling. Fear and flight worked in his test pack |
| The audit fixes | "do all the audit fixes in the backlog" (0.61.0). He was away, so some choices are ours: a sure Worn Scroll from Strawjack once every 3 Minecraft days, 1 in 10 in between, and the pack now asks for Minecraft 26.70 | **First:** if the pitchfork still sends crows, because that fix depends on how Minecraft reports a jab. If the pack loads with nothing about the minimum version. If Soulbound gear is there once, with its enchantments, after quitting on the death screen. If a mob that burns to death gives XP, and a wounded one is still wounded when you come back (above level 10). If every 3 days feels right |
| Stronger imbue seals | "The imbued seals feel underwhelming", then "do both" and "All 4": 20 seconds, more damage, a burst every 4th hit, kills add time, hits refill it, your swings leave a trail, and one last burst at the end. The Ranger can use them now: look up and draw (0.60.0) | If the bursts stand out on the TV and the phone, if the trail hides anything in first person, if looking up and drawing works with a bow, if launched mobs take the fall, and if Storm is too strong |
| Blink goes through plants | "Tp through grass is what i mean": Blink and seven others no longer take grass, flowers and crops for a wall, and they work from paths, slabs and snow (0.59.0) | If Blink takes you through tall grass and along a village path |
| Choppy weapon swings | "The hammer, sabre, great axe, dagger and scythe's hits look like they're moving at 2fps", in first and third person (0.57.0). Those five no longer use keyframes, like the Amethyst Sword and the pitchfork, which were smooth (0.58.0). The cause is likely, not proven | If all five are smooth now, in both views. If not, 0.58.0 names what to look at next |
| Scrolls in level order | "in the category in the creative menu, the scrolls go from lowest level required to higherst level required": every scroll group does (0.58.0) | If the groups show in that order |
| Hammers, sabres and great axes | "yes hammers", a "curved sabre" and a "double axe", from wood to netherite, for the Vanguard, Fighter and Barbarian, each with its own swing. Vanilla swords, axes and the mace still take scrolls, without Hold (0.55.0) | How they look and swing in your hand, if the hammer's fall bonus is fun or too strong, and if the damage feels right |
| Hold on class weapons | "its just good to have another possible action": a held cast is 50% stronger for the same price, on caster weapons, the new weapons and daggers (0.55.0), and "Yes, add Hold" on the relic melee weapons, like the Amethyst Sword (0.57.0). Strawjack's Pitchfork has none until its jab is tried in Minecraft | It works for him on a Mage with a scroll in the Hold spot (Dec 30). Since 0.59.0, aiming at a block no longer casts the Right-click scroll first: if that hold starts clean. And if it works with the melee weapons and on the phone |
| 14 Strike and five Guard scrolls | Every class has at least three Strike scrolls, and the five Guard ones are for every class (0.55.0) | Which Strike goes off too often or too rarely, if Cinderproof and Gillstone go off in time, and if he finds where they go |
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
