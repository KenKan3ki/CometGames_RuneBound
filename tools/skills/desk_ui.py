"""The Scribing Desk's screen, the game's crafting table with a book of your skills (0.32.0; like the vanilla one since 0.41.0).   python3 desk_ui.py RESOURCE_PACK

It's a container block like the Kitchen Counter: tools/food/kitchen_ui.py explains how that works, and its slots, pictures and buttons are used here by name
(mcrpg_kitchen.*). Slots (the same numbers as SLOT in scripts/skills/scribing_desk.js):
  0-8 what goes in   9 a picture of the scroll, a press writes it   10-18 pale pictures of what still has to go in   19-46 a page of the book
  47 one short red line ("Scribing level 20")   48 a pale picture of what comes out   49 the "only what you have something for" button, and the page's name
  50, 51 the tabs   52 page back, and "1/3"   53 page on
A container has 54 slots at most, that's why two pictures carry a text as well. There are more skills and runes than slots, so the tabs and arrows are
presses the script hears, and it fills the page again."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE / "../food")]
import kitchen_ui as K
from kitchen_ui import ALL, HOVER, ITEMS, TL, at_slot, fill, has, lit, on, panel, pic, see, slot
NS, KN, TITLE, COLS, PER = "mcrpg_desk", K.NS, "Scribing Desk", K.COLS, 28
OUT, GHOST, BOOK, TEXT, RESULT, FILTER, TABS, PREV, NEXT = 9, 10, 19, 47, 48, 49, (50, 51), 52, 53
CHOSEN, ON, OFF = "§a§b", "§1§2", "§2§1"
grid = lambda x, y, s: [(x + s * (i % 3), y + s * (i // 3)) for i in range(9)]
# everything is centered: 28 + (54 slots, 9, 22 arrow, 9, 26 scroll) + 28 = 176, and all of it around y 44, halfway between the title and "Inventory", like the counter
TV = {**K.TV, "in": grid(28, 17, 18), "out": (122, 31), "arrow": (91, 37), "text": (82, 61, 90)}
PHONE = {**K.PHONE, "in": grid(0, 0, 28), "out": (138, 26), "arrow": (100, 35), "size": (170, 84), "text": (0, 90, 170)}
ICONS = ("textures/items/mcrpg_parchment", "textures/items/mcrpg_empower")

def machine(o):
    """Nine slots, the arrow and the big slot."""
    s, it, big = o["cell"], o["item"], o["big"]; c = []; phone = "_phone" if s == 28 else ""; pad, gap = (s - it) // 2, (big - it) // 2
    for i, at in enumerate(o["in"]):
        c += [{f"cell{i}": pic("textures/ui/cell_image", at, (s, s), 1)}, slot(f"ghost{i}", "ghost" + phone, GHOST + i, (at[0] + 1, at[1] + 1), s - 2), {f"veil{i}": pic("textures/spell_ui/kitchen/veil", (at[0] + 1, at[1] + 1), (s - 2, s - 2), 14)}, slot(f"in{i}", o["slot"], i, at, s)]
    x, y = o["out"]
    c += [{"cell_out": pic("textures/ui/cell_image", (x, y), (big, big), 1)}, slot("ghost_out", "ghost" + phone, RESULT, (x + gap - pad + 1, y + gap - pad + 1), s - 2), {"veil_out": pic("textures/spell_ui/kitchen/veil", (x + 1, y + 1), (big - 2, big - 2), 14)}, slot("out", "result" + phone, OUT, (x, y), big)]
    ax, ay = o["arrow"]; return c + [{"arrow": pic("textures/ui/arrow_large", (ax, ay), (22, 15), 1)}]
def label(name, index, at, size, align): return at_slot(name, index, {"text": {"type": "label", "text": "#hover_text", "size": list(size), "offset": list(at), **TL, "text_alignment": align, "color": "$title_text_color", "localize": False, "layer": 2, "bindings": [ITEMS, HOVER]}})
def words(o): x, y, w = o["text"]; return label("words", TEXT, (x, y), (w, 10), "center")
def page(o, width):
    """The book: 28 to a page, 7 in a row. At the bottom the arrows, when there's more than one page."""
    s = o["cell"]; phone = "_phone" if s == 28 else ""; gx, gy = o["grid"]; tx, ty, tw = o["turn"]
    button = slot("filter", "filter", FILTER, o["filter"], [27, 15]); button["filter"]["controls"] = [{f"item@{NS}.filter": {"collection_index": FILTER}}]; button["filter"] |= {"anchor_from": "top_right", "anchor_to": "top_right"}
    return [label("head", FILTER, (8, o["head"]), (width - 46, 10), "right" if not phone else "left"), button, *[slot(f"d{i}", "dish" + phone, BOOK + i, (gx + s * (i % COLS), gy + s * (i // COLS)), s) for i in range(PER)],
            slot("prev", "prev" + phone, PREV, (tx, ty), s), slot("next", "next" + phone, NEXT, (tx + tw - s, ty), s), label("page_no", PREV, (tx, ty + (s - 8) // 2), (tw, 10), "center")]
def tabs(top):
    """The two tabs, drawn like the game's. The one that's open lies over the page's edge, the other behind it."""
    w, h = (25, 27) if top else (35, 29); kind = "Top" if top else "Left"; first = "LeftMost" if top else "TopMost"; out = []
    for i, index in enumerate(TABS):
        at = (w * i, 0) if top else (0, h * i); end = first if i == 0 else ""; mid = lambda size: (at[0] + (w - size) // 2 - (0 if top else 2), at[1] + (h - size) // 2)
        out.append(at_slot(f"tab{i}", index, {"back": pic(f"textures/ui/Tab{kind}Back{end}", at, (w, h), 0, bindings=[ITEMS, HOVER, see(f"((#hover_text - '{CHOSEN}') = #hover_text)")])}, {"front": pic(f"textures/ui/Tab{kind}Front{end}", at, (w, h), 6, bindings=lit(CHOSEN))},
            {"icon": pic(ICONS[i], mid(16), (16, 16), 7)},
            {"hit": panel((w, h), {f"press@{KN}.press": {"$tip": True}}, offset=list(at), layer=10, **TL)}))
    return out

def build():
    wide = lambda w: {"gap%d" % w: {"type": "panel", "size": [w, 0]}}
    layout = lambda name, base, i: {f"{name}@common.{base}": {"$toggle_name": "mcrpg_desk_layout", "$toggle_view_binding_name": f"mcrpg_{name}", "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none"}}
    title = lambda color, y, layer: {"title": {"type": "label", "text": TITLE, "color": color, "localize": False, "layer": layer, "anchor_from": "top_middle", "anchor_to": "top_middle", "offset": [0, y]}}
    # ---- TV and computer
    book = {"book@common.root_panel": {"size": list(K.PAGE), "controls": [{"tabs": panel(ALL, *tabs(True), **{**TL, "offset": [0, -23]})}, {"bg@common.common_panel": {"$show_close_button": False, "layer": 3}}, {"inside": panel(ALL, *page(TV, K.PAGE[0]), layer=8)}], **on("mcrpg_book")}}
    desk = {"desk@common.root_panel": {"size": list(K.SIZE), "layer": 1, "controls": [{"common_panel@common.common_panel": {"$show_close_button": False}}, {"inside": panel(ALL, title("$title_text_color", 5, 2), {"machine": panel(ALL, *machine(TV), words(TV))},
        {"inventory_panel_bottom_half_with_label@common.inventory_panel_bottom_half_with_label": {}}, {"hotbar_grid@common.hotbar_grid_template": {}}, {"inventory_take_progress_icon_button@common.inventory_take_progress_icon_button": {}}, layer=5)},
        {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}]}}
    toolbar = {"toolbar_anchor": {"type": "panel", "size": [0, 0], "inherit_max_sibling_height": True, "controls": [{"toolbar@common.root_panel": {"size": [84, 20], "anchor_from": "top_right", "anchor_to": "bottom_right", "controls": [
        {"back@common.toolbar_background_image": {"size": [84, 28], "offset": [0, -3], "anchor_from": "top_right", "anchor_to": "top_right"}},
        {"row": {"type": "stack_panel", "orientation": "horizontal", "size": [84, 20], "layer": 2, "controls": [wide(8), {"a": panel((25, 20), layout("book", "recipe_book_layout_toggle", 0))}, wide(1), {"b": panel((25, 20), layout("shut", "survival_layout_toggle", 1))}, wide(4), {"x": panel((15, 20), {"close@common.light_close_button": {"offset": [0, 0], "anchor_from": "center", "anchor_to": "center"}})}, wide(6)]}}]}}]}}
    tv = panel(ALL, {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%c", "100%cm"], "controls": [book, {"center_fold@common.center_fold": on("mcrpg_book")}, desk, toolbar]}},
        {"container_gamepad_helpers@common.container_gamepad_helpers": {}}, {"selected_item_details_factory@common.selected_item_details_factory": {}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    # ---- phone. The bag tab only changes your own screen; while it's open, one tab leads back to the book
    def side(name, icon, i, **k): return {f"tab_{name}@common_tabs.pocket_left_tab_v2": {"$tab_view_binding_name": f"mcrpg_side_{name}", "$tab_icon": f"{NS}.icon_{name}", "$toggle_name": "mcrpg_desk_side", "$toggle_group_forced_index": i, "$toggle_group_default_selected": 0, "$radio_toggle_group": True, "$toggle_binding_type": "none", "$toggle_focus_enabled": False, **k}}
    left = {"left_tabs": panel((31, "100%"), {"ours": panel(("100%", 58), *tabs(False), **{**TL, **on("mcrpg_side_bag", False)})}, {"column": {"type": "stack_panel", "orientation": "vertical", "size": ["100% + 4px", "100%"], **TL, "controls": [
        {"hold_book": panel(("100%", 29), {"shown": panel(ALL, side("book", "", 0, **{"$is_top_most_tab": True}), **on("mcrpg_side_bag"))})}, {"space": panel(("100%", "fill"))}, {"hold_bag": panel(("100%", 29), side("bag", "", 1, **{"$is_bottom_most_tab": True}))}]}}, layer=4)}
    bag = {"page_bag": panel(ALL, {"title": {"type": "label", "text": "container.inventory", "color": "$title_text_color", "size": [120, 10], "offset": [8, PHONE["head"]], **TL, "layer": 2}},
        {"grid": {"type": "grid", "size": [196, 112], "grid_dimensions": [7, 4], "maximum_grid_items": 27, "offset": list(PHONE["grid"]), **TL, "collection_name": "inventory_items", "grid_item_template": "common.pocket_ui_container_item", "$item_collection_name": "inventory_items", "layer": 2}}, **on("mcrpg_side_bag"))}
    paper = {"page": {"type": "panel", "size": ["fill", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0)}, {"skills": panel(ALL, *page(PHONE, 206), **on("mcrpg_side_bag", False))}, bag]}}
    right = {"write": {"type": "panel", "size": ["50% - 31px", "100%"], "layer": 3, "controls": [{"bg": fill("textures/ui/background_panel", 0, offset=["1px", 0])}, title("$pocket_title_text_color", 9, 3), {"machine": panel(PHONE["size"], *machine(PHONE), words(PHONE), offset=[0, 4], layer=2)}]}}
    close = {"right_tabs": panel((31, "100%"), {"close": {"type": "image", "texture": "textures/ui/TabRightBackTopMost", "size": ["100% + 4px", 29], "anchor_from": "top_right", "anchor_to": "top_right", "controls": [{"close_button@common.light_close_button": {"anchor_from": "center", "anchor_to": "center", "offset": [0, 0], "layer": 2}}]}}, layer=2)}
    fold = {"fold": panel((4, "100%"), {"center_bg": {"type": "image", "texture": "textures/ui/recipe_back_panel", "size": [12, "100% - 4px"]}})}
    phone = panel(ALL, {"root_panel@common.root_panel": {"layer": 1, **TL, "offset": ["33px", "2px"], "size": ["100% - 66px", "100% - 38px"]}}, {"container_gamepad_helpers_pocket@common.container_gamepad_helpers_pocket": {}}, {"inventory_selected_icon_button@common.inventory_selected_icon_button": {}},
        {"hold_icon@common.inventory_take_progress_icon_button": {}}, {"all": {"type": "stack_panel", "orientation": "vertical", "size": ["100% - 4px", "100%"], "controls": [{"top": {"type": "panel", "size": ["100%", "2px"]}},
            {"sides": {"type": "stack_panel", "orientation": "horizontal", "size": ["100%", "fill"], "controls": [left, paper, fold, right, close]}},
            {"hotbar_section_panel@common.drop_item_panel": {"size": ["100%", "100%c"], "controls": [{"hotbar@common.pocket_hotbar_panel": {"anchor_from": "center", "anchor_to": "center", "layer": 2}}]}}]}},
        {"selected_item_details_factory@common.selected_item_details_factory": {"$offset": [0, "-37px"]}}, {"item_lock_notification_factory@common.item_lock_notification_factory": {"$offset": [0, "85%"]}}, {"gamepad_cursor@common.gamepad_cursor_button": {}}, {"flying_item_renderer@common.flying_item_renderer": {"layer": 45}})
    return {"namespace": NS,
        # the crafting table's button for "only what you have something for"; the script keeps it, because it sorts the book again
        "filter": panel((27, 15), {"off": fill("textures/ui/craft_toggle_off", 1, bindings=lit(OFF))}, {"on": fill("textures/ui/craft_toggle_on", 1, bindings=lit(ON))}, {f"press@{KN}.press": {"layer": 20, "$tip": False}}),
        "icon_book": {"type": "image", "texture": ICONS[0], "size": [16, 16], "layer": 1}, "icon_bag": {"type": "image", "texture": "textures/ui/inventory_icon", "size": [19, 13], "layer": 1}, "tv": tv, "phone": phone}
def write(rp):
    import json
    ui = Path(rp) / "ui"; K.save(ui / "scribing_desk.json", build()); K.hook(ui, TITLE, f"{NS}.tv", f"{NS}.phone")
    p = ui / "_ui_defs.json"; d = json.loads(p.read_text()); "ui/scribing_desk.json" in d["ui_defs"] or d["ui_defs"].append("ui/scribing_desk.json"); p.write_text(json.dumps(d, indent=2) + "\n")
if __name__ == "__main__": write(sys.argv[1])
