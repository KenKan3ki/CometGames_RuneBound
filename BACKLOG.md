# Runebound backlog

Up to date for version 0.48.1. This is the only backlog: every session reads and changes it here.

**How to update it:** pull first, then move or edit the row in the same commit as the work. John decides the order, and nothing gets built from here until he says so. New ideas from him go under Next. Numbers in brackets are the version's note in `docs/notes/`.

## Waits on John

| Item | What John asked for | What he needs to decide or do |
| --- | --- | --- |
| Armor sets | At least 10 sets for every class | Pick from the 85 listed in [the content plan](docs/plans/armor-scrolls-seals-trinkets-runes.md) |
| Seals | At least 30 new seals | Pick from the 40 listed in the content plan. Six are in the add-on |
| Trinkets | Work out what they are. They draw mana from the environment like seals do, to do certain actions. Each holds a couple of charges, based on how annoying it is to refill. To look into more | Pick from the 18 listed in the content plan. The nine in the add-on still have cooldowns, not charges. Also say if only the first three trinkets in the hotbar should work |
| Fishing | The seventh side skill | Try the fishing test pack in game and send a picture of its result page. Fishing stays off until then (0.30.0) |
| Classes for his five sets | Not his ask, a suggestion: give Knight, Castle, Frost Warden, Atlas and Washi a class and a set bonus | Say if these fit: Knight for the Fighter, Castle for the Vanguard, Frost Warden for the Mage, Atlas for the Ranger, Washi for the Rogue |
| Main and sub scrolls | "make the first spell of a “action” like right click be considered the “main” scroll and then every other scroll after be the “sub” scroll and change their behavior", so spells combo better and 8 slots on one action are worth filling. Why, from his play testing: "using more than 1 scroll made it feel clanky and would just drain your bar too quickly. It soon became a "One scroll per action"", with about 30 scrolls per class and only 3 used per weapon. Today every scroll on a trigger goes off in order at full strength and full price; only runes care about the order (`engine/cast.js` runChain) | He likes subs as smaller copies ("yes it feels better"). **The rule as he saw it:** the first scroll is the main one, at full power and price. Each scroll after it is a sub: a small copy at half power and half price that goes off where the main one lands. A buff as a sub lasts half as long instead, and reaches you and your party near that spot. A buff as the main one is full, and an attack behind it goes off around you. Bard songs don't change. A rune still changes the scroll after it, and costs its share of that scroll's price. Example: Fireball + Homing 34 mana, Frost Nova sub + Widen 15, Arcane Shield sub 10, so 59 instead of 84. **Suggested, not confirmed by him:** three subs at most per trigger, small bars like the Fighter's pay with a slower refill, On Hit makes the next sub full strength when the main one hits, and the Mage gets it first as a test. It's for Active scrolls only (see Kinds of scrolls, below). Build it when he says so |
| Kinds of scrolls | His idea, in place of price and strength by trigger: "what if we removed that one or added specialized scrolls for the every hit and armor ones? [...] offensive scrolls (for weapons in short), defensive scrolls (for armor) and smt else. the names can change too". **Active:** the weapon buttons you press; main and sub scrolls live here. **Strike:** every hit. **Guard:** the armor triggers. **Hybrid:** fits both Active and Guard. This ends his "Any trigger" choice of Dec 24 (0.24.1), because that freedom is "not even used/used very little since it sucks always using mana (and sometimes alot) whenever you swing" | He named Active, Guard and hybrid himself, and didn't object to Strike. **What a Strike scroll costs:** hits, not mana ("pay In hits works well"). It charges as you swing and goes off by itself every few hits, and stronger ones need more hits. It has no element, so it stays different from the imbue seals (an element on every hit for 10 seconds). **Suggested, not confirmed by him:** at most two Strike scrolls per weapon; tricks like every 4th hit a Vanguard staggers the mob, a Cleric heals the most hurt party member, or a Necromancer's risen all jump on that mob; three Strike scrolls per class to start, since they hardly exist yet; and a color for each kind. The scroll's look will show its kind too: the table below. **Decided** ("this is good"): the Ranger's "Arrow hits a mob" becomes the bow's Strike spot, and scrolls already placed where they no longer fit go back to the bag (`returnGearOrphans` in `engine/gear.js` already does something like it). **What it touches:** `fitsGear` in `engine/gear_edit.js` (used by `arcane_table.js` and `weapon_screen.js`) only knows weapon or armor, not the trigger; 46 scrolls have `armor: true`, a start for Guard and Hybrid; `t_anytrigger.mjs` and `t_spells.mjs` test scrolls on every trigger. Build it when he says so |

**What a scroll's look says** (Kinds of scrolls and Redraw all 300 scroll pictures). He confirmed it on Dec 29: "It's clear enough". Not in the add-on yet.

