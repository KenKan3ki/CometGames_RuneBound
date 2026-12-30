"""0.53.0: the creative menu's scroll groups, one for each class and kind (John, Dec 29: "each sort of scroll should be in its own category and in its own class").
Reads cls and kind from content/spells/*.js and rewrites the groups, the item files and the names in the .lang files. Run it again after changing a skill's kind.
Each group runs from the lowest level needed to the highest, then by name (John, Dec 30)."""
import glob, json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
if not os.path.isdir(os.path.join(ROOT, "behavior_pack")): ROOT = os.path.join(ROOT, "src")   # the shared folder keeps the packs in src/
BP, RP = os.path.join(ROOT, "behavior_pack"), os.path.join(ROOT, "resource_pack")
KINDS = ["active", "hybrid", "strike", "guard"]; NAME = "mcrpg:itemGroup.name.scrolls_"
load = lambda p: json.load(open(p, encoding="utf-8"))
def dump(p, d):
    with open(p, "w", encoding="utf-8") as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write("\n")
def field(s, k): m = re.search(rf'^  {k}: "?(\w+)"?,', s, re.M); return m[1] if m else "any"   # no class: every class can use it
cp = os.path.join(BP, "item_catalog/crafting_item_catalog.json"); cat = load(cp)
groups = next(c for c in cat["minecraft:crafting_items_catalog"]["categories"] if any(g["group_identifier"]["name"].startswith(NAME) for g in c["groups"]))["groups"]
at = next(k for k, g in enumerate(groups) if g["group_identifier"]["name"].startswith(NAME))
old = [g for g in groups if g["group_identifier"]["name"].startswith(NAME)]
order = [i for g in old for i in g["items"]]; classes = list(dict.fromkeys(g["group_identifier"]["name"][len(NAME):].split("_")[0] for g in old if "_any_" not in g["group_identifier"]["name"])) + ["any"]
skill = {}
for p in glob.glob(os.path.join(BP, "scripts/content/spells/*.js")):
    s = open(p, encoding="utf-8").read(); skill["mcrpg:" + field(s, "id")] = (field(s, "cls"), field(s, "kind"), int((re.search(r"^  level: (\d+)", s, re.M) or [0, 1])[1]), re.search(r'^  name: "(.+?)",', s, re.M)[1])
assert set(order) == set(skill), set(order) ^ set(skill)
icons = {g["group_identifier"]["name"]: g["group_identifier"]["icon"] for g in old}; new = []
for c in classes:
    for k in KINDS:
        items = sorted((i for i in order if skill[i][:2] == (c, k)), key=lambda i: skill[i][2:]); icon = icons.get(f"{NAME}{c}_{k}")
        if items: new.append({"group_identifier": {"icon": icon if icon in items else items[0], "name": f"{NAME}{c}_{k}"}, "items": items})
rest = [g for g in groups if g not in old]; groups[:] = rest[:at] + new + rest[at:]
dump(cp, cat)
for i, (c, k, *_) in skill.items():
    p = os.path.join(BP, "items", i.split(":")[1] + ".json"); j = load(p); j["minecraft:item"]["description"]["menu_category"]["group"] = f"{NAME}{c}_{k}"; dump(p, j)
for p in glob.glob(os.path.join(RP, "texts/*.lang")):
    raw = open(p, encoding="utf-8", newline="").read(); nl = "\r\n" if "\r\n" in raw else "\n"; L = raw.split(nl); k0 = next(k for k, l in enumerate(L) if l.startswith(NAME))
    keep = [l for l in L if not l.startswith(NAME)]
    names = [f"{g['group_identifier']['name']}={' Scrolls: '.join({'any': 'Every Class'}.get(w, w.capitalize()) for w in g['group_identifier']['name'][len(NAME):].split('_'))}" for g in new]
    open(p, "w", encoding="utf-8", newline="").write(nl.join(keep[:k0] + names + keep[k0:]))
print(len(new), "groups:", ", ".join(f"{g['group_identifier']['name'][len(NAME):]} {len(g['items'])}" for g in new))
