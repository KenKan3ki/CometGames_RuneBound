"""Runebound 0.15.0: the easy-to-navigate screens (John: "Do the easier UI ... Everything should be easy to go to").
CubeCraft-style layouts in the book look, approved from the mock-ups (tools/navmock.py, renders/0.15.0):

  class_screen   (title flag §s§p§c§l§r) all 10 classes in a 2 x 5 grid on the left, the picked class on the right,
                 a big Become button under it
  weapon_screen  (§s§p§w§p§r) the gear page and the slot editor in one: triggers in a column on the left; on the right
                 the casting circle (4, 6 or 8 slots, or 1-4 seal sockets) and the bag of scrolls under it
  grimoire_screen (§s§p§g§m§r, replaces the old one) categories in a column on the left (or the picked entry's page),
                 a 5 x 4 grid of pages on the right with big < > buttons

Every screen keeps Back and Close at the top right. Controller help:
  - focus memory: a button whose text carries §z (BOOK_UI.focus) is drawn by a twin with default_focus_precedence 100,
    so the screen reopens with the cursor on it (each press closes and reopens the form);
  - the circle's slots get focus ids and D-pad overrides to their neighbour in that direction.

Reads the 0.3.1 base layout (bigger.py output) and writes it back with the three screens added; then scale_ui.py and
fix_stacks.py as before:
    python3 bigger.py ui_base/original_0.3.0.json ui_base/spellbook_form.json
    python3 nav015.py ui_base/spellbook_form.json
    python3 scale_ui.py ui_base/spellbook_form.json ../resource_pack/ui/spellbook_form.json
    python3 fix_stacks.py ../resource_pack/ui/spellbook_form.json
Cell indices must match BOOK_UI.cls / BOOK_UI.wp / BOOK_UI.grim in scripts/engine/config.js (NAV below is the source;
it's printed as JSON so the two can be checked against each other: python3 nav015.py --print).
"""
import json, math, sys

BUTTONS = {"tile_cell", "trig_cell", "item_cell", "slot_cell", "seal_slot_cell", "plain_cell", "gilt_cell", "back_cell", "detail_cell",
           "tool_cell", "card_cell", "tap_text_cell"}
L, R, PW = 14, 178, 148          # left / right page content x, page content width (book units, 340 x 222)
FOCUS = "§z"

# ------------------------------------------------------------------------------------------------ cell maps
RING = {4: list(range(15, 19)), 6: list(range(19, 25)), 8: list(range(25, 33))}
SEALS = {1: [33], 2: [34, 35], 3: [36, 37, 38], 4: [39, 40, 41, 42]}
NAV = {
    "cls": {"tiles": list(range(10)), "head": 10, "detail": 11, "rows": [12, 13, 14, 15], "desc": 16, "open": 17,
            "icon": 18, "count": 19},
    "wp": {"triggers": [0, 1, 2, 3, 4], "badges": [5, 6, 7, 8, 9], "head": 10, "rhead": 11, "rmana": 12, "medal": 13,
           "medalBadge": 14, "ring4": RING[4], "ring6": RING[6], "ring8": RING[8],
           "seal1": SEALS[1], "seal2": SEALS[2], "seal3": SEALS[3], "seal4": SEALS[4],
           "barA": 43, "barB": 44, "bagHead": 45, "takeAll": 46, "undo": 47, "bag": list(range(48, 58)), "empty": 58,
           "msg": 59, "back": 60, "grimoire": 61, "icon": 62,
           # 0.15.1: each trigger row shows its slots as small beads, 8 per row (John: "I dont see the scrolls and slots")
           "beads": [list(range(63 + r * 8, 71 + r * 8)) for r in range(5)], "count": 103},
    "grim": {"cats": [0, 1, 2, 3, 4], "head": 5, "detail": 6, "tools": [7, 8, 9, 10, 11], "stats": [12, 13, 14],
             "toList": 15, "info": 16, "bar": 17, "tiles": list(range(18, 38)), "prev": 38, "pageNo": 39, "next": 40,
             "hint": 41, "back": 42, "icon": 43, "count": 44},
}
if "--print" in sys.argv:
    print(json.dumps(NAV))
    sys.exit()

