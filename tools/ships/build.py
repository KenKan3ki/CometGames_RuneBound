"""python3 tools/ships/build.py: writes every file of the Rune Plane and the Rune Airship into the two packs. Safe to run again.
Shapes and paint: model.py. The soft landing and the two hints: behavior_pack/scripts/engine/ships.js. How they fly: docs/notes/rune-ships.md."""
import json
from pathlib import Path
from PIL import Image
import legs
from model import COLD, LIT, R, SHIPS, WOKEN, cloth, rgb, shader

ROOT = Path(__file__).resolve().parents[2]; BP, RP = ROOT / "behavior_pack", ROOT / "resource_pack"
def dump(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
def load(p): return json.loads(p.read_text(encoding="utf-8"))

# speed: a ridden flyer counts differently (Happy Ghast 0.016, Sky Manta 0.036 = about 8 blocks a second). Seats are in blocks, +z is the front, the pilot comes first.
KIND = {
    "rune_plane": dict(title="Rune Plane", speed=.06, up=.5, box=(1.8, 1.4), strafe=.3, back=.2, cam=9, seats=[(0, .31, -.5)],
        pattern=["WWW", "ICI", "PPP"], key={"W": "minecraft:white_wool", "I": "minecraft:iron_ingot", "C": "mcrpg:mana_crystal"}),
    "rune_airship": dict(title="Rune Airship", speed=.026, up=.3, box=(3.4, 2.6), strafe=.6, back=.6, cam=15, seats=[(0, 1.16, -2.15), (.47, .87, .62), (-.47, .87, .62), (-.47, .87, 1.5)],
        pattern=["WWW", "CHC", "PPP"], key={"W": "minecraft:white_wool", "C": "mcrpg:mana_crystal", "H": "minecraft:chest"}),
}

def riders(op, n): return {"test": "rider_count", "subject": "self", "operator": op, "value": n}
def entity(name, k):
    still = {"minecraft:movement": {"value": 0}, "minecraft:flying_speed": {"value": 0}}
    pack_up = {"on_interact": {"filters": {"all_of": [{"test": "is_family", "subject": "other", "value": "player"}, {"test": "is_sneaking", "subject": "other", "value": True}, {"test": "all_slots_empty", "subject": "other", "value": "main_hand"}, riders("==", 0)]},
                               "event": "mcrpg:pack_up", "target": "self"}, "spawn_items": {"table": f"loot_tables/entities/{name}.json"}, "interact_text": "action.interact.mcrpg_pack_up", "swing": True}
    return {"format_version": "1.26.30", "minecraft:entity": {
        "description": {"identifier": f"mcrpg:{name}", "is_spawnable": False, "is_summonable": True},
        # parked it obeys gravity, so one you left in the air comes down to you. Getting on starts it, as on the Sky Manta (on_rider_enter_event); getting off parks it once
        # nobody is left. engine/ships.js checks the riders every second too, so it can't miss one who leaves the game or dies. Before the test build of Dec 31 an
        # environment_sensor on rider_count did the switching, and on John's PS5 neither ship ever took off.
        "component_groups": {
            "mcrpg:parked": {**still, "minecraft:physics": {"has_gravity": True}},
            "mcrpg:flying": {"minecraft:movement": {"value": k["speed"]}, "minecraft:flying_speed": {"value": k["speed"]}, "minecraft:physics": {"has_gravity": False}},
            "mcrpg:packed": {"minecraft:instant_despawn": {}}},
        "components": {
            "minecraft:type_family": {"family": ["inanimate", "rune_ship"]}, "minecraft:health": {"value": 40, "max": 40}, "minecraft:collision_box": {"width": k["box"][0], "height": k["box"][1]},
            **still, "minecraft:jump.static": {}, "minecraft:physics": {}, "minecraft:pushable_by_block": {}, "minecraft:persistent": {}, "minecraft:fire_immune": {}, "minecraft:knockback_resistance": {"value": 1.0},
            "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0, "breathes_water": True}, "minecraft:conditional_bandwidth_optimization": {}, "minecraft:loot": {"table": f"loot_tables/entities/{name}.json"},
            "minecraft:damage_sensor": {"triggers": [{"cause": "void", "deals_damage": "yes"}, {"cause": "all", "deals_damage": "no"}]},
            "minecraft:is_tamed": {}, "minecraft:movement.fly": {}, "minecraft:can_fly": {}, "minecraft:navigation.fly": {"can_path_from_air": True, "can_path_over_water": True},
            "minecraft:rideable": {"seat_count": len(k["seats"]), "controlling_seat": 0, "crouching_skip_interact": True, "family_types": ["player"], "interact_text": "action.interact.mcrpg_board", "on_rider_enter_event": "mcrpg:take_off", "on_rider_exit_event": "mcrpg:park_if_empty",
                                   "seats": [{"position": list(s), "third_person_camera_radius": k["cam"]} for s in k["seats"]]},
            "minecraft:free_camera_controlled": {"strafe_speed_modifier": k["strafe"], "backwards_movement_modifier": k["back"]}, "minecraft:vertical_movement_action": {"vertical_velocity": k["up"]},
            "minecraft:behavior.player_ride_tamed": {"priority": 0}, "minecraft:body_rotation_always_follows_head": {}, "minecraft:interact": {"interactions": [pack_up]}},
        "events": {"minecraft:entity_spawned": {"add": {"component_groups": ["mcrpg:parked"]}}, "mcrpg:pack_up": {"add": {"component_groups": ["mcrpg:packed"]}},
                   "mcrpg:take_off": {"remove": {"component_groups": ["mcrpg:parked"]}, "add": {"component_groups": ["mcrpg:flying"]}},
                   "mcrpg:park": {"remove": {"component_groups": ["mcrpg:flying"]}, "add": {"component_groups": ["mcrpg:parked"]}},
                   "mcrpg:park_if_empty": {"sequence": [{"filters": riders("==", 0), "remove": {"component_groups": ["mcrpg:flying"]}, "add": {"component_groups": ["mcrpg:parked"]}}]}}}}

# ---- Motion. awake: seconds since somebody got on. The signs light first and the body follows half a second later: ride, 0 parked, 1 flying. go: how fast.
# tilt and bank follow the climb and the turn, late, so it has weight. Stones and crystals never move by themselves.
T, G, B, RIDE, UP = "query.life_time", "variable.go", "variable.bank", "variable.ride", "(1.0 - variable.g)"
def sin(f, p=0): return f"math.sin({T} * {f} + {p})"
def mirrored(bones):                                       # what the left side does, the right side does as in a mirror
    out = {}
    for b, c in bones.items():
        out[b] = c
        if b.endswith("_l"): out[b[:-1] + "r"] = {"rotation": [c["rotation"][0], *(0 if v == 0 else f"-({v})" for v in c["rotation"][1:])]}
    return out
def beat(late, wide): return [f"math.cos(variable.beat - {late}) * 9.0 * {RIDE}", 0, f"5.0 - 7.0 * {RIDE} - math.sin(variable.beat - {late}) * ({wide} - 5.0 * {G}) * {RIDE}"]
MOVES = {
    "rune_plane": {
        # the body only sways in the air: on the ground it stands on its feet, and legs.py moves it
        "body": {"rotation": [f"(variable.tilt * 1.0 + {sin(70)} * 1.2 * {RIDE}) * {UP}", 0, f"({B} * 1.0 + {sin(50, 40)} * 1.5 * {RIDE}) * {UP}"], "position": [0, f"math.sin(variable.beat * 0.5) * 0.4 * {RIDE} * {UP}", 0]}, "stick": {"rotation": ["variable.tilt * -1.2", 0, f"{B} * 0.9"]},
        **{f"tail{i}": {"rotation": [f"variable.tilt * -0.4 + {sin(95, -50 * i)} * 1.5 * {RIDE}", f"{B} * -0.45", 0]} for i in (1, 2, 3)},
        **mirrored({"fore_l": {"rotation": beat(0, 19.0)}, "hind_l": {"rotation": beat(120, 17.0)}, 
                    # tucked legs in flight: the shins tremble a little with every beat, the hind pair last (the fold itself is in legs.py)
                    **{f"shin_{p}_l": {"rotation": [0, 0, f"math.sin(variable.beat * 0.5 - {40 * i}) * 2.0 * variable.air * {RIDE}"]} for i, p in enumerate("fmh")}})},
    "rune_airship": {
        "root": {"position": [0, f"{sin(45)} * 0.5 * {RIDE}", 0]}, "hull": {"rotation": [f"variable.tilt * 0.3 + 0.5 * {sin(38)} * {RIDE}", 0, f"{B} * 0.3 + 0.7 * {sin(31, 50)} * {RIDE}"]},
        "helm": {"rotation": [0, 0, f"{B} * 9.0"]}, "rudder": {"rotation": [0, f"{B} * -1.8", 0]},
        **mirrored({"sail_l": {"rotation": [0, f"{G} * -5.0 + {sin(52, 30)} * 1.5", f"26.0 * {RIDE} - 26.0 + {sin(60)} * (1.0 + 1.5 * {G})"]}, "top_l": {"rotation": [0, 0, f"10.0 - 10.0 * {RIDE} + {sin(60, -60)} * (1.5 + 2.5 * {G})"]}})},
}
LEGS = {"stance": legs.stance, "fold": legs.fold, "walk": legs.walk, "shuffle": legs.shuffle}       # the plane's own clips; see legs.py
WALKING = "math.min(1.0, query.modified_move_speed * 2.5)"
PLANE = {   # what the plane's legs need to know, after the lines both ships share
    "pre": [
        # air: 0 standing, 1 legs tucked. In the air it folds them, but reaches down while it sinks, and an empty plane falling always reaches down.
        "variable.air_to = query.is_on_ground ? 0.0 : (query.has_rider ? 1.0 - 0.9 * math.clamp((-query.vertical_speed - 0.3) / 1.2, 0.0, 1.0) : 0.1);",
        "variable.air = variable.air + math.clamp(variable.air_to - variable.air, (query.is_on_ground ? -6.0 : -2.5) * query.delta_time, 1.6 * query.delta_time);",
        "variable.g = math.clamp(variable.g + (query.is_on_ground ? 8.0 : -5.0) * query.delta_time, 0.0, 1.0);",
        # thud: 1 when it touches down after more than a third of a second in the air, then runs out over two thirds of a second
        "variable.thud = (query.is_on_ground && variable.up_t > 0.35) ? 1.0 : math.max(0.0, variable.thud - query.delta_time * 1.5);",
        "variable.up_t = query.is_on_ground ? 0.0 : variable.up_t + query.delta_time;",
        # drop: how far the body sinks onto its feet. Asleep on its belly when nobody is aboard; the pilot's weight presses it down a little more, then it stands up
        # as it wakes; a slow breath while it waits; a landing squashes it down, it springs back past standing and settles.
        "variable.stand = math.clamp((variable.awake - 0.3) / 0.9, 0.0, 1.0); variable.stand = variable.stand * variable.stand * (3.0 - 2.0 * variable.stand); variable.k = 1.0 - variable.thud;",
        "variable.drop = (0.8 + 0.15 * math.sin(math.clamp(variable.awake / 0.6, 0.0, 1.0) * 180.0)) * (1.0 - variable.stand) + 0.05 * math.sin(query.life_time * 90.0) * variable.ride"
        " + ((variable.thud <= 0.0) ? 0.0 : ((variable.k < 0.12) ? variable.k / 0.12 * 0.75 : 0.75 * math.cos((variable.k - 0.12) / 0.88 * 270.0) * math.pow(1.0 - (variable.k - 0.12) / 0.88, 1.5)));"],
    "animate": [{"stance": "variable.g"}, "fold", {"walk": f"variable.g * variable.ride * {WALKING}"}, {"shuffle": f"variable.g * variable.ride * (1.0 - {WALKING}) * (1.0 - variable.thud)"}],
    "vars": ("g", "up_t", "thud", "drop", "stand", "k", "air_to")}
def client(name):
    plane = name == "rune_plane"
    return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {"identifier": f"mcrpg:{name}", "materials": {"default": "entity_emissive_alpha"},
        "textures": {t: f"textures/entity/{name}_{t}" for t in GLOWS}, "geometry": {"default": f"geometry.mcrpg.{name}"}, "animations": {"fly": f"animation.mcrpg.{name}.fly", **({c: f"animation.mcrpg.{name}.{c}" for c in LEGS} if plane else {})},
        "scripts": {"initialize": [f"variable.{v} = 0.0;" for v in ("awake", "ride", "go", "bank", "tilt", "beat", "air", *(PLANE["vars"] if plane else ()))], "pre_animation": [
            "variable.awake = math.clamp(variable.awake + (query.has_rider ? 1.0 : -1.0) * query.delta_time, 0.0, 1.7);",
            "variable.ride = math.clamp((variable.awake - 0.5) / 1.2, 0.0, 1.0); variable.ride = variable.ride * variable.ride * (3.0 - 2.0 * variable.ride);",
            "variable.go = variable.go + (math.min(1.0, query.modified_move_speed) * variable.ride - variable.go) * math.min(1.0, query.delta_time * 2.0);",
            "variable.bank = variable.bank + (math.clamp(query.yaw_speed * -4.0, -14.0, 14.0) * variable.ride - variable.bank) * math.min(1.0, query.delta_time * 3.0);",
            "variable.tilt = variable.tilt + (math.clamp(query.vertical_speed * -2.0, -10.0, 10.0) * variable.ride - variable.tilt) * math.min(1.0, query.delta_time * 3.0);",
            "variable.beat = math.mod(variable.beat + query.delta_time * variable.ride * (900.0 + 500.0 * variable.go), 720.0);", *(PLANE["pre"] if plane else ())],
            "animate": ["fly", *(PLANE["animate"] if plane else ())]},
        "render_controllers": ["controller.render.mcrpg.rune_ship"]}}}
