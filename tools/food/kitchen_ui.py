"""Runebound 0.31.0: the Kitchen Counter's screen, the game's crafting table with four slots (until 0.40.0: a furnace).   python3 kitchen_ui.py RESOURCE_PACK

The counter is a block with its own container (Minecraft 26.70), so the game opens a real chest screen for it and moves the items itself. We only
draw it: ui/data_driven_container_screen.json swaps the game's grid for ui/kitchen.json when the container's title is ours. The sizes, tabs, buttons and
pictures are the ones in the game's inventory_screen.json (crafting), furnace_screen.json (TV, computer) and furnace_screen_pocket.json (phone), named by path and never copied.
Slots (the same numbers as SLOT in scripts/food/counter.js), all 54 a container can have:
  0-3 what goes in   4-53 the recipe list, one dish in each: 14 handhelds, 13 bowls, 15 plates, 8 sweets
  53 also is the meal itself while there's one to take: the last dish steps aside for it (0.66.0, or 50 dishes wouldn't fit)
A press on the meal or a dish is a quick move (button.container_auto_place): the one thing a finger, a mouse and a controller can all do to a slot at once. The
picture lands in the player's bag, where counter.js takes it away and knows which one it was. If the game ever ignores our file, it shows the same slots as a plain
chest and cooking still works.
What isn't a press has no slot. The pale pictures of what still has to go in, the pale meal and "Cooking level 30" are all in this file, and codes in the names of the
first dishes say which ones show (tok() here and in counter.js). The tabs and the "only what I have something for" button only change the player's own screen.
The list scrolls like the crafting table's (John, Dec 30: "The left side should be a scroll and not arrows"): common.container_scroll_panel around a stack
of rows, and a stack closes up over the rows that don't show."""
import json, re, sys
from pathlib import Path
NS, COLS = "mcrpg_kitchen", 7
BOOK, OUT, SLOTS = 4, 53, 54   # the same numbers as SLOT in scripts/food/counter.js
# the furnace's own numbers: page 146, fold 4, counter 176, all 166 high; slots of 18 and 26. On the phone slots of 28 and 32
PAGE, SIZE = (146, 166), (176, 166)
TV = {"cell": 18, "item": 16, "big": 26, "in": [(37, 26), (55, 26), (37, 44), (55, 44)], "out": (113, 31), "arrow": (82, 37), "slot": "slot", "slot_out": "slot_out", "text": (74, 61, 104)}
PHONE = {"cell": 28, "item": 24, "big": 32, "in": [(0, 0), (28, 0), (0, 28), (28, 28)], "out": (120, 12), "arrow": (77, 21), "slot": "slot_phone", "slot_out": "slot_out_phone", "size": (152, 56), "text": (0, 62, 152)}
# everything is centered: 37 + (36 slots, 9, 22 arrow, 9, 26 meal) + 37 = 176, and all of it around y 44, halfway between the title and "Inventory" (0.40.0)
TV["head"], TV["filter"] = 9, (-9, 7); PHONE["grid"], PHONE["head"], PHONE["filter"] = (8, 28), 10, (-10, 8)
# the list: where, how big, and its scroll bar; a heading's height. 7 cells of 18 or 28 beside the bar
TV["list"], TV["bar"], TV["row"] = ((7, 24), (133, 136)), 5, 15; PHONE["list"], PHONE["bar"], PHONE["row"] = ((4, 28), (206, "100% - 33px")), 10, 20
# the tabs: a name, its title, a picture and how many dishes
TABS = [("all", "All", "textures/ui/category_icon_food", 50), ("handheld", "Handhelds", "textures/items/mcrpg_cheese_sandwich", 14), ("bowl", "Bowls", "textures/items/mcrpg_beef_stew", 13),
        ("plate", "Plates", "textures/items/mcrpg_chicken_dinner", 15), ("sweet", "Sweets", "textures/items/mcrpg_strawberry_tart", 8)]