P = sys.argv[1]
UI = json.load(open(P))
NS = "spellbook_form"
# The picked trigger / class / category gets a gold frame (the card cell's), so it shows even when the cursor is elsewhere.
if not any("sel" in c for c in UI["tile_cell"]["controls"]):
    UI["tile_cell"]["controls"].append({"sel": {"type": "image", "size": ["100%", "100%"], "texture": "textures/spellbook/book/sel_frame",
        "layer": 12, "bindings": [{"binding_type": "collection", "binding_collection_name": "form_buttons", "binding_name": "#form_button_text"},
                                  {"binding_type": "view", "source_property_name": "(not ((#form_button_text - '§p') = #form_button_text))",
                                   "target_property_name": "#visible"}]}})


# 0.15.1: trigger rows get their own cell: the name on one line, and a row of beads (separate cells) under it.
if "trig_cell" not in UI:
    import copy
    tc = copy.deepcopy(UI["tile_content"])
    for c in tc["controls"]:
        if "text" in c:
            c["text"]["size"] = [118, 8]
            c["text"]["offset"] = [28, 4]
    UI["trig_content"] = tc
    UI["trig_cell"] = json.loads(json.dumps(UI["tile_cell"]).replace("spellbook_form.tile_content", "spellbook_form.trig_content"))
if "bead_cell" not in UI:
    UI["bead_cell"] = {"type": "panel", "bindings": [{"binding_type": "collection", "binding_collection_name": "form_buttons", "binding_name": "#form_button_text"},
        {"binding_type": "view", "source_property_name": "((#form_button_text - '§q') = #form_button_text)", "target_property_name": "#visible"}],
        "controls": [{"frame": {"type": "image", "texture": "textures/spellbook/book/bead", "size": ["100%", "100%"], "layer": 4}},
                     {"icon": {"type": "image", "size": ["82%", "82%"], "layer": 5, "bindings": [
                         {"binding_type": "collection", "binding_collection_name": "form_buttons", "binding_name": "#form_button_texture", "binding_name_override": "#texture"},
                         {"binding_type": "collection", "binding_collection_name": "form_buttons", "binding_name": "#form_button_texture_file_system", "binding_name_override": "#texture_file_system"}]}}]}


def vis_text(has, mark):
    expr = f"((#form_button_text - '{mark}') = #form_button_text)"
    return [{"binding_type": "collection", "binding_collection_name": "form_buttons", "binding_name": "#form_button_text"},
            {"binding_type": "view", "source_property_name": f"(not {expr})" if has else expr, "target_property_name": "#visible"}]


