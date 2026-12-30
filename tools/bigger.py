"""Runebound 0.3.1: bigger buttons. Takes the 0.3.0 screen layout (base units, 340 x 222 book) and makes the small
buttons bigger: close/back clasps, text buttons, casting-circle slots, item grids, filter chips and tool tabs.
Then scale_ui.py makes the whole book fill the screen.

    python3 bigger.py IN_JSON OUT_JSON
"""
import copy, json, sys

d = json.load(open(sys.argv[1]))
done = []


def insts(node, ci=None):
    """(instance key, body, collection index) for every cell instance under node."""
    if isinstance(node, dict):
        ci = node.get("collection_index", ci)
        for c in node.get("controls", []) or []:
            for k, v in c.items():
                cj = v.get("collection_index", ci)
                if "@spellbook_form." in k:
                    yield k, v, cj
                yield from insts(v, cj)


def find(node, name):
    if isinstance(node, dict):
        for c in node.get("controls", []) or []:
            for k, v in c.items():
                if k == name:
                    return v
                r = find(v, name)
                if r is not None:
                    return r
    return None


def cell(screen, kind, idx=None, size=None, offset=None, grow=None):
    """Change one kind of cell (all of them, or the one with collection index idx).
    grow=(w, h): new size keeping the centre (cells placed top_left by offset)."""
    n = 0
    for k, v, ci in insts(d[screen]):
        if not k.endswith("." + kind) or (idx is not None and ci != idx):
            continue
        if grow:
            ow, oh = v["size"]
            ox, oy = v.get("offset") or [0, 0]
            v["size"] = list(grow)
            v["offset"] = [round(ox - (grow[0] - ow) / 2, 3), round(oy - (grow[1] - oh) / 2, 3)]
        if size:
            v["size"] = list(size)
        if offset:
            v["offset"] = list(offset)
        n += 1
    if not n:
        raise SystemExit(f"no {kind} {idx} on {screen}")
    done.append((screen, kind, idx, n))


def grid(screen, name, cellsz, gap, offset):
    g = find(d[screen], name)
    rows = [v for c in g["controls"] for k, v in c.items() if k.startswith("row")]
    cols = sum(1 for c in rows[0]["controls"] for k in c if "@" in k)
    w = cols * cellsz + (cols - 1) * gap
    g["size"] = [w, len(rows) * cellsz + (len(rows) - 1) * gap]
    g["offset"] = list(offset)
    for c in g["controls"]:
        for k, v in c.items():
            if k.startswith("row"):
                v["size"] = [w, cellsz]
                for cc in v["controls"]:
                    for kk, vv in cc.items():
                        vv["size"] = [cellsz, cellsz] if "@" in kk else [gap, cellsz]
            else:
                v["size"] = [w, gap]
    done.append((screen, name, cellsz, gap))
    return g["size"]


def pc(px, parent):
    return f"{round(px / parent * 100, 4)}%"


def relative(node, pw, ph):
    """Numbers inside a square cell -> percentages, so its icon and frame grow with it."""
    for c in node.get("controls", []) or []:
        for k, v in c.items():
            if v.get("clips_children"):
                continue   # a window onto text: text doesn't grow
            size = v.get("size")
            w, h = pw, ph
            if size:
                ns = list(size)
                for i, p in ((0, pw), (1, ph)):
                    if isinstance(size[i], (int, float)):
                        ns[i] = pc(size[i], p)
                        if i == 0: w = size[0]
                        else: h = size[1]
                    elif size[i] == "100%":
                        pass
                    elif isinstance(size[i], str) and "%" in size[i] and "px" not in size[i] and "c" not in size[i]:
                        val = float(size[i].rstrip("%")) / 100 * p
                        if i == 0: w = val
                        else: h = val
                v["size"] = ns
            off = v.get("offset")
            if off:
                v["offset"] = [pc(o, p) if isinstance(o, (int, float)) and o else o for o, p in zip(off, (pw, ph))]
            relative(v, w, h)


for kind, (w, h) in {"item_cell": (18, 18), "slot_cell": (16, 16), "seal_slot_cell": (16, 16),
                     "close_clasp": (16, 16), "back_cell": (16, 16), "clasp_close_icon": (16, 16)}.items():
    relative(d[kind], w, h)

for s in ("book_screen", "editor_screen", "grimoire_screen", "stand_screen"):
    cell(s, "close_clasp", size=[20, 20], offset=[-3, 1])
