"""0.68.0: the Storm Raven on the ground: stand, walk, land, take off. Safe to run again. Usage: python3 -I art_scripts/flying/raven.py <repo>
The script tells which with the property mcrpg:pose (engine/helper_fly.js): 0 in the air, 1 landing, 2 on the ground, 3 crouching to jump."""
import json, sys
RP = sys.argv[1] + "/resource_pack/"; N = "storm_raven"; A = f"animation.mcrpg.{N}."
load = lambda f: json.load(open(RP + f, encoding="utf-8"))
def save(f, j): open(RP + f, "w", encoding="utf-8").write(json.dumps(j, indent=1, ensure_ascii=False) + "\n")
LIFE = "query.life_time"
snap = lambda speed, at, sharp=8.0: f"math.clamp(math.sin({LIFE} * {speed} + {at}) * {sharp}, -1.0, 1.0)"            # a bird's head: it jumps from one way of looking to the next
def now_and_then(speed, at, over): return f"math.clamp((math.sin({LIFE} * {speed} + {at}) - {over}) * {round(2.2 / (1 - over), 1)}, 0.0, 1.0)"
def pair(b, rot=None, pos=None, scale=None):   # left as written, right mirrored
    neg = lambda v: -v if isinstance(v, (int, float)) else f"-({v})"
    out = {}
    for s in "lr":
        k = {}
        if rot: k["rotation"] = [rot[0], *(rot[1:] if s == "l" else map(neg, rot[1:]))]
        if pos: k["position"] = [pos[0] if s == "l" else neg(pos[0]), *pos[1:]]
        if scale: k["scale"] = scale
        out[f"{b}_{s}"] = k
    return out

# ---- standing: body up, feet flat, wings away. PREEN: every 14 seconds it puts its beak in its wing; SHAKE: and once in a while it shakes its feathers right
BREATH = f"math.sin({LIFE} * 120.0) * 0.9"; REST = "(1.0 - variable.pace)"
PREEN = f"({now_and_then(25.7, 60, 0.86)} * {REST})"; SHAKE = f"({now_and_then(19.0, 200, 0.96)} * {REST})"; TREMBLE = f"math.sin({LIFE} * 1500.0)"
stand = {"loop": True, "bones": {
    "root": {"position": [0, -1.02, 0]},
    "body": {"rotation": [f"-14.0 + {BREATH} - 5.0 * {PREEN}", 0, f"{TREMBLE} * 3.5 * {SHAKE}"]},
    "neck": {"rotation": [f"6.0 - {BREATH} - 6.0 * {SHAKE}", f"({snap(41.0, 0)} * 11.0 + {snap(23.0, 70, 10.0)} * 7.0) * {REST} * (1.0 - {PREEN}) + 46.0 * {PREEN}", 0]},
    "head": {"rotation": [f"7.0 + {snap(57.0, 40)} * 5.0 * {REST} + (30.0 + math.sin({LIFE} * 1100.0) * 6.0) * {PREEN}",
                          f"({snap(41.0, 0)} * 20.0 + {snap(23.0, 70, 10.0)} * 12.0) * {REST} * (1.0 - {PREEN}) + 72.0 * {PREEN}", f"{snap(31.0, 120, 9.0)} * 13.0 * {REST}"]},
    "jaw": {"rotation": [f"(5.0 + math.sin({LIFE} * 1100.0) * 5.0) * {PREEN}", 0, 0]},
    "crest": {"rotation": [f"-4.0 + 22.0 * {SHAKE} + {snap(57.0, 40)} * 3.0", 0, 0]},
    "ruff": {"scale": f"1.0 + {BREATH} * 0.015 + 0.14 * {SHAKE}"},
    "tail": {"rotation": [f"10.0 + 13.0 * math.pow(math.max(0.0, math.sin({LIFE} * 63.0 + 10.0)), 60.0)", f"{TREMBLE} * -6.0 * {SHAKE}", 0]},
    **pair("fork", [0, -9, 0]),
    **pair("leg", [f"-8.0 - {BREATH} + 5.0 * {PREEN}", 0, 0]), **pair("foot", [-38, 0, 0])}}
