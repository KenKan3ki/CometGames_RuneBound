#!/usr/bin/env python3
"""0.64.0: it writes the foods into Minecraft's own creative groups. Run creative_groups.py after it.
Puts the food (butcher table, crops) into Runebound. python3 install.py ROOT ART VANILLA [crops|nocrops]
ROOT = folder with behavior_pack/ and resource_pack/ (a local copy). ART = folder with icons/, blocks/, crops/. VANILLA = Mojang's drop files and item pictures (only read: for the raw animals' shape and the drop files).
Safe to run again: every file it writes is its own, and it only adds its own rows to the shared ones."""
import json, re, shutil, sys; from pathlib import Path; from PIL import Image; import relief
ROOT, ART, VAN = map(Path, sys.argv[1:4]); CROPS_ON = "nocrops" not in sys.argv; BP, RP = ROOT / "behavior_pack", ROOT / "resource_pack"; HERE = Path(__file__).resolve().parent
def J(p, d): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
def load(p): return json.loads(re.sub(r"^\s*//.*$", "", p.read_text(encoding="utf-8-sig"), flags=re.M))
upper = lambda s: s.replace("_", " ").title().replace(" Of ", " of ").replace(" And ", " and ").replace(" In ", " in ")
lang, icons, terrain, sounds = {}, {}, {}, {}

# ---------------------------------------------------------------- items
def item(name, title, comp, cat, group=None):
    menu = {"category": cat, **({"group": group} if group else {})}
    J(BP / f"items/{name}.json", {"format_version": "1.21.130", "minecraft:item": {"description": {"identifier": f"mcrpg:{name}", "menu_category": menu}, "components": {"minecraft:icon": {"textures": {"default": f"mcrpg_{name}"}}, "minecraft:display_name": {"value": title}, **comp}}})
    shutil.copy(ART / f"icons/{name}.png", RP / f"textures/items/mcrpg_{name}.png"); icons[f"mcrpg_{name}"] = {"textures": f"textures/items/mcrpg_{name}"}
def food(name, title, hunger, sat, group, tags=(), cat="equipment", always=False, seconds=1.6, more={}):
    item(name, title, {"minecraft:food": {"nutrition": hunger, "saturation_modifier": sat, "can_always_eat": always}, "minecraft:use_animation": "eat", "minecraft:use_modifiers": {"use_duration": seconds, "movement_modifier": .35}, "minecraft:tags": {"tags": ["minecraft:is_food", *tags]}, **more}, cat, group)
RAW, COOKED = "minecraft:itemGroup.name.rawFood", "minecraft:itemGroup.name.cookedFood"
# raw, cooked, hunger points of the cooked one (the plan's icons times 2)
CUTS = [("beef_loin", "loin_steak", 10), ("beef_ribs", "grilled_ribs", 6), ("raw_ham", "roast_ham", 10), ("pork_belly", "bacon", 6), ("leg_of_lamb", "roast_leg_of_lamb", 8), ("lamb_rack", "roast_lamb_rack", 6), ("goat_leg", "roast_goat_leg", 8),
        ("goat_meat", "cooked_goat_meat", 6), ("chicken_breast", "grilled_chicken_breast", 6), ("chicken_drumstick", "fried_drumstick", 3), ("rabbit_leg", "roast_rabbit_leg", 3), ("fish_fillet", "cooked_fillet", 4),
        ("horse_meat", "horse_steak", 8), ("camel_meat", "camel_roast", 8), ("llama_meat", "llama_jerky", 5), ("hoglin_ham", "roast_hoglin_ham", 10), ("bear_meat", "bear_roast", 8), ("turtle_flipper", "grilled_turtle_flipper", 5), ("armadillo_meat", "armadillo_in_shell", 6),
        ("sniffer_steak", "herbed_sniffer_steak", 9), ("strider_leg", "roast_strider_leg", 6), ("squid_tentacle", "grilled_tentacle", 4), ("dunelatch_leg", "roast_dunelatch_leg", 6),
        # 0.34.0: more cuts, each one a real butcher's cut (strider after ostrich, sniffer after beef, Dunelatch after the tarantulas of Cambodia)
        ("horse_sirloin", "seared_horse_sirloin", 8), ("horse_flank", "grilled_horse_flank", 6), ("camel_hump", "roast_camel_hump", 8), ("camel_brisket", "smoked_camel_brisket", 8), ("llama_neck", "roast_llama_neck", 6), ("llama_shoulder", "roast_llama_shoulder", 8),
        ("hoglin_ribs", "grilled_hoglin_ribs", 8), ("hoglin_cheek", "braised_hoglin_cheek", 6), ("bear_paw", "roast_bear_paw", 8), ("bear_loin", "roast_bear_loin", 8), ("turtle_neck", "stewed_turtle_neck", 4), ("turtle_tail", "stewed_turtle_tail", 3),
        ("sniffer_rib_steak", "grilled_sniffer_rib_steak", 10), ("sniffer_tongue", "roast_sniffer_tongue", 6), ("armadillo_leg", "fried_armadillo_leg", 4), ("strider_fillet", "seared_strider_fillet", 6), ("squid_tube", "calamari", 4), ("dunelatch_body", "roast_dunelatch_body", 7),
        ("beef_shank", "braised_beef_shank", 8), ("pork_ribs", "barbecue_pork_ribs", 6), ("lamb_shank", "braised_lamb_shank", 6), ("goat_shoulder", "roast_goat_shoulder", 8), ("chicken_wing", "fried_chicken_wing", 2), ("rabbit_saddle", "roast_rabbit_saddle", 5), ("salmon_steak", "grilled_salmon_steak", 6)]
