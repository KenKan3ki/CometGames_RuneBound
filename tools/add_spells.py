"""0.26.0: everything NEW scrolls need besides their own file: item, recipe, icons, texture entry, creative menu and the recipe text.
A scroll that already has an item file keeps it, so John's icons and items never change; only its icons are made again when ICONS holds one for it.
  1. write content/spells/<id>.js (copy a skill that's close; helpers in engine/api.js and engine/skill_kit.js)
  2. draw <id>.png, 20x20, into a folder ICONS (since 0.48.2: a line in ../art_scripts/scroll_redesign/pictures/<class>.txt, then draw_class.py)
  3. python3 make_index.py ../behavior_pack/scripts/content ; sh run_node.sh dump.mjs /tmp/defs.json
  4. python3 -I add_spells.py .. /tmp/defs.json ICONS
  5. python3 scroll_groups.py   (the creative menu: a group for each class and kind)
  6. python3 hud/row_art.py ../resource_pack ../behavior_pack/scripts   (the spell bar's icons)"""
import json, os, re, sys
from collections import Counter
from PIL import Image, ImageDraw
src, defs, icons = sys.argv[1], json.load(open(sys.argv[2]))["defs"], sys.argv[3]
BP, RP = os.path.join(src, "behavior_pack"), os.path.join(src, "resource_pack")
load = lambda p: json.load(open(p, encoding="utf-8"))
def dump(p, o): open(p, "w", encoding="utf-8").write(json.dumps(o, indent=2, ensure_ascii=False) + "\n")
item = lambda i: os.path.join(BP, "items", f"{i}.json")
spells = [d for d in defs if d["type"] == "spell"]
new = [d for d in spells if not os.path.exists(item(d["id"]))]
art = [d for d in spells if os.path.exists(os.path.join(icons, d["id"] + ".png"))]
# the element dot in the corner, as make_content.py draws it
ELEMENTS = eval(re.search(r"^ELEMENTS = (\{.*?\})", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "make_content.py")).read(), re.S | re.M)[1])
itp = os.path.join(RP, "textures/item_texture.json"); it = load(itp)
for d in art:
    i, tex = d["id"], f"mcrpg_{d['id']}"
    im = Image.open(os.path.join(icons, f"{i}.png")).convert("RGBA")
    assert im.size == (20, 20), (i, im.size)
    im.save(os.path.join(RP, "textures/items", f"{tex}.png"), optimize=True)
    a = im.getchannel("A"); out = Image.new("RGBA", im.size, (186, 160, 120, 0)); out.putalpha(a.point(lambda v: round(v * 0.55)))
    out.save(os.path.join(RP, "textures/spellbook/dark", f"{tex}.png"), optimize=True)
    if d.get("element") in ELEMENTS:
        ic = im.resize((32, 32), Image.NEAREST); dr = ImageDraw.Draw(ic); col = ELEMENTS[d["element"]]
        dr.ellipse([0, 22, 9, 31], fill=(34, 20, 44)); dr.ellipse([1, 23, 8, 30], fill=col)
        dr.point([3, 25], fill=(255, 255, 255)); dr.point([4, 25], fill=tuple(min(255, v + 60) for v in col))
        ic.save(os.path.join(RP, "textures/spellbook/elem", f"{i}.png"), optimize=True)
    it["texture_data"].setdefault(tex, {"textures": f"textures/items/{tex}"})
dump(itp, it)
for d in new:
    i, tex = d["id"], f"mcrpg_{d['id']}"
    dump(item(i), {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{i}", "menu_category": {"category": "items", "group": f"mcrpg:itemGroup.name.scrolls_{d['cls']}_{d['kind']}"}},
        "components": {"minecraft:icon": {"textures": {"default": tex}}, "minecraft:display_name": {"value": f"{d['name']} Scroll"}, "minecraft:max_stack_size": 16}}})
    if d.get("recipe") and d.get("type") != "spell": dump(os.path.join(BP, "recipes", f"{i}.json"), {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": f"mcrpg:recipe_{i}"},
        "tags": ["crafting_table"], "ingredients": [{"item": x} for x in d["recipe"]], "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{i}"}}})
cp = os.path.join(BP, "item_catalog/crafting_item_catalog.json"); cat = load(cp); groups = {g["group_identifier"]["name"]: g for c in cat["minecraft:crafting_items_catalog"]["categories"] for g in c["groups"]}
for d in sorted(new, key=lambda d: d["level"]):
    mine = f"mcrpg:itemGroup.name.scrolls_{d['cls']}_"; g = next((g["items"] for n, g in groups.items() if n.startswith(mine)), None)   # scroll_groups.py puts it with its kind
    if g is None: g = next(g["items"] for n, g in groups.items() if n.startswith("mcrpg:itemGroup.name.scrolls_"))   # the first scroll every class can use
    if f"mcrpg:{d['id']}" not in g: g.append(f"mcrpg:{d['id']}")
dump(cp, cat)
rp = os.path.join(BP, "scripts/engine/recipes.js"); t = open(rp, encoding="utf-8").read(); head, body = t.split("export const RECIPES = ", 1); table = json.loads(body.rstrip().rstrip(";"))
many = lambda s: s if s.endswith(("s", "dust", "flesh", "meal", "lazuli", "leather", "flint", "string", "gravel", "beef")) else s + "s"
for d in new:
    if d.get("recipe") and d.get("type") != "spell": table[d["id"]] = " + ".join((f"{n} {many(k)}" if n > 1 else k) for k, n in Counter(x.split(":")[1].replace("_", " ") for x in d["recipe"]).items())
open(rp, "w", encoding="utf-8").write(head + "export const RECIPES = " + json.dumps(dict(sorted(table.items())), indent=1, ensure_ascii=False) + ";\n")
print(len(new), "new scrolls,", len(art), "icons")
# two recipes with the same ingredients: the game only ever shows one of them
seen = {}
for f in sorted(os.listdir(os.path.join(BP, "recipes"))):
    r = load(os.path.join(BP, "recipes", f)).get("minecraft:recipe_shapeless")
    if not r: continue
    k = tuple(sorted(str(x.get("item", x)) for x in r["ingredients"] for _ in range(x.get("count", 1))))
    if k in seen: print("SAME RECIPE:", seen[k], "and", f, k)
    seen[k] = f