LACK, LOCKED, HIDDEN, RESULT, REST = "§c§d", "§8§9", "§0§0", "§7§6", "§a§b"   # as in counter.js
# what the codes for the pictures without a slot stand for: a number, in two letters that no other code uses. Between two of them stands a §r
LETTERS = "ijmnpqstu"
tok = lambda n: f"§{LETTERS[n // 9]}§{LETTERS[n % 9]}"
SHOW, TWO, RED = tok(80), tok(79), tok(78)
GHOSTS, HINT, LEVEL = range(4, 8), 8, 9   # in whose names they stand: a place each, the pale meal, the level
def dishes():
    """[(dish, [what goes in])] out of scripts/food/meals.js, in the order of DISHES in scripts/food/kitchen.js."""
    js = (Path(__file__).resolve().parent / "../../behavior_pack/scripts/food/meals.js").read_text(encoding="utf-8"); name = dict(re.findall(r'(\w+) = "(mcrpg:\w+)"', js)); out = [("cheese", ["minecraft:milk_bucket"])]
    for line in re.findall(r'\bmeal\((".*?)\)', js):
        id, _, _, _, _, *needs = line.split(", "); ids = [x.strip('"') if x[0] == '"' else name[x] for x in needs if not x.isdigit()]; out.append((id.strip('"'), [x if ":" in x else "minecraft:" + x for x in ids]))
    return out
VAN = {"milk_bucket": "bucket_milk", "cooked_beef": "beef_cooked", "cooked_chicken": "chicken_cooked", "cooked_porkchop": "porkchop_cooked", "cocoa_beans": "dye_powder_brown", "pumpkin": "../blocks/pumpkin_side", "crimson_fungus": "../blocks/crimson_fungus"}
def texture_of(i): ns, n = i.split(":"); return f"textures/items/mcrpg_{n}" if ns == "mcrpg" else f"textures/items/{VAN.get(n, n)}".replace("items/../", "")
TL = {"anchor_from": "top_left", "anchor_to": "top_left"}
ALL = ["100%", "100%"]
ITEMS = {"binding_type": "collection_details", "binding_collection_name": "container_items"}
HOVER = {"binding_type": "collection", "binding_collection_name": "container_items", "binding_name": "#hover_text"}
def see(test): return {"binding_type": "view", "source_property_name": test, "target_property_name": "#visible"}
# ---- what a slot's name says. While the cursor picks something up or puts it down, the game empties the names of ALL slots for a moment (John's PS5, Dec 30),
# and what hangs on them blinks. So nothing reads a slot's name directly: data() keeps the last one, and lit(), dark() and cond() look there. Only for slots
# that always hold a picture: a slot that's really empty would keep saying what it held.
at = lambda i: f"mcrpg_at{i}"   # the control that keeps slot i's name
MARK = "§g§h"   # in the name of every picture of ours (GHOST in engine/config.js), so without it the names are hidden just now
def allof(parts):
    """Joined two by two: the game misreads "(a and b and c)" (tools/check_conditions.py)."""
    out = parts[0]
    for x in parts[1:]: out = f"({out} and {x})"
    return out
def has(tok, of="#hover_text"): return f"(not (({of} - '{tok}') = {of}))"
def hasnt(tok, of="#hover_text"): return f"(({of} - '{tok}') = {of})"
HIDDEN_NOW = hasnt(MARK)
def says(yes, no=()):
    """All of these codes and none of those: in the name now, or in the last one while the names are hidden. Never one code alone: the game gives nothing for
    "((not a) or (b and c))" (John's PS5, 0.66.0: no gear and no triggers on the Arcane Table), so MARK, which every picture's name has, goes with it."""
    if len(yes) + len(no) < 2 or not yes: yes = (MARK, *yes)
    now, last = (allof([*(has(t, of) for t in yes), *(hasnt(t, of) for t in no)]) for of in ("#hover_text", "#kept"))
    return f"({now} or ({HIDDEN_NOW} and {last}))"
def look(i, test): return [{**see(test), "source_control_name": at(i) if isinstance(i, int) else i}]
def cond(i, yes, no=()): return look(i, says(yes, no))
def lit(i, *codes): return cond(i, codes)
def dark(i, *codes): return cond(i, (), codes)
def seen(test, **parts):
    """Shows when `test` is true, which is about #names: each its own line, {name: (control, condition)}."""
    return {"property_bag": {f"#{n}": False for n in parts}, "bindings": [*({"binding_type": "view", "source_control_name": at(c) if isinstance(c, int) else c, "source_property_name": t, "target_property_name": f"#{n}"} for n, (c, t) in parts.items()), see(test)]}