# feathers close: apart from the rest, because they open before it jumps and close after it has landed
fold = {"loop": True, "bones": {
    **pair("wing", [-80, -84, f"-10.0 + {TREMBLE} * 4.0 * {SHAKE} - 5.0 * {PREEN}"], [f"0.6 + 0.7 * {SHAKE}", 1.2, -1], [0.85, 1, 0.5]),
    **pair("wing2", [0, 14, -5], [0, 0.3, 0], [0.65, 1, 0.7]), **pair("wing3", [0, 22, -5], [0, 0.3, 0], [0.55, 1, 0.45])}}   # flat and apart: closer than 0.1 the layers flicker in the game
# ---- walking: added to standing. STEP goes by the distance, so the feet don't slide; the head stays behind and comes after, as with every walking bird
STEP = "variable.step"
def leg(s, at):
    up = f"math.max(0.0, -math.cos({STEP} + {at}))"   # while it goes forward
    return {f"leg_{s}": {"rotation": [f"math.sin({STEP} + {at}) * 38.0", 0, 0], "position": [0, f"{up} * 1.5", 0]}, f"foot_{s}": {"rotation": [f"math.sin({STEP} + {at}) * -38.0 + {up} * 14.0", 0, 0]}}
walk = {"loop": True, "bones": {
    "root": {"position": [0, f"math.abs(math.sin({STEP})) * -0.35", 0]},
    "body": {"rotation": [f"4.0 + math.sin({STEP} * 2.0 + 40.0) * 2.0", f"math.sin({STEP}) * 5.0", f"math.cos({STEP}) * 6.0"]},
    "neck": {"rotation": [f"math.sin({STEP} * 2.0) * 9.0", 0, 0], "position": [0, 0, f"math.sin({STEP} * 2.0) * 0.5"]},
    "head": {"rotation": [f"-4.0 - math.sin({STEP} * 2.0) * 9.0 - math.sin({STEP} * 2.0 + 40.0) * 2.0", f"math.sin({STEP}) * -5.0", f"math.cos({STEP}) * -6.0"]},
    "tail": {"rotation": [f"math.sin({STEP} * 2.0 - 40.0) * 4.0", f"math.sin({STEP} - 50.0) * 7.0", 0]}, **leg("l", 0.0), **leg("r", 180.0)}}

# ---- landing: added to flying. It sits up in the air, wings forward against the wind, tail open, feet first
flare = {"loop": True, "bones": {
    "body": {"rotation": [-24, 0, 0]}, "neck": {"rotation": [10, 0, 0]}, "head": {"rotation": [14, 0, 0]},
    **pair("wing", [-14, 16, -10]), **pair("wing2", [0, 8, -6]), "tail": {"rotation": [30, 0, 0]}, **pair("fork", [0, 16, 0]),
    **pair("leg", [-58, 0, 0]), **pair("foot", [-34, 0, 0])}}
# ---- take off, 0.75 s: down with the wings up (0.25 s, FLY.leap), then one big beat
def keys(*k): return {f"{t:.2f}": {"post": v, "lerp_mode": "catmullrom"} for t, v in k}
def both(b, *k): return {f"{b}_{s}": {"rotation": keys(*((t, v if s == "l" else [v[0], -v[1], -v[2]]) for t, v in k))} for s in "lr"}
Z = [0, 0, 0]
leap = {"animation_length": 0.75, "bones": {
    "root": {"position": keys((0, Z), (0.16, [0, -0.45, 0]), (0.25, [0, -0.4, 0]), (0.4, Z), (0.75, Z))},
    "body": {"rotation": keys((0, Z), (0.16, [12, 0, 0]), (0.26, [6, 0, 0]), (0.4, [-20, 0, 0]), (0.58, [-8, 0, 0]), (0.75, Z))},
    "head": {"rotation": keys((0, Z), (0.16, [-14, 0, 0]), (0.26, [-8, 0, 0]), (0.4, [14, 0, 0]), (0.58, [5, 0, 0]), (0.75, Z))},
    "tail": {"rotation": keys((0, Z), (0.18, [-12, 0, 0]), (0.38, [22, 0, 0]), (0.55, [8, 0, 0]), (0.75, Z))},
    **both("leg", (0, Z), (0.16, [18, 0, 0]), (0.25, [14, 0, 0]), (0.38, [-6, 0, 0]), (0.55, [4, 0, 0]), (0.75, Z)),
    **both("foot", (0, Z), (0.16, [-30, 0, 0]), (0.25, [-20, 0, 0]), (0.38, [26, 0, 0]), (0.55, [8, 0, 0]), (0.75, Z)),
    **both("wing", (0, Z), (0.18, [0, 0, -46]), (0.25, [4, 6, -50]), (0.4, [-6, -10, 44]), (0.55, [0, 0, 6]), (0.75, Z)),
    **both("wing2", (0, Z), (0.18, [0, 0, 16]), (0.27, [0, 0, -20]), (0.42, [0, 0, 20]), (0.58, [0, 0, 4]), (0.75, Z)),
    **both("wing3", (0, Z), (0.18, [0, 0, 20]), (0.29, [0, 0, -34]), (0.44, [0, 0, 24]), (0.6, [0, 0, 5]), (0.75, Z))}}

