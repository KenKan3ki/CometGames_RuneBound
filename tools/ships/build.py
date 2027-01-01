"""python3 tools/ships/build.py: writes every file of the Rune Plane, the Rune Airship, the Rune Sling and the Rune Raft into the two packs. Safe to run again.
Shapes: model.py, paint: paint.py. The soft landing the sinking and the two hints: behavior_pack/scripts/engine/ships.js. How they fly: docs/notes/rune-ships.md. What the sling does: behavior_pack/scripts/engine/sling.js."""
import json
from pathlib import Path
from PIL import Image
import legs
from model import COLD, CUSHIONS, LIFT_SEATS, LIT, SHIPS, WOKEN
from paint import CLOTH, DYES, FIRE, GEM, K, hx, looks

ROOT = Path(__file__).resolve().parents[2]; BP, RP = ROOT / "behavior_pack", ROOT / "resource_pack"
def dump(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
def load(p): return json.loads(p.read_text(encoding="utf-8"))

# speed: a ridden flyer counts differently (Happy Ghast 0.016, Sky Manta 0.036 = about 8 blocks a second). The plane had the manta's .036 in test build 5 and flew on John's PS5; he asked for faster twice: .06, then .068 = about 15 (8.0 and the airship's 5.8 were measured there, and both are 222 times the number). Seats are in blocks, +z is the front, the pilot comes first.
KIND = {
    "rune_plane": dict(title="Rune Plane", ui=.4, speed=.068, up=.4, box=(1.8, 1.4), strafe=.7, back=.5, cam=9, seats=[(0, .31, -.5)],
        pattern=["WWW", "ICI", "PPP"], key={"W": "minecraft:white_wool", "I": "minecraft:iron_ingot", "C": "mcrpg:mana_crystal"}),
    "rune_airship": dict(title="Rune Airship", ui=.28, chest=15, speed=.026, up=.3, box=(3.4, 2.6), strafe=.6, back=.6, cam=15, seats=[(0, 1.16, -2.15), (.47, .87, .62), (-.47, .87, .62), (-.47, .87, 1.5)],
        pattern=["WWW", "CHC", "PPP"], key={"W": "minecraft:white_wool", "C": "mcrpg:mana_crystal", "H": "minecraft:chest"}),
    "rune_sling": dict(title="Rune Sling", box=(2.2, 1.6), cam=8, seats=[(0, .28, -1.44)],
        pattern=["LIL", "SCS", "PPP"], key={"L": "minecraft:leather", "I": "minecraft:iron_ingot", "S": "minecraft:cobblestone", "C": "mcrpg:mana_crystal"}),
    # the box is the deck: 4 by 4 blocks, up to the planks. It is solid, so you can stand on it
    "rune_raft": dict(title="Rune Raft", ui=.35, speed=.026, up=.3, box=(4.0, .69), strafe=.8, back=.8, cam=10, seats=[(-x / 16, .43, -z / 16) for x, z in CUSHIONS],
        pattern=["PPP", "SCS", "LLL"], key={"L": {"tag": "minecraft:logs"}, "S": "minecraft:cobblestone", "C": "mcrpg:mana_crystal"}),
    # the box is the deck: 2 by 2 blocks, up to the planks. It goes straight up and down only (engine/ships.js), so speed and steering stay out
    "rune_lift": dict(title="Rune Lift", ui=.45, box=(2.0, .63), cam=6, seats=[(-x / 16, .4, -z / 16) for x, z in LIFT_SEATS],
        pattern=["I I", "ICI", "PSP"], key={"I": "minecraft:iron_ingot", "S": "minecraft:stone", "C": "mcrpg:mana_crystal"}),
    # John's Grand Roadster: it replaces the Rune Rail Cart and drives anywhere. engine/ships.js drives it with the stick, and hops it up a block
    "rune_roadster": dict(title="Rune Roadster", ui=.3, box=(2.4, 1.2), cam=7, seats=[(.4375, .48, -.25), (-.4375, .48, -.25)],
        pattern=["ICI", "PPP", "I I"], key={"I": "minecraft:iron_ingot", "C": "mcrpg:mana_crystal"}),
    # heavy, on the ground with gravity; engine/ships.js drives it with the stick and digs ahead of it
    "rune_drill": dict(title="Rune Drill", ui=.35, box=(1.6, 1.6), cam=7, seats=[(0, .55, -.94)],
        pattern=["IDI", "ICI", "PPP"], key={"I": "minecraft:iron_ingot", "D": "minecraft:iron_pickaxe", "C": "mcrpg:mana_crystal"}),
    # a turret: its gunner attacks to shoot where they look; with fuel and nobody in it, it guards (engine/ballista.js)
    "rune_ballista": dict(title="Rune Ballista", ui=.3, box=(1.9, 1.2), cam=6, seats=[(0, .55, -1.2)], turret=True,
        pattern=["SBS", "ICI", "SSS"], key={"S": "minecraft:stone", "B": "minecraft:crossbow", "I": "minecraft:iron_ingot", "C": "mcrpg:mana_crystal"}),
    # nobody rides it: you use it with what you want smelted, a crystal or an empty hand (engine/forge.js)
    "rune_forge": dict(title="Rune Forge", box=(1.75, 2.0), forge=True,
        pattern=["SSS", "SFS", "ICI"], key={"S": "minecraft:cobblestone", "F": "minecraft:furnace", "I": "minecraft:iron_ingot", "C": "mcrpg:mana_crystal"}),
    # nobody rides it either: you use it with a crystal, or with an empty hand to ring it (engine/bell.js)
    "rune_bell": dict(title="Call Bell", box=(1.5, 3.0), forge=True, bell=True,
        pattern=["PCP", "PBP", "SSS"], key={"B": "minecraft:bell", "S": "minecraft:stone", "C": "mcrpg:mana_crystal"}),
}

def riders(op, n): return {"test": "rider_count", "subject": "self", "operator": op, "value": n}
def entity(name, k):
    pack_up = {"on_interact": {"filters": {"all_of": [{"test": "is_family", "subject": "other", "value": "player"}, {"test": "is_sneaking", "subject": "other", "value": True}, {"test": "all_slots_empty", "subject": "other", "value": "main_hand"}, riders("==", 0)]},
                               "event": "mcrpg:pack_up", "target": "self"}, "spawn_items": {"table": f"loot_tables/entities/{name}.json"}, "interact_text": "action.interact.mcrpg_pack_up", "swing": True}
    steer = lambda speed, up: {"minecraft:movement": {"value": speed}, "minecraft:flying_speed": {"value": speed}, "minecraft:vertical_movement_action": {"vertical_velocity": up}}
    number = lambda top, start: {"type": "int", "range": [0, top], "default": start, "client_sync": True}
    e = {"format_version": "1.26.30", "minecraft:entity": {
        # mcrpg:fuel: 0 none left, 1 the last minute, 2 enough. mcrpg:chest: 1 while its lid is up. Both are set in engine/ships.js.
        "description": {"identifier": f"mcrpg:{name}", "is_spawnable": False, "is_summonable": True, "properties": {"mcrpg:height": number(2, 0), "mcrpg:fuel": number(2, 2), **({"mcrpg:chest": number(1, 0)} if k.get("chest") else {})}},
        # No gravity and one speed, always, as on the Sky Manta and Mojang's Happy Ghast. Two test builds switched both when somebody got on, and neither flew right on John's PS5.
        # engine/ships.js lets an empty one sink, and tells the client how high it is (mcrpg:height).
        # Out of fuel its speed is 0 (mcrpg:dry); with fuel again mcrpg:fuelled gives the same speed as below. Two groups that take turns, as Mojang does it when somebody stands on a Happy Ghast.
        "component_groups": {"mcrpg:packed": {"minecraft:instant_despawn": {}}, "mcrpg:dry": steer(0, 0), "mcrpg:fuelled": steer(k["speed"], k["up"])},
        "components": {
            "minecraft:type_family": {"family": ["inanimate", "rune_ship"]}, "minecraft:health": {"value": 40, "max": 40}, "minecraft:collision_box": {"width": k["box"][0], "height": k["box"][1]},
            **steer(k["speed"], k["up"]), "minecraft:jump.static": {}, "minecraft:physics": {"has_gravity": False}, "minecraft:pushable_by_block": {}, "minecraft:pushable_by_entity": {}, "minecraft:behavior.float": {"priority": 0}, "minecraft:fire_immune": {}, "minecraft:knockback_resistance": {"value": 1.0},
            "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0, "breathes_water": True}, "minecraft:conditional_bandwidth_optimization": {}, "minecraft:loot": {"table": f"loot_tables/entities/{name}.json"},
            "minecraft:damage_sensor": {"triggers": [{"cause": "void", "deals_damage": "yes"}, {"cause": "all", "deals_damage": "no"}]},
            "minecraft:is_tamed": {}, "minecraft:movement.fly": {}, "minecraft:can_fly": {}, "minecraft:navigation.fly": {"can_path_from_air": True, "can_path_over_water": True},
            "minecraft:rideable": {"seat_count": len(k["seats"]), "controlling_seat": 0, "crouching_skip_interact": True, "family_types": ["player"], "interact_text": "action.interact.mcrpg_board",
                                   "seats": [{"position": list(s), "third_person_camera_radius": k["cam"]} for s in k["seats"]]},
            "minecraft:free_camera_controlled": {"strafe_speed_modifier": k["strafe"], "backwards_movement_modifier": k["back"]},
            "minecraft:behavior.player_ride_tamed": {"priority": 0}, "minecraft:body_rotation_always_follows_head": {}, "minecraft:interact": {"interactions": [pack_up]}},
        "events": {"mcrpg:pack_up": {"add": {"component_groups": ["mcrpg:packed"]}}, "mcrpg:dry": {"remove": {"component_groups": ["mcrpg:fuelled"]}, "add": {"component_groups": ["mcrpg:dry"]}}, "mcrpg:fuelled": {"remove": {"component_groups": ["mcrpg:dry"]}, "add": {"component_groups": ["mcrpg:fuelled"]}}}}}
    if k.get("ui"):   # a crystal slot, and a chest on the airship: the horse's screen, as on Mojang's camel and donkey. Crouch and use it, or open your bag while you're aboard. Packing it up takes the same press, so engine/ships.js decides which it is
        m = e["minecraft:entity"]; c = m["components"]; crystals = [f"mcrpg:refined_amethyst{x}" for x in ("", "_used", "_empty")]
        c["minecraft:equippable"] = {"slots": [{"slot": 0, "item": crystals[0], "accepted_items": crystals}]}
        c["minecraft:inventory"] = {"container_type": "horse", **({"inventory_size": k["chest"] + 1} if k.get("chest") else {})}
        if k.get("chest"): c["minecraft:is_chested"] = {}
        del c["minecraft:interact"], m["component_groups"]["mcrpg:packed"], m["events"]["mcrpg:pack_up"]
    return e
FLIES = ["movement", "flying_speed", "jump.static", "pushable_by_entity", "behavior.float", "is_tamed", "movement.fly", "can_fly", "navigation.fly", "free_camera_controlled", "vertical_movement_action", "behavior.player_ride_tamed", "body_rotation_always_follows_head"]
def sling_entity(name, k):
    """The same body as the ships without anything that flies or steers: it stands on the ground, and engine/sling.js turns it. mcrpg:throw: 0 ready, 1 somebody is about to be thrown, 2 thrown, the arm goes back."""
    e = entity(name, {**k, "ui": None, "speed": 0, "strafe": 0, "back": 0, "up": 0}); m = e["minecraft:entity"]; c = m["components"]
    m["description"]["properties"] = {"mcrpg:throw": {"type": "int", "range": [0, 2], "default": 0, "client_sync": True}}
    for x in FLIES: del c[f"minecraft:{x}"]
    for x in ("dry", "fuelled"): del m["component_groups"][f"mcrpg:{x}"], m["events"][f"mcrpg:{x}"]
    c["minecraft:physics"] = {}; c["minecraft:type_family"]["family"] = ["inanimate", "rune_sling"]; del c["minecraft:rideable"]["controlling_seat"]; return e

def raft_entity(name, k):
    """A ship you can stand on. minecraft:is_collidable makes its box solid, as on a boat; Mojang calls that unreliable while the mob moves, so you sit while it flies and stand when it hovers.
    It gets no shoves from who walks on it, puts you on top when you get off. engine/ships.js holds it still while somebody stands on it, turns it square to the blocks, because the box never turns, and packs it up only on the ground."""
    e = entity(name, k); c = e["minecraft:entity"]["components"]; del c["minecraft:pushable_by_entity"]
    c["minecraft:is_collidable"] = {}; c["minecraft:rideable"]["dismount_mode"] = "on_top_center"; return e

def lift_entity(name, k):
    """The raft's solid deck without anything that flies or steers: engine/ships.js moves it up and down with the pilot's stick, and holds it still otherwise.
    The fuel events stay, empty, because ships.js sends them to every rune machine."""
    e = raft_entity(name, {**k, "speed": 0, "strafe": 0, "back": 0, "up": 0}); m = e["minecraft:entity"]; c = m["components"]
    for x in FLIES: c.pop(f"minecraft:{x}", None)
    m["component_groups"] = {}; m["events"] = {"mcrpg:dry": {}, "mcrpg:fuelled": {}}
    c["minecraft:type_family"]["family"] = ["inanimate", "rune_ship", "rune_lift"]; return e

def ballista_entity(name, k):
    """A heavy turret on the ground with a seat and a crystal slot. It isn't in the ships' fuel loop: engine/ballista.js turns it, shoots and burns its fuel."""
    e = drill_entity(name, k); e["minecraft:entity"]["components"]["minecraft:type_family"]["family"] = ["inanimate", "rune_ballista"]; return e
def car_entity(name, k):
    """A heavy body on four wheels with gravity, that nobody can shove. Nothing in it steers: engine/ships.js drives it. The fuel events stay, empty."""
    e = drill_entity(name, k); e["minecraft:entity"]["components"]["minecraft:type_family"]["family"] = ["inanimate", "rune_ship", "rune_car"]; return e
def drill_entity(name, k):
    """A heavy body on the ground with gravity, that nobody can shove. Nothing in it steers: engine/ships.js drives it and digs. The fuel events stay, empty."""
    e = entity(name, {**k, "speed": 0, "strafe": 0, "back": 0, "up": 0}); m = e["minecraft:entity"]; c = m["components"]
    for x in FLIES: c.pop(f"minecraft:{x}", None)
    m["component_groups"] = {}; m["events"] = {"mcrpg:dry": {}, "mcrpg:fuelled": {}}
    if name in ("rune_drill", "rune_roadster"): m["description"]["properties"]["mcrpg:back"] = {"type": "int", "range": [0, 1], "default": 0, "client_sync": True}      # 1 while it backs up, set in engine/ships.js
    if name == "rune_drill": m["description"]["properties"]["mcrpg:drill"] = {"type": "int", "range": [0, 1], "default": 0, "client_sync": True}      # 1 while it is switched on, set in engine/ships.js
    if name == "rune_drill": m["description"]["properties"]["mcrpg:dig"] = {"type": "int", "range": [0, 1], "default": 0, "client_sync": True}      # 1 while its bit is in something, set in engine/ships.js
    if name == "rune_roadster": c["minecraft:variable_max_auto_step"] = {"base_value": 1.0625, "controlled_value": 1.0625, "jump_prevented_value": 0.5625}      # it rolls up a block as a horse does; if that fails, it hops (hoppers in engine/ships.js). Not the drill: it would climb a chest or bedrock in its tunnel
    c["minecraft:physics"] = {}; c["minecraft:type_family"]["family"] = ["inanimate", "rune_ship", "rune_drill"]; return e

def bell_entity(name, k):
    """The forge's body with the Call Bell's family. mcrpg:lit: 1 while it has fuel, for its Call rune. mcrpg:ring: 1 while it rings, for the swing (engine/bell.js)."""
    e = forge_entity(name, k); d = e["minecraft:entity"]; d["components"]["minecraft:type_family"]["family"] = ["inanimate", "rune_bell"]
    d["description"]["properties"]["mcrpg:ring"] = {"type": "int", "range": [0, 1], "default": 0, "client_sync": True}; return e
def bell_client(name):
    """It swings front to back while it rings, and settles when it stops."""
    e = forge_client(name); d = e["minecraft:client_entity"]["description"]; d["animations"] = {"ring": f"animation.mcrpg.{name}.ring"}
    d["scripts"] = {"initialize": ["variable.ring = 0.0;"], "pre_animation": ["variable.ring = math.clamp(variable.ring + (query.property('mcrpg:ring') > 0 ? 3.0 : -0.8) * query.delta_time, 0.0, 1.0);"], "animate": ["ring"]}
    d["textures"] = {t: f"textures/entity/{name}_{t}" for t in ("cold", "lit")}; d["render_controllers"] = ["controller.render.mcrpg.rune_bell"]; return e
BELL_SWING = {"bell": {"rotation": ["math.sin(query.life_time * 300.0) * 30.0 * variable.ring", 0, 0]}}
def forge_entity(name, k):
    """A block-like body on the ground that nobody rides or shoves. Using it is all engine/forge.js: minecraft:interact only gives the button its text.
    mcrpg:lit: 1 while it smelts, for its fire and its Heat rune."""
    return {"format_version": "1.26.30", "minecraft:entity": {
        "description": {"identifier": f"mcrpg:{name}", "is_spawnable": False, "is_summonable": True, "properties": {"mcrpg:lit": {"type": "int", "range": [0, 1], "default": 0, "client_sync": True}}},
        "components": {"minecraft:type_family": {"family": ["inanimate", "rune_forge"]}, "minecraft:health": {"value": 40, "max": 40}, "minecraft:collision_box": {"width": k["box"][0], "height": k["box"][1]},
            "minecraft:physics": {}, "minecraft:pushable_by_block": {}, "minecraft:knockback_resistance": {"value": 1.0}, "minecraft:fire_immune": {}, "minecraft:conditional_bandwidth_optimization": {},
            "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0, "breathes_water": True}, "minecraft:damage_sensor": {"triggers": [{"cause": "void", "deals_damage": "yes"}, {"cause": "all", "deals_damage": "no"}]},
            "minecraft:interact": {"interactions": [{"on_interact": {"filters": {"test": "is_family", "subject": "other", "value": "player"}, "event": "mcrpg:used", "target": "self"}, "interact_text": "action.interact.mcrpg_forge", "swing": True}]}},
        "events": {"mcrpg:used": {}}}}
FLAMES = ("lit", "lit2", "lit3")      # the same fire three times, its tongues elsewhere: the render controller swaps them seven times a second, in an uneven order
def forge_client(name):
    return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {"identifier": f"mcrpg:{name}", "materials": {"default": "entity_emissive_alpha"},
        "textures": {t: f"textures/entity/{name}_{t}" for t in ("cold", *FLAMES)}, "geometry": {"default": f"geometry.mcrpg.{name}"}, "render_controllers": ["controller.render.mcrpg.rune_forge"]}}}
