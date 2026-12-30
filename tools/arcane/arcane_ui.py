"""Runebound 0.45.0: the Arcane Table's screen, a chest in the look of the book.   python3 arcane_ui.py RESOURCE_PACK

The table is a container block like the Kitchen Counter (tools/food/kitchen_ui.py explains how that works; its button and helpers are used here). The script,
scripts/engine/arcane_table.js, keeps only pictures in the slots; what's real is saved on the gear. Slots, the same numbers as SLOT there:
  0 the piece, in the middle of the circle   1-32 four triggers of 8   33-35 seals   36-40 the rows on the left, only to press
  41-44 what you wear   45-49 gear in your bag   50 the title, or a message, and in codes which row is open, their triggers and sizes   51 the price, with two codes for the bar
A press empties the slot you pressed until the script fills it again (a round trip to the server), so no row or circle may be drawn from a row's own slot.
Every place and size is in layout.py; arcane_show.py draws this file the way the game would."""
import copy, json, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../food")]
import kitchen_ui as K, layout as L
from kitchen_ui import ALL, HOVER, ITEMS, TL, fill, panel, pic, see
NS, TITLE, SLOTS = "mcrpg_arcane", "Arcane Table", 52
MEDAL, SCROLLS, SEALS, ROWS, WORN, BAG, NAME, COST = 0, 1, 33, 36, 41, 45, 50, 51
tok = lambda n: f"§{n // 6}§{'abcdef'[n % 6]}"
T = dict(scroll=15, open=16, hidden=17, locked=18, none=19, size=20, idle=23, act=24, badge=36, more=14, view=42, on=47, seals=52, keys=55, main=56, sub=57)
ACT = ["use", "use_sneak", "hit_mob", "hold", "draw", "draw_sneak", "arrow_hit", "bolt", "hurt", "land", "kill", "low_hp"]
CAN = [("use", "draw", "bolt", "hurt"), ("use_sneak", "draw_sneak", "land"), ("hit_mob", "arrow_hit", "kill"), ("hold", "low_hp")]   # which triggers a row can be
# each trigger's name, and what it's called with a mouse: triggerName() in engine/glyphs.js (t_table.mjs compares them)
NAMES = {"use": ("Use", "Right-click"), "use_sneak": ("Crouch + use", "Crouch + R-click"), "hit_mob": ("Hit a mob",), "hold": ("Hold use", "Hold R-click"), "draw": ("Overdraw",), "draw_sneak": ("Crouch + draw",),
         "arrow_hit": ("Arrow hits",), "bolt": ("Special bolt",), "hurt": ("Get hurt",), "land": ("Land",), "kill": ("Kill a mob",), "low_hp": ("Low health",)}
BADGES = ["ps_l2", "ps_r2", "xb_lt", "xb_rt", "kb_rmb", "kb_lmb"]
B, UI = "textures/spellbook/book/", "textures/spellbook/ui/"
INK, PURPLE, GOLD, SOFT = [0.26, 0.19, 0.13], [0.55, 0.08, 0.59], [0.95, 0.80, 0.43], [0.47, 0.39, 0.31]
has = lambda n: f"(not ((#hover_text - '{tok(n)}') = #hover_text))"
hasnt = lambda n: f"((#hover_text - '{tok(n)}') = #hover_text)"
lit = lambda *n: [ITEMS, HOVER, see(has(n[0]) if len(n) == 1 else "(" + " and ".join(has(x) for x in n) + ")")]
dark = lambda *n: [ITEMS, HOVER, see(hasnt(n[0]) if len(n) == 1 else "(" + " and ".join(hasnt(x) for x in n) + ")")]
box = lambda at, size, *c, **k: panel(size, *c, **{"offset": list(at), **TL, **k})
cond = lambda yes, no=(): [ITEMS, HOVER, see("(" + " and ".join([has(x) for x in yes] + [hasnt(x) for x in no]) + ")")]
def names(r, at, size, color, align="left", also=()):
    """A row's name, one label for each trigger it can be. Drawn in the title's slot."""
    if r == 4: return [{"name": {**words("Seals", at, size, color, align), **({"bindings": cond(also)} if also else {})}}]
    return [{f"name_{a}{k or ''}": {**words(n, at, size, color, align), "bindings": cond([*also, T["act"] + ACT.index(a)] + [T["keys"]] * k, [T["keys"]] * (len(NAMES[a]) - 1 - k))}} for a in CAN[r] for k, n in enumerate(NAMES[a])]
