#!/usr/bin/env python3
"""Makes the Scribing Desk a block with slots and a book, like the Kitchen Counter (0.32.0).   python3 -I install_desk.py ROOT TOOLS
ROOT = folder with behavior_pack/ and resource_pack/ (a local copy), TOOLS = its tools/ folder. The kitchen (0.31.0) must be in. Safe to run again.
Takes the desk's old form screen out. Then run tools/build_ui.sh. Files it deletes are listed at the end: archive them in the shared folder."""
import json, re, shutil, subprocess, sys; from pathlib import Path
ROOT, TOOLS = map(Path, sys.argv[1:3]); HERE = Path(__file__).resolve().parent
BP, RP, JS = ROOT / "behavior_pack", ROOT / "resource_pack", ROOT / "behavior_pack/scripts"; gone = []
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
def J(p, o, ind=2): p.write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n", encoding="utf-8")
def edit(p, *pairs):
    """Each pair: (old, new). Already new: left alone."""
    s = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if (old in new and new in s) or (old not in s and new in s): continue
        assert s.count(old) == 1, (p.name, s.count(old), old[:90]); s = s.replace(old, new)
    p.write_text(s, encoding="utf-8")
def cut(p, start, end):
    """Take out everything from start up to end."""
    s = p.read_text(encoding="utf-8")
    if start in s: a = s.index(start); p.write_text(s[:a] + s[s.index(end, a):], encoding="utf-8")
def drop(p):
    if p.exists(): p.unlink(); gone.append(str(p.relative_to(ROOT.parent)))

# ---- scripts
assert (JS / "food/counter.js").exists(), "the kitchen comes first"
if (HERE.parent / "scripts/skills").exists(): shutil.copytree(HERE.parent / "scripts/skills", JS / "skills", dirs_exist_ok=True)
drop(JS / "skills/desk_screen.js")
desk = JS / "skills/desk.js"
cut(desk, "/** The game's pictures whose names aren't the item's id. */", "/** Only plain items are used up")
s = desk.read_text(encoding="utf-8")
if "export function write(" in s: s = s[:s.index("/** What is missing for a cost")] + "export { GLOW, INK, PARCHMENT };\n"; desk.write_text(s, encoding="utf-8")
edit(desk, ("// The Scribing Desk: what a copy costs, and what each press does. desk_screen.js draws it.", "// The Scribing Desk: what a copy costs, the names of the items, and what a player carries of them. desk_recipes.js finds the recipe, scribing_desk.js is the block."),
     ("function plain(stack)", "export function plain(stack)"), ('import { giveItem, inventoryOf, takeItem } from "../engine/book.js";\nimport { newItem } from "../engine/lore.js";\nimport { get, itemName, typeIdOf } from "../engine/registry.js";\nimport { creative, gain, lucky } from "./side.js";\n', 'import { inventoryOf } from "../engine/book.js";\n'),
     ("Short enough for a cost card.", "Short, so a few of them fit on a line."))
edit(JS / "skills/index.js", ('import "./desk_screen.js";', 'import "./scribing_desk.js";'), ("desk.js, desk_screen.js the Scribing Desk", "desk.js, desk_recipes.js, scribing_desk.js the Scribing Desk"))
edit(JS / "events/interact.js", ('import { SCRIBING_DESK, openDesk } from "../skills/desk_screen.js";\n', ""), (", [SCRIBING_DESK]: openDesk };", " };"), ("trial_spawner|kitchen_counter/;", "trial_spawner|kitchen_counter|scribing_desk/;"))
edit(JS / "engine/config.js", (', desk: "§s§p§d§k§r"', "")); cut(JS / "engine/config.js", "  // 0.30.0: the Scribing Desk. Indices come from", "  stand: {")
# a picture is only taken out of the bag while it's still there: another block's press may have put something real in that slot
edit(JS / "food/counter.js", ('attempt("kitchen pictures", () => player.getComponent("minecraft:inventory").container.setItem(slot, undefined));', 'attempt("kitchen pictures", () => { const bag = player.getComponent("minecraft:inventory").container; if (isGhost(bag.getItem(slot))) bag.setItem(slot, undefined); });'))

# ---- the block: its own 54 slots, looked at every 4 ticks (needs Minecraft 26.70, like the counter)
p = BP / "blocks/scribing_desk.json"; b = load(p); b["format_version"] = "1.26.20"; c = b["minecraft:block"]["components"]; c.pop("minecraft:custom_components", None)
c["mcrpg:scribing_desk"] = {}; c["minecraft:tick"] = {"interval_range": [4, 4], "looping": True}; c["minecraft:block_entity"] = {"container": {"slot_count": 54, "title": "Scribing Desk"}}; c["minecraft:movable"] = {"movement_type": "immovable"}; J(p, b)

# ---- the screen: ui/scribing_desk.json in, desk_screen out
(TOOLS / "skills").mkdir(exist_ok=True)
for f in ("desk_ui.py", "desk_show.py", "install_desk.py"):
    if (HERE / f).exists() and (HERE / f) != (TOOLS / "skills" / f): shutil.copy(HERE / f, TOOLS / "skills" / f)
# a missing block (obsidian, a pumpkin) fills its slot and hid the red behind it: the red lies thinly over the picture too, on the counter as well
edit(TOOLS / "food/kitchen_ui.py", ('return panel((s, s), {"lack": fill("textures/spell_ui/kitchen/lack", 2, bindings=lit(LACK))}, {"item_renderer', 'return panel((s, s), {"lack": fill("textures/spell_ui/kitchen/lack", 2, bindings=lit(LACK))}, {"lack_over": fill("textures/spell_ui/kitchen/lack", 8, alpha=0.55, bindings=lit(LACK))}, {"item_renderer'))
subprocess.run([sys.executable, str(TOOLS / "food/kitchen_ui.py"), str(RP)], check=True)
subprocess.run([sys.executable, str(TOOLS / "skills/desk_ui.py"), str(RP)], check=True)
FLAG = "§s§p§d§k§r"; p = RP / "ui/server_form.json"; s = p.read_text(encoding="utf-8")
s = re.sub(r'   \{\n    "desk@spellbook_form\.desk_screen": \{.*?\n   \},\n', "", s, flags=re.S).replace(f" and ((#title_text - '{FLAG}') = #title_text)", ""); assert FLAG not in s; json.loads(re.sub(r"^\s*//.*$", "", s, flags=re.M)); p.write_text(s, encoding="utf-8")
p = TOOLS / "ui_base/spellbook_form.json"; d = load(p)
if d.pop("desk_screen", None): p.write_text(json.dumps(d, indent=1, ensure_ascii=False), encoding="utf-8")
edit(TOOLS / "build_ui.sh", ("python3 skills/desk_layout.py ui_base/spellbook_form.json\n", "")); edit(TOOLS / "fix_stacks.py", (', "desk_screen"', ""))
for f in ("render_jsonui.py", "audit_buttons.py"): edit(TOOLS / f, (f', "{FLAG}": "desk_screen"', ""))
edit(TOOLS / "t_kitchen.mjs", ("ok(hook.modifications[0].value.length === 2 && hook.modifications[0].value.every((v) => v.requires.includes(", "ok(hook.modifications[0].value.length === 4 && 2 === hook.modifications[0].value.filter((v) => v.requires.includes("), ("container.title}'`)) && ui.tv && ui.phone", "container.title}'`)).length && ui.tv && ui.phone"))   # two screens share the file now
for f in ("skills/desk_layout.py", "rec_desk.mjs"): drop(TOOLS / f)
if gone: print("deleted:", *gone)
