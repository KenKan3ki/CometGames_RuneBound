"""Runebound: item files, recipes, icons (item, Grimoire outline, element dot) and texture entries for every skill,
rune and seal in defs.json, plus the Class Table block, the Hold trigger icon and the caster weapons' hold setting.
Safe to rerun: it rewrites what it owns. Usage: python3 -I make_content.py <src root> <defs.json from dump.mjs>"""
import colorsys, json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icons import hexc, scroll_art, scroll_icon, rune_icon, seal_icon
import art_icons, john_art

root, data = sys.argv[1], json.load(open(sys.argv[2]))
BP, RP = os.path.join(root, "behavior_pack"), os.path.join(root, "resource_pack")
HOLD_SECONDS = 1.5   # = HOLD_FULL (30 ticks) in engine/config.js
ELEMENTS = {"arcane": (176, 112, 255), "fire": (240, 96, 48), "frost": (140, 220, 250), "storm": (250, 210, 70),
            "earth": (160, 116, 64), "water": (60, 130, 240), "wind": (170, 235, 205), "nature": (90, 190, 80),
            "holy": (255, 236, 150), "shadow": (110, 70, 150), "poison": (170, 210, 50), "void": (70, 40, 110), "ender": (40, 170, 150)}

def dump(path, obj): open(path, "w").write(json.dumps(obj, indent=2) + "\n")
def item_json(ident, name, tex, cat="items", stack=16, extra=None):
    comp = {"minecraft:icon": {"textures": {"default": tex}}, "minecraft:display_name": {"value": name}, "minecraft:max_stack_size": stack}
    comp.update(extra or {})
    return {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": ident, "menu_category": {"category": cat}}, "components": comp}}
def recipe_json(rid, result, items):
    return {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": rid}, "tags": ["crafting_table"],
            "ingredients": [{"item": i} for i in items], "result": {"item": result}}}

it_path = os.path.join(RP, "textures/item_texture.json"); it = json.load(open(it_path))
SUFFIX = {"spell": "Scroll", "rune": "Rune", "seal": "Seal"}
for d in data["defs"]:
    i, kind = d["id"], d["type"]
    tex = f"mcrpg_{i}"
    name = d["name"] if d["name"].endswith(SUFFIX[kind]) else f"{d['name']} {SUFFIX[kind]}"   # 0.16.0: "Fire Seal" was named "Fire Seal Seal"
    dump(os.path.join(BP, "items", f"{i}.json"), item_json(f"mcrpg:{i}", name, tex))
    rp = os.path.join(BP, "recipes", f"{i}.json")
    if d.get("recipe"): dump(rp, recipe_json(f"mcrpg:recipe_{i}", f"mcrpg:{i}", d["recipe"]))
    elif os.path.exists(rp): os.remove(rp)
    g, (c1, c2) = d["icon"]["glyph"], (hexc(c) for c in d["icon"]["colors"])
    if d["icon"].get("art16"):
        im = art_icons.icon(i)
    elif d["icon"].get("art"):
        im = scroll_art(d["icon"]["art"], d["icon"]["pal"])
    else:
        im = (scroll_icon if kind == "spell" else rune_icon if kind == "rune" else seal_icon)(g, c1, c2)
    im = john_art.icon(tex) or im   # 0.16.0: John's own icon wins; the Grimoire copies below are made from it
    im.save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
    # Grimoire outline (scrolls not found yet)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); s, o = im.load(), out.load()
    for x in range(im.width):
        for y in range(im.height):
            if s[x, y][3]: o[x, y] = (186, 160, 120, int(s[x, y][3] * 0.55))
    out.save(os.path.join(RP, "textures/spellbook/dark", f"{tex}.png"))
    # Element dot (spells with an element)
    el = d.get("element")
    if kind == "spell" and el in ELEMENTS:
        ic = im.resize((32, 32), Image.NEAREST); dr = ImageDraw.Draw(ic); col = ELEMENTS[el]
        dr.ellipse([0, 22, 9, 31], fill=(34, 20, 44)); dr.ellipse([1, 23, 8, 30], fill=col)
        dr.point([3, 25], fill=(255, 255, 255)); dr.point([4, 25], fill=tuple(min(255, v + 60) for v in col))
        ic.save(os.path.join(RP, "textures/spellbook/elem", f"{i}.png"))
dump(it_path, it)