# Everything Minecraft's furnace smelts that the forge takes, then the add-on's own furnace recipes, read from behavior_pack/recipes. Written to engine/smelts.js.
VANILLA_SMELTS = {**{f"minecraft:{a}": f"minecraft:{b}" for a, b in [("raw_iron", "iron_ingot"), ("raw_gold", "gold_ingot"), ("raw_copper", "copper_ingot"), ("iron_ore", "iron_ingot"), ("deepslate_iron_ore", "iron_ingot"),
    ("gold_ore", "gold_ingot"), ("deepslate_gold_ore", "gold_ingot"), ("nether_gold_ore", "gold_ingot"), ("copper_ore", "copper_ingot"), ("deepslate_copper_ore", "copper_ingot"), ("ancient_debris", "netherite_scrap"),
    ("sand", "glass"), ("red_sand", "glass"), ("cobblestone", "stone"), ("stone", "smooth_stone"), ("cobbled_deepslate", "deepslate"), ("clay_ball", "brick"), ("clay", "hardened_clay"), ("netherrack", "netherbrick"),
    ("cactus", "green_dye"), ("kelp", "dried_kelp"), ("beef", "cooked_beef"), ("porkchop", "cooked_porkchop"), ("chicken", "cooked_chicken"), ("mutton", "cooked_mutton"), ("rabbit", "cooked_rabbit"),
    ("cod", "cooked_cod"), ("salmon", "cooked_salmon"), ("potato", "baked_potato"), ("chorus_fruit", "popped_chorus_fruit"), ("wet_sponge", "sponge"), ("sandstone", "smooth_sandstone"), ("red_sandstone", "smooth_red_sandstone"),
    ("quartz_block", "smooth_quartz"), ("stone_bricks", "cracked_stone_bricks"), ("basalt", "smooth_basalt"), ("sea_pickle", "lime_dye")]},
    **{f"minecraft:{w}_log": "minecraft:charcoal" for w in ("oak", "spruce", "birch", "jungle", "acacia", "dark_oak", "mangrove", "cherry", "pale_oak")}}