def data(i):
    """Keeps slot i's last name in #kept: that line is only read when the panel shows or hides, and it shows for a moment whenever a new name is there (the HUD does
    the same with its title)."""
    return at_slot(f"data{i}", i, {f"{at(i)}@{NS}.keep": {}})
KEEP = {"type": "panel", "size": [0, 0], "property_bag": {"#hover_text": "", "#kept": ""}, "bindings": [ITEMS, HOVER,
    {**HOVER, "binding_name_override": "#kept", "binding_condition": "visibility_changed"}, see(f"((not (#hover_text = #kept)) and (not {HIDDEN_NOW}))")]}
def said(name, index, at_, size, color, align="left", layer=2, **k):
    """A slot's name as text: the one it has now, or the last one while the names are hidden."""
    line = lambda text, *b: {"type": "label", "text": text, "size": list(size), "offset": list(at_), **TL, "text_alignment": align, "color": color, "localize": False, "layer": layer, "bindings": list(b), **k}
    return {name: panel(ALL, at_slot("now", index, {"text": line("#hover_text", ITEMS, HOVER)}), {"last": line("#text", {"binding_type": "view", "source_control_name": at(index), "source_property_name": "#kept", "target_property_name": "#text"}, *look(index, HIDDEN_NOW))})}
def pic(t, at, size, layer, **k): return {"type": "image", "texture": t, "size": list(size), "offset": list(at), "layer": layer, **TL, **k}
def fill(t, layer, **k): return {"type": "image", "texture": t, "size": ALL, "layer": layer, **k}
def panel(size, *controls, **k): return {"type": "panel", "size": list(size), "controls": list(controls), **k}
def on(toggle, yes=True): return {"bindings": [{"binding_type": "view", "source_control_name": toggle, "source_property_name": "#toggle_state" if yes else "(not #toggle_state)", "target_property_name": "#visible"}]}
def slot(name, tpl, index, xy, size, ns=NS): return {name: {"type": "stack_panel", "size": [size, size] if isinstance(size, int) else size, "offset": list(xy), **TL, "collection_name": "container_items", "controls": [{f"item@{ns}.{tpl}": {"collection_index": index, "$from": at(index)}}]}}
def at_slot(name, index, *controls): return {name: {"type": "stack_panel", "size": ALL, **TL, "collection_name": "container_items", "controls": [{"at": {"type": "panel", "size": ALL, "collection_index": index, "controls": list(controls)}}]}}

def stack(size, *controls, way="vertical", **k): return {"type": "stack_panel", "orientation": way, "size": list(size), "controls": list(controls), **k}
def scroller(name, content, o):
    """The game's own scrolling panel for slots, with `content` in it. A finger drags it; a mouse and a controller have the bar."""
    xy, size = o["list"]; w = o["cell"] * COLS; phone = o["cell"] == 28
    return {f"{name}@common.container_scroll_panel": {"size": list(size), "offset": list(xy), **TL, "layer": 2, "$scrolling_content": content, "$show_background": False, "$scrolling_pane_size": ALL, "$scrolling_pane_size_touch": ALL, "$scroll_view_port_offset": [0, 0], "$scroll_view_port_offset_touch": [0, 0],
        "$scroll_view_port_size": ALL, "$scroll_view_port_size_touch": [w, "100%"], "$scroll_size": [o["bar"], "100%"], "$scroll_size_touch": [o["bar"], "100%"], "$scroll_bar_left_padding_size": [2, 0]}}