| Look | Kind | Goes on | How it goes off |
| --- | --- | --- | --- |
| Loose sheet, red wax seal | Active | Weapon only | A button |
| Loose sheet, small steel shield | Hybrid | Weapon or armor | A button on the weapon, or armor's triggers |
| Sealed shut, round label | Strike | Weapon | By itself, every few hits |
| Sealed shut, shield label | Guard | Armor | When you get hurt, land, kill a mob or are low on health |

He also asked: "is this written somewhere?" Every scroll and its Grimoire page already say "Goes on: wand" or "Goes on: wand or armor" (`engine/facts.js`), but nothing explains the kinds. **Suggested, for when the kinds are built:** let that line say the kind too, with armor alone for Guard, and add one Grimoire page that shows the four kinds with their pictures.

## Next

| Item | What John asked for |
| --- | --- |
| **Bug:** the Arcane Table refreshes oddly and feels slow | "the new chest ui for the applying scrolls to a item table does a weird refresh and that it isn't super responsive" (Dec 29). Likely causes, from the code (`engine/arcane_table.js`) and a count in the test setup, not seen in Minecraft. **The refresh:** a press moves the picture into your bag first, then the script takes it out again and redraws. Changing trigger or weapon rewrites 18 of the 52 slots at once, and about 16 of them only swap an empty slot for a hidden picture. **The wait:** nothing changes until the script has seen the picture land, and the open table reads about 176 slots every 2 ticks, going through the whole bag more than once. **To try:** hide the other triggers' slots in `ui/arcane_table.json` so they don't get rewritten (a quick-moved scroll must still land on the open trigger), go through the bag once per look, and only look at it when something changed. The press itself can't skip the bag, so a small wait may stay. The Kitchen Counter and Scribing Desk use the same kind of press, so compare them. Ask him on which device, and which press is worst |
| Fix the hawk | The Ranger's hawk doesn't get stronger with your level like the summons do, so it can lose to a zombie from level 11 (0.47.0) |
| Hawk: a sitting pose | "Hawk doesnt have a sitting pose". It can be told to sit, but looks the same as when it stands (`perch` in `hawk.animation.json`). Goes well with Fix the hawk |
| Hawk for every class | "Any class should have access to the hawk since if you tame it and switch, its still your pet and follows you anyways". It does follow and fight after a switch, but only a Ranger can tame one, and only a Ranger gets Focus, XP and its sure hits (`engine/hawk.js`, `helper_hits.js` watchHelpers). Goes with Fix the hawk: it then grows with the level of the class you play |
| Redraw all 300 scroll pictures | "the scroll base item looks bad, so every scroll item looks bad. we need to redesign the base and every item." Being worked on in its own task: pictures only for now, nothing in the add-on changes until he says so. **Decided:** "I like the idea that loose sheets are spells that are bound to a action like L2 and that sealed shut scrolls are armor/strike scrolls". The four looks and what each one means are in the table under Waits on John. The drawing rules are in `STYLE.md` in the shared `scroll_redesign` folder, not in this repo yet |
| Hold on every class weapon | "we also need to refine the "hold to cast" and put it on every classes weapon. its just good to have another possible action". Today only the five casters have Hold (`isCasterWeapon` in `engine/classes.js`: items with `use_modifiers`, then start and release in `events/right_click.js`), and the Ranger's bow has Overdraw. Missing: Fighter, Vanguard, Barbarian, Rogue. **Decided:** "we should just make custom weapons for each", and "make a special exception and remove the hold to cast action" on the mace; vanilla swords and axes get the "Same exception". So our own weapons have Hold, and vanilla ones still take scrolls but have no Hold slot. **To make:** a weapon line for the Fighter and one for the Barbarian, wood to netherite, with Hold. The Vanguard's hammers (row below) get it too, and the Rogue's daggers only need it switched on. Suggested, not confirmed by him: the names longsword (Fighter) and battleaxe (Barbarian); holding casts a charged version, about 50% stronger for the same price, and melee classes keep their full speed while holding. Ask what bothers him about Hold today |
| Vanguard: hammers | "we also need to change vanguards weapon since a mace isn't really a easy weapon to get", then "yes hammers": craftable from wood to netherite, like the scythes and daggers. The fall bonus: "add it as a normal thing, just add a cap to it to make it different from the mace. and keep the mace as a possible vanguard weapon". Suggested, not confirmed by him: both hands, about 0.9 seconds between hits, more damage than a sword of the same material, a shove back, and a big square head on a long handle in the scythes' pixel style. Bone Maul and Dawnhammer already count as maces (`RELICS` in `engine/config.js`) |
| Vanguard: Resolve from being close | "being hit gives more and you passively regen some when being close", so nobody has to get hit on purpose. Today only hits fill it, 10 for each heart you lose, and it fades 10 seconds after a fight (`RESOURCES.resolve` in `engine/classes.js`) |
| No "not enough mana" message | "make the mana bar glow or smt instead", for every class's bar. The messages are in `engine/cast.js` (pay, payRes) and `engine/songs.js`. The Mage's "press again to overcharge" is one of them |
| Spells go off with no mob there | "those spells should activate regardless", with their sound and particles: "i dont want to limit the player in any way". 45 scrolls show "No mob in reach" or "Look at a mob", take their price and do nothing (Headbutt, Shadow Strike, Curse, Chain Lightning...). Five more wait for a poisoned or bleeding mob, two mobs, or a third hit. Ask him if a cast that hits nobody still costs its full price |
| Move the warnings | "somewhere other than the middle of the screen like below the health,mana,exp card". They're a red box under the crosshair (`rb_warn` in `tools/hud/hud_card.py`). On touch, the news already sits under the card, so both need room there |
| Summon count on the card | "For the summoner and necromancer, in the hp,mana,exp card, there should be how many summons x/x you have active." The Necromancer shows x/x: the limit is 3, or 4 from level 10. The Summoner has no limit in number (minions lock mana), so it shows only how many are active: "for the summoner, you can list how many summons are active at once in that case" (Dec 29) |
| Organise the creative inventory | "add smt to organise the creative inventory for the new foods/carcases and so on". The 178 food items have no group of their own: 17 carcasses and 49 raw cuts sit in Minecraft's Raw Food, 48 cooked cuts, 49 meals and the cheese in Cooked Food, 7 crops and 6 seeds in its Crops and Seeds, and the Cleaver is loose. Suggested, not confirmed by him: five groups of our own (Carcasses, Raw meat, Cooked meat, Meals, Crops and seeds), with the Cleaver beside the tables. It goes in `behavior_pack/item_catalog/crafting_item_catalog.json`, where the scrolls already have theirs, with a name for each group in the .lang files |
| Creative inventory: scrolls by class and kind | "each sort of scroll should be in its own category and in its own class. Example : all the active scroll for summoner are in one category, all the Guard scrolls for summoner are in another category, all the hybrid scrolls would be in their own category and so on". So one group per class and kind, in the same file as the row above, where each class has one group for all its scrolls today. Needs Kinds of scrolls first |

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