def on(name, index, *c): return K.at_slot(name, index, *c)
def item(name, index, at, size, layer, **k):
    """A picture of what's in a slot, nothing to press."""
    return on(name, index, small(at, size, layer, **k))
def small(at, size, layer=8, **k): return {"item": box(at, (size, size), {"item_renderer@common.item_renderer": {"size": [size, size], "layer": layer}}, **{"$item_collection_name": "container_items", **k})}
def label(name, index, at, size, color, align="left", bindings=None, layer=6, **k):
    return on(name, index, {"text": {"type": "label", "text": "#hover_text", "size": list(size), "offset": list(at), **TL, "text_alignment": align, "color": color, "localize": False, "layer": layer, "bindings": bindings or [ITEMS, HOVER], **k}})
def words(text, at, size, color, align="left"): return {"type": "label", "text": text, "size": list(size), "offset": list(at), **TL, "text_alignment": align, "color": color, "localize": False, "layer": 6}
def real(name, tpl, index, at, size, tail): return K.slot(name, tpl, index, at, size) if "." in tpl else {name: {"type": "stack_panel", "size": [size, size], "offset": list(at), **TL, "collection_name": "container_items", "controls": [{f"item@{NS}.{tpl}{tail}": {"collection_index": index}}]}}

def gear(o, p):
    """What you wear and what's in your bag: press one and it's on the table."""
    s, it = o["cell"], o["item"]; c = []
    for (x, y), text in zip(o["heads"], ("Worn", "In your bag")): c.append({"h_" + text[:2]: words(text, (x, y), (80, 10), PURPLE)})
    for k, at in enumerate([*o["worn"], *o["gear"]]):
        i = WORN + k; c.append({f"well{k}": pic(B + "pocket", at, (s, s), 3)})
        if k < 4: c.append(on(f"none{k}", i, {"shape": pic(f"textures/items/empty_armor_slot_{('helmet', 'chestplate', 'leggings', 'boots')[k]}", (at[0] + (s - it) // 2, at[1] + (s - it) // 2), (it, it), 4, alpha=0.4, bindings=lit(T["none"]))}))
        c.append({f"gear{k}": {"type": "stack_panel", "size": [s, s], "offset": list(at), **TL, "collection_name": "container_items", "controls": [{f"item@{NS}.pick{p}": {"collection_index": i}}]}})
    return c
def rows(o, p):
    """The triggers and the seals: a row each, with a small copy of every place in it."""
    A = o["act"]; nx, ny = o["name"]; bx, by, bs, bp = o["bead"]; c = []
    for r, (x, y, w, h) in enumerate(o["rows"]):
        i = ROWS + r; face = [("seals", None)] if r == 4 else [(a, T["act"] + ACT.index(a)) for a in CAN[r]]; ay = (h - A) // 2
        inside = [{"off": fill(B + "entry", 2, bindings=dark(T["view"] + r))}, {"on": fill(B + "entry_hover", 2, bindings=lit(T["view"] + r))},
                  *[{f"act_{a}": pic(f"{UI}act_{a}", (3, ay), (A, A), 4, **({"bindings": lit(n)} if n else {}))} for a, n in face],
                  *([{f"btn_{b}": pic(f"{UI}btn_{b}", (3 + A - 9, ay + A - 8), (12, 8), 5, bindings=lit(T["badge"] + k, T["act"] + ACT.index(CAN[r][0])))} for k, b in enumerate(BADGES) if k % 2 == (r == 2)] if r != 4 else []),
                  *names(r, (nx, ny), (w - nx + 6, 10), INK), on("hit", i, {f"press@{NS}.press_row": {"layer": 20}})]
        c.append(on(f"row{r}", NAME, {"row": box((x, y), (w, h), *inside, bindings=lit(T["on"] + r))}))
        for k, n in enumerate((1, 2, 3) if r == 4 else (4, 6, 8)):
            first = SEALS if r == 4 else SCROLLS + 8 * r; beads = []
            for j in range(n): at = (x + bx + bp * j, y + by); beads += [{f"bead{j}": pic(B + "bead", at, (bs, bs), 7)}, on(f"small{j}", first + j, small(at, bs), *([{f"rim@{NS}.bead_main{p}": {"offset": [at[0] - 2, at[1] - 2]}}] if r != 4 else []))]
            c.append(on(f"beads{r}_{n}", NAME, {"beads": panel(ALL, *beads, bindings=lit(T["on"] + r, (T["seals"] if r == 4 else T["size"]) + k))}))
    return c
def tags(at, s, p):
    """MAIN with a gold rim on the first scroll, SUB on the ones behind it (codes main and sub, only while the row has both). On the slot's upper edge."""
    y = at[1] - (5 if p else 4); mid = lambda w: at[0] + (s - w) // 2
    return [{f"rim@{NS}.rim{p}": {"offset": list(at)}}, {f"main@{NS}.tag_main": {"offset": [mid(21), y]}}, {f"sub@{NS}.tag_sub": {"offset": [mid(18), y]}}]
def circle(o, p):
    s = o["cell"] + 2; cx, cy = o["center"]; q, m, g = o["ring"], o["medal"], o["mid_size"]; mid = lambda z: (cx - z // 2, cy - z // 2); hx, hy = o["head"]; center = o.get("centered"); hw = 140 if center else 100
    c = [{"ring": pic(B + "ring", mid(q), (q, q), 2)}, {"medallion": pic(B + "medallion_big", mid(m), (m, m), 4)}, real("piece", "piece", MEDAL, mid(g), g, p)]
    for r in range(5):
        c.append(on(f"head{r}", NAME, *names(r, (hx - (hw // 2 if center else 0), hy), (hw, 10), PURPLE, "center" if center else "left", [T["view"] + r])))
        for k, n in enumerate((1, 2, 3) if r == 4 else (4, 6, 8)):
            first = SEALS if r == 4 else SCROLLS + 8 * r; places = []
            for j, at in enumerate(L.ring(n, cx, cy, o["radius"], s)):
                places += [{f"socket{j}": pic(B + ("seal_socket" if r == 4 else "socket"), at, (s, s), 4)}, on(f"idle{j}", first + j, {"red": pic("textures/spell_ui/kitchen/lack", (at[0] + 2, at[1] + 2), (s - 4, s - 4), 15, alpha=0.45, bindings=lit(T["idle"]))}, *(tags(at, s, p) if r != 4 else [])), real(f"place{j}", "place", first + j, at, s, p)]
            c.append(on(f"circle{r}_{n}", NAME, {"places": panel(ALL, *places, bindings=lit(T["view"] + r, (T["seals"] if r == 4 else T["size"]) + k))}))
    x, y = o["cost"]; c.append(label("cost", COST, (x - (70 if center else 120), y), (140 if center else 120, 10), SOFT, "center" if center else "right"))
    x, y, w = o["bar"]
    for h in (0, 1): c.append(on(f"bar{h}", COST, *[{f"b{v}": pic(f"{B}mana/b{f}_{over}_0", (x + (w + 2) * h, y), (w, 8), 4, bindings=lit(21 * h + v))} for v in range(21) for f, over in [(v, 0) if v < 11 else (v - 11, 21 - v)]]))
    return c
def bag(o, p):
    s = o["cell"]; x, y = o["inv"][9]; hx, hy = o["inv"][0]
    grid = lambda name, at, rows, coll: {name: {"type": "grid", "size": [9 * s, rows * s], "grid_dimensions": [9, rows], "maximum_grid_items": 9 * rows, "offset": list(at), **TL, "collection_name": coll, "grid_item_template": f"{NS}.{name}_item{p}", "$item_collection_name": coll, "layer": 3}}
    return [*([{"h_inv": words("Inventory", o["inv_head"], (100, 10), PURPLE)}] if "inv_head" in o else []), grid("bag", (x, y), 3, "inventory_items"), grid("bar", (hx, hy), 1, "hotbar_items")]
def book(o, p):
    W, H = o["size"]; page = lambda name: {name: pic(B + f"page_{name}", o[name][:2], o[name][2:], 1)}
    close = lambda k: {f"{k}@common.close_button_panel": {"$close_button_texture": B + "clasp_close" + {"default": "", "hover": "_hover", "pressed": "_pressed"}[k]}}
    return {"book@common.root_panel": {"size": [W, H], "layer": 1, **({} if not p else {"anchor_from": "center", "anchor_to": "center"}), "controls": [{"cover": fill(B + "cover_wide", 0)}, page("left"), page("right"),
        {"inside": panel(ALL, item("icon", MEDAL, o["icon"], 16, 6), label("title", NAME, o["title"], (o["close"][0] - o["title"][0] - 4, 10), GOLD, shadow=True), *gear(o, p), *rows(o, p), *circle(o, p), *bag(o, p),
            {"close@common.light_close_button": {**TL, "offset": list(o["close"]), "size": [16, 16], "$close_button_panel_size": [16, 16], "controls": [close(k) for k in ("default", "hover", "pressed")]}}, layer=2)},
        {"inventory_take_progress_icon_button@common.inventory_take_progress_icon_button": {}}, {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}]}}

def build():
    kit = K.build()["press"]
    def press(texture, tip):
        b = copy.deepcopy(kit); edge = lambda: {"edge": fill(texture, 3)}
        b["controls"] = [{"default": panel(ALL)}, {"hover": panel(ALL, edge(), *([{"tip@common.hover_text": {"layer": 29, "bindings": [HOVER]}}] if tip else []))}, {"pressed": panel(ALL, edge(), {"shade": fill("textures/ui/Black", 2, alpha=0.15)})}]
        return b
    def pick(s, it): return panel((s, s), {"open": fill(B + "sel_frame", 4, size=[s + 2, s + 2], bindings=lit(T["open"]))}, {"item_renderer@common.item_renderer": {"size": [it, it], "layer": 5}},
        {"more": {"type": "image", "texture": UI + "chevron", "size": [it * 3 // 8, it * 5 // 8], "layer": 5, "bindings": lit(T["more"])}},
        {"dim": {"type": "image", "texture": "textures/ui/Black", "alpha": 0.4, "size": [s - 4, s - 4], "layer": 14, "bindings": lit(T["locked"])}}, {"lock": {"type": "image", "texture": "textures/ui/lock", "size": [8, 8], "offset": [-1, -1], "anchor_from": "bottom_right", "anchor_to": "bottom_right", "layer": 15, "bindings": lit(T["locked"])}},
        {f"press@{NS}.press_well": {"layer": 20}}, **{"$item_collection_name": "container_items", "bindings": dark(T["none"], T["hidden"])})
    def cell(base, s, it, coll, back): return {"size": [s, s], "$cell_image_size": [s, s], "$item_renderer_panel_size": [s, s], "$item_renderer_size": [it, it], "$item_collection_name": coll, "$background_images": back}
    t, h = L.TV, L.PHONE; out = {"namespace": NS, **{f"tag_{k}": pic(f"{B}tag_{k}", (0, 0), (w, 9), 25, bindings=lit(T[k])) for k, w in (("main", 21), ("sub", 18))}, "press_well": press(B + "sel_frame", True), "press_row": press(B + "entry_hover", False), "well": panel(ALL, {"pocket": fill(B + "pocket", 1)})}
    for o, p, base in ((t, "", "common.container_item"), (h, "_phone", "common.pocket_ui_container_item")):
        s, it = o["cell"], o["item"]; g = o["mid_size"]
        out[f"pick{p}"] = pick(s, it); b = o["bead"][2] + 4
        out[f"rim{p}"] = pic(f"{B}socket_main{p}", (0, 0), (s + 2, s + 2), 5, bindings=lit(T["main"])); out[f"bead_main{p}"] = pic(f"{B}bead_main{p}", (0, 0), (b, b), 9, bindings=lit(T["main"]))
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
