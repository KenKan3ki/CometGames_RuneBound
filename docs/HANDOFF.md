> The newest version is 0.48.0: read from the end. The top sections are from December 23 and are out of date.

# Runebound: handoff for a new thread (2026-12-23, 12:16 local)

John asked (12:15): "Can you open a new thread with this context". The old thread is at its 96-attachment limit. Full working notes: (not in this repo)

## Rules (John's words)
- "Send them as .zip" / "just give me a zip with the bp and rp directly inside it": behavior_pack/ and resource_pack/ at the top of the zip.
- "dont rebuilt the whole addon until I approve": while art is being tweaked, send renders only; zip after his OK.

## Where things stand
- Source: mcrpg/src. Tools: mcrpg/tools. Renders: mcrpg/renders/<version>. Zips: mcrpg/dist.
- All ten classes are built. Latest: 0.13.0 (Necromancer), built at dist/Runebound-0.13.0.zip, NOT yet delivered to John
  (the old thread could not attach it). Deliver it first.
- 0.13.0 has: the scythe in 7 tiers like the daggers (wooden, stone, copper, iron = mcrpg:scythe, golden, diamond, netherite
  by smithing), 22x22 crescent art (tools/scythe22.py; John: "93% cleaner yes", then "Its fine for now"), held big with the
  blade forward (tools/scythe_attachable.py, angles untested in game); Souls; risen zombie and skeleton (tools/make_risen.py);
  skills Soul Siphon, Raise Dead, Bone Spear, Curse, Army of the Dead (Hold). Tests: tools/t_necro.mjs and the rest
  (sh tools/run_node.sh <test>.mjs), all pass. Nothing from 0.2.0 on is tested in game.
- Content pipeline after adding skills: tools/make_index.py, run_node.sh dump.mjs /tmp/defs.json, make_content.py,
  make_items_phase5.py, make_recipes_js.py. UI renders: rec_forms.mjs + render_jsonui.py (SCREEN=480x270).

## Next (from the plan; nothing asked yet)
- Class armor sets, an easier UI, hold/warning messages off the action bar (John: "later").
- The new Summoner minions are a separate task, which hands files to
  whoever owns mcrpg/src after John's OK.

## John's pick for the new thread (12:17 local)
- "Class armor sets": deliver dist/Runebound-0.13.0.zip first, then start the class armor sets (renders before any zip).

## UI pipeline note from the armor thread (0.14.1, Dec 23)
- The shipped src/resource_pack/ui/spellbook_form.json was post-processed by tools/fix_stacks.py (run after scale_ui.py):
  the game ignores offsets on stack_panel children, so scale_ui's [0,"-k*100%"] slot stacks fell off the page (empty spell
  editor, half-empty gear page). fix_stacks turns them into panels with one stack per slot, sets the 4 book screens to
  80% height, and shortens the Class Table cards. Pipeline: bigger.py -> scale_ui.py -> fix_stacks.py.
- tools/render_jsonui.py now ignores stack child offsets too, so previews match the game.
- Class Table page switch is the glyph button (cell 22); bow/crossbow icons use *_standby textures.
- Armor sets paused by John (16:24 local); src not touched by the armor thread since 0.14.1.

## 0.15.0 (Dec 23, ~17:45 local): easy-to-navigate screens
A thread owns mcrpg/src now. New Class Table, one-screen weapon view with the
casting circle (John asked for it back), new Grimoire, cursor memory, Back + Close top right. Details in CHANGELOG.md (0.15.0)
and that thread's notes. UI pipeline: bigger.py -> nav015.py -> scale_ui.py -> fix_stacks.py. Zip dist/Runebound-0.15.0.zip.

## 0.16.0 (Dec 24, ~01:10 UTC): John's art + ten armour sets
- dist/Runebound-0.16.0.zip. All item icons are John's (art/john_textures_dec23, via tools/john_art.py; make_content.py and
  make_items_phase5.py keep them on rerun). Armour: tools/install_armor.py (his models/textures/icons, armor_v3 item files, iron stats,
  no recipes). Held scythe cut from his 16x16 icon. Seal names fixed. Renders: renders/0.16.0. Untested in game.
