"""0.68.0: the Spirit Dragon on the ground: stand, walk, land, take off. Safe to run again. Usage: python3 art_scripts/flying/dragon.py <repo>
The angles of the legs and the shut wings were solved: feet flat on the floor, elbows up, tips beside the tail."""
from kit import *
slow = lambda speed, at, sharp=2.5: f"math.clamp(math.sin({LIFE} * {speed} + {at}) * {sharp}, -1.0, 1.0)"   # big and calm: it looks somewhere, stays, and looks away
BREATH = f"math.sin({LIFE} * 70.0)"; REST = "(1.0 - variable.pace)"
YAWN = f"({now_and_then(17.0, 100, 0.9)} * {REST})"      # every 20 seconds it stretches its neck and opens its mouth
RUSTLE = f"({now_and_then(23.0, 220, 0.94)} * {REST})"   # and now and then it puts its wings right
def neck(n, x, sway, late): return {n: {"rotation": [f"{x} + {BREATH} * 1.3 - 5.0 * {YAWN}", f"{slow(19.0, late)} * {sway} * {REST}", 0]}}
def tail(n, x, big, late): return {n: {"rotation": [f"{x} + math.sin({LIFE} * 48.0 - {late}) * {round(big * 0.25, 2)}", f"math.sin({LIFE} * 37.0 - {late}) * {big} * (1.0 - 0.5 * variable.pace)", 0]}}
stand = {"loop": True, "bones": {
    "root": {"position": [0, -2.7, 0]}, "body": {"rotation": [-3, 0, 0]},
    "ribs": {"scale": f"1.0 + {BREATH} * 0.012"}, "skin_chest": {"scale": f"1.0 + {BREATH} * 0.012"},
    **neck("neck", -18, 5, 0), **neck("neck2", -6, 8, 25), **neck("neck3", 16, 10, 50),
    "head": {"rotation": [f"10.0 - {BREATH} * 3.0 + {slow(29.0, 60)} * 4.0 * {REST} + 3.0 * {YAWN}", f"{slow(19.0, 75)} * 12.0 * {REST}", f"{slow(29.0, 150)} * 5.0 * {REST}"]},
    "jaw": {"rotation": [f"-10.0 + {BREATH} * 1.5 + 30.0 * {YAWN}", 0, 0]},
    **tail("tail", -6, 4, 0), **tail("tail2", 4, 7, 45), **tail("tail3", 6, 10, 90), **tail("tail4", 4, 13, 135),
    **pair("arm", [-41.5, 0, 0]), **pair("hand", [62.5, 0, 0]), **pair("leg", [-50, 0, 0]), **pair("shin", [6.5, 0, 0]), **pair("foot", [-16.5, 0, 0])}}
fold = {"loop": True, "bones": {
    **pair("wing", [f"-23.0 + {BREATH} * 0.8", "-58.0", f"-52.0 + {BREATH} * 1.2 - 9.0 * {RUSTLE}"], None, [0.85, 1, 1]),
    **pair("wing2", [-9, f"-48.0 + 10.0 * {RUSTLE}", -10], None, [0.85, 1, 1]), **pair("wing3", [-3, 26, f"-16.0 + math.sin({LIFE} * 900.0) * 3.0 * {RUSTLE}"], None, [0.7, 1, 1]),
    **pair("skin_wing", None, None, [1, 1, 0.5]), **pair("skin_wing2", None, None, [1, 1, 0.5]), **pair("skin_wing3", None, None, [1, 1, 0.5])}}
# ---- walking, added to standing: one foot after the other (back left, front left, back right, front right), and a wave from the hips to the tip of the tail
S = "variable.step"
PLANT = {"leg": (-0.16, 1.86, 0.99), "arm": (-0.10, -1.12, 1.41)}   # measured: how high the foot of a leg that swings is, by the sine of its step; taken off, so that it stays on the floor
def limb(s, upper, lower, last, at, swing):
    a = f"({S} + {at})"; up = f"math.max(0.0, -math.cos{a})"
    out = {f"{upper}_{s}": {"rotation": [f"math.sin{a} * {swing}", 0, 0], "position": [0, f"{up} * LIFT - (C0 + C1 * math.sin{a} + C2 * math.pow(math.sin{a}, 2.0))", 0]}, f"{lower}_{s}": {"rotation": [f"{up} * {-26.0 if last is None else 24.0}", 0, 0]}}
    fix = dict(zip(("C0", "C1", "C2"), PLANT[upper])); p = out[f"{upper}_{s}"]["position"]; p[1] = p[1].replace("LIFT", "1.3")
    for k, v in fix.items(): p[1] = p[1].replace(k, str(v))
    if last: out[f"{last}_{s}"] = {"rotation": [f"math.sin{a} * {-swing} - {up} * 14.0", 0, 0]}
    return out
