"""Wisp (Summon Wisp), remade 0.12.0 with the bedrock-mob skill's recipe.

Brief: a small forest spirit that floats about two blocks up: a glowing seed held in a bud of four leaves.
  Silhouette: a bright round-edged seed in a cup of four curled leaves (each leaf bends in two places), a seedling
  sprout on top, and three thin roots dangling underneath. About two thirds of a block across.
  Signature details: (1) the leaves open like a flower when it shoots and close back into a bud, (2) the roots trail
  and curl like a jellyfish's, (3) a face on the seed: two dark eyes that blink, and narrow when it hunts.
  Movement: it floats and bobs, the leaves slowly turn round it; flying, it leans forward and the roots stream back.
  Shooting: the bud blooms open and the seed swells and brightens (the game's charge), then it spits the bolt and is
  pushed back, and the leaves snap half shut.
  Summoned: it sprouts out of the ground as a closed bud that unfurls, then opens its eyes.
Front is -z; the mob's left is +x. Every leaf is the same shape built facing -z in a bone turned to face its side,
so one rotation lifts all four the same way (negative x lifts the outer end, as measured with geo_render)."""
import math
from mobkit import Sheet, box_faces, pack, noise, mix, rgb, keys, sin, pulse, T, LIGHT

ID, SID = "mcrpg:wisp", "wisp"
W = H = 64
LEAF = ["#163410", "#22501a", "#2f6e24", "#448f30", "#62b048", "#8ad064"]
UNDER = ["#3d6229", "#4f7433", "#66903f", "#86ad58"]
SEED = ["#1fae6a", "#3fd28a", "#7af0b4", "#bfffe0", "#f0fff6"]
ROOT = ["#1f3a18", "#2d5222", "#3f6c2c", "#558a3a"]   # pale green rootlets
EYE = "#0d3a26"

CUBES = {   # key: (bone, origin, size)
    "seed": ("seed", (-2.5, 5.5, -2.5), (5, 5, 5)),
    "root_a": ("root_0", (-0.5, 3.5, -0.5), (1, 2, 1)),
    "root_b": ("root_0b", (-0.5, 1.5, -0.5), (1, 2, 1)),
}
# leaves and the sprout are zero-depth planes on their own sheet areas: (x, y, w, h)
PLANES = {"leaf_up": (0, 40, 5, 3), "leaf_down": (5, 40, 5, 3), "tip_up": (10, 40, 5, 3), "tip_down": (15, 40, 5, 3),
          "sprout": (20, 40, 3, 3), "eyes": (26, 40, 5, 2)}
UV = pack({k: s for k, (_, _, s) in CUBES.items()}, W, H, reserved=list(PLANES.values()))
YAW = {"ne": 45, "se": 135, "sw": 225, "nw": 315}   # diagonal, so the face shows between the two front leaves
ROOTS = [(0.9, -0.7, 0), (-1.0, -0.4, 120), (0.1, 1.1, 240)]   # x, z, sway phase

def plane(origin, size, face, key):
    x, y, w, h = PLANES[key]
    return {"origin": list(origin), "size": list(size), "uv": {face: {"uv": [x, y], "uv_size": [w, h]}}}

