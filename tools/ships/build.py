"""python3 tools/ships/build.py: writes every file of the Rune Plane and the Rune Airship into the two packs. Safe to run again.
Shapes and paint: model.py. The soft landing and the two hints: behavior_pack/scripts/engine/ships.js. How they fly: docs/notes/0.71.0.md."""
import json
from pathlib import Path
from PIL import Image
from model import R, SHIPS, cloth, rgb, shader

ROOT = Path(__file__).resolve().parents[2]; BP, RP = ROOT / "behavior_pack", ROOT / "resource_pack"
def dump(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
def load(p): return json.loads(p.read_text(encoding="utf-8"))

# speed: a ridden flyer counts differently (Happy Ghast 0.016, Sky Manta 0.036 = about 8 blocks a second). Seats are in blocks, +z is the front, the pilot comes first.
KIND = {
    "rune_plane": dict(title="Rune Plane", speed=.06, up=.5, box=(1.8, 1.6), strafe=.3, back=.2, cam=9, seats=[(0, .62, -.5)],
        pattern=["WWW", "ICI", "PPP"], key={"W": "minecraft:white_wool", "I": "minecraft:iron_ingot", "C": "mcrpg:mana_crystal"}),
    "rune_airship": dict(title="Rune Airship", speed=.026, up=.3, box=(3.4, 2.6), strafe=.6, back=.6, cam=15, seats=[(0, 1.25, -2.15), (.5, .85, .56), (-.5, .85, .56), (.5, .85, 1.5), (-.5, .85, 1.5)],
        pattern=["WWW", "CHC", "PPP"], key={"W": "minecraft:white_wool", "C": "mcrpg:mana_crystal", "H": "minecraft:chest"}),
}

def riders(op, n): return {"test": "rider_count", "subject": "self", "operator": op, "value": n}
def entity(name, k):
    still = {"minecraft:movement": {"value": 0}, "minecraft:flying_speed": {"value": 0}}
    pack_up = {"on_interact": {"filters": {"all_of": [{"test": "is_family", "subject": "other", "value": "player"}, {"test": "is_sneaking", "subject": "other", "value": True}, {"test": "all_slots_empty", "subject": "other", "value": "main_hand"}, riders("==", 0)]},
                               "event": "mcrpg:pack_up", "target": "self"}, "spawn_items": {"table": f"loot_tables/entities/{name}.json"}, "interact_text": "action.interact.mcrpg_pack_up", "swing": True}
    return {"format_version": "1.26.30", "minecraft:entity": {
        "description": {"identifier": f"mcrpg:{name}", "is_spawnable": False, "is_summonable": True},
        # parked it obeys gravity, so one you left in the air comes down to you. The sensor looks at the riders, so it can't miss one who gets on, leaves the game or dies.
        "component_groups": {
            "mcrpg:parked": {**still, "minecraft:physics": {"has_gravity": True}, "minecraft:environment_sensor": {"triggers": [{"filters": riders(">", 0), "event": "mcrpg:take_off", "target": "self"}]}},
            "mcrpg:flying": {"minecraft:movement": {"value": k["speed"]}, "minecraft:flying_speed": {"value": k["speed"]}, "minecraft:physics": {"has_gravity": False},
                             "minecraft:environment_sensor": {"triggers": [{"filters": riders("==", 0), "event": "mcrpg:park", "target": "self"}]}},
            "mcrpg:packed": {"minecraft:instant_despawn": {}}},
        "components": {
            "minecraft:type_family": {"family": ["inanimate", "rune_ship"]}, "minecraft:health": {"value": 40, "max": 40}, "minecraft:collision_box": {"width": k["box"][0], "height": k["box"][1]},
            **still, "minecraft:jump.static": {}, "minecraft:physics": {}, "minecraft:pushable_by_block": {}, "minecraft:persistent": {}, "minecraft:fire_immune": {}, "minecraft:knockback_resistance": {"value": 1.0},
            "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0, "breathes_water": True}, "minecraft:conditional_bandwidth_optimization": {}, "minecraft:loot": {"table": f"loot_tables/entities/{name}.json"},
            "minecraft:damage_sensor": {"triggers": [{"cause": "void", "deals_damage": "yes"}, {"cause": "all", "deals_damage": "no"}]},
            "minecraft:is_tamed": {}, "minecraft:movement.fly": {}, "minecraft:can_fly": {}, "minecraft:navigation.fly": {"can_path_from_air": True, "can_path_over_water": True},
            "minecraft:rideable": {"seat_count": len(k["seats"]), "controlling_seat": 0, "crouching_skip_interact": True, "family_types": ["player"], "interact_text": "action.interact.mcrpg_board",
                                   "seats": [{"position": list(s), "third_person_camera_radius": k["cam"]} for s in k["seats"]]},
            "minecraft:free_camera_controlled": {"strafe_speed_modifier": k["strafe"], "backwards_movement_modifier": k["back"]}, "minecraft:vertical_movement_action": {"vertical_velocity": k["up"]},
            "minecraft:behavior.player_ride_tamed": {"priority": 0}, "minecraft:body_rotation_always_follows_head": {}, "minecraft:interact": {"interactions": [pack_up]}},
        "events": {"minecraft:entity_spawned": {"add": {"component_groups": ["mcrpg:parked"]}}, "mcrpg:pack_up": {"add": {"component_groups": ["mcrpg:packed"]}},
                   "mcrpg:take_off": {"remove": {"component_groups": ["mcrpg:parked"]}, "add": {"component_groups": ["mcrpg:flying"]}},
                   "mcrpg:park": {"remove": {"component_groups": ["mcrpg:flying"]}, "add": {"component_groups": ["mcrpg:parked"]}}}}}

# ---- Motion. ride: 0 parked, 1 somebody aboard. go: how fast. tilt and bank follow the climb and the turn, late, so it has weight.
T, G, B, RIDE = "query.life_time", "variable.go", "variable.bank", "variable.ride"
def sin(f, p=0): return f"math.sin({T} * {f} + {p})"
def pennant(n): return {"p0": {"rotation": [0, f"{sin(200)} * (5.0 + 9.0 * {G})", 0]}, "p1": {"rotation": [0, f"{sin(200, -70)} * (8.0 + 14.0 * {G})", 0]}}
def mirrored(bones):                                       # what the left side does, the right side does as in a mirror
    out = {}
    for b, c in bones.items():
        out[b] = c
        if b.endswith("_l"): out[b[:-1] + "r"] = {"rotation": [c["rotation"][0], *(0 if v == 0 else f"-({v})" for v in c["rotation"][1:])]}
    return out
MOVES = {
    "rune_plane": (900, {
        "body": {"rotation": [f"variable.tilt * 1.0 + {sin(70)} * 1.2 * {RIDE}", 0, f"{B} * 1.0 + {sin(50, 40)} * 1.5 * {RIDE}"], "position": [0, f"{sin(90)} * 0.7 * {RIDE}", 0]},
        "prop": {"rotation": [0, 0, "variable.spin * 1.0"]}, "stick": {"rotation": ["variable.tilt * -1.2", 0, f"{B} * 0.9"]}, "rudder": {"rotation": [0, f"{B} * -1.0", 0]},
        **mirrored({"wing_l": {"rotation": [0, 0, f"{sin(130)} * -1.3 * {G}"]}, "out_l": {"rotation": [0, 0, f"({sin(130, -60)} * -3.0 - 2.0) * {G} - 0.6 * {sin(60)}"]}, "elev_l": {"rotation": ["variable.tilt * 1.2", 0, 0]}}), **pennant(1)}),
    "rune_airship": (260, {
        "root": {"position": [0, f"{sin(45)} * 0.5 * {RIDE}", 0]}, "hull": {"rotation": [f"variable.tilt * 0.2", 0, f"{B} * 0.15"]}, "sky": {"rotation": [f"variable.tilt * 0.2 - 1.2 * {G} + 0.5 * {sin(38)}", 0, f"{B} * 0.22 + 0.6 * {sin(31, 50)}"]},
        "core": {"position": [0, f"(1.6 + 0.7 * {sin(80)}) * {RIDE}", 0]}, "helm": {"rotation": [0, 0, f"{B} * 9.0"]}, "wheel": {"rotation": [0, 0, "variable.spin * 1.0"]}, "rudder": {"rotation": [0, f"{B} * -1.8", 0]},
        "lamp_f": {"rotation": [f"{sin(75)} * 4.0 - 8.0 * {G}", 0, f"{sin(58)} * 5.0"]},
        **mirrored({**{f"oar{i}_l": {"rotation": [f"math.cos(variable.row + {p}) * -10.0 * {G}", f"math.sin(variable.row + {p}) * 13.0 * {G}", f"math.cos(variable.row + {p}) * -12.0 * {G} + 6.0 - 6.0 * {RIDE}"]} for i, p in ((1, 0), (2, -40))},
                    "lamp_l": {"rotation": [f"{sin(75, 90)} * 5.0 - 6.0 * {G}", 0, 0]}}), **pennant(1)}),
}
def client(name):
    fast = float(MOVES[name][0])
    return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {"identifier": f"mcrpg:{name}", "materials": {"default": "entity_emissive_alpha"},
        "textures": {"cold": f"textures/entity/{name}_cold", "lit": f"textures/entity/{name}_lit"}, "geometry": {"default": f"geometry.mcrpg.{name}"}, "animations": {"fly": f"animation.mcrpg.{name}.fly"},
        "scripts": {"initialize": [f"variable.{v} = 0.0;" for v in ("ride", "go", "bank", "tilt", "spin", "row")], "pre_animation": [
            "variable.ride = math.clamp(variable.ride + (query.has_rider ? 0.9 : -0.6) * query.delta_time, 0.0, 1.0);",
            "variable.go = variable.go + (math.min(1.0, query.modified_move_speed) * variable.ride - variable.go) * math.min(1.0, query.delta_time * 2.0);",
            "variable.bank = variable.bank + (math.clamp(query.yaw_speed * -4.0, -14.0, 14.0) * variable.ride - variable.bank) * math.min(1.0, query.delta_time * 3.0);",
            "variable.tilt = variable.tilt + (math.clamp(query.vertical_speed * -2.0, -10.0, 10.0) * variable.ride - variable.tilt) * math.min(1.0, query.delta_time * 3.0);",
            f"variable.spin = math.mod(variable.spin + query.delta_time * variable.ride * ({fast * .4} + {fast * .6} * variable.go), 360.0);",
            "variable.row = math.mod(variable.row + query.delta_time * 150.0 * variable.ride, 360.0);"], "animate": ["fly"]},
        "render_controllers": ["controller.render.mcrpg.rune_ship"]}}}

