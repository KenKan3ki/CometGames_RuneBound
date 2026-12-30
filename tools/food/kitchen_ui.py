"""Runebound 0.31.0: the Kitchen Counter's screen, the game's crafting table with four slots (until 0.40.0: a furnace).   python3 kitchen_ui.py RESOURCE_PACK

The counter is a block with its own container (Minecraft 26.70), so the game opens a real chest screen for it and moves the items itself. We only
draw it: ui/data_driven_container_screen.json swaps the game's grid for ui/kitchen.json when the container's title is ours. The sizes, tabs, buttons and
pictures are the ones in the game's inventory_screen.json (crafting), furnace_screen.json (TV, computer) and furnace_screen_pocket.json (phone), named by path and never copied.
Slots (the same numbers as SLOT in scripts/food/counter.js):
  0-3 what goes in   4 a picture of the meal, a press makes it   5-8 pale pictures of what still has to go in   9 not used (the furnace's arrow)   10 one short red line ("Cooking level 30")
  11-38 a page of the recipe book, one dish in each   39 a pale picture of what comes out   40 the button that shows only the dishes you have an ingredient of
  41-45 the book's tabs   46-47 the arrows that turn its page   48 "2/2"   49 the open tab's name
Only 0-4, the book and its buttons can be pressed. A press on the meal or in the book is a quick move (button.container_auto_place): the one thing a finger, a mouse and
a controller can all do to a slot at once. The picture lands in the player's bag, where counter.js takes it away and knows which one it was. Until 0.35.0
every dish had its own slot and the tabs only changed the player's own screen; a container has 54 slots at most, so the script turns the pages now. If the game ever ignores our file, it shows the same slots as a plain chest and cooking still works."""
import json, sys
from pathlib import Path
NS, PER_PAGE, COLS = "mcrpg_kitchen", 28, 7
BOOK, RESULT, FILTER, TAB_SLOTS, PREV, NEXT, PAGE_NO, HEAD, SLOTS = 11, 39, 40, range(41, 46), 46, 47, 48, 49, 50   # the same numbers as SLOT in scripts/food/counter.js
# the furnace's own numbers: page 146, fold 4, counter 176, all 166 high; slots of 18 and 26. On the phone slots of 28 and 32
PAGE, SIZE = (146, 166), (176, 166)
TV = {"cell": 18, "item": 16, "big": 26, "in": [(37, 26), (55, 26), (37, 44), (55, 44)], "out": (113, 31), "arrow": (82, 37), "slot": "slot", "slot_out": "slot_out", "text": (74, 61, 104)}
PHONE = {"cell": 28, "item": 24, "big": 32, "in": [(0, 0), (28, 0), (0, 28), (28, 28)], "out": (120, 12), "arrow": (77, 21), "slot": "slot_phone", "slot_out": "slot_out_phone", "size": (152, 56), "text": (0, 62, 152)}
# everything is centered: 37 + (36 slots, 9, 22 arrow, 9, 26 meal) + 37 = 176, and all of it around y 44, halfway between the title and "Inventory" (0.40.0)
TV["grid"], TV["head"], TV["filter"] = (10, 26), 9, (-9, 7); PHONE["grid"], PHONE["head"], PHONE["filter"] = (8, 28), 10, (-10, 8)
TV["turn"], PHONE["turn"] = (10, 140, 126), (8, 146, 196)   # the arrows that turn the page: where, and how wide the row is
# the tabs: a name, its title and a picture. A press on one is heard by counter.js, which fills the page again (0.35.0)
TABS = [("all", "All", "textures/ui/category_icon_food"), ("handheld", "Handhelds", "textures/items/mcrpg_cheese_sandwich"), ("bowl", "Bowls", "textures/items/mcrpg_beef_stew"),
        ("plate", "Plates", "textures/items/mcrpg_chicken_dinner"), ("sweet", "Sweets", "textures/items/mcrpg_strawberry_tart")]