def machine(o):
    """The slots, the arrow and the meal, like the crafting table. The pale pictures are pale() and pale_out()."""
    s, it, big = o["cell"], o["item"], o["big"]; c = []; phone = "_phone" if s == 28 else ""; gap = (big - it) // 2
    for i, at_ in enumerate(o["in"]):
        inner = (at_[0] + 1, at_[1] + 1)
        c += [{f"cell{i}": pic("textures/ui/cell_image", at_, (s, s), 1)}, {f"ghost{i}": panel((s - 2, s - 2), {f"pale@{NS}.pale{i}": {}}, offset=list(inner), **TL)}, {f"veil{i}": pic("textures/spell_ui/kitchen/veil", inner, (s - 2, s - 2), 14)}, slot(f"in{i}", o["slot"], i, at_, s)]
    x, y = o["out"]
    c += [{"cell_out": pic("textures/ui/cell_image", (x, y), (big, big), 1)}, {"ghost_out": panel((it, it), {f"pale@{NS}.pale_out": {}}, offset=[x + gap, y + gap], **TL)}, {"veil_out": pic("textures/spell_ui/kitchen/veil", (x + 1, y + 1), (big - 2, big - 2), 14, bindings=dark(OUT, RESULT))}, slot("out", "result" + phone, OUT, (x, y), big)]
    ax, ay = o["arrow"]; return c + [{"arrow": pic("textures/ui/arrow_large", (ax, ay), (22, 15), 1)}]
def number(n): return {"n": {"type": "label", "text": str(n), "color": [1, 1, 1], "shadow": True, "localize": False, "layer": 9, "offset": [0, 1], "anchor_from": "bottom_right", "anchor_to": "bottom_right"}}
def pale(p):
    """Place p's pale picture: every ingredient there is lies here, and a code in slot GHOSTS[p]'s name says which one shows."""
    i = GHOSTS[p]; ids = list(dict.fromkeys(x for _, needs in dishes() for x in needs))
    return panel(ALL, {"lack": fill("textures/spell_ui/kitchen/lack", 2, bindings=lit(i, RED))}, {"lack_over": fill("textures/spell_ui/kitchen/lack", 8, alpha=0.55, bindings=lit(i, RED))}, {"two": panel(ALL, number(2), **{"bindings": lit(i, TWO), "layer": 1})},
        {"all": {"type": "panel", "size": ["100%", "100%"], "controls": [{f"i{k}": {"type": "image", "texture": texture_of(x), "size": ALL, "layer": 5, "bindings": lit(i, tok(k))}} for k, x in enumerate(ids)]}}, bindings=lit(i, SHOW))
def pale_out(): return panel(ALL, *[{f"d{k}": fill(f"textures/items/mcrpg_{x}", 5, bindings=lit(HINT, tok(k)))} for k, (x, _) in enumerate(dishes())], {"three": panel(ALL, number(3), bindings=lit(HINT, tok(0)))}, bindings=lit(HINT, SHOW))   # one milk makes three cheese
def words(o):
    x, y, w = o["text"]
    return {"words": panel((w, 10), *[{f"l{n}": {"type": "label", "text": f"§4Cooking level {n}", "size": ALL, "text_alignment": "center", "color": "$title_text_color", "localize": False, "layer": 2, "bindings": lit(LEVEL, tok(n))}} for n in range(1, 31)], **{"offset": [x, y], **TL, "bindings": lit(LEVEL, SHOW)})}
