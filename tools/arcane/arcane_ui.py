"""Runebound 0.45.0: the Arcane Table's screen, a chest in the look of the book.   python3 arcane_ui.py RESOURCE_PACK

The table is a container block like the Kitchen Counter (tools/food/kitchen_ui.py explains how that works; its button and helpers are used here). The script,
scripts/engine/arcane_table.js, keeps only pictures in the slots; what's real is saved on the gear. Slots, the same numbers as SLOT there:
  0 the piece, in the middle of the circle   1-32 four triggers of 8   33-35 seals   36-40 the rows on the left, only to press
  41-44 what you wear   45-49 gear in your bag   50 the title, or a message, and in codes which row is open, their triggers and sizes   51 the price, with codes for the
  bar and for which scroll is the main one, which are subs and which do nothing
While the cursor picks something up or puts it down, the game empties the names of ALL slots for a moment (John's PS5, Dec 30), so nothing may be drawn from a slot's
name directly: data() (kitchen_ui.py) keeps the last name of slots 41 to 51, which always hold a picture, and lit(), dark() and cond() read it there.
A press empties the slot you pressed until the script fills it again (a round trip to the server), so no row or circle may be drawn from a row's own slot.
Every place and size is in layout.py; arcane_show.py draws this file the way the game would."""
import copy, json, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../food")]
import kitchen_ui as K, layout as L
from kitchen_ui import ALL, HOVER, ITEMS, TL, at, data, fill, panel, pic
NS, TITLE, SLOTS = "mcrpg_arcane", "Arcane Table", 52
MEDAL, SCROLLS, SEALS, ROWS, WORN, BAG, NAME, COST = 0, 1, 33, 36, 41, 45, 50, 51
tok = lambda n: f"§{n // 6}§{'abcdef'[n % 6]}" if n < 60 else f"§{(n - 60) % 10}§{'ghijs'[(n - 60) // 10]}"
T = dict(scroll=15, open=16, hidden=17, locked=18, none=19, size=20, act=24, badge=36, more=14, view=42, on=47, seals=52, keys=55, main=60, sub=92, idle=100)
ACT = ["use", "use_sneak", "hit_mob", "hold", "draw", "draw_sneak", "arrow_hit", "bolt", "hurt", "land", "kill", "low_hp"]
CAN = [("use", "draw", "bolt", "hurt"), ("use_sneak", "draw_sneak", "land"), ("hit_mob", "arrow_hit", "kill"), ("hold", "low_hp")]   # which triggers a row can be
# each trigger's name, and what it's called with a mouse: triggerName() in engine/glyphs.js (t_table.mjs compares them)
NAMES = {"use": ("Use", "Right-click"), "use_sneak": ("Crouch + use", "Crouch + R-click"), "hit_mob": ("Hit a mob",), "hold": ("Hold use", "Hold R-click"), "draw": ("Overdraw",), "draw_sneak": ("Crouch + draw",),
         "arrow_hit": ("Arrow hits",), "bolt": ("Special bolt",), "hurt": ("Get hurt",), "land": ("Land",), "kill": ("Kill a mob",), "low_hp": ("Low health",)}
BADGES = ["ps_l2", "ps_r2", "xb_lt", "xb_rt", "kb_rmb", "kb_lmb"]
B, UI = "textures/spellbook/book/", "textures/spellbook/ui/"
INK, PURPLE, GOLD, SOFT = [0.26, 0.19, 0.13], [0.55, 0.08, 0.59], [0.95, 0.80, 0.43], [0.47, 0.39, 0.31]
def cond(i, yes, no=()): return K.cond(i, [tok(n) for n in yes], [tok(n) for n in no])
def lit(i, *n): return cond(i, n)
def dark(i, *n): return K.dark(i, *map(tok, n))
box = lambda at, size, *c, **k: panel(size, *c, **{"offset": list(at), **TL, **k})
def names(r, at, size, color, align="left", also=()):
    """A row's name, one label for each trigger it can be. Said by the title's slot."""
    if r == 4: return [{"name": {**words("Seals", at, size, color, align), **({"bindings": lit(NAME, *also)} if also else {})}}]
    return [{f"name_{a}{k or ''}": {**words(n, at, size, color, align), "bindings": cond(NAME, [*also, T["act"] + ACT.index(a)] + [T["keys"]] * k, [T["keys"]] * (len(NAMES[a]) - 1 - k))}} for a in CAN[r] for k, n in enumerate(NAMES[a])]
