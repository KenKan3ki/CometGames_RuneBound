"""Icons, item files, recipes/loot for the trinkets. python3 install.py <src folder>. Scripts are edited in src itself."""
import json, sys, re, os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / "art"))
import trinkets as ART
from sheet import icon
SRC = Path(sys.argv[1]); BP, RP = SRC / "behavior_pack", SRC / "resource_pack"
PICKS = {"tide_pearl": 1, "magpie_hook": 1, "echo_bell": 1, "vine_hook": 1, "ender_anchor": 1, "saints_knucklebone": 2}   # John, Dec 29 22:43
NAMES = {"tide_pearl": "Tide Pearl", "magpie_hook": "Magpie Hook", "echo_bell": "Echo Bell", "vine_hook": "Vine Hook", "ender_anchor": "Ender Anchor", "saints_knucklebone": "Saint's Knucklebone"}
CHARGED = ["blood_chalice", "ember_lantern", "evoker_signet", "frostheart", "raven_feather", "storm_jar"]
load = lambda p: json.loads(re.sub(r"^\s*//.*$", "", p.read_text("utf-8"), flags=re.M))
dump = lambda p, d: p.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", "utf-8")
# the bar under the item is its durability: 1000 = full. No hit wears it down, and it can't break.
# The Trinket Pouch will need minecraft:storage_weight_modifier (16) here. Left out until John's pouch test shows that the game takes it.
BAR = {"minecraft:durability": {"max_durability": 1000, "damage_chance": {"min": 0, "max": 0}}}
tex = load(RP / "textures/item_texture.json")
for k, n in PICKS.items():
    icon(f"{k}_{n}").save(RP / f"textures/items/mcrpg_{k}.png"); tex["texture_data"][f"mcrpg_{k}"] = {"textures": f"textures/items/mcrpg_{k}"}
    d = load(BP / "items/ember_lantern.json"); i = d["minecraft:item"]; i["description"]["identifier"] = f"mcrpg:{k}"; c = i["components"]
    c["minecraft:icon"]["textures"]["default"] = f"mcrpg_{k}"; c["minecraft:display_name"]["value"] = NAMES[k]; c.pop("minecraft:cooldown", None); c.update(BAR); dump(BP / f"items/{k}.json", d)
for k in CHARGED:
    p = BP / f"items/{k}.json"; d = load(p); c = d["minecraft:item"]["components"]; c.pop("minecraft:cooldown", None); c.update(BAR); dump(p, d)
dump(RP / "textures/item_texture.json", tex)
p = BP / "item_catalog/crafting_item_catalog.json"; cat = load(p)
for g in (g for c in cat["minecraft:crafting_items_catalog"]["categories"] for g in c["groups"]):
    if g["group_identifier"]["name"] == "mcrpg:itemGroup.name.relics":
        g["items"] = [x for x in g["items"] if x[6:] not in PICKS]; at = g["items"].index("mcrpg:star_compass") + 1; g["items"][at:at] = [f"mcrpg:{k}" for k in PICKS]
dump(p, cat)
print("installed")
# ---- where they are found (John, Dec 29 22:45: "trinkets shouldnt be craftable imo", then "Yes, do it that way" to chests): one roll a chest, chance in percent.
# About one chest in three, less where a place has many chests, so a whole one gives about the same.
CHESTS = {"shipwrecktreasure": ("tide_pearl", 33), "underwater_ruin_big": ("tide_pearl", 33), "jungle_temple": ("vine_hook", 33), "ancient_city": ("echo_bell", 12), "end_city_treasure": ("ender_anchor", 20),
    "desert_pyramid": ("saints_knucklebone", 15), "abandoned_mineshaft": ("magpie_hook", 12), "pillager_outpost": ("raven_feather", 33), "simple_dungeon": ("blood_chalice", 33), "ruined_portal": ("ember_lantern", 33),
    "bastion_treasure": ("ember_lantern", 33), "woodland_mansion": ("evoker_signet", 25), "igloo_chest": ("frostheart", 33), "trial_chambers/reward_rare": ("storm_jar", 12), "trial_chambers/reward_ominous_rare": ("storm_jar", 33),
    "stronghold_library": ("star_compass", 33), "buriedtreasure": ("star_compass", 33)}
def loot(igloo):
    """igloo: Mojang's own igloo_chest.json (bedrock-samples), the one table here that the add-on didn't change before."""
    C = BP / "loot_tables/chests"
    if not (C / "igloo_chest.json").exists(): (C / "igloo_chest.json").write_text(json.dumps(load(Path(igloo)), indent=1) + "\n")
    ours = {f"mcrpg:{t}" for t, _ in CHESTS.values()}
    for name, (t, pct) in CHESTS.items():
        p = C / f"{name}.json"; d = load(p); d["pools"] = [q for q in d["pools"] if not any(e.get("name") in ours for e in q["entries"])]
        d["pools"].append({"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{t}", "weight": pct}, {"type": "empty", "weight": 100 - pct}]}); p.write_text(json.dumps(d, indent=1) + "\n")
    for t in {x for x, _ in CHESTS.values()}: (BP / f"recipes/{t}.json").unlink(missing_ok=True)
if len(sys.argv) > 2: loot(sys.argv[2]); print("in chests")