def wave(at, much): return [0, f"math.sin({S} + {at}) * {much}", 0]
walk = {"loop": True, "bones": {
    "body": {"position": [0, f"math.sin({S} * 2.0 + 30.0) * 0.25", 0]},
    "hip": {"rotation": [0, 0, f"math.sin({S} + 90.0) * 2.5"]},
    "neck": {"rotation": wave(200, 3)}, "neck2": {"rotation": wave(170, 4)}, "neck3": {"rotation": wave(140, 4)},
    "head": {"rotation": [f"math.sin({S} * 2.0) * 2.5", f"math.sin({S} + 330.0) * 9.0", 0]},
    "tail": {"rotation": wave(0, 5)}, "tail2": {"rotation": wave(-45, 7)}, "tail3": {"rotation": wave(-90, 9)}, "tail4": {"rotation": wave(-135, 11)},
    **limb("l", "leg", "shin", "foot", 0, 28.0), **limb("l", "arm", "hand", None, 270, 27.0), **limb("r", "leg", "shin", "foot", 180, 28.0), **limb("r", "arm", "hand", None, 90, 27.0)}}
# ---- landing, added to flying: it rears up, wings wide against the wind, back feet first
flare = {"loop": True, "bones": {
    "body": {"rotation": [-20, 0, 0]}, "neck": {"rotation": [8, 0, 0]}, "neck2": {"rotation": [8, 0, 0]}, "neck3": {"rotation": [6, 0, 0]}, "head": {"rotation": [6, 0, 0]},
    "tail": {"rotation": [10, 0, 0]}, "tail2": {"rotation": [12, 0, 0]}, "tail3": {"rotation": [12, 0, 0]}, "tail4": {"rotation": [10, 0, 0]},
    **pair("wing", [-10, 12, -12]), **pair("wing2", [0, 8, -4]), **pair("arm", [-34, 0, 0]), **pair("hand", [26, 0, 0]), **pair("leg", [-44, 0, 0]), **pair("shin", [4, 0, 0]), **pair("foot", [10, 0, 0])}}
# ---- take off, 1.2 s: low on all fours with the wings up (0.45 s, `leap` in KINDS), then a push and one great beat
D, U, E = 0.32, 0.45, 1.2   # it's down, it goes up, the clip ends
ARM, HAND, LEG, SHIN, FOOT = [-14, 0, 0], [-22.5, 0, 0], [-16, 0, 0], [40, 0, 0], [-25.5, 0, 0]   # solved: 2.2 pixels lower on the same feet
low = lambda v: ((0, Z), (D, v), (U, [x * 0.85 for x in v]), (0.62, Z), (E, Z))
leap = {"animation_length": E, "bones": {
    "root": {"position": keys(*low([0, -2.2, 0]))},
    "body": {"rotation": keys((0, Z), (D, [2, 0, 0]), (U, [0, 0, 0]), (0.62, [-18, 0, 0]), (0.88, [-7, 0, 0]), (E, Z))},
    "neck": {"rotation": keys((0, Z), (D, [14, 0, 0]), (U, [10, 0, 0]), (0.65, [-10, 0, 0]), (0.9, [-3, 0, 0]), (E, Z))},
    "head": {"rotation": keys((0, Z), (D, [-14, 0, 0]), (U, [-10, 0, 0]), (0.65, [16, 0, 0]), (0.9, [5, 0, 0]), (E, Z))},
    "tail": {"rotation": keys((0, Z), (D, [5, 0, 0]), (0.62, [14, 0, 0]), (0.9, [4, 0, 0]), (E, Z))}, "tail3": {"rotation": keys((0, Z), (0.4, [8, 0, 0]), (0.75, [18, 0, 0]), (1.0, [5, 0, 0]), (E, Z))},
    **both("arm", *low(ARM)), **both("hand", *low(HAND)), **both("leg", *low(LEG)), **both("shin", *low(SHIN)), **both("foot", *low(FOOT)),
    **both("wing", (0, Z), (D, [0, 0, -44]), (U, [4, 6, -50]), (0.68, [-6, -8, 40]), (0.9, [0, 0, 8]), (E, Z)),
    **both("wing2", (0, Z), (D, [0, 0, 14]), (0.48, [0, 0, -18]), (0.72, [0, 0, 20]), (0.94, [0, 0, 5]), (E, Z)),
    **both("wing3", (0, Z), (D, [0, 0, 18]), (0.52, [0, 0, -28]), (0.76, [0, 0, 24]), (0.98, [0, 0, 6]), (E, Z))}}
build("spirit_dragon", {"stand": stand, "fold": fold, "walk": walk, "flare": flare, "leap": leap}, [*ground(5.0, 1.7, 2.5), "variable.step = math.mod(query.modified_distance_moved * 90.0, 360.0);", *lean(28.0, 3.5)], "amp", ("fire", "plume", "throat"))