- Open: his golden sceptre's sun rays are 3 loose single pixels (will float in the hand); recipes and set bonuses for armour.
- 0.17.0 (Dec 24): armour set bonuses (scripts/engine/armor_sets.js lists each and where) and 40 recipes (iron piece + 2 material). Test t_armor.mjs. Untested in game.
- 0.18.0 (Dec 24): John's Origami Armory (Washi, Atlas) via tools/install_origami.py; needs Minecraft 1.21.130. No recipes yet.

## 0.20.0 (Dec 24, ~13:00 local): new base = John's 0.19.1, more undead, sending summons away
- A thread owns mcrpg/src for this. src is John's own 0.19.1 (copy in
  art/john_runebound_0.19.1) plus the 0.20.0 changes; our 0.18.0 state is only in dist/Runebound-0.18.0.zip.
- Don't rerun the older generator tools straight over src: they predate his 0.19.1 and would put old files back (README, 0.19.1).
  Safe on it: tools/make_risen.py, tools/send_away.py, tools/check_summons.py.
- Also in it: John's scythe animations from his 0.19.2 (art/john_scythe_anims_0.19.2). John: 0.19.2 changed "Only the scythes", so this is his full 0.19.2.
- Zip dist/Runebound-0.20.0.zip, sheet renders/0.20.0/necromancer-undead.png. What changed: CHANGELOG.md, 0.20.0. Untested in game.

- 0.20.2 (Dec 24, 14:40 local, Summoner minions thread): built from the unpacked dist/Runebound-0.20.1.zip plus the "Grimoire" rename only (book_apprentice.json display name, config.js BOOK_TIERS name, en_US/en_GB itemGroup "Tables and Grimoire", manifests 0.20.2), not from src, because the held weapon animations thread now owns src. The same rename and manifest bump are in src too.

## Held weapons: IN since 0.21.0 (Dec 24, ~15:45 local, John: "Build it")
- **src is free and equals dist/Runebound-0.21.0.zip.** Installed with weapons_v1/tools/install.py; the lines below are how it was planned. No use_animation was set: the pose is off by the override alone.
- New casters, scythes or daggers need their mcrpg: tag and an attachable (CHANGELOG.md, 0.21.0). The rune build merges on top of this version.
- A thread made these (previews in renders/weapons_v1/).
- Staging pack weapons_v1/pack (resource pack part only, written by weapons_v1/tools/build_pack.py; checks in check.py). To install: copy it over src/resource_pack,
  give the items the tags in weapons_v1/pack/tags.json, minecraft:use_animation "none" on the casters, minecraft:swing_duration 0.45 on scythes and 0.4 on daggers (needs item format_version 1.21.120+).
- It overrides, by id, the game's own animations use_item_progress, attack.positions, attack.rotations, look_at_target.ui, first_person breathing_bob / swap_item / attack_rotation / empty_hand and
  controller.render.player.first_person (copied from 1.26.70.3, conditional on our item tags). No player.entity.json.

## 0.22.0 (Dec 24, evening): the rune system and 57 new runes
- Built on 0.21.0 by the content plan thread. What and how: CHANGELOG.md, 0.22.0. Untested in game.
- New skills need `shapes` and `does` so runes know if they fit. tools/make_content.py and make_recipes_js.py must not be run over src (they change John's texts); runes go in with tools/add_runes.py.
- Found, not changed: skills on "Hit a mob" go off on the same tick as the weapon's own hit, so the game's half second of protection probably swallows their damage.

## 0.22.1 (Dec 24, ~19:40 local): waits between hits and held casts, and damage on "Hit a mob"
- src was free and equal to dist/Runebound-0.22.1.zip until 0.23.0 (below). Built on 0.22.0 by the held weapons thread. What and how: CHANGELOG.md, 0.22.1. Untested in game.
- To zip: python3 tools/pack.py <version> (it sets the version from 0.22.0: change `old` first; it also drops extra data that PNG files get when written here).
- Weapon numbers live in weapons_v1/tools: install.py (waits, use time) and build_pack.py (animations). HOLD_FULL and HOLD_REST in config.js must match rounds() there.
- Check in game: do scythes and daggers really wait between hits, can you still hold right-click right after a scythe swing, and does the raised pose keep time with the cast.

## 0.23.0 (Dec 24, ~20:30 local): item lore and the stats screen
- src was free and equal to dist/Runebound-0.23.0.zip until 0.23.1 (below) (apart from the extra PNG data pack.py drops). Built on 0.22.1. What and how: CHANGELOG.md, 0.23.0. Untested in game.
- New content gets its lore by itself (engine/lore.js reads the content files). Farming, mining and the like: one line each in SIDE_SKILLS (engine/stats.js) and they show on the stats screen.
- Set bonus and trinket numbers: change them in SET_BONUS (armor_sets.js) and TRINKETS (relics.js) only.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.22.1: change it to 0.23.0 first).
- Screens: edit tools/stats_screen.py or ui_base, then sh tools/build_ui.sh.

