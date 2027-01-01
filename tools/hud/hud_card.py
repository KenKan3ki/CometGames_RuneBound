"""Writes resource_pack/ui/hud_screen.json: the character card (John's pick, Dec 24), the spells beside the hotbar, the bar under the crosshair and the
news lines at the left edge. Run it on the add-on's own file; it can be run again (what it doesn't know, it keeps).
Usage: python3 hud_card.py SRC/resource_pack

How it works: scripts/engine/hud.js puts short codes in the title ("A1", "W3"...). Each picture here is shown while its code is in that text
(rb_if) or while it isn't (rb_unless). Which code means what is listed at the top of hud.js: change both together.
The game has three layouts and shows one: TV, console and PC (#hud_visible_centered), and two for touch: "centered touch" (hearts over the hotbar)
and "not centered" (hearts at the top left). All three show the card, and the game's own hearts only until the scripts send it ("{card}"): before that, or in a world with
this resource pack but not the behavior pack, nobody is left without a health bar. On touch it stands 26 in from the left, clear of a phone's
notch and rounded corner, and news goes under it, because the joystick is where the news lines are on TV (0.25.2)."""
import json, os, sys
T = "textures/spell_ui/hud2/"
LET = "ABCDEFGHIJKLMNOPQRST"
CLASSES = ["mage", "fighter", "vanguard", "barbarian", "ranger", "rogue", "cleric", "bard", "summoner", "necromancer"]   # same order as CLASSES in classes.js
ICON = {"mage": "textures/items/mcrpg_wand", "fighter": "textures/items/iron_sword", "vanguard": "textures/items/mace", "barbarian": "textures/items/iron_axe",
        "ranger": "textures/items/bow_standby", "rogue": "textures/items/mcrpg_dagger", "cleric": "textures/items/mcrpg_sceptre", "bard": "textures/items/mcrpg_guitar",
        "summoner": "textures/items/mcrpg_summoning_staff", "necromancer": "textures/items/mcrpg_scythe"}
LAYER = {"vanguard": 3, "barbarian": 4, "ranger": 3, "rogue": 2, "cleric": 2, "bard": 4, "summoner": 1, "necromancer": 3}         # layer in classes.js
GOLD = [1.0, 0.9, 0.62]
DATA = {"data@hud.spellui_data_title": {}}

def test(expr): return [{"binding_type": "view", "source_control_name": "data", "source_property_name": expr, "target_property_name": "#visible", "resolve_sibling_scope": True}]
IF, UNLESS = "(not ((#preserved_text - $tok) = #preserved_text))", "((#preserved_text - $tok) = #preserved_text)"
TEMPLATES = {
    "rb_if": {"type": "image", "$tok|default": "", "layer": 2, "anchor_from": "top_left", "anchor_to": "top_left", "bindings": test(IF)},
    "rb_unless": {"type": "image", "$tok|default": "", "layer": 2, "anchor_from": "top_left", "anchor_to": "top_left", "bindings": test(UNLESS)},
    "rb_group_if": {"type": "panel", "$tok|default": "", "anchor_from": "top_left", "anchor_to": "top_left", "bindings": test(IF)},
    "rb_group_unless": {"type": "panel", "$tok|default": "", "anchor_from": "top_left", "anchor_to": "top_left", "bindings": test(UNLESS)},
    "rb_name": {"type": "label", "$tok|default": "", "color": GOLD, "shadow": True, "layer": 2, "anchor_from": "top_left", "anchor_to": "top_left", "bindings": test(IF)},
}
tex = lambda n: n if n.startswith("textures/") else T + n
def pic(name, t, size, at=(0, 0), layer=1, **k): return {name: {"type": "image", "texture": tex(t), "size": list(size), "layer": layer, "anchor_from": "top_left", "anchor_to": "top_left", "offset": list(at), **k}}
def when(name, tok, t, size, at=(0, 0), no=False, **k): return {f"{name}@hud.rb_{'unless' if no else 'if'}": {"$tok": tok, "texture": tex(t), "size": list(size), "offset": list(at), **k}}
def group(name, kids, size, at=(0, 0), tok=None, no=False, **k):
    b = {"size": list(size), "offset": list(at), **k, "controls": [DATA] + kids}
    return {f"{name}@hud.rb_group_{'unless' if no else 'if'}": {"$tok": tok, **b}} if tok else {name: {"type": "panel", "anchor_from": "top_left", "anchor_to": "top_left", **b}}