def smelts():
    out = dict(VANILLA_SMELTS)
    for f in sorted((BP / "recipes").glob("*.json")):
        r = load(f).get("minecraft:recipe_furnace")
        if r and "furnace" in r.get("tags", []) and isinstance(r.get("input"), str) and isinstance(r.get("output"), str): out[r["input"]] = r["output"]
    body = ",\n".join(f'  "{a}": "{b}"' for a, b in sorted(out.items()))
    (BP / "scripts/engine/smelts.js").write_text("// What the Rune Forge smelts into what (engine/forge.js). Written by tools/ships/build.py from Minecraft's furnace and the add-on's own furnace recipes: don't edit by hand.\nexport const SMELTS = {\n" + body + "\n};\n", encoding="utf-8")

# ---- Motion. awake: seconds since somebody got on. The signs light first and the body follows half a second later: ride, 0 parked, 1 flying. go: how fast.
# height: 0 on the ground, 1 within four blocks of it, 2 higher (engine/ships.js). query.is_on_ground can't be trusted on something without gravity.
# tilt and bank follow the climb and the turn, late, so it has weight. Stones and crystals never move by themselves.
T, G, B, RIDE, UP = "query.life_time", "variable.go", "variable.bank", "variable.ride", "(1.0 - variable.g)"
HEIGHT, FUEL = "query.property('mcrpg:height')", "query.property('mcrpg:fuel')"
def sin(f, p=0): return f"math.sin({T} * {f} + {p})"
def mirrored(bones):                                       # what the left side does, the right side does as in a mirror
    out = {}
    for b, c in bones.items():
        out[b] = c
        if b.endswith("_l"): out[b[:-1] + "r"] = {"rotation": [c["rotation"][0], *(0 if v == 0 else f"-({v})".replace(B, f"(-{B})") for v in c["rotation"][1:])]}
    return out