LACK, LOCKED, HIDDEN, CHOSEN = "§c§d", "§8§9", "§0§0", "§a§b"
TL = {"anchor_from": "top_left", "anchor_to": "top_left"}
ALL = ["100%", "100%"]
ITEMS = {"binding_type": "collection_details", "binding_collection_name": "container_items"}
HOVER = {"binding_type": "collection", "binding_collection_name": "container_items", "binding_name": "#hover_text"}
def see(test): return {"binding_type": "view", "source_property_name": test, "target_property_name": "#visible"}
def has(tok): return f"(not ((#hover_text - '{tok}') = #hover_text))"
def lit(tok): return [ITEMS, HOVER, see(has(tok))]
def pic(t, at, size, layer, **k): return {"type": "image", "texture": t, "size": list(size), "offset": list(at), "layer": layer, **TL, **k}
def fill(t, layer, **k): return {"type": "image", "texture": t, "size": ALL, "layer": layer, **k}
def panel(size, *controls, **k): return {"type": "panel", "size": list(size), "controls": list(controls), **k}
def on(toggle, yes=True): return {"bindings": [{"binding_type": "view", "source_control_name": toggle, "source_property_name": "#toggle_state" if yes else "(not #toggle_state)", "target_property_name": "#visible"}]}
def slot(name, tpl, index, at, size): return {name: {"type": "stack_panel", "size": [size, size] if isinstance(size, int) else size, "offset": list(at), **TL, "collection_name": "container_items", "controls": [{f"item@{NS}.{tpl}": {"collection_index": index}}]}}
def at_slot(name, index, *controls): return {name: {"type": "stack_panel", "size": ALL, **TL, "collection_name": "container_items", "controls": [{"at": {"type": "panel", "size": ALL, "collection_index": index, "controls": list(controls)}}]}}

def machine(o):
    """The slots, the arrow and the meal, like the crafting table."""
    s, it, big = o["cell"], o["item"], o["big"]; c = []; phone = "_phone" if s == 28 else ""; pad = (s - it) // 2; gap = (big - it) // 2
    for i, at in enumerate(o["in"]):
        c += [{f"cell{i}": pic("textures/ui/cell_image", at, (s, s), 1)}, slot(f"ghost{i}", "ghost" + phone, 5 + i, (at[0] + 1, at[1] + 1), s - 2), {f"veil{i}": pic("textures/spell_ui/kitchen/veil", (at[0] + 1, at[1] + 1), (s - 2, s - 2), 14)}, slot(f"in{i}", o["slot"], i, at, s)]
    x, y = o["out"]
    c += [{"cell_out": pic("textures/ui/cell_image", (x, y), (big, big), 1)}, slot("ghost_out", "ghost" + phone, RESULT, (x + gap - pad + 1, y + gap - pad + 1), s - 2), {"veil_out": pic("textures/spell_ui/kitchen/veil", (x + 1, y + 1), (big - 2, big - 2), 14)}, slot("out", "result" + phone, 4, (x, y), big)]
    ax, ay = o["arrow"]; return c + [{"arrow": pic("textures/ui/arrow_large", (ax, ay), (22, 15), 1)}]
