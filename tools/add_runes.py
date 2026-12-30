"""0.22.0: item files, recipes, icons, texture entries and the creative group for every rune in content/runes.
Touches only runes (never the older items), so it's safe on John's 0.19.1 base. Rerun it after adding a rune file.
Usage: python3 -I add_runes.py <src> <defs.json from dump.mjs>"""
import json, os, re, sys
from PIL import Image
src, defs = sys.argv[1], json.load(open(sys.argv[2]))["defs"]
BP, RP = os.path.join(src, "behavior_pack"), os.path.join(src, "resource_pack")
STONE = {"O": "#3a3d4a", "o": "#23252e", "H": "#aab0c0", "L": "#898fa0", "M": "#6b7080", "D": "#4d515f"}
SLAB = """................
...OOOOOOOOO....
..OHHHHHHHHLo...
..OHLLLLLLLMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OLLMMMMMMMDo..
..OLMMMMMMMMDo..
...oDDDDDDDDDo..
....ooooooooo...
................""".split("\n")
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def draw(glyph, colors):
    """The rune stone of Empower, Far Reach and Widen, with this rune's sign cut into it (a dark to d bright)."""
    im = Image.new("RGBA", (16, 16)); px = im.load(); pal = dict(zip("abcd", colors))
    for y, r in enumerate(SLAB):
        for x, c in enumerate(r):
            if c != ".": px[x, y] = hexc(STONE[c])
    on = {(4 + x, 4 + y) for y, r in enumerate(glyph) for x, c in enumerate(r) if c != "."}
    for x, y in on:
        if (x - 1, y) not in on and x - 1 >= 4: px[x - 1, y] = hexc(STONE["D"])
        if (x, y - 1) not in on and y - 1 >= 4: px[x, y - 1] = hexc(STONE["D"])
    for x, y in on: px[x, y] = hexc(pal[glyph[y - 4][x - 4]])
    return im
def dump(p, o): open(p, "w").write(json.dumps(o, indent=2) + "\n")
runes = [d for d in defs if d["type"] == "rune"]
KEEP = {"empower", "far_reach", "widen"}   # John's own files and icons stay as they are
it_path = os.path.join(RP, "textures/item_texture.json"); it = json.load(open(it_path))
for d in runes:
    i, tex = d["id"], f"mcrpg_{d['id']}"
    if i in KEEP: continue
    im = draw(d["icon"]["glyph"], d["icon"]["colors"])
    im.save(os.path.join(RP, "textures/items", f"{tex}.png"))
    out = Image.new("RGBA", im.size); s, o = im.load(), out.load()
    for x in range(16):
        for y in range(16):
            if s[x, y][3]: o[x, y] = (186, 160, 120, 140)
    out.save(os.path.join(RP, "textures/spellbook/dark", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
    group = "mcrpg:itemGroup.name.class_runes" if d.get("cls") else "mcrpg:itemGroup.name.runes"
    dump(os.path.join(BP, "items", f"{i}.json"), {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{i}",
        "menu_category": {"category": "items", "group": group}}, "components": {"minecraft:icon": {"textures": {"default": tex}},
        "minecraft:display_name": {"value": f"{d['name']} Rune"}, "minecraft:max_stack_size": 16}}})
    dump(os.path.join(BP, "recipes", f"{i}.json"), {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": f"mcrpg:recipe_{i}"},
        "tags": ["crafting_table"], "ingredients": [{"item": x} for x in d["recipe"]], "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{i}"}}})
dump(it_path, it)
# the creative menu: general runes and class runes get a group each; the seals keep theirs
cp = os.path.join(BP, "item_catalog/crafting_item_catalog.json"); cat = json.load(open(cp))
ids = {f"mcrpg:{d['id']}" for d in runes}
order = ["fighter", "vanguard", "barbarian", "ranger", "rogue", "mage", "cleric", "bard", "summoner", "necromancer"]
general = [f"mcrpg:{d['id']}" for d in runes if not d.get("cls")]
classy = [f"mcrpg:{d['id']}" for c in order for d in runes if d.get("cls") == c]
for c in cat["minecraft:crafting_items_catalog"]["categories"]:
    c["groups"] = [g for g in c["groups"] if g["group_identifier"]["name"] not in ("mcrpg:itemGroup.name.runes", "mcrpg:itemGroup.name.class_runes")]
    for k, g in enumerate(c["groups"]):
        if g["group_identifier"]["name"] == "mcrpg:itemGroup.name.runes_seals":
            g["items"] = [x for x in g["items"] if x not in ids]
            c["groups"][k:k] = [{"group_identifier": {"icon": "mcrpg:empower", "name": "mcrpg:itemGroup.name.runes"}, "items": general},
                               {"group_identifier": {"icon": "mcrpg:tempo", "name": "mcrpg:itemGroup.name.class_runes"}, "items": classy}]
            break
dump(cp, cat)
for i in KEEP:
    p = os.path.join(BP, "items", f"{i}.json"); j = json.load(open(p)); j["minecraft:item"]["description"]["menu_category"]["group"] = "mcrpg:itemGroup.name.runes"; dump(p, j)
# the recipe texts the Grimoire shows (only the rune lines change)
rp = os.path.join(BP, "scripts/engine/recipes.js"); t = open(rp).read()
head, body = t.split("export const RECIPES = ", 1); table = json.loads(body.rstrip().rstrip(";"))
for d in runes: table[d["id"]] = " + ".join(x.split(":")[1].replace("_", " ") for x in d["recipe"])
open(rp, "w").write(head + "export const RECIPES = " + json.dumps(dict(sorted(table.items())) if list(table) == sorted(table) else table, indent=1, ensure_ascii=False) + ";\n")
print(len(runes), "runes,", len(general), "general")
