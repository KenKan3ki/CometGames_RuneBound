"""Stone Golem (the Summoner's Hold skill), remade 0.12.0 with the bedrock-mob skill's recipe.

Brief: a slow, heavy guardian of mossy cobblestone, about 1.75 blocks tall.
  Silhouette: top-heavy. A broad stone chest, a small head sunk low between the shoulders, two big floating boulders
  for shoulders, long arms ending in huge cobblestone fists, short thick legs.
  Signature details: (1) the shoulder boulders float a little above the body, held by its magic, and drift and bob;
  (2) a green rune glows in its chest and flares bright when it slams; (3) moss drips over its shoulders and a fern
  grows on its left boulder.
  Mood: two big green eyes under a heavy brow; the brow drops and its head lowers when it has a target.
  Movement: a lumbering walk, the whole body rolling from foot to foot, the arms swinging heavily, the floating
  boulders lagging behind.
  Attack: a two-fisted slam. It crouches, heaves both fists over its head, hangs there, then smashes them down; the
  damage lands when the fists hit (behavior.delayed_attack, like the ravager).
  Summoned: it climbs out of the ground, then its shoulder boulders rise up and lock into place and the rune lights.
Front is -z; the mob's left is +x."""
import math, random
from mobkit import Sheet, box_faces, pack, noise, mix, rgb, keys, sin, pulse, T, LIGHT, blend

ID, SID = "mcrpg:stone_golem", "stone_golem"
W = H = 128
STONE = ["#3d3a47", "#4f4c58", "#63606a", "#78767c", "#8e8b8b", "#a5a297", "#bab6a6"]   # purple-grey shadows, warm highlights
DEEP = ["#2e2b37", "#3d3a47", "#4f4c58"]                    # seams and the underside
MOSS = ["#24391a", "#2f4f1f", "#3f6527", "#4f7a2e", "#679538", "#7fae47", "#98c25a"]   # the approved Mossling greens
RUNE = [("#2e7a3a", "#4fbf52", "#8ef07a"), ("#6fe060", "#b4ff98", "#f0fff0")]   # calm, flaring

CUBES = {   # key: (bone, origin, size, mirror)
    "pelvis": ("hips", (-5, 10, -3), (10, 4, 6), False),
    "chest": ("torso", (-7, 14, -4.5), (14, 11, 9), False),
    "moss": ("torso", (-7, 25, -4.5), (14, 1, 9), False),
    "head": ("head", (-4, 20, -10), (8, 7, 6), False),
    "brow": ("brow", (-4.5, 25, -11), (9, 2, 3), False),
    "jaw": ("jaw", (-3.5, 19, -10.5), (7, 2, 5), False),
    "shoulder_l": ("shoulder_l", (6.5, 23.5, -3.5), (6, 5, 7), False),
    "shoulder_r": ("shoulder_r", (-12.5, 23.5, -3.5), (6, 5, 7), True),
    "arm_l": ("arm_l", (7.5, 14, -2), (4, 9, 4), False),
    "arm_r": ("arm_r", (-11.5, 14, -2), (4, 9, 4), True),
    "fist_l": ("fist_l", (6.5, 6, -3.5), (6, 8, 7), False),
    "fist_r": ("fist_r", (-12.5, 6, -3.5), (6, 8, 7), True),
    "thigh_l": ("leg_l", (1.5, 2, -2.5), (4, 9, 5), False),
    "thigh_r": ("leg_r", (-5.5, 2, -2.5), (4, 9, 5), True),
    "foot_l": ("leg_l", (1, 0, -3.5), (5, 2, 7), False),
    "foot_r": ("leg_r", (-6, 0, -3.5), (5, 2, 7), True),
}
SHARE = {"shoulder_r": "shoulder_l", "arm_r": "arm_l", "fist_r": "fist_l", "thigh_r": "thigh_l", "foot_r": "foot_l"}
PLANES = {"rune": (0, 112, 6, 6), "eyes": (8, 112, 6, 2), "fern": (16, 112, 5, 5), "flower": (22, 112, 3, 3)}
UV = pack({k: s for k, (_, _, s, _) in CUBES.items() if k not in SHARE}, W, H, reserved=list(PLANES.values()))
UV.update({k: UV[v] for k, v in SHARE.items()})
BONES = [
    ("root", None, (0, 0, 0)), ("hips", "root", (0, 12, 0)), ("torso", "hips", (0, 14, 0)),
    ("rune", "torso", (0, 17.5, -4.6)), ("head", "torso", (0, 23, -4)), ("eyes", "head", (0, 23.5, -10.1)),
    ("brow", "head", (0, 25.5, -10)), ("jaw", "head", (0, 20.5, -6)),
    ("shoulder_l", "torso", (9.5, 26, 0)), ("fern", "shoulder_l", (10.5, 28.5, 0)), ("shoulder_r", "torso", (-9.5, 26, 0)),
    ("arm_l", "torso", (9.5, 22.5, 0)), ("fist_l", "arm_l", (9.5, 14.5, 0)),
    ("arm_r", "torso", (-9.5, 22.5, 0)), ("fist_r", "arm_r", (-9.5, 14.5, 0)),
    ("leg_l", "root", (3.5, 11, 0)), ("leg_r", "root", (-3.5, 11, 0)),
]
def plane(origin, size, face, key):
    x, y, w, h = PLANES[key]
    return {"origin": list(origin), "size": list(size), "uv": {face: {"uv": [x, y], "uv_size": [w, h]}}}

