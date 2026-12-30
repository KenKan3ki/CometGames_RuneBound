"""0.64.0: the creative menu's food groups (John: "add smt to organise the creative inventory for the new foods/carcases and so on"): Carcasses, Raw Meat, Cooked Meat,
Meals, Crops and Seeds, right after the tables, and the Cleaver beside the Butcher Table. Which item goes where is read from the item files and the furnace recipes, so run it again after
adding a food. Meat stands in the order of the Butcher Table's animals, meals from the lowest Cooking level up, a crop next to its seeds.
Usage: python3 creative_groups.py [folder with behavior_pack and resource_pack]"""
import glob, json, os, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
BP, RP = os.path.join(ROOT, "behavior_pack"), os.path.join(ROOT, "resource_pack")
NAME, TABLES = "mcrpg:itemGroup.name.food_", "mcrpg:itemGroup.name.tables"
GROUPS = [("carcasses", "Carcasses", "mcrpg:cow_carcass"), ("raw", "Raw Meat", "mcrpg:beef_ribs"), ("cooked", "Cooked Meat", "mcrpg:grilled_ribs"), ("meals", "Meals", "mcrpg:steak_burger"), ("crops", "Crops and Seeds", "mcrpg:tomato")]
VANILLA = {"minecraft:itemGroup.name." + k for k in ("rawFood", "cookedFood", "crop", "seed")}
load = lambda p: json.load(open(p, encoding="utf-8"))
def dump(p, d):
    with open(p, "w", encoding="utf-8") as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write("\n")
read = lambda p: open(os.path.join(BP, "scripts/food", p), encoding="utf-8").read()

files, food = {}, []
for p in sorted(glob.glob(os.path.join(BP, "items/*.json"))):
    j = load(p); d = j["minecraft:item"]["description"]; files[d["identifier"]] = (p, j); g = d.get("menu_category", {}).get("group") or ""
    if g in VANILLA or g.startswith(NAME): food.append(d["identifier"])
level = {f"mcrpg:{i}": (int(l), n) for i, n, l in re.findall(r'meal\("(\w+)", "(.+?)", "\w+", (\d+)', read("meals.js"))}
table = [i for i in dict.fromkeys(re.findall(r'"(mcrpg:\w+)"', read("animals.js")))]                      # carcasses and cuts, animal by animal
cooks = {}                                                                                               # cooked -> raw
for p in glob.glob(os.path.join(BP, "recipes/*.json")):
    r = load(p).get("minecraft:recipe_furnace")
    if r: name = lambda x: x["item"] if isinstance(x, dict) else x; cooks[name(r["output"])] = name(r["input"])
crops = [i for i in re.findall(r'"(mcrpg:\w+)"', read("crops.js")) if i in food]
of = {k: [] for k, *_ in GROUPS}
for i in food:
    k = "carcasses" if i.endswith("_carcass") else "crops" if i in crops or i.replace("_seeds", "") + "_seeds" in food else "meals" if i in level or i == "mcrpg:cheese" else "cooked" if i in cooks else "raw"
    of[k].append(i)
at = lambda i: table.index(i) if i in table else 999
of["carcasses"].sort(key=at); of["raw"].sort(key=lambda i: (at(i), i)); of["cooked"].sort(key=lambda i: (at(cooks[i]), i))
of["meals"].sort(key=lambda i: level.get(i, (0, "")))                                                    # cheese first: it goes into the others
of["crops"].sort(key=lambda i: (i.replace("_seeds", ""), i.endswith("_seeds")))

cp = os.path.join(BP, "item_catalog/crafting_item_catalog.json"); cat = load(cp)
groups = next(c for c in cat["minecraft:crafting_items_catalog"]["categories"] if c["category_name"] == "equipment")["groups"]
groups[:] = [g for g in groups if not g["group_identifier"]["name"].startswith(NAME)]
k = next(k for k, g in enumerate(groups) if g["group_identifier"]["name"] == TABLES)
if "mcrpg:cleaver" not in groups[k]["items"]: groups[k]["items"].insert(groups[k]["items"].index("mcrpg:butcher_table") + 1, "mcrpg:cleaver")
groups[k + 1:k + 1] = [{"group_identifier": {"icon": icon, "name": NAME + key}, "items": of[key]} for key, _, icon in GROUPS]
assert all(icon in of[key] for key, _, icon in GROUPS), [(icon, key) for key, _, icon in GROUPS if icon not in of[key]]
dump(cp, cat)
for i, g in [(i, NAME + key) for key in of for i in of[key]] + [("mcrpg:cleaver", TABLES)]:
    p, j = files[i]; j["minecraft:item"]["description"]["menu_category"] = {**j["minecraft:item"]["description"]["menu_category"], "category": "equipment", "group": g}; dump(p, j)
for p in glob.glob(os.path.join(RP, "texts/*.lang")):
    raw = open(p, encoding="utf-8", newline="").read(); L = [l for l in raw.split("\n") if not l.startswith(NAME)]
    n = next(n for n, l in enumerate(L) if l.startswith(TABLES + "=")); L[n + 1:n + 1] = [f"{NAME}{key}={title}" for key, title, _ in GROUPS]
    open(p, "w", encoding="utf-8", newline="").write("\n".join(L))
print({k: len(v) for k, v in of.items()}, sum(map(len, of.values())))
for k, v in of.items(): print(k, " ".join(i.split(":")[1] for i in v))
