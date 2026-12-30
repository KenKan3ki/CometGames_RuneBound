"""Runebound 0.15.0: fixes three in-game screen problems John found on 0.14.0, on the shipped spellbook_form.json.

1. Stacked slots. scale_ui.py (0.3.1) made each slot of a stack panel 100% tall and pulled slot k back up with an offset
   of -k*100%. The game ignores a stack panel child's offset, so every slot after the first fell below the page: the
   gear page's right side, the whole spell editor and the Grimoire's left page came up empty. Each such stack panel
   becomes a plain panel, and each slot gets its own one-child stack panel (the pattern the Class Table's cards use,
   which works in game), at offset 0.
2. Screen size: the book box is 80% of the screen's height (was the full height less 4 px), so there's room above
   and below. The width still follows the book's shape.
3. Class Table / Arcane Table cards: the second row overlapped the "How classes work" line, so the cards are 2 units
   shorter and the second row starts 4 units higher.

    python3 fix_stacks.py UI_JSON          (rewrites it; running it twice changes nothing more)
"""
import json, re, sys

P = sys.argv[1]
d = json.load(open(P))
STACKED = re.compile(r"^-\d+(\.\d+)?%$")
n_fixed = []


def fix(node, path):
    if not isinstance(node, dict):
        return
    kids = [(k, v) for c in node.get("controls", []) or [] for k, v in c.items()]
    if node.get("type") == "stack_panel" and len(kids) > 1 and any(
            isinstance(v.get("offset"), list) and isinstance(v["offset"][1], str) and STACKED.match(v["offset"][1]) for k, v in kids):
        coll = node.get("collection_name", "form_buttons")
        node["type"] = "panel"
        node.pop("orientation", None)
        node.pop("collection_name", None)
        new = []
        for i, (k, v) in enumerate(kids):
            v["offset"] = [0, 0]
            new.append({f"sw{i}_{k.split('@')[0]}": {"type": "stack_panel", "size": ["100%", "100%"], "anchor_from": "top_left",
                        "anchor_to": "top_left", "offset": [0, 0], "collection_name": coll, "controls": [{k: v}]}})
        node["controls"] = new
        n_fixed.append((path, len(kids)))
    for c in node.get("controls", []) or []:
        for k, v in c.items():
            fix(v, f"{path}/{k}")


for name, v in d.items():
    fix(v, name)

for s in ("book_screen", "editor_screen", "grimoire_screen", "stand_screen", "class_screen", "weapon_screen", "stats_screen"):
    if s in d:
        d[s]["size"] = ["91%", "80%"]


def cards(node, ci=None):
    if isinstance(node, dict):
        ci = node.get("collection_index", ci)
        for c in node.get("controls", []) or []:
            for k, v in c.items():
                cj = v.get("collection_index", ci)
                if k.startswith(f"c{cj}@spellbook_form.card_cell") and cj in range(5):
                    v["size"] = [v["size"][0], f"{50 / 186 * 100:.4f}%"]
                    v["offset"] = [v["offset"][0], f"{(12 if cj < 3 else 64) / 186 * 100:.4f}%"]
                    n_fixed.append(("card", cj))
                cards(v, cj)


cards(d["stand_screen"])
json.dump(d, open(P, "w"), indent=1, ensure_ascii=False)
for f in n_fixed:
    print("fixed", *f)
