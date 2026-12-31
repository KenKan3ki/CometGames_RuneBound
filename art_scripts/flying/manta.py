"""0.70.0: the Sky Manta rests low over the ground, comes down and takes off. It has no legs. Safe to run again. Usage: python3 art_scripts/flying/manta.py <repo>"""
from kit import *
N = "sky_manta"; A = f"animation.mcrpg.{N}."
def wave(n, x, much, late): return {n: {"rotation": [f"{x} + math.sin({LIFE} * 40.0 - {late}) * 1.5", f"math.sin({LIFE} * 26.0 - {late}) * {much}", 0]}}
LOOK = f"math.clamp(math.sin({LIFE} * 21.0) * 2.5, -1.0, 1.0)"
rest = {"loop": True, "bones": {   # added to flying: the wings hang to the floor, and small waves run out to their tips
    **pair("wing", [0, 0, "7.0"]), **pair("wing2", [0, 0, f"5.0 + math.sin({LIFE} * 75.0 - 40.0) * 3.0"]), **pair("wing3", [0, 0, f"4.0 + math.sin({LIFE} * 75.0 - 100.0) * 5.0"]), **pair("tip", [0, 0, f"4.0 + math.sin({LIFE} * 75.0 - 160.0) * 8.0"]),
    "front": {"rotation": [f"math.sin({LIFE} * 40.0) * 1.5", f"{LOOK} * 6.0", f"{LOOK} * 2.0"]},
    **wave("tail", 3, 4, 0), **wave("tail2", 3, 6, 50), **wave("tail3", 0, 8, 100), **wave("tail4", 0, 10, 150)}}
flare = {"loop": True, "bones": {   # added to flying: it tips back and cups its wings against the wind
    "body": {"rotation": [-20, 0, 0]}, "front": {"rotation": [8, 0, 0]}, **pair("wing", [0, 0, -10]), **pair("wing2", [0, 0, 4]), **pair("wing3", [0, 0, 10]), **pair("tip", [0, 0, 14]),
    "tail": {"rotation": [8, 0, 0]}, "tail2": {"rotation": [6, 0, 0]}}}
E = 1.1   # take off: the wings go up, tips last (0.35 s, `leap` in KINDS), then one great beat pushes it off
def beat(b, up, down, late): return both(b, (0, Z), (0.28 + late, [0, 0, -up]), (0.6 + late, [0, 0, down]), (0.8 + late, [0, 0, down * 0.2]), (E, Z))
leap = {"animation_length": E, "bones": {
    "body": {"rotation": keys((0, Z), (0.3, [5, 0, 0]), (0.55, [-16, 0, 0]), (0.85, [-5, 0, 0]), (E, Z))}, "root": {"position": keys((0, Z), (0.3, [0, -0.8, 0]), (0.55, [0, 2.5, 0]), (0.85, [0, 0.4, 0]), (E, Z))},
    "tail": {"rotation": keys((0, Z), (0.3, [-4, 0, 0]), (0.6, [12, 0, 0]), (E, Z))}, "tail3": {"rotation": keys((0, Z), (0.4, [-6, 0, 0]), (0.75, [14, 0, 0]), (E, Z))},
    **beat("wing", 30, 9, 0), **beat("wing2", 16, 9, 0.05), **beat("wing3", 14, 12, 0.1), **beat("tip", 16, 16, 0.15)}}

f = f"animations/{N}.animation.json"; j = load(f)
for k, v in {"rest": rest, "flare": flare, "leap": leap}.items(): j["animations"][A + k] = v
save(f, j)
f = f"animation_controllers/{N}.animation_controllers.json"; j = load(f); j["animation_controllers"][f"controller.animation.mcrpg.{N}.leap"] = leap_controller; save(f, j)
f = f"entity/{N}.entity.json"; j = load(f); d = j["minecraft:client_entity"]["description"]; s = d["scripts"]
for k in ("rest", "flare", "leap"): d["animations"][k] = A + k
d["animations"]["leap_controller"] = f"controller.animation.mcrpg.{N}.leap"
new = [ramp("ground", f"{P} == 2 && query.is_alive", 1.6, 4.0), ease("ground"), ramp("flare", f"{P} == 1 && query.is_alive", 2.5, 2.5), ease("flare"), *lean(26.0, 3.0)]
mine = [x.split(" = ")[0] for x in new]; pre = [x for x in s["pre_animation"] if x.split(" = ")[0] not in mine]
s["initialize"] = [x for x in s["initialize"] if x.split(" = ")[0] not in mine] + [f"{x} = {'query.body_y_rotation' if x == 'variable.yaw' else 0.0};" for x in mine]
for v, add in (("amp", " * (1.0 - 0.7 * variable.ground_e)"),):
    i = next(i for i, x in enumerate(pre) if x.startswith(f"variable.{v} = "))
    if add not in pre[i]: pre[i] = pre[i][:-1] + add + ";"
s["pre_animation"] = new + pre
s["animate"] = [x for x in s["animate"] if not (x == "leap_controller" or isinstance(x, dict) and set(x) & {"rest", "flare"})] + [{"rest": "variable.ground_e * (1.0 - variable.ride_e)"}, {"flare": "variable.flare_e * (1.0 - variable.ride_e)"}, "leap_controller"]
save(f, j); print(N, "ok")