f = f"animations/{N}.animation.json"; j = load(f); clips = {"stand": stand, "fold": fold, "walk": walk, "flare": flare, "leap": leap}
for k, v in clips.items(): j["animations"][A + k] = v
fly = j["animations"][A + "fly"]["bones"]; w = {b: fly.pop(b) for b in list(fly) if b.startswith("wing")}   # the wings beat on for a moment after it touched the ground, the body doesn't
if w: j["animations"][A + "wings"] = {"loop": True, "bones": w}
save(f, j)
f = f"animation_controllers/{N}.animation_controllers.json"; j = load(f)
j["animation_controllers"][f"controller.animation.mcrpg.{N}.leap"] = {"initial_state": "no", "states": {
    "no": {"transitions": [{"up": "query.property('mcrpg:pose') == 3"}]},
    "up": {"animations": ["leap"], "transitions": [{"no": "query.all_animations_finished && query.property('mcrpg:pose') != 3"}], "blend_transition": 0.1}}}
save(f, j)

f = f"entity/{N}.entity.json"; j = load(f); d = j["minecraft:client_entity"]["description"]; s = d["scripts"]; pre = s["pre_animation"]
for k in [*clips, "wings"]: d["animations"][k] = A + k
d["animations"]["leap_controller"] = f"controller.animation.mcrpg.{N}.leap"
P = "query.property('mcrpg:pose')"; ease = lambda v: f"variable.{v}_e = variable.{v} * variable.{v} * (3.0 - 2.0 * variable.{v});"
ramp = lambda v, on, up, down: f"variable.{v} = math.clamp(variable.{v} + (({on}) ? {up} : -{down}) * query.delta_time, 0.0, 1.0);"
new = [ramp("ground", f"{P} >= 2 && query.is_alive", 7.0, 6.0), ease("ground"), ramp("shut", f"{P} == 2 && query.is_alive", 2.4, 5.0), ease("shut"), ramp("flare", f"{P} == 1 && query.is_alive", 3.5, 5.0), ease("flare"),
       "variable.pace = variable.ground_e * math.clamp(query.modified_move_speed * 6.0 - 0.2, 0.0, 1.0);", "variable.step = math.mod(query.modified_distance_moved * 260.0, 360.0);",
       "variable.bank = math.lerp(variable.bank, math.clamp(math.min_angle(query.body_y_rotation - variable.yaw) / math.max(query.delta_time, 0.001) * -0.22, -34.0, 34.0), math.min(1.0, query.delta_time * 5.0));",   # the crow's lean, which John saw and approved
       "variable.yaw = query.body_y_rotation;"]
mine = [x.split(" = ")[0] for x in new]
s["initialize"] = [x for x in s["initialize"] if x.split(" = ")[0] not in mine] + [f"{x} = {'query.body_y_rotation' if x == 'variable.yaw' else 0.0};" for x in mine]
pre = [x for x in pre if x.split(" = ")[0] not in mine]
def put(var, what, add):   # one more factor at the end of a line, once
    i = next(i for i, x in enumerate(pre) if x.startswith(f"variable.{var} = "))
    if add not in pre[i]: pre[i] = pre[i][:-1] + add + ";"
put("beat", "", " * (1.0 + 0.25 * variable.flare_e) * (1.0 - 0.75 * variable.ground_e)")
s["pre_animation"] = new + pre
s["animate"] = [{"fly": "1.0 - variable.ground_e"}, {"wings": "1.0 - variable.shut_e"}, {"stand": "variable.ground_e"}, {"fold": "variable.shut_e"}, {"walk": "variable.pace"}, {"flare": "variable.flare_e * (1.0 - variable.ground_e)"}, "leap_controller",
                *[x for x in s["animate"] if not (x in ("fly", "leap_controller") or isinstance(x, dict) and set(x) & {"fly", "wings", *clips})]]
save(f, j); print("raven: ok")