# The plane's wings never rise more than 8 degrees, or they cross the pilot's view; on the ground they beat small, clear of it.
def beat(late, wide): return [f"math.cos(variable.beat - {late}) * 9.0 * {RIDE}", 0, f"5.0 + ((9.0 + ({wide} - 9.0) * variable.air) * (1.0 + math.sin(variable.beat - {late})) - 13.0) * {RIDE}"]
# The airship's wings: they open to just under level, then row down and back up. The tips follow late, so they bend up on the way down.
# open: degrees from folded; down: 0 at the top of the stroke, 1 at the bottom. In a turn the outer wing rows harder.
STROKE = f"variable.row * (1.0 - {B} * 0.025)"
def down(late): return f"(0.5 - 0.5 * math.cos(variable.beat - {late}))"
MOVES = {
    "rune_plane": {
        # the body only sways in the air: on the ground it stands on its feet, and legs.py moves it
        "body": {"rotation": [f"(variable.tilt * 1.0 + {sin(70)} * 1.2 * {RIDE}) * {UP}", 0, f"({B} * 1.0 + {sin(50, 40)} * 1.5 * {RIDE}) * {UP}"], "position": [0, f"math.sin(variable.beat * 0.5) * 0.4 * {RIDE} * {UP}", 0]}, "stick": {"rotation": ["variable.tilt * -1.2", 0, f"{B} * 0.9"]},
        **{f"tail{i}": {"rotation": [f"variable.tilt * -0.4 + {sin(95, -50 * i)} * 1.5 * {RIDE}", f"{B} * -0.45", 0]} for i in (1, 2, 3)},
        **mirrored({"fore_l": {"rotation": beat(0, 16.0)}, "hind_l": {"rotation": beat(120, 14.0)}, 
                    # tucked legs in flight: the shins tremble a little with every beat, the hind pair last (the fold itself is in legs.py)
                    **{f"shin_{p}_l": {"rotation": [0, 0, f"math.sin(variable.beat * 0.5 - {40 * i}) * 2.0 * variable.air * {RIDE}"]} for i, p in enumerate("fmh")}})},
    "rune_airship": {
        "root": {"position": [0, f"math.sin(variable.beat) * 0.03 * variable.row", 0]}, "hull": {"rotation": [f"variable.tilt * 0.3 + 0.5 * {sin(38)} * {RIDE}", 0, f"{B} * 0.3 + 0.7 * {sin(31, 50)} * {RIDE}"]},
        "helm": {"rotation": [0, 0, f"{B} * 9.0"]}, "rudder": {"rotation": [0, f"{B} * 1.8", 0]},
        "lid": {"rotation": ["math.pow(1.0 - variable.lid, 3.0) * 78.0 - 78.0", 0, 0]},
        **mirrored({"sail_l": {"rotation": [0, f"math.sin(variable.beat) * -0.25 * {STROKE}", f"-26.0 + 72.0 * {RIDE} + {down(0)} * {STROKE}"]}, "top_l": {"rotation": [0, 0, f"10.0 + 6.0 * {RIDE} + {down(70)} * 0.7 * {STROKE} - 0.25 * {STROKE}"]}})},
}
# The sling. The stones light first; then the arms strain against the latch, tremble, and swing over in a sixth of a second. They bounce once or twice, hang, and are drawn back down.
MOVES["rune_sling"] = {"arm": {"rotation": ["variable.arm", 0, 0]}, "seat": {"rotation": ["variable.arm * -0.55 + variable.swing", 0, 0]},
    "latch": {"rotation": ["((variable.shot > 0.0 && variable.shot < 3.85) ? 1.0 : 0.0) * -55.0 * math.min(1.0, variable.shot / 0.08) * (1.0 - math.clamp((variable.shot - 3.5) / 0.3, 0.0, 1.0)) + (variable.shot > 0.0 ? 0.0 : variable.pull * -1.5)", 0, 0]}}
