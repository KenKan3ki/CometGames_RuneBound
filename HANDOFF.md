# Runebound: start here

This is the one page to read before you change anything, for any AI or person. You need nothing but this repo.

**Version in this repo: 0.84.2** (test zip on branch `claude/exciting-johnson-he9pln`, January 1, 2027; main is still 0.76.0). Page last updated on January 1, 2027.

> **Keep this page true.** Whoever changes Runebound updates this page **in the same commit** as the work: the version above, "Right now", and any rule that changed. Rewrite the lines, don't add a history: history goes in `docs/notes/<version>.md`. `sh tools/runall.sh` fails when the version above isn't the one in the manifest, but only you can keep the rest right.

## What it is

CometGames: Runebound is a class RPG add-on for Minecraft Bedrock: a behavior pack and a resource pack, plain JavaScript, namespace `mcrpg`. It belongs to John, who decides everything and is the one who tries it in the game.

- **Ten classes**, each with its own bar and weapon: Mage, Fighter, Vanguard, Barbarian, Ranger, Rogue, Cleric, Bard, Summoner, Necromancer. What each does, in player words: `behavior_pack/scripts/engine/class_guide.js`.
- **319 scrolls** hold skills. You put them on weapons and armor at the Arcane Table. Four kinds: Active (a button), Strike (every few hits), Guard (armor), Hybrid (button or armor).
- **60 runes** change a skill, **41 seals** add a power to gear, **15 trinkets** have charges and are found in chests.
- **Levels** stop at 10, 20, 30, 40 and 50 until you beat a boss for its sigil (`engine/levels.js`). The last gate's level is the max, and mastery starts there.
- **Machines:** the Rune Plane and the Rune Airship fly (`engine/ships.js`), the Rune Raft flies and you can stand on it (same file), the Rune Sling throws you (`engine/sling.js`). On branch `rune-machines` only: the Rune Lift goes straight up and down, the Rune Roadster drives anywhere and the Rune Drill digs tunnels (`moveLift` and `drive` in `engine/ships.js`); the Rune Forge smelts (`engine/forge.js`); the Rune Ballista shoots and guards (`engine/ballista.js`); the Call Bell calls your summons and pets (`engine/bell.js`). All but the sling burn Refined Amethyst out of their own slot (`engine/fuel.js`), and the pilot of the plane and the airship can't cast (`engine/helm.js`).
- Also: summons, a tameable hawk, the mini boss Old Strawjack, side skills, 49 meals with crops and a Butcher Table, a Grimoire (the in-game book).
- **Needs Minecraft 26.70**, @minecraft/server 2.5.0 and server-ui 2.0.0. No beta APIs.

## Right now (January 1, 2027)