## 0.23.1 (Dec 24, evening local): code cleanup
- **src is free and equals dist/Runebound-0.23.1.zip** (apart from the extra PNG data pack.py drops). Built on 0.23.0. What and how: CHANGELOG.md, 0.23.1. Untested in game.
- main.js is only the start now: event code is in scripts/events/, each book screen has its own file. The list is in CHANGELOG.md, 0.23.1, "Where the code lives".
- A new seal: one file in content/seals/ (functions explained in engine/seal_hooks.js), then make_index.py, dump.mjs and add_seals.py.
- Before zipping a change that shouldn't alter play: tools/replay.sh on the old and new scripts, then compare the two files. Cost of standing still: tools/idle_cost.sh.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.23.0: change it to 0.23.1 first).

## 0.24.0 (Dec 24, ~20:01 local): the character card HUD
- **src is free and equals dist/Runebound-0.24.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.23.1. What and how: CHANGELOG.md, 0.24.0. Untested in game.
- New messages: notify() = news at the left edge, warn() = why nothing happened, aim() = a word under the crosshair (engine/notify.js; ctx.notify and ctx.warn in skills and runes).
- Don't edit ui/hud_screen.json by hand: change tools/hud/hud_card.py and run it on src/resource_pack. A new class or bar colour: CLASSES order, ICON and LAYER there.
- A seal that lowers max mana: the bar is then never full; mark the missing end in hud_card.py ("_" codes say how much is left).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.23.1: change it to 0.24.0 first).

## 0.24.1 (Dec 24, ~21:40 local): fuller Grimoire pages, Hold skills on any trigger
- **src is free and equals dist/Runebound-0.24.1.zip** (apart from the extra PNG data pack.py drops). Built on 0.24.0. What and how: CHANGELOG.md, 0.24.1. Untested in game.
- A new skill needs `stats` in its file (its numbers, for the lore and the Grimoire's cards); a new summon also `minion`. Run t_grimoire.mjs after adding any skill, rune or seal: it says what doesn't fit or is missing.
- No skill is tied to Hold any more.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.24.0: change it to 0.24.1 first).

## 0.25.0 (Dec 24, ~21:50 local): the spells on your weapon beside the hotbar
- **src is free and equals dist/Runebound-0.25.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.24.1. What and how: CHANGELOG.md, 0.25.0. Untested in game.
- After a new spell or a new spell icon: python3 tools/hud/row_art.py src/resource_pack src/behavior_pack/scripts (t_row.mjs fails until you do).
- A new trigger: a sign for it in tools/hud/row_art.py (SIGN, LET) and in engine/hud.js (SIGN). More than 4 triggers on one weapon: COLS in hud_card.py and ROW_TRIGGERS in hud.js.
- If the row is empty or purple and black in game, the '%.Ns' cuts in ui/hud_screen.json failed: that is the first thing to look at. spell_row_v1/ was the staging copy and isn't needed any more.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.24.1: change it to 0.25.0 first).

## 0.25.1 (Dec 24, ~22:00 local): Mage swings never spend hearts
- **src is free and equals dist/Runebound-0.25.1.zip** (apart from the extra PNG data pack.py drops). Built on 0.25.0. One change, in pay() of engine/cast.js: CHANGELOG.md, 0.25.1. Untested in game.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.25.0: change it to 0.25.1 first).