GLOWS = {"cold": COLD, "woken": WOKEN, "lit": LIT}

ICONS = {   # one letter a pixel: ramp and step
    "rune_plane": """
.......ww.......
......iwWi......
......iwWi......
.......bB.......
cCcc..SvsS..ccCc
CcccccbVsbcccccC
.OcCcccsscccCcO.
...OOcbSSbcOO...
.OcccccwWcccccO.
OcCcOO.wW.OOcCcO
OOOO..wvVw..OOOO
.......vV.......
.......wW.......
.......bB.......
......cwWc......
.....cC..Cc.....""",
    "rune_airship": """
OcC..........CcO
OcccC......CcccO
.OcccC....CcccO.
.OccccC..CccccO.
..OcccC..CcccO..
..OOcccVvcccOO..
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
}
INK = {"O": ("wood", 1), "w": ("wood", 3), "W": ("wood", 4), "i": ("iron", 3), "s": ("stone", 3), "S": ("stone", 1), "b": ("brass", 2), "B": ("brass", 1), "c": ("cloth", 3), "C": ("cloth", 1), "v": ("crystal", 3), "V": ("crystal", 4)}
def icon(rows):
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); rows = rows.split(); assert len(rows) == 16 and all(len(r) == 16 for r in rows), [len(r) for r in rows]
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((x, y), rgb(R[INK[c][0]][INK[c][1]]) + (255,))
    return im

GROUP, LINES = "mcrpg:itemGroup.name.rune_machines", {"mcrpg:itemGroup.name.rune_machines": "Rune Machines", "action.interact.mcrpg_board": "Board", "action.interact.mcrpg_pack_up": "Pack up"}
def main():
    for name, k in KIND.items():
        m = SHIPS[name](); m.pack(); dump(RP / f"models/entity/{name}.geo.json", m.geometry())
        for t, glow in GLOWS.items(): m.paint(shader(m, glow), cloth).save(RP / f"textures/entity/{name}_{t}.png")
        icon(ICONS[name]).save(RP / f"textures/items/mcrpg_{name}.png"); dump(RP / f"entity/{name}.entity.json", client(name))
        dump(RP / f"animations/{name}.animation.json", {"format_version": "1.8.0", "animations": {f"animation.mcrpg.{name}.fly": {"loop": True, "bones": MOVES[name]},
            **({f"animation.mcrpg.{name}.{c}": make() for c, make in LEGS.items()} if name == "rune_plane" else {})}})
        dump(BP / f"entities/{name}.json", entity(name, k)); dump(BP / f"loot_tables/entities/{name}.json", {"pools": [{"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{name}", "weight": 1}]}]})
        dump(BP / f"items/{name}.json", {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{name}", "menu_category": {"category": "equipment", "group": GROUP}}, "components": {
            "minecraft:icon": {"textures": {"default": f"mcrpg_{name}"}}, "minecraft:display_name": {"value": k["title"]}, "minecraft:max_stack_size": 1, "minecraft:entity_placer": {"entity": f"mcrpg:{name}"}}}})
        dump(BP / f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": f"mcrpg:recipe_{name}"}, "tags": ["crafting_table"], "pattern": k["pattern"],
            "key": {**{c: {"item": i} for c, i in k["key"].items()}, "P": {"tag": "minecraft:planks"}}, "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{name}"}}})
        LINES[f"entity.mcrpg:{name}.name"] = k["title"]
    dump(RP / "render_controllers/rune_ship.render_controllers.json", {"format_version": "1.8.0", "render_controllers": {"controller.render.mcrpg.rune_ship": {   # the Push rune wakes when somebody gets on, the Lift runes when it leaves the ground
        "arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.woken", "Texture.lit"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": ["Array.runes[query.has_rider ? (query.is_on_ground ? 1.0 : 2.0) : 0.0]"]}}})
    p = RP / "textures/item_texture.json"; d = load(p); d["texture_data"].update({f"mcrpg_{n}": {"textures": f"textures/items/mcrpg_{n}"} for n in KIND}); dump(p, d)
    p = BP / "item_catalog/crafting_item_catalog.json"; d = load(p); groups = d["minecraft:crafting_items_catalog"]["categories"][0]["groups"]
    if not any(g["group_identifier"]["name"] == GROUP for g in groups): groups.insert(1, {"group_identifier": {"icon": "mcrpg:rune_plane", "name": GROUP}, "items": [f"mcrpg:{n}" for n in KIND]}); dump(p, d)
    for lang in ("en_US", "en_GB"):
        p = RP / f"texts/{lang}.lang"; t = p.read_text(encoding="utf-8"); new = [f"{a}={b}" for a, b in LINES.items() if f"\n{a}=" not in t]
        if new: p.write_text(t.rstrip("\n") + "\n" + "\n".join(new) + "\n", encoding="utf-8")
if __name__ == "__main__": main()
