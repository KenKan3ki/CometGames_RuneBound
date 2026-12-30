"""The Scribing Desk's screen, the game's crafting table with a book of your skills (0.32.0; like the vanilla one since 0.41.0).   python3 desk_ui.py RESOURCE_PACK

It's a container block like the Kitchen Counter: tools/food/kitchen_ui.py explains how that works, and its slots, pictures, buttons and scrolling list are used
here by name (mcrpg_kitchen.*). Slots (the same numbers as SLOT in scripts/skills/scribing_desk.js):
  0-8 what goes in   9 the scroll: a press writes it, or it's pale and shows what you picked   10-15 pale pictures of what still has to go in, for the first six
  slots (no recipe takes more); the last one's name is the red line ("Scribing level 20")   16 the "only what you have something for" button; its name and number
  are the open class's line   17-20 the four lines: your class, Every class, Runes, Other classes   21-53 what's in the open one
A container has 54 slots at most and there are 379 skills and runes, so the list opens one line at a time (0.66.0): the script fills 21-53 with what's under it.
The lines above the open one and the ones below it are two copies of the same four slots, and the list closes up over what doesn't show."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE / "../food")]
import kitchen_ui as K
from kitchen_ui import ALL, ITEMS, TL, at_slot, dark, data, fill, label, lit, on, panel, pic, said, slot, stack
NS, KN, TITLE, COLS, PER = "mcrpg_desk", K.NS, "Scribing Desk", K.COLS, 33
OUT, GHOST, PLACES, TEXT, FILTER, LINES, BOOK = 9, 10, 6, 15, 16, 17, 21
LACK, LOCKED, HIDDEN, RESULT = K.LACK, K.LOCKED, K.HIDDEN, K.RESULT
ON, OFF, OPEN, ABOVE, BELOW, INNER, LINE, NONE, ONE = "§1§2", "§2§1", "§a§b", "§3§4", "§4§3", "§5§6", "§6§5", "§1§3", "§3§1"   # as in scribing_desk.js
grid = lambda x, y, s: [(x + s * (i % 3), y + s * (i // 3)) for i in range(9)]
# everything is centered: 28 + (54 slots, 9, 22 arrow, 9, 26 scroll) + 28 = 176, and all of it around y 44, halfway between the title and "Inventory", like the counter
TV = {**K.TV, "in": grid(28, 17, 18), "out": (122, 31), "arrow": (91, 37), "text": (82, 61, 90)}
PHONE = {**K.PHONE, "in": grid(0, 0, 28), "out": (138, 26), "arrow": (100, 35), "size": (170, 84), "text": (0, 90, 170)}
ICON = "textures/items/mcrpg_parchment"

def machine(o):
    """Nine slots, the arrow and the big slot."""
    s, it, big = o["cell"], o["item"], o["big"]; c = []; phone = "_phone" if s == 28 else ""
    for i, at in enumerate(o["in"]):
        inner = (at[0] + 1, at[1] + 1); pale = [slot(f"ghost{i}", "ghost" + phone, GHOST + i, inner, s - 2), {f"veil{i}": pic("textures/spell_ui/kitchen/veil", inner, (s - 2, s - 2), 14)}] if i < PLACES else []
        c += [{f"cell{i}": pic("textures/ui/cell_image", at, (s, s), 1)}, *pale, slot(f"in{i}", o["slot"], i, at, s)]
    x, y = o["out"]
    c += [{"cell_out": pic("textures/ui/cell_image", (x, y), (big, big), 1)}, slot("out", "out" + phone, OUT, (x, y), big, NS)]
    ax, ay = o["arrow"]; return c + [{"arrow": pic("textures/ui/arrow_large", (ax, ay), (22, 15), 1)}]
def words(o): x, y, w = o["text"]; return label("words", TEXT, (x, y), (w, 10), "center")
def line(name, o, i, shows, press=True):
    """A line of the list, like a button of the game's: an arrow, slot i's name, and how many are under it (the number of the picture in the slot)."""
    w, h = o["cell"] * COLS, o["row"]; mid = (h - 8) // 2; grey = [0.43, 0.43, 0.43]; right = {"size": [40, 10], "offset": [w - 45, mid], **TL, "text_alignment": "right", "color": grey, "localize": False, "layer": 3}
    few = [{f"n{k}": {"type": "label", "text": str(k), **right, "bindings": lit(i, code)}} for k, code in ((0, NONE), (1, ONE))]   # the game gives no number for one of something
    return {name: panel((w, h + 2), at_slot("face", i, {f"button@{NS}.{'line' if press else 'line_open'}": {"size": [w, h], **TL}},
            {"many": {"type": "label", "text": "#inventory_stack_count", **right, "bindings": [ITEMS, {"binding_type": "collection", "binding_collection_name": "container_items", "binding_name": "#inventory_stack_count"}]}}),
        *few, {"shut": pic("textures/ui/white_pixel_chevron_right", (6, (h - 7) // 2), (4, 7), 3, bindings=dark(i, OPEN))}, {"open": pic("textures/ui/white_pixel_chevron_down", (5, (h - 4) // 2), (7, 4), 3, bindings=lit(i, OPEN))},
        said("name", i, (15, mid), (w - 50, 10), "$title_text_color", layer=3), bindings=shows)}
def rows(o):
    """The list. Under Other classes the open class has a line of its own, or there's a line for each class, in the slots of the first dishes."""
    s = o["cell"]; phone = "_phone" if s == 28 else ""; w = s * COLS
    cells = [{f"row{r}": panel((w, s), *[slot(f"d{i}", "dish" + phone, BOOK + r * COLS + i, (s * i, 0), s) for i in range(min(COLS, PER - r * COLS))], bindings=dark(BOOK + r * COLS, HIDDEN, LINE))} for r in range((PER + COLS - 1) // COLS)]
    return stack((w, "100%c"), *[line(f"above{k}", o, LINES + k, lit(LINES + k, ABOVE)) for k in range(4)], line("inner", o, FILTER, lit(FILTER, INNER), False), *[line(f"class{k}", o, BOOK + k, lit(BOOK + k, LINE)) for k in range(9)],
        *cells, *[line(f"below{k}", o, LINES + k, lit(LINES + k, BELOW)) for k in range(1, 4)])
def page(o, width):
    s = o["cell"]; phone = s == 28
    return [{"head": {"type": "label", "text": "Recipes", "size": [width - 46, 10], "offset": [8, o["head"]], **TL, "text_alignment": "left" if phone else "right", "color": "$title_text_color", "localize": False, "layer": 2}},
        {"filter": {**slot("f", "filter", FILTER, o["filter"], [27, 15], NS)["f"], "anchor_from": "top_right", "anchor_to": "top_right"}}, K.scroller("list", f"{NS}.list" + ("_phone" if phone else ""), o)]

def build():
    wide = lambda w: {"gap%d" % w: {"type": "panel", "size": [w, 0]}}
    layout = lambda name, base, i: {f"{name}@common.{base}": {"$toggle_name": "mcrpg_desk_layout", "$toggle_view_binding_name": f"mcrpg_{name}", "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none"}}
    title = lambda color, y, layer: {"title": {"type": "label", "text": TITLE, "color": color, "localize": False, "layer": layer, "anchor_from": "top_middle", "anchor_to": "top_middle", "offset": [0, y]}}
    DATA = [data(i) for i in range(OUT, 54)]
    face = lambda state: fill(f"textures/ui/button_borderless_light{state}", 1); veil = lambda s: {"pale": panel((s, s), {"veil": fill("textures/spell_ui/kitchen/veil", 14)}, **{"bindings": dark("$from", RESULT)})}
    def out(s, item): return panel((s, s), {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}, veil(s - 2), {"hit": panel(ALL, {f"press@{KN}.press": {"$tip": True}}, bindings=lit("$from", RESULT), layer=20)},
        **{"$item_collection_name": "container_items", "$stack_count_required": True, "bindings": dark("$from", HIDDEN)})
    # ---- TV and computer
    book = {"book@common.root_panel": {"size": list(K.PAGE), "controls": [{"bg@common.common_panel": {"$show_close_button": False, "layer": 3}}, {"inside": panel(ALL, *page(TV, K.PAGE[0]), layer=8)}], **on("mcrpg_book")}}
    desk = {"desk@common.root_panel": {"size": list(K.SIZE), "layer": 1, "controls": [{"common_panel@common.common_panel": {"$show_close_button": False}}, {"inside": panel(ALL, title("$title_text_color", 5, 2), *DATA, {"machine": panel(ALL, *machine(TV), words(TV))},
        {"inventory_panel_bottom_half_with_label@common.inventory_panel_bottom_half_with_label": {}}, {"hotbar_grid@common.hotbar_grid_template": {}}, {"inventory_take_progress_icon_button@common.inventory_take_progress_icon_button": {}}, layer=5)},
        {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}]}}
    toolbar = {"toolbar_anchor": {"type": "panel", "size": [0, 0], "inherit_max_sibling_height": True, "controls": [{"toolbar@common.root_panel": {"size": [84, 20], "anchor_from": "top_right", "anchor_to": "bottom_right", "controls": [
        {"back@common.toolbar_background_image": {"size": [84, 28], "offset": [0, -3], "anchor_from": "top_right", "anchor_to": "top_right"}},
        {"row": {"type": "stack_panel", "orientation": "horizontal", "size": [84, 20], "layer": 2, "controls": [wide(8), {"a": panel((25, 20), layout("book", "recipe_book_layout_toggle", 0))}, wide(1), {"b": panel((25, 20), layout("shut", "survival_layout_toggle", 1))}, wide(4), {"x": panel((15, 20), {"close@common.light_close_button": {"offset": [0, 0], "anchor_from": "center", "anchor_to": "center"}})}, wide(6)]}}]}}]}}
    tv = panel(ALL, {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%c", "100%cm"], "controls": [book, {"center_fold@common.center_fold": on("mcrpg_book")}, desk, toolbar]}},
        {"container_gamepad_helpers@common.container_gamepad_helpers": {}}, {"selected_item_details_factory@common.selected_item_details_factory": {}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    # ---- phone. The two tabs only change your own screen
    def side(name, i, **k): return {f"tab_{name}@common_tabs.pocket_left_tab_v2": {"$tab_view_binding_name": f"mcrpg_side_{name}", "$tab_icon": f"{NS}.icon_{name}", **K.radio(i, "mcrpg_desk_side"), "$toggle_focus_enabled": False, **k}}
    left = {"left_tabs": panel((31, "100%"), {"column": {"type": "stack_panel", "orientation": "vertical", "size": ["100% + 4px", "100%"], **TL, "controls": [
        {"hold_book": panel(("100%", 29), side("book", 0, **{"$is_top_most_tab": True}))}, {"space": panel(("100%", "fill"))}, {"hold_bag": panel(("100%", 29), side("bag", 1, **{"$is_bottom_most_tab": True}))}]}}, layer=4)}
    bag = {"page_bag": panel(ALL, {"title": {"type": "label", "text": "container.inventory", "color": "$title_text_color", "size": [120, 10], "offset": [8, PHONE["head"]], **TL, "layer": 2}},
        {"grid": {"type": "grid", "size": [196, 112], "grid_dimensions": [7, 4], "maximum_grid_items": 27, "offset": list(PHONE["grid"]), **TL, "collection_name": "inventory_items", "grid_item_template": "common.pocket_ui_container_item", "$item_collection_name": "inventory_items", "layer": 2}}, **on("mcrpg_side_bag"))}
    paper = {"page": {"type": "panel", "size": ["fill", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0)}, {"skills": panel(ALL, *page(PHONE, 206), **on("mcrpg_side_bag", False))}, bag]}}
    right = {"write": {"type": "panel", "size": ["50% - 31px", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0, offset=["1px", 0])}, title("$pocket_title_text_color", 9, 3), *DATA, {"machine": panel(PHONE["size"], *machine(PHONE), words(PHONE), offset=[0, 4], layer=2)}]}}
    close = {"right_tabs": panel((31, "100%"), {"close": {"type": "image", "texture": "textures/ui/TabRightBackTopMost", "size": ["100% + 4px", 29], "anchor_from": "top_right", "anchor_to": "top_right", "controls": [{"close_button@common.light_close_button": {"anchor_from": "center", "anchor_to": "center", "offset": [0, 0], "layer": 2}}]}}, layer=2)}
    fold = {"fold": panel((4, "100%"), {"center_bg": {"type": "image", "texture": "textures/ui/recipe_back_panel", "size": [12, "100% - 4px"]}})}
    phone = panel(ALL, {"root_panel@common.root_panel": {"layer": 1, **TL, "offset": ["33px", "2px"], "size": ["100% - 66px", "100% - 38px"]}}, {"container_gamepad_helpers_pocket@common.container_gamepad_helpers_pocket": {}}, {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}},
        {"hold_icon@common.inventory_take_progress_icon_button": {}}, {"all": {"type": "stack_panel", "orientation": "vertical", "size": ["100% - 4px", "100%"], "controls": [{"top": {"type": "panel", "size": ["100%", "2px"]}},
            {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%", "fill"], "controls": [left, paper, fold, right, close]}},
            {"hotbar_section_panel@common.drop_item_panel": {"size": ["100%", "100%c"], "controls": [{"hotbar@common.pocket_hotbar_panel": {"anchor_from": "center", "anchor_to": "center", "layer": 2}}]}}]}},
        {"selected_item_details_factory@common.selected_item_details_factory": {"$offset": [0, "-37px"]}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {"$offset": [0, "85%"]}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    return {"namespace": NS,
        # the crafting table's button for "only what you have something for"; the script keeps it, because it sorts the book again
        "filter": panel((27, 15), {"off": fill("textures/ui/craft_toggle_off", 1, bindings=lit("$from", OFF))}, {"on": fill("textures/ui/craft_toggle_on", 1, bindings=lit("$from", ON))}, {f"press@{KN}.press": {"layer": 20, "$tip": False}}),
        "line": K.button([face(""), face("hover"), face("pressed")]), "line_open": face(""), "list": rows(TV), "list_phone": rows(PHONE), "out": out(26, 16), "out_phone": out(32, 24),
        "icon_book": {"type": "image", "texture": ICON, "size": [16, 16], "layer": 1}, "icon_bag": {"type": "image", "texture": "textures/ui/inventory_icon", "size": [19, 13], "layer": 1}, "tv": tv, "phone": phone}
def write(rp):
    import json
    ui = Path(rp) / "ui"; K.save(ui / "scribing_desk.json", build()); K.hook(ui, TITLE, f"{NS}.tv", f"{NS}.phone")
    p = ui / "_ui_defs.json"; d = json.loads(p.read_text()); "ui/scribing_desk.json" in d["ui_defs"] or d["ui_defs"].append("ui/scribing_desk.json"); p.write_text(json.dumps(d, indent=2) + "\n")
if __name__ == "__main__": write(sys.argv[1])