def geometry():
    extra = {"rune": [plane((-3, 14.5, -4.6), (6, 6, 0), "north", "rune")],
             "eyes": [plane((-3, 22.5, -10.1), (6, 2, 0), "north", "eyes")],
             "torso": [plane((-6, 25.3, -2), (3, 3, 0), "north", "flower"), plane((-6, 25.3, -2), (3, 3, 0), "south", "flower")],
             "fern": [plane((8.5, 28.5, 0), (4, 5, 0), "north", "fern"), plane((8.5, 28.5, 0), (4, 5, 0), "south", "fern"),
                      plane((10.5, 28.5, -2), (0, 5, 4), "east", "fern"), plane((10.5, 28.5, -2), (0, 5, 4), "west", "fern")]}
    out = []
    for name, parent, pivot in BONES:
        b = {"name": name, "pivot": list(pivot)}
        if parent: b["parent"] = parent
        cubes = []
        for k, (bone, o, s, m) in CUBES.items():
            if bone != name: continue
            c = {"origin": list(o), "size": list(s), "uv": list(UV[k])}
            if k == "moss": c["inflate"] = 0.25
            if m: c["mirror"] = True
            cubes.append(c)
        cubes += extra.get(name, [])
        if cubes: b["cubes"] = cubes
        out.append(b)
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {
        "identifier": "geometry.mcrpg.stone_golem", "texture_width": W, "texture_height": H,
        "visible_bounds_width": 3.5, "visible_bounds_height": 3.5, "visible_bounds_offset": [0, 1.3, 0]}, "bones": out}]}

