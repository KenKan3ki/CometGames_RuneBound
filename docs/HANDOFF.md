# Runebound: read this first
CometGames: Runebound, John's class RPG add-on for Minecraft Bedrock, namespace `mcrpg`. This page is the whole start: rules, state, how to build.
What to do next is in BACKLOG.md, at the root of the repo. Everything else is one small file per version in notes/ (`notes/0.45.0.md`). **Open only what the task needs**; the list by subject is README.md, beside this page.
"README.md, 0.45.0" or "HANDOFF.md, 0.45.0" in an older note means notes/0.45.0.md. All paths on this page start at the root of the repo, except notes/, plans/ and README.md, which are in docs/.
The notes come from a work folder where the packs were in src/: read `src` or `src/` as the root of the repo. dist/, renders/, art/, food/ and skills/ are not in this repo.

## Rules (John's words)
- "Send them as .zip" / "just give me a zip with the bp and rp directly inside it": behavior_pack/ and resource_pack/ at the top of the zip.
- "dont rebuilt the whole addon until I approve": while art is being tweaked, send renders only; zip after his OK.
- His art is never changed by a script. He plays on a phone with touch and on a PS5 on a TV: check every new screen on both.

## Where things stand (Dec 29, 2026)
- **behavior_pack/ and resource_pack/ are version 0.70.0**, the same files as in Runebound-0.70.0.zip: ten classes, 319 scrolls, 60 runes, 41 seals, 15 trinkets, and Old Strawjack, the first mini boss. John played 0.57.0 on Dec 30: what he saw is in 0.58.0.md, 0.59.0.md and BACKLOG.md. Most other things since 0.27.0 aren't confirmed in game.
- Needs @minecraft/server 2.5.0 (since 0.60.0); the Kitchen Counter, Scribing Desk and Arcane Table need Minecraft 26.70, and since 0.61.0 the manifests ask for it.
- **The scroll rework is in:** four kinds (0.53.0), main and sub scrolls for the Mage (0.54.0) and for every class (0.62.0), weapons with Hold and 19 new scrolls (0.55.0). Everything he decided and what's still open: plans/scroll-rework.md.
- The Rune Plane and the Rune Airship, on the branch claude/exciting-johnson-he9pln: John approved the look (Dec 31) and has a test zip of this branch, Runebound-0.71.3-ships-test4.zip (the ones before it didn't fly well), with main's 0.71.0 flyers in it. Not merged into main, not released (notes/rune-ships.md).
- New in 0.70.0: a page that explains each class, at the Class Table and in the Grimoire, Shadow Strike keeps your pitch, and the Sky Manta has no time limit (notes/0.70.0.md).
- New in 0.69.0: the Trinket Pouch, the Vine Hook as a rope swing, and sounds in place of error texts on trinkets (notes/0.69.0.md).
- New in 0.68.0: the Spindle Spider and the Frost Mammoth in the place of the toad and the treant (notes/0.68.0.md).
- What John saw on his PS5 on Dec 30, his words and results: ps5-test-dec30.md. 0.66.0 answers all of it but the Trinket Pouch, which is in since 0.69.0.
- In 0.66.0 the Arcane Table, Kitchen Counter and Scribing Desk came up empty: fixed in 0.67.0 (notes/0.67.0.md; he saw it work on his PS5), which also holds the fixes of the branch audit2-fixes.
- The test pack's source: test_pack/ (its README.md first).
- Tools and tests: tools/. Scripts that drew the pictures: art_scripts/.

## Changing, testing, zipping
1. More than one session works on Runebound: pull before you start, and again before you pick a version number. Two builds were both called 0.55.0 (notes/0.56.0.md).
2. Commit small, and never force-push. Move the row in BACKLOG.md in the same commit as the work.
3. Tests: `sh tools/runall.sh` (60 files, tools/mobs and the four check_ scripts in runall.sh, prints only what failed). One: `sh tools/run_node.sh t_rb.mjs`.
   A change that shouldn't alter play: tools/replay.sh on the old and new scripts, then compare (notes/0.23.1.md).
4. Zip: set `old` in tools/pack.py to the version src has now (it is [0,70,0], right for the next build), then `python3 tools/pack.py <version>`. It runs every test first and refuses to zip if one fails. The zip lands in /tmp/w. Don't commit zips.
5. Notes: write docs/notes/<version>.md (what changed, how it works, what isn't tried in game), add the version to its line in docs/README.md, and update the section above. **Don't add details to these two pages.**
   If a version changes something an older note says, put a "> Newer" line at the top of that older note.

## Never run over the packs
They predate John's own files or would undo later work: make_content.py, make_recipes_js.py, make_items_phase5.py, install_armor.py, scythe_attachable.py, bigger.py, nav015.py, new_runes.py, make_minions.py, make_hawk.py, make_risen.py, risen_champion.py (for numbers),
make_beasts.py, tools/skills/install_desk.py. Why: notes/0.19.1.md, 0.22.0, 0.41.0, 0.46.1, 0.47.0, 0.48.0. Run one only into a copy, compare, take what you need.
Never edit by hand: ui/spellbook_form.json (tools/build_ui.sh), ui/hud_screen.json (tools/hud/hud_card.py), ui/kitchen.json, ui/scribing_desk.json, ui/arcane_table.json (their *_ui.py).
