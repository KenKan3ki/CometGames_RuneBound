"""0.16.0: the ten class armour sets, with John's own models, textures and icons (art/john_textures_dec23).
Item files and attachables come from armor_v3 (built with the bedrock-mob skill's armorkit, same ids and geometry names as
his models). Plain iron-level stats; recipes below and set bonuses in scripts/engine/armor_sets.js (0.17.0). Repaired with iron.
Safe to rerun. Usage: python3 -I install_armor.py <src root>"""
import json, os, shutil, sys
root = sys.argv[1]; BP, RP = os.path.join(root, "behavior_pack"), os.path.join(root, "resource_pack")
HERE = os.path.dirname(os.path.abspath(__file__)); MC = os.path.dirname(HERE)
V3 = os.path.join(MC, "armor_v3", "out"); VBP, VRP = os.path.join(V3, "RuneboundClassArmor_BP"), os.path.join(V3, "RuneboundClassArmor_RP")
ART = os.path.join(MC, "art", "john_textures_dec23")
SETS = ["berserker", "bulwark", "duelist", "falconer", "nightblade", "runecaster", "lightbearer", "minstrel", "binder", "gravecaller"]
PIECES = ["helmet", "chestplate", "leggings", "boots"]
def cp(a, b): os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copyfile(a, b)
names = dict(l.strip().split("=", 1) for l in open(os.path.join(VRP, "texts", "en_US.lang")) if "=" in l and l.startswith("item.mcrpg:"))
it_path = os.path.join(RP, "textures", "item_texture.json"); it = json.load(open(it_path))
for s in SETS:
    cp(os.path.join(ART, "armor_textures", f"{s}.png"), os.path.join(RP, "textures/models/armor", f"{s}.png"))
    cp(os.path.join(ART, "armor_textures", f"{s}_mers.png"), os.path.join(RP, "textures/models/armor", f"{s}_mers.png"))
    cp(os.path.join(ART, "armor_textures", f"{s}.texture_set.json"), os.path.join(RP, "textures/models/armor", f"{s}.texture_set.json"))
    for p in PIECES:
        n = f"{s}_{p}"
        j = json.load(open(os.path.join(VBP, "items", f"{n}.json"))); c = j["minecraft:item"]["components"]
        c["minecraft:repairable"]["repair_items"][0]["items"] = ["minecraft:iron_ingot"]
        open(os.path.join(BP, "items", f"{n}.json"), "w").write(json.dumps(j, indent=2) + "\n")
        cp(os.path.join(VRP, "attachables", f"{n}.json"), os.path.join(RP, "attachables", f"{n}.json"))
        cp(os.path.join(ART, "armor_models", f"{n}.geo.json"), os.path.join(RP, "models/entity", f"{n}.geo.json"))
        cp(os.path.join(ART, "armor_items", f"{n}.png"), os.path.join(RP, "textures/items", f"{n}.png"))
        it["texture_data"][f"mcrpg:{n}"] = {"textures": f"textures/items/{n}"}
open(it_path, "w").write(json.dumps(it, indent=2) + "\n")
# 0.17.0 recipes (John approved Dec 24): the matching iron piece plus 2 of the set's material, crafted shapeless.
MATERIAL = {"duelist": "minecraft:red_wool", "bulwark": "minecraft:blue_wool", "berserker": "minecraft:rabbit_hide", "nightblade": "minecraft:ink_sac",
            "falconer": "minecraft:feather", "runecaster": "minecraft:lapis_lazuli", "lightbearer": "minecraft:gold_ingot", "minstrel": "minecraft:noteblock",
            "binder": "minecraft:amethyst_shard", "gravecaller": "minecraft:bone"}
os.makedirs(os.path.join(BP, "recipes"), exist_ok=True)
for s in SETS:
    for p in PIECES:
        n = f"{s}_{p}"
        open(os.path.join(BP, "recipes", f"{n}.json"), "w").write(json.dumps({"format_version": "1.20.10", "minecraft:recipe_shapeless": {
            "description": {"identifier": f"mcrpg:recipe_{n}"}, "tags": ["crafting_table"],
            "ingredients": [{"item": f"minecraft:iron_{p}"}, {"item": MATERIAL[s]}, {"item": MATERIAL[s]}], "result": {"item": f"mcrpg:{n}"}}}, indent=2) + "\n")
for lang in ("en_US.lang", "en_GB.lang"):     # the names: "Berserker's Horned Cap" and so on
    lp = os.path.join(RP, "texts", lang); lines = [l for l in open(lp).read().splitlines() if not any(l.startswith(f"item.mcrpg:{s}_") for s in SETS)]
    lines += [f"item.mcrpg:{s}_{p}={names[f'item.mcrpg:{s}_{p}']}" for s in SETS for p in PIECES]
    open(lp, "w").write("\n".join(lines) + "\n")
print(len(SETS) * len(PIECES), "armour pieces installed")