SLING = {"pre": [
    "variable.hold = query.property('mcrpg:throw') == 1.0 ? variable.hold + query.delta_time : 0.0; variable.shot = query.property('mcrpg:throw') == 2.0 ? variable.shot + query.delta_time : 0.0;",
    "variable.k = math.clamp((variable.shot - 1.3) / 2.2, 0.0, 1.0); variable.k = variable.k * variable.k * (3.0 - 2.0 * variable.k); variable.r = math.clamp(1.0 - (variable.shot - 0.16) / 1.14, 0.0, 1.0);",
    # pull: one notch further down with each of the three chimes (at 0.5, 1.5 and 2.5 seconds in engine/sling.js), and gently back when the rider changes their mind
    "variable.pull = variable.shot > 0.16 ? 0.0 : (variable.shot > 0.0 ? variable.pull : variable.pull + math.clamp(math.floor(math.clamp(variable.hold + 0.5, 0.0, 3.0)) * -2.5 - variable.pull, -25.0 * query.delta_time, 12.0 * query.delta_time));",
    "variable.arm = variable.shot <= 0.0 ? variable.pull + math.sin(query.life_time * 1500.0) * 0.5 * math.clamp((variable.hold - 2.6) / 0.3, 0.0, 1.0)"
    " : (variable.shot < 0.16 ? variable.pull + (126.0 - variable.pull) * math.pow(variable.shot / 0.16, 2.0) : (118.0 + 8.0 * math.cos((variable.shot - 0.16) * 1000.0) * variable.r * variable.r) * (1.0 - variable.k));",
    # the empty seat flops after the arm
    "variable.swing = variable.shot < 0.16 ? 0.0 : math.sin((variable.shot - 0.16) * 620.0) * 38.0 * variable.r * variable.r;"], "vars": ("hold", "shot", "k", "r", "pull", "arm", "swing")}
# The raft leans a little into a turn and a climb, and only while somebody steers: when it hovers it lies dead still, or your feet would sink into the planks.
MOVES["rune_raft"] = {"body": {"rotation": [f"(variable.tilt * 0.5 + {sin(45)} * 0.5) * {RIDE} * variable.air", 0, f"({B} * 0.45 + {sin(37, 50)} * 0.6) * {RIDE} * variable.air"]}, "stick": {"rotation": ["variable.go * 9.0 + variable.tilt", 0, f"{B} * 0.8"]}}
# The lift's pull cord swings as it climbs and sinks. The deck itself never moves under your feet.
MOVES["rune_lift"] = {"cord": {"rotation": [f"variable.tilt * -0.35 + {sin(200)} * 0.15 * math.abs(variable.tilt)", 0, 0]}}
# The roadster's wheels turn as far as it goes. roll: pixels driven, started again after 439.823, ten turns of a front wheel (radius 7) and seven of a back one (10). Never faster than at 8 blocks a second: beyond that the spokes would seem to turn backwards.
MOVES["rune_roadster"] = {**{f"front_{s}": {"rotation": ["variable.roll * 8.1851", f"{B} * -1.4", 0]} for s in "lr"}, "back": {"rotation": ["variable.roll * 5.7296", 0, 0]},
    "bar": {"rotation": [0, f"{B} * -1.6", 0]}, "body": {"rotation": [0, 0, f"{B} * -0.1"]}}      # bank is below 0 in a right turn, and a right turn is above 0 on y: the front wheels and the bar turn with it, and the body leans a little
CAR = {"pre": ["variable.roll = math.mod(variable.roll + math.min(8.0, query.ground_speed) * (1.0 - 2.0 * query.property('mcrpg:back')) * query.delta_time * 16.0, 439.823);"], "vars": ("roll",)}
# The ballista's bolt is gone for a moment after each shot (mcrpg:height is its reload here: 1 while it reloads).
MOVES["rune_ballista"] = {"bolt": {"scale": [f"{HEIGHT} > 0.0 ? 0.0 : 1.0"] * 3}}
# The drill's bit turns while somebody drives it with fuel and it is switched on (the Turn rune lights at the same moment).
# Slowly while it waits, a bit faster while it crawls, one and a half turns a second while it bites into something (mcrpg:dig), and then it jabs forward twice a second (BITE in engine/ships.js).
# spin adds up what it turned: life_time times something that changes would run through the drill's whole life each time somebody gets on.
MOVES["rune_drill"] = {"bit": {"rotation": [0, 0, "variable.spin"], "position": [0, 0, f"(0.5 - 0.5 * {sin(720)}) * -1.4 * variable.work"]}, "body": {"position": [0, f"(0.5 + 0.5 * {sin(2300)}) * 0.25 * variable.work", 0]},
    **{f"roller_{i}": {"rotation": ["variable.roll * 13.6419", 0, 0]} for i in range(4)}}      # as far as it goes. roll: pixels crawled, started again after 263.894, ten turns of a roller (radius 4.2)
DRILL = {"pre": ["variable.work = variable.work + (query.property('mcrpg:dig') * variable.ride - variable.work) * math.min(1.0, query.delta_time * 4.0);",
    "variable.on = variable.on + (query.property('mcrpg:drill') - variable.on) * math.min(1.0, query.delta_time * 3.0);",
    "variable.spin = math.mod(variable.spin + query.delta_time * variable.ride * variable.on * (90.0 + 110.0 * math.min(1.0, query.ground_speed) * (1.0 - variable.work) + 450.0 * variable.work), 360.0);",
    "variable.roll = math.mod(variable.roll + query.ground_speed * (1.0 - 2.0 * query.property('mcrpg:back')) * query.delta_time * 16.0, 263.894);"], "vars": ("work", "on", "spin", "roll")}
RAFT = {"pre": [f"variable.air = variable.air + (({HEIGHT} < 1.0 ? 0.0 : 1.0) - variable.air) * math.min(1.0, query.delta_time * 2.0);"], "vars": ()}
def sling_client(name):
    return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {"identifier": f"mcrpg:{name}", "materials": {"default": "entity_emissive_alpha"}, "textures": {t: f"textures/entity/{name}_{t}" for t in ("cold", "woken")},
        "geometry": {"default": f"geometry.mcrpg.{name}"}, "animations": {"fly": f"animation.mcrpg.{name}.fly"}, "scripts": {"initialize": [f"variable.{v} = 0.0;" for v in SLING["vars"]], "pre_animation": SLING["pre"], "animate": ["fly"]},
        "render_controllers": ["controller.render.mcrpg.rune_sling"]}}}