This is 0.84.2 on branch `claude/exciting-johnson-he9pln`: the Rune Roadster does 18 blocks a second, more than any horse, and measures how fast it really goes (`docs/notes/0.84.2.md`). In 0.84.1: the Rune Drill is switched on and off with an attack (`docs/notes/0.84.1.md`). In 0.84.0: the Rune Roadster and the Rune Drill drive like a horse with the stick or WASD, the lift goes up with forward and down with back, and the ballista shoots with an attack (`docs/notes/0.84.0.md`), all from John's first try. In 0.83.2: the Rune Drill crawls on four stone rollers that turn (`docs/notes/0.83.2.md`). In 0.83.1: the machines move better, above all the drill, the forge and the lift, and the Rune Roadster is wider, with a glass windscreen and fenders that hold on to it (`docs/notes/0.83.1.md`), on top of the rustic look of 0.80.1 (`docs/notes/0.80.1.md`) and the faster lift (`docs/notes/0.79.1.md`). In 0.83.0, on branch `rune-machines`: the Call Bell, which you ring to bring your summons and tamed pets to it (`docs/notes/0.83.0.md`). In 0.82.0: the Rune Ballista, a turret you sit in and shoot with an attack, or leave with fuel to guard (`docs/notes/0.82.0.md`). In 0.81.0: the Rune Roadster, a car for two with round wheels that you drive with the stick, in place of the Rune Rail Cart (`docs/notes/0.81.0.md`). In 0.80.0: the Rune Forge, which smelts five times faster on Refined Amethyst and melts snow and ice around it (`docs/notes/0.80.0.md`). In 0.79.0: the Rune Drill, which you drive with the stick and which digs a tunnel 3 by 3 (`docs/notes/0.79.0.md`). In 0.78.0: the Rune Rail Cart, which runs on Minecraft's rails and pushes itself the way its rider looks (`docs/notes/0.78.0.md`). In 0.77.0, on the same branch: the Rune Lift, a deck for four that goes straight up and down (`docs/notes/0.77.0.md`). It's a test zip, not in main. Before it, release 0.76.0: every class bar grows with level (twice as big at 50, three times at 100), the Summoner can lock the whole bar, so a dragon and an imp stay together, and Frenzy still starts at 100 Rage (`docs/notes/0.76.0.md`). The max level is still 50 and will be 60 with his friend's first boss, 100 in the end, with mastery always at the max (`docs/plans/max-level.md`). In 0.75.0: the Necromancer gets souls from hitting a boss, Raise Dead digs up a skeleton when no body is near, and a risen's kill counts as its owner's everywhere (`docs/notes/0.75.0.md`). The Elder Guardian, Ender Dragon and Wither grow with your level like the Warden (`docs/notes/tougher-bosses.md`). In 0.74.2: the Rune Plane is a bit faster, about 15 blocks a second (`docs/notes/0.74.2.md`). In 0.74.1: the Rune Raft no longer drifts up, comes down when nobody is on it, and has the crystal slot too (`docs/notes/0.74.1.md`). In 0.74.0: the Rune Plane and the Rune Airship burn Refined Amethyst from a slot of their own, the airship has a chest that opens, and the pilot can't cast (`docs/notes/0.74.0.md`). In 0.73.1 (`docs/notes/0.73.1.md`): the Rune Raft, a flying deck to stand on, and the Rune Sling throws about 90 blocks instead of 20 (`docs/notes/0.72.3.md`). In 0.73.0 (`docs/notes/0.73.0.md`): skills hit harder with your level, high level scrolls start stronger, and the Warden has up to 2,500 health. In 0.72.0 (`docs/notes/0.72.0.md`): taunt that turns monsters round, summons that cost the mana they lock, Refined Amethyst, 20 RunePunk particles, the Lute, 13 new spell models, the Grapple with a launch, the Rune Plane, the Rune Airship, and flyers that land and walk. The numbers 0.71.0 to 0.71.6 were only test zips.

