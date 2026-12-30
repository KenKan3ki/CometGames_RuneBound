"""Phase 5 class weapons that are new items (the Rogue's dagger so far): item, recipe and icon.
Usage: python3 -I make_items_phase5.py <src root>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import art_icons
root = sys.argv[1]
BP, RP = os.path.join(root, "behavior_pack"), os.path.join(root, "resource_pack")
def dump(p, o): open(p, "w").write(json.dumps(o, indent=2) + "\n")

# The dagger in vanilla tiers. Damage is 2 under the matching Bedrock sword; durability and enchantability
# match the vanilla sword of that tier. mcrpg:dagger stays the iron one so daggers made before 0.7.0 still work.
def dagger(name, damage, durability, ench, mat, repair=None):
    d = {"name": name, "damage": damage, "durability": durability, "ench": ench, "repair": repair or mat}
    if mat: d["recipe"] = {"pattern": ["I", "S"], "key": {"I": mat, "S": "minecraft:stick"}}
    return d
ITEMS = {
    "wooden_dagger": dagger("Wooden Dagger", 3, 59, 15, {"tag": "minecraft:planks"}, "minecraft:oak_planks"),
    "stone_dagger": dagger("Stone Dagger", 4, 131, 5, {"tag": "minecraft:stone_tool_materials"}, "minecraft:cobblestone"),
    "copper_dagger": dagger("Copper Dagger", 4, 190, 13, "minecraft:copper_ingot"),
    "dagger": dagger("Iron Dagger", 5, 250, 14, "minecraft:iron_ingot"),
    "golden_dagger": dagger("Golden Dagger", 3, 32, 22, "minecraft:gold_ingot"),
    "diamond_dagger": dagger("Diamond Dagger", 6, 1561, 10, "minecraft:diamond"),
    "netherite_dagger": dagger("Netherite Dagger", 7, 2031, 15, None, "minecraft:netherite_ingot"),
}
SMITHING = {"netherite_dagger": "diamond_dagger"}   # netherite upgrade, like vanilla
it_path = os.path.join(RP, "textures/item_texture.json"); it = json.load(open(it_path))
for i, d in ITEMS.items():
    tex = f"mcrpg_{i}"
    dump(os.path.join(BP, "items", f"{i}.json"), {"format_version": "1.21.60", "minecraft:item": {
        "description": {"identifier": f"mcrpg:{i}", "menu_category": {"category": "equipment", "group": "minecraft:itemGroup.name.sword"}},
        "components": {
            "minecraft:icon": {"textures": {"default": tex}},
            "minecraft:display_name": {"value": d["name"]},
            "minecraft:max_stack_size": 1,
            "minecraft:hand_equipped": True,
            "minecraft:damage": d["damage"],
            "minecraft:durability": {"max_durability": d["durability"]},
            "minecraft:repairable": {"repair_items": [{"items": [d["repair"]], "repair_amount": "context.other->query.remaining_durability + 0.05 * context.other->query.max_durability"}]},
            "minecraft:enchantable": {"slot": "sword", "value": d["ench"]},
            "minecraft:can_destroy_in_creative": False,
            "minecraft:tags": {"tags": ["minecraft:is_sword"]},
        }}})
    if i in SMITHING:
        dump(os.path.join(BP, "recipes", f"{i}.json"), {"format_version": "1.20.10", "minecraft:recipe_smithing_transform": {
            "description": {"identifier": f"mcrpg:recipe_{i}"}, "tags": ["smithing_table"],
            "template": "minecraft:netherite_upgrade_smithing_template", "base": f"mcrpg:{SMITHING[i]}",
            "addition": "minecraft:netherite_ingot", "result": f"mcrpg:{i}"}})
    else:
        r = d["recipe"]
        dump(os.path.join(BP, "recipes", f"{i}.json"), {"format_version": "1.20.10", "minecraft:recipe_shaped": {
            "description": {"identifier": f"mcrpg:recipe_{i}"}, "tags": ["crafting_table"], "pattern": r["pattern"],
            "key": {k: (v if isinstance(v, dict) else {"item": v}) for k, v in r["key"].items()}, "result": {"item": f"mcrpg:{i}"}}})
    art_icons.icon(i).save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
dump(it_path, it)
print("items:", ", ".join(ITEMS))

# The Cleric's sceptre: one item like the plain wand. It can be held to charge the Hold skill (use_modifiers, same
# 1.5 s as the wands; movement_modifier 1.0 because the script adds its own slowdown). Recipe: stick + gold ingot +
# sunflower, all from the overworld surface so a new Cleric can make one early.
import sceptre_crystal   # 0.10.0: John picked the crystal design (centred, seated in a cup); kinds like the wand's
SCEPTRES = {   # id: (name, recipe ingredients). The plain one is the first a Cleric makes; the others start from it.
    "sceptre": ("Sceptre", ["minecraft:stick", "minecraft:gold_ingot", "minecraft:sunflower"]),
    "sceptre_amethyst": ("Amethyst Sceptre", ["mcrpg:sceptre", "minecraft:amethyst_block"]),
    "sceptre_golden": ("Golden Sceptre", ["mcrpg:sceptre", "minecraft:gold_block", "minecraft:glistering_melon_slice"]),
    "sceptre_bone": ("Bone Sceptre", ["mcrpg:sceptre", "minecraft:bone_block", "minecraft:soul_torch"]),
    "sceptre_prismarine": ("Prismarine Sceptre", ["mcrpg:sceptre", "minecraft:prismarine_shard", "minecraft:prismarine_crystals"]),
}
it = json.load(open(it_path))
for sid, (name, recipe) in SCEPTRES.items():
    tex = f"mcrpg_{sid}"
    dump(os.path.join(BP, "items", f"{sid}.json"), {"format_version": "1.21.60", "minecraft:item": {
        "description": {"identifier": f"mcrpg:{sid}", "menu_category": {"category": "equipment"}},
        "components": {
            "minecraft:icon": {"textures": {"default": tex}},
            "minecraft:display_name": {"value": name},
            "minecraft:max_stack_size": 1,
            "minecraft:hand_equipped": True,
            "minecraft:use_modifiers": {"use_duration": 1.5, "movement_modifier": 1.0},
        }}})
    dump(os.path.join(BP, "recipes", f"{sid}.json"), {"format_version": "1.20.10", "minecraft:recipe_shapeless": {
        "description": {"identifier": f"mcrpg:recipe_{sid}"}, "tags": ["crafting_table"],
        "ingredients": [{"item": i} for i in recipe], "result": {"item": f"mcrpg:{sid}"}}})
    art_icons.draw(sceptre_crystal.build(sid)).save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
dump(it_path, it)
# 0.11.0: the Bard's instruments (art in instruments_art.py). Each is its own recipe; all can be held for the Finale.
import instruments_art, instruments_options, drumkit_art
# John's picks (08:08-08:12 UTC): guitar, flute and war horn as they were; the tall harp (option 2); the drum is the field drum
INSTRUMENT_ART = {"guitar": instruments_art.INSTR["guitar"], "flute": instruments_art.INSTR["flute"], "horn": instruments_art.INSTR["horn"],
                  "harp": instruments_options.harp_b(), "drum": drumkit_art.snare_b()}
P = {"tag": "minecraft:planks"}
INSTRUMENTS = {   # id: (name, art key, ingredients)
    "guitar": ("Guitar", "guitar", [P, P, "minecraft:stick", "minecraft:string", "minecraft:string"]),
    "flute": ("Flute", "flute", ["minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:gold_nugget"]),
    "drum": ("War Drum", "drum", ["minecraft:leather", "minecraft:leather", {"tag": "minecraft:logs"}, "minecraft:string", "minecraft:red_dye"]),
    "harp": ("Harp", "harp", ["minecraft:gold_ingot", "minecraft:gold_ingot", "minecraft:gold_ingot", "minecraft:string", "minecraft:string", "minecraft:string"]),
    "horn": ("War Horn", "horn", ["minecraft:goat_horn", "minecraft:gold_ingot", "minecraft:leather"]),
}
it = json.load(open(it_path))
for iid, (name, art, recipe) in INSTRUMENTS.items():
    tex = f"mcrpg_{iid}"
    dump(os.path.join(BP, "items", f"{iid}.json"), {"format_version": "1.21.60", "minecraft:item": {
        "description": {"identifier": f"mcrpg:{iid}", "menu_category": {"category": "equipment"}},
        "components": {
            "minecraft:icon": {"textures": {"default": tex}},
            "minecraft:display_name": {"value": name},
            "minecraft:max_stack_size": 1,
            "minecraft:hand_equipped": True,
            "minecraft:use_modifiers": {"use_duration": 1.5, "movement_modifier": 1.0},
        }}})
    dump(os.path.join(BP, "recipes", f"{iid}.json"), {"format_version": "1.20.10", "minecraft:recipe_shapeless": {
        "description": {"identifier": f"mcrpg:recipe_{iid}"}, "tags": ["crafting_table"],
        "ingredients": [i if isinstance(i, dict) else {"item": i} for i in recipe], "result": {"item": f"mcrpg:{iid}"}}})
    art_icons.draw(INSTRUMENT_ART[art]).save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
dump(it_path, it)
# 0.12.0: the Summoner's staves (hand-drawn in staff_hand.py, design B: the crook, which John picked). Recipe: a stick, a slime ball
# and an emerald, so a new Summoner can make one early.
import staff_hand
# John picked the crook (design B) and asked for kinds like the sceptre's; each kind starts from the plain staff.
STAVES = {
    "summoning_staff": ("Summoning Staff", "B", ["minecraft:stick", "minecraft:stick", "minecraft:slime_ball", "minecraft:emerald"]),
    "staff_amethyst": ("Amethyst Staff", "B", ["mcrpg:summoning_staff", "minecraft:amethyst_block"]),
    "staff_bone": ("Bone Staff", "B", ["mcrpg:summoning_staff", "minecraft:bone_block", "minecraft:bone"]),
    "staff_blaze": ("Blaze Staff", "B", ["mcrpg:summoning_staff", "minecraft:blaze_rod", "minecraft:magma_cream"]),
    "staff_golden": ("Golden Staff", "B", ["mcrpg:summoning_staff", "minecraft:gold_block", "minecraft:golden_carrot"]),
}
it = json.load(open(it_path))
for sid, (name, design, recipe) in STAVES.items():
    tex = f"mcrpg_{sid}"
    dump(os.path.join(BP, "items", f"{sid}.json"), {"format_version": "1.21.60", "minecraft:item": {
        "description": {"identifier": f"mcrpg:{sid}", "menu_category": {"category": "equipment"}},
        "components": {
            "minecraft:icon": {"textures": {"default": tex}},
            "minecraft:display_name": {"value": name},
            "minecraft:max_stack_size": 1,
            "minecraft:hand_equipped": True,
            "minecraft:use_modifiers": {"use_duration": 1.5, "movement_modifier": 1.0},
        }}})
    dump(os.path.join(BP, "recipes", f"{sid}.json"), {"format_version": "1.20.10", "minecraft:recipe_shapeless": {
        "description": {"identifier": f"mcrpg:recipe_{sid}"}, "tags": ["crafting_table"],
        "ingredients": [{"item": i} for i in recipe], "result": {"item": f"mcrpg:{sid}"}}})
    staff_hand.build(design, sid).save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
dump(it_path, it)
# 0.13.0: the Necromancer's scythe, the 22x22 crescent John picked (scythe22.py), held big by an attachable
# (scythe_attachable.py). It hits like an iron sword. Recipe: 2 sticks, 2 iron ingots and a bone.
import necro_art, scythe_attachable
# 12:05 John: "Make it material tiers" (not kinds). Like the daggers: damage, durability and enchantability follow the
# vanilla sword of the tier; recipe 2 sticks + 2 of the material + a bone; netherite by smithing from diamond.
# mcrpg:scythe stays the iron one (the scythe John picked first).
def tier(name, art, damage, durability, ench, mat, repair=None):
    return (name, art, damage, durability, ench, mat, repair or mat)
SCYTHE_ITEMS = {
    "wooden_scythe": tier("Wooden Scythe", "wooden", 4, 59, 15, {"tag": "minecraft:planks"}, "minecraft:oak_planks"),
    "stone_scythe": tier("Stone Scythe", "stone", 5, 131, 5, {"tag": "minecraft:stone_tool_materials"}, "minecraft:cobblestone"),
    "copper_scythe": tier("Copper Scythe", "copper", 5, 190, 13, "minecraft:copper_ingot"),
    "scythe": tier("Iron Scythe", "plain", 6, 250, 14, "minecraft:iron_ingot"),
    "golden_scythe": tier("Golden Scythe", "golden", 4, 32, 22, "minecraft:gold_ingot"),
    "diamond_scythe": tier("Diamond Scythe", "diamond", 7, 1561, 10, "minecraft:diamond"),
    "netherite_scythe": tier("Netherite Scythe", "netherite", 8, 2031, 15, None, "minecraft:netherite_ingot"),
}
SCYTHE_SMITHING = {"netherite_scythe": "diamond_scythe"}
it = json.load(open(it_path))
for sid, (name, kind, damage, durability, ench, mat, repair) in SCYTHE_ITEMS.items():
    tex = f"mcrpg_{sid}"
    dump(os.path.join(BP, "items", f"{sid}.json"), {"format_version": "1.21.60", "minecraft:item": {
        "description": {"identifier": f"mcrpg:{sid}", "menu_category": {"category": "equipment", "group": "minecraft:itemGroup.name.sword"}},
        "components": {
            "minecraft:icon": {"textures": {"default": tex}},
            "minecraft:display_name": {"value": name},
            "minecraft:max_stack_size": 1,
            "minecraft:hand_equipped": True,
            "minecraft:damage": damage,
            "minecraft:durability": {"max_durability": durability},
            "minecraft:repairable": {"repair_items": [{"items": [repair], "repair_amount": "context.other->query.remaining_durability + 0.05 * context.other->query.max_durability"}]},
            "minecraft:enchantable": {"slot": "sword", "value": ench},
            "minecraft:can_destroy_in_creative": False,
            "minecraft:use_modifiers": {"use_duration": 1.5, "movement_modifier": 1.0},
        }}})
    if sid in SCYTHE_SMITHING:
        dump(os.path.join(BP, "recipes", f"{sid}.json"), {"format_version": "1.20.10", "minecraft:recipe_smithing_transform": {
            "description": {"identifier": f"mcrpg:recipe_{sid}"}, "tags": ["smithing_table"],
            "template": "minecraft:netherite_upgrade_smithing_template", "base": f"mcrpg:{SCYTHE_SMITHING[sid]}",
            "addition": "minecraft:netherite_ingot", "result": f"mcrpg:{sid}"}})
    else:
        m = mat if isinstance(mat, dict) else {"item": mat}
        dump(os.path.join(BP, "recipes", f"{sid}.json"), {"format_version": "1.20.10", "minecraft:recipe_shapeless": {
            "description": {"identifier": f"mcrpg:recipe_{sid}"}, "tags": ["crafting_table"],
            "ingredients": [{"item": "minecraft:stick"}, {"item": "minecraft:stick"}, m, m, {"item": "minecraft:bone"}], "result": {"item": f"mcrpg:{sid}"}}})
    necro_art.scythe(kind).save(os.path.join(RP, "textures/items", f"{tex}.png"))
    it["texture_data"][tex] = {"textures": f"textures/items/{tex}"}
dump(it_path, it)
scythe_attachable.remove(RP, tuple(SCYTHE_ITEMS))   # 0.16.1: held at normal size, like a vanilla tool
import john_art; print(john_art.apply(RP), "of John's icons put in")   # 0.16.0: his art replaces the drawn icons above
print("sceptres, instruments, staves and scythe done")