def geometry():
    bones = [{"name": "root", "pivot": [0, 0, 0]},
             {"name": "float", "parent": "root", "pivot": [0, 8, 0]},
             {"name": "seed", "parent": "float", "pivot": [0, 8, 0],
              "cubes": [{"origin": list(CUBES["seed"][1]), "size": [5, 5, 5], "uv": list(UV["seed"])}]},
             {"name": "eyes", "parent": "seed", "pivot": [0, 8.5, -2.5],
              "cubes": [plane((-2.5, 8, -2.6), (5, 2, 0), "north", "eyes")]},
             {"name": "sprout", "parent": "seed", "pivot": [0, 10.5, 0],
              "cubes": [plane((-1.5, 10.5, 0), (3, 3, 0), "north", "sprout"), plane((-1.5, 10.5, 0), (3, 3, 0), "south", "sprout")]},
             {"name": "petals", "parent": "float", "pivot": [0, 6, 0]}]
    for k, yaw in YAW.items():
        bones += [{"name": f"petal_{k}", "parent": "petals", "pivot": [0, 5.6, 0], "rotation": [0, yaw, 0]},
                  {"name": f"leaf_{k}", "parent": f"petal_{k}", "pivot": [0, 5.6, -1.5],
                   "cubes": [plane((-2.5, 5.6, -4.5), (5, 0, 3), "up", "leaf_up"), plane((-2.5, 5.6, -4.5), (5, 0, 3), "down", "leaf_down")]},
                  {"name": f"tip_{k}", "parent": f"leaf_{k}", "pivot": [0, 5.6, -4.5],
                   "cubes": [plane((-2.5, 5.6, -7.5), (5, 0, 3), "up", "tip_up"), plane((-2.5, 5.6, -7.5), (5, 0, 3), "down", "tip_down")]}]
    for i, (x, z, _) in enumerate(ROOTS):
        bones += [{"name": f"root_{i}", "parent": "seed", "pivot": [x, 5.5, z],
                   "cubes": [{"origin": [x - .5, 3.5, z - .5], "size": [1, 2, 1], "uv": list(UV["root_a"])}]},
                  {"name": f"root_{i}b", "parent": f"root_{i}", "pivot": [x, 3.5, z],
                   "cubes": [{"origin": [x - .5, 1.5, z - .5], "size": [1, 2, 1], "uv": list(UV["root_b"])}]}]
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {
        "identifier": "geometry.mcrpg.wisp", "texture_width": W, "texture_height": H,
        "visible_bounds_width": 2, "visible_bounds_height": 2, "visible_bounds_offset": [0, 0.5, 0]}, "bones": bones}]}

# ------------------------------------------------------------------ texture
def leaf(S, key, ramp, tip, seed):
    """A leaf seen from above: (x across, y from the seed outward). Rounded base, pointed tip, a pale midrib."""
    x0, y0, w, h = PLANES[key]
    for y in range(h):
        for x in range(w):
            fy = (y + .5) / h * .5 + (.5 if tip else 0)            # 0 at the seed, 1 at the leaf's point
            half = 2.6 * math.sin(math.pi * min(.98, .12 + fy * .95)) ** .8
            dx = abs(x - (w - 1) / 2)
            if dx > half: continue
            t = .55 + .18 * noise(x, y + (4 if tip else 0), 2, seed) - .12 * dx / 2.5 + (.1 if fy < .4 else 0)
            S.put(x0 + x, y0 + y, S.ramp(ramp, t))
            if dx == 0 and ramp is LEAF: S.put(x0 + x, y0 + y, LEAF[5])     # midrib

def paint(charged):
    S = Sheet(W, H)
    # the seed: a bright core fading to deeper green at the edges, lit from the top left; partial alpha glows
    for f, (x0, y0, w, h) in box_faces(*UV["seed"], 5, 5, 5).items():
        for y in range(h):
            for x in range(w):
                d = max(abs(x - 2), abs(y - 2))                        # 0 middle, 2 edge
                t = .85 - .22 * d + LIGHT[f] + .08 * noise(x, y, 2, "seed" + f) + (.2 if charged else 0)
                corner = d == 2 and abs(x - 2) == abs(y - 2)
                S.put(x0 + x, y0 + y, S.ramp(SEED, t - (.25 if corner else 0)), 70 if d < 2 else 140)
    for key in ("root_a", "root_b"):
        for f, (x0, y0, w, h) in box_faces(*UV[key], 1, 2, 1).items():
            for y in range(h):
                for x in range(w): S.put(x0 + x, y0 + y, S.ramp(ROOT, .7 - .2 * y + LIGHT[f] - (.3 if key == "root_b" else 0)))
            if key == "root_b" and f not in ("up", "down"): S.put(x0, y0 + h - 1, SEED[2], 120)   # the root tips glow faintly
    leaf(S, "leaf_up", LEAF, False, "lu"); leaf(S, "tip_up", LEAF, True, "tu")
    leaf(S, "leaf_down", UNDER, False, "ld"); leaf(S, "tip_down", UNDER, True, "td")
    # the sprout: two small leaves in a V on a short stem
    x0, y0, w, h = PLANES["sprout"]
    for x, y, c in ((1, 2, LEAF[2]), (1, 1, LEAF[3]), (0, 0, LEAF[5]), (2, 0, LEAF[4])): S.put(x0 + x, y0 + y, c)
    # eyes: two dark pixels two tall, one pixel apart; they show on the bright seed
    x0, y0, w, h = PLANES["eyes"]
    for x in (1, 3):
        for y in (0, 1): S.put(x0 + x, y0 + y, EYE)
    return S.img