## 0.25.2 (Dec 24, ~22:20 local): the character card and spell row on touch
- **src is free and equals dist/Runebound-0.25.2.zip** (apart from the extra PNG data pack.py drops). Built on 0.25.1. What and how: CHANGELOG.md, 0.25.2. Untested in game.
- John plays on a phone with touch controls: check every new screen part there too (tools/hud/touch_show.py draws on his screenshot, 511x236 units).
- The game's hearts show only while the title has no {card} (hearts() in tools/hud/hud_card.py). Hearts and card both on screen in game = that test failed; neither = look at the same place.
- hud_touch_v1/ and spell_row_v1/ were staging copies and aren't needed any more.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.25.1: change it to 0.25.2 first).

## 0.26.0 (Dec 24, ~23:55 local): 50 more scrolls, skills on armor
- **src is free and equals dist/Runebound-0.26.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.25.2. What and how: CHANGELOG.md, 0.26.0. Untested in game.
- Batch 1 of the scroll list: 5 more per class, levels 3 to 12, now 104 scrolls. Skipped, need a model: Ranger's Caltrops (level 7) and Net Shot (level 11). The next batch starts at each class's next lowest levels in the content plan doc.
- Icons drawn with the bedrock-mob skill (scroll_icons_batch1/: list.md, pictures.py, scrolls50.py), approved by John ("Use them as they are"); Grave Hands and Fetch were the two weakest. 20x20.
- A new skill: copy a close one, use ctx helpers from engine/skill_kit.js, `armor: true` if it may go on armor, then tools/add_spells.py (its header has the steps; it also finds two scrolls with the same recipe) and tools/hud/row_art.py. All tests at once: sh tools/runall.sh.
- Found, not changed: older skills play "game.player.attack.sweep" and "mob.wolf.howl", which aren't in Bedrock's sound list, so they're probably silent. The new skills use item.spear.attack_miss for a swing.
- The shared folder is slow and adds data to PNGs: work in a local copy. RB_ROOT=<folder with src/> python3 tools/pack.py <version> packs from there in 2 seconds.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.25.2: change it to 0.26.0 first).

## 0.27.0 (Dec 25, ~01:15 local): 50 more scrolls, soft landings, the beat
- **src is free and equals dist/Runebound-0.27.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.26.0. What and how: CHANGELOG.md, 0.27.0. Untested in game.
- Batch 2 of the scroll list: 5 more per class, levels 11 to 24, now 154 scrolls (15 per class, 19 for the Summoner). Skipped, need a model: Rally Banner, Straw Decoy, Bear Trap, Summon Bog Toad, Summon Storm Raven, Bone Prison, and batch 1's Caltrops and Net Shot. The next batch starts at each class's next lowest levels in the content plan doc.
- Icons drawn with the bedrock-mob skill (scroll_icons_batch2/), approved by John ("Use them as they are"); Fresh Trail, Thorn Leash and Heavy Landing were the weakest.
- To add skills in bulk: spells2.txt and build.py (not in this repo) show the format; then tools/add_spells.py and tools/hud/row_art.py. The "10 skills" counts in the class tests are now 15.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.26.0: change it to 0.27.0 first).

## 0.27.1 (Dec 25, ~01:40 local): the spell row back to its place
- **src is free and equals dist/Runebound-0.27.1.zip** (apart from the extra PNG data pack.py drops). Built on 0.27.0. Only ui/hud_screen.json changed. What and why: CHANGELOG.md, 0.27.1. Not seen in game yet.
- Never put a variable ("$x") inside a size or offset list in a screen file: the game drops the whole list. Seen in game Dec 25. hud_card.py and t_row.mjs check it for the HUD.
- Seen in game on John's PlayStation (0.27.0): the character card, no hearts beside it, and the spell row's signs (so the text cuts work).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.27.0: change it to 0.27.1 first).

## 0.28.0 (Dec 25): src is free
- src = 0.28.0: 204 scrolls (20 per class, 24 for the Summoner). dist/Runebound-0.28.0.zip. What changed: CHANGELOG.md, section 0.28.0.
- Whoever takes src next: write a TAKEN section here first, work on a copy, set `old=` in tools/pack.py to [0,28,0], run tools/runall.sh before you zip.
- Not tried in Minecraft yet. The scrolls thread takes src again only if John asks for the next 50.