ICONS = {   # one letter a pixel: ramp and step
    "rune_plane": """
.......wo.......
.......wo.......
..owwwsggswwwo..
......sggs......
......SSSS......
...ss..wo..ss...
oowsgwwwowwgswoo
DdcsgccwoccgsCdD
DdcccccwocccCCdD
.DccccCrrccccCD.
..CcC.CrrC.CcC..
.......wo.......
.......wo.......
....DccwoccD....
....DcCwoCcD....
.......oo.......""",
    "rune_airship": """
....DDDDDDDD....
..DDdcccccCdDD..
.DddcccdccCCddD.
.DddccdcdcCCddD.
.DDdcccdccCCdDD.
..DDDcCCCCCDDD..
....DDDDDDDD....
...R...ss...R...
...R..sggs..R...
..R...sggS...R..
oo....sSSS....oo
owwyyyyyyyyyywwo
.owwwwwwwwwwwwo.
..oddwwddwwddo..
...oooooooooo...
................""",
}
INK = {"o": ("oak", 1), "w": ("oak", 3), "s": ("slate", 2), "S": ("slate", 1), "g": ("glow", 2), "R": ("rope", 2), "c": ("canvas", 3), "C": ("canvas", 1), "d": ("dye", 3), "D": ("dye", 1), "r": ("leather", 2), "y": ("gold", 3)}
def icon(rows):
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); rows = rows.split(); assert len(rows) == 16 and all(len(r) == 16 for r in rows), [len(r) for r in rows]
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((x, y), rgb(R[INK[c][0]][INK[c][1]]) + (255,))
    return im

