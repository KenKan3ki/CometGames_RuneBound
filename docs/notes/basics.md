# Runebound notes: basics

> Newer, and right where they differ: 0.15.0 shows all ten classes at once. 0.19.1 and 0.22.0: don't run the old generators over src (also the 0.3.1 screen commands here); 0.23.0: screens are built with tools/build_ui.sh. 0.23.1: event code moved from main.js to scripts/events/. 0.26.0: icons are 20x20.

<!-- how it works -->
# CometGames: Runebound source (working name)
The class RPG remake of SpellBook, forked from SpellBook 0.22.0 on Dec 23, 2026. Namespace `mcrpg`.
Plan and build task list: the "Magic and classes" doc (Part 1).
- behavior_pack/ (scripts in behavior_pack/scripts, @minecraft/server 2.4.0) and resource_pack/.
- Classes and resources: scripts/engine/classes.js. Class screen (first start and Class Table): engine/class_screen.js.
- Where things are since 0.23.1: "Where the code lives" in the 0.23.1 section at the end. Older sections that say main.js mean scripts/events/ now.
- Skills, runes and seals: scripts/content/ (one file each). After adding one, from tools/: python3 make_index.py ../behavior_pack/scripts/content;
  sh run_node.sh dump.mjs /tmp/defs.json; then python3 -I add_runes.py .. /tmp/defs.json (runes) or add_seals.py (seals).
  New scrolls (0.26.0): draw 20x20 icons first, then add_spells.py .. /tmp/defs.json ICONS and hud/row_art.py. All tests at once: sh runall.sh.
  Never make_content.py, make_recipes_js.py or the other old generators: they put old files over John's (../HANDOFF.md).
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