LEGS = {"stance": legs.stance, "fold": legs.fold, "walk": legs.walk, "shuffle": legs.shuffle}       # the plane's own clips; see legs.py
PLANE = {   # what the plane's legs need to know, after the lines both ships share
    "pre": [
        # air: 0 standing, 1 legs tucked. In the air it folds them, but reaches down when it sinks close to the ground, and an empty plane always reaches down.
        f"variable.air_to = {HEIGHT} < 1.0 ? 0.0 : ((query.has_rider && {FUEL} > 0.0 && ({HEIGHT} > 1.0 || query.vertical_speed > -0.3)) ? 1.0 : 0.1);",
        f"variable.air = variable.air + math.clamp(variable.air_to - variable.air, ({HEIGHT} < 1.0 ? -6.0 : -2.5) * query.delta_time, 1.6 * query.delta_time);",
        f"variable.g = math.clamp(variable.g + ({HEIGHT} < 1.0 ? 8.0 : -5.0) * query.delta_time, 0.0, 1.0);",
        # skid: 1 above 8 blocks a second, 0 below 4: it slides on braced legs then, because at landing speed the steps would be a blur
        "variable.skid = variable.skid + (math.clamp((query.ground_speed - 4.0) / 4.0, 0.0, 1.0) - variable.skid) * math.min(1.0, query.delta_time * 6.0);",
        "variable.step = variable.step + (math.min(1.0, query.modified_move_speed * 2.5) - variable.step) * math.min(1.0, query.delta_time * 6.0);",
        # thud: 1 when it touches down after more than a third of a second in the air, then runs out over two thirds of a second
        f"variable.thud = ({HEIGHT} < 1.0 && variable.up_t > 0.35) ? 1.0 : math.max(0.0, variable.thud - query.delta_time * 1.5);",
        f"variable.up_t = {HEIGHT} < 1.0 ? 0.0 : variable.up_t + query.delta_time;",
        # drop: how far the body sinks onto its feet. Asleep on its belly when nobody is aboard; the pilot's weight presses it down a little more, then it stands up
        # as it wakes; a slow breath while it waits; a landing squashes it down, it springs back past standing and settles.
        "variable.stand = math.clamp((variable.awake - 0.3) / 0.9, 0.0, 1.0); variable.stand = variable.stand * variable.stand * (3.0 - 2.0 * variable.stand); variable.k = 1.0 - variable.thud;",
        "variable.drop = (0.8 + 0.15 * math.sin(math.clamp(variable.awake / 0.6, 0.0, 1.0) * 180.0)) * (1.0 - variable.stand) + 0.05 * math.sin(query.life_time * 90.0) * variable.ride"
        " + ((variable.thud <= 0.0) ? 0.0 : ((variable.k < 0.12) ? variable.k / 0.12 * 0.75 : 0.75 * math.cos((variable.k - 0.12) / 0.88 * 270.0) * math.pow(1.0 - (variable.k - 0.12) / 0.88, 1.5)));"],
    "animate": [{"stance": "variable.g"}, "fold", {"walk": "variable.g * variable.ride * variable.step * (1.0 - variable.skid)"}, {"shuffle": "variable.g * variable.ride * (1.0 - variable.step) * (1.0 - variable.thud) * (1.0 - variable.skid)"}],
    "vars": ("g", "up_t", "thud", "drop", "stand", "k", "air_to", "skid", "step")}
AIRSHIP = {"pre": [   # row: how many degrees a stroke takes. Small on the ground, widest while it climbs, held out still to glide while it sinks
    f"variable.air = variable.air + (({HEIGHT} < 1.0 ? 0.0 : 1.0) - variable.air) * math.min(1.0, query.delta_time * 2.0);",
    f"variable.power = variable.power + (({FUEL} > 0.0 ? 1.0 : 0.0) - variable.power) * math.min(1.0, query.delta_time * 2.0);",   # out of fuel they're held out still, and it floats down on them
    "variable.lid = math.clamp(variable.lid + (query.property('mcrpg:chest') > 0.0 ? 2.2 : -2.8) * query.delta_time, 0.0, 1.0);",
    "variable.row = variable.ride * variable.power * (6.0 + variable.air * (16.0 + math.clamp(variable.tilt, -10.0, 0.0) * -1.0 - math.clamp(variable.tilt, 0.0, 10.0) * 2.0));"], "vars": ("row", "power", "lid")}
def client(name):
    if name == "rune_ballista":   # its runes burn whenever it has fuel: it guards
        return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {"identifier": f"mcrpg:{name}", "materials": {"default": "entity_emissive_alpha"},
            "textures": {t: f"textures/entity/{name}_{t}" for t in ("cold", "lit")}, "geometry": {"default": f"geometry.mcrpg.{name}"}, "animations": {"fly": f"animation.mcrpg.{name}.fly"},
            "scripts": {"scale": f"query.is_in_ui ? {KIND[name]['ui']} : 1.0", "animate": ["fly"]}, "render_controllers": ["controller.render.mcrpg.rune_ballista"]}}}
    plane = name == "rune_plane"; own = PLANE if plane else {"rune_drill": DRILL, "rune_roadster": CAR}[name] if name in ("rune_drill", "rune_roadster") else RAFT if name in ("rune_raft", "rune_lift") else AIRSHIP
    awake = f"(query.has_rider && {FUEL} > 0.0)" if plane else f"(query.has_rider && ({FUEL} > 0.0 || {HEIGHT} > 0.0))"
    return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {"identifier": f"mcrpg:{name}", "materials": {"default": "entity_emissive_alpha"},
        "textures": {t: f"textures/entity/{name}_{t}" for t in GLOWS}, "geometry": {"default": f"geometry.mcrpg.{name}"}, "animations": {"fly": f"animation.mcrpg.{name}.fly", **({c: f"animation.mcrpg.{name}.{c}" for c in LEGS} if plane else {})},
        # small in the slot's own screen, which draws the ship as it draws a horse
        "scripts": {**({"scale": f"query.is_in_ui ? {KIND[name]['ui']} : 1.0"} if KIND[name].get("ui") else {}), "initialize": [f"variable.{v} = 0.0;" for v in ("awake", "ride", "go", "bank", "tilt", "beat", "air", *own["vars"])], "pre_animation": [
            f"variable.awake = math.clamp(variable.awake + ({awake} ? 1.0 : -1.0) * query.delta_time, 0.0, 1.7);",
            "variable.ride = math.clamp((variable.awake - 0.5) / 1.2, 0.0, 1.0); variable.ride = variable.ride * variable.ride * (3.0 - 2.0 * variable.ride);",
            "variable.go = variable.go + (math.min(1.0, query.modified_move_speed) * variable.ride - variable.go) * math.min(1.0, query.delta_time * 2.0);",
            "variable.bank = variable.bank + (math.clamp(query.yaw_speed * -4.0, -14.0, 14.0) * variable.ride - variable.bank) * math.min(1.0, query.delta_time * 3.0);",
            "variable.tilt = variable.tilt + (math.clamp(query.vertical_speed * -2.0, -10.0, 10.0) * variable.ride - variable.tilt) * math.min(1.0, query.delta_time * 3.0);",
            "variable.beat = math.mod(variable.beat + query.delta_time * variable.ride * (" + ("900.0 + 500.0 * variable.go" if plane else "130.0 + 50.0 * variable.go - 10.0 * math.clamp(variable.tilt, -10.0, 0.0)") + "), 720.0);", *own["pre"]],
            "animate": ["fly", *(PLANE["animate"] if plane else ())]},
        "render_controllers": ["controller.render.mcrpg." + ("rune_drill" if name == "rune_drill" else "rune_raft" if name in ("rune_raft", "rune_lift", "rune_roadster") else "rune_ship")]}}}