CARCASS = {"cow": "beef", "pig": "porkchop", "sheep": "mutton", "goat": "mcrpg:goat_meat",
           "horse": "mcrpg:horse_meat", "donkey": "mcrpg:horse_meat", "mule": "mcrpg:horse_meat", "camel": "mcrpg:camel_meat", "llama": "mcrpg:llama_meat", "hoglin": "porkchop", "polar_bear": "mcrpg:bear_meat", "turtle": "mcrpg:turtle_flipper",
           "armadillo": "mcrpg:armadillo_meat", "sniffer": "mcrpg:sniffer_steak", "strider": "mcrpg:strider_leg", "squid": "mcrpg:squid_tentacle", "dunelatch": "mcrpg:dunelatch_leg"}       # one raw meat without a table
QUICK = {"llama_jerky": .8}                                  # seconds to eat: jerky is a snack for the road
LAVA = {"strider_leg", "roast_strider_leg", "strider_fillet", "seared_strider_fillet", "strider_carcass"}  # a strider dies over lava, so what it leaves doesn't burn
safe = lambda n: {"minecraft:fire_resistant": {"value": True}} if n in LAVA else {}
for raw, cooked, h in CUTS:
    kind = "minecraft:is_fish" if raw in ("fish_fillet", "squid_tentacle", "squid_tube", "salmon_steak") else "minecraft:is_meat"
    food(raw, upper(raw), max(1, round(h * .35)), .3, RAW, [kind], more=safe(raw)); food(cooked, upper(cooked), h, .8, COOKED, [kind, "minecraft:is_cooked"], seconds=QUICK.get(cooked, 1.6), more=safe(cooked))
    J(BP / f"recipes/{cooked}.json", {"format_version": "1.20.10", "minecraft:recipe_furnace": {"description": {"identifier": f"mcrpg:recipe_{cooked}"}, "tags": ["furnace", "smoker", "campfire", "soul_campfire"], "input": f"mcrpg:{raw}", "output": f"mcrpg:{cooked}"}})
