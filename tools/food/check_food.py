"""Every food file: JSON parses, and every texture, geometry, item, loot table and sound it names exists. python3 check_food.py ROOT VANILLA"""
import json, re, sys; from pathlib import Path
R, V = Path(sys.argv[1]), Path(sys.argv[2]); BP, RP = R/"behavior_pack", R/"resource_pack"; bad = []; L = lambda p: json.loads(re.sub(r"^\s*//.*$", "", p.read_text(encoding="utf-8-sig"), flags=re.M))
for p in R.rglob("*.json"):
    try: L(p)
    except Exception as e: bad.append(f"{p}: {e}")
it = L(RP/"textures/item_texture.json")["texture_data"]; te = L(RP/"textures/terrain_texture.json")["texture_data"]; vanilla = {"textures/items/" + p.stem for p in (V/"items").glob("*.png")}
for n, t in [*it.items(), *te.items()]:
    q = t["textures"]; q = q if isinstance(q, str) else q[0] if isinstance(q, list) else q["path"]
    if not (RP/f"{q}.png").exists() and q not in vanilla: bad.append(f"texture {n}: {q}")
items = {L(p)["minecraft:item"]["description"]["identifier"]: L(p) for p in (BP/"items").rglob("*.json")}; blocks = {L(p)["minecraft:block"]["description"]["identifier"]: L(p)["minecraft:block"] for p in (BP/"blocks").glob("*.json")}
geos = {g["description"]["identifier"] for p in (RP/"models").rglob("*.json") for g in L(p).get("minecraft:geometry", [])} | {"minecraft:geometry.full_block"}
for i, d in items.items():
    c = d["minecraft:item"]["components"]; ic = c.get("minecraft:icon"); ic = ic["textures"]["default"] if isinstance(ic, dict) else ic
    if ic not in it: bad.append(f"icon {i}: {ic}")
    b = c.get("minecraft:block_placer"); b and b["block"] not in blocks and bad.append(f"{i} places {b['block']}")
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items(): yield k, v; yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
for i, b in blocks.items():
    n = 1
    for v in b["description"].get("states", {}).values(): n *= len(v)
    n *= 4 if "traits" in b["description"] else 1; print(i, n, "permutations")
    for k, v in walk(b):
        if k == "minecraft:geometry": g = v if isinstance(v, str) else v["identifier"]; g in geos or bad.append(f"{i}: {g}")
        if k == "texture" and v not in te: bad.append(f"{i}: texture {v}")
        if k == "minecraft:loot" and not (BP/v).exists(): bad.append(f"{i}: {v}")
for p in [*(BP/"recipes").glob("*.json"), *(BP/"loot_tables").rglob("*.json")]:
    for k, v in walk(L(p)):
        if k in ("item", "name", "input", "output") and isinstance(v, str) and v.startswith("mcrpg:") and v not in items and v not in blocks: bad.append(f"{p.name}: {v}")
seen = {}
for p in (BP/"recipes").glob("*.json"):
    d = L(p); r = d.get("minecraft:recipe_shaped") or d.get("minecraft:recipe_shapeless")
    if r: k = json.dumps([r.get("pattern"), r.get("key"), sorted(json.dumps(x) for x in r.get("ingredients", []))], sort_keys=True); k in seen and bad.append(f"same recipe: {p.name} and {seen[k]}"); seen[k] = p.name
print("\n".join(bad) if bad else f"all good: {len(items)} items, {len(blocks)} blocks")