GLOWS = {"cold": COLD, "woken": WOKEN, "lit": LIT}

ICONS = {   # one letter a pixel: ramp and step. d and D are the dye of the machine
    "rune_plane": """
.......ww.......
......iwWi......
......iwWi......
.......bB.......
dDcc..SvsS..ccDd
DddcccbVsbcccddD
.OcCcccsscccCcO.
...OOcbSSbcOO...
.OddcccwWcccddO.
OdDcOO.wW.OOcDdO
OOOO..wvVw..OOOO
.......vV.......
.......dD.......
.......bB.......
......cwWc......
.....cC..Cc.....""",
    "rune_airship": """
OcC..........CcO
OddDC......CDddO
.OcccC....CcccO.
.OdddDC..CDdddO.
..OcccC..CcccO..
..OOdddVvdddOO..
...OccvVvvccO...
W...OcvVvvcO...W
bWW.iivVvvii.WWb
.OWWWWWWWWWWWWO.
.OwwwiwwwwiwwwO.
..OwwiwwwwiwwO..
...OSSvwwvSSO...
....SVSwwSVS....
.....OOOOOO.....
................""",
    "rune_sling": """
................
............dD..
...........dDDO.
..........WdDO..
.sSs.....wW.....
sSvSs...dD......
SvsvS..dD.......
sSSSswwW........
.sssWWBB........
...wWwBB........
......wOw.......
.....wO.Ow......
.....w.vVOw.....
....w..vV..w....
.WWWWWWWWWWWWWW.
.OOOOOOOOOOOOOO.""",
    "rune_raft": """
................
.......v........
......vVv.......
......vVv.......
......iii.......
....WddWWddW....
...WWDDwwDDWW...
..WWwwSSSSwwWW..
.WWwwSSvvSSwwWW.
WddwSSvSSvSSwddW
WDDwSvSVVSvSwDDW
OOOOOOOOOOOOOOOO
bwwbdwwbbwwdbwwb
bOObDOObbOODbOOb
..SSSS....SSSS..
...vv......vv...""",
    "rune_ballista": """
................
................
................
................
bw..........wb..
.ww........ww...
..ww......ww....
...wwiiiiww.....
....iwWWwi...vV.
..OOOOOOOOOO.vv.
.iiiiiiiiiiiiii.
.SSSSSvSvSSSSSS.
.SSSSSSvSSSSSSS.
.SSSSSSSSSSSSSS.
................
................""",
    "rune_roadster": """
................
................
................
................
.......cc.......
......bOOb......
.iiib.bwwbbbbb..
biviiiwwwwwwwwWS
bVviiiwwwwwwwwWS
biviiiOOOOOOOOWS
.iiOOOOOOOOOOOOS
..iii.....iiii..
.ibBi....iibBii.
..iii.....iiii..
...........ii...
................""",
    "rune_drill": """
................
................
................
..........vV....
....I....vVv....
...bi....iii..d.
..IbiibISSSSSiD.
.IiiiibiSvVvSid.
IiibiibiSSSSSiD.
.jjbiibiSSvSSid.
..jbjjbjjjjjjidd
...bj.WWWWWWWWWW
....j.OOOOOOOOOO
.....i.ii.ii.ii.
....ibiibiibiibi
....jj.jj.jj.jj.""",
    "rune_forge": """
................
.......vV.......
......vVVv......
......vVVv......
.....iiiiii.....
...SSSSSSSSSS...
..iiiiiiiiiiii..
..iSSSSvSSSSSi..
..iSSSvSvSSSSi..
..iSSbbbbbSSSiww
..iSSBoffoSSSiwi
..iSSBfofoSSSiww
..iSSBooooSSSiWW
..iSSSSSSSSSSiWW
..iiiiiiiiiiiiWW
................""",
    "rune_lift": """
..bOOOOOOOOOOb..
..wW....d...wW..
..iW..v.D...iW..
..wW.vVvd...wW..
..dD.vVvD...dD..
..Dd.iiid...Dd..
..iW........iW..
iiiiiiiiiiiiiiii
WwwwwSSSSSSwwwwW
wwwwSSvvvvSSwwww
OOOOOOOOOOOOOOOO
iiiiiiiiiiiiiiii
....SSSSSSSS....
....SvSVVSvS....
....SSSSSSSS....
................""",
}
ICONS["rune_bell"] = """
.......vV.......
......vVVv......
......vVVv......
.....iiiiii.....
..bWWWWWWWWWWb..
..bOOOOOOOOOOb..
...Ow..ii..Ow...
...Ow.iiii.Ow...
...iw.iiii.iw...
...Ow.iiii.Ow...
...Ow.bbbb.Ow...
...iw..bb..iw...
..iiiiiiiiiiii..
..SSSSSvSSSSSS..
..SSSSvSvSSSSS..
..SSSSSSSSSSSS.."""
INK = {"o": ("fire", 1), "f": ("fire", 3), "O": ("beam", 1), "w": ("plank", 3), "W": ("beam", 5), "i": ("iron", 4), "I": ("iron", 5), "j": ("iron", 2), "s": ("stone", 4), "S": ("stone", 2), "b": ("copper", 4), "B": ("copper", 2), "c": ("cloth", 4), "C": ("cloth", 2), "d": ("dye", 4), "D": ("dye", 2), "v": ("gem", 3), "V": ("gem", 4)}
RAMPS = {**K, "cloth": CLOTH, "gem": GEM, "fire": FIRE}
def icon(rows, ramps):
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); rows = rows.split(); assert len(rows) == 16 and all(len(r) == 16 for r in rows), [len(r) for r in rows]
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((x, y), ramps[INK[c][0]][INK[c][1]] + (255,))
    return im

