"""0.71.0: the Wisp comes to rest just above the floor. Safe to run again. Usage: python3 art_scripts/flying/wisp.py <repo>"""
from kit import *
N = "wisp"; A = f"animation.mcrpg.{N}."
DOWN, FLOOR = -2.4, -7.0   # pixels: the body, and the stones on top of that
DOZE = now_and_then(20.0, 250, 0.7)   # every 18 seconds its eyes nearly close
# added to what it does in the air, which goes on at half its size: the four stones lie down round it, its fire burns low
def stone(n, x, y, z, lean, turn): return {f"shard_{n}": {"position": [x, y, z], "rotation": [lean, turn, 0]}}
rest = {"loop": True, "bones": {
    "body": {"position": [0, DOWN, 0]},
    "hood": {"rotation": [f"4.0 + math.sin({LIFE} * 60.0) * 1.5 + 5.0 * {DOZE}", 0, 0], "position": [0, -0.5, 0]},
    "eyes": {"scale": [1.0, f"0.72 - 0.5 * {DOZE}", 1.0]},
    "crown": {"scale": [0.92, f"0.74 + math.sin({LIFE} * 60.0) * 0.05", 1.0]},
    "tail_1": {"rotation": [-34, 0, 0], "scale": [1.08, 0.8, 1.08]}, "tail_2": {"rotation": [-42, 0, 0]}, "tail_3": {"rotation": [-46, 0, 0]},
    **stone(0, -1.4, FLOOR, -1.6, -72, 10), **stone(1, 1.2, FLOOR, -1.2, 70, -14), **stone(2, -1.0, FLOOR, 1.6, 74, 20), **stone(3, 1.6, FLOOR, 1.0, -70, -8)}}
flare = {"loop": True, "bones": {   # coming down: the wind pulls its fire up and its tail forward
    "body": {"rotation": [-12, 0, 0]}, "crown": {"scale": [0.95, 1.3, 1.0]}, "tail_1": {"rotation": [-20, 0, 0]}, "tail_2": {"rotation": [-14, 0, 0]}, "sprout": {"rotation": [16, 0, 0]}}}
E = 0.9   # up again: it ducks (0.3 s, `leap` in KINDS), shoots up like a spark, and the stones fly after it one by one
def pop(n, late): return {f"shard_{n}": {"position": keys((0, Z), (0.2 + late, [0, -0.3, 0]), (0.42 + late, [0, 4.5, 0]), (0.62 + late, [0, -0.8, 0]), (E, Z))}}
leap = {"animation_length": E, "bones": {
    "body": {"position": keys((0, Z), (0.24, [0, -0.7, 0]), (0.45, [0, 3.2, 0]), (0.68, [0, -0.5, 0]), (E, Z)), "rotation": keys((0, Z), (0.24, [8, 0, 0]), (0.46, [-12, 0, 0]), (0.7, [3, 0, 0]), (E, Z))},
    "hood": {"position": keys((0, Z), (0.24, [0, -0.6, 0]), (0.45, [0, 1.0, 0]), (0.65, [0, -0.2, 0]), (E, Z))},
    "tail_1": {"rotation": keys((0, Z), (0.45, [26, 0, 0]), (0.7, [6, 0, 0]), (E, Z))}, "tail_2": {"rotation": keys((0, Z), (0.5, [24, 0, 0]), (0.75, [6, 0, 0]), (E, Z))},
    "ring": {"rotation": keys((0, Z), (0.3, Z), (E, [0, 360, 0]))}, **pop(0, 0), **pop(1, 0.05), **pop(2, 0.1), **pop(3, 0.15)}}

f = f"animations/{N}.animation.json"; j = load(f)
for k, v in {"rest": rest, "flare": flare, "leap": leap}.items(): j["animations"][A + k] = v
save(f, j)
f = f"animation_controllers/{N}.animation_controllers.json"; j = load(f); j["animation_controllers"][f"controller.animation.mcrpg.{N}.leap"] = leap_controller; save(f, j)
f = f"entity/{N}.entity.json"; j = load(f); d = j["minecraft:client_entity"]["description"]; s = d["scripts"]
for k in ("rest", "flare", "leap"): d["animations"][k] = A + k
d["animations"]["leap_controller"] = f"controller.animation.mcrpg.{N}.leap"
new = [ramp("ground", f"{P} == 2 && query.is_alive", 1.5, 4.5), ease("ground"), ramp("flare", f"{P} == 1 && query.is_alive", 2.5, 2.5), ease("flare")]
mine = [x.split(" = ")[0] for x in new]; pre = [x for x in s["pre_animation"] if x.split(" = ")[0] not in mine]
s["initialize"] = [x for x in s["initialize"] if x.split(" = ")[0] not in mine] + [f"{x} = 0.0;" for x in mine]
s["pre_animation"] = new + [x.replace("48.0 * query.delta_time)", "48.0 * query.delta_time * (1.0 - variable.ground_e))") for x in pre]   # its stones stop circling
own = {"idle", "rest", "flare"}
s["animate"] = [{"idle": "1.0 - 0.6 * variable.ground_e"}, {"rest": "variable.ground_e"}, {"flare": "variable.flare_e"}, *[x for x in s["animate"] if not (x in ("idle", "leap_controller") or isinstance(x, dict) and set(x) & own)], "leap_controller"]
save(f, j); print(N, "ok")