## 0.29.0 (Dec 25, ~03:20 local): Butcher Table, seven crops, script version 2.4.0
- **src is free and equals dist/Runebound-0.29.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.28.0. What and how: CHANGELOG.md, 0.29.0. Untested in game.
- Next on src: the side skills thread. scripts/food/signals.js is where Butchering and Farming hook in (onFood("chop"), onFood("harvest")). The food thread builds the kitchen and its 29 meals in mcrpg/food/ and takes src again after that.
- Pictures approved by John 03:16 ("good"): food/icons_v2 over food/icons. New art goes in with tools/food/install.py.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.28.0: change it to 0.29.0 first).

## 0.30.0 (Dec 25, ~10:10 local): side skills, learning scrolls, the Scribing Desk, Twin Cut fix
- **src is free and equals dist/Runebound-0.30.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.29.0. What and how: CHANGELOG.md, 0.30.0. Untested in game.
- Pictures approved by John 09:58 ("Use them as they are"): skills/sheets/. Twin Cut fix from fixes/twin_cut/ is in; its new icon isn't (John hasn't picked).
- **New scrolls from now on**: no crafting recipe files (add_spells.py skips them; the 200 old ones are archived). Keep `recipe` in the skill's file: the Scribing Desk uses its ingredients. Hidden skills go in the WORN list in scripts/skills/learn.js.
- **Kitchen**: Cooking is ready in scripts/skills/side.js, hidden until a file calls ready("cooking"). The kitchen should tell() food/signals.js when a meal is cooked, with its level and the player.
- Fishing waits for John's test (skills/fishing_test/).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.29.0: change it to 0.30.0 first).

## 0.31.0 (Dec 25, ~10:56 local): the Kitchen Counter and 29 meals
- **src is free and equals dist/Runebound-0.31.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.30.0. What and how: CHANGELOG.md, 0.31.0. Untested in game. Needs Minecraft 26.70 for the counter.
- Cooking is on in the side skills (counter.js gives the XP with gain, not through food/signals.js).
- **A second block with slots** (Scribing Desk): ui/data_driven_container_screen.json is shared. Add your title with hook() in tools/food/kitchen_ui.py, never write that file from nothing. Sizes and textures: food/kitchen/code/SCREEN.md.
- Twin Cut has its new picture (John picked 3).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.31.0).

## 0.32.0 (Dec 25, ~11:00 local): the Scribing Desk is a crafting table with a book
- **src is free and equals dist/Runebound-0.32.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.31.0. What and how: CHANGELOG.md, 0.32.0. Untested in game. Needs Minecraft 26.70 for the desk too.
- tools/food/kitchen_ui.py has one more line (lack_over: red over the picture of what's missing), and food/counter.js looks before it takes a picture out of a bag. Take both from src before you rerun older copies of the kitchen's installer.
- t_kitchen.mjs now expects two screens in ui/data_driven_container_screen.json. A third block with slots: add 2 to its number and use hook().
- Left for the side skills: Fishing, after John's test (skills/fishing_test/).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.32.0).

## 0.33.0 (Dec 25, ~12:35 local): meat for 13 more animals
- **src is free and equals dist/Runebound-0.33.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.32.0. What and how: CHANGELOG.md, 0.33.0. Untested in game.
- A new animal = one row at the end of scripts/food/animals.js (22 of 31 used), its carcass and meats in tools/food/install.py, 16x16 pictures, then install.py ROOT ART VANILLA nocrops.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.33.0).

## 0.34.0 (Dec 25, ~13:20 local): 25 more cuts of meat
- **src is free and equals dist/Runebound-0.34.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.33.0. What and how: CHANGELOG.md, 0.34.0. Untested in game.
- What each animal gives: chops in scripts/food/animals.js. A new cut = one row in CUTS in tools/food/install.py, a raw and a cooked picture, and its place in a chop.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.34.0).

