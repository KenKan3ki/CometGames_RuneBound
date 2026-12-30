# CometGames: Runebound

A class RPG add-on for Minecraft Bedrock. Current version: **0.68.0** (December 30, 2026).

- `behavior_pack/` and `resource_pack/`: the full add-on, the same files as in Runebound-0.68.0.zip
- `docs/HANDOFF.md`: **read this first.** The rules, where things stand, and how to test and zip
- `BACKLOG.md`: what is next, what waits on John, and what still needs a try in game
- `docs/README.md`: which note to open for what you want to change
- `docs/notes/`: one small file per version: how it works and what changed
- `docs/plans/`: the design documents, as they were on December 30, 2026
- `docs/scroll_lists/`: the lists the scroll batches were built from
- `tools/`: build scripts and tests
- `test_pack/`: the source of the pack John plays to test things in the game, and how to read its results
- `art_scripts/`: the scripts that drew the scroll pictures, trinkets, seals, food, side skill items and held weapons

Most of what was added after 0.19.1 passes the tests in `tools/` but hasn't been tried in Minecraft yet.
The Kitchen Counter, Scribing Desk and Arcane Table need Minecraft 26.70 or newer.

## Test and zip

From the root of the repo, with Node and Python 3 (Pillow for the zip):

    sh tools/runall.sh             # all tests; prints only what failed
    python3 tools/pack.py 0.68.0   # sets the version, checks, writes /tmp/w/Runebound-0.68.0.zip

`pack.py` changes the version from the one in its `old` value. Set `old` to the current version first.

## Before you run anything else in tools/

- **Don't run the old generators over the packs.** They are older than the art and files in there now and would put old
  files back: `make_content.py`, `make_items_phase5.py`, `make_recipes_js.py`, `make_minions.py`, `make_risen.py`,
  `make_hawk.py`, `make_beasts.py`, `risen_champion.py` (for numbers), `skills/install_desk.py`, `install_armor.py`, `install_origami.py`, `install_john_rp.py`, `john_art.py`,
  `scythe_attachable.py`, `bigger.py`, `nav015.py`, `new_runes.py`. They stay here because other scripts use parts of them.
- `sh tools/build_ui.sh` (run it from `tools/`) is safe. It rebuilds `resource_pack/ui/spellbook_form.json`.
- The notes were written when the packs were in a `src/` folder. Here, read `src` as the root of the repo.
- Some preview scripts and most of `art_scripts/` have fixed paths and need pictures or Minecraft's own files that are
  not in this repo. They show how things were drawn; they don't run as they are.

## Not in this repo

Older versions and zips, preview renders, the original art files (what the add-on uses is in `resource_pack/`),
Minecraft's own files, and private notes. The notes sometimes mention folders like `dist/`, `renders/` and `art/`.