def words(o): x, y, w = o["text"]; return at_slot("words", 10, {"text": {"type": "label", "text": "#hover_text", "size": [w, 10], "offset": [x, y], **TL, "text_alignment": "center", "color": "$title_text_color", "localize": False, "layer": 2, "bindings": [ITEMS, HOVER]}})
def label(name, index, at, size, align): return at_slot(name, index, {"text": {"type": "label", "text": "#hover_text", "size": list(size), "offset": list(at), **TL, "text_alignment": align, "color": "$title_text_color", "localize": False, "layer": 2, "bindings": [ITEMS, HOVER]}})
def page(o, width):
    """The recipe book: 28 dishes to a page, 7 in a row. Under them the arrows, when there's more than one page."""
    s = o["cell"]; phone = "_phone" if s == 28 else ""; gx, gy = o["grid"]; tx, ty, tw = o["turn"]
    button = slot("filter", "filter", FILTER, o["filter"], [27, 15]); button["filter"] |= {"anchor_from": "top_right", "anchor_to": "top_right"}
    return [label("head", HEAD, (8, o["head"]), (width - 46, 10), "left" if phone else "right"), button, *[slot(f"d{i}", "dish" + phone, BOOK + i, (gx + s * (i % COLS), gy + s * (i // COLS)), s) for i in range(PER_PAGE)],
            slot("prev", "prev" + phone, PREV, (tx, ty), s), slot("next", "next" + phone, NEXT, (tx + tw - s, ty), s), label("page_no", PAGE_NO, (tx, ty + (s - 8) // 2), (tw, 10), "center")]
def book_tabs(top):
    """The five tabs, drawn like the game's. The one that's open lies over the page's edge, the others behind it."""
    w, h = (25, 27) if top else (35, 29); kind = "Top" if top else "Left"; first = "LeftMost" if top else "TopMost"; out = []
    for i, (n, _, t) in enumerate(TABS):
        at = (w * i, 0) if top else (0, h * i); end = first if i == 0 else ""; size = (13, 14) if "category" in t else (16, 16); mid = (at[0] + (w - size[0]) // 2 - (0 if top else 2), at[1] + (h - size[1]) // 2)
        out.append(at_slot(f"tab_{n}", TAB_SLOTS[i], {"back": pic(f"textures/ui/Tab{kind}Back{end}", at, (w, h), 0, bindings=[ITEMS, HOVER, see(f"((#hover_text - '{CHOSEN}') = #hover_text)")])}, {"front": pic(f"textures/ui/Tab{kind}Front{end}", at, (w, h), 6, bindings=lit(CHOSEN))},
            {"icon": pic(t, mid, size, 7)}, {"hit": panel((w, h), {f"press@{NS}.press": {"$tip": True}}, offset=list(at), layer=10, **TL)}))
    return out

def build():
    press = [{"from_button_id": f"button.{b}", "to_button_id": "button.container_auto_place", "mapping_type": "pressed"} for b in ("menu_select", "menu_ok", "menu_secondary_select", "controller_select", "controller_secondary_select", "menu_auto_place")]
    press.append({"from_button_id": "button.controller_back", "to_button_id": "button.container_auto_place", "mapping_type": "pressed", "ignored": "(not $is_ps4)"})
    edge = lambda: {"edge": fill("textures/ui/square_image_border_white", 1)}
    def dish(s, item): return panel((s, s), {"cell": fill("textures/ui/cell_image_normal", 1)}, {"lack": fill("textures/ui/cell_image_red", 2, bindings=lit(LACK))}, {"locked": fill("textures/ui/cell_image_darkgrey", 2, bindings=lit(LOCKED))},
        {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"dim": {"type": "image", "texture": "textures/ui/Black", "alpha": 0.5, "size": [s - 2, s - 2], "layer": 14, "bindings": lit(LOCKED)}},
        {"lock": {"type": "image", "texture": "textures/ui/lock", "size": [8, 8], "offset": [-1, -1], "anchor_from": "bottom_right", "anchor_to": "bottom_right", "layer": 15, "bindings": lit(LOCKED)}},
        {f"press@{NS}.press": {"layer": 20, "$tip": True}}, **{"$item_collection_name": "container_items", "bindings": [ITEMS, HOVER, see(f"((#hover_text - '{HIDDEN}') = #hover_text)")]})
    def arrow(phone, name): s, k = (28, 16) if phone else (18, 8); return panel((s, s), {"cell": fill("textures/ui/cell_image_normal", 1)}, {"face": {"type": "image", "texture": f"textures/ui/{'arrowLeft' if name == 'prev' else 'arrowRight'}", "size": [k, k], "layer": 2}}, {f"press@{NS}.press": {"layer": 20, "$tip": False}},
        **{"$item_collection_name": "container_items", "bindings": [ITEMS, HOVER, see(f"((#hover_text - '{HIDDEN}') = #hover_text)")]})
    # the number on a picture: the game reads the label's "ignored" before its own variables, so $stack_count_required has to sit on the panel around it (0.43.1, tools/check_vars.py)
    counted = {"$item_collection_name": "container_items", "$stack_count_required": True}
    def result(s, item): return panel((s, s), {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}, {f"press@{NS}.press": {"layer": 20, "$tip": True}}, **{**counted, "bindings": [ITEMS, HOVER, see(f"((#hover_text - '{HIDDEN}') = #hover_text)")]})
    def ghost(s, item): return panel((s, s), {"lack": fill("textures/spell_ui/kitchen/lack", 2, bindings=lit(LACK))}, {"lack_over": fill("textures/spell_ui/kitchen/lack", 8, alpha=0.55, bindings=lit(LACK))}, {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}, **counted)
    # the phone's bag tab only changes your own screen; while it's open, one tab leads back to the book
    def side(name, i, **k): return {f"tab_{name}@common_tabs.pocket_left_tab_v2": {"$tab_view_binding_name": f"mcrpg_side_{name}", "$tab_icon": f"{NS}.icon_{name}", "$toggle_name": "mcrpg_kitchen_side", "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none", "$toggle_focus_enabled": False, **k}}
    icons = {"icon_book": {"type": "image", "texture": TABS[0][2], "size": [13, 14], "layer": 1}, "icon_bag": {"type": "image", "texture": "textures/ui/inventory_icon", "size": [19, 13], "layer": 1}}
    layout = lambda name, base, i: {f"{name}@common.{base}": {"$toggle_name": "mcrpg_kitchen_layout", "$toggle_view_binding_name": f"mcrpg_{name}", "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none"}}
    wide = lambda w: {"gap%d" % w: {"type": "panel", "size": [w, 0]}}
    # ---- TV and computer: furnace.screen_stack_panel
    book = {"book@common.root_panel": {"size": list(PAGE), "controls": [
        {"tabs": panel(ALL, *book_tabs(True), **{**TL, "offset": [0, -23]})},
        {"bg@common.common_panel": {"$show_close_button": False, "layer": 3}}, {"inside": panel(ALL, *page(TV, PAGE[0]), layer=8)}], **on("mcrpg_book")}}
    counter = {"counter@common.root_panel": {"size": list(SIZE), "layer": 1, "controls": [{"common_panel@common.common_panel": {"$show_close_button": False}}, {"inside": panel(ALL,
        {"title": {"type": "label", "text": "Kitchen Counter", "color": "$title_text_color", "localize": False, "layer": 2, "anchor_from": "top_middle", "anchor_to": "top_middle", "offset": [0, 5]}}, {"machine": panel(ALL, *machine(TV), words(TV))},
        {"inventory_panel_bottom_half_with_label@common.inventory_panel_bottom_half_with_label": {}}, {"hotbar_grid@common.hotbar_grid_template": {}}, {"inventory_take_progress_icon_button@common.inventory_take_progress_icon_button": {}}, layer=5)},
        {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}]}}
    toolbar = {"toolbar_anchor": {"type": "panel", "size": [0, 0], "inherit_max_sibling_height": True, "controls": [{"toolbar@common.root_panel": {"size": [84, 20], "anchor_from": "top_right", "anchor_to": "bottom_right", "controls": [
        {"back@common.toolbar_background_image": {"size": [84, 28], "offset": [0, -3], "anchor_from": "top_right", "anchor_to": "top_right"}},
        {"row": {"type": "stack_panel", "orientation": "horizontal", "size": [84, 20], "layer": 2, "controls": [wide(8), {"a": panel((25, 20), layout("book", "recipe_book_layout_toggle", 0))}, wide(1), {"b": panel((25, 20), layout("shut", "survival_layout_toggle", 1))}, wide(4), {"x": panel((15, 20), {"close@common.light_close_button": {"offset": [0, 0], "anchor_from": "center", "anchor_to": "center"}})}, wide(6)]}}]}}]}}
    tv = panel(ALL, {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%c", "100%cm"], "controls": [book, {"center_fold@common.center_fold": on("mcrpg_book")}, counter, toolbar]}},
        {"container_gamepad_helpers@common.container_gamepad_helpers": {}}, {"selected_item_details_factory@common.selected_item_details_factory": {}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    # ---- phone: furnace_pocket.furnace_panel. Tabs on the left, the page or your bag beside them, the counter on the right, the hotbar below
    left = {"left_tabs": panel((31, "100%"), {"ours": panel(("100%", 29 * len(TABS)), *book_tabs(False), **{**TL, **on("mcrpg_side_bag", False)})}, {"column": {"type": "stack_panel", "orientation": "vertical", "size": ["100% + 4px", "100%"], **TL, "controls": [
        {"hold_book": panel(("100%", 29), {"shown": panel(ALL, side("book", 0, **{"$is_top_most_tab": True}), **on("mcrpg_side_bag"))})}, {"space": panel(("100%", "fill"))}, {"hold_bag": panel(("100%", 29), side("bag", 1, **{"$is_bottom_most_tab": True}))}]}}, layer=4)}
    bag = {"page_bag": panel(ALL, {"title": {"type": "label", "text": "container.inventory", "color": "$title_text_color", "size": [120, 10], "offset": [8, PHONE["head"]], **TL, "layer": 2}},
        {"grid": {"type": "grid", "size": [196, 112], "grid_dimensions": [7, 4], "maximum_grid_items": 27, "offset": list(PHONE["grid"]), **TL, "collection_name": "inventory_items", "grid_item_template": "common.pocket_ui_container_item", "$item_collection_name": "inventory_items", "layer": 2}}, **on("mcrpg_side_bag"))}
    paper = {"page": {"type": "panel", "size": ["fill", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0)}, {"dishes": panel(ALL, *page(PHONE, 206), **on("mcrpg_side_bag", False))}, bag]}}
    right = {"cook": {"type": "panel", "size": ["50% - 31px", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0, offset=["1px", 0])}, {"title": {"type": "label", "text": "Kitchen Counter", "color": "$pocket_title_text_color", "localize": False, "layer": 3, "anchor_from": "top_middle", "anchor_to": "top_middle", "offset": [0, 9]}},
        {"machine": panel(PHONE["size"], *machine(PHONE), words(PHONE), offset=[0, 4], layer=2)}]}}
    close = {"right_tabs": panel((31, "100%"), {"close": {"type": "image", "texture": "textures/ui/TabRightBackTopMost", "size": ["100% + 4px", 29], "anchor_from": "top_right", "anchor_to": "top_right", "controls": [{"close_button@common.light_close_button": {"anchor_from": "center", "anchor_to": "center", "offset": [0, 0], "layer": 2}}]}}, layer=2)}
    fold = {"fold": panel((4, "100%"), {"center_bg": {"type": "image", "texture": "textures/ui/recipe_back_panel", "size": [12, "100% - 4px"]}})}
    phone = panel(ALL, {"root_panel@common.root_panel": {"layer": 1, **TL, "offset": ["33px", "2px"], "size": ["100% - 66px", "100% - 38px"]}}, {"container_gamepad_helpers_pocket@common.container_gamepad_helpers_pocket": {}}, {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}},
        {"hold_icon@common.inventory_take_progress_icon_button": {}}, {"all": {"type": "stack_panel", "orientation": "vertical", "size": ["100% - 4px", "100%"], "controls": [{"top": {"type": "panel", "size": ["100%", "2px"]}},
            {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%", "fill"], "controls": [left, paper, fold, right, close]}},
            {"hotbar_section_panel@common.drop_item_panel": {"size": ["100%", "100%c"], "controls": [{"hotbar@common.pocket_hotbar_panel": {"anchor_from": "center", "anchor_to": "center", "layer": 2}}]}}]}},
        {"selected_item_details_factory@common.selected_item_details_factory": {"$offset": [0, "-37px"]}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {"$offset": [0, "85%"]}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    return {"namespace": NS,
        # the slots you use: the game's own, with only its "picked" frame behind them, so the pale pictures can show
        "picked": {"type": "panel", "controls": [{"cell_image_selected@common.cell_image_selected": {"visible": False, "bindings": [{"binding_name": "#is_selected_slot", "binding_name_override": "#visible", "binding_type": "collection", "binding_collection_name": "$item_collection_name"}]}}]},
        "slot@common.container_item": {"$item_collection_name": "container_items", "$background_images": f"{NS}.picked", "layer": 20}, f"slot_out@{NS}.slot": {"size": [26, 26], "$cell_image_size": [26, 26]},
        "slot_phone@common.pocket_ui_container_item": {"$item_collection_name": "container_items", "$background_images": f"{NS}.picked", "layer": 20}, f"slot_out_phone@{NS}.slot_phone": {"size": [32, 32], "$cell_image_size": [32, 32]},
        # pictures nobody can press, and the ones in the book, which only take a quick move
        "ghost": ghost(16, 16), "ghost_phone": ghost(26, 24), "result": result(26, 16), "result_phone": result(32, 24), "dish": dish(18, 16), "dish_phone": dish(28, 24), **{f"{n}{'_phone' if p else ''}": arrow(p, n) for n in ("prev", "next") for p in (False, True)},
        "press": {"type": "button", "size": ALL, "focus_enabled": True, "focus_magnet_enabled": True, "sound_name": "random.click", "sound_volume": 1.0, "sound_pitch": 1.0, "default_control": "default", "hover_control": "hover", "pressed_control": "pressed", "bindings": [ITEMS], "button_mappings": press,
            "controls": [{"default": panel(ALL)}, {"hover": panel(ALL, edge(), {"tip@common.hover_text": {"layer": 29, "ignored": "(not $tip)", "bindings": [HOVER]}})}, {"pressed": panel(ALL, edge(), {"shade": fill("textures/ui/Black", 2, alpha=0.3)})}]},
        # the crafting table's "only what you can make" button, with its own two pictures. The script keeps it, because it sorts the book again
        "filter": panel((27, 15), {"off": fill("textures/ui/craft_toggle_off", 1, bindings=lit("{off}"))}, {"on": fill("textures/ui/craft_toggle_on", 1, bindings=lit("{on}"))}, {f"press@{NS}.press": {"layer": 20, "$tip": False}}),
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