class Screen:
    def __init__(self, name, title_icon):
        self.name, self.cells, self.deco, self.n = name, [], [], 0
        self.icon = title_icon

    def cell(self, idx, tpl, x, y, w, h, layer=None, **var):
        """One form button drawn with a cell template, at (x, y) in book units."""
        def inst(extra):
            body = {"size": [w, h], "offset": [round(x, 3), round(y, 3)], "anchor_from": "top_left", "anchor_to": "top_left"}
            if layer is not None:
                body["layer"] = layer
            body.update(var)
            body.update(extra)
            return {f"c{idx}@{NS}.{tpl}": body}

        def slot(key, ctrl, binds=None):
            s = {"type": "panel", "size": ["100%", 0], "collection_index": idx, "anchor_from": "top_left", "anchor_to": "top_left",
                 "controls": [ctrl]}
            if binds:
                s["bindings"] = binds
            self.n += 1
            self.cells.append({f"ciw{idx}{key}_{self.n}": {"type": "stack_panel", "size": ["100%", 0], "anchor_from": "top_left",
                                                          "anchor_to": "top_left", "collection_name": "form_buttons",
                                                          "controls": [{f"slot{idx}{key}": s}]}})
        if tpl in BUTTONS:
            slot("", inst({}), vis_text(False, FOCUS))
            slot("f", inst({"$fp": 100}), vis_text(True, FOCUS))
        else:
            slot("", inst({}))

    def image(self, name, tex, x, y, w, h, layer=3):
        self.deco.append({name: {"type": "image", "texture": tex, "size": [w, h], "layer": layer, "anchor_from": "top_left",
                                 "anchor_to": "top_left", "offset": [x, y]}})

    def build(self, back=None, extra_header=()):
        ctrls = [
            {"cover": {"type": "image", "texture": "textures/spellbook/book/cover_full", "size": ["100%", "100%"], "layer": 1}},
            {"stack": {"type": "image", "texture": "textures/spellbook/book/page_stack", "size": [326, 196], "layer": 2,
                       "anchor_from": "top_left", "anchor_to": "top_left", "offset": [7, 22]}},
            {"page_l": {"type": "image", "texture": "textures/spellbook/book/page_left", "size": [164, 194], "layer": 2,
                        "anchor_from": "top_left", "anchor_to": "top_left", "offset": [7, 21]}},
            {"page_r": {"type": "image", "texture": "textures/spellbook/book/page_right", "size": [164, 194], "layer": 2,
                        "anchor_from": "top_left", "anchor_to": "top_left", "offset": [169, 21]}},
            # title on the left, like CubeCraft's headers
            {"band": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%c", 16], "collection_name": "form_buttons",
                      "anchor_from": "top_left", "anchor_to": "top_left", "offset": [10, 2], "layer": 3, "controls": [
                          {f"c{self.icon}@{NS}.image_cell": {"collection_index": self.icon, "size": [14, 14], "anchor_from": "top_left",
                                                             "anchor_to": "top_left", "offset": [0, 1]}},
                          {"title": {"type": "label", "text": "#title_text", "color": [0.95, 0.81, 0.42], "font_scale_factor": 1,
                                     "shadow": True, "font_type": "MinecraftTen", "size": ["default", 10], "offset": [4, 4],
                                     "bindings": [{"binding_name": "#title_text"}]}}]}},
            {"close": {"type": "panel", "size": [20, 20], "anchor_from": "top_right", "anchor_to": "top_right", "offset": [-3, 0],
                       "layer": 4, "controls": [{f"x@{NS}.close_clasp": {"size": ["100%", "100%"]}}]}},
        ]
        ctrls += self.deco
        ctrls.append({"cells": {"type": "stack_panel", "orientation": "vertical", "collection_name": "form_buttons", "size": [340, 222],
                                "anchor_from": "top_left", "anchor_to": "top_left", "offset": [0, 0], "layer": 3,
                                "controls": [{"all": {"type": "panel", "size": ["100%", "100%"], "controls": self.cells}}]}})
        return {"type": "panel", "size": [340, 222], "controls": ctrls}


def header(s, idx_back, idx_extra=None):
    """Back (and one more round button) left of Close, at the top right."""
    s.cell(idx_back, "back_cell", 340 - 3 - 20 - 2 - 20, 0, 20, 20, layer=4)
    if idx_extra is not None:
        s.cell(idx_extra, "item_cell", 340 - 3 - 20 - 2 - 20 - 2 - 20, 0, 20, 20, layer=4)


def label(s, name, text_binding, x, y, w, h, scale=0.65, binds=None):
    lab = {"type": "label", "text": text_binding, "color": [0.23, 0.15, 0.08], "font_scale_factor": scale, "shadow": False,
           "size": [w, h], "offset": [x, y], "anchor_from": "top_left", "anchor_to": "top_left", "layer": 3}
    if binds:
        lab["bindings"] = binds
    return {name: lab}