## 0.35.0 (Dec 25, ~13:40 local): 20 more meals, recipe book with pages
- **src is free and equals dist/Runebound-0.35.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.34.0. What and how: CHANGELOG.md, 0.35.0. Untested in game.
- A container has 54 slots at most, so the Kitchen Counter's book turns pages by script, like the Scribing Desk. A new meal = one row in scripts/food/meals.js, a picture in the icons folder, then tools/food/install_kitchen.py on a local copy.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.35.0).

## 0.36.0 (Dec 25, ~14:25 local): a new Calamari Wrap picture
- **src is free and equals dist/Runebound-0.36.0.zip** (apart from the extra PNG data pack.py drops). Only mcrpg_calamari_wrap.png changed since 0.35.0. Untested in game.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.36.0).

## 0.37.0 (Dec 25, ~15:55 local): every spell passes its own test
- **src is free and equals dist/Runebound-0.37.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.36.0. What and how: CHANGELOG.md, 0.37.0. Untested in game.
- tools/t_spells.mjs has a test for each of the 204 spells, on tools/strict.mjs. sh tools/runall.sh runs it with the others. A new or changed spell needs its line in PAGE there.
- Every cast is `sure` now (engine/cast.js): its damage counts right after another hit. An arrow of a skill that has to count too needs `full` (engine/arrows.js).
- John hasn't decided whether area skills should spare other players (39 of them hurt a player next to the mob).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.36.0: change it to 0.37.0 first).

## 0.38.0 (Dec 25, evening): the summons hit what they attack
- **src is free and equals dist/Runebound-0.38.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.37.0. What and how: CHANGELOG.md, 0.38.0. Untested in game.
- The next zip from the same thread is batch 4 of the scrolls (50); it takes src only to copy them in.
- New: engine/helper_aim.js (shots of summons) and engine/helper_hits.js (their close hits). A summon or shot that is added or changed needs the same numbers in SHOTS or FIGHTERS as in its entity file; tools/t_helpers.mjs tests all 21.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.37.0: change it to 0.38.0 first).

## 0.39.0 (Dec 25, evening): 50 more scrolls, 254 in all
- **src is free and equals dist/Runebound-0.39.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.38.0. What and how: CHANGELOG.md, 0.39.0. Untested in game.
- Working on a copy of 0.38.0? Put your changes on top of this src. 0.39.0 changed scripts/engine/{api,cast,classes,elements,hits,hud_icons,moments,skill_kit}.js, events/{damage,life,melee}.js, food/meal_effect.js, skills/learn.js, content/index.js, content/spells/{rend,eviscerate}.js, item_texture.json, the crafting catalog, both manifests and all of textures/spell_ui/row.
- Pictures: scroll_icons_batch4/final (John picked redraw version 1 for Earthbind, Elemental Surge and Ghost Step).
- 48 skills now also hurt a player next to the mob; John hasn't decided on that.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.38.0: change it to 0.39.0 first).

## 0.40.0 (Dec 25, evening): the Kitchen Counter is a crafting table
- **src is free and equals dist/Runebound-0.40.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.39.0. Untested in game. Next: the Scribing Desk, by the side skills thread.
- Changed: blocks/kitchen_counter.json, scripts/engine/lore.js, scripts/food/{counter,kitchen}.js, scripts/skills/side.js, ui/kitchen.json, both manifests; tools/food/{kitchen_ui,kitchen_show}.py, rec_counter.mjs, t_kitchen.mjs.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.40.0).
- How it's done, for the Scribing Desk to match (changed files; picture: food/sheets/counter-like-crafting-table.png):
  - **No wait:** the result slot holds a marked picture (RESULT in its name) as soon as the food fits. A press quick-moves it to the bag; pressed() removes it and make() reads the slots again, uses the food and hands over the real item. Nothing is used before the press.
  - **Toggle:** drawBook()'s s.can = dishes where bag + counter hold at least one ingredient (a bowl alone doesn't count); order stays: makeable, missing (red), locked. Pictures textures/ui/craft_toggle_off / craft_toggle_on, 27x15.
  - **Centering:** slots + gap + arrow + gap + result have equal space left and right (TV 176 wide: 37, 36, 9, 22, 9, 26, 37), vertically around y 44, halfway between the title and "Inventory". Arrow is textures/ui/arrow_large. Phone: the machine panel is exactly as big as its contents and centered, offset 4.
  - **Text:** only the title, the tab's name, "1/2" and one red line when the level is too low. Hints (pale pictures) only for a recipe picked in the book. Page arrows sit at the bottom of the page (TV y 140).
  - The desk still uses STEPS, STRIP and the slot templates of kitchen_ui.py; they are kept.

