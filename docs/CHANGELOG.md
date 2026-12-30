# CometGames: Runebound source (working name)
The class RPG remake of SpellBook, forked from SpellBook 0.22.0 on Dec 23, 2026. Namespace `mcrpg`.
Plan and build task list: the "Magic and classes" doc (Part 1).
- behavior_pack/ (scripts in behavior_pack/scripts, @minecraft/server 2.4.0) and resource_pack/.
- Classes and resources: scripts/engine/classes.js. Class screen (first start and Class Table): engine/class_screen.js.
- Where things are since 0.23.1: "Where the code lives" in the 0.23.1 section at the end. Older sections that say main.js mean scripts/events/ now.
- Skills, runes and seals: scripts/content/ (one file each). After adding one, from tools/: python3 make_index.py ../behavior_pack/scripts/content;
  sh run_node.sh dump.mjs /tmp/defs.json; then python3 -I add_runes.py .. /tmp/defs.json (runes) or add_seals.py (seals).
  New scrolls (0.26.0): draw 20x20 icons first, then add_spells.py .. /tmp/defs.json ICONS and hud/row_art.py. All tests at once: sh runall.sh.
  Never make_content.py, make_recipes_js.py or the other old generators: they put old files over John's (HANDOFF.md).
- Tests (mock game): sh run_node.sh t_rb.mjs, sh run_node.sh tmain.mjs; UI check: python3 -I check_ui.py ../resource_pack
- Releases are zipped into ../dist/ with behavior_pack/ and resource_pack/ at the top (no .mcaddon).
- Re-read a file just before changing it; more than one session may edit here.
- Screens (0.3.1): resource_pack/ui/spellbook_form.json is GENERATED. Edit tools/ui_base/original_0.3.0.json or
  tools/bigger.py, then: python3 bigger.py ui_base/original_0.3.0.json ui_base/spellbook_form.json;
  python3 scale_ui.py ui_base/spellbook_form.json ../resource_pack/ui/spellbook_form.json. Renders: render_jsonui.py
  (env UI_JSON, SCREEN=480x270) with forms from rec_forms.mjs; dead buttons: audit_buttons.py.
- Skill icons can be a hand-drawn 10x8 picture on the scroll: icon: { art: [8 rows], pal: { letter: "#hex" } }.
- Classes built: Mage, Fighter, Barbarian (0.4.0: Rage from damage dealt, Frenzy at full), Vanguard (0.5.0: Resolve from
  hits taken, Health Boost II while active, taunts). Tests also t_barb.mjs, t_vang.mjs. 16x16 skill art: tools/art_icons.py (icon.art16).
- Rogue (0.6.0): new item mcrpg:dagger (tools/make_items_phase5.py: item, shaped recipe iron over stick, icon from
  art_icons.DAGGER), Energy 60 (+10/s), combo points in classes.js (addCombo/spendCombo, fade after 10 s), dagger hits in
  main.js rogueHit (combo, backstab +3, from Vanish +6), taunted mobs take 30% more from Rogue skills. Test t_rogue.mjs.
- Item previews without the game: tools/voxel_render.py (held 1-pixel-thick look). The bedrock-mob skill's
  render_model.js needs a Playwright browser that couldn't be downloaded in the cloud session.
- The Class Table shows 5 class cards: the 6th ready class needs more card slots in the stand layout.

## Ranger (0.8.0)
- Bow triggers: Overdraw (hold about 2 s from the start of the draw; it chimes when ready), Crouch + overdraw, Arrow hits a mob.
  Crossbow: Special bolt (crouch while it loads; the next shot fires the skill). Code in main.js (startDraw...arrowHit).
- Skill arrows are real arrows (engine/arrows.js, ctx.shootArrow); they can't be picked up.
- Focus: refills 3 a second, +4 per arrow hit plus 1 per 4 blocks of distance (up to +6).
- The Class Table pages through the classes 5 at a time.

## Cleric (0.10.0)
- Sceptre (mcrpg:sceptre, stick + gold ingot + sunflower), a caster weapon with Hold like the wand. Kinds in config.js SCEPTRES:
  Amethyst (20% less Faith), Golden (heals +30%), Bone (undead take 3x holy damage), Prismarine (areas +30%).
- Faith: starts full, refills 1.5 a second, +1 per health point a heal or shield restores, +0.8 per holy damage dealt.
  Heals that land in a fight give Cleric XP (api.js healed). The Cleric's holy damage hits undead twice as hard.
- Skills: Smite (basic), Mend, Aegis, Sanctuary, Divine Light (Hold).
- Your own tamed pets are no longer hit by your area skills (ctx.isMyPet).

## Bard (0.11.0)
- Instruments (config.js INSTRUMENTS, art tools/instruments_art.py): Guitar (first), Flute (songs reach +40%), War Drum
  (songs drain 30% less), Harp (healing songs +50%), War Horn (Discord and Finale +30%). All can be held for the Finale.
- Songs (engine/songs.js): a song skill starts a song that keeps playing (5 or 10 Inspiration to start, 2 or 3 a second),
  two at a time; cast again to stop. Each second it helps you and players within 8 blocks; alone it also weakens
  hostile mobs within 6. Inspiration (starts full, max 100) fills 1 per health point of damage anyone within 12 blocks deals.
- Skills: Song of Valor (basic), Song of Haste, Song of Mending, Discord (cone, 25), Finale (Hold, spends all, at least 30).
- Bard XP: each song pulse while someone near is in a fight, 0.25 per player helped.

## Summoner (0.12.0)
- Summoning Staff (mcrpg:summoning_staff, 2 sticks + slime ball + emerald). Kinds in config.js STAVES: Amethyst (skills cost 20%
  less), Bone (minions bind 20% less mana), Blaze (minion hits set mobs on fire for 3 s), Golden (+4 hearts per minion).
- Bound mana (engine/summons.js): each living minion locks part of the 100 mana: Spirit Wolf 20, Wisp 25, Stone Golem 50, at most
  80 in all (the oldest goes first). Minions fade when you change class; their kills give you XP.
- Skills: Summon Spirit Wolf (basic), Summon Wisp, Command (send them at the mob you look at; crouch to call them back),
  Bolster, Stone Golem (Hold).
- Models, textures and animations of the Spirit Wolf, Stone Golem, Wisp and Hawk are John's own (art/john_rp, put in by
  tools/install_john_rp.py). Minions stand still and can't attack until their summon animation ends (wolf 2.5 s, golem 2.94 s,
  wisp 1.6 s). The golem's slam and the hawk's talon strike are delayed attacks, so damage lands when the fists or talons hit.

## Necromancer (0.13.0)
- Scythe in seven tiers like the dagger (config.js SCYTHES): wooden, stone, copper, iron (mcrpg:scythe), golden, diamond,
  netherite (smithing from diamond). Damage, durability and enchanting follow the vanilla sword of the tier. Recipe: 2 sticks +
  2 of the material + a bone. Art: tools/scythe22.py (the 22x22 crescent John picked); held about 2.4x bigger with the blade
  forward over the head (attachables, tools/scythe_attachable.py; hold angles untested in game).
- Souls (max 20, start empty): 2 for each mob that dies within 16 blocks, 1 for a far kill by your risen, 3 more if it died
  cursed by you, and a slow trickle.
- Risen (engine/necro.js, tools/make_risen.py): Risen Zombie and Risen Skeleton (archer) on the vanilla models with a soul-blue
  tint. They follow you, fight monsters, never hurt you, your minions or each other, drop nothing and crumble after 60 s.
  You keep 3 (4 from level 10); the oldest crumbles first. They crumble when you change class.
- Skills: Soul Siphon (basic: drain and heal), Raise Dead (raise your last fresh kill), Bone Spear (pierces a line), Curse
  (50% more damage from you and your risen, Weakness, souls if it dies cursed), Army of the Dead (Hold).

## 0.14.0: four new Summoner minions and the Dunelatch
- John's Ember Imp, Frost Sprite, Thorn Guardian and Rune Sentinel (models and animations his; built in minions_new/, put in by
  minions_new/tools/install_new_minions.py). Bound mana 15, 20, 35, 30 (engine/summons.js). The Guardian's hits root
  (Slowness V, 2 s, in minionHit); the Sentinel never moves and fades past 32 blocks (leash in tickSummons).
- Their scrolls are found, not crafted (John: "Found as loot"): no recipe, `found: true`. Chests: tools/add_summon_loot.py
  (one pool per chest); bosses: engine/summon_loot.js (Wither: Imp, Elder Guardian: Sprite half the time, Warden: Sentinel,
  Ender Dragon: one of the four). The Grimoire shows "Found:" instead of "Craft:". Icons in tools/summoner_icons.py.
- Dunelatch: John's own enemy mob (art/dunelatch_v1.1.0), put in by tools/install_dunelatch.py with the namespace changed
  from test: to mcrpg:. His spawn rules: sand in deserts and badlands in the dark, rarer on grass in other monster biomes.
  Adds resource_pack/sounds.json. French names left out (the pack has no French yet).