# ------------------------------------------------------------------ animation
SN, CH, TH, RC, SP = "variable.snarl_e", "variable.ease", "variable.thrust", "variable.recoil", "variable.spawn"
LIFT, TIP = -14.0, -28.0                                   # a shallow saucer under the seed whose tips curl up

def per_leaf(fn):
    return {k: fn(k, i) for i, k in enumerate(YAW)}

def animations():
    LOOP = lambda bones: {"loop": True, "bones": bones}
    blink, perk = pulse(30, 0, 60), pulse(19, 90, 30)
    idle = {"float": {"position": [f"{sin(110)} * 0.4", f"{sin(110, 90)} * 1.1", 0], "rotation": [f"{sin(110, 30)} * 3.0", 0, f"{sin(55)} * 4.0"]},
            "seed": {"rotation": [f"{sin(60, 40)} * 6.0", f"{sin(23, 200)} * 25.0", 0], "scale": f"1.0 + {sin(220)} * 0.04"},
            "eyes": {"scale": [1, f"1.0 - 0.9 * {blink}", 1]},
            "sprout": {"rotation": [f"{sin(150, 20)} * 8.0 - 30.0 * {perk}", 0, f"{sin(110)} * 6.0"]},
            "petals": {"rotation": [0, f"{sin(40)} * 10.0", 0]}}
    for k, i in ((k, i) for i, k in enumerate(YAW)):
        idle[f"leaf_{k}"] = {"rotation": [f"{LIFT} + {sin(110, 90 - 25 * i)} * 6.0", 0, 0]}
        idle[f"tip_{k}"] = {"rotation": [f"{TIP} + {sin(110, 40 - 25 * i)} * 8.0", 0, 0]}
    for i, (_, _, ph) in enumerate(ROOTS):                 # the roots sway, the lower half lagging the upper
        idle[f"root_{i}"] = {"rotation": [f"{sin(110, ph)} * 10.0", 0, f"{sin(80, ph + 60)} * 10.0"]}
        idle[f"root_{i}b"] = {"rotation": [f"{sin(110, ph - 60)} * 16.0", 0, f"{sin(80, ph)} * 14.0"]}

    # flying: lean into it, the roots stream back, the leaves press closer
    fly = {"float": {"rotation": [14, 0, 0]}}
    for i in range(len(ROOTS)):
        fly[f"root_{i}"] = {"rotation": [f"28.0 + {sin(400, 40 * i)} * 6.0", 0, 0]}
        fly[f"root_{i}b"] = {"rotation": [f"24.0 + {sin(400, 40 * i - 70)} * 10.0", 0, 0]}
    fly.update({f"leaf_{k}": {"rotation": [-8, 0, 0]} for k in YAW})

    look = {"seed": {"rotation": ["math.clamp(query.target_x_rotation, -30.0, 30.0)", "math.clamp(query.target_y_rotation, -60.0, 60.0)", 0]}}

    # hunting: eyes narrowed, the bud half open and trembling, the seed pulses fast, the sprout flattens
    hunt = {"eyes": {"scale": [1, 0.5, 1]}, "seed": {"scale": f"1.0 + {sin(900)} * 0.05"}, "sprout": {"rotation": [-40, 0, 0]},
            "petals": {"rotation": [0, f"{sin(160)} * 8.0", 0]}}
    hunt.update({f"leaf_{k}": {"rotation": [f"12.0 + {sin(1300, 90 * i)} * 2.0", 0, 0]} for i, k in enumerate(YAW)})

    # notice: the bud snaps open once, the seed flares, and it settles half open
    notice = {"animation_length": 0.7, "bones": {
        "seed": {"scale": keys({0: (1, 1, 1), .12: (1.3, 1.3, 1.3), .35: (.95, .95, .95), .7: (1, 1, 1)})},
        "eyes": {"scale": keys({0: (1, 1, 1), .12: (1, 1.4, 1), .4: (1, .5, 1), .7: (1, 1, 1)})},
        "float": {"position": keys({0: (0, 0, 0), .12: (0, 1.2, 0), .7: (0, 0, 0)})},
        **{f"leaf_{k}": {"rotation": keys({0: (0, 0, 0), .12: (16, 0, 0), .4: (6, 0, 0), .7: (0, 0, 0)})} for k in YAW},
        **{f"tip_{k}": {"rotation": keys({0: (0, 0, 0), .12: (30, 0, 0), .4: (8, 0, 0), .7: (0, 0, 0)})} for k in YAW}}}

    # charge and shot (the game's ranged charge): the bud blooms wide and the seed swells, trembling; on the shot it
    # is pushed back and the leaves snap half shut, then settle
    shake = f"{CH} * {CH}"
    charge = {"seed": {"scale": f"1.0 + 0.35 * {CH} - 0.25 * {TH} + {sin(2000)} * 0.05 * {shake}",
                       "rotation": [f"-10.0 * {CH} + 14.0 * {TH}", 0, f"{sin(1700)} * 4.0 * {shake}"]},
              "eyes": {"scale": [1, f"1.0 + 0.3 * {CH} - 0.6 * {TH}", 1]},
              "float": {"position": [0, f"0.8 * {CH} - 0.6 * {TH}", f"2.6 * {TH} + 1.2 * {RC}"], "rotation": [f"-6.0 * {CH} - 16.0 * {TH} + 6.0 * {RC}", 0, 0]},
              "petals": {"rotation": [0, f"{sin(600)} * 10.0 * {CH}", 0]}, "sprout": {"rotation": [f"-45.0 * {CH}", 0, 0]}}
    charge.update({f"leaf_{k}": {"rotation": [f"16.0 * {CH} - 40.0 * {TH} - 10.0 * {RC}", 0, 0]} for k in YAW})
    charge.update({f"tip_{k}": {"rotation": [f"30.0 * {CH} - 36.0 * {TH}", 0, 0]} for k in YAW})
    charge.update({f"root_{i}": {"rotation": [f"-24.0 * {CH} + 30.0 * {TH}", 0, 0]} for i in range(len(ROOTS))})

    hurt = {"seed": {"scale": 0.85, "rotation": [-14, 22, 10]}, "eyes": {"scale": [1, 0.15, 1]}, "float": {"position": [0, 0.5, 1.5]}}
    hurt.update({f"leaf_{k}": {"rotation": [-26, 0, 0]} for k in YAW})
    # death: the leaves wilt and droop, the roots go limp, the seed dims and shrinks away
    die = {"seed": {"scale": "math.max(0.001, 1.0 - math.clamp((query.death_ticks - 4.0) / 14.0, 0.0, 1.0))"}, "eyes": {"scale": [1, 0.1, 1]},
           "sprout": {"rotation": [60, 0, 0]}, "float": {"position": [0, -3, 0]}}
    die.update({f"leaf_{k}": {"rotation": [70, 0, 0]} for k in YAW}); die.update({f"tip_{k}": {"rotation": [40, 0, 0]} for k in YAW})
    die.update({f"root_{i}": {"rotation": [0, 0, 0]} for i in range(len(ROOTS))})
    # summoned: a closed bud pushes up out of the ground, unfurls, then the eyes open
    grow = f"math.clamp({T} / 0.7, 0.0, 1.0)"
    spawn = {"root": {"scale": f"math.max(0.001, {SP})", "position": [0, f"({SP} - 1.0) * 6.0", 0]},
             "eyes": {"scale": [1, f"math.clamp(({T} - 1.1) / 0.15, 0.05, 1.0)", 1]},
             "seed": {"rotation": [0, f"(1.0 - {SP}) * 180.0", 0]}}
    spawn.update({f"leaf_{k}": {"rotation": [f"-46.0 * (1.0 - math.clamp(({T} - 0.4) / 0.6, 0.0, 1.0))", 0, 0]} for k in YAW})
    spawn.update({f"tip_{k}": {"rotation": [f"-40.0 * (1.0 - math.clamp(({T} - 0.6) / 0.5, 0.0, 1.0))", 0, 0]} for k in YAW})
    names = {"idle": LOOP(idle), "fly": LOOP(fly), "look": LOOP(look), "hunt": LOOP(hunt), "notice": notice, "charge": LOOP(charge),
             "hurt": LOOP(hurt), "die": LOOP(die), "spawn": LOOP(spawn)}
    _ = grow
    return {"format_version": "1.8.0", "animations": {f"animation.mcrpg_{SID}.{k}": v for k, v in names.items()}}

