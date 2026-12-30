"""0.70.0: the hawk walks, lands and takes off. Its sitting and standing were there already (clips perch and sit); here the wings of perch become a clip of
their own, so that they shut after it has landed and open before it jumps. A wild hawk still goes by the game (query.is_on_ground).
Safe to run again. Usage: python3 art_scripts/flying/hawk.py <repo>"""
from kit import *
N = "hawk"; A = f"animation.mcrpg.{N}."; S = "variable.step"
# ---- walking, added to standing: a hawk is made for the air, so it waddles
def leg(s, at):
    a = f"({S} + {at})"; up = f"math.max(0.0, -math.cos{a})"; lift = f"({up} * 1.3 - (C0 + C1 * math.sin{a} + C2 * math.pow(math.sin{a}, 2.0)))"
    for k, v in zip(("C0", "C1", "C2"), PLANT): lift = lift.replace(k, str(v))
    return {f"leg_{s}": {"rotation": [f"math.sin{a} * 32.0", 0, 0], "position": [0, f"{lift} * 0.588", f"{lift} * TILT"]}, f"foot_{s}": {"rotation": [f"math.sin{a} * -32.0 + {up} * 16.0", 0, 0]}}
PLANT = (-0.23, 0.01, 0.45)   # measured: how high a planted foot would be, by the sine of its step
walk = {"loop": True, "bones": {
    "root": {"position": [f"math.cos({S}) * 0.35", f"math.abs(math.sin({S})) * -0.3", 0], "rotation": [0, f"math.sin({S}) * 5.0", f"math.cos({S}) * 4.0"]},
    "head": {"position": [0, 0, f"math.sin({S} * 2.0) * 0.4"], "rotation": [f"math.sin({S} * 2.0) * 3.0", 0, f"math.sin({S}) * 4.0"]},
    "tail": {"rotation": [f"math.sin({S} * 2.0 - 50.0) * 4.0", 0, f"math.sin({S} - 40.0) * 6.0"]}, **leg("l", 0), **leg("r", 180)}}
walk = json.loads(json.dumps(walk).replace("TILT", "-0.809"))
flare = {"loop": True, "bones": {
    "body": {"rotation": [-34, 0, 0]}, "head": {"rotation": [30, 0, 0]}, "tail": {"rotation": [26, 0, 0]}, "tail_l": {"rotation": [0, 14, 0]}, "tail_r": {"rotation": [0, -14, 0]},
    **pair("wing", [-12, 14, -10]), **pair("wing_mid", [0, 8, -6]), **pair("leg", [-60, 0, 0]), **pair("foot", [-16, 0, 0])}}
leap = {"animation_length": 0.75, "bones": {
    "root": {"position": keys((0, Z), (0.16, [0, -0.7, 0]), (0.25, [0, -0.6, 0]), (0.38, Z), (0.75, Z))},
    "body": {"rotation": keys((0, Z), (0.16, [16, 0, 0]), (0.26, [12, 0, 0]), (0.4, [-14, 0, 0]), (0.58, [-5, 0, 0]), (0.75, Z))},
    "head": {"rotation": keys((0, Z), (0.16, [-14, 0, 0]), (0.26, [-12, 0, 0]), (0.4, [12, 0, 0]), (0.58, [4, 0, 0]), (0.75, Z))},
    "tail": {"rotation": keys((0, Z), (0.18, [-8, 0, 0]), (0.38, [20, 0, 0]), (0.55, [8, 0, 0]), (0.75, Z))},
    **both("leg", (0, Z), (0.16, [2, 0, 0]), (0.25, [2, 0, 0]), (0.38, [-8, 0, 0]), (0.55, [4, 0, 0]), (0.75, Z)),
    **both("foot", (0, Z), (0.16, [-18, 0, 0]), (0.25, [-14, 0, 0]), (0.38, [26, 0, 0]), (0.55, [8, 0, 0]), (0.75, Z)),
    **both("wing", (0, Z), (0.18, [0, 0, -44]), (0.25, [4, 6, -48]), (0.4, [-6, -10, 42]), (0.55, [0, 0, 6]), (0.75, Z)),
    **both("wing_mid", (0, Z), (0.18, [0, 0, 14]), (0.27, [0, 0, -18]), (0.42, [0, 0, 18]), (0.58, [0, 0, 4]), (0.75, Z)),
    **both("wing_tip", (0, Z), (0.18, [0, 0, 18]), (0.29, [0, 0, -30]), (0.44, [0, 0, 22]), (0.6, [0, 0, 5]), (0.75, Z))}}

f = f"animations/{N}.animation.json"; j = load(f); a = j["animations"]
for k, v in {"walk": walk, "flare": flare, "leap": leap}.items(): a[A + k] = v
for clip, into in (("fly", "wings"), ("perch", "fold")):
    b = a[A + clip]["bones"]; w = {x: b.pop(x) for x in list(b) if x.startswith("wing")}
    if w: a[A + into] = {"loop": True, "bones": w}
save(f, j)
f = f"animation_controllers/{N}.animation_controllers.json"; j = load(f); j["animation_controllers"][f"controller.animation.mcrpg.{N}.leap"] = leap_controller; save(f, j)
f = f"entity/{N}.entity.json"; j = load(f); d = j["minecraft:client_entity"]["description"]; s = d["scripts"]
for k in ("walk", "flare", "leap", "wings", "fold"): d["animations"][k] = A + k
d["animations"]["leap_controller"] = f"controller.animation.mcrpg.{N}.leap"
down = f"(query.is_tamed && !query.is_sitting && !query.is_riding ? {P} >= 2 : (query.is_on_ground || query.is_sitting || query.is_riding))"   # tame: the script says it
new = [ramp("fold", f"{down} && query.is_alive", 6.0, 6.0), ease("fold"), ramp("shut", f"{down} && {P} != 3 && query.is_alive", 2.4, 5.0), ease("shut"), ramp("flare", f"{P} == 1 && query.is_alive", 3.5, 5.0), ease("flare"),
       "variable.pace = (query.is_tamed ? 1.0 : 0.0) * variable.fold_e * (1.0 - variable.sit_e) * math.clamp(query.modified_move_speed * 6.0 - 0.2, 0.0, 1.0);", f"{S} = math.mod(query.modified_distance_moved * 164.0, 360.0);", *lean(34.0, 5.0)]
mine = [x.split(" = ")[0] for x in new] + ["variable.gait_hop"]
s["initialize"] = [x for x in s["initialize"] if x.split(" = ")[0] not in mine] + [f"{x} = {'query.body_y_rotation' if x == 'variable.yaw' else 0.0};" for x in mine]
hop = "variable.gait_hop = math.abs(math.sin(query.modified_distance_moved * 40.0)) * math.min(1.0, query.modified_move_speed * 1.5) * (query.is_tamed ? 0.0 : 1.0);"   # a wild one on the ground still hops
s["pre_animation"] = new + [x for x in s["pre_animation"] if x.split(" = ")[0] not in mine] + [hop]
s["animate"] = [{"fly": "1.0 - variable.fold_e"}, {"wings": "1.0 - variable.shut_e"}, {"perch": "variable.fold_e * (1.0 - variable.sit_e)"}, {"fold": "variable.shut_e * (1.0 - variable.sit_e)"}, {"walk": "variable.pace"},
                {"flare": "variable.flare_e * (1.0 - variable.fold_e)"}, "leap_controller", *[x for x in s["animate"] if not (x == "leap_controller" or isinstance(x, dict) and set(x) & {"fly", "wings", "perch", "fold", "walk", "flare"})]]
save(f, j); print(N, "ok")