# ------------------------------------------------------------------ texture
def crack_path(rng, w, h, span):
    """A crack: a chunky line wandering down the face, with one short branch (the Scorchmaw's, approved)."""
    lo, hi = span
    x, y, cells = rng.randint(lo, hi), 0 if rng.random() < .5 else h // 4, []
    end = h - 1 - rng.randint(0, h // 4)
    while y <= end:
        cells.append((x, y))
        if rng.random() < .42:
            x = max(lo, min(hi, x + rng.choice((-1, 1)))); cells.append((x, y))
        y += 1
    if len(cells) > 6 and w > 6:
        x, y = cells[len(cells) // 2]; d = -1 if x > w / 2 else 1
        for _ in range(rng.randint(2, max(2, w // 4))):
            x += d
            if 0 <= x < w: cells.append((x, y))
            if rng.random() < .4 and y + 1 < h: y += 1; cells.append((x, y))
    return [c for c in cells if 0 <= c[0] < w and 0 <= c[1] < h]

def seams(w, h, seed):
    """Two or three big blocks per face, like cut stone: one horizontal seam and one vertical seam in each part.
    Returns {(x, y): -1 seam, +1 lit lip above or left of a seam}."""
    rng = random.Random("seams:" + seed); out = {}
    if w < 5 or h < 5: return out
    sy = rng.randint(h // 3, h - h // 3)
    for x in range(w): out[(x, sy)] = -1; out.setdefault((x, sy - 1), 1)
    for top, bot in ((0, sy), (sy + 1, h)):
        if bot - top < 2: continue
        sx = rng.randint(2, w - 3)
        for y in range(top, bot): out[(sx, y)] = -1; out.setdefault((sx - 1, y), 1)
    return out

def stone(S, rect, seed, face, base=.48, cut=True):
    """The approved blended fill in a hue-shifted stone ramp, cut into a few big blocks: each seam a dark line with the
    edge above it catching the light. Detail from shape, not speckle."""
    x0, y0, w, h = rect
    sm = seams(w, h, seed) if cut and face not in ("up", "down") else {}
    blend(S, rect, STONE, "golem:" + seed, face, base=base + .04, spread=.3,
          extra=lambda x, y, w, h: -.3 if sm.get((x, y)) == -1 else .1 if sm.get((x, y)) == 1 else 0)

def crack(S, rect, seed, dim, hot, glow=True):
    x0, y0, w, h = rect
    if w < 4 or h < 4: return
    rng = random.Random("golem-crack:" + seed)
    path = crack_path(rng, w, h, (1, w - 2)); core = path[len(path) // 5: -len(path) // 5 or None]
    for x, y in path:                                       # shadowed lower lip gives the crack depth
        if x + 1 < w and (x + 1, y) not in path: S.put(x0 + x + 1, y0 + y, DEEP[0])
    for x, y in path: S.put(x0 + x, y0 + y, hot if (x, y) in core else dim, 40 if glow else 255)

def moss_over(S, rect, seed, face, top=True):
    """Moss as on the approved Mossling: a blended cap of its greens on top, and chunky strands (2 px wide) hanging down
    the sides, lightest at the fold and darker at the tip."""
    x0, y0, w, h = rect
    if face == "up":
        blend(S, rect, MOSS, "moss:" + seed, "up", base=.5, spread=.35, edge=False)
        return
    if face == "down" or not top: return
    for x in range(w):
        k = x // 2                                                # strands move in 2 px steps
        drip = max(1, min(h - 1, int(2 + 2.4 * (noise(k * 2.0, 0, 1.5, seed) + 1))))
        for y in range(drip):
            c = MOSS[5] if y == 0 else MOSS[4] if y < drip * .5 else MOSS[3] if y < drip - 1 else MOSS[2]
            S.put(x0 + x, y0 + y, c)

CRACKED = {("chest", "east"), ("chest", "west"), ("chest", "south"), ("fist_l", "east"),
           ("shoulder_l", "west")}

def paint(flaring):
    S = Sheet(W, H)
    dim, mid, hot = RUNE[1 if flaring else 0]
    for k, (_, _, s, _) in CUBES.items():
        if k in SHARE: continue
        for f, rect in box_faces(*UV[k], *s).items():
            if k == "moss": moss_over(S, rect, f"moss:{f}", "up"); continue
            if f == "down":
                x0, y0, w, h = rect
                for y in range(h):
                    for x in range(w): S.put(x0 + x, y0 + y, S.ramp(DEEP, .5 + .4 * noise(x, y, 3, k)))
                continue
            stone(S, rect, f"golem:{k}:{f}", f, base=.36 if k in ("pelvis", "thigh_l", "foot_l", "jaw") else .5, cut=(k, f) not in CRACKED)
            if (k, f) in CRACKED: crack(S, rect, f"{k}:{f}", dim, mid)
            if k in ("chest", "shoulder_l", "head", "arm_l", "brow"): moss_over(S, rect, f"mossdrip:{k}:{f}", f)
    # fists: dark knuckle lines across the front
    x0, y0, w, h = box_faces(*UV["fist_l"], 6, 8, 7)["north"]
    for x in range(w): S.put(x0 + x, y0 + 5, DEEP[1]) if x not in (0, w - 1) else None
    for x in (2, 4): S.put(x0 + x, y0 + 6, DEEP[1]); S.put(x0 + x, y0 + 7, DEEP[1])
    # the face: a deep shadow under the brow where the eyes burn, and a heavy jaw with a dark mouth
    x0, y0, w, h = box_faces(*UV["head"], 8, 7, 6)["north"]
    for x in range(w):
        for y in (1, 2, 3, 4): S.put(x0 + x, y0 + y, DEEP[1] if y in (2, 3) else STONE[1])
    x0, y0, w, h = box_faces(*UV["jaw"], 7, 2, 5)["north"]
    for x in range(1, w - 1): S.put(x0 + x, y0, DEEP[0])
    # chest rune: a diamond with a dot; it flares while slamming
    x0, y0, w, h = PLANES["rune"]
    for x, y in ((2, 0), (3, 0), (1, 1), (4, 1), (0, 2), (5, 2), (0, 3), (5, 3), (1, 4), (4, 4), (2, 5), (3, 5)): S.put(x0 + x, y0 + y, mid, 40)
    for x, y in ((2, 2), (3, 2), (2, 3), (3, 3)): S.put(x0 + x, y0 + y, hot, 20)
    # eyes: 2x2 glowing green, the inner-bottom pixel darker as a pupil
    x0, y0, w, h = PLANES["eyes"]
    for ex, pupil in ((0, 1), (4, 0)):
        for dx in (0, 1):
            for dy in (0, 1): S.put(x0 + ex + dx, y0 + dy, "#2e7a3a" if (dy == 1 and dx == pupil) else hot, 40)
    # the fern: three fronds fanning out of the moss
    x0, y0, w, h = PLANES["fern"]
    for x, y, c in ((2, 4, MOSS[3]), (2, 3, MOSS[4]), (2, 2, MOSS[5]), (2, 1, MOSS[5]), (2, 0, MOSS[6]), (1, 2, MOSS[4]), (0, 1, MOSS[5]),
                    (3, 2, MOSS[4]), (4, 1, MOSS[5]), (1, 3, MOSS[4]), (3, 3, MOSS[4])): S.put(x0 + x, y0 + y, c)
    # a little pink flower in the moss on its back, the one warm accent
    x0, y0, w, h = PLANES["flower"]
    for x, y, c in ((1, 0, "#f08cb8"), (0, 1, "#f08cb8"), (2, 1, "#d8629a"), (1, 1, "#ffe066"), (1, 2, MOSS[2])): S.put(x0 + x, y0 + y, c)
    return S.img

# ------------------------------------------------------------------ animation
G, SN, GL, SP = "variable.gait", "variable.snarl_e", "variable.glow", "variable.spawn"
gs = lambda phase=0, k=1.0: f"math.sin({G} * {float(k)} + {float(phase)})"
lift = lambda phase: f"math.max(0.0, {gs(phase + 90)})"
SLAM, HIT = 1.3, 0.62

def animations():
    LOOP = lambda bones: {"loop": True, "bones": bones}
    shake, clench = pulse(29, 0, 34), pulse(29, 160, 40)
    idle = {
        "torso": {"rotation": [f"{sin(50)} * 1.4", f"{sin(18, 60)} * 2.0", f"{sin(25)} * 1.2 + {sin(1400)} * 3.0 * {shake}"],
                  "position": [0, f"{sin(50, 30)} * 0.3", 0]},
        "head": {"rotation": [f"{sin(50, -40)} * 1.5", f"{sin(18, 200)} * 16.0", 0]},
        "shoulder_l": {"position": [0, f"0.5 + {sin(80)} * 0.6", 0], "rotation": [f"{sin(40, 30)} * 4.0", 0, f"{sin(33)} * 5.0"]},
        "shoulder_r": {"position": [0, f"0.5 + {sin(80, 140)} * 0.6", 0], "rotation": [f"{sin(40, 170)} * 4.0", 0, f"{sin(33, 120)} * -5.0"]},
        "fern": {"rotation": [f"{sin(60, 30)} * 6.0", 0, f"{sin(45)} * 8.0 + {sin(1400)} * 10.0 * {shake}"]},
        "rune": {"scale": f"1.0 + {sin(120)} * 0.05"},
        "arm_l": {"rotation": [f"{sin(50, 60)} * -2.0", 0, -3]}, "arm_r": {"rotation": [f"{sin(50, 60)} * -2.0 - 16.0 * {clench}", 0, 3]},
        "fist_r": {"rotation": [f"-20.0 * {clench}", 0, 0]}}

    walk = {
        "hips": {"position": [0, f"{gs(0, 2.0)} * 0.7 - 0.3", 0], "rotation": [0, f"{gs(90)} * 6.0", f"{gs(0)} * 4.5"]},
        "torso": {"rotation": [f"6.0 + {gs(90, 2.0)} * 1.5", f"{gs(90)} * -4.0", f"{gs(-20)} * -2.0"]},
        "head": {"rotation": [f"-4.0 + {gs(90, 2.0)} * -1.5", f"{gs(90)} * -3.0", f"{gs(0)} * -3.0"]},
        "shoulder_l": {"position": [0, f"0.5 + {gs(-70, 2.0)} * 0.7", 0]}, "shoulder_r": {"position": [0, f"0.5 + {gs(-110, 2.0)} * 0.7", 0]},
        "fern": {"rotation": [f"{gs(-120, 2.0)} * 10.0", 0, f"{gs(-60)} * 8.0"]}}
    for side, ph in (("l", 0), ("r", 180)):
        walk[f"leg_{side}"] = {"rotation": [f"{gs(ph)} * -24.0", 0, 0], "position": [0, f"{lift(ph)} * 1.4", 0]}
        walk[f"arm_{side}"] = {"rotation": [f"{gs(ph + 180)} * -18.0", 0, 0]}
        walk[f"fist_{side}"] = {"rotation": [f"{gs(ph + 140)} * -12.0", 0, 0]}

    look = {"head": {"rotation": ["math.clamp(query.target_x_rotation, -20.0, 20.0)", "math.clamp(query.target_y_rotation, -40.0, 40.0)", 0]}}
    # hunting: head lowered, fists curled and raised a little, the boulders lift and tremble
    hunt = {"head": {"rotation": [10, 0, 0], "position": [0, -0.6, 0]}, "torso": {"rotation": [5, 0, 0]},
            "brow": {"rotation": [14, 0, 0], "position": [0, -0.5, 0]}, "jaw": {"rotation": [8, 0, 0]},
            "shoulder_l": {"position": [0, f"0.6 + {sin(900)} * 0.15", 0]}, "shoulder_r": {"position": [0, f"0.6 + {sin(900, 90)} * 0.15", 0]},
            "arm_l": {"rotation": [-10, 0, -6]}, "arm_r": {"rotation": [-10, 0, 6]}, "fist_l": {"rotation": [-14, 0, 0]}, "fist_r": {"rotation": [-14, 0, 0]}}

    # notice: it rears up, throws its arms wide, the boulders lift, then it stamps down with a thud
    THUD, END = 1.05, 1.5
    def k3(dip, up, land, shake=(0, 0, 0)):
        k = {0: (0, 0, 0), .15: dip, .4: up}
        for n in range(1, 6): k[round(.4 + .1 * n, 2)] = tuple(u + q * (1 if n % 2 else -1) for u, q in zip(up, shake))
        return keys({**k, THUD: land, 1.2: tuple(.5 * a for a in land), END: (0, 0, 0)}, (THUD,))
    notice = {"animation_length": END, "bones": {
        "torso": {"rotation": k3((6, 0, 0), (-16, 0, 0), (8, 0, 0), (0, 0, 1.2))},
        "hips": {"position": k3((0, -1.5, 0), (0, .8, 0), (0, -1.6, 0))},
        "head": {"rotation": k3((6, 0, 0), (-14, 0, 0), (6, 0, 0), (2, 6, 0))},
        "arm_l": {"rotation": k3((6, 0, 0), (-20, 0, -62), (-10, 0, -6), (0, 0, 4))},
        "arm_r": {"rotation": k3((6, 0, 0), (-20, 0, 62), (-10, 0, 6), (0, 0, 4))},
        "shoulder_l": {"position": k3((0, 0, 0), (0, 2.6, 0), (0, -.4, 0), (0, .3, 0))},
        "shoulder_r": {"position": k3((0, 0, 0), (0, 2.6, 0), (0, -.4, 0), (0, .3, 0))},
        "leg_l": {"rotation": k3((0, 0, 0), (0, 0, 0), (-10, 0, 0))}}}

    # slam: crouch, heave both fists over the head, hang, smash (damage lands at HIT), the boulders jump, heave back up
    S = (HIT,)
    arm = lambda m: {"rotation": keys({0: (0, 0, 0), .15: (12, 0, 0), .45: (-170, 0, -8 * m), .55: (-176, 0, -8 * m), HIT: (-40, 0, 4 * m),
                                       .75: (-36, 0, 5 * m), 1.0: (-14, 0, 2 * m), SLAM: (0, 0, 0)}, S)}
    slam = {"animation_length": SLAM, "bones": {
        "torso": {"rotation": keys({0: (0, 0, 0), .15: (8, 0, 0), .45: (-22, 0, 0), .55: (-24, 0, 0), HIT: (20, 0, 0), .75: (17, 0, 0), 1.0: (6, 0, 0), SLAM: (0, 0, 0)}, S)},
        "hips": {"position": keys({0: (0, 0, 0), .15: (0, -1.6, 0), .45: (0, .6, .6), .55: (0, .8, .8), HIT: (0, -2.6, -2.4), .75: (0, -2, -2), 1.0: (0, -.4, -.5), SLAM: (0, 0, 0)}, S),
                 "rotation": keys({0: (0, 0, 0), .45: (-6, 0, 0), HIT: (8, 0, 0), SLAM: (0, 0, 0)}, S)},
        "head": {"rotation": keys({0: (0, 0, 0), .15: (-4, 0, 0), .45: (14, 0, 0), HIT: (-18, 0, 0), .75: (-10, 0, 0), SLAM: (0, 0, 0)}, S)},
        "arm_l": arm(1), "arm_r": arm(-1),
        **{f"fist_{x}": {"rotation": keys({0: (0, 0, 0), .45: (-20, 0, 0), .55: (-26, 0, 0), HIT: (24, 0, 0), .75: (24, 0, 0), 1.0: (10, 0, 0), SLAM: (0, 0, 0)}, S)} for x in "lr"},
        **{f"leg_{x}": {"rotation": keys({0: (0, 0, 0), .15: (-10, 0, 0), HIT: (-14, 0, 0), SLAM: (0, 0, 0)}, S)} for x in "lr"},
        "rune": {"scale": keys({0: (1, 1, 1), .45: (1.15, 1.15, 1.15), HIT: (1.4, 1.4, 1.4), .9: (1, 1, 1), SLAM: (1, 1, 1)})},
        **{f"shoulder_{x}": {"position": keys({0: (0, 0, 0), .45: (0, 1.2, 0), HIT + d: (0, -1.4, 0), HIT + .12 + d: (0, 2.4, 0), HIT + .26 + d: (0, -.4, 0),
                                               HIT + .4 + d: (0, .3, 0), SLAM: (0, 0, 0)})} for x, d in (("l", 0), ("r", .04))},
        "fern": {"rotation": keys({0: (0, 0, 0), HIT: (-30, 0, 0), HIT + .15: (24, 0, 0), HIT + .35: (-8, 0, 0), SLAM: (0, 0, 0)})}}}

    hurt = {"torso": {"rotation": [-4, 4, 3]}, "head": {"rotation": [-8, 10, 0]}, "shoulder_l": {"position": [0, 1.2, 0]},
            "shoulder_r": {"position": [0, -0.6, 0]}, "arm_l": {"rotation": [-6, 0, -5]}, "arm_r": {"rotation": [4, 0, 6]}}
    # death: the magic fails. The boulders fall off, the arms hang, it slumps forward and the rune dims
    die = {"shoulder_l": {"position": [3, -6, 1], "rotation": [30, 0, -50]}, "shoulder_r": {"position": [-3, -7, 0], "rotation": [-20, 0, 60]},
           "torso": {"rotation": [22, 0, 6]}, "head": {"rotation": [24, 0, 10]}, "arm_l": {"rotation": [20, 0, -10]}, "arm_r": {"rotation": [8, 0, 12]},
           "hips": {"position": [0, -2, 0]}, "rune": {"scale": 0.6}, "eyes": {"scale": [1, 0.001, 1]}, "fern": {"rotation": [50, 0, 0]}}
    # summoned: it climbs out of the ground, reaching up; the boulders rise from its back and lock into place
    climb = f"math.clamp({T} / 1.1, 0.0, 1.0)"
    rise = f"math.clamp(({T} - 1.0) / 0.5, 0.0, 1.0)"
    spawn = {"root": {"position": [0, f"(1.0 - {SP}) * -30.0", 0]},
             "arm_l": {"rotation": [f"(1.0 - {climb}) * -150.0", 0, 0]}, "arm_r": {"rotation": [f"(1.0 - math.clamp(({T} - 0.2) / 1.1, 0.0, 1.0)) * -150.0", 0, 0]},
             "shoulder_l": {"position": [0, f"(1.0 - {rise}) * -5.0", 0], "scale": f"math.max(0.001, {rise})"},
             "shoulder_r": {"position": [0, f"(1.0 - {rise}) * -5.0", 0], "scale": f"math.max(0.001, {rise})"},
             "rune": {"scale": f"math.max(0.001, {rise} * 1.3 - math.max(0.0, {rise} - 0.8) * 1.5)"},
             "head": {"rotation": [f"(1.0 - {climb}) * -20.0", 0, 0]}}
    names = {"idle": LOOP(idle), "walk": LOOP(walk), "look": LOOP(look), "hunt": LOOP(hunt), "notice": notice, "slam": slam,
             "hurt": LOOP(hurt), "die": LOOP(die), "spawn": LOOP(spawn)}
    return {"format_version": "1.8.0", "animations": {f"animation.mcrpg_{SID}.{k}": v for k, v in names.items()}}

C = f"controller.animation.mcrpg_{SID}."
CONTROLLER = {"format_version": "1.10.0", "animation_controllers": {
    C + "attack": {"initial_state": "default", "states": {
        "default": {"transitions": [{"slamming": "query.is_delayed_attacking"}], "blend_transition": 0.05},
        "slamming": {"animations": ["slam"], "transitions": [{"default": "query.all_animations_finished"}], "blend_transition": 0.15}}},
    C + "notice": {"initial_state": "calm", "states": {
        "calm": {"transitions": [{"noticing": "query.has_target"}], "blend_transition": 0.1},
        "noticing": {"animations": ["notice"], "blend_transition": 0.2,
                     "transitions": [{"hunting": "query.all_animations_finished || query.is_delayed_attacking"}]},
        "hunting": {"transitions": [{"calm": "!query.has_target"}], "blend_transition": 0.3}}}}}

CLIENT = {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
    "identifier": ID, "materials": {"default": "entity_emissive_alpha"},
    "textures": {"calm": "textures/entity/mcrpg_stone_golem_0", "flare": "textures/entity/mcrpg_stone_golem_1"},
    "geometry": {"default": "geometry.mcrpg.stone_golem"},
    "animations": {**{n: f"animation.mcrpg_{SID}.{n}" for n in ("idle", "walk", "look", "hunt", "notice", "slam", "hurt", "die", "spawn")},
                   "attack_controller": C + "attack", "notice_controller": C + "notice"},
    "scripts": {
        "initialize": [f"variable.{v} = 0.0;" for v in ("gait", "snarl", "snarl_e", "glow", "spawn")],
        "pre_animation": [
            "variable.gait = query.modified_distance_moved * 26.0;",
            "variable.snarl = query.has_target ? math.min(1.0, variable.snarl + query.delta_time * 2.0) : math.max(0.0, variable.snarl - query.delta_time * 1.0);",
            "variable.snarl_e = variable.snarl * variable.snarl * (3.0 - 2.0 * variable.snarl);",
            "variable.glow = query.is_delayed_attacking ? math.min(1.0, variable.glow + query.delta_time * 3.0) : math.max(0.0, variable.glow - query.delta_time * 1.5);",
            f"variable.spawn = math.clamp({T} / 1.1, 0.0, 1.0); variable.spawn = variable.spawn * (2.0 - variable.spawn);"],
        "animate": [{"spawn": f"{T} < 1.6"}, "idle", {"walk": "query.modified_move_speed"}, {"look": f"{T} > 1.6 ? 1.0 : 0.0"},
                    {"hunt": "variable.snarl_e"}, "notice_controller", "attack_controller",
                    {"hurt": "math.min(1.0, query.hurt_time * 0.12)"}, {"die": "query.is_alive ? 0.0 : math.min(1.0, query.death_ticks * 0.12)"}]},
    "render_controllers": [f"controller.render.mcrpg_{SID}"],
    "spawn_egg": {"base_color": "#5a5961", "overlay_color": "#56983a"}}}}
RENDER = {"format_version": "1.8.0", "render_controllers": {f"controller.render.mcrpg_{SID}": {
    "arrays": {"textures": {"Array.rune": ["Texture.calm", "Texture.flare"]}},
    "geometry": "Geometry.default", "materials": [{"*": "Material.default"}],
    "textures": ["Array.rune[variable.glow > 0.4 ? 1 : 0]"]}}}
TEXTURES = {"mcrpg_stone_golem_0": lambda: paint(False), "mcrpg_stone_golem_1": lambda: paint(True)}
