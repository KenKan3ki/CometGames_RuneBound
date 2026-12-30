"""0.23.1: everything a NEW seal needs besides its own file: item, recipe, icon, texture entry, creative menu and the recipe text.
A seal that already has an item file is left alone, so John's icons and items never change.
  1. write content/seals/<name>.js (copy a seal that's close; every field is explained in engine/seal_hooks.js)
  2. python3 make_index.py ../behavior_pack/scripts/content
  3. sh run_node.sh dump.mjs /tmp/defs.json
  4. python3 -I add_seals.py .. /tmp/defs.json
The icon is a plain wax disc with the seal's glyph in its colors: a stand-in until there's real art."""
import json, os, re, sys
from collections import Counter
from PIL import Image
src, defs = sys.argv[1], json.load(open(sys.argv[2]))["defs"]
BP, RP = os.path.join(src, "behavior_pack"), os.path.join(src, "resource_pack")
load = lambda p: json.load(open(p, encoding="utf-8"))
def dump(p, o): open(p, "w", encoding="utf-8").write(json.dumps(o, indent=2, ensure_ascii=False) + "\n")
item = lambda i: os.path.join(BP, "items", f"{i}.json")
new = [d for d in defs if d["type"] == "seal" and not os.path.exists(item(d["id"]))]
if not new: sys.exit("no new seals")
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def draw(glyph, colors):
    base = rgb(colors[0]); shade = lambda k: tuple(min(255, round(v * k)) for v in base) + (255,)
    im = Image.new("RGBA", (16, 16)); px = im.load()
    for y in range(16):
        for x in range(16):
            d = (x - 7.5) ** 2 + (y - 7.5) ** 2
            if d < 53: px[x, y] = shade(0.28 if d > 40 else 0.62 if x + y < 11 else 0.38 if x + y > 20 else 0.5)
    for y, r in enumerate(glyph):
        for x, c in enumerate(r):
            if c != ".": px[4 + x, 4 + y] = rgb(colors[1 if c == "+" and len(colors) > 1 else 0]) + (255,)
    return im
tex_path, cat_path = os.path.join(RP, "textures/item_texture.json"), os.path.join(BP, "item_catalog/crafting_item_catalog.json")
textures, catalog = load(tex_path), load(cat_path)
group = next(g for c in catalog["minecraft:crafting_items_catalog"]["categories"] for g in c["groups"] if g["group_identifier"]["name"] == "mcrpg:itemGroup.name.runes_seals")
rec_path = os.path.join(BP, "scripts/engine/recipes.js"); head, body = open(rec_path, encoding="utf-8").read().split("export const RECIPES = ", 1)
texts = json.loads(body.rstrip().rstrip(";"))
for d in new:
    i, tex = d["id"], f"mcrpg_{d['id']}"
    im = draw(d["icon"]["glyph"], d["icon"]["colors"]); im.save(os.path.join(RP, "textures/items", f"{tex}.png"))
    dark = Image.new("RGBA", im.size); s, o = im.load(), dark.load()
    for x in range(16):
        for y in range(16):
            if s[x, y][3]: o[x, y] = (186, 160, 120, 140)
    dark.save(os.path.join(RP, "textures/spellbook/dark", f"{tex}.png"))
    textures["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
    group["items"].append(f"mcrpg:{i}")
    old = load(item("fire_seal")); it = old["minecraft:item"]
    it["description"]["identifier"] = f"mcrpg:{i}"; it["components"]["minecraft:icon"]["textures"]["default"] = tex
    it["components"]["minecraft:display_name"]["value"] = d["name"] if d["name"].endswith("Seal") else f"{d['name']} Seal"
    dump(item(i), old)
    if d.get("recipe"):   # no recipe: it's found as loot
        r = load(os.path.join(BP, "recipes/fire_seal.json")); s = r["minecraft:recipe_shapeless"]
        s["description"]["identifier"] = f"mcrpg:recipe_{i}"; s["ingredients"] = [{"item": x} for x in d["recipe"]]; s["result"]["item"] = f"mcrpg:{i}"
        dump(os.path.join(BP, "recipes", f"{i}.json"), r)
        named = lambda x: {"noteblock": "note block", "frame": "item frame", "writable_book": "book and quill", "iron_block": "block of iron", "coal_block": "block of coal"}.get(x, x.replace("_", " "))
        words = lambda x, n: named(x.split(":")[1]) if n == 1 else f"{n} {x.split(':')[1].replace('_', ' ')}s"
        texts[i] = " + ".join(words(x, n) for x, n in Counter(d["recipe"]).items())
dump(tex_path, textures); dump(cat_path, catalog)
open(rec_path, "w", encoding="utf-8").write(head + "export const RECIPES = " + json.dumps(texts, indent=1, ensure_ascii=False) + ";\n")
print("added:", ", ".join(d["id"] for d in new))