# ---------- numbers: a fixed place for each digit, so nothing has to move ----------
def digits(letters, right, y, style="small"):
    """letters: hundreds, tens, ones; right: where the ones end."""
    n = len(letters)
    return [when(f"{a}{d}", f"{a}{d}", f"{style}_{d}", (5, 7), (right - 5 * (n - i), y), layer=7) for i, a in enumerate(letters) for d in range(10)]

# what glows when something doesn't work (scripts/engine/refuse.js): the bar, the health bar or the class picture. Three quick pulses in a glow's time
def glow(part, t, size, at, **k): return when("glow", "{" + part + "}", t, size, at, alpha="@hud.rb_glow_a", **k)
PULSE = {"rb_glow_a": {"anim_type": "alpha", "easing": "in_out_sine", "duration": 0.2, "from": 1.0, "to": 0.3, "next": "@hud.rb_glow_b"},
         "rb_glow_b": {"anim_type": "alpha", "easing": "in_out_sine", "duration": 0.2, "from": 0.3, "to": 1.0, "next": "@hud.rb_glow_a"}}

# ---------- the bars ----------
BAR = (84, 11)
step = lambda j: (2 + j * 4, 2)
def fill(letters, digit, colour): return [when(f"f{digit}{a}", f"{a}{digit}", "bar_" + colour, (4, 7), step(j)) for j, a in enumerate(letters)]
def health():
    k = [pic("trough", "trough", BAR)]
    for d, c in ((1, "health"), (2, "poison"), (3, "wither")): k += fill(LET.lower(), d, c)
    return k + [when("absorb", "{gold}", "rim_gold", (88, 15), (-2, -2), layer=6), glow("heart", "glow_heart", (94, 21), (-5, -5), layer=8)] + digits("uvw", 81, 2)
