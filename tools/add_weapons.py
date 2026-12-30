"""0.55.0: hammers (Vanguard), sabres (Fighter) and great axes (Barbarian), wood to netherite: items, recipes, icons, held models, creative groups. The daggers can be held too.
python3 add_weapons.py <add-on folder> <pack/resource_pack from art_scripts/scroll_rework/blades.py> <scroll_rework/weapons, for the icons>."""
import json, os, shutil, sys
ROOT, PACK, ART = sys.argv[1:4]
BP, RP = f"{ROOT}/behavior_pack", f"{ROOT}/resource_pack"
def rd(p): return json.load(open(p, encoding="utf-8"))
def wr(p, d): open(p, "w", encoding="utf-8").write(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
#        name         sword damage, uses, enchanting, material
TIERS = {"wooden": ("Wooden", 4, 59, 15, "minecraft:planks"), "stone": ("Stone", 5, 131, 5, "minecraft:cobblestone"), "copper": ("Copper", 5, 190, 13, "minecraft:copper_ingot"), "iron": ("Iron", 6, 250, 14, "minecraft:iron_ingot"),
         "golden": ("Golden", 4, 32, 22, "minecraft:gold_ingot"), "diamond": ("Diamond", 7, 1561, 10, "minecraft:diamond"), "netherite": ("Netherite", 8, 2031, 15, "minecraft:netherite_ingot")}
# more damage than a sword, seconds between two hits, tags (the animations and the scythe's two-handed grip read them), recipe
KINDS = {"hammer": ("Hammer", "hammers", "hammer/icon_beak", 3, 0.9, ["mcrpg:two_handed", "mcrpg:swing_hammer"], ["MMM", "MSM", " S "]),
         "sabre": ("Sabre", "sabres", "sabre/icon_sabre", 0, 0.35, ["minecraft:is_sword", "mcrpg:cast_blade", "mcrpg:swing_sabre"], [" M", "M ", "S "]),
         "great_axe": ("Great Axe", "great_axes", "axe/icon_axe", 1, 0.65, ["minecraft:is_axe", "mcrpg:cast_blade", "mcrpg:swing_axe"], ["MMM", "MS ", " S "])}
USE = {"use_duration": 72000, "movement_modifier": 1.0}
tex = rd(f"{RP}/textures/item_texture.json")
for k, (name, group, icon, more, secs, tags, pattern) in KINDS.items():
    for m, (mat, dmg, uses, ench, item) in TIERS.items():
        i = f"{m}_{k}"; repair = "minecraft:oak_planks" if m == "wooden" else item
        c = {"minecraft:icon": {"textures": {"default": f"mcrpg_{i}"}}, "minecraft:display_name": {"value": f"{mat} {name}"}, "minecraft:max_stack_size": 1, "minecraft:hand_equipped": True, "minecraft:damage": dmg + more,
             "minecraft:durability": {"max_durability": uses},
             "minecraft:repairable": {"repair_items": [{"items": [repair], "repair_amount": "context.other->query.remaining_durability + 0.05 * context.other->query.max_durability"}]},
             "minecraft:enchantable": {"slot": "axe" if k == "great_axe" else "sword", "value": ench}, "minecraft:can_destroy_in_creative": False, "minecraft:use_modifiers": USE,
             "minecraft:tags": {"tags": tags}, "minecraft:swing_duration": {"value": secs}}
        # the sabre has no wait, like Minecraft's sword: a mob is protected for .5 s after a hit, so a fixed .35 s would waste every second swing
        if k != "sabre": c["minecraft:cooldown"] = {"category": f"mcrpg_{k}", "duration": secs, "type": "attack"}
        if k == "great_axe": c["minecraft:digger"] = {"use_efficiency": True, "destroy_speeds": [{"block": {"tags": "q.any_tag('wood', 'log', 'minecraft:is_axe_item_destructible')"}, "speed": {"wooden": 2, "stone": 4, "copper": 5, "iron": 6, "golden": 12, "diamond": 8, "netherite": 9}[m]}]}
        if m == "netherite": c["minecraft:fire_resistant"] = {"value": True}
        wr(f"{BP}/items/{i}.json", {"format_version": "1.21.130", "minecraft:item": {"description": {"identifier": f"mcrpg:{i}", "menu_category": {"category": "equipment", "group": f"mcrpg:itemGroup.name.{group}"}}, "components": c}})
        d = {"identifier": f"mcrpg:recipe_{i}"}
        if m == "netherite": r = {"minecraft:recipe_smithing_transform": {"description": d, "tags": ["smithing_table"], "template": "minecraft:netherite_upgrade_smithing_template", "base": f"mcrpg:diamond_{k}", "addition": item, "result": f"mcrpg:{i}"}}
        else: r = {"minecraft:recipe_shaped": {"description": d, "tags": ["crafting_table"], "pattern": pattern, "key": {"M": {"tag" if m == "wooden" else "item": item}, "S": {"item": "minecraft:stick"}}, "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{i}"}}}
        wr(f"{BP}/recipes/{i}.json", {"format_version": "1.20.10", **r})
        shutil.copy(f"{ART}/{icon}_{m}.png", f"{RP}/textures/items/mcrpg_{i}.png")
        tex["texture_data"][f"mcrpg_{i}"] = {"textures": f"textures/items/mcrpg_{i}"}