GROUP, LINES = "mcrpg:itemGroup.name.rune_machines", {"mcrpg:itemGroup.name.rune_machines": "Rune Machines", "action.interact.mcrpg_forge": "Use", "action.interact.mcrpg_board": "Board", "action.interact.mcrpg_pack_up": "Pack up"}
def main():
    smelts()
    for name, k in KIND.items():
        sling = name == "rune_sling"; m = SHIPS[name](); shader, cloth = looks(name); m.pack(); dump(RP / f"models/entity/{name}.geo.json", m.geometry())
        if k.get("forge"):
            bell = k.get("bell")
            for i, t in enumerate(("cold", "lit") if bell else ("cold", *FLAMES)): m.paint(shader(m, LIT if i else COLD, i), cloth).save(RP / f"textures/entity/{name}_{t}.png")
            icon(ICONS[name], RAMPS).save(RP / f"textures/items/mcrpg_{name}.png"); dump(RP / f"entity/{name}.entity.json", (bell_client if bell else forge_client)(name)); dump(BP / f"entities/{name}.json", (bell_entity if bell else forge_entity)(name, k))
            if bell: dump(RP / f"animations/{name}.animation.json", {"format_version": "1.8.0", "animations": {f"animation.mcrpg.{name}.ring": {"loop": True, "bones": BELL_SWING}}})
            dump(BP / f"loot_tables/entities/{name}.json", {"pools": [{"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{name}", "weight": 1}]}]})
            dump(BP / f"items/{name}.json", {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{name}", "menu_category": {"category": "equipment", "group": GROUP}}, "components": {
                "minecraft:icon": {"textures": {"default": f"mcrpg_{name}"}}, "minecraft:display_name": {"value": k["title"]}, "minecraft:max_stack_size": 1, "minecraft:entity_placer": {"entity": f"mcrpg:{name}"}}}})
            dump(BP / f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": f"mcrpg:recipe_{name}"}, "tags": ["crafting_table"], "pattern": k["pattern"],
                "key": {**{c: {"item": i} for c, i in k["key"].items()}, **({"P": {"tag": "minecraft:planks"}} if "P" in "".join(k["pattern"]) else {})}, "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{name}"}}})
            LINES[f"entity.mcrpg:{name}.name"] = k["title"]; continue
        for t, glow in ((("cold", COLD), ("lit", LIT)) if k.get("turret") else list(GLOWS.items())[:2 if sling else 3]): m.paint(shader(m, glow), cloth).save(RP / f"textures/entity/{name}_{t}.png")
        icon(ICONS[name], {**RAMPS, "dye": hx(DYES[name])}).save(RP / f"textures/items/mcrpg_{name}.png"); dump(RP / f"entity/{name}.entity.json", (sling_client if sling else client)(name))
        dump(RP / f"animations/{name}.animation.json", {"format_version": "1.8.0", "animations": {f"animation.mcrpg.{name}.fly": {"loop": True, "bones": MOVES[name]},
            **({f"animation.mcrpg.{name}.{c}": make() for c, make in LEGS.items()} if name == "rune_plane" else {})}})
        dump(BP / f"entities/{name}.json", {"rune_sling": sling_entity, "rune_raft": raft_entity, "rune_lift": lift_entity, "rune_roadster": car_entity, "rune_drill": drill_entity, "rune_ballista": ballista_entity}.get(name, entity)(name, k)); dump(BP / f"loot_tables/entities/{name}.json", {"pools": [{"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{name}", "weight": 1}]}]})
        dump(BP / f"items/{name}.json", {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{name}", "menu_category": {"category": "equipment", "group": GROUP}}, "components": {
            "minecraft:icon": {"textures": {"default": f"mcrpg_{name}"}}, "minecraft:display_name": {"value": k["title"]}, "minecraft:max_stack_size": 1, "minecraft:entity_placer": {"entity": f"mcrpg:{name}"}}}})
        dump(BP / f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": f"mcrpg:recipe_{name}"}, "tags": ["crafting_table"], "pattern": k["pattern"],
            "key": {**{c: i if isinstance(i, dict) else {"item": i} for c, i in k["key"].items()}, "P": {"tag": "minecraft:planks"}}, "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{name}"}}})
        LINES[f"entity.mcrpg:{name}.name"] = k["title"]
    blink = f"({FUEL} < 2.0 && (math.mod({T}, 1.6) < 0.12 || (math.mod({T}, 1.6) > 0.26 && math.mod({T}, 1.6) < 0.38)))"   # the last minute: the light flickers, twice every second and a half
    dump(RP / "render_controllers/rune_ship.render_controllers.json", {"format_version": "1.8.0", "render_controllers": {"controller.render.mcrpg.rune_ship": {   # the Push rune wakes when somebody gets on, the Lift runes when it leaves the ground
        "arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.woken", "Texture.lit"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": [f"Array.runes[(query.has_rider && {FUEL} > 0.0 && !{blink}) ? ({HEIGHT} < 1.0 ? 1.0 : 2.0) : 0.0]"]},
        # the raft's Lift runes burn as long as it's in the air, also with nobody aboard: that's what holds you up
        "controller.render.mcrpg.rune_raft": {"arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.woken", "Texture.lit"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": [f"Array.runes[({FUEL} > 0.0 && !{blink}) ? ({HEIGHT} < 1.0 ? (query.has_rider ? 1.0 : 0.0) : 2.0) : 0.0]"]},
        "controller.render.mcrpg.rune_drill": {"arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.woken"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": [f"Array.runes[(query.has_rider && {FUEL} > 0.0 && !{blink} && query.property('mcrpg:drill') > 0.0) ? 1.0 : 0.0]"]},      # the Turn rune is dark while it is switched off
        "controller.render.mcrpg.rune_ballista": {"arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.lit"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": [f"Array.runes[{FUEL} > 0.0 ? 1.0 : 0.0]"]},
        "controller.render.mcrpg.rune_bell": {"arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.lit"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": ["Array.runes[query.property('mcrpg:lit')]"]},
        "controller.render.mcrpg.rune_forge": {"arrays": {"textures": {"Array.fire": ["Texture.cold", *(f"Texture.{FLAMES[i]}" for i in (0, 1, 2, 1, 0, 2, 1))]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": ["Array.fire[query.property('mcrpg:lit') > 0.0 ? 1.0 + math.mod(math.floor(query.life_time * 7.0), 7.0) : 0.0]"]},
        "controller.render.mcrpg.rune_sling": {"arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.woken"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": ["Array.runes[(query.has_rider || (variable.shot > 0.0 && variable.shot < 1.3)) ? 1.0 : 0.0]"]}}})
    p = RP / "textures/item_texture.json"; d = load(p); d["texture_data"].update({f"mcrpg_{n}": {"textures": f"textures/items/mcrpg_{n}"} for n in KIND}); dump(p, d)
    p = BP / "item_catalog/crafting_item_catalog.json"; d = load(p); groups = d["minecraft:crafting_items_catalog"]["categories"][0]["groups"]
    ours = next((g for g in groups if g["group_identifier"]["name"] == GROUP), None) or groups.insert(1, {"group_identifier": {"icon": "mcrpg:rune_plane", "name": GROUP}}) or groups[1]
    ours["items"] = [f"mcrpg:{n}" for n in KIND]; dump(p, d)
    for lang in ("en_US", "en_GB"):
        p = RP / f"texts/{lang}.lang"; t = p.read_text(encoding="utf-8"); new = [f"{a}={b}" for a, b in LINES.items() if f"\n{a}=" not in t]
        if new: p.write_text(t.rstrip("\n") + "\n" + "\n".join(new) + "\n", encoding="utf-8")
if __name__ == "__main__": main()