## 0.41.0 (Dec 25, evening): the Scribing Desk is a crafting table too
- **src is free and equals dist/Runebound-0.41.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.40.0. What and how: CHANGELOG.md, 0.41.0. Untested in game.
- Changed: blocks/scribing_desk.json, scripts/skills/{desk_recipes,scribing_desk}.js, ui/scribing_desk.json, both manifests; tools/skills/{desk_ui,desk_show}.py, rec_desk.mjs, t_skills.mjs. tools/food/kitchen_ui.py lost STEPS and STRIP (nothing uses them now).
- tools/skills/install_desk.py and skills/desk/ are the 0.32.0 desk: don't rerun them over src.
- Left for the side skills: Fishing, after John's test (skills/fishing_test/).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.41.0).

## 0.42.0 (Dec 25, evening): spells hit players outside your party
- **src is free and equals dist/Runebound-0.42.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.41.0. What and how: CHANGELOG.md, 0.42.0. Untested in game.
- New: scripts/engine/party.js, the one place that says who is in your party; tools/t_party.mjs, rec_party.mjs. Changed: scripts/engine/{api,arrows,cast,classes,config,elements,grimoire_screen,hits,hunter,moments,necro,projectile,relics,skill_kit,songs}.js, events/{bow,damage,melee}.js, 58 spells and 4 runes (most only their text: "your party" for "players"), ui/spellbook_form.json, both manifests; tools/grimoire_pages.py, t_spells.mjs, t_runes.mjs, t_scrolls02*.mjs.
- A new skill uses ctx.mobsNear / foe / isFoe for targets and ctx.playersNear / isAlly for friends; it needs no player check of its own.
- Summons, risen and the hawk still fight only mobs. The summons rework hasn't started: John said "soon"; asked what he wants different.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.42.0).

## 0.43.0 (Dec 26, 02:30 local): four modes for summons and risen
- **src is free and equals dist/Runebound-0.43.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.42.0. What and how: CHANGELOG.md, 0.43.0. Untested in game: above all whether Minecraft's own mob AI drops its target when the mode changes.
- New: scripts/engine/orders.js, tools/summon_modes.py, t_orders.mjs. Changed: all 20 summon and risen entity files, scripts/engine/{api,classes,config,grimoire_screen,helper_aim,helper_hits,necro,send_away,summons}.js, events/{damage,loops}.js, spells command, dark_command, guard_spot, army_dead, raise_dead, ui/spellbook_form.json, both .lang files, both manifests.
- A new summon: give its entity file the mcrpg:bound group as the others have, then run tools/summon_modes.py.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.43.0).

## 0.43.1 (Dec 26, 02:40 local): the content log warnings of the two crafting screens
- **src is free and equals dist/Runebound-0.43.1.zip** (apart from the extra PNG data pack.py drops). Built on 0.43.0. What and how: CHANGELOG.md, 0.43.1. The fix itself is not seen in game yet.
- Changed: ui/kitchen.json, both manifests; tools/food/kitchen_ui.py, runall.sh, pack.py. New: tools/check_vars.py, gamedata/ui_vars.json.gz.
- **Copying these templates to a new screen (Arcane Table)?** The right pattern: a number on a picture (common.stack_count_label) needs `"$stack_count_required": true` on the panel around it, next to `$item_collection_name`, never on the label itself. The game reads "ignored" before a control's own variables. Templates that do it right: ghost and result in ui/kitchen.json. Then run `python3 tools/check_vars.py src/resource_pack`; pack.py makes no zip while it finds something.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.43.1).

