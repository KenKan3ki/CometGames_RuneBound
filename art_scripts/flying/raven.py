"""0.72.0: the Storm Raven on the ground: stand, walk, land, take off. Safe to run again. Usage: python3 art_scripts/flying/raven.py <repo>"""
from kit import *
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

build("storm_raven", {"stand": stand, "fold": fold, "walk": walk, "flare": flare, "leap": leap}, [*ground(), "variable.step = math.mod(query.modified_distance_moved * 260.0, 360.0);", *lean(34.0, 5.0)], "beat")
