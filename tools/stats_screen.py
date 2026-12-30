"""Runebound 0.23.0: the stats screen (John: "Have a place/hud/book/smt cool where you can easily see your stats/skill
levels/class level"), and the "Your stats" buttons that open it from the Grimoire and the Class Table.

  stats_screen (title flag §s§p§s§c§r)   left page: the picked class, its level and XP bar, and its stats
                                          right page: tabs, then all ten classes (tile + XP bar) or a list of skills

Built with nav015.py's cell kit, on the base layout it left in ui_base/, so it's part of the same pipeline:
    python3 stats_screen.py ui_base/spellbook_form.json          (safe to run again)
    python3 scale_ui.py ui_base/spellbook_form.json ../resource_pack/ui/spellbook_form.json
    python3 fix_stacks.py ../resource_pack/ui/spellbook_form.json
Cell indices must match BOOK_UI.stats / .grim.yourStats / .cls.stats in scripts/engine/config.js (--print shows them).
"""
import copy, json, os, sys

ST = {"tabs2": [0, 1], "tabs3": [2, 3, 4], "tiles": list(range(5, 15)), "bars": list(range(15, 25)),
      "list": list(range(25, 31)), "listBars": list(range(31, 37)), "detail": 37, "xp": 38, "small": list(range(39, 45)),
      "wide": [45, 46, 47], "prev": 48, "pageNo": 49, "next": 50, "back": 51, "icon": 52, "count": 53}
GRIM_STATS, CLS_STATS = 44, 19      # the new last cell of each of those screens
if "--print" in sys.argv:
    print(json.dumps(ST))
    sys.exit()

# nav015.py is a script, not a module: run it only down to its first screen, for Screen, header() and the page measures
kit = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nav015.py"), encoding="utf-8").read()
exec(kit.split("# ------------------------------------------------------------------------------------------------ Class Table")[0])
# from here on: UI (the base layout), P (its path), NS, Screen, header, BUTTONS, L, R, PW


def texts(node):
    """Every label under a control."""
    if isinstance(node, dict):
        if node.get("type") == "label":
            yield node
        for v in node.values():
            yield from texts(v)
    elif isinstance(node, list):
        for v in node:
            yield from texts(v)


# A full-width list row (icon, two lines), a stat in half a page's width, and a tab that shows it's the open one
UI["wide_content"] = copy.deepcopy(UI["tile_content"])
for t in texts(UI["wide_content"]):
    t["size"], t["offset"] = [120, 8], [25, 4]
UI["wide_cell"] = json.loads(json.dumps(UI["tile_cell"]).replace(f"{NS}.tile_content", f"{NS}.wide_content"))
UI["half_row_cell"] = copy.deepcopy(UI["row_cell"])
for t in texts(UI["half_row_cell"]):
    t["size"] = [47, "default"]
UI["tab_btn_cell"] = copy.deepcopy(UI["plain_cell"])
UI["tab_btn_cell"]["controls"] += [copy.deepcopy(c) for c in UI["tile_cell"]["controls"] if "sel" in c]
BUTTONS |= {"wide_cell", "tab_btn_cell"}

s = Screen("stats_screen", ST["icon"])
header(s, ST["back"])
# left page: who you are
s.cell(ST["detail"], "detail_cell", L, 26, PW, 36)
s.cell(ST["xp"], "pic_cell", L + 2, 64, PW - 4, 4, layer=6)
for i, k in enumerate(ST["small"]):
    s.cell(k, "half_row_cell", L + (i % 2) * 75, 72 + (i // 2) * 23.5, 73, 22)
for i, k in enumerate(ST["wide"]):
    s.cell(k, "row_cell", L, 142.5 + i * 23.5, PW, 22)
# right page: tabs (two wide ones, or three once there are side skills)
for i, k in enumerate(ST["tabs2"]):
    s.cell(k, "tab_btn_cell", R + i * 75, 26, 73, 15)
for i, k in enumerate(ST["tabs3"]):
    s.cell(k, "tab_btn_cell", R + i * 50, 26, 48, 15)
for i, k in enumerate(ST["tiles"]):
    x, y = R + (i % 2) * 75, 45 + (i // 2) * 33
    s.cell(k, "tile_cell", x, y, 73, 31)
    s.cell(ST["bars"][i], "pic_cell", x + 5, y + 25, 63, 3, layer=16)
for i, k in enumerate(ST["list"]):
    s.cell(k, "wide_cell", R, 45 + i * 25, PW, 23.5)
    s.cell(ST["listBars"][i], "pic_cell", R + 94, 45 + i * 25 + 15, 48, 3, layer=16)
s.cell(ST["prev"], "plain_cell", R, 197, 36, 14)
s.cell(ST["pageNo"], "text_cell", R + 50, 200, 60, 8)
s.cell(ST["next"], "plain_cell", R + PW - 36, 197, 36, 14)
UI["stats_screen"] = s.build()


def add_button(screen, idx, x):
    """A "Your stats" button in the header of a screen that's already in the layout."""
    b = Screen(screen, 0)
    b.cell(idx, "plain_cell", x, 3, 56, 14, layer=4)
    root = UI[screen]
    page = next(c["cells"] for c in root["controls"] if "cells" in c)["controls"][0]["all"]
    page["controls"] = [c for c in page["controls"] if not next(iter(c)).startswith("stats_")]
    for c in b.cells:
        (name, body), = c.items()
        page["controls"].append({f"stats_{name}": body})


add_button("grimoire_screen", GRIM_STATS, 340 - 3 - 20 - 2 - 20 - 4 - 56)
add_button("class_screen", CLS_STATS, 340 - 3 - 20 - 4 - 56)
json.dump(UI, open(P, "w"), indent=1, ensure_ascii=False)
print("added stats_screen, and its button on grimoire_screen and class_screen")
