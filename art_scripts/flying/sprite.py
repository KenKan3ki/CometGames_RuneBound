"""0.71.0: the Frost Sprite lands like a butterfly. Safe to run again. Usage: python3 art_scripts/flying/sprite.py <repo>
The script holds it 1.6 pixels above the floor (hover() in helper_fly.js), so its feet stand that much lower than its own zero."""
from kit import *
N = "frost_sprite"; A = f"animation.mcrpg.{N}."
B, DROP = 70, -7.9   # how far it tips forward, and how far down its feet reach the floor
FAN = f"math.clamp(math.sin({LIFE} * 44.0) * 1.5, -1.0, 1.0)"      # its wings open, wait, shut, wait: 8 seconds
SHIVER = f"({now_and_then(24.0, 130, 0.93)} * math.sin({LIFE} * 1700.0))"   # every 15 seconds it shakes the frost off
BREATH = f"math.sin({LIFE} * 85.0)"
def wings(turn): return {**pair("fore", [0, f"{turn} + 3.0 * {SHIVER}", 6]), **pair("hind", [0, f"{turn} + 7.0 + 3.0 * {SHIVER}", 2])}   # -24 is flat, -90 is shut over its back
rest = {"loop": True, "bones": {
    "body": {"rotation": [f"{B} + {BREATH} * 1.2", 0, f"{SHIVER} * 1.5"], "position": [0, DROP, 1.5]},
    "head": {"rotation": [f"-57.0 - {BREATH} * 1.2 + math.sin({LIFE} * 53.0) * 3.0", f"math.clamp(math.sin({LIFE} * 31.0) * 5.0, -1.0, 1.0) * 16.0", f"math.clamp(math.sin({LIFE} * 23.0 + 90.0) * 6.0, -1.0, 1.0) * 9.0"]},
    "eyes": {"scale": [1.0, f"1.0 - 0.95 * math.pow(math.max(0.0, math.sin({LIFE} * 85.0)), 300.0)", 1.0]},
    "antenna_l": {"rotation": [f"-8.0 + math.sin({LIFE} * 67.0) * 7.0", 0, f"math.sin({LIFE} * 49.0) * 5.0"]}, "antenna_r": {"rotation": [f"-8.0 + math.sin({LIFE} * 67.0 - 50.0) * 7.0", 0, f"math.sin({LIFE} * 49.0 + 60.0) * 5.0"]},
    "abdomen": {"rotation": [f"4.0 + {BREATH} * 2.5", 0, 0]}, "abdomen2": {"rotation": [f"-6.0 + math.sin({LIFE} * 85.0 - 50.0) * 3.0", 0, 0]}, "icicle": {"rotation": [f"-8.0 + math.sin({LIFE} * 85.0 - 100.0) * 3.0", 0, 0]},
    **pair("legs", [f"{28 - B} - {BREATH} * 1.2", 0, 0]), **wings(f"-55.0 - {FAN} * 31.0")}}
flare = {"loop": True, "bones": {   # added to flying: it leans back on its wings, legs out
    "body": {"rotation": [-16, 0, 0]}, "abdomen": {"rotation": [-14, 0, 0]}, "abdomen2": {"rotation": [-10, 0, 0]}, **pair("legs", [-34, 0, 0]), **pair("fore", [0, 12, 8]), **pair("hind", [0, 6, 0])}}
skim = {"loop": True, "bones": {"body": {"position": [0, 3, 0]}}}   # fluttering this low, its tail would touch the floor
E = 0.8   # up again: it ducks and claps its wings together over its back (0.25 s, `leap` in KINDS), then beats them down
def clap(b): return both(b, (0, Z), (0.2, [0, -30, 0]), (0.26, [0, -32, 0]), (0.42, [0, 26, 6]), (0.58, [0, -10, 0]), (E, Z))
leap = {"animation_length": E, "bones": {
    "body": {"position": keys((0, Z), (0.2, [0, -0.35, 0]), (0.27, [0, -0.2, 0]), (0.42, [0, 2.6, 0]), (0.62, [0, 0.3, 0]), (E, Z)), "rotation": keys((0, Z), (0.2, [4, 0, 0]), (0.42, [-22, 0, 0]), (0.6, [-6, 0, 0]), (E, Z))},
    "abdomen": {"rotation": keys((0, Z), (0.42, [20, 0, 0]), (0.62, [6, 0, 0]), (E, Z))}, **both("legs", (0, Z), (0.2, [-4, 0, 0]), (0.42, [30, 0, 0]), (0.62, [8, 0, 0]), (E, Z)), **clap("fore"), **clap("hind")}}

f = f"animations/{N}.animation.json"; j = load(f)
for k, v in {"rest": rest, "flare": flare, "skim": skim, "leap": leap}.items(): j["animations"][A + k] = v
save(f, j)
f = f"animation_controllers/{N}.animation_controllers.json"; j = load(f); j["animation_controllers"][f"controller.animation.mcrpg.{N}.leap"] = leap_controller; save(f, j)
f = f"entity/{N}.entity.json"; j = load(f); d = j["minecraft:client_entity"]["description"]; s = d["scripts"]
for k in ("rest", "flare", "skim", "leap"): d["animations"][k] = A + k
d["animations"]["leap_controller"] = f"controller.animation.mcrpg.{N}.leap"
# sits: 1 while it stands on its legs; a few steps after you it flutters, just as low
new = [ramp("sits", f"{P} >= 2 && query.is_alive && query.modified_move_speed < 0.12", 2.6, 6.0), ease("sits"), ramp("flare", f"{P} == 1 && query.is_alive", 3.0, 3.5), ease("flare"), ramp("low", f"{P} >= 1 && query.is_alive", 3.0, 2.0)]
mine = [x.split(" = ")[0] for x in new]
s["initialize"] = [x for x in s["initialize"] if x.split(" = ")[0] not in mine] + [f"{x} = 0.0;" for x in mine]
s["pre_animation"] = new + [x for x in s["pre_animation"] if x.split(" = ")[0] not in mine]
off = " * (1.0 - variable.sits_e)"
def less(x):   # what it does in the air stops while it sits
    if isinstance(x, dict) and set(x) & {"idle", "fly"}: k, v = next(iter(x.items())); return {k: v if off in v else f"({v}){off}"}
    return x
s["animate"] = [less(x) for x in s["animate"] if not (x == "leap_controller" or isinstance(x, dict) and set(x) & {"rest", "flare", "skim"})] + [{"rest": "variable.sits_e"}, {"flare": "variable.flare_e"}, {"skim": "variable.low * (1.0 - variable.sits_e)"}, "leap_controller"]
save(f, j); print(N, "ok")