Not in this repo: the mob, armor and item skill. John's other session has those files.

| Importance | Item | What goes wrong | Smallest fix |
| --- | --- | --- | --- |
| **Medium** | The skill's preview can load the wrong model | It accepts any model whose name starts the same: `wisp` can load `wisp_bolt` (`scripts/simulate.py`) | Compare the exact name |
| **Low** | The skill's motion check gives false alarms | It counts flat smoke as a solid part and reports turns too big (`scripts/anim_tool.py` check). It no longer misses clipping: the skill has a check for that since v25 | Leave out flat sheets and measure the real turn |
| **Low** | The same helper code exists two or three times | Older examples have their own copies, so a fix in one doesn't reach the others | Import them from the skill's `scripts/` folder |

## On hold

| Item | What John asked for |
| --- | --- |
| Dungeon generator | Goes inside the Bedrock Painter app, not this repo. On hold until John says so |
| Mini bosses | On hold until John brings them up: "I'm having claude code make a model for a straw jack. dont worry about the mini bosses for now". That model is made in another session of his, so don't draw it here. It's likely the first mini boss, but he hasn't said so. "One of my friend Is currently making bosses that go after the last sigil. but I would also like mini bosses". So the bosses after level 50 come from his friend, and our Runebinder idea is dropped. Ours are the mini bosses. **Decided:** you find them in the world and can also call them, "both since we will also be making a custom server with a custom adventure to follow". So for that server they should also be placeable by hand or with a command. **Suggested, no objection so far:** five optional ones (levels 5, 15, 25, 35 and 45), a fight of 2 to 4 minutes you can do alone, with two or three moves to learn and dodge, and each always drops a Worn Scroll and sometimes something only it has |

## Built, to try in game

The tests pass for all of these, but only John can say if they work in Minecraft.

| Item | What John asked for | What to check |
| --- | --- | --- |
| Six new summons | His own models for the toad, raven, beetle, manta, treant and dragon (0.48.0) | If the Sky Manta spawns now (0.48.1). Then how it steers, and if crouch + tap with an empty hand sends it away |
| Summons and risen | Hit what they attack, take no fall damage, beat a zombie and grow with the enemies (0.38.0, 0.46.1, 0.47.0) | If any still misses, and if the flying ones flash red when they land |
| Summon modes | Standby, attack on sight, attack only what I hit, defend, one mode for all of them (0.43.0) | If they stop at once when the mode changes |
| Scrolls | Around 30 for every class: all 300 are in, 30 per class (0.26.0 to 0.48.0) | If the new models of 0.46.0 show and move right |
| Arcane Table | A chest screen that shows all your gear, in the book look (0.45.0) | John has used it: it refreshes oddly and feels slow (see Next). Which device that was isn't known, so still ask about the PS5 controller and the phone |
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