| Work in progress | Where | State |
| --- | --- | --- |
| **Six new rune machines** | Branch `rune-machines`, state in `docs/notes/0.77.0.md` | John picked version A of all six concepts: "all a in the end". Then "Keep it on a branch": all six stay on `rune-machines`, **never merge or push them to main** until he has tried them and says so. Done: the Rune Lift (0.77.0), the Rune Drill (0.79.0), the Rune Forge (0.80.0), the Rune Roadster (0.81.0, John's "Grand Roadster", which replaced the Rune Rail Cart of 0.78.0), the Rune Ballista (0.82.0), the Call Bell (0.83.0). All six are built. Next: John tries them |
| **The class fixes** | Not started | He took taunt first, and it works on his PS5. He hasn't picked any of the other seven, so build none (`BACKLOG.md`, Next) |
| **Looks and animations of the rune machines** | Branch `claude/exciting-johnson-he9pln` = `rune-machines` up to 0.83.0 plus this | The dark carved look, his pick (0.80.1), the faster lift (0.79.1) the animations (0.83.1), the drill's stone rollers (0.83.2) and the controls and speed (0.84.0 to 0.84.2). He has to try them. Stays off main like the new machines. Whoever goes on with the machines: start from this branch, paint with `tools/ships/paint.py`, and read the rule about angles in `docs/notes/0.83.1.md`. |
| **The rest of RunePunk** | Not started | Settled with John, see `docs/plans/runepunk.md`: ten meal names, new looks for the Washi, Atlas and Castle armor (he sees pictures first), the 12 paper tools out. Ask him before you take one |

**Still open with John,** ask one at a time:

- Nobody has tried 0.73.0 to 0.76.0 in Minecraft, apart from the raft of 0.73.1. First: a dragon and an imp together, and a full bar of minions at level 50. Then: crouch and use the plane's crystal, close the screen, and see if his own bag still opens. Then a boss with the Necromancer, the dragon (can a script change its health at all?), the raft, the plane's speed.
- Which of the seven class fixes does he want? We suggested all but the two renames.
- After that we suggested the new looks for the Washi, Atlas and Castle armor, pictures first.
- His friend's first boss after level 50: John wants about 5 minutes for one player. With the damage of 0.73.0 that's about 12,000 health, plus 9,000 for each extra player. The friend builds it, not us. It has to be added to `isBoss` in `engine/config.js`, or hits on it give no souls.

Also good to know:

- **Seen on John's PS5 on December 31** (test pack 1.1.6): taunt works, and both ships fly smoothly. The plane is faster since. He couldn't get onto a tower with the Grapple, so 0.72.0 has a launch: that one still has to be tried, and so do the Rune Raft's changes (0.74.1; "the raft works", he said of 0.73.1), the Rune Sling's longer throw (0.72.3; in 0.72.2 it threw him about 20 blocks) and everything new on the ships (0.74.0).
- **Most things since 0.27.0 were never confirmed in Minecraft.** What John did see: `docs/ps5-test-dec30.md`. What he still has to try: "Built, to try in game" in `BACKLOG.md`.
- Other branches: `audit2-fixes`, `mine-and-log-fixes`, `smooth-wings` and `claude/brave-ritchie-xjceew` are fully in main. `ship-extras` and `claude/exciting-johnson-he9pln` (0.74.1) are fully in main too. So are `necro-bosses` and `tougher-bosses` (0.75.0), and `bars-by-level` (0.76.0). `flying-review` is an old draft, not to merge. Delete none without John's yes.

## John's rules

They come from what he said, and the quotes are his exact words. They stand until he changes them.

1. **He decides what gets built.** An idea or a question from him isn't an order: answer, offer, wait for his yes. The row in `BACKLOG.md` says what's decided.
2. **Pictures before a zip.** "dont rebuilt the whole addon until I approve": for anything you can see (models, icons, screens, animations), send renders or a GIF first. Shape first, then texture, then details. When he's lukewarm, show three or four clearly different versions, not small changes.
3. **Zips:** "just give me a zip with the bp and rp directly inside it". A `.zip` with `behavior_pack/` and `resource_pack/` at the top, never `.mcaddon`.
4. **His own art is never changed by a script.** Whatever he drew stays as it is unless he asks.
5. **PS5 on a TV and a phone with touch.** Every screen must work and be readable on both. Say "use", not "right-click", in texts for players.
6. **No error texts on screen.** "WE NEED TO REMOVE ALL OF THEM": use a sound, a puff or a glowing bar (`engine/refuse.js`).
7. **Don't limit the player.** Skills go off even with no mob there.
8. **Crafting screens look like vanilla**, with little text (Kitchen Counter, Scribing Desk). The Arcane Table keeps the Runebound book look.
9. **Every rune must do something you can see.** Trinkets are found, not crafted. New summons beat a normal zombie with about half their health left, then grow with the enemies.
10. **Held items** are real 3D models like the scythe and the wands, and not too big in the hand.
11. **Spells can hit players.** "Party: on/off" in the Grimoire decides it (`engine/party.js`). Real parties come later.
12. **Bosses after level 50 are his friend's.** Ours are mini bosses, on hold until he brings them up.
13. **Particles aren't always on:** only near a player and few at a time.
14. **Done is only a first draft:** "When you think you're done, treat that as your first draft. Have a fresh subagent critique it like a picky expert would, and then take another full pass. At the end, tell me what's still weak or what you couldn't check." (January 1). This is his standing yes to start that one subagent. Give it the files or pictures and what he asked for, not your own opinion of the work. No subagents in your tool? Do the picky look yourself and tell him so.

**The style is RunePunk:** a medieval world where a carved, glowing rune does what steam or electricity does elsewhere. Read `docs/plans/runepunk.md` before you draw or design anything new. The word stays out of the add-on's name.

**Talking to him:** short messages in plain words, the result first, one question at a time with your own pick. Never say something works in Minecraft when only the tests passed.

## Where things are

| Path | What |
| --- | --- |
| `BACKLOG.md` | The only backlog: what waits on John, what's next, what he still has to try |
| `behavior_pack/scripts/` | The code. `main.js` starts things, `events/` is what the game tells us, `engine/` is classes, casting, hits, screens and summons, `content/` has one file per scroll, rune and seal, then `food/`, `mobs/`, `skills/` (side skills) |
| `resource_pack/` | Models, textures, animations, particles, screens (`ui/`) |
| `docs/README.md` | **Which note to open for what you want to change.** Start there for any task |
| `docs/notes/` | One file per version: how it works and why. A "> Newer" line at the top says what changed later |
| `docs/plans/` | Design documents. In `scroll-rework.md`, [John] is decided and [idea] isn't |
| `tools/` | Tests, checks and build scripts |
| `test_pack/` | Source of the pack John plays to test one thing at a time, and how to read its results |
| `art_scripts/` | The scripts that drew the art. Many need files that aren't here |

Not in the repo: old zips, renders, John's original art, Minecraft's own files. Notes were written in a work folder: read `src/` as the root of the repo, and "HANDOFF.md, 0.45.0" or "README.md, 0.45.0" as `docs/notes/0.45.0.md`. "../HANDOFF.md" in a note is this page.

## How to work

1. **Pull first**, and look at the branches. More than one AI works here, and two builds once got the same number.
2. Take what John asked you for, or a row from `BACKLOG.md` that he said yes to. If there's none, ask him which comes next. Don't pick from "Waits on John", "On hold" or "Later", and don't take what "Right now" says somebody else has.
3. Open the notes that `docs/README.md` names for it, then only the code you need.
4. Make the change, with a test in `tools/t_*.mjs` when it changes how the game plays. A skill file's damage is what it does up to level 10; `engine/growth.js` does the rest (0.73.0).
5. **Test:** `sh tools/runall.sh` (one to two minutes; Node and Python 3, nothing to install). It prints only what failed, and must end without a FAILED line. One file: `sh tools/run_node.sh t_rb.mjs`. For a change that shouldn't alter play, compare with `tools/replay.sh` (`docs/notes/0.23.1.md`).
6. **Critique and second pass** (John's rule 14), then test again. Do this before you show him pictures, push to main or make a zip.
7. **In the same commit:** the work, its note in `docs/notes/<version>.md` (what changed, how it works, what wasn't tried in Minecraft, what to ask John), its line in `docs/README.md`, the row in `BACKLOG.md`, and this page.
8. Push small commits. Never force-push. While Runebound is still being tested, finished work goes straight to main (John, December 31: "we are still in the testing phase and no one will see the pack for now so everything can go on git"). Half-done work goes on a branch, and "Right now" says so. Can't push? Give John the changed files and the new text for this page.

**Zip, only after his OK:** set `old` in `tools/pack.py` to the version the manifests have now (it's `[0,84,2]`, right for the next one). Then `python3 tools/pack.py <version>` (needs Pillow). It runs every test, sets the version and writes `/tmp/w/Runebound-<version>.zip`. Then set `old` and this page to the new version. Don't commit zips.

The tests play a mock of Minecraft. They catch broken code, not how something looks, feels or loads. Only John can check that, so end each piece of work with the few things he should try.

## Never do this

**Never run these over the packs.** They're older than the files here and would undo later work or John's art. They stay because other scripts use parts of them. Need something from one? Run it into a copy and compare.

- In `tools/`: `make_content.py`, `make_recipes_js.py`, `make_items_phase5.py`, `make_minions.py`, `make_risen.py`, `make_hawk.py`, `make_beasts.py`, `risen_champion.py` (its numbers), `install_armor.py`, `install_origami.py`, `install_john_rp.py`, `john_art.py`, `scythe_attachable.py`, `bigger.py`, `nav015.py`, `new_runes.py`, `skills/install_desk.py`
- In `art_scripts/`: `strawjack/crow/build.py` (the crow's animations were changed by hand since)

**Never edit these by hand.** Change what makes them, then run it:

| File | Made by |
| --- | --- |
| `resource_pack/ui/spellbook_form.json` | `sh build_ui.sh`, from inside `tools/` |
| `resource_pack/ui/hud_screen.json` | `tools/hud/hud_card.py` |
| `resource_pack/ui/kitchen.json`, `scribing_desk.json`, `arcane_table.json` | Their own `*_ui.py` in `tools/food`, `tools/skills`, `tools/arcane` |
| `resource_pack/ui/data_driven_container_screen.json` | Shared by those three. Add lines only with `hook()` in `tools/food/kitchen_ui.py` |
| `behavior_pack/scripts/content/index.js` | `tools/make_index.py` |
| `behavior_pack/scripts/engine/hud_icons.js` | `tools/hud/row_art.py` |

**Never commit** passwords, keys, emails or anything private: this repo is public.

## Traps in Bedrock that already cost us time

- A text that our screens compare (form title, button, HUD title, slot name) must **never start with a digit**: on John's PS5 every screen then showed at once (`test_pack/form_fix/`).
- A crafting recipe without `unlock` is thrown away without a word (0.66.0).
- Some `ui` conditions load fine and still leave the screen empty in the game (0.67.0, `tools/check_conditions.py`). Also no variable inside a size or offset list (0.27.1).
- An entity file with a field its `format_version` doesn't know doesn't load, so the mob never spawns (0.48.1).
- Weapon swings are formulas, never keyframes: keyframed ones looked like 2 frames a second (0.58.0). Keyframes with the wrong shape make a model jump (0.66.0, `tools/check_smooth_keys.py`).
- An item that doesn't stack fills a whole bundle unless it has `minecraft:storage_weight_modifier` (0.69.0).
- Scripts can't read or set a mob's target without beta APIs. A hit from a script does turn it (0.72.0, taunt).
- A jump gets a player off anything that can't jump or fly itself, so it can't be a button there (John, the ballista, 0.84.0).
- `Block.isSolid` isn't in @minecraft/server 2.5.0: use a ray without passable blocks (0.84.0).
- Something a player rides through the air must never have gravity or change its speed when he gets on: then it didn't fly (rune-ships). Out of fuel its speed does go to 0 since 0.74.0, by two groups that take turns: John still has to try that.
- An entity with the horse's screen (`container_type: horse`) must have a slot in `minecraft:equippable`, or the player's own inventory won't open any more (MCPE-115861, 0.74.0).
- Health Boost stops at about 1,000 health in all. For more on a mob that isn't ours: `engine/tough.js` (0.73.0).
- Pushes to a player arrive a few ticks late. Test movement with a delay (`LAG` in `tools/t_hook.mjs`), or he drifts off where you put him (0.72.0).
- The Kitchen Counter, Scribing Desk and Arcane Table change `resource_pack/ui/data_driven_container_screen.json`, which Mojang asks creators not to do. Check all three after each Minecraft update.