## 0.44.0 (Dec 26, 03:00 local): the last 26 scrolls without a new model
- **src is free and equals dist/Runebound-0.44.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.43.1. What and how: CHANGELOG.md, 0.44.0. Untested in game.
- New: 26 files in content/spells with their items and pictures. Changed: scripts/content/index.js, engine/{api,classes,facts,hits,hud_icons,moments,necro,skill_kit,songs}.js, events/{damage,life}.js, skills/learn.js, item_catalog, item_texture.json, textures/spell_ui/row (its file names follow the order of the spells, so all of them changed), both manifests; tools t_spells, t_runes, t_hitmob and the counts in the class tests, t_rb, t_skills.
- Next on src: the Arcane Table, once John has picked its look.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.44.0).

## 0.45.0 (Dec 26, ~03:15 local): the Arcane Table is a chest screen
- **src is free and equals dist/Runebound-0.45.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.44.0. What and how: CHANGELOG.md, 0.45.0. Untested in game.
- New: scripts/engine/arcane_table.js and gear_names.js, ui/arcane_table.json, textures/spellbook/book/cover_wide; tools/arcane/, t_table.mjs, rec_table.mjs. Changed: blocks/arcane_table.json, scripts/engine/{gear,weapon_screen,grimoire_screen}.js, events/{interact,loops}.js, ui/_ui_defs.json, ui/data_driven_container_screen.json (two more lines), both manifests; t_kitchen and t_skills expect three container screens now.
- New gear: run tools/arcane/gear_names.py SRC so its name shows right. New trigger: ACT in arcane_table.js and in arcane_ui.py, in the same order.
- The Kitchen Counter and Scribing Desk have no check for a hopper under them; if a hopper takes pictures out of blocks like these, a furnace or dispenser could use one (arcane_table.js hopperAt has the check).
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.45.0).

## 0.46.0 (Dec 26, ~10:15 local): 14 scrolls with new 3D models
- **src is free and equals dist/Runebound-0.46.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.45.0. What and how: CHANGELOG.md, 0.46.0. Untested in game.
- New: 14 files in content/spells with items and pictures, 15 models on mcrpg:fx_model (tools/props/install.py puts them in). Changed: engine/{models,skill_kit,hud_icons}.js, skills/learn.js, content/index.js, entities/fx_model.json, entity/fx_model.entity.json, its render controller, animation and geometry, item_catalog, item_texture.json, textures/spell_ui/row (file names follow the list of skills).
- Six scrolls left, all summons: John makes their models (looks: scroll_icons_batch6/list.md, part 2). The Sky Manta needs a flight test first.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.46.0).

## 0.46.1 (Dec 26, ~10:50 local): summons, risen and the hawk take no fall damage
- **src is free and equals dist/Runebound-0.46.1.zip** (apart from the extra PNG data pack.py drops). Built on 0.46.0. What and why: CHANGELOG.md, 0.46.1. Untested in game.
- Changed: 23 files in entities/ (deals_damage "no" is now false, as files older than format 1.21.40 need), tools/t_helpers.mjs.
- For any new summon (raven, manta, dragon): same rule; t_helpers.mjs checks it.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.46.1).

## 0.47.0 (Dec 26, ~11:05 local): summons and risen beat a zombie, and grow with the enemies
- dist/Runebound-0.47.0.zip = src (apart from the extra PNG data pack.py drops). How it works: CHANGELOG.md, 0.47.0. All 37 test files pass; not tried in Minecraft.
- **Numbers of a helper: only in scripts/engine/helper_stats.js**, then `python3 -I tools/helper_stats.py src`. Growth: engine/helper_growth.js. Don't use risen_champion.py or the make_*.py for them.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.47.0).

## 0.48.0 (Dec 26, ~11:15 local): the last six summons
- **src is free and equals dist/Runebound-0.48.0.zip** (apart from the extra PNG data pack.py drops). Built on 0.47.0. What and how: CHANGELOG.md, 0.48.0. 300 scrolls, all planned ones are built. Untested in game.
- John's own models: art/john_beasts_dec26, never change them. tools/make_beasts.py put them in once; don't rerun it (it rewrites the six entity files), and change numbers in helper_stats.js.
- What the six do: scripts/engine/beasts.js. The Sky Manta's steering can only be tried in game: tap to get on, look where you want to fly, jump goes up, floats you down when it leaves.
- To zip: tools/pack.py <version> sets the version from the one in its `old` (now 0.48.0).