# ------------------------------------------------------------------------------------------------ Class Table
C = NAV["cls"]
cs = Screen("class_screen", C["icon"])
cs.cell(C["head"], "text_cell", L, 26, PW, 8)
for i, k in enumerate(C["tiles"]):
    cs.cell(k, "tile_cell", L + (i % 2) * 75, 37 + (i // 2) * 35, 71, 31)
cs.cell(C["detail"], "detail_cell", R, 26, PW, 36)
for j, k in enumerate(C["rows"]):
    cs.cell(k, "row_cell", R, 66 + j * 24, PW, 22)
cs.cell(C["desc"], "text_cell", R, 166, PW, 8)
cs.cell(C["open"], "gilt_cell", R, 182, PW, 24)

# ------------------------------------------------------------------------------------------------ Weapon screen
W = NAV["wp"]
ws = Screen("weapon_screen", W["icon"])
header(ws, W["back"], W["grimoire"])
ws.cell(W["head"], "text_cell", L, 26, PW, 8)
for i, k in enumerate(W["triggers"]):
    ws.cell(k, "trig_cell", L, 37 + i * 35, PW, 31)
    ws.cell(W["badges"][i], "pic_cell", L + 15, 37 + i * 35 + 17, 10, 10, layer=14)
    for j, b in enumerate(W["beads"][i]):
        ws.cell(b, "bead_cell", L + 30 + j * 13, 37 + i * 35 + 15, 11, 11, layer=14)
ws.cell(W["rhead"], "text_cell", R, 26, PW, 8)
ws.cell(W["rmana"], "text_cell_right", R, 26, PW, 8)
CX, CY = R + PW / 2, 80
ws.image("ring", "textures/spellbook/book/ring", CX - 45, CY - 45, 90, 90)
ws.cell(W["medal"], "medallion_cell", CX - 18, CY - 18, 36, 36)
ws.cell(W["medalBadge"], "pic_cell", CX + 8, CY + 8, 10, 10, layer=12)


def ring_pos(n, rad):
    """n points round the circle, the first at the top, clockwise."""
    return [(CX + rad * math.sin(2 * math.pi * i / n), CY - rad * math.cos(2 * math.pi * i / n)) for i in range(n)]


def ring_focus(ids, pts, prefix):
    """D-pad overrides: each slot's neighbour in each direction (closest within 60 degrees of it), else none."""
    out = {}
    for i, (x, y) in enumerate(pts):
        var = {"$focus_id": f"{prefix}{i}"}
        for name, (dx, dy) in (("up", (0, -1)), ("down", (0, 1)), ("left", (-1, 0)), ("right", (1, 0))):
            best = None
            for j, (x2, y2) in enumerate(pts):
                if j == i:
                    continue
                vx, vy = x2 - x, y2 - y
                dist = math.hypot(vx, vy)
                cos = (vx * dx + vy * dy) / dist
                if cos < 0.5:
                    continue
                score = dist / cos
                if best is None or score < best[0]:
                    best = (score, j)
            if best:
                var[f"$focus_override_{name}"] = f"{prefix}{best[1]}"
        out[ids[i]] = var
    return out


def low_focus(foc, ids, pts):
    """0.15.1: a slot with nothing under it in the circle goes down to Take all (always shown, so the jump never fails)."""
    for i, (x, y) in enumerate(pts):
        if y > CY and "$focus_override_down" not in foc[ids[i]]:
            foc[ids[i]]["$focus_override_down"] = "rb_take"


for n, ids in RING.items():
    size = 24 if n < 8 else 22
    pts = ring_pos(n, 34)
    foc = ring_focus(ids, pts, f"rb_r{n}_")
    low_focus(foc, ids, pts)
    for i, k in enumerate(ids):
        x, y = pts[i]
        ws.cell(k, "slot_cell", x - size / 2, y - size / 2, size, size, layer=6, **foc[k])
for n, ids in SEALS.items():
    pts = ring_pos(n, 34) if n > 1 else [(CX, CY - 34)]
    foc = ring_focus(ids, pts, f"rb_s{n}_") if n > 1 else {ids[0]: {}}
    low_focus(foc, ids, pts)
    for i, k in enumerate(ids):
        x, y = pts[i]
        ws.cell(k, "seal_slot_cell", x - 12, y - 12, 24, 24, layer=6, **foc[k])
ws.cell(W["barA"], "pic_cell", R + 2, 127, 71, 6)
ws.cell(W["barB"], "pic_cell", R + 75, 127, 71, 6)
# 0.15.1: Undo and Take all sit in one row between the circle and the bag, always shown, so the D-pad can reach them
# straight up from the bag or straight down from the circle (John couldn't reach them beside the circle).
ws.cell(W["bagHead"], "text_cell", R, 139, 58, 8)
ws.cell(W["undo"], "plain_cell", R + 58, 136, 42, 13, **{"$focus_id": "rb_undo", "$focus_override_right": "rb_take"})
ws.cell(W["takeAll"], "plain_cell", R + PW - 46, 136, 46, 13, **{"$focus_id": "rb_take", "$focus_override_left": "rb_undo"})
for i, k in enumerate(W["bag"]):
    var = {}
    if i < 5:
        var["$focus_override_up"] = "rb_undo" if i in (2, 3) else "rb_take" if i == 4 else None
        if var["$focus_override_up"] is None:
            var = {}
    ws.cell(k, "item_cell", R + (i % 5) * 29 + 1, 152 + (i // 5) * 26, 24, 24, **var)
ws.cell(W["empty"], "empty_cell", R, 152, PW, 50, layer=6)
ws.cell(W["msg"], "text_cell", R, 205, PW, 8)

# ------------------------------------------------------------------------------------------------ Grimoire
G = NAV["grim"]
gs = Screen("grimoire_screen", G["icon"])
header(gs, G["back"])
gs.cell(G["head"], "text_cell", L, 26, PW, 8)
for i, k in enumerate(G["cats"]):
    gs.cell(k, "tile_cell", L, 37 + i * 35, PW, 31)
# the picked entry's page, in place of the categories
gs.cell(G["detail"], "detail_cell", L, 26, PW, 36)
for i, k in enumerate(G["tools"]):
    gs.cell(k, "tool_cell", L + i * 30, 64, 28, 18, layer=5)
for i, k in enumerate(G["stats"]):
    gs.cell(k, "stat_cell", L + i * 50, 84, 48, 26, layer=5)
gs.cell(G["toList"], "plain_cell", L, 194, 70, 15)
# the entry's text: under the stat cards when the title carries §v§v, else right under the entry
gs.deco.append({"mode_g": {"type": "panel", "size": [340, 222], "anchor_from": "top_left", "anchor_to": "top_left",
                           "bindings": [{"binding_name": "#title_text"}], "controls": [
    label(gs, "text_s", "#form_text", L, 114, PW, 78, binds=[
        {"binding_name": "#form_text"},
        {"binding_type": "view", "source_control_name": "mode_g", "source_property_name": "(not ((#title_text - '§v§v') = #title_text))",
         "target_property_name": "#visible"}]),
    label(gs, "text_p", "#form_text", L, 66, PW, 126, binds=[
        {"binding_name": "#form_text"},
        {"binding_type": "view", "source_control_name": "mode_g", "source_property_name": "((#title_text - '§v§v') = #title_text)",
         "target_property_name": "#visible"}])]}})
gs.cell(G["info"], "detail_cell", R, 26, PW, 28)
gs.cell(G["bar"], "pic_cell", R + 2, 57, PW - 4, 4, layer=6)
for i, k in enumerate(G["tiles"]):
    gs.cell(k, "item_cell", R + (i % 5) * 29 + 1, 65 + (i // 5) * 27, 24, 24)
gs.cell(G["prev"], "plain_cell", R, 177, 36, 17)
gs.cell(G["pageNo"], "text_cell", R + 50, 182, 60, 8)
gs.cell(G["next"], "plain_cell", R + PW - 36, 177, 36, 17)
gs.cell(G["hint"], "text_cell", R, 199, PW, 8)

UI["class_screen"] = cs.build()
UI["weapon_screen"] = ws.build()
UI["grimoire_screen"] = gs.build()
json.dump(UI, open(P, "w"), indent=1, ensure_ascii=False)
print("added class_screen, weapon_screen, grimoire_screen")