C = f"controller.animation.mcrpg_{SID}."
CONTROLLER = {"format_version": "1.10.0", "animation_controllers": {
    C + "notice": {"initial_state": "calm", "states": {
        "calm": {"transitions": [{"noticing": "query.has_target"}], "blend_transition": 0.1},
        "noticing": {"animations": ["notice"], "blend_transition": 0.15,
                     "transitions": [{"hunting": "query.all_animations_finished || query.is_charged"}]},
        "hunting": {"transitions": [{"calm": "!query.has_target"}], "blend_transition": 0.3}}}}}

CLIENT = {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
    "identifier": ID, "materials": {"default": "entity_emissive_alpha"},
    "textures": {"calm": "textures/entity/mcrpg_wisp_0", "bright": "textures/entity/mcrpg_wisp_1"},
    "geometry": {"default": "geometry.mcrpg.wisp"},
    "animations": {**{n: f"animation.mcrpg_{SID}.{n}" for n in ("idle", "fly", "look", "hunt", "notice", "charge", "hurt", "die", "spawn")},
                   "notice_controller": C + "notice"},
    "scripts": {
        "initialize": [f"variable.{v} = 0.0;" for v in ("snarl", "snarl_e", "heat", "ease", "kick", "thrust", "recoil", "was_charged", "spawn")],
        "pre_animation": [
            "variable.snarl = query.has_target ? math.min(1.0, variable.snarl + query.delta_time * 3.0) : math.max(0.0, variable.snarl - query.delta_time * 1.5);",
            "variable.snarl_e = variable.snarl * variable.snarl * (3.0 - 2.0 * variable.snarl);",
            "variable.kick = (variable.was_charged > 0.5 && !query.is_charged && variable.heat > 0.5) ? 1.0 : math.max(0.0, variable.kick - query.delta_time * 1.8);",
            "variable.heat = query.is_charged ? math.min(1.0, variable.heat + query.delta_time * 2.5) : math.max(0.0, variable.heat - query.delta_time * 4.0);",
            "variable.was_charged = query.is_charged ? 1.0 : 0.0;",
            "variable.ease = variable.heat * variable.heat * (3.0 - 2.0 * variable.heat);",
            "variable.thrust = variable.kick > 0.0 ? math.sin(math.min(1.0, (1.0 - variable.kick) * 4.0) * 180.0) : 0.0;",
            "variable.recoil = variable.kick > 0.0 ? math.sin(math.sqrt(math.clamp((0.85 - variable.kick) * 1.2, 0.0, 1.0)) * 180.0) : 0.0;",
            f"variable.spawn = math.clamp({T} / 0.5, 0.0, 1.0); variable.spawn = variable.spawn * variable.spawn * (3.0 - 2.0 * variable.spawn);"],
        "animate": [{"spawn": f"{T} < 1.4"}, "idle", {"fly": "math.min(1.0, query.modified_move_speed * 1.5)"},
                    {"look": f"{T} > 1.4 ? 1.0 : 0.0"}, {"hunt": "variable.snarl_e * (1.0 - variable.ease)"}, "notice_controller", "charge",
                    {"hurt": "math.min(1.0, query.hurt_time * 0.12)"}, {"die": "query.is_alive ? 0.0 : math.min(1.0, query.death_ticks * 0.15)"}]},
    "render_controllers": [f"controller.render.mcrpg_{SID}"],
    "spawn_egg": {"base_color": "#2f6e24", "overlay_color": "#bfffe0"}}}}
RENDER = {"format_version": "1.8.0", "render_controllers": {f"controller.render.mcrpg_{SID}": {
    "arrays": {"textures": {"Array.glow": ["Texture.calm", "Texture.bright"]}},
    "geometry": "Geometry.default", "materials": [{"*": "Material.default"}],
    "textures": ["Array.glow[variable.heat > 0.5 ? 1 : 0]"]}}}
TEXTURES = {"mcrpg_wisp_0": lambda: paint(False), "mcrpg_wisp_1": lambda: paint(True)}