## 0.15.0: easy-to-navigate screens (John: "Do the easier UI ... Everything should be easy to go to")
- CubeCraft-style layouts in the book look (study and mock-ups: tools/navmock.py, renders/0.15.0/*.png; John approved them and
  asked for the casting circle back). Built by tools/nav015.py into the UI pipeline:
  bigger.py -> nav015.py -> scale_ui.py -> fix_stacks.py (see nav015.py's docstring for the commands).
- Class Table (class_screen, flag §s§p§c§l§r): all 10 classes in a 2 x 5 grid, the picked one on the right, a big
  "Become a ..." button. No second page.
- Weapon screen (weapon_screen, flag §s§p§w§p§r) replaces the gear page + slot editor: triggers (and Seals) in a column on the left;
  on the right the casting circle (4, 6 or 8 slots, or 1-3 seal sockets) and the bag (10 to a page, the 10th tile turns the page).
  One press on a scroll puts it in the next free slot; one press on a filled slot gives it back. Take all and Undo by the circle.
  The circle's slots have D-pad overrides to their neighbour in each direction ($focus_id / $focus_override_* of common.button).
- Grimoire (new grimoire_screen): categories (All, Scrolls, Runes, Seals, Your gear) on the left; a picked page's text takes the
  left page (with "‹ All pages"); 20 pages to a grid on the right with < > buttons.
- Every screen: Back and Close at the top right (the Grimoire is a round button by them on the weapon screen). Focus memory:
  the cell the player pressed last carries BOOK_UI.focus (§z) and is drawn by a twin with default_focus_precedence 100, so the
  form reopens with the cursor on it (st.focus = { key, alt } in book_screen.js; placeFocus()).
- Old book_screen / editor_screen layouts stay in the JSON but nothing opens them. Tests: t_rb, t_ranger, t_elem updated.
  Renders: rec_forms.mjs + rec_rings.mjs, then render_jsonui.py (draws a white frame where the cursor starts).
- Untested in game: the focus twins and D-pad overrides are the parts most likely to need a fix after John tries it.

## 0.15.1 (Dec 23, built: dist/Runebound-0.15.1.zip): spell texts rewritten, plus the Wand screen fixes and minion fixes
- Every skill's `description` (what it does, plus the trigger tip) and its weapon `text` (the exact numbers) rewritten in plain
  English and checked against each cast() (Fighter numbers include the sword's +25%). Runes and seals rewritten too.
- book_screen.js: a class skill's Grimoire page shows description, then numbers (before, 7 classes showed no text at all because
  sameEverywhere() was true for weapons other than wand/sword/axe/pickaxe). The leftover "A sword adds 25% damage." line is gone.
  Spell page paginates at 10 rows x 41 letters. costLabel/costCard: songs show "5 to start", Finale "All (30+)" (def.costText).
  Rune costs show per class (runeCost: Fighter in actions). A def can give its own stat cards (`stats`: Finisher, Eviscerate, Finale).
- codex.js statsOf: health of minions ("has 30 hearts") is "health", not damage; "every 2 seconds"/"last 30 seconds" aren't durations.
- Text list for John: renders/0.15.1/spell-texts.md; Grimoire renders renders/0.15.1/grimoire_*.png.

## 0.15.1 screen fixes (Dec 23, from John's first test of 0.15.0; built in Runebound-0.15.1.zip)
- Weapon screen: each trigger row shows its slots as beads under its name (trig_cell + bead_cell, BOOK_UI.wp.beads 63-102),
  the name is one line (the old two-line text was cut to "Use..." in game).
- Undo and Take all moved into one row between the circle and the bag, always shown (dim when there's nothing to do), with
  focus ids rb_undo / rb_take: the circle's lowest slots go down to Take all, the bag's top row right side goes up to them.
- Render: renders/0.15.1/wand_fix.png.

## 0.15.2: locked mana on the orb row
- The Summoner's row stays 10 orbs; mana its living minions hold shows as blue padlocked orbs from the left end (half an orb per
  5 mana). hud.js sends letter + "$" for a locked half; hud_source.js gives the Summoner maxMana 100 and `locked`.
  ui/hud_screen.json r_lock/l_lock images and the two textures come from tools/add_lock_orbs.py (art from art/hud_lock/make_lock.py).

## 0.16.0: John's art and the ten class armour sets
- All 107 item icons are John's own (art/john_textures_dec23/items, never edited by a script). tools/john_art.py: make_content.py and
  make_items_phase5.py take his icon first, so reruns keep them; the Grimoire's dark and element copies are made from his icons.
- The held scythe (scythe_attachable.py) is cut from his 16x16 scythe: grip (4, 12), scale 2.4, tilted 12 degrees more because his snath
  leans further. Hold angles untested in game.
- Ten armour sets (tools/install_armor.py): his models, textures, _mers shine and icons; item files and attachables from armor_v3
  (bedrock-mob skill). Plain iron-level stats, repaired with iron ingots, no recipes and no set bonuses yet. Names in texts/*.lang.
- Fixed: the five element seals were named "Fire Seal Seal" and so on.

## 0.16.1: the scythe at normal size
- John: "make the scythe normal sized". The big held model (attachables, animation, geometry) is gone; the scythe is a hand_equipped item
  held exactly like a vanilla sword or hoe, drawn from his 16x16 icon. scythe_attachable.remove() keeps it out on reruns.

## 0.17.0: armour set bonuses and recipes (John approved the list Dec 24)
- Wear all four pieces of a set and play its class: engine/armor_sets.js lists each bonus and where it's applied. Duelist +1 action;
  Bulwark Resolve fills 25% faster and fades half as fast; Berserker Frenzy +3 s; Nightblade Energy refills 20% faster; Falconer arrow
  hits +25% Focus; Runecaster +20 max mana; Lightbearer heals +15%; Minstrel songs drain 20% less; Binder +20 bound cap and +20 max mana
  (HUD keeps 10 orbs, hud_source.js); Gravecaller 3 souls per nearby death instead of 2.
- Recipes (tools/install_armor.py): the matching iron piece + 2 of the set's material, shapeless. Test: sh run_node.sh t_armor.mjs.

## 0.18.0: John's Origami Armory (Washi and Atlas)
- tools/install_origami.py copies his pack (art/john_origami_dec24) in unchanged: 8 armour pieces and 12 tools (sword, pickaxe, axe,
  shovel, hoe, spear per set), origami: ids, his names, art and stats; his tool script is scripts/engine/origami_tools.js (main.js imports it).
- His spears use vanilla's spear components, so both manifests now need Minecraft 1.21.130. Scripts stay on @minecraft/server 2.0.0.
- No recipes and no set bonuses for these two sets yet. The origami swords and axes count as Fighter and Barbarian weapons, like any sword
  or axe; the spears belong to no class.

## 0.19.1: John's own build (the base from here on)
- John sent Runebound-0.19.1.mcaddon on Dec 24; src was made equal to it, file for file (a copy is in art/john_runebound_0.19.1).
  New in it: Scorchmaw and its fireball, castle, knight and frost warden armour, relic weapons and trinkets (engine/relics.js,
  config.js RELICS and MOBS), item_catalog/, scythe attachables and animations, changed art, isHelper() in config.js.
- The generator tools (make_content, make_items_phase5, install_armor, scythe_attachable, bigger/nav015/scale_ui/fix_stacks...) are
  older than it and would put old files back over his. Run one only into a copy, compare, and take what you need.

## 0.20.0: more undead for the Necromancer, and sending summons away
- The risen stood still because the arriving group (speed 0) left without giving a speed back: tools/make_risen.py now adds
  mcrpg:moving on arrival, like the minions. tools/check_summons.py <src> <bedrock-samples> tests that for every summon.
- 13 risen (make_risen.py MOBS; necro.js RISEN and FORMS): zombie, husk (Weakness), drowned (swims), zombie villager (also from
  villagers), zombified piglin (also from piglins), skeleton, stray, bogged, parched (Slowness, Poison, Weakness arrows), wither skeleton
  (Wither), spider (also from the Dunelatch), cave spider (Poison), creeper. Anything else comes back as a zombie. Vanilla models,
  textures and sounds with the soul tint, so nothing of Mojang's is copied into the pack. Sheet: tools/render_risen.py.
- Risen Creeper: the entity lights its own fuse near its prey (event mcrpg:lit); its explosion breaks nothing and hurts nothing by
  itself. necro.js blast() deals the damage (18 at the centre to 6 at 4 blocks) to hostile mobs and the mob you hit last.
- Sending away (engine/send_away.js, tools/send_away.py): interact with your own summon with an empty hand, or crouch + interact with
  anything in it. Works on the 7 minions (mana is free again) and the 13 risen (the place is free). Test: t_send.mjs.
- John's scythe animations (his Scythe_animations.zip, Dec 24, made for his 0.19.2, which we don't have; copy in
  art/john_scythe_anims_0.19.2): all 19 files put in as they are. Hold, swing and channel for the seven scythes, the Harvest Scythe and
  the Warden's Rib on geometry.mcrpg.held_long. They replace the 0.19.1 set (geometry.spear); nothing else used it.

## 0.20.1: Wisp, Spirit Wolf, level in the Grimoire (John, Dec 24)
- "The spirit wolf should be immune to fire": mcrpg_spirit_wolf gets minecraft:fire_immune and no damage from fire, fire_tick, lava, magma.
- "the wisps bullet doesn't work" / "it drops to the floor, then tries to shoot": the Wisp and the Frost Sprite had gravity
  (physics {}), so they fell whenever ranged_attack took over from hovering; now physics has_gravity false. Bolts no longer home
  (homing true is unreliable on custom projectiles): wisp_bolt, frost_shard, rune_bolt fly straight, gravity 0; the wisp bolt is
  faster (power 2.2). The Wisp and Rune Sentinel texts no longer say "homing".
- "add in the grimoir at what level you need to be to use a certain spell": book_screen.js levelLine/levelTag. A spell page starts
  with "Needs <Class> level N: you have it." (green) or "... You're level M." (red); tile tooltips end with "Lv N" in green or red.
  Render: renders/grimoire_levels.png (tools/rec_grim_levels.mjs + render_jsonui.py).

## 0.20.2: the book is just "Grimoire" (John, Dec 24 14:37: "rename the apprentice book to just grimoire")
- Item mcrpg:book_apprentice now shows as "Grimoire" (was "Apprentice Spell Book"); creative group "Tables and Grimoire". Id, texture and recipe unchanged, so books players already have keep working.

## 0.21.0: held weapons have their own models and animations (John, Dec 24)
- Built by ../weapons_v1/tools: build_pack.py writes ../weapons_v1/pack, install.py puts it here, check.py and gifs.py test and film it. Previews: ../renders/weapons_v1.
- "Scythe: make it held by both hands and when you swing, its a horizontal slash": tag mcrpg:two_handed on the 9 scythes, swing 0.45 s. "held backwards" daggers: tag
  mcrpg:reverse_grip, his icon as a one-pixel-thick model, swing 0.4 s. swing_duration is visual only and needs item format 1.21.120+, so these 16 items are on 1.21.130.
- The eating pose was the game's own use_item_progress, played for any item in use. Casters now have a tag mcrpg:cast_<kind> and their own cast pose; food and all other items keep the game's.
- 20 staffs, wands and sceptres: pixel models "like the spear and the scythe" (textures/entity/held, 32x32): his icon's head unchanged, shaft lengthened from his handle rows (pixel_long.py).
- Overridden by id, copied from the game 1.26.70.3 and conditional on our tags: animation.humanoid.use_item_progress, animation.player.attack.positions / attack.rotations /
  look_at_target.ui, first_person breathing_bob / swap_item / attack_rotation / empty_hand, controller.render.player.first_person. No player.entity.json. Another pack that changes the same ids would clash.
- Which weapon needs which tag: a new scythe, dagger or caster needs its tag and an attachable, or it is held like a plain item.

## 0.22.0: runes that fit skills, and 57 new ones (John, Dec 24: "3 per class for now and around 30 general ones", "make sur the rune works")
- 60 runes in content/runes/ (30 general, 3 for each class). The rules are explained at the top of engine/runes.js.
- Every skill has `shapes` (strike, shot, area, move, summon, song, aid) and `does` (damage, heal, hits, reach, radius, lasts, minion, one,
  finisher, target), plus `noRunes` for pairs that would change nothing. A rune has `fits` and `needs`, `cls` for class runes, `casters` for
  element runes. A rune that doesn't fit does nothing and costs nothing, and the weapon screen won't place it. New skills need these fields.
- Cost: `costShare` of the skill's own cost, added up and rounded up once (chainPrice in runes.js). Fighter runes cost no action, they
  slow the refill of the ones just used (refillWithRunes in classes.js). `priceMult`, `costFlat`, `costHealth`, `costText` for special ones.
- The half second rule: the game protects a mob for 10 ticks after a hit, so a second hit in that time is lost. So repeats come 12 ticks
  later (REPEAT_TICKS in cast.js) with a gold ring and a chime, and copies (Twin, Split, Frenzied...) use engine/hits.js, which
  takes the missing health off directly. Skill damage without runes still uses the normal way (a skill on "Hit a mob" lands on the
  same tick as the weapon's hit: not changed, probably loses its damage there).
- Tests: t_runes.mjs plays every rune on every skill it fits and fails if nothing changes; t_runes2.mjs checks costs, Twin, songs, On Hit
  and On Kill, and where the screen puts a rune. Their mock game (runesim.mjs) has the half second rule. t_runes.mjs [rune or skill] for one.
- Item files, recipes, icons and names of runes: tools/add_runes.py .. defs.json (safe to run again; it only touches runes).
  Don't run new_runes.py again: the files in content/runes/ are the source now.

## 0.22.1: waits between hits and held casts, and skills on "Hit a mob" that hurt (John, Dec 24)
- "for the scythe and possibly daggers, you can add a short cooldown between hits like the spear": minecraft:cooldown type attack plus the same swing_duration, the way the
  vanilla spear does it. Scythes 0.7 s, daggers 0.5 s (a mob can't be hurt more often than that anyway). The strikes keep their speed, the way back takes the rest (warp in posekit.py).
- "the animation cuts to 85% finished when I keep holding it": the game ended the use after 1.5 s and started it again, so for a moment nothing was "in use" and the raised weapon dropped to 84%
  and came back. Casters now have use_duration 72000 like the spear, and main.js counts the rounds: HOLD_FULL 30 ticks, the skill fires, HOLD_REST 12 ticks of rest, again from the start.
  The animations count the same 2.1 s (rounds() in weapons_v1/tools/build_pack.py): change both together.
- Holding on casts the Hold skill again each round (before, it cast once per press). A repeat never overcharges with health and stops when it can't be cast. Without a Hold skill the
  Right-click skill repeats once per round, except songs (a second use would stop them). Letting go in the first 8 ticks of a repeat is not a click.
- "Fix it": damage on the weapon hit's own tick was swallowed by the game's half second of protection. castAction gives hit_mob and arrow_hit chains mod.sure (hits.js), and so do the
  backstab, the first hit out of Vanish, imbued hits, next-hit effects and relic hits. The part the game swallowed is taken from the mob's health directly, so armor doesn't reduce that part.
  The same for Power Shot's 4 extra damage on its own arrow and the Curse's half again on scythe hits (necro.js).
- Tests: t_hits.mjs (every damage skill on "Hit a mob"), t_hold.mjs (rounds).
- PNG files written in this folder can get extra data; ../tools/pack.py drops it while zipping, as in 0.22.0.

## 0.23.0: item lore and the stats screen (John, Dec 24)
- "adding lore ... crucial information like how much mana it costs/minimum lvl needed to use that spell/what class it belongs to": engine/lore.js writes the lines under every item's name.
  Nothing is typed by hand: costs, levels, classes, damage, weapon and set bonuses, trinket and seal times are read from the files that use them. A new skill, rune, weapon kind or set gets its lore by itself.
  Armor set numbers moved into SET_BONUS (armor_sets.js) and trinket numbers into fields of TRINKETS (relics.js) for that; the effects read the same fields. Nothing changed in how they play.
- engine/lore_stamp.js puts the lore on what a player carries or wears, twice a second, only when it differs (crafted and looted items come without it; an update that changes a number rewrites old items). A new
  scroll joins the stack you had. Items in chests and the creative menu show only their name until they're picked up. Skills bound to a weapon are listed under its own lines (gear.js loreOf).
  Limits: 20 lines of 50 characters. Print all of it: sh run_node.sh show_lore.mjs [id...].
- "Have a place/hud/book/smt cool where you can easily see your stats/skill levels/class level": stats_screen (flag §s§p§s§c§r, tools/stats_screen.py), engine/stats_screen.js draws it, engine/stats.js has what it shows.
  Opened by "Your stats" in the Grimoire's and the Class Table's header, or by crouching and using the Grimoire. Left page: the picked class. Right page: tabs Classes and Skills; a skill opens its Grimoire page and Back returns.
- Farming, cooking, mining and the like: add a line to SIDE_SKILLS in engine/stats.js (the format is above it). The "Side skills" tab, its rows and XP bars appear by themselves; with an empty list nothing shows.
- Helpers the screens share (buildForm, placeFocus, show) moved from book_screen.js to engine/forms.js.
- The screen file is rebuilt with sh tools/build_ui.sh (stats_screen.py -> scale_ui.py -> fix_stacks.py on tools/ui_base); it gives the shipped file exactly, so it's safe on John's base.
- Tests: t_lore.mjs, t_stats.mjs. Previews: rec_stats.mjs + render_jsonui.py, show_lore.mjs --json + render_lore.py. RB_TMP=/tmp/x sh run_node.sh lets tests run side by side.

## 0.23.1: code cleanup (John, Dec 24: "Optimise the code", "allows the custom item to receive a function as a parameter")
Nothing plays differently, apart from the two fixes below. Item ids, saved data, texts, numbers and art are untouched; only scripts and the version changed.
- **Where the code lives.** main.js (28 lines) starts everything. events/: what the game tells us: right_click.js (casts, Hold, sigils), bow.js, interact.js (tables, geodes, hawk), melee.js, damage.js, life.js (deaths,
  joins, respawns), loops.js (every tick and every second). engine/book_screen.js only opens screens and runs their loop; each screen has its file (weapon_screen, stand_screen, grimoire_screen, stats_screen,
  class_screen), gear_edit.js is what a press changes, page_text.js the Grimoire's words. player.js, attempt.js, hawk.js, pictures.js and found.js are small shared helpers.
- **Seals bring their own functions**, like runes and skills: one file in content/seals/ with any of onHit, onImbueHit, onSpellHit, onKill, onHurt, onLowHealth, onTick, onCast, afterChain. The full list with what each one gets is at the
  top of engine/seal_hooks.js. A mistyped function name is reported in the content log. An event does no work while no seal uses it. The five imbue seals hold their own damage now (was IMBUE_HIT in elements.js).
  To add one: write its file, then the three commands at the top of this page (add_seals.py makes the item, recipe, stand-in icon, menu entry and recipe text, and never touches a seal that exists).
  Not there yet: seals that store something ("every 5th hit") have to count in st(player) (state.js) themselves.
- **Fixed:** the number cards (damage, reach, time, cost) on every skill's Grimoire page, gone since 0.23.0: BOOK_UI.grim had two entries named `stats`. The "Your stats" button is `yourStats` now.
- **Faster:** a loadout is worked out once per saved text (gear.js loadoutOf) instead of on every HUD draw, hit and lore check; the search for amethyst (294 blocks) only runs while a held seal is filling, not every 5 seconds for
  everyone. So a seal can notice amethyst up to 5 seconds sooner or later than before. Hits look through your seals only if some seal reacts to hits. The lists of cursed and taunted mobs no longer grow forever.
  Measured with tools/idle_cost.sh (one Mage standing still, full armor, 20 kinds of scroll; node without its fast compiler, so compare, don't read as game time): 1.03 -> 0.53 ms a second, 334 -> 276 calls to the game a second.
- **Removed**, after checking that nothing uses it: engine/moves.js, shapes.js, spell_details.js, old-book refunds, unused settings, unused trails. Kept: ultimates (off "for now"), armor-trigger skills, skills for several tools.
- **Checks:** tools/replay.sh plays the same random fights, casts and menus (all ten classes) on any scripts folder and writes down everything sent to the game: sh replay.sh <scripts folder> <out.txt> <seed>. Two versions that play the
  same write the same file. 0.23.0 and 0.23.1 over 8 seeds: 572,508 lines each; with the amethyst timing put back, the only 285 that differ are the number cards. Tests: all of t_*.mjs plus t_seals.mjs. Untested in game.

## 0.24.0: the character card HUD (John, Dec 24: "Change the hud screen ui to make it more rpg style", then picked "Character card")
- **What shows where** (TV, console and PC): the card at the top left has the class's weapon, level, health, the class's own bar with what the skill in hand would spend in pale, and class XP. The game's hearts are hidden,
  armor sits in their place, and the chat and the small player figure move down under the card. The slot beside the hotbar stays; while a skill is held it shows that skill.
  Under the crosshair: the bar of a held skill, and why something didn't work (red box). At the left edge: news, the last three lines. Before a class is picked the card shows health alone.
- **Touch layouts** (both of the game's) keep the hearts and the row of orbs as they were, and get the new bar and messages. #hud_visible_centered, the game's own switch, decides: the card shows exactly where the hearts are hidden.
- **Messages**: engine/notify.js has notify() for news, warn() for "why nothing happened" (ctx.warn in skills) and aim() for a word under the crosshair (Ranger: "Skill shot ready"). They all go through the action bar, which holds
  one text, so each starts with a mark (!:l, !:w, !:h). News waits for a warning to pass. Text without a mark, from commands or other packs, stays where the game puts it. XP news is shorter now: the card has the numbers.
- **How the screen works**: hud.js sends codes in the title, listed at its top; ui/hud_screen.json shows a picture while its code is there. That file is written by tools/hud/hud_card.py ../resource_pack (safe to run again); pictures
  by tools/hud/hud_art.py from renders/hud_v1/work/textures_hud2. Small repeated parts are templates (rb_if, rb_unless), so the file is 208 KB, not the 727 KB of the preview. Card pictures are in textures/spell_ui/hud2.
- Health is sent up to 10 times a second when it moves; golden apple hearts can't be read by scripts, only that the effect is on: a gold rim.
- **Checks**: t_hud.mjs (every class, odd states, message timing, every picture and template there, 6,000 random states without one code mistaken for another). tools/hud/show.py draws the real file with the real texts
  (renders/0.24.0; needs the game's own sprites): the cards match the approved picture, apart from the pale cost, which depends on the skill, and the one-digit level, half a pixel over. tools/replay.sh over 8 seeds against 0.23.1, compared
  with tools/replay_cmp.py (leaves out title and action bar): 522,049 lines, none different. A standing player costs 321 calls to the game a second, was 276.
- **Untested in game**: hiding the hearts and moving the armor row (the game may still leave room for a second row of hearts, so a Vanguard's armor could float 10 pixels higher), the chat under the card, the gold rim's timing, messages in three places.
  On screens under about 466 interface pixels wide (split screen, small windows) a boss bar runs into the card's right end.
- Not built, for John to pick later: cost number on the slot, minion health, target name and health, songs playing, a level-up banner, trinket charges.

## 0.24.1: fuller Grimoire pages, and the five Hold skills on any trigger (John, Dec 24: "update each entry in the grimoire since i feel the lore gives more info", "Any trigger")
- **One list for the lore and the page**: engine/facts.js, factsOf(def), makes the facts of a skill, rune or seal. lore.js writes each as a line; the Grimoire shows those with numbers on cards and the rest as lines. So the
  two can't say different things. Costs, levels, a song's drain, a minion's locked mana (MINIONS in summons.js, by the skill's `minion`) and seal times come from the files that use them.
- **Every skill has `stats` in its file**: [{ icon, value, caption }], most important first, 5 at most (4 if it locks mana, or is a song), icons damage, heal, time, area, reach, mana. Before, the numbers were read out of the
  description with search patterns (codex.js statsOf, removed), at most three, and a reworded text could lose them. A new skill needs `stats`; if a number changes in cast(), change it in `stats` and `text` too (t_grimoire.mjs compares those two).
- **The page** (tools/grimoire_pages.py, run by build_ui.sh): up to six cards in two rows, the text under them, and a "Page 1 of 2 ›" button beside "All pages" (it was a line in the heading that you had to press). Title marks
  BOOK_UI.flags.cards1 / cards2 say how many rows there are. Text is measured with the game's letter widths (page_text.js linesOf) for a screen 240 units high, the smallest usual one; bigger ones have room to spare.
- A Fighter rune's page said "+30% of the skill's cost"; it says "actions return 30% slower" now, as its lore did. Lore got the numbers it left out (14 lines at most, as before).
- **Any trigger**: Meteor, Divine Light, Finale, Stone Golem and Army of the Dead lost `hold: true` and the two checks in gear_edit.js. Costs, damage and effects are the same on every trigger; ones already on Hold stay there.
  On "Hit a mob" each swing casts them: Meteor takes hearts when mana runs out (as every Mage skill there does), Stone Golem sends the last golem away, the Finale stops your songs once you have 30 Inspiration. Not changed, told to John.
- No Grimoire page exists for weapons, armor, trinkets, sigils, the Mana Crystal and the two tables; they only have lore.
- **Checks**: t_grimoire.mjs (all 120 pages: every lore fact is there, numbers agree, all of it fits), t_anytrigger.mjs (the five on Hold, Right-click, Crouch + right-click and Hit a mob, with Empower too, Finale's 30). rec_pages.mjs records
  every page for render_jsonui.py. tools/replay.sh with NO_MENUS=1 (screens differ, so random presses would too) over 6 seeds against 0.24.0, compared without the lore on items (NO_LORE=1 replay_cmp.py): 347,219 lines, none different.
  Pictures: renders/0.24.1. Untested in game.

## 0.25.0: the spells on your weapon beside the hotbar (John, Dec 24: "display all the spells on your active weapon", "like your hotbar", "I like where the current spell is, just add on to it"; "Build it")
- **The row** (TV, console and PC) starts where the current spell's slot was: one slot for each trigger of the weapon in hand, in the order of the Arcane Table, with a small sign on top (spark = right-click, chevrons = crouch, sword = hit a mob,
  hourglass = hold; bow = overdraw, arrow = arrow hits, crossbow = special bolt). Spells on the same trigger stack upward, the first to cast at the bottom. Runes aren't shown. A trigger without a spell keeps an empty slot.
- **Gold frame** = what you'd cast now: right-click, its crouched twin while crouching, the held skill while holding. Red over it = it costs more than you have, as before.
- No row for a weapon without spells, another class's weapon or someone else's locked one. Bows and crossbows get a row too; they had no slot before, so the Focus bar now also shows their skill's cost in pale.
- **How it works**: the subtitle holds the icon of the spell in use and 36 places of three letters (4 triggers, 9 high), and ui/hud_screen.json cuts it at fixed spots with '%.Ns'. hud_source.js weaponSpells() says what is on the weapon,
  hud.js spellRow() writes the letters. The pictures are in textures/spell_ui/row, copied from the item icons by tools/hud/row_art.py, which also writes engine/hud_icons.js. **After a new spell or a new icon, rerun row_art.py**; t_row.mjs fails until then.
- Touch layouts are unchanged (they never had the slot).
- **Checks**: t_row.mjs (every spell on every trigger of its weapon, read back through the screen file's own cuts, 32 spells at once, crouch, hold, too dear) and all other tests. replay.sh over 8 seeds against 0.24.1: 526,006 lines, none different.
  A standing player costs 321 calls a second, as before. Pictures: tools/rec_row.mjs, then tools/hud/row_show.py (renders/spell_row).
- **Untested in game**: the cutting of the text ('%.Ns', from the Bedrock wiki; if it failed the row would be empty or purple and black). Below about 424 interface pixels wide the last slots run off the screen.

## 0.25.1: a Mage's swings never spend hearts (John, Dec 24: "Stop it")
- Skills on "Hit a mob" no longer overcharge: without enough mana the skill just doesn't go off, and the swing is a normal hit, with no message. Before, Meteor there took over 2 hearts a swing once mana ran out.
  Right-click, Crouch + right-click and the first cast of a Hold still pay the missing mana with hearts. In pay(), engine/cast.js. Only the Mage pays with hearts, so no other class changes. Test: t_anytrigger.mjs.

## 0.25.2: the character card and the spell row on touch (John, Dec 24, from his phone: "Add both to touch", then "Build it")
- **Both touch layouts of the game** have the card, the spell row, the news and the messages now. Before, touch kept the game's hearts and SpellUI's row of 10 orbs; the orbs are gone, since the card shows the same bar.
- **Places on touch**: the card stands 26 from the left (6 on TV), clear of a phone's notch and rounded corner. News goes under it, because the joystick is where the news lines are on TV; the chat starts under the news. The spell row starts
  107 right of the middle (101 on TV), because the touch hotbar has a tenth slot, "...". In the "not centered" layout armor stands beside the hunger bar. The bar under the crosshair and the warnings are where they were.
- **Never without health**: the title now holds {card} while there is one. Until it arrives (just after joining, or in a world with this resource pack but not the behavior pack) the game's hearts and armor show at their own places, on TV too.
  Before, the TV layout hid them for good. The game's own two are switched off, and copies of them stand in groups that look for {card} (hearts() in hud_card.py). Before a class is picked the card shows health.
- hud.js no longer sends what only the orbs used ("_", "^", "~"), nor looks for water and mounts for it: a standing player costs 306 calls a second, was 321. The screen file is 214 KB, was 267.
- **Checks**: t_hud.mjs (each layout has card, news, spells and chat room, and hearts exactly while there is no card; every state has a health number), all other tests, replay.sh over 8 seeds against 0.25.1: 520,366 lines, none different.
  t_rb.mjs and t_summoner.mjs counted orbs and now read the card's codes. tools/hud/touch_show.py draws it on John's own screenshot (the same as the picture he approved, renders/touch), touch_sizes.py on other screens, heart_check.py the hearts.
- **Untested in game**: all of it, above all the copied hearts and where armor goes in "not centered". A hotbar that the player made bigger or moved in the touch settings can run into the spell row: the screen file can't see that.

## 0.26.0: 50 more scrolls (batch 1 of the scroll list), skills on armor
- Five more per class, levels 3 to 12, from the "Runebound content plan" doc. Skipped because they need a new model: the Ranger's Caltrops
  and Net Shot (Marked Prey and Eagle Eye came forward). Changed from the plan: Quick Tempo makes songs one level stronger for 5 s (pulsing
  twice as often would have changed nothing for most songs), Interpose gives 4 extra hearts (the game's Absorption comes in steps of 2),
  Guard Spot and Fetch move things at once instead of having minions walk.
- **Skills on armor**: `armor: true` in a skill file lets it go on armor pieces too (gear_edit.js fitsGear). 13 skills have it. On armor a skill is
  cast as the class's own weapon would (no bonuses of the held one), its damage always counts, it never spends hearts, and it stays quiet
  when you can't pay. `ctx.trigger` is what set it off, `ctx.event` what came with it ({ mob }, { by, damage }, { fell }, { loc, typeId }).
- **engine/skill_kit.js**: building blocks for skills, part of ctx: foe, attacker, stun, sleep, reel, line, orbit, onArrow, freshKill, healFall,
  hunt, eagleEye, quickTempo, remember/recently, minion posts, itemsNear. engine/sleep.js: sleeping and stunned mobs (their shots are taken
  away, creepers calm down). engine/hunter.js: Eagle Eye and Marked Prey on plain arrows.
- Kill a mob on armor now also goes off for kills made with skills (it never did: the skill's own kill had already used up its pause).
- Minions have `mcrpg:guard` / `mcrpg:follow` events (tools/minion_posts.py). The Prismarine Sceptre's and the War Horn's lines on screen are now
  worded for every skill they change.
- Tests: t_scrolls026.mjs (each skill's numbers, what sets the armor ones off, every trigger), new scenes in t_runes.mjs. replay.sh with the old
  content list plays the same as 0.25.2.
- Someone already past a scroll's level isn't handed the new ones; they're crafted like the others (Grimoire shows the recipe).

## 0.27.0: 50 more scrolls (batch 2 of the scroll list), soft landings and the beat
- Five more per class, levels 11 to 24, from the "Runebound content plan" doc: 154 scrolls. 15 of them also go on armor. Skipped because they need a new
  model: Rally Banner, Straw Decoy, Bear Trap, Summon Bog Toad, Summon Storm Raven, Bone Prison (and batch 1's Caltrops and Net Shot).
- **engine/moments.js**: things a skill waits for. ctx.onEachHit (your melee hits for a while: Poisoned Blade), ctx.onNextHurt (the next hit you take:
  Loyal Shield, Pain Into Power), ctx.onDeath (when that mob dies: Plague Touch), ctx.startBeat / onBeat (Metronome; hurt() in api.js adds the 50%).
- **Soft landings**: ctx.softLanding() heals back the fall you just had (on armor, on Land) or the next one within 10 seconds. The damage is healed right
  after it lands, so a fall that kills you still kills you.
- engine/pockets.js: what Pickpocket finds in which mob. skill_kit.js also got dash, zap, inFront, letGo, hawk, tradePlaces, nearestMinion.
- A song on Hit a mob starts with a hit and keeps playing until your Inspiration runs out; the next hit used to stop it again (all six songs).
- Sounds that aren't in Bedrock's list, so were probably silent, replaced: Rising Slash, Venom Slash, Whirlwind (item.spear.attack_miss) and Summon Spirit
  Wolf (mob.wolf.big.growl).
- Skills set off by a kill do nothing without a fresh one (5 seconds) and work once for each kill, on every trigger.
- Tests: t_scrolls027.mjs. replay.sh with the old content list, and the song change taken out, plays the same as 0.26.0 (4 seeds).

## 0.27.1: the spell row back to the right of the hotbar (John, Dec 25, photo from his PlayStation: "The spells are behind the hotbar")
- **Why**: since 0.25.2 the row's place was written as ["$from_middle", 0], one number per layout. The game reads a variable inside a list as nothing and drops the whole list, so the row stood 0 from the middle, under the hotbar (layer 20). The touch
  layouts had the same fault. In the game's own screen files (17 of them searched) no size or offset has a variable inside its list.
- **Now**: plain numbers in each layout (at() in tools/hud/hud_card.py): TV [191, 0] from the bottom left of the 180 wide panel, exactly as SpellUI's single slot stood; touch [207, 0] and, in "not centered", [107, 0] from the middle. The row's
  layer is 35, so it's drawn over the hotbar if the two ever meet (a hotbar made bigger in the touch settings).
- Only ui/hud_screen.json changed. The hold bar, warnings, news, card, hearts and armor all have plain numbers already.
- **Checks**: hud_card.py stops at a variable inside a list, t_row.mjs looks for one too and checks where the row starts in each layout. tools/hud/render_hud.py now treats such a list as the game does and knows the hotbar's layer: with the
  0.27.0 file it draws his photo (renders/0.27.1/fix.png). All 28 tests pass; the scripts are the same as in 0.27.0.

## 0.28.0: 50 more scrolls (batch 3 of the scroll list), low health skills
- Five more per class, levels 18 to 45, from the "Runebound content plan" doc: 204 scrolls. 9 of them also go on armor. Skipped because they need a new
  model: Holy Hammer, Beacon of Hope, Summon Crystal Beetle, Summon Sky Manta, Summon Ancient Treant (and the 8 of batches 1 and 2). Every scroll
  the Summoner still has on the list needs a new model.
- **Low health skills** (Phase Step, Last Rampart, Escape Artist, Camouflage, Guiding Hand, Last Guardian, Death's Door): `ctx.inTrouble`. Pressed or at
  low health they always work; set off by a hit or a kill they wait until you're under half health.
- **ctx.during(key, ticks, every, fn)**: things that go on for a while (Cyclone Axe, Consecrate...). The same key again adds its time. ctx.ticking() is the
  ctx for their damage. ctx.leap (Falling Star, Skydrop), ctx.slipAway, ctx.flyTo, ctx.bleed, ctx.expose: skill_kit.js.
- engine/moments.js: onDealt (Bloodlust), expose (Sunder), guardNext/parried (Parry), guardFriend (Bodyguard), thorns (Song of Thorns). Parry gives
  Resistance V for its second, so even a deadly hit does nothing; a hit without damage has no hurt event, so events/damage.js also listens to the hit.
- Summons: summonGuest (a minion that locks nothing and leaves by itself), overbind (+40 for a while, classes.js and summons.js). Necromancer: a
  champion takes two places (necro.js), its size and health are an entity event (tools/risen_champion.py).
- Changed from the plan: Summoner costs are 20 at most, since 20 mana is all that's left when your minions lock 80. Overbind also gives 40 mana, or it
  couldn't be used. Parry lasts 1 second instead of half (touch controls).
- Older things fixed: runes that did nothing are no longer offered (Linger on Sanctuary, Overflow on Grace Note), Quicken on Startle now makes it smaller as it says.
- Tests: t_scrolls028.mjs. t_runes.mjs starts each scene at the same moment of a second and lets long skills end, so a song's pulse no longer
  looks like a rune's effect. replay.sh with the old content list plays the same as 0.27.1 (4 seeds) apart from those three rune fixes.

## 0.29.0: the Butcher Table, seven crops, script version 2.4.0
- **Where**: everything about food is in scripts/food/. animals.js = the table's list (a new animal is one entry there and one in tools/food/install.py; never reorder it, tables in worlds remember an animal by its place).
  butcher.js = the table and the Cleaver, carcass.js = what animals drop, crops.js = growing, bone meal and seeds in grass, signals.js = what the side skills can listen to (onFood("chop"), onFood("harvest"), with extra pieces as the answer).
- **The table**: right-click puts an animal on it, right-click with the Cleaver chops one piece (8 ticks apart when held). A piece of the animal disappears with each chop. Broken or blown up, it drops what's left. Looting on the
  Cleaver adds up to 1 piece a level on the last chop (the plan didn't say which item carries the Looting; a carcass can't remember it).
- **How it's drawn**: no models to make. relief.py turns the item's own picture into a flat shape 1 to 2 pixels high, cut in as many strips as there are chops. Raw chicken, rabbit and fish use the game's own pictures by name (not packed).
- **Drops**: loot_tables/entities/ cow, mooshroom, pig, pig_saddled, sheep, sheep_sheared are the game's files without the meat; carcass.js adds a carcass (player, tamed pet, minion, risen), cooked meat (burning), raw meat (anything else) or nothing (baby).
- **Crops**: 4 stages (mcrpg:growth), one flat shape for all. About 10 minutes on wet farmland, 23 on dry; rice only grows on wet. Seeds: 1 grass in 12 in the right biome, and plains, savanna and taiga village houses.
- **Script version 2.4.0** (was 2.0.0; both type lists compared: nothing the scripts could use was removed, and no value changed). It adds the biome call, so the class XP for finding a new biome (levels.js checkExplore) starts working.
- Tests: tools/t_food.mjs, tools/food/check_food.py (every texture, shape, item and drop file exists). Put in with tools/food/install.py (run again after new art: python3 tools/food/install.py ROOT ART VANILLA).
- **Try in game first**: the carcass lies on the table and turns with it; it isn't dark; each chop takes a strip away; a dying animal is still seen as burning or baby; the new biome XP; crops sit on the soil and pop off with it.

## 0.30.0: side skills, learning scrolls, the Scribing Desk
- **Where**: scripts/skills/. side.js = levels, XP and the list of skills and perks. gather.js = Mining, Woodcutting, Farming. butchering.js hooks into food/signals.js. learn.js = which skills a player knows. worn.js = Worn Scrolls.
  desk.js = what writing costs and does, desk_screen.js = the desk's screen (cells from tools/skills/desk_layout.py, flag §s§p§d§k§r). placed.js = logs and debris a player placed. index.js loads them.
- **Side skills**: one set for the player, whatever the class. Level 30 at most, 20L + L² XP a level, 1% a level, perks at 10, 20 and 30. Saved in mcrpg:side. Nothing in creative. A skill shows on the stats screen once its file calls ready(id):
  Fishing (waits on the fishing test pack) and Cooking (waits on the kitchen) are in the list but hidden.
- **Learning**: levels teach every skill to level 8, then every second one to 30 (145). The other 55 (the WORN list in learn.js) come from Worn Scrolls, the four Summoner
  ones from chests and bosses as before. A new skill is taught by its level unless you add its id to WORN: do that for every second one from level 9 and all above 30. Saved in mcrpg:learned.
- **Old worlds**: the first time a player joins, they know every skill of their class levels, every skill in their Grimoire and every scroll they carry. A skill added later for a level they already have is taught at the next join, with one scroll.
- **Scrolls** have no crafting recipes any more. Right-click a scroll: you learn it and keep the scroll. Copies are written at the desk: Parchment, ink (glow ink above level 20) and the skill's own ingredients.
  Runes: from Scribing 10, with no amethyst. Rewrite: from 20, 1 ink sac, no XP (it would be free levels). Three spares and a glow ink sac make a Worn Scroll: from 30.
- **Worn Scrolls**: 1 in 5 in the chests that have Mana Crystals, always from the five gate bosses, 1 in 20 from witches and evokers. One teaches a hidden skill of your class, up to 5 levels above yours; if none fits, it stays in your bag.
- **food/**: butcher.js now tells the block with a chop and asks "press" how many chops one press makes (Clean Cut).
- Logs placed before 0.30.0 count as grown. Vein and Timber leave the game's own drops to its loot tables (world.getLootTableManager, script version 2.4.0) and give the game's experience by a table in gather.js.
- Put in with tools/skills/install.py (safe to run again). Tests: t_skills.mjs. Render the desk with rec_desk.mjs.
- **Try in game first**: the desk on touch and on the TV (small text); Vein and Timber drops; Haste from Rhythm; a scroll in the hand is learned with a tap; an old world keeps its skills; a double drop of an ore.
- **Twin Cut** (John: "check the twin cut for the fighter"): the first cut also counts right after your own swing, and the second comes after 11 ticks instead of 5, so the mob flashes red twice. The cuts are drawn side by side. Its icon waits for John's pick (fixes/twin_cut/).

## 0.31.0: the Kitchen Counter and 29 meals
- **Where**: scripts/food/. meals.js = the list (a new meal: one line there and a picture, then tools/food/install_kitchen.py). kitchen.js = which dish is in which food. counter.js = the Kitchen Counter.
  eating.js = what happens when you eat one. meal_effect.js = which effects are on and their numbers; it imports nothing of ours because classes.js reads it.
- **The counter is a furnace with four slots** (John: "cooking shouldn't use the book ui, can you try to make it like a furnace?"). The block has its own container (minecraft:block_entity, format 1.26.20), so it **needs Minecraft 26.70** (out Dec 8, 2026); on an older version only this block fails. The game opens its data-driven container screen;
  ui/data_driven_container_screen.json swaps the inside for ui/kitchen.json when the title is "Kitchen Counter" (tools/food/kitchen_ui.py writes both). Mojang doesn't promise that file stays the same: if our screen is ever ignored, the same slots show as a plain chest and cooking still works.
- **Recipe book** (John: "can you add a guide book the the crafting table and the furnace has In it?"). Slots 11-40 hold a picture of every dish, 41 a pale picture of what comes out, 42 the "only what you can make" button. The screen is laid out like the game's furnace (John: "make it look more like the crafting table and the furnace"): furnace_screen.json for TV and computer, furnace_screen_pocket.json for the phone, with its sizes, tabs and pictures by path. Tabs and the two layout buttons only change your own screen; that button is the script's (filter in counter.js). A press on a dish is a quick move (button.container_auto_place), the one slot action that works at once with a finger, a mouse and a controller: the picture lands in your bag, playerInventoryItemChange takes it away and pick() in counter.js puts one set of food in. It needs one free bag slot; the book says so when there's none. Normal = you can make it, red = something's missing, dark with a lock = above your Cooking level. Sorted when you open the counter, never while it's open.
- **Try the book first in game**: a press on touch, with a mouse and with a controller; the tabs, the layout buttons and the furnace button on the phone and the TV; two players at one counter; pressing quickly many times (no picture may stay in the bag).
  counter.js looks every 4 ticks (minecraft:tick). Slots 0-3 in, 4 out, 5-10 pictures, arrow and text: items whose name starts with §r§g§h§r, removed wherever they turn up outside a counter. 5 seconds a round, no fuel, XP and perks for the last player who used it.
- **Kinds**: handheld (eaten in 0.8 s), bowl (class bar 15% faster, 5 min; Summoner 10 more mana to bind, Necromancer a free soul every 3 s), plate (2 more hearts, 8 min; adds to the Vanguard's 4), sweet (20% more side skill XP, 5 min).
  One at a time, two with Second Helping. Saved in mcrpg:meals, gone when you die. Meals with an effect can be eaten on a full stomach.
- **Cooking** (side skill) is on: 20, 40 or 80 XP a meal, 1% longer effects a level, and each meal has its level. Big Batch, Nothing Wasted and Second Helping are in counter.js and eating.js. Cheese: 3 from a milk bucket, no XP.
- **Hearts**: tickPassives in classes.js gives the Vanguard's and the plate's hearts as one Health Boost, and lowering it keeps the health that still fits.
- **HUD**: {bowl} {plate} {sweet} in the title, with _ for the second one; drawn beside the class bar by hud_card.py.
- The Twin Cut scroll has the picture John picked (two swords).
- Tests: t_kitchen.mjs. Draw the screen with rec_counter.mjs and food/kitchen_show.py.
- **Try in game first**: eating a meal sets the effect off (world.afterEvents.itemCompleteUse) and gives one bowl back; plate hearts come and go cleanly, for a Vanguard too; the counter opens with our screen on touch and on the TV, the arrow fills and food comes out; quick-moving food with a controller; breaking a counter drops the food and no pictures; using it with a wand in hand doesn't cast; the sign beside the card.

## 0.32.0: the Scribing Desk works like a crafting table
- John: "can you make the scribing desk like the kitchen counter ui since its like crafting?" The desk has slots of its own now, like the Kitchen Counter (0.31.0), so it **needs Minecraft 26.70** too. The form screen it had is gone.
- **Where**: scripts/skills/scribing_desk.js = the block. desk_recipes.js = what it can make out of what's inside, and the book's pages. desk.js = costs and item names only. tools/skills/desk_ui.py writes ui/scribing_desk.json with the
  counter's parts (mcrpg_kitchen.*), and adds its two lines to ui/data_driven_container_screen.json with kitchen_ui.hook().
- **Slots**: all 54 are used: 9 in, 1 out, 9 pale pictures, arrow, text, 25 of the book, pale result, "only what you can write", 2 tabs, 2 arrows, page number, page name. More skills in one class than 25 would need another page (pagesOf cuts them).
- **Same rules as before**: costs, XP (80 and 50, none for rewriting), 1% a level for two, runes from 10, rewriting from 20, Worn Scrolls from 30. New: it takes 3 seconds, like the counter's arrow, and goes on while there are items for another one.
- **Rewriting**: put a scroll in, press the skill it should become; an ink sac jumps in. **Worn Scroll**: the last one on your class's page, or just put in three scrolls and a glow ink sac.
- The tabs and arrows in the book are presses the script hears (there are more skills than slots). On the phone the bag tab changes only your own screen; while it's open one tab leads back to the book.
- A desk placed before 0.32.0 has no slots: the first use puts it down again in the same place.
- What's missing is red over its picture too (lack_over in kitchen_ui.py, both screens): a block like obsidian fills its slot and hid the red behind it.
- food/counter.js: a picture is taken out of the bag only while it's still there, since two blocks listen now.
- Tests: t_skills.mjs. Draw the screen with rec_desk.mjs and skills/desk_show.py.
- **Try in game first**: everything on the counter's list, then: the two tabs with a finger, a mouse and a controller; an old desk; the arrows; two players at one desk.

## 0.33.0: meat for 13 more animals (John: "every mob that makes sense should have meat too")
- Horse, donkey, mule, camel, llama (trader llama too), hoglin, polar bear, turtle, armadillo, sniffer, strider, squid (glow squid too) and Dunelatch leave a carcass for the hunter, cooked meat when they burn, raw meat otherwise, nothing as babies. Same code as the cow: 13 new rows in scripts/food/animals.js (22 of 31 used), 35 items (13 carcasses, 11 raw, 11 cooked).
- Horse, donkey and mule share Horse Meat. The hoglin's porkchops moved from loot_tables/entities/hoglin.json to its row. Everything else those mobs drop (leather, ink, string, fish, the Dunelatch's slab) is untouched. Zombie and skeleton horses give nothing.
- The strider's carcass and leg don't burn in lava (minecraft:fire_resistant), and standing in lava doesn't cook it (fireproof in its row). Llama Jerky is eaten in 0.8 s.
- Without a table, a carcass gives one raw piece at a crafting table, as before.
- tools/food/relief.py: the side of an animal on the table no longer takes the colour of its eye (a black stripe on the squid; small ones on the cow, pig, sheep and goat too).
- Pictures: food/animals/icons, sheets food/sheets/animal-meat.png and squid-and-dunelatch.png. Installer: tools/food/install.py ROOT ART VANILLA nocrops, ART = icons/ (every mcrpg_*.png without its prefix, plus the new ones) and blocks/.

## 0.34.0: more cuts for every animal (John: "add more for each animal, look online at real cuts that exist")
- 25 more cuts, raw and cooked (50 items, 25 furnace recipes): horse sirloin and flank, camel hump and brisket, llama neck and shoulder, hoglin ribs and cheek, polar bear paw and loin, turtle neck and tail, sniffer rib steak and tongue, armadillo leg, strider fillet, squid tube (cooked: calamari), Dunelatch body, beef shank, pork ribs, lamb shank, goat shoulder, chicken wing, rabbit saddle, salmon steak. Cod and tropical fish stay at two fillets.
- Still 4 chops at most: some chops give two or three pieces. The number of chops of every animal is as before, so Butchering's XP and perks are too. The first chop is the best cut (Prime Cut pays that one again).
- Pictures: food/animals/cuts, code food/animals/tools_cuts (shade.py tones a shape, cuts2.py + fix2.py the drawings, ribs.py the pork ribs, John picked 1), sheets more-cuts.png and pork-ribs.png.

## 0.35.0: 20 more meals, and a recipe book with pages (John: "do all of them rn")
- **Meals**: scripts/food/meals.js, 49 now: 13 handhelds, 13 bowls, 15 plates, 8 sweets, plus Cheese. The new ones use the cuts and animals of 0.33.0 and 0.34.0 and open from Cooking 3 (Spicy Wings) to 29 (Butcher's Feast). At most 4 ingredients, because the counter has 4 slots, so Braised Shank has no onion and Seafood Rice no tomato. Strawberry Ice Cream takes a milk bucket and gives the bucket back (LEFT in counter.js).
- **Pictures**: mcrpg/food/meals20 (tools/new.py, and tools/redo.py for the Calamari Wrap and Tongue Taco John picked: 2 and 4).
- **The book**: a container has 54 slots at most, so 50 dishes can't each have one. counter.js now fills 28 slots with a page, and the tabs, arrows, page number and title are pictures in slots too (SLOT in counter.js, the same numbers in tools/food/kitchen_ui.py). A press on one lands in the bag like a dish does, and pressed() acts on it. Each tab fits on one page; All meals has two.
- **Counters placed before 0.35.0** have 43 slots. The first use puts a new counter in the same place and gives back the food (renew()). Not tried in game: if the game keeps the old slots, a message asks to break it and place it again.
- tools/food/install_kitchen.py can run on a newer src now: it changes the older scripts only the first time.
- Tests: t_kitchen.mjs (pages, tabs, presses, old counters), tools/rec_counter.mjs + food/kitchen_show.py for pictures. Untested in game.

## 0.36.0: a new Calamari Wrap picture
- Only the icon changed: a slim, straight roll with its open end up (John's pick after six rounds; mcrpg/food/meals20/tools/final_wrap.py). Everything else is 0.35.0.

## 0.37.0: every spell passes its own test (tools/t_spells.mjs)
- John, Dec 25: "check if every current added spell works. you should make tests that they need to pass". Each of the 204 has to pass: its files, what its
  Grimoire page says, right after your own hit, aimed low, high or at a wall, at a moving mob, a second time, just inside and well outside its range, next to
  your pets, on every trigger, with every rune, and when the mob dies, vanishes or you leave. A new spell needs a line in PAGE there, and a check in OWN if it hurts nobody.
- tools/strict.mjs makes the mocked game as strict as Minecraft: sounds, effects, damage causes and mobs come from Mojang's lists (tools/gamedata/game.json).
- 0.36.0 passed for 130 of 204. Fixed:
  - **A skill used within half a second of your own hit did little or nothing** (73 skills): the game protects the mob then. Only Hit a mob and armor went past
    that; now every cast does (cast.js: `sure`). hits.js noteHit: a hit during the protection doesn't make it longer, which counted a third arrow twice.
  - Rain of Arrows nearly always missed: one arrow in five now comes down on a mob in the circle. Volley, Power Shot, Ricochet Shot: arrows that hit the same
    mob together all count (`full`). Rolling Quake's waves are 11 ticks apart, so the mob flashes for each.
  - Bolts, knives and rocks hit your own pets and minions: they fly past them now (projectile.js). Fan of Knives missed mobs a step lower.
  - The bow's "ready" chime used a sound Minecraft doesn't have.
- Not changed: 39 area skills also hurt other players (the test prints which). The pages only speak of mobs. John decides.

## 0.38.0: the summons hit what they attack (John, Dec 25: "the projectiles almost always miss and the often miss in close range too as if they dont have much range")
- **Shots** (engine/helper_aim.js; Wisp, Ember Imp, Frost Sprite, Rune Sentinel, and the Risen with a bow). The game aims a mob's shot once, at where its target stands.
  Now each shot is aimed again the moment it's in the air, at the middle of its target and at where it will be, and turns up to 14 degrees a tick after it. It flies past you,
  other players, pets and summons; if one stood right in front, another shot goes on behind them and the damage is given back. A bolt that hit nothing goes after 2.5 s (before: never).
  Speeds and drop are still the entity files' (the Wisp's stays fast, 2.2, with no drop). A new shot needs a line in SHOTS.
- **Reach** (entity files): the wolf and the Risen use melee_box_attack (the body's box + horizontal_reach 1.2; the game's own mobs have 0.8). delayed_attack reach_multiplier: Stone Golem 1.6 -> 2,
  Thorn Guardian 1.5 -> 2.2, hawk 1.4 -> 2.7 (it reached about half a block past its own body). Rune Sentinel's ranged_attack had speed_multiplier 0, which Mojang's docs don't allow: 1 now, it still can't move.
- **Hits** (engine/helper_hits.js): a hit of a summon on a mob that was hurt less than half a second ago counts in full (before: only the part above the earlier hit, so your own sword cancelled the wolf's bites).
  A summon with an enemy in reach (FIGHTERS, same reach as the files) for a whole attack without landing one lands it. So never more than one hit per attack. Keep FIGHTERS and SHOTS equal to the entity files.
- The Risen Creeper's bang measures to a mob's side, not its middle: ravagers, slimes and ghasts were out of reach.
- tools/t_helpers.mjs: every summon against 8 sizes of mobs, still, walking, strafing, coming closer, running round and flying, near and far, while you hit the same mob, with a friend in the way (2,684 checks; 0.37.0 failed 742).
  How Minecraft aims a mob's shot isn't documented, so every shot is tried both straight and lifted. The mob AI is a model: walking up to a mob and the swing animations can only be seen in the game.
- The timers run only while a shot flies or a summon that fights up close is out: a player without summons costs the same as before.

## 0.39.0: 50 more scrolls (John, Dec 25: "you can also build the next scrolls and make tests for them too")
- Batch 4: Mage, Fighter, Barbarian, Rogue and Bard 6 each, Ranger, Vanguard, Cleric and Necromancer 5 each (levels 27 to 44). 254 scrolls in all. Pictures: scroll_icons_batch4/final.
  47 of them are learned from a Worn Scroll (every second one up to level 30, all above it: learn.js), Thunder Orb, Flurry and Song of Focus at their level.
- **Every one has its own test** in tools/t_spells.mjs: a line in PAGE, and a check in OWN for what isn't damage (a shot flies back, a friend heals, bleeding opens at once...). t_runes.mjs plays each with every rune
  that fits; it has new scenes (sick, giver, takers, crowdhits, shots, unseen, pairfar) and plays skills above level 25 with the bar of level 45.
- New in the engine, usable by other skills (skill_kit.js): turnOn/isOn (surge, battleFocus, oath), markBack, fillFaster, bleedLeft, chainSouls, fallenNear/raiseUp, shotsNear/sendBack, twirl, lastBlow, quickArrow, frenzy.
  What they do lives in moments.js, elements.js (Elemental Surge), cast.js (Battle Focus), classes.js (Oath), food/meal_effect.js (songGain).
- Two costs are 5 under the content plan, so Empower still fits in the bar: Assassinate 40, Sky Volley 50. Twin doesn't go on Knife Rain, Razor Bloom and Sky Volley: together they'd cost more than a full bar.
- Fixed on the way: a hit that lands just as a mob's protection runs out starts a new one, and the next hit of a skill was lost (hits.js noteHit `landed`).
- The simulated game now finds arrows in getEntities too, as Minecraft does.
- Not in Minecraft yet: how it looks, Spell Mirror with real skeletons and ghasts (a very fast arrow may slip through), Resurrection with the real Respawn button, Stampede on steps and slopes.

## 0.40.0: the Kitchen Counter is a crafting table (John, Dec 25: "since the meat is already cooked, make it like a crafting table with no cooldown", "remove unnecessary text to make it feel vanilla")
- food/counter.js: no cooking time, fire, smoke or sound. When the four slots hold a meal's food, slot 4 shows a marked picture of the meal (RESULT). A press quick-moves it to the bag; pressed() takes it away and make() reads the slots again, uses the food and gives the real meal, up to 4 with Big Batch. Nothing is used before the press, and a full bag makes nothing. Tick every 2.
- Meals an older counter had finished go to the player who opens it. Placed counters keep working: still 50 slots, slot 9 (the furnace's arrow) stays empty.
- The toggle shows every dish with at least one ingredient in your bag or the counter. A bowl alone doesn't count.
- Text: only the title, the tab's name, the page number and "Cooking level 30" in red when the level is too low. Pale hints only for a recipe picked in the book.
- tools/food/kitchen_ui.py: slots, arrow and meal centered on TV and phone (they were 5 units off), the crafting table's arrow and toggle. kitchen.js lost possible() and aboutDish().

## 0.41.0: the Scribing Desk is a crafting table too
John: "Remove the unnecessary text to make it more vanilla, and for the craftable toggle, spells with minimum 1 ingredients should pop up when the toggle is turn on". Made like the Kitchen Counter of 0.40.0. Not tried in Minecraft.
- **No wait** (skills/scribing_desk.js): the big slot holds a picture of the scroll as soon as its items are in. A press quick-moves it to the bag; write() reads the slots again, uses the items and hands over the real scroll. XP, double copies, rewriting (Scribing 20) and Worn Scrolls (30) are as before.
- **Text**: only the title, the class ("Mage", "Runes"), "1/2" and one red line when your Scribing level is too low. For three spare scrolls the slot shows a pale scroll with a 3; it changes every 1.5 seconds, because any will do.
- **The button**: every scroll or rune you have at least one ingredient of, bag and desk together. Parchment and ink sacs alone don't count, every scroll takes those.
- **The book**: 28 to a page, 54 slots in all as before, so desks that are already placed keep working. The page's name is in the button's picture and the "1/2" in the back arrow's: a container has 54 slots at most.
- The Runes tab opens below Scribing 10 as well, with a lock on each.

## 0.42.0 (Dec 25): spells work on other players, with a party switch
John: "Since i want theses spells to also be used against players, you should make a easy check to see if the player is in your party or not (obviously it doesn't exist yet but have a quick toggle would be nice)".
- **One check, engine/party.js.** inPartyId(player, id) says who is on your side, mayHit(player, other) who may be hit (not your party, nobody in creative or spectator, nobody with PvP off), partyPet() keeps your party's pets safe. Real parties later: change inPartyId() only. ctx.isFoe(e), ctx.isAlly(e) and ctx.isAllyId(id) are the same for a skill; ctx.mobsNear, foe, nearestInFront, bolts, arrows, zones, songs and trinkets use them, so a new skill needs no check of its own (only ctx.ray() still returns anyone). ctx.hurt, apply and slay refuse a party member whatever a skill asks.
- **The switch:** "Party: on / off" at the top of every Grimoire page (BOOK_UI.grim.party = 49, tools/grimoire_pages.py). Saved per player (mcrpg:party), off at first. A helping skill that skips a player near you says so once a visit.
- **Off:** 124 skills now hurt a player as much as a mob, the slowing, blinding, pushing ones too; heals, shields and songs reach only you. **On:** other players take nothing and get your heals.
- Players only: no taunt and no spinning (their camera), Felling Blow doesn't execute them, a stunned or sleeping player can't cast from the hand. Damage that lands in the half second after a hit waits until it ends (hits.js waitHit), so armor, extra hearts and Resistance count and the game knows who killed them. Shares of a hit (Soul Chain, Sunder) are marked quiet so they aren't shared again.
- Weapon triggers ("Hit a mob", "Arrow hits a mob") go off on a rival, not on your party.
- **Not changed:** summons, risen and the hawk still fight only mobs (Command and Dark Command too); that belongs to the summons rework.
- Tests: t_party.mjs, and "players" in t_spells.mjs: every spell on a rival, a party member and a creative player. Turning the check off makes 152 spells fail it. Preview: rec_party.mjs.

## 0.43.0 (Dec 26): modes for summons and risen
John: "I'd want the summons to have stages like a standby mode, a attack on sight mode, a only attack the enemy i hit mode, etc"; "make the mode overall and not per summon". A basic feature, not a scroll. Not tried in Minecraft.
- **Four modes, one for all of a player's summons** (engine/orders.js, saved as mcrpg:orders): Attack on sight (as before, and the start), Attack what I hit, Defend (what hurts you or them), Standby (they stand still and fight nobody; more than 40 blocks from you they come along).
- **Switching:** crouch + interact with any of them with something in your hand, or "Summons: ..." at the top of the Grimoire (BOOK_UI.grim.orders = 50; only Summoner and Necromancer have it). An empty hand still sends one away; crouch + interact no longer does.
- **In the entity files** (tools/summon_modes.py, all 20; run it after make_risen.py, minion_posts.py, risen_champion.py or send_away.py): a component group per mode, and one more of each that never picks a player, used while the owner's Party switch is on. The script only triggers mcrpg:orders_<mode>[_peace], then guard or follow. A risen's 60 seconds moved to a group of their own (mcrpg:life), so standby doesn't stop them.
- **The scripted hits and shots** (helper_hits.js, helper_aim.js) ask wants(helper, mob), so they keep to the mode as well.
- **Players:** summons and risen now fight a player outside your party whom you hit or who hit you, in every mode but standby. On sight stays monsters only. The hawk still only fights mobs.
- Command and Dark Command work in every mode, for 10 seconds or until the mob is gone, then the mode is back. Guard Spot: on guard they fight what comes near, whatever the mode; casting it on standby ends standby. Twin Spirits, Last Guardian and Army of the Dead fight on standby too, until you switch.
- Tests: t_orders.mjs (1,766 checks; plays the events and groups from the entity files). In the first mode a replay is the same as 0.42.0 on 3 seeds. Preview: rec_party.mjs.

## 0.43.1: the warnings in John's content log ("Expected variable not found in ancestor tree: '$stack_count_required'")
- ui/kitchen.json: the four templates with a number on a picture (ghost, ghost_phone, result, result_phone) set $stack_count_required on the panel, not on the label. The game reads a control's "ignored" before the control's own variables, so it only finds them higher up. The Scribing Desk uses the same templates. Generator: tools/food/kitchen_ui.py (`counted`).
- New: tools/check_vars.py follows every screen of ours down from its root and lists variables that nothing above sets. It finds the same 15 places in 0.39.0 as John's log, 34 in 0.43.0, none now. runall.sh runs it, and pack.py makes no zip when it fails. gamedata/ui_vars.json.gz is an outline of the game's own controls for it (--learn makes it again).

## 0.44.0 (Dec 26): the last 26 scrolls that need no new model
John: "Build them"; on the pictures: "The scrolls are good". Not tried in Minecraft.
- Batch 5, levels 41 to 50, all from Worn Scrolls: Mage, Fighter, Barbarian, Vanguard, Rogue, Cleric and Necromancer 3 each, Bard 4, Ranger 1. 280 scrolls in all. Pictures: scroll_icons_batch5/final. The 20 left all need a model.
- Per class: Bard 30, Barbarian, Fighter, Mage and Rogue 29, Cleric, Necromancer and Vanguard 28, Ranger 26, Summoner 24.
- **New in the engine** (a replay of 0.43.1 without the new scrolls is the same on 3 seeds): onSwing(key, ticks, fn(mob, damage)) for weapon swings only, never skills (moments.js swungNow, hits.js wasSkill); onEachKill; addTo(mob, hp): damage on top of a hit that just landed; moreFrenzy, frenzyLeft; avenge; carry(mob): hold it in front of you; stopShot(shot); raiseExtra(type, at, ticks): a risen that takes no place; symphony(ids, ticks): songs play for free; a song's `places: 2` takes both places; deathsNear(range, ticks); a skill's costStat for its page.
- Blood Oath: skills x1.5 in hurt(), swings through onSwing. Avenging Light heals from hurt(), for holy damage only, and gives no Faith.
- Costs stay at two thirds of the bar at most, so Empower can still be paid; where Twin would cost more than the bar, it doesn't fit.
- Tests: a line in PAGE and a check of its own for each in t_spells.mjs; t_runes.mjs got the scenes fury and reach80. t_hitmob.mjs now gives the Mage a full bar at level 50.

## 0.45.0 (Dec 26): the Arcane Table is a chest screen, and shows every piece of gear you carry
John: "Make it read the inventory instead of the player having to hold it in its hands/equip it. If they have something that can have scrolls in the inventory, show it", "use a chest ui type thing to do the scroll adding", "keep it VERY similar to the one we have right now meaning the book layout with the circle and the purple". He OK'd the picture ("Build it"). Not tried in Minecraft.
- **engine/arcane_table.js**: a block with 52 slots like the Kitchen Counter. **Nothing real is ever kept in the table.** Your gear stays in your bag or on you, and its saved loadout is the only truth. The circle holds pictures: taking one out gives the real scroll only if the gear still has it; a scroll put in is used up and saved in the same tick. So closing, breaking the table, leaving or a crash has nothing to lose or double.
- **Your gear** (gear.js allGear, partOf): worn armor, then everything in the bag that takes scrolls, 5 at a time. Armor in the bag has armor's triggers. A press puts a piece on the table; so does dropping it in the middle or quick-moving it. It opens with the weapon in your hand. A piece is found again by its id when it moves.
- **Scrolls**: drop them where you want, or quick-move: the next free place, seals go to Seals by themselves, a rune in front of the skill it changes. What doesn't fit comes back, with the reason in the title. A dropped scroll swaps with what was there.
- **Safety**: one player at a time; no opening above a hopper or hopper minecart (it would carry pictures off, and a furnace doesn't know they're pictures). The Kitchen Counter and Scribing Desk have no such check: not changed.
- **Closed?** @minecraft/server 2.4.0 has no event for it (2.12.0 has blockContainerClosed). away(): turning your head means the screen is closed. Only used to free the table and clear the pictures, so a wrong guess costs nothing.
- **The screen** ui/arcane_table.json is written by tools/arcane/arcane_ui.py from the numbers in layout.py. arcane_show.py draws that file itself, control by control, with real slots from rec_table.mjs. Textures: book/cover_wide (cover_full cut in nine).
- **The phone layout is 507 units wide** (John's phone has 511). A phone or tablet with a less wide screen (16:9, an iPad) would cut its sides off: it needs a third layout.
- **Gone**: Undo, Take all and the Grimoire button (a chest screen can't open a form). The Badges setting (PlayStation, Xbox, keyboard) has no button any more: Auto still picks PlayStation on a controller, so an Xbox player needs a new place for it.
- **Older tables** get their slots at the first press ("The Arcane Table is a chest now. Open it again."). Where the game can't give a block slots, the old screens still open: book_screen.js, stand_screen.js, weapon_screen.js and gear_edit.js stay for that.
- gear_names.js (tools/arcane/gear_names.py): our gear's real names ("Archmage Staff", not "Staff Archmage"). Run it after adding gear.
- **Fixed, an old dupe** (events/loops.js): scrolls in slots a piece no longer has were given back twice, because the piece was saved again as it was before.
- Tests: t_table.mjs has the game's slot rules (cursor, swap, quick move) and counts everything real after each of 9,000 random moves, for all ten classes; SEED=n for others. Also a full bag, identical swords, closing, breaking, leaving, dying, two players, a hopper.

## 0.46.0 (Dec 26): 14 scrolls that each have a new 3D model
John: "Start them"; on the models and pictures: "Zip them". Not tried in Minecraft.
- 294 scrolls. Taught by level: Caltrops 7, Net Shot 11, Rally Banner 13, Bone Prison 13, Straw Decoy 15, Holy Hammer 21. From Worn Scrolls: Bear Trap 15, Beacon of Hope 25, Rockslide 29, Stone Bastion, Frozen Tomb and Bone Wall 31, Sword Wall 41, The Wild Hunt 50.
- Per class: Ranger, Vanguard, Fighter, Barbarian, Mage, Rogue, Cleric, Necromancer and Bard 30, Summoner 24. The six left are summons (toad, raven, beetle, manta, treant, dragon); John makes their models: scroll_icons_batch6/list.md, part 2.
- **The models** are on mcrpg:fx_model, numbers 13 to 27. Source: tools/props (models_a.py shapes, anims.py motion, install.py SRC puts all of it in and writes MODELS in engine/models.js; run it again after a change). They have a clip of their own, "props"; the older ones keep "move". The Bear Trap's jaws follow the pitch property (handle.jaw(0 to 76)). The Frozen Tomb is see-through (entity_alphablend, "glass"). SINK in anims.py: these leave into the ground.
- New in the engine: plant(key, name, at, ticks): a model that stands somewhere, one per key and player, so using the skill again moves it; keepOut(mob, out, deep): fences (Stone Bastion, Bone Wall) push, they place no blocks. A model can now stand for 60 seconds, 64 at once (was 30 and 48).
- The Wild Hunt's beasts are models moved by the script each tick: nothing can hurt them, and they need no mob AI.
- Bosses (Wither, dragon, warden, elder guardian) aren't held, fenced out or fooled.
- Tests: a line in PAGE and a check of its own for each in t_spells.mjs. A replay without the new scrolls is the same as 0.45.0 on 3 seeds.

## 0.46.1 (Dec 26): summons, risen and the hawk take no fall damage
John: "The flying summons take fall damage, the hawk too. Fix it."
- Cause: the damage_sensor of every helper said deals_damage "no", but their files are format_version 1.21.0. Before 1.21.40 that field is true or false; Mojang's 1.21.40 changelog adds the words and converts older files, and Mojang's own files of 1.21.0 have false. "no" there meant nothing, so everything still hurt them. 23 files now say false. The Risen Creeper (1.21.40) was right already.
- The same line had also been off for: your own swings and other helpers hurting your summons and risen, fire on the Ember Imp and Spirit Wolf (the wolf also has fire_immune), and hits on spell models and spikes.
- **A new helper** (Storm Raven, Sky Manta, Spirit Dragon next): format_version below 1.21.40 = false, from 1.21.40 = "no". t_helpers.mjs fails when a helper, or anything that can fly, takes fall damage, or when the word doesn't fit the version. The old generators (make_minions.py, make_risen.py, make_hawk.py) still write "no": don't copy from them.

## 0.47.0 (Dec 26): summons and risen beat a zombie, and grow with the enemies
John: "is it normal that a summon cant even beat a zombie in a 1v1? Same thing with a risen zombie from the necromancer class?" and, on "each beats a normal zombie with about half its health left, then grows as fast as the enemies do": "Build it that way".
- Before (model in t_helpers.mjs): 15 of 20 lost to one zombie at level 1, 18 at level 11, all 20 at 41. Enemies grew (levels.js growMob), helpers didn't.
- **The numbers** are in one place, engine/helper_stats.js (health and hit, in health points). `python3 -I tools/helper_stats.py src` writes them into the entity files, champions and shots; FIGHTERS and SHOTS read them. Start, health/hit in hearts: wolf 12/3, wisp 14/2.5, imp 14/3, sprite 14/3.5, sentinel 18/3.5, golem 30/5 and guardian 25/3 (as before), risen zombie, husk, drowned, zombie villager, spider, cave spider 14/2.5, archers 14/3, zombified piglin 12/3.5, wither skeleton 12/3, creeper 10, its bang 14 in the middle and 4 at the edge.
- **Growing** (engine/helper_growth.js): at class level 11, 21, 31 and 41, the same levels as the enemies (stageAt is used by growMob too). Health: +50% of its own each time. Hits: one level of Strength each time by Bedrock's sum (n x 1.3 + 1), worked out in helperMult (hits.js), not given as the effect: Strength does nothing for shots and would swallow Bolster's. Standing helpers grow within a second of the level up and get the health they grew by. Champion doubles, Pack 60%, Lasting +50%, the Golden Staff's 4 hearts come on top. The hawk doesn't grow (John hasn't asked).
- A risen's arrow is Minecraft's own (file: 3); what it lacks is added when it hits.
- Fixed on the way: the extra damage of a rune no longer lands on a friend whom a risen's arrow touches (events/damage.js).
- The Grimoire's page of every skill that calls something says "At your level: ..." (page_text.js helperLine).
- Tests, t_helpers.mjs: a duel for each of the 20 at levels 1, 11, 21, 31 and 41, from 8 and 3 blocks and against a zombie on Hard, and one that already stood. The zombie is Mojang's (20 health, 3 damage a second, 8% armor), grown by the real growMob. Without knockback or a zombie's own armor and sword. A new summon needs its line in helper_stats.js.
- Rule of thumb for a new one: at level 1, 35% to 85% left after a zombie from 8 blocks.

## 0.48.0 (Dec 26): the last six summons, with John's own models (300 scrolls)
John made the models himself (art/john_beasts_dec26, in byte for byte by tools/make_beasts.py) and said "Use all six" to the scroll pictures (scroll_icons_batch7).
- Health/hit in hearts at the start, class level, bound mana: Bog Toad 16/3, 14, 25. Storm Raven 14/4, 21, 25. Crystal Beetle 22/2.5, 28, 35. Sky Manta 20/none, 35, 60. Ancient Treant 45/5, 41, 70. Spirit Dragon 60/2 (twice a second while it breathes), 50, 80. Toad and beetle are taught by level, the other four come from Worn Scrolls.
- **What each does beside hitting is in engine/beasts.js**: the toad's tongue pulls in from 3 to 8 blocks every 4 s; the raven's hits are storm hits (a wet mob is Shocked); the beetle's shell opens every 8 s and monsters within 8 blocks turn on it (a 1-damage tap, because a mob goes for what hurt it last), and what hits it loses a heart; the treant's stomp hits and holds all within 4 blocks; the dragon breathes 3 s every 5 s along 8 blocks. All follow the modes and the party check (wants() in helper_hits.js).
- **Sky Manta**: a ride. Tap to get on, crouch + tap with an empty hand sends it away. Built from the same components as Mojang's Happy Ghast (free_camera_controlled, vertical_movement_action, player_ride_tamed), format 1.26.30. Its 60 seconds are in its property mcrpg:left. Slow Falling whenever you leave it or it leaves you. Speeds: group mcrpg:ridden. The steering can't be tested here.
- helper_stats.js `script: true`: the hit is dealt by a script, helper_stats.py writes no number for it.
- Tests: t_helpers.mjs `beasts` (each ability, friends, party, walls, standby, the ride) and duels for the five that fight, at every stage. The big ones (treant, dragon) keep 84% or more against one zombie.
- Not tried in Minecraft.