def on(name, index, *c): return K.at_slot(name, index, *c)
def item(name, index, at, size, layer, **k):
    """A picture of what's in a slot, nothing to press."""
    return on(name, index, small(at, size, layer, **k))
def small(at, size, layer=8, **k): return {"item": box(at, (size, size), {"item_renderer@common.item_renderer": {"size": [size, size], "layer": layer}}, **{"$item_collection_name": "container_items", **k})}
def label(name, index, at, size, color, align="left", layer=6, **k): return K.said(name, index, at, size, color, align, layer, **k)
def words(text, at, size, color, align="left"): return {"type": "label", "text": text, "size": list(size), "offset": list(at), **TL, "text_alignment": align, "color": color, "localize": False, "layer": 6}
def real(name, tpl, index, at, size, tail): return K.slot(name, tpl, index, at, size) if "." in tpl else {name: {"type": "stack_panel", "size": [size, size], "offset": list(at), **TL, "collection_name": "container_items", "controls": [{f"item@{NS}.{tpl}{tail}": {"collection_index": index}}]}}

def gear(o, p):
    """What you wear and what's in your bag: press one and it's on the table."""
    s, it = o["cell"], o["item"]; c = []
    for (x, y), text in zip(o["heads"], ("Worn", "In your bag")): c.append({"h_" + text[:2]: words(text, (x, y), (80, 10), PURPLE)})
    for k, xy in enumerate([*o["worn"], *o["gear"]]):
        i = WORN + k; c.append({f"well{k}": pic(B + "pocket", xy, (s, s), 3)})
        if k < 4: c.append({f"none{k}": pic(f"textures/items/empty_armor_slot_{('helmet', 'chestplate', 'leggings', 'boots')[k]}", (xy[0] + (s - it) // 2, xy[1] + (s - it) // 2), (it, it), 4, alpha=0.4, bindings=lit(i, T["none"]))})
        c.append({f"gear{k}": {"type": "stack_panel", "size": [s, s], "offset": list(xy), **TL, "collection_name": "container_items", "controls": [{f"item@{NS}.pick{p}": {"collection_index": i, "$from": at(i)}}]}})
    return c
def rows(o, p):
    """The triggers and the seals: a row each, with a small copy of every place in it."""
    A = o["act"]; nx, ny = o["name"]; bx, by, bs, bp = o["bead"]; c = []
    for r, (x, y, w, h) in enumerate(o["rows"]):
        i = ROWS + r; face = [("seals", None)] if r == 4 else [(a, T["act"] + ACT.index(a)) for a in CAN[r]]; ay = (h - A) // 2
        inside = [{"off": fill(B + "entry", 2, bindings=dark(NAME, T["view"] + r))}, {"on": fill(B + "entry_hover", 2, bindings=lit(NAME, T["view"] + r))},
                  *[{f"act_{a}": pic(f"{UI}act_{a}", (3, ay), (A, A), 4, **({"bindings": lit(NAME, n)} if n else {}))} for a, n in face],
                  *([{f"btn_{b}": pic(f"{UI}btn_{b}", (3 + A - 9, ay + A - 8), (12, 8), 5, bindings=lit(NAME, T["badge"] + k, T["act"] + ACT.index(CAN[r][0])))} for k, b in enumerate(BADGES) if k % 2 == (r == 2)] if r != 4 else []),
                  *names(r, (nx, ny), (w - nx + 6, 10), INK), on("hit", i, {f"press@{NS}.press_row": {"layer": 20}})]
        c.append({f"row{r}": box((x, y), (w, h), *inside, bindings=lit(NAME, T["on"] + r))})
        for k, n in enumerate((1, 2, 3) if r == 4 else (4, 6, 8)):
            first = SEALS if r == 4 else SCROLLS + 8 * r; beads = []
            for j in range(n): xy = (x + bx + bp * j, y + by); beads += [{f"bead{j}": pic(B + "bead", xy, (bs, bs), 7)}, on(f"small{j}", first + j, small(xy, bs)), *([{f"rim{j}": pic(f"{B}bead_main{p}", (xy[0] - 2, xy[1] - 2), (bs + 4, bs + 4), 9, bindings=lit(COST, T["main"] + 8 * r + j))}] if r != 4 else [])]
            c.append({f"beads{r}_{n}": panel(ALL, *beads, bindings=lit(NAME, T["on"] + r, (T["seals"] if r == 4 else T["size"]) + k))})
    return c
def tags(xy, s, p, r, j):
    """MAIN with a gold rim on the first scroll, SUB on the ones behind it (codes main and sub, only while the row has both), red on one that does nothing there."""
    y = xy[1] - (5 if p else 4); mid = lambda w: xy[0] + (s - w) // 2; main, sub = lit(COST, T["main"] + 8 * r + j), lit(COST, T["sub"] + j)
    return [{f"idle{j}": pic("textures/spell_ui/kitchen/lack", (xy[0] + 2, xy[1] + 2), (s - 4, s - 4), 15, alpha=0.45, bindings=lit(COST, T["idle"] + j))}, {f"rim{j}": pic(f"{B}socket_main{p}", xy, (s, s), 5, bindings=main)},
            {f"main{j}": pic(B + "tag_main", (mid(21), y), (21, 9), 25, bindings=main)}, {f"sub{j}": pic(B + "tag_sub", (mid(18), y), (18, 9), 25, bindings=sub)}]
def circle(o, p):
    s = o["cell"] + 2; cx, cy = o["center"]; q, m, g = o["ring"], o["medal"], o["mid_size"]; mid = lambda z: (cx - z // 2, cy - z // 2); hx, hy = o["head"]; center = o.get("centered"); hw = 140 if center else 100
    c = [{"ring": pic(B + "ring", mid(q), (q, q), 2)}, {"medallion": pic(B + "medallion_big", mid(m), (m, m), 4)}, real("piece", "piece", MEDAL, mid(g), g, p)]
    for r in range(5):
        c.append({f"head{r}": panel(ALL, *names(r, (hx - (hw // 2 if center else 0), hy), (hw, 10), PURPLE, "center" if center else "left", [T["view"] + r]))})
        for k, n in enumerate((1, 2, 3) if r == 4 else (4, 6, 8)):
            first = SEALS if r == 4 else SCROLLS + 8 * r; places = []
            for j, xy in enumerate(L.ring(n, cx, cy, o["radius"], s)):
                places += [{f"socket{j}": pic(B + ("seal_socket" if r == 4 else "socket"), xy, (s, s), 4)}, *(tags(xy, s, p, r, j) if r != 4 else []), real(f"place{j}", "place", first + j, xy, s, p)]
            c.append({f"circle{r}_{n}": panel(ALL, *places, bindings=lit(NAME, T["view"] + r, (T["seals"] if r == 4 else T["size"]) + k))})
    x, y = o["cost"]; c.append(label("cost", COST, (x - (70 if center else 120), y), (140 if center else 120, 10), SOFT, "center" if center else "right"))
    x, y, w = o["bar"]
    for h in (0, 1): c.append({f"bar{h}": panel(ALL, *[{f"b{v}": pic(f"{B}mana/b{f}_{over}_0", (x + (w + 2) * h, y), (w, 8), 4, bindings=lit(COST, 21 * h + v))} for v in range(21) for f, over in [(v, 0) if v < 11 else (v - 11, 21 - v)]])})
    return c
def bag(o, p):
    s = o["cell"]; x, y = o["inv"][9]; hx, hy = o["inv"][0]
    grid = lambda name, at, rows, coll: {name: {"type": "grid", "size": [9 * s, rows * s], "grid_dimensions": [9, rows], "maximum_grid_items": 9 * rows, "offset": list(at), **TL, "collection_name": coll, "grid_item_template": f"{NS}.{name}_item{p}", "$item_collection_name": coll, "layer": 3}}
    return [*([{"h_inv": words("Inventory", o["inv_head"], (100, 10), PURPLE)}] if "inv_head" in o else []), grid("bag", (x, y), 3, "inventory_items"), grid("bar", (hx, hy), 1, "hotbar_items")]
def book(o, p):
    W, H = o["size"]; page = lambda name: {name: pic(B + f"page_{name}", o[name][:2], o[name][2:], 1)}
    close = lambda k: {f"{k}@common.close_button_panel": {"$close_button_texture": B + "clasp_close" + {"default": "", "hover": "_hover", "pressed": "_pressed"}[k]}}
    return {"book@common.root_panel": {"size": [W, H], "layer": 1, **({} if not p else {"anchor_from": "center", "anchor_to": "center"}), "controls": [{"cover": fill(B + "cover_wide", 0)}, page("left"), page("right"),
        {"inside": panel(ALL, *[data(i) for i in range(WORN, SLOTS)], item("icon", MEDAL, o["icon"], 16, 6), label("title", NAME, o["title"], (o["close"][0] - o["title"][0] - 4, 10), GOLD, shadow=True), *gear(o, p), *rows(o, p), *circle(o, p), *bag(o, p),
            {"close@common.light_close_button": {**TL, "offset": list(o["close"]), "size": [16, 16], "$close_button_panel_size": [16, 16], "controls": [close(k) for k in ("default", "hover", "pressed")]}}, layer=2)},
        {"inventory_take_progress_icon_button@common.inventory_take_progress_icon_button": {}}, {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}]}}

def build():
    kit = K.build()["press"]
    def press(texture, tip):
        b = copy.deepcopy(kit); edge = lambda: {"edge": fill(texture, 3)}
        b["controls"] = [{"default": panel(ALL)}, {"hover": panel(ALL, edge(), *([{"tip@common.hover_text": {"layer": 29, "bindings": [HOVER]}}] if tip else []))}, {"pressed": panel(ALL, edge(), {"shade": fill("textures/ui/Black", 2, alpha=0.15)})}]
        return b
    def pick(s, it): return panel((s, s), {"open": fill(B + "sel_frame", 4, size=[s + 2, s + 2], bindings=lit("$from", T["open"]))}, {"item_renderer@common.item_renderer": {"size": [it, it], "layer": 5}},
        {"more": {"type": "image", "texture": UI + "chevron", "size": [it * 3 // 8, it * 5 // 8], "layer": 5, "bindings": lit("$from", T["more"])}},
        {"dim": {"type": "image", "texture": "textures/ui/Black", "alpha": 0.4, "size": [s - 4, s - 4], "layer": 14, "bindings": lit("$from", T["locked"])}}, {"lock": {"type": "image", "texture": "textures/ui/lock", "size": [8, 8], "offset": [-1, -1], "anchor_from": "bottom_right", "anchor_to": "bottom_right", "layer": 15, "bindings": lit("$from", T["locked"])}},
        {f"press@{NS}.press_well": {"layer": 20}}, **{"$item_collection_name": "container_items", "bindings": dark("$from", T["none"], T["hidden"])})
    def cell(base, s, it, coll, back): return {"size": [s, s], "$cell_image_size": [s, s], "$item_renderer_panel_size": [s, s], "$item_renderer_size": [it, it], "$item_collection_name": coll, "$background_images": back}
    t, h = L.TV, L.PHONE; out = {"namespace": NS, "press_well": press(B + "sel_frame", True), "press_row": press(B + "entry_hover", False), "well": panel(ALL, {"pocket": fill(B + "pocket", 1)})}
    for o, p, base in ((t, "", "common.container_item"), (h, "_phone", "common.pocket_ui_container_item")):
        s, it = o["cell"], o["item"]; g = o["mid_size"]
        out[f"pick{p}"] = pick(s, it)
        out[f"place{p}@{base}"] = {**cell(base, s + 2, it, "container_items", f"{K.NS}.picked"), "layer": 10}
        out[f"piece{p}@{base}"] = {**cell(base, g, g - 2 if not p else 28, "container_items", f"{K.NS}.picked"), "layer": 10}
        for n, coll in (("bag", "inventory_items"), ("bar", "hotbar_items")): out[f"{n}_item{p}@{base}"] = cell(base, s, it, coll, f"{NS}.well")
    tail = [{"item_lock_notification_factory@common.item_lock_notification_factory": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}}]
    out["tv"] = panel(ALL, book(t, ""), {"container_gamepad_helpers@common.container_gamepad_helpers": {}}, {"selected_item_details_factory@common.selected_item_details_factory": {}}, *tail)
    out["phone"] = panel(ALL, book(h, "_phone"), {"container_gamepad_helpers_pocket@common.container_gamepad_helpers_pocket": {}}, {"selected_item_details_factory@common.selected_item_details_factory": {"$offset": [0, "-4px"]}}, *tail)
    return out
def write(rp):
    rp = Path(rp); ui = rp / "ui"; K.save(ui / "arcane_table.json", build()); K.hook(ui, TITLE, f"{NS}.tv", f"{NS}.phone")
    p = ui / "_ui_defs.json"; d = json.loads(p.read_text()); "ui/arcane_table.json" in d["ui_defs"] or d["ui_defs"].append("ui/arcane_table.json"); p.write_text(json.dumps(d, indent=2) + "\n")
    # the cover, cut in nine so its corners and seams keep their shape at any size (cover_full is drawn at 2 pixels to a unit)
    shutil.copyfile(rp / (B + "cover_full.png"), rp / (B + "cover_wide.png")); (rp / (B + "cover_wide.json")).write_text(json.dumps({"nineslice_size": [12, 21, 12, 12], "base_size": [340, 222]}) + "\n")
if __name__ == "__main__": write(sys.argv[1])