wr(f"{RP}/textures/item_texture.json", tex)
RELICS = ["amethyst_sword", "geode_blade", "ember_brand", "quartz_axe", "pulse_axe", "frostbite_axe", "bone_maul", "dawnhammer"]   # 0.57.0: Hold for the relics too
for i in ["dagger", "umbral_chakram"] + [f"{m}_dagger" for m in TIERS if m != "iron"] + RELICS:   # Hold for the Rogue
    p = f"{BP}/items/{i}.json"; d = rd(p); c = d["minecraft:item"]["components"]; c["minecraft:use_modifiers"] = USE
    t = c.setdefault("minecraft:tags", {"tags": []})["tags"]; t.append("mcrpg:cast_blade") if "mcrpg:cast_blade" not in t else None
    wr(p, d)
cat = f"{BP}/item_catalog/crafting_item_catalog.json"; d = rd(cat); G = d["minecraft:crafting_items_catalog"]["categories"][0]["groups"]
names = {f"mcrpg:itemGroup.name.{v[1]}": k for k, v in KINDS.items()}
G[:] = [g for g in G if g["group_identifier"]["name"] not in names]
at = next(j for j, g in enumerate(G) if g["group_identifier"]["name"].endswith(".daggers"))
G[at:at] = [{"group_identifier": {"icon": f"mcrpg:iron_{k}", "name": n}, "items": [f"mcrpg:{m}_{k}" for m in TIERS]} for n, k in names.items()]
wr(cat, d)
for lang in ("en_US", "en_GB"):
    p = f"{RP}/texts/{lang}.lang"; L = open(p, encoding="utf-8").read().split("\n"); L = [x for x in L if x.split("=")[0] not in names]
    j = next(k for k, x in enumerate(L) if x.startswith("mcrpg:itemGroup.name.daggers="))
    L[j:j] = ["mcrpg:itemGroup.name.hammers=Hammers", "mcrpg:itemGroup.name.sabres=Sabres", "mcrpg:itemGroup.name.great_axes=Great Axes"]; open(p, "w", encoding="utf-8").write("\n".join(L))
for f in ["animations/player_held_weapons.animation.json", "animations/held_weapons.animation.json", "animations/new_weapons.animation.json", "animations/scythe.animation.json", "models/entity/held_sabre.geo.json", "models/entity/held_great_axe.geo.json"]:
    shutil.copy(f"{PACK}/{f}", f"{RP}/{f}")
# what each is made of, for the Grimoire and the item's text (make_recipes_js.py is out of date: it would drop every scroll)
p = f"{BP}/scripts/engine/recipes.js"; head, body = open(p, encoding="utf-8").read().split("export const RECIPES = ", 1); table = json.loads(body.rstrip().rstrip(";"))
for k, v in KINDS.items():
    count = "".join(v[6]).count("M"); sticks = "".join(v[6]).count("S")
    for m, (_, _, _, _, item) in TIERS.items():
        if m == "netherite": continue
        mat = {"wooden": "any planks"}.get(m, item.split(":")[1].replace("_", " ") + "s")
        table[f"{m}_{k}"] = f"{count} {mat} + " + (f"{sticks} sticks" if sticks > 1 else "stick")
open(p, "w", encoding="utf-8").write(head + "export const RECIPES = " + json.dumps(table, indent=1, ensure_ascii=False) + ";\n")
n = 0
for d_ in ("attachables", "textures/entity/held"):
    for f in os.listdir(f"{PACK}/{d_}"):
        if any(f.endswith(f"_{k}.{e}") for k in KINDS for e in ("json", "png")) or (d_ == "attachables" and "dagger" in f): shutil.copy(f"{PACK}/{d_}/{f}", f"{RP}/{d_}/{f}"); n += 1
print(len(KINDS) * len(TIERS), "weapons,", n, "held files")