GROUP, LINES = "mcrpg:itemGroup.name.rune_machines", {"mcrpg:itemGroup.name.rune_machines": "Rune Machines", "action.interact.mcrpg_board": "Board", "action.interact.mcrpg_pack_up": "Pack up"}
def main():
    for name, k in KIND.items():
        make, balloon = SHIPS[name]; m = make(); m.pack(); dump(RP / f"models/entity/{name}.geo.json", m.geometry())
        for lit in (0, 1): m.paint(shader(m, lit, balloon), cloth).save(RP / f"textures/entity/{name}_{('cold', 'lit')[lit]}.png")
        icon(ICONS[name]).save(RP / f"textures/items/mcrpg_{name}.png"); dump(RP / f"entity/{name}.entity.json", client(name))
        dump(RP / f"animations/{name}.animation.json", {"format_version": "1.8.0", "animations": {f"animation.mcrpg.{name}.fly": {"loop": True, "bones": MOVES[name][1]}}})
        dump(BP / f"entities/{name}.json", entity(name, k)); dump(BP / f"loot_tables/entities/{name}.json", {"pools": [{"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{name}", "weight": 1}]}]})
        dump(BP / f"items/{name}.json", {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{name}", "menu_category": {"category": "equipment", "group": GROUP}}, "components": {
            "minecraft:icon": {"textures": {"default": f"mcrpg_{name}"}}, "minecraft:display_name": {"value": k["title"]}, "minecraft:max_stack_size": 1, "minecraft:entity_placer": {"entity": f"mcrpg:{name}"}}}})
        dump(BP / f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": f"mcrpg:recipe_{name}"}, "tags": ["crafting_table"], "pattern": k["pattern"],
            "key": {**{c: {"item": i} for c, i in k["key"].items()}, "P": {"tag": "minecraft:planks"}}, "unlock": {"context": "AlwaysUnlocked"}, "result": {"item": f"mcrpg:{name}"}}})
        LINES[f"entity.mcrpg:{name}.name"] = k["title"]
    dump(RP / "render_controllers/rune_ship.render_controllers.json", {"format_version": "1.8.0", "render_controllers": {"controller.render.mcrpg.rune_ship": {   # the runes light up when somebody gets on
        "arrays": {"textures": {"Array.runes": ["Texture.cold", "Texture.lit"]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": ["Array.runes[query.has_rider]"]}}})
    p = RP / "textures/item_texture.json"; d = load(p); d["texture_data"].update({f"mcrpg_{n}": {"textures": f"textures/items/mcrpg_{n}"} for n in KIND}); dump(p, d)
    p = BP / "item_catalog/crafting_item_catalog.json"; d = load(p); groups = d["minecraft:crafting_items_catalog"]["categories"][0]["groups"]
    if not any(g["group_identifier"]["name"] == GROUP for g in groups): groups.insert(1, {"group_identifier": {"icon": "mcrpg:rune_plane", "name": GROUP}, "items": [f"mcrpg:{n}" for n in KIND]}); dump(p, d)
    for lang in ("en_US", "en_GB"):
        p = RP / f"texts/{lang}.lang"; t = p.read_text(encoding="utf-8"); new = [f"{a}={b}" for a, b in LINES.items() if f"\n{a}=" not in t]
        if new: p.write_text(t.rstrip("\n") + "\n" + "\n".join(new) + "\n", encoding="utf-8")
if __name__ == "__main__": main()