for a, meat in CARCASS.items():
    item(f"{a}_carcass", f"{upper(a)} Carcass", {"minecraft:max_stack_size": 16, **safe(f"{a}_carcass")}, "equipment", RAW)
    J(BP / f"recipes/{a}_carcass_by_hand.json", {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": f"mcrpg:recipe_{a}_carcass_by_hand"}, "tags": ["crafting_table"], "ingredients": [{"item": f"mcrpg:{a}_carcass"}], "unlock": [{"item": f"mcrpg:{a}_carcass"}], "result": {"item": meat if ":" in meat else f"minecraft:{meat}"}}})
item("fat", "Fat", {}, "equipment", RAW)
item("cleaver", "Cleaver", {"minecraft:max_stack_size": 1, "minecraft:hand_equipped": True, "minecraft:damage": 5, "minecraft:durability": {"max_durability": 250}, "minecraft:enchantable": {"slot": "sword", "value": 14}, "minecraft:can_destroy_in_creative": False,
     "minecraft:repairable": {"repair_items": [{"items": ["minecraft:iron_ingot"], "repair_amount": "context.other->query.remaining_durability + 0.05 * context.other->query.max_durability"}]}}, "equipment")
def shaped(name, pattern, key, out=None):
    J(BP / f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": f"mcrpg:recipe_{name}"}, "tags": ["crafting_table"], "pattern": pattern, "key": key, "unlock": [{"item": "minecraft:iron_ingot"}], "result": {"item": f"mcrpg:{out or name}"}}})
I = lambda n: {"item": f"minecraft:{n}"}
shaped("cleaver", ["II", "S "], {"I": I("iron_ingot"), "S": I("stick")})
shaped("butcher_table", [" I ", "LTL", "PPP"], {"I": I("iron_ingot"), "L": I("leather"), "T": I("crafting_table"), "P": {"tag": "minecraft:planks"}})

# ---------------------------------------------------------------- the table. The animal lies on it as a low relief made from its picture; each chop takes a strip of it away, hind end first
src = (HERE.parent / "scripts/food/animals.js" if (HERE.parent / "scripts/food/animals.js").exists() else BP / "scripts/food/animals.js").read_text()
ANIMALS = [(m[0], m[1], len(re.findall(r"\[\[", m[2])) and m[2].count("]]")) for m in re.findall(r'\{ id: "(\w+)", mobs: \[[^\]]*\], item: "([\w:]+)",\s*chops: \[(.*?)\](?:, extra|,\n\s*extra)', src, re.S)]
VANILLA_ICON = {"minecraft:chicken": "chicken_raw", "minecraft:rabbit": "rabbit_raw", "minecraft:cod": "fish_raw", "minecraft:salmon": "fish_salmon_raw", "minecraft:tropical_fish": "fish_clownfish_raw"}
for n in ("top", "side", "bottom"): shutil.copy(ART / f"blocks/mcrpg_butcher_table_{n}.png", RP / f"textures/blocks/mcrpg_butcher_table_{n}.png"); terrain[f"mcrpg_butcher_table_{n}"] = {"textures": f"textures/blocks/mcrpg_butcher_table_{n}"}
F = lambda inst: {"uv": [0, 0], "uv_size": [16, 16], "material_instance": inst}
TABLE = {"name": "table", "pivot": [0, 0, 0], "cubes": [{"origin": [-8, 0, -8], "size": [16, 16, 16], "uv": {"up": F("top"), "down": F("bottom"), **{s: F("side") for s in ("north", "south", "east", "west")}}}]}
def geo(name, bones, h=16): return {"description": {"identifier": f"geometry.mcrpg.{name}", "texture_width": 16, "texture_height": 16, "visible_bounds_width": 2, "visible_bounds_height": 2, "visible_bounds_offset": [0, .5, 0]}, "bones": bones}
side = {"render_method": "opaque"}; mats = lambda meat=None: {"*": {"texture": "mcrpg_butcher_table_side", **side}, **{k: {"texture": f"mcrpg_butcher_table_{k}", **side} for k in ("top", "side", "bottom")}, **({"meat": {"texture": meat, **side}} if meat else {})}
geos, perms = [geo("butcher_table", [TABLE])], []
for i, (aid, it, chops) in enumerate(ANIMALS, 1):
    if it.startswith("mcrpg:"): im, tex = Image.open(ART / f"icons/{it[6:]}.png"), f"mcrpg_{it[6:]}_on_table"; terrain[tex] = {"textures": f"textures/items/mcrpg_{it[6:]}"}
    else: im, tex = Image.open(VAN / f"items/{VANILLA_ICON[it]}.png"), f"mcrpg_{aid}_on_table"; terrain[tex] = {"textures": f"textures/items/{VANILLA_ICON[it]}"}
    im = im.convert("RGBA").crop((0, 0, 16, 16)); box = im.getbbox(); w = box[2] - box[0]; bones = [TABLE]
    for k in range(chops):                                                                      # strip k goes with chop k + 1; the head (left) goes last
        x1, x0 = box[2] - round(w * k / chops), box[2] - round(w * (k + 1) / chops)
        bones.append({"name": f"piece_{k + 1}", "parent": "table", "pivot": [0, 0, 0], "cubes": relief.cubes(im, inst="meat", keep=(x0, x1))})
    geos.append(geo(f"butcher_table_{aid}", bones)); lo, hi = i % 16, "true" if i >= 16 else "false"
    perms.append({"condition": f"q.block_state('mcrpg:animal') == {lo} && q.block_state('mcrpg:animal_more') == {hi}", "components": {"minecraft:geometry": {"identifier": f"geometry.mcrpg.butcher_table_{aid}", "bone_visibility": {f"piece_{k + 1}": f"q.block_state('mcrpg:chops') <= {k}" for k in range(chops)}}, "minecraft:material_instances": mats(tex)}})
J(RP / "models/blocks/butcher_table.geo.json", {"format_version": "1.21.0", "minecraft:geometry": geos})
turn = [{"condition": f"q.block_state('minecraft:cardinal_direction') == '{d}'", "components": {"minecraft:transformation": {"rotation": [0, r, 0]}}} for d, r in (("north", 0), ("west", 90), ("south", 180), ("east", -90))]
J(BP / "blocks/butcher_table.json", {"format_version": "1.21.60", "minecraft:block": {"description": {"identifier": "mcrpg:butcher_table", "menu_category": {"category": "equipment", "group": "mcrpg:itemGroup.name.tables"}, "states": {"mcrpg:animal": list(range(16)), "mcrpg:animal_more": [False, True], "mcrpg:chops": [0, 1, 2, 3]},
    "traits": {"minecraft:placement_direction": {"enabled_states": ["minecraft:cardinal_direction"], "y_rotation_offset": 180}}},
  "components": {"minecraft:custom_components": ["mcrpg:butcher_table"], "minecraft:display_name": "Butcher Table", "minecraft:geometry": "geometry.mcrpg.butcher_table", "minecraft:material_instances": mats(), "minecraft:light_dampening": 0, "minecraft:destructible_by_mining": {"seconds_to_destroy": 2.5}, "minecraft:destructible_by_explosion": {"explosion_resistance": 3}, "minecraft:flammable": {"catch_chance_modifier": 5, "destroy_chance_modifier": 5}, "minecraft:map_color": "#b17b45"},
  "permutations": turn + perms}})
sounds["mcrpg:butcher_table"] = {"sound": "wood"}
# the game's own drop files without the meat: carcass.js decides what drops
MEATS = {"minecraft:beef", "minecraft:porkchop", "minecraft:muttonRaw", "minecraft:mutton"}
for n in ("cow", "mooshroom", "pig", "pig_saddled", "sheep", "sheep_sheared", "hoglin"):
    d = load(VAN / f"bp/lt_{n}.json"); before = len(d["pools"]); d["pools"] = [p for p in d["pools"] if not any(e.get("name") in MEATS for e in p["entries"])]; assert len(d["pools"]) == before - 1, n; J(BP / f"loot_tables/entities/{n}.json", d)

# ---------------------------------------------------------------- crops
if CROPS_ON:
    TITLE = dict(tomato=(3, .6), lettuce=(2, .3), onion=(2, .3), corn=(4, .6), chili=(1, .3), rice=None, strawberry=(2, .3)); HIGH = dict(tomato=(4, 8, 12, 14), lettuce=(3, 4, 6, 8), onion=(3, 7, 9, 13), corn=(4, 9, 13, 15), chili=(4, 7, 10, 14), rice=(3, 7, 11, 14), strawberry=(3, 5, 7, 8))
    MAP = dict(tomato="#d8352a", lettuce="#7fbf3f", onion="#d89a4c", corn="#eabf48", chili="#cf231f", rice="#e0c57c", strawberry="#e03a34"); CROP, SEED = "minecraft:itemGroup.name.crop", "minecraft:itemGroup.name.seed"
    uv = lambda *f: {k: {"uv": [0, 0], "uv_size": [16, 16]} for k in f}
    J(RP / "models/blocks/mcrpg_crop.geo.json", {"format_version": "1.21.0", "minecraft:geometry": [geo("crop", [{"name": "crop", "pivot": [0, 0, 0], "cubes": [{"origin": [-8, -1, z], "size": [16, 16, 0], "uv": uv("north", "south")} for z in (-4, 4)] + [{"origin": [x, -1, -8], "size": [0, 16, 16], "uv": uv("east", "west")} for x in (-4, 4)]}])]})
    drop = lambda n, a, b: {"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{n}", "functions": [{"function": "set_count", "count": {"min": a, "max": b}}]}]}
    for c, eat in TITLE.items():
        seeds = "rice" if c == "rice" else f"{c}_seeds"; plant = {"minecraft:block_placer": {"block": f"mcrpg:{c}_crop", "use_on": ["minecraft:farmland"]}, "minecraft:compostable": {"composting_chance": 30}}
        if eat: food(c, upper(c), eat[0], eat[1], CROP, cat="nature", more={"minecraft:compostable": {"composting_chance": 65}}); item(seeds, f"{upper(c)} Seeds", plant, "nature", SEED)
        else: item(c, upper(c), plant, "nature", CROP)
        for k in range(4): shutil.copy(ART / f"crops/mcrpg_{c}_stage_{k}.png", RP / f"textures/blocks/mcrpg_{c}_stage_{k}.png"); terrain[f"mcrpg_{c}_stage_{k}"] = {"textures": f"textures/blocks/mcrpg_{c}_stage_{k}"}
        mat = lambda k: {"*": {"texture": f"mcrpg_{c}_stage_{k}", "render_method": "alpha_test_single_sided", "ambient_occlusion": False, "face_dimming": False}}
        J(BP / f"blocks/{c}_crop.json", {"format_version": "1.21.60", "minecraft:block": {"description": {"identifier": f"mcrpg:{c}_crop", "menu_category": {"category": "none"}, "states": {"mcrpg:growth": [0, 1, 2, 3]}},
          "components": {"minecraft:custom_components": ["mcrpg:crop"], "minecraft:display_name": upper(c), "minecraft:geometry": "geometry.mcrpg.crop", "minecraft:material_instances": mat(0), "minecraft:collision_box": False, "minecraft:selection_box": {"origin": [-8, 0, -8], "size": [16, 4, 16]}, "minecraft:light_dampening": 0, "minecraft:destructible_by_mining": {"seconds_to_destroy": 0},
            "minecraft:destructible_by_explosion": {"explosion_resistance": 0}, "minecraft:placement_filter": {"conditions": [{"allowed_faces": ["up"], "block_filter": ["minecraft:farmland"]}]}, "minecraft:loot": f"loot_tables/blocks/{c}_young.json", "minecraft:map_color": MAP[c]},
          "permutations": [{"condition": f"q.block_state('mcrpg:growth') == {k}", "components": {"minecraft:material_instances": mat(k), "minecraft:selection_box": {"origin": [-8, 0, -8], "size": [16, HIGH[c][k], 16]}, **({"minecraft:loot": f"loot_tables/blocks/{c}_ripe.json"} if k == 3 else {})}} for k in range(4)]}})
        J(BP / f"loot_tables/blocks/{c}_young.json", {"pools": [drop(seeds, 1, 1)]}); J(BP / f"loot_tables/blocks/{c}_ripe.json", {"pools": [drop("rice", 3, 5)] if c == "rice" else [drop(c, 2, 3), drop(seeds, 1, 2)]}); sounds[f"mcrpg:{c}_crop"] = {"sound": "grass"}
    # village chests can hold a few seeds that grow nearby
    for house, seeds in (("plains", ("tomato_seeds", "lettuce_seeds", "corn_seeds")), ("savanna", ("tomato_seeds", "corn_seeds", "chili_seeds")), ("taiga", ("strawberry_seeds", "onion_seeds"))):
        d = load(VAN / f"bp/v_village_{house}_house.json"); d["pools"].append({"rolls": 1, "entries": [{"type": "empty", "weight": 6}] + [{"type": "item", "name": f"mcrpg:{s}", "weight": 2, "functions": [{"function": "set_count", "count": {"min": 1, "max": 3}}]} for s in seeds]}); J(BP / f"loot_tables/chests/village/village_{house}_house.json", d)

# ---------------------------------------------------------------- shared files: add our rows only
def merge(p, key, rows):
    d = load(p); t = d[key] if key else d; t.update(rows); J(p, d)
merge(RP / "textures/item_texture.json", "texture_data", icons); merge(RP / "textures/terrain_texture.json", "texture_data", terrain); merge(RP / "blocks.json", None, sounds)
p = BP / "item_catalog/crafting_item_catalog.json"; d = load(p); g = next(g for c in d["minecraft:crafting_items_catalog"]["categories"] for g in c["groups"] if g["group_identifier"]["name"].endswith("tables"))["items"]; "mcrpg:butcher_table" in g or g.insert(2, "mcrpg:butcher_table"); J(p, d)
if (HERE.parent / "scripts/food").exists(): shutil.copytree(HERE.parent / "scripts/food", BP / "scripts/food", dirs_exist_ok=True)
main = BP / "scripts/main.js"; t = main.read_text(); add = ['import "./food/butcher.js";     // the Butcher Table and its Cleaver', 'import "./food/carcass.js";     // what animals leave behind'] + (['import "./food/crops.js";       // the seven crops, and seeds in grass'] if CROPS_ON else [])
for a in add:
    if a.split(";")[0] not in t: t = t.replace('import "./events/life.js";', 'import "./events/life.js";\n' + a, 1) if a is add[0] else t.replace(add[add.index(a) - 1], add[add.index(a) - 1] + "\n" + a, 1)
main.write_text(t)
if CROPS_ON:                                                                                      # reading the biome needs script version 2.3; 2.4.0 came out with 1.21.130, which the add-on already needs
    p = BP / "manifest.json"; s = p.read_text(); s2 = re.sub(r'("module_name": "@minecraft/server",\s*"version": )"2\.0\.0"', r'\1"2.4.0"', s); p.write_text(s2)
print("animals", ANIMALS); print("items", len(icons), "terrain", len(terrain), "recipes", len(list(BP.glob("recipes/*.json"))))