def resource(c):
    i = f"W{CLASSES.index(c)}"
    if c == "fighter":        # one gem per action, closer together from 8 on, so 11 still fit
        gap = lambda n: min(12, (BAR[0] - 11) // (n - 1))
        return group(c, [group(f"of{n}", [w for g in range(n) for w in (pic(f"off{g}", "gem_off", (11, 11), (g * gap(n), 0)), when(f"on{g}", f"Y{g + 1}", "gem_on", (11, 11), (g * gap(n), 0)))], BAR, tok=f"X{n}") for n in range(4, 12)], BAR, tok=i)
    k = [pic("trough", "trough", BAR)]
    if c == "necromancer":    # one flame per soul
        k += [w for j, a in enumerate(LET) for w in (pic(f"off{a}", "soul_off", (5, 6), step(j), 2), when(f"on{a}", f"{a}{LAYER[c]}", "soul", (5, 6), step(j), layer=3))]
        k += count(65) + [pic("of", "gold_of", (4, 7), (75, -21), 6)] + [when(f"m{d}", "{_%d}" % d, f"gold_{d}", (5, 7), (79, -21), layer=6) for d in range(10)]     # "3/4"
        return group(c, k + digits("xyz", 81, 2), BAR, tok=i)
    for d, col in ((1, "mage"), (2, "mage2"), (3, "mage3"), (4, "mage4")) if c == "mage" else ((LAYER[c], c),): k += fill(LET, d, col)
    # what the skill in hand would spend: pale and pulsing. Not when it costs more than you have ("!").
    k.append(group("cost", [when(f"c{a}", f"{a}*", "bar_spend", (4, 7), step(j), layer=3, alpha="@hud.spellui_anim_cost_a") for j, a in enumerate(LET)], BAR, tok="!", no=True))
    if c == "summoner": k += [when(f"l{a}", f"{a}$", f"bar_lock_{j % 2}", (4, 7), step(j), layer=4) for j, a in enumerate(LET)]      # held by living minions
    if c == "rogue": k += [w for n in range(5) for w in (pic(f"co{n}", "combo_off", (7, 7), (53 + n * 6, -21), 5), when(f"cn{n}", f"Z{n + 1}", "combo_on", (7, 7), (53 + n * 6, -21), layer=6))]
    if c == "summoner": k += [pic("paw", "paw", (7, 7), (65, -21), 5)] + count(74)
    return group(c, k + digits("xyz", 81, 2), BAR, tok=i)
def count(x):
    """0.64.0: how many summons are out, on the name's row: "{1_}{2}" = 12."""
    return [when(f"n{d}{n}", t, f"gold_{d}", (5, 7), (x + dx, -21), layer=6) for d in range(10) for n, t, dx in ((0, "{%d_}" % d, 0), (1, "{%d}" % d, 5))]

def card():
    x = 47
    names = [{f"n_{c}@hud.rb_name": {"$tok": f"W{i}", "text": c.capitalize()}} for i, c in enumerate(CLASSES)] + [{"n_none@hud.rb_name": {"$tok": "{none}", "text": "No class yet"}}]
    level = [pic("plate", "plate_level", (24, 13))] + [when(f"o{d}", f"@{d}", f"gold_{d}", (5, 7), (10, 3), layer=2) for d in range(1, 10)] + \
            [when(f"{a}{d}", f"{a}{d}", f"gold_{d}", (5, 7), (7 + 5 * i, 3), layer=2) for i, a in enumerate("UV") for d in range(10)]
    return {"type": "panel", "size": [137, 52], "anchor_from": "top_left", "anchor_to": "top_left", "offset": [6, 6], "bindings": [{"binding_name": "#show_survival_ui", "binding_name_override": "#visible"}], "controls": [
        DATA, pic("back", "card", (137, 52), layer=0),
        group("portrait", [pic("medal", "medal_42", (42, 42))] + [when(f"i_{c}", f"W{i}", ICON[c], (32, 32), (5, 5), layer=3) for i, c in enumerate(CLASSES)] + [glow("who", "glow_medal", (52, 52), (-5, -5), layer=4)], (42, 42), (3, 2), layer=2),
        group("level", level, (24, 13), (12, 38), tok="{none}", no=True, layer=6),
        group("name", names, (84, 9), (x + 1, 4), layer=2),
        group("health", health(), BAR, (x, 14), layer=2),
        group("resource", [resource(c) for c in CLASSES] + [glow("bar", "glow_bar", (94, 21), (-5, -5), layer=8)], BAR, (x, 26), layer=2),
        # the meal that's on (0.31.0), just outside the card beside the class bar; the second one with Second Helping
        *[w for i in (0, 1) for k in ("bowl", "plate", "sweet") for tok in ["{" + k + "_" * i + "}"] for w in (when(f"back_{k}{i}", tok, "meal_back", (17, 17), (138 + 18 * i, 23), layer=2), when(f"meal_{k}{i}", tok, f"meal_{k}", (11, 11), (141 + 18 * i, 26), layer=3))],
        group("xp", [pic("trough", "trough_thin", (84, 7))] + [when(f"x{i}", "<" * (i + 1), "xp_step", (8, 3), (2 + i * 8, 2)) for i in range(10)], (84, 7), (x, 39), tok="{none}", no=True, layer=2)]}

# ---------- under the crosshair and at the left edge ----------
def hold_bar():
    kids = [{"plate": {"type": "image", "texture": T + "plate", "size": [22, 22], "layer": 1, "anchor_from": "left_middle", "anchor_to": "left_middle"}},
            {"icon@hud.spellui_spell_icon": {"anchor_from": "left_middle", "anchor_to": "left_middle", "offset": [3, 0]}},
            pic("trough", "trough", (54, 11), (24, 7)), *[when(f"h{i}", "|" * (i + 1), "hold_step", (5, 7), (26 + i * 5, 9)) for i in range(10)]]
    return {"type": "panel", "size": [92, 24], "anchor_from": "center", "anchor_to": "center", "offset": [7, 34], "controls": [DATA, group("bar", kids, (92, 24), tok="{hold}")]}
# The game makes one of these for each action bar text, with the text in $actionbar_text. Ours start with a mark that says where they go;
# text without a mark (commands, other packs) keeps the game's own look and place.
def message(mark, body, text):
    v = {"$atext": "$actionbar_text", "visible": f"(not (($atext - '{mark}') = $atext))"}
    label = {"type": "label", "$atext": "$actionbar_text", "text": f"($atext - '{mark}')", "shadow": True, "localize": False, "layer": 31, "alpha": "@hud.anim_actionbar_text_alpha_out", **text}
    if body is None: return {**label, **v}
    return {"type": "image", "layer": 30, "alpha": "@hud.anim_actionbar_text_alpha_out", **body, **v, "controls": [{"text": label}]}
FACTORY = lambda n: {"type": "panel", "factory": {"name": "hud_actionbar_text_factory", "control_ids": {"hud_actionbar_text": f"{n}@hud.{n}"}}}
MESSAGES = {
    "rb_news": message("!:l", {"texture": T + "log", "size": ["100%c + 12px", "100%c + 6px"], "anchor_from": "left_middle", "anchor_to": "left_middle", "offset": [6, 40]}, {"color": [1.0, 1.0, 1.0], "offset": [1, 1]}),
    "rb_news_touch": message("!:l", {"texture": T + "log", "size": ["100%c + 12px", "100%c + 6px"], "anchor_from": "top_left", "anchor_to": "top_left", "offset": [26, 60]}, {"color": [1.0, 1.0, 1.0], "offset": [1, 1]}),
    "rb_aim": message("!:h", None, {"color": GOLD, "anchor_from": "center", "anchor_to": "center", "offset": [12, 19]}),
}

# ---------- the spells on the weapon in hand, from the slot beside the hotbar on (0.25.0) ----------
# One column for each trigger, its spells from the bottom up, a small sign on top. The subtitle holds three letters for each place at a fixed
# spot (hud_source.js): which cell (b_X under the icon, o_X over it) and which icon (i_XX). tools/hud/row_art.py makes the pictures.
ROWS, COLS, HEAD = 9, 4, len("spellicon:") + 2
cut = lambda at, n: f"(('%.{at + n}s' * #preserved_text) - ('%.{at}s' * #preserved_text))"
def of(kind, at, n, size, offset, layer): return {"type": "image", "texture": "textures/spell_ui/ui/none", "size": [size, size], "layer": layer, "anchor_from": "bottom_left", "anchor_to": "bottom_left", "offset": offset,
    "bindings": [{"binding_type": "view", "source_control_name": "data_row", "resolve_sibling_scope": True, "source_property_name": f"('textures/spell_ui/row/{kind}_' + {cut(at, n)})", "target_property_name": "#texture"}]}
def spell_row():
    kids = [{"data_row@hud.spellui_data_subtitle": {}}]
    for c in range(COLS):
        for r in range(ROWS):
            at, x, y = HEAD + 3 * (c * ROWS + r), 20 * c, -20 * r
            kids += [{f"b{c}{r}": of("b", at, 1, 22, [x, y], 1)}, {f"i{c}{r}": of("i", at + 1, 2, 16, [x + 3, y - 3], 3)}, {f"o{c}{r}": of("o", at, 1, 22, [x, y], 4)}]
    show = {"binding_type": "view", "source_control_name": "data", "source_property_name": "(not ((#preserved_text - '#') = #preserved_text))", "target_property_name": "#visible", "resolve_sibling_scope": True}
    # where it stands is up to at(), in plain numbers: the game reads a variable inside [ ] as nothing, and the whole offset is lost (0.25.2 to 0.27.0)
    return {"type": "panel", "size": [20 * COLS + 2, 22], "layer": 35, "controls": [DATA, {"row": {"type": "panel", "size": ["100%", "100%"], "bindings": [show], "controls": kids}}]}
def at(x, anchor="bottom_left"): return {"rb_spells@hud.rb_spells": {"anchor_from": anchor, "anchor_to": "bottom_left", "offset": [x, 0]}}
def held_icon():
    i = of("i", HEAD - 2, 2, 16, [0, 0], 3); [i.pop(k) for k in ("anchor_from", "anchor_to", "offset")]
    b = i["bindings"][0]; b["source_control_name"] = "data_icon"; b.pop("resolve_sibling_scope"); return {**i, "controls": [{"data_icon@hud.spellui_data_subtitle": {}}]}

KEEP = ["namespace", "spellui_data_title", "spellui_data_subtitle", "spellui_anim_cost_a", "spellui_anim_cost_b", 
        "hud_title_text"]
GONE = ["rb_warn", "rb_card_place", "rb_card_room", "spellui_mana_bar_touch", "spellui_mana_bar_pocket", *[f"spellui_orb_{i}" for i in range(10)], "spellui_spell_slot", "spellui_spell_slot_holder", "spellui_mana_bar_desktop", "spellbook_mana_toast"]       # the rows of orbs, and the old "Not enough mana" box
def build(cur):
    ours = {**TEMPLATES, **PULSE, "rb_card": card(), "rb_hold": hold_bar(), "rb_spells": spell_row(), "spellui_spell_icon": held_icon(), **MESSAGES}
    add = lambda where, v: {"modifications": [{"array_name": "controls", "operation": where, "value": v}]}
    def only(name): return [{"binding_name": name, "binding_name_override": "#visible", "binding_type": "global"}]
    TV, TOUCH, POCKET = "#hud_visible_centered", "#hud_visible_centered_touch", "#hud_visible_not_centered"       # the game's three layouts
    def room(h, *lays): return {"type": "panel", "size": ["100%", h], "bindings": [*[{"binding_name": l, "binding_type": "global"} for l in lays], {"binding_name": "#show_survival_ui"},
        {"binding_type": "view", "source_property_name": f"(({' or '.join(lays)}) and #show_survival_ui)", "target_property_name": "#visible"}]}
    def part(name, place, news): return {"type": "panel", "size": ["100%", "100%"], "bindings": only(name), "controls": [DATA, {"card@hud.rb_group_if": {"$tok": "{card}", "size": ["100%", "100%"], "controls": [{"card@hud.rb_card": place}]}}, {"news": FACTORY(news)}]}
    # the game's hearts and armor again, inside groups of ours: with the card only armor, moved to where the hearts were; without it both, as the game has them
    def hearts(heart, armor, armor2): c = {"anchor_from": "top_left", "anchor_to": "top_left"} if heart[1] > 0 else {"anchor_from": "bottom_left", "anchor_to": "bottom_left"}; whole = {"size": ["100%", "100%"]}; return {"rb_hearts": {"type": "panel", **whole, "controls": [DATA,
        {"no_card@hud.rb_group_unless": {"$tok": "{card}", **whole, "controls": [{"heart_rend@hud.heart_renderer": {**c, "offset": heart}}, {"armor_rend@hud.armor_renderer": {**c, "offset": armor}}]}},
        {"with_card@hud.rb_group_if": {"$tok": "{card}", **whole, "controls": [{"armor_rend@hud.armor_renderer": {**c, **armor2}}]}}]}}
    X = 26                                                                                     # the card's left edge on touch
    ours |= {
        "rb_card_tv": part(TV, {}, "rb_news"),
        "rb_card_touch": part(TOUCH, {"offset": [X, 6]}, "rb_news_touch"),
        "rb_card_pocket": part(POCKET, {"offset": [X, 6]}, "rb_news_touch"),
        "rb_room_tv": room(62, TV), "rb_room_touch": room(98, TOUCH, POCKET),                    # the chat goes under the card (and the news, on touch)
        "centered_gui_elements_at_bottom_middle": add("insert_back", [at(191), hearts([-1, -40], [-1, -40], {"offset": [-1, -30]})]),
        "centered_gui_elements/hud_player_rend_desktop": {"offset": [15, 77]},                     # the small player figure goes under the card
        "centered_gui_elements_at_bottom_middle_touch": add("insert_back", [at(207), hearts([-1, -40], [-1, -40], {"offset": [-1, -30]})]),      # this hotbar has a tenth slot, "..."
        "not_centered_gui_elements": add("insert_back", [at(107, "bottom_middle"), hearts([2, 2], [2, 2], {"offset": [-168, 2], "anchor_from": "top_right"})]),     # beside the hunger bar: the card covers its old place
        **{f"{panel}/{x}": {"ignored": True} for panel in ("centered_gui_elements_at_bottom_middle", "centered_gui_elements_at_bottom_middle_touch", "not_centered_gui_elements") for x in ("heart_rend", "armor_rend")},      # ours stand in for them
        "not_centered_gui_elements/hud_player_rend_pocket": {"offset": [35, 77]},
        "root_panel/chat_stack": add("insert_front", [{"rb_room_tv@hud.rb_room_tv": {}}, {"rb_room_touch@hud.rb_room_touch": {}}]),
        "root_panel": add("insert_back", [{f"{n}@hud.{n}": {}} for n in ("rb_card_tv", "rb_card_touch", "rb_card_pocket", "rb_hold")] + [{f"{n}_area": FACTORY(n)} for n in ("rb_aim",)]),
        "hud_actionbar_text": {"$atext": "$actionbar_text", "visible": "(($atext - '!:') = $atext)"},
    }
    left = [k for k in cur if k not in KEEP and k not in GONE and k not in ours]
    assert not left, f"not known here, add them to KEEP or GONE: {left}"
    return {**{k: cur[k] for k in KEEP}, **ours}

if __name__ == "__main__":
    p = os.path.join(sys.argv[1], "ui/hud_screen.json"); out = build(json.load(open(p)))
    # one control per line: small enough to load fast, still readable
    def show(v, d=0):
        if isinstance(v, dict) and len(json.dumps(v)) > 230: return "{\n" + ",\n".join(" " * (d + 1) + json.dumps(k) + ": " + show(x, d + 1) for k, x in v.items()) + "\n" + " " * d + "}"
        if isinstance(v, list) and len(json.dumps(v)) > 230: return "[\n" + ",\n".join(" " * (d + 1) + show(x, d + 1) for x in v) + "\n" + " " * d + "]"
        return json.dumps(v)
    def plain(o, name=""):       # no variable may stand inside a list: the game drops the whole list then
        if isinstance(o, dict): [plain(v, k) for k, v in o.items()]
        elif isinstance(o, list): assert not any(isinstance(x, str) and "$" in x for x in o), (name, o); [plain(x, name) for x in o]
    plain(out)
    s = show(out) + "\n"; assert json.loads(s) == out; open(p, "w").write(s); print(p, len(s) // 1024, "KB")