# ---- phase 3: gate sigils (one per level gate, dropped by its boss; engine/levels.js)
SIGILS = [
    ("trial_sigil", "Trial Sigil", ["...##...", "..#++#..", ".#+##+#.", "#+#..#+#", "#+#..#+#", ".#+##+#.", "..#++#..", "...##..."], ["#c08a3e", "#fff0c2"]),
    ("abyss_sigil", "Abyss Sigil", ["..####..", ".#....#.", "#..++..#", "#.+##+.#", "#.+##+.#", "#..++..#", ".#....#.", "..####.."], ["#1b8a8a", "#b9fbf0"]),
    ("dragon_sigil", "Dragon Sigil", ["#......#", "##....##", ".##++##.", "..#++#..", "..#++#..", ".##..##.", "##....##", "#......#"], ["#7d3cb5", "#f0d4ff"]),
    ("wither_sigil", "Wither Sigil", ["#.#..#.#", ".#.##.#.", "#.####.#", ".##++##.", ".##++##.", "..####..", "...##...", "........"], ["#3a3a46", "#e8e8f0"]),
    ("warden_sigil", "Warden Sigil", ["..#..#..", ".##..##.", "##+##+##", "#++##++#", "#+####+#", ".##++##.", "..####..", "...##..."], ["#0f5a63", "#7fffe8"]),
]
for sid, name, glyph, (a1, a2) in SIGILS:
    tex = f"mcrpg_{sid}"
    dump(os.path.join(BP, "items", f"{sid}.json"), item_json(f"mcrpg:{sid}", name, tex, cat="items", stack=16, extra={"minecraft:glint": True}))
    (john_art.icon(tex) or seal_icon(glyph, hexc(a1), hexc(a2))).save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
dump(it_path, it)

# ---- caster weapons: hold to charge (use_modifiers; movement_modifier 1.0 = no built-in slowdown, the script adds it)
for wid in data["wands"]:
    p = os.path.join(BP, "items", wid.split(":")[1] + ".json")
    j = json.load(open(p)); comp = j["minecraft:item"]["components"]
    comp["minecraft:use_modifiers"] = {"use_duration": HOLD_SECONDS, "movement_modifier": 1.0}
    j["format_version"] = "1.21.60"; dump(p, j)
# The plain wand is the Mage's first weapon, so it needs nothing from deep caves: stick + lapis lazuli.
dump(os.path.join(BP, "recipes", "wand.json"), recipe_json("mcrpg:recipe_wand", "mcrpg:wand", ["minecraft:stick", "minecraft:lapis_lazuli"]))

# ---- the Class Table: the Arcane Table's art, shifted to warm bronze and red
def shift(src, dst, hue=0.27, sat=0.9, val=1.0):
    im = Image.open(src).convert("RGBA"); px = im.load()
    for x in range(im.width):
        for y in range(im.height):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if not 0.6 <= h <= 0.97: continue   # only the purples turn red; the gold trim and the wood stay
            r2, g2, b2 = colorsys.hsv_to_rgb((h + hue) % 1, min(1, s * sat), min(1, v * val))
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    im.save(dst)
tt_path = os.path.join(RP, "textures/terrain_texture.json"); tt = json.load(open(tt_path)); tt["resource_pack_name"] = "mcrpg"
for face in ("top", "side", "bottom"):
    shift(os.path.join(RP, f"textures/blocks/mcrpg_arcane_table_{face}.png"), os.path.join(RP, f"textures/blocks/mcrpg_class_table_{face}.png"))
    tt["texture_data"][f"mcrpg_class_table_{face}"] = {"textures": f"textures/blocks/mcrpg_class_table_{face}"}
dump(tt_path, tt)
blk = json.load(open(os.path.join(BP, "blocks/arcane_table.json")))
b = blk["minecraft:block"]
b["description"]["identifier"] = "mcrpg:class_table"
b["components"]["minecraft:custom_components"] = ["mcrpg:class_table"]
b["components"]["minecraft:display_name"] = "Class Table"
b["components"]["minecraft:material_instances"] = {"*": {"texture": "mcrpg_class_table_side", "render_method": "opaque"},
    "up": {"texture": "mcrpg_class_table_top", "render_method": "opaque"}, "down": {"texture": "mcrpg_class_table_bottom", "render_method": "opaque"}}
b["components"]["minecraft:map_color"] = "#8a3b1f"
dump(os.path.join(BP, "blocks/class_table.json"), blk)
bj_path = os.path.join(RP, "blocks.json"); bj = json.load(open(bj_path)); bj["mcrpg:class_table"] = {"sound": "wood"}; dump(bj_path, bj)
dump(os.path.join(BP, "recipes", "class_table.json"), {"format_version": "1.20.10", "minecraft:recipe_shaped": {
    "description": {"identifier": "mcrpg:recipe_class_table"}, "tags": ["crafting_table"],
    "pattern": [" B ", "ITI", "PPP"],
    "key": {"B": {"item": "minecraft:book"}, "I": {"item": "minecraft:iron_ingot"}, "T": {"item": "minecraft:crafting_table"}, "P": {"tag": "minecraft:planks"}},
    "result": {"item": "mcrpg:class_table"}}})

# ---- the Hold trigger's picture: the Right-click picture with a charge ring around it
ui = os.path.join(RP, "textures/spellbook/ui")
im = Image.open(os.path.join(ui, "act_use.png")).convert("RGBA"); dr = ImageDraw.Draw(im)
dr.arc([1, 1, 30, 30], start=-90, end=200, fill=(214, 168, 64, 255), width=2)
dr.arc([1, 1, 30, 30], start=200, end=270, fill=(120, 90, 60, 160), width=2)
im.save(os.path.join(ui, "act_hold.png"))
print("defs:", len(data["defs"]), "| wands with hold:", len(data["wands"]))