for s in ("editor_screen", "grimoire_screen"):
    cell(s, "back_cell", size=[20, 20], offset=[3, 1])

# Arcane Table (and the Class Table, same layout): bigger bottom buttons
cell("stand_screen", "plain_cell", 22, size=[84, 19], offset=[0, 158])
cell("stand_screen", "gilt_cell", 21, size=[60, 19], offset=[90, 158])
cell("stand_screen", "text_cell", 20, offset=[0, 148])

# a gear's pages: bigger bottom buttons
for i in (67, 75):
    cell("book_screen", "plain_cell", i, size=[72, 19], offset=[78 if i == 67 else 0, 158])
cell("book_screen", "gilt_cell", 68, size=[48, 19], offset=[102, 158])

# Editor, left page: bigger casting-circle slots and item tiles, everything below moved up a little
cell("editor_screen", "slot_cell", grow=(21, 21))
cell("editor_screen", "seal_slot_cell", grow=(21, 21))
cell("editor_screen", "total_cell", 37, offset=[0, 96])
cell("editor_screen", "total_b_cell", 38, offset=[61, 96])
cell("editor_screen", "text_cell", 39, offset=[0, 107])
cell("editor_screen", "plain_cell", 59, size=[50, 16], offset=[100, 104])
for i in range(61, 66):
    cell("editor_screen", "chip_cell", i, size=[28, 16], offset=[[0.0, 30.5, 61.0, 91.5, 122.0][i - 61], 104])
gw, gh = grid("editor_screen", "items", 20, 2, [9, 121])
cell("editor_screen", "empty_cell", 57, size=[gw, gh], offset=[9, 121])
# Editor, right page: bigger tool tabs and bottom buttons
for k, i in enumerate(range(66, 71)):
    cell("editor_screen", "tool_cell", i, size=[28, 24], offset=[[0.0, 30.5, 61.0, 91.5, 122.0][k], 40])
bt = find(d["editor_screen"], "buttons")
bt["size"] = [150, 19]
bt["offset"] = [0, 158]
for k, v, ci in insts(bt):
    v["size"] = [v["size"][0], 19]

# Grimoire: bigger item tiles, filter ribbons and tool tabs
gw, gh = grid("grimoire_screen", "grid", 23, 2, [2, 32])
cell("grimoire_screen", "tap_text_cell", 32, size=[146, 22], offset=[2, 32 + gh + 6])
cell("grimoire_screen", "ribbon_cell", size=[36, 18])
for k, i in enumerate(range(33, 38)):
    cell("grimoire_screen", "tool_cell", i, size=[28, 24], offset=[[0.0, 30.5, 61.0, 91.5, 122.0][k], 40])

# A cell with nothing to do (no action in the script) gets the flag §w and is drawn without its button, so it can't
# be pressed and doesn't light up: the Arcane Table's item card, the Grimoire's card and hint, empty item tiles.
STILL = "\u00a7w"
coll = {"binding_type": "collection", "binding_collection_name": "form_buttons", "binding_name": "#form_button_text"}
has = f"(not ((#form_button_text - '{STILL}') = #form_button_text))"
hasnt = f"((#form_button_text - '{STILL}') = #form_button_text)"
wrapped = []
for name, v in list(d.items()):
    if not isinstance(v, dict) or not v.get("controls"):
        continue
    for i, c in enumerate(v["controls"]):
        (k, b), = c.items()
        if not k.endswith("@common.button"):
            continue
        dflt = next((cc["default"] for cc in b.get("controls", []) if "default" in cc), None)
        still = [] if name == "tap_text_cell" else (copy.deepcopy(dflt.get("controls", [])) if dflt else [])
        v["controls"][i] = {"live": {"type": "panel", "size": ["100%", "100%"],
                                     "bindings": [dict(coll), {"binding_type": "view", "source_property_name": hasnt, "target_property_name": "#visible"}],
                                     "controls": [{k: b}]}}
        v["controls"].insert(i + 1, {"still": {"type": "panel", "size": ["100%", "100%"], "layer": b.get("layer", 0),
                                               "bindings": [dict(coll), {"binding_type": "view", "source_property_name": has, "target_property_name": "#visible"}],
                                               "controls": still}})
        wrapped.append(name)
        break
print("still versions:", len(wrapped))

json.dump(d, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
print("bigger:", len(done), "changes")