def label(name, index, at_, size, align): return said(name, index, at_, size, "$title_text_color", align)
KINDS = [(n, title, BOOK + sum(t[3] for t in TABS[1:i + 1]), count) for i, (n, title, _, count) in enumerate(TABS[1:])]   # each kind's first slot
def rows(o):
    """The whole list: a heading for each kind and its dishes under it, 7 in a row. The dishes you have something for stand first (counter.js), so when the button
    hides the rest there are no holes."""
    s, hh = o["cell"], o["row"]; phone = "_phone" if s == 28 else ""; out = []; off, keep = ("mcrpg_only", "(not #toggle_state)"), lambda i: (i, says((), [REST])); shows = "(#off or #keep)"   # like the game's own conditions
    for n, title, first, count in KINDS:
        part = [{"head": panel((s * COLS, hh + 2), {"text": {"type": "label", "text": title, "color": "$title_text_color", "localize": False, "layer": 2, "offset": [2, (hh - 8) // 2 + 1], **TL}}, **seen(f"(#all and {shows})", all=("mcrpg_kind_all", "#toggle_state"), off=off, keep=keep(first)))}]
        for r in range(0, count, COLS):
            cells = [{f"d{i}": panel((s, s), slot("cell", "dish" + phone, first + i, (0, 0), s), offset=[s * (i - r), 0], **TL, **seen(shows, off=off, keep=keep(first + i)))} for i in range(r, min(r + COLS, count))]
            part.append({f"row{r // COLS}": panel((s * COLS, s), *cells, **seen(shows, off=off, keep=keep(first + r)))})
        out.append({n: stack((s * COLS, "100%c"), *part, **seen("(#all or #mine)", all=("mcrpg_kind_all", "#toggle_state"), mine=(f"mcrpg_kind_{n}", "#toggle_state")))})
    return stack((s * COLS, "100%c"), *out)
def page(o, width):
    """The recipe list with the open tab's name and the button above it."""
    s = o["cell"]; phone = s == 28; fx, fy = o["filter"]; w = width - 46
    # the crafting table's "only what you can make" button, with its own pictures
    button = {"filter": panel((27, 15), {"toggle@common_toggles.switch_toggle": {"size": [27, 15], "$toggle_view_binding_name": "mcrpg_only", "$toggle_name": "mcrpg_kitchen_only", "$toggle_default_state": False, "$toggle_binding_type": "none", "$default_border_visible": False, "$hover_border_visible": False,
        **{f"${k}": f"textures/ui/craft_toggle_{v}" for k, v in (("default_texture", "off"), ("hover_texture", "on"), ("pressed_texture", "off_hover"), ("pressed_no_hover_texture", "on_hover"), ("unchecked_locked_texture", "off"), ("checked_locked_texture", "on"))}}}, offset=[fx, fy], layer=3, anchor_from="top_right", anchor_to="top_right")}
    return [*[{f"head_{n}": panel((w, 10), {"text": {"type": "label", "text": title, "size": ALL, "text_alignment": "left" if phone else "right", "color": "$title_text_color", "localize": False, "layer": 2}}, offset=[8, o["head"]], **TL, **on(f"mcrpg_kind_{n}"))} for n, title, *_ in TABS],
            button, scroller("list", f"{NS}.list" + ("_phone" if phone else ""), o)]
def radio(i, group): return {"$toggle_name": group, "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none"}
def book_tabs(top, group):
    """The five tabs, drawn like the game's. The one that's open lies over the page's edge, the others behind it."""
    w, h = (25, 27) if top else (35, 29); kind = "Top" if top else "Left"; first = "LeftMost" if top else "TopMost"; out = []; edge = lambda *more: panel(ALL, {"edge": fill("textures/ui/square_image_border_white", 1)}, *more)
    for i, (n, _, t, _) in enumerate(TABS):
        xy = (w * i, 0) if top else (0, h * i); end = first if i == 0 else ""; size = (13, 14) if "category" in t else (16, 16); mid = ((w - size[0]) // 2 - (0 if top else 2), (h - size[1]) // 2); me = f"mcrpg_kind_{n}"
        out.append({f"tab_{n}": panel((w, h), {"back": pic(f"textures/ui/Tab{kind}Back{end}", (0, 0), (w, h), 0, **on(me, False))}, {"front": pic(f"textures/ui/Tab{kind}Front{end}", (0, 0), (w, h), 6, **on(me))}, {"icon": pic(t, mid, size, 7)},
            {f"{me}@common.toggle": {"size": ALL, "layer": 10, **radio(i, group), "controls": [{"checked": panel(ALL)}, {"unchecked": panel(ALL)}, {"checked_hover": edge()}, {"unchecked_hover": edge()}, {"checked_locked": panel(ALL)}, {"unchecked_locked": panel(ALL)}, {"checked_locked_hover": panel(ALL)}, {"unchecked_locked_hover": panel(ALL)}]}},
            offset=list(xy), **TL)})
    return out

def button(looks):
    """Takes a quick move from whatever a player presses with. looks: how it is, with the cursor on it, and pressed."""
    press = [{"from_button_id": f"button.{b}", "to_button_id": "button.container_auto_place", "mapping_type": "pressed"} for b in ("menu_select", "menu_ok", "menu_secondary_select", "controller_select", "controller_secondary_select", "menu_auto_place")]
    press.append({"from_button_id": "button.controller_back", "to_button_id": "button.container_auto_place", "mapping_type": "pressed", "ignored": "(not $is_ps4)"})
    return {"type": "button", "size": ALL, "focus_enabled": True, "focus_magnet_enabled": True, "sound_name": "random.click", "sound_volume": 1.0, "sound_pitch": 1.0, "default_control": "default", "hover_control": "hover", "pressed_control": "pressed", "bindings": [ITEMS], "button_mappings": press,
        "controls": [{k: v} for k, v in zip(("default", "hover", "pressed"), looks)]}
def build():
    edge = lambda: {"edge": fill("textures/ui/square_image_border_white", 1)}
    def dish(s, item): return panel((s, s), {"cell": fill("textures/ui/cell_image_normal", 1)}, {"lack": fill("textures/ui/cell_image_red", 2, bindings=lit("$from", LACK))}, {"locked": fill("textures/ui/cell_image_darkgrey", 2, bindings=lit("$from", LOCKED))},
        {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"dim": {"type": "image", "texture": "textures/ui/Black", "alpha": 0.5, "size": [s - 2, s - 2], "layer": 14, "bindings": lit("$from", LOCKED)}},
        {"lock": {"type": "image", "texture": "textures/ui/lock", "size": [8, 8], "offset": [-1, -1], "anchor_from": "bottom_right", "anchor_to": "bottom_right", "layer": 15, "bindings": lit("$from", LOCKED)}},
        {f"press@{NS}.press": {"layer": 20, "$tip": True}}, **{"$item_collection_name": "container_items", "bindings": dark("$from", HIDDEN)})
    # the number on a picture: the game reads the label's "ignored" before its own variables, so $stack_count_required has to sit on the panel around it (0.43.1, tools/check_vars.py)
    counted = {"$item_collection_name": "container_items", "$stack_count_required": True}
    def result(s, item): return panel((s, s), {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}, {f"press@{NS}.press": {"layer": 20, "$tip": True}}, **{**counted, "bindings": lit("$from", RESULT)})
    def ghost(s, item): return panel((s, s), {"lack": fill("textures/spell_ui/kitchen/lack", 2, bindings=lit("$from", LACK))}, {"lack_over": fill("textures/spell_ui/kitchen/lack", 8, alpha=0.55, bindings=lit("$from", LACK))}, {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}, **counted)
    # the phone's bag is one more tab
    bag_tab = {"tab_bag@common_tabs.pocket_left_tab_v2": {"$tab_view_binding_name": "mcrpg_side_bag", "$tab_icon": f"{NS}.icon_bag", **radio(len(TABS), "mcrpg_kitchen_side"), "$toggle_focus_enabled": False, "$is_bottom_most_tab": True}}
    icons = {"icon_bag": {"type": "image", "texture": "textures/ui/inventory_icon", "size": [19, 13], "layer": 1}}
    layout = lambda name, base, i: {f"{name}@common.{base}": {"$toggle_name": "mcrpg_kitchen_layout", "$toggle_view_binding_name": f"mcrpg_{name}", "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none"}}
    wide = lambda w: {"gap%d" % w: {"type": "panel", "size": [w, 0]}}
    DATA = [data(i) for i in range(BOOK, SLOTS)]
    # ---- TV and computer: furnace.screen_stack_panel
    book = {"book@common.root_panel": {"size": list(PAGE), "controls": [
        {"tabs": panel(ALL, *book_tabs(True, "mcrpg_kitchen_kind"), **{**TL, "offset": [0, -23]})},
        {"bg@common.common_panel": {"$show_close_button": False, "layer": 3}}, {"inside": panel(ALL, *page(TV, PAGE[0]), layer=8)}], **on("mcrpg_book")}}
    counter = {"counter@common.root_panel": {"size": list(SIZE), "layer": 1, "controls": [{"common_panel@common.common_panel": {"$show_close_button": False}}, {"inside": panel(ALL,
        {"title": {"type": "label", "text": "Kitchen Counter", "color": "$title_text_color", "localize": False, "layer": 2, "anchor_from": "top_middle", "anchor_to": "top_middle", "offset": [0, 5]}}, *DATA, {"machine": panel(ALL, *machine(TV), words(TV))},
        {"inventory_panel_bottom_half_with_label@common.inventory_panel_bottom_half_with_label": {}}, {"hotbar_grid@common.hotbar_grid_template": {}}, {"inventory_take_progress_icon_button@common.inventory_take_progress_icon_button": {}}, layer=5)},
        {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}]}}
    toolbar = {"toolbar_anchor": {"type": "panel", "size": [0, 0], "inherit_max_sibling_height": True, "controls": [{"toolbar@common.root_panel": {"size": [84, 20], "anchor_from": "top_right", "anchor_to": "bottom_right", "controls": [
        {"back@common.toolbar_background_image": {"size": [84, 28], "offset": [0, -3], "anchor_from": "top_right", "anchor_to": "top_right"}},
        {"row": {"type": "stack_panel", "orientation": "horizontal", "size": [84, 20], "layer": 2, "controls": [wide(8), {"a": panel((25, 20), layout("book", "recipe_book_layout_toggle", 0))}, wide(1), {"b": panel((25, 20), layout("shut", "survival_layout_toggle", 1))}, wide(4), {"x": panel((15, 20), {"close@common.light_close_button": {"offset": [0, 0], "anchor_from": "center", "anchor_to": "center"}})}, wide(6)]}}]}}]}}
    tv = panel(ALL, {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%c", "100%cm"], "controls": [book, {"center_fold@common.center_fold": on("mcrpg_book")}, counter, toolbar]}},
        {"container_gamepad_helpers@common.container_gamepad_helpers": {}}, {"selected_item_details_factory@common.selected_item_details_factory": {}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    # ---- phone: furnace_pocket.furnace_panel. Tabs on the left, the page or your bag beside them, the counter on the right, the hotbar below
    left = {"left_tabs": panel((31, "100%"), {"ours": panel(("100%", 29 * len(TABS)), *book_tabs(False, "mcrpg_kitchen_side"), **TL)}, {"hold_bag": panel(("100% + 4px", 29), bag_tab, anchor_from="bottom_left", anchor_to="bottom_left")}, layer=4)}
    bag = {"page_bag": panel(ALL, {"title": {"type": "label", "text": "container.inventory", "color": "$title_text_color", "size": [120, 10], "offset": [8, PHONE["head"]], **TL, "layer": 2}},
        {"grid": {"type": "grid", "size": [196, 112], "grid_dimensions": [7, 4], "maximum_grid_items": 27, "offset": list(PHONE["grid"]), **TL, "collection_name": "inventory_items", "grid_item_template": "common.pocket_ui_container_item", "$item_collection_name": "inventory_items", "layer": 2}}, **on("mcrpg_side_bag"))}
    paper = {"page": {"type": "panel", "size": ["fill", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0)}, {"dishes": panel(ALL, *page(PHONE, 206), **on("mcrpg_side_bag", False))}, bag]}}
    right = {"cook": {"type": "panel", "size": ["50% - 31px", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0, offset=["1px", 0])}, {"title": {"type": "label", "text": "Kitchen Counter", "color": "$pocket_title_text_color", "localize": False, "layer": 3, "anchor_from": "top_middle", "anchor_to": "top_middle", "offset": [0, 9]}},
        *DATA, {"machine": panel(PHONE["size"], *machine(PHONE), words(PHONE), offset=[0, 4], layer=2)}]}}
    close = {"right_tabs": panel((31, "100%"), {"close": {"type": "image", "texture": "textures/ui/TabRightBackTopMost", "size": ["100% + 4px", 29], "anchor_from": "top_right", "anchor_to": "top_right", "controls": [{"close_button@common.light_close_button": {"anchor_from": "center", "anchor_to": "center", "offset": [0, 0], "layer": 2}}]}}, layer=2)}
    fold = {"fold": panel((4, "100%"), {"center_bg": {"type": "image", "texture": "textures/ui/recipe_back_panel", "size": [12, "100% - 4px"]}})}
    phone = panel(ALL, {"root_panel@common.root_panel": {"layer": 1, **TL, "offset": ["33px", "2px"], "size": ["100% - 66px", "100% - 38px"]}}, {"container_gamepad_helpers_pocket@common.container_gamepad_helpers_pocket": {}}, {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}},
        {"hold_icon@common.inventory_take_progress_icon_button": {}}, {"all": {"type": "stack_panel", "orientation": "vertical", "size": ["100% - 4px", "100%"], "controls": [{"top": {"type": "panel", "size": ["100%", "2px"]}},
            {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%", "fill"], "controls": [left, paper, fold, right, close]}},
            {"hotbar_section_panel@common.drop_item_panel": {"size": ["100%", "100%c"], "controls": [{"hotbar@common.pocket_hotbar_panel": {"anchor_from": "center", "anchor_to": "center", "layer": 2}}]}}]}},
        {"selected_item_details_factory@common.selected_item_details_factory": {"$offset": [0, "-37px"]}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {"$offset": [0, "85%"]}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    return {"namespace": NS, "keep": KEEP,
        # the slots you use: the game's own, with only its "picked" frame behind them, so the pale pictures can show
        "picked": {"type": "panel", "controls": [{"cell_image_selected@common.cell_image_selected": {"visible": False, "bindings": [{"binding_name": "#is_selected_slot", "binding_name_override": "#visible", "binding_type": "collection", "binding_collection_name": "$item_collection_name"}]}}]},
        "slot@common.container_item": {"$item_collection_name": "container_items", "$background_images": f"{NS}.picked", "layer": 20}, f"slot_out@{NS}.slot": {"size": [26, 26], "$cell_image_size": [26, 26]},
        "slot_phone@common.pocket_ui_container_item": {"$item_collection_name": "container_items", "$background_images": f"{NS}.picked", "layer": 20}, f"slot_out_phone@{NS}.slot_phone": {"size": [32, 32], "$cell_image_size": [32, 32]},
        # pictures nobody can press, and the ones in the book, which only take a quick move
        "ghost": ghost(16, 16), "ghost_phone": ghost(26, 24), "result": result(26, 16), "result_phone": result(32, 24), "dish": dish(18, 16), "dish_phone": dish(28, 24), **{f"pale{p}": pale(p) for p in range(4)}, "pale_out": pale_out(), "list": rows(TV), "list_phone": rows(PHONE),
        "press": button([panel(ALL), panel(ALL, edge(), {"tip@common.hover_text": {"layer": 29, "ignored": "(not $tip)", "bindings": [HOVER]}}), panel(ALL, edge(), {"shade": fill("textures/ui/Black", 2, alpha=0.3)})]),
        **icons, "tv": tv, "phone": phone}
def hook(ui, title, tv, phone):
    """Give the containers with this title their own screen. Every block with slots shares ui/data_driven_container_screen.json: a second screen calls this
    too, and the lines of the others stay."""
    p = ui / "data_driven_container_screen.json"; d = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"screen": {"$mcrpg_title|default": "$container_title", "modifications": [{"array_name": "variables", "operation": "insert_back", "value": []}]}}
    v = d["screen"]["modifications"][0]["value"]; v[:] = [x for x in v if f"'{title}'" not in x["requires"]]
    for kind, content in (("$desktop_screen", tv), ("$pocket_screen", phone)):
        v.append({"requires": f"(($mcrpg_title = '{title}') and {kind})", "$screen_content": content, "$screen_bg_content": "common.screen_background", "$screen_background_alpha": 0.4})
    save(p, d)
def save(p, d): plain(d); p.write_text(show(d) + "\n", encoding="utf-8")
def show(v, d=0):
    if isinstance(v, (dict, list)) and len(json.dumps(v)) > 200:
        a, z = "{}" if isinstance(v, dict) else "[]"; kids = [json.dumps(k) + ": " + show(x, d + 1) for k, x in v.items()] if isinstance(v, dict) else [show(x, d + 1) for x in v]
        return a + "\n" + ",\n".join(" " * (d + 1) + k for k in kids) + "\n" + " " * d + z
    return json.dumps(v)
def plain(o):       # no variable may stand inside a list: the game drops the whole list then (0.25.2)
    for v in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()):
        assert not (isinstance(o, list) and isinstance(v, str) and "$" in v), o; plain(v)
if __name__ == "__main__":
    ui = Path(sys.argv[1]) / "ui"
    save(ui / "kitchen.json", build()); hook(ui, "Kitchen Counter", f"{NS}.tv", f"{NS}.phone")
    p = ui / "_ui_defs.json"; d = json.loads(p.read_text()); "ui/kitchen.json" in d["ui_defs"] or d["ui_defs"].append("ui/kitchen.json"); p.write_text(json.dumps(d, indent=2) + "\n")
