"""Spirit Wolf (Summon Spirit Wolf), remade 0.12.0 with the bedrock-mob skill's recipe.

Brief: a lean wolf of blue spirit-fire, a little bigger than a vanilla wolf (1.2 blocks to the ear tips).
  Silhouette: deep chest and shaggy ruff in front, narrow hips, long two-jointed legs, a tail that ends in a plume
  of blue fire held up behind it.
  Signature details: (1) a ridge of blue flame along the spine that flares up when it hunts, (2) glowing rune stripes
  on the flanks and glowing paws, as if its legs fade into fire, (3) a mouth that glows inside when it snarls.
  Mood: ears pin back, hackles (ruff) rise, head drops and lips part when it has a target.
  Movement: a trot (diagonal legs together); each paw lifts, swings and plants; the shoulders drop onto the planted
  paw; the tail and its fire trail behind.
  Habits: sniffs the ground, tilts its head, twitches an ear, yawns. Summoned: it rises out of a swirl of fire,
  then howls.
Front is -z; the mob's left is +x. All bones use entity_emissive_alpha: fur is opaque, partial alpha glows.
The flames flicker through three texture frames that differ only in the flame areas."""
import math
from mobkit import Sheet, box_faces, pack, noise, mix, rgb, keys, sin, pulse, T, LIGHT, blend

ID, SID = "mcrpg:spirit_wolf", "spirit_wolf"
W = H = 64
FRAMES = 3
# fur: navy shadows with a purple lean, cyan highlights
FUR = ["#3b3d6b", "#4f5a8a", "#6879a6", "#8798bf", "#a6b8d4", "#c6d6e6", "#e4ecea"]   # ghost blue: purpler shadows, a warmer near-white top
DARK = ["#23234a", "#2f3160", "#3b3d6b"]
GLOW = ["#2ae4ea", "#9efcff", "#e6fffe"]
FIRE = ["#01a3a8", "#14d7dd", "#44eef3", "#7bfafe", "#c6fdff", "#f7ffff"]   # vanilla soul fire

# ------------------------------------------------------------------ model
#        key: (bone, origin, size, mirror)
CUBES = {
    "chest":  ("body", (-3.5, 8, -6), (7, 7, 7), False),
    "hind":   ("body", (-3, 8.5, 1), (6, 6, 7), False),
    "ruff":   ("ruff", (-4.5, 8.5, -7.5), (9, 8, 4), False),
    "skull":  ("head", (-3.5, 11.5, -12.5), (7, 6, 6), False),
    "snout":  ("head", (-1.5, 11.5, -16.5), (3, 3, 4), False),
    "jaw":    ("jaw", (-1.5, 10.5, -16), (3, 1, 4), False),
    "ear_l":  ("ear_l", (1, 17.5, -10), (3, 2, 1), False),
    "ear_r":  ("ear_r", (-4, 17.5, -10), (3, 2, 1), True),
    "etip_l": ("ear_l", (1.5, 19.5, -10), (2, 1, 1), False),
    "etip_r": ("ear_r", (-3.5, 19.5, -10), (2, 1, 1), True),
    "fore_l": ("leg_fl", (1, 4, -5), (2, 6, 2), False),
    "fore_r": ("leg_fr", (-3, 4, -5), (2, 6, 2), True),
    "fpaw_l": ("paw_fl", (1, 0, -5.5), (2, 4, 2), False),
    "fpaw_r": ("paw_fr", (-3, 0, -5.5), (2, 4, 2), True),
    "thigh_l": ("leg_bl", (0.5, 5, 3), (3, 6, 4), False),
    "thigh_r": ("leg_br", (-3.5, 5, 3), (3, 6, 4), True),
    "shin_l": ("paw_bl", (1, 0, 5), (2, 6, 2), False),
    "shin_r": ("paw_br", (-3, 0, 5), (2, 6, 2), True),
    "tail":   ("tail", (-1, 12.5, 8), (2, 2, 5), False),
}
# the mirrored right-hand parts share the left ones' texture
SHARE = {"ear_r": "ear_l", "etip_r": "etip_l", "fore_r": "fore_l", "fpaw_r": "fpaw_l", "thigh_r": "thigh_l", "shin_r": "shin_l"}
# zero-depth flame and eye planes on their own sheet areas: (x, y, w, h)
PLANES = {"tail_v": (0, 50, 12, 9), "tail_h": (12, 50, 7, 12), "spine": (20, 50, 14, 5), "eyes": (20, 56, 6, 2), "brow": (28, 56, 3, 1)}
UV = pack({k: s for k, (_, _, s, _) in CUBES.items() if k not in SHARE}, W, H, reserved=list(PLANES.values()))
UV.update({k: UV[v] for k, v in SHARE.items()})

BONES = [  # name, parent, pivot, rest rotation
    ("root", None, (0, 0, 0), None),
    ("body", "root", (0, 10, 1), None),
    ("spine", "body", (0, 15, -1), None),
    ("ruff", "body", (0, 13, -5), None),
    ("head", "body", (0, 14.5, -7), None),
    ("eyes", "head", (0, 15.5, -12.5), None),
    ("brow_l", "head", (1.8, 17, -12.7), None), ("brow_r", "head", (-1.8, 17, -12.7), None),
    ("jaw", "head", (0, 11.5, -12.5), None),
    ("ear_l", "head", (2.5, 17.5, -9.5), (0, 0, -12)),
    ("ear_r", "head", (-2.5, 17.5, -9.5), (0, 0, 12)),
    ("leg_fl", "body", (2, 9.5, -4), None), ("paw_fl", "leg_fl", (2, 4.5, -4.5), None),
    ("leg_fr", "body", (-2, 9.5, -4), None), ("paw_fr", "leg_fr", (-2, 4.5, -4.5), None),
    ("leg_bl", "body", (2, 10, 5), None), ("paw_bl", "leg_bl", (2, 5.5, 6), None),
    ("leg_br", "body", (-2, 10, 5), None), ("paw_br", "leg_br", (-2, 5.5, 6), None),
    ("tail", "body", (0, 13.5, 8), (18, 0, 0)),
    ("tail_fire", "tail", (0, 13.5, 13), None),
]
def plane(origin, size, face, key, mirror=False):
    x, y, w, h = PLANES[key]
    return {"origin": list(origin), "size": list(size), "uv": {face: {"uv": [x + w, y] if mirror else [x, y], "uv_size": [-w if mirror else w, h]}}}

def geometry():
    extra = {
        "eyes": [plane((-3, 14.5, -12.6), (6, 2, 0), "north", "eyes")],
        "brow_l": [plane((0.3, 16.5, -12.7), (3, 1, 0), "north", "brow")], "brow_r": [plane((-3.3, 16.5, -12.7), (3, 1, 0), "north", "brow")],
        "spine": [plane((0, 14.2, -6), (0, 5, 14), "east", "spine"), plane((0, 14.2, -6), (0, 5, 14), "west", "spine", True)],
        "tail_fire": [plane((0, 9.5, 12), (0, 9, 12), "east", "tail_v"), plane((0, 9.5, 12), (0, 9, 12), "west", "tail_v", True),
                      plane((-3.5, 13.5, 12), (7, 0, 12), "up", "tail_h"), plane((-3.5, 13.5, 12), (7, 0, 12), "down", "tail_h")],
    }
    out = []
    for name, parent, pivot, rot in BONES:
        b = {"name": name, "pivot": list(pivot)}
        if parent: b["parent"] = parent
        if rot: b["rotation"] = list(rot)
        cubes = []
        for k, (bone, o, s, m) in CUBES.items():
            if bone != name: continue
            c = {"origin": list(o), "size": list(s), "uv": list(UV[k])}
            if m: c["mirror"] = True
            cubes.append(c)
        cubes += extra.get(name, [])
        if cubes: b["cubes"] = cubes
        out.append(b)
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {
        "identifier": "geometry.mcrpg.spirit_wolf", "texture_width": W, "texture_height": H,
        "visible_bounds_width": 2.5, "visible_bounds_height": 2.5, "visible_bounds_offset": [0, 0.8, 0]}, "bones": out}]}

# ------------------------------------------------------------------ texture
def fur(S, key, size, base=.5, under=.0):
    """The Goblin's blended fill in the ghost-blue ramp. On the body (under > 0) a chunky darker saddle over the back
    whose lower edge steps down in 2 px blocks, and a pale belly: shapes, not speckle."""
    for f, rect in box_faces(*UV[key], *size).items():
        seed = f"wolf:{key}:{f}"
        def shape(x, y, w, h, f=f, seed=seed):
            if not under: return 0
            if f == "up": return -.28
            if f == "down": return .25
            step = (x // 2) * 2                                    # the saddle's edge moves in 2 px steps
            edge = round(h * (.34 + .1 * noise(step, 0, 3, seed + "e")))
            return -.26 if y < edge else .2 if y >= h - 2 else 0
        blend(S, rect, FUR, seed, f, base=base, spread=.3, extra=shape)

def flame(S, key, frame, shape):
    """A sheet of spirit-fire: shape(fx, fy) -> how far inside the flame (<= 0 outside, 1 = core). Partial alpha glows."""
    x0, y0, w, h = PLANES[key]
    for y in range(h):
        for x in range(w):
            fx, fy = (x + .5) / w, (y + .5) / h
            v = shape(fx, fy, frame, x, y)
            if v <= 0: continue
            c = FIRE[min(len(FIRE) - 1, int(v * (len(FIRE) - .01)))]
            S.put(x0 + x, y0 + y, c, 60 if v > .6 else 110)

def tail_v(fx, fy, f, x, y):
    # fx 0 at the tail tip end, 1 far behind; fy 0 at the top. A plume: widest near the tail, licking upward
    reach = 1 - fx
    up = .5 - .12 * fx                                       # the plume rises a little as it trails
    wob = .16 * noise(x + f * 5.3, y * 1.4 - f * 2.1, 2, "tailv")
    half = .46 * reach ** .7 + wob
    return 1 - abs(fy - up) / max(half, .01) if half > .05 else 0

def tail_h(fx, fy, f, x, y):
    reach = 1 - fy
    wob = .14 * noise(x * 1.3 - f * 3.1, y + f * 4.7, 2, "tailh")
    half = .48 * reach ** .8 + wob
    return 1 - abs(fx - .5) / max(half, .01) if half > .05 else 0

def spine(fx, fy, f, x, y):
    # small flames standing along the back, taller over the shoulders; fy 0 at the top
    tongue = .5 + .5 * math.sin((fx * 3.0 + f * .33) * math.pi * 2)
    height = (.5 + .42 * tongue) * (1.08 - .3 * fx) + .1 * noise(x, y + f * 3, 2, "spine")
    v = (1 - fy) - (1 - height)
    return 0 if v < 0 else min(1, .25 + (fy - (1 - height)) / max(height, .01) * .9)

def paint(frame):
    S = Sheet(W, H)
    for k, (_, _, s, _) in CUBES.items():
        if k in SHARE: continue
        base = {"ruff": .6, "skull": .58, "snout": .66, "jaw": .62, "ear_l": .5, "tail": .55}.get(k, .52)
        fur(S, k, s, base, under=.22 if k in ("chest", "hind") else 0)
    # ruff: shaggy, ragged bottom edge on every side face (alpha cut), paler tips
    for f, (x0, y0, w, h) in box_faces(*UV["ruff"], *CUBES["ruff"][2]).items():
        if f in ("up", "down"): continue
        for x in range(w):                                         # 2 px tufts, long and short in turn
            long = (x // 2 + (1 if f in ("east", "south") else 0)) % 2 == 0
            cut = 1 if long else 3
            for y in range(h - cut, h): S.put(x0 + x, y0 + y, (0, 0, 0), 0)
            if long: S.put(x0 + x, y0 + h - cut - 1, FUR[4])     # the tip of a long tuft catches the light
    # face: a pale muzzle with a dark nose and a mouth line, the forehead darker over the eyes
    x0, y0, w, h = box_faces(*UV["skull"], *CUBES["skull"][2])["north"]
    for x in range(w):
        S.put(x0 + x, y0, FUR[2]); S.put(x0 + x, y0 + h - 1, FUR[5]); S.put(x0 + x, y0 + h - 2, FUR[4])
    for f in ("north", "east", "west", "up"):
        x0, y0, w, h = box_faces(*UV["snout"], *CUBES["snout"][2])[f]
        for x in range(w):
            for y in range(h): S.put(x0 + x, y0 + y, FUR[6] if (f == "north" and y) else FUR[5])
    x0, y0, w, h = box_faces(*UV["snout"], *CUBES["snout"][2])["north"]
    S.put(x0 + 1, y0, DARK[0]); S.put(x0 + 2, y0, DARK[0])         # nose
    for x in range(w): S.put(x0 + x, y0 + h - 1, DARK[1])             # mouth line
    S.put(x0, y0 + h - 1, GLOW[2]); S.put(x0 + w - 1, y0 + h - 1, GLOW[2])   # fangs
    # inside of the mouth glows: the snout's underside and the jaw's top
    for key, f in (("snout", "down"), ("jaw", "up")):
        x0, y0, w, h = box_faces(*UV[key], *CUBES[key][2])[f]
        for y in range(h):
            for x in range(w): S.put(x0 + x, y0 + y, GLOW[0] if (x + y) % 3 else GLOW[1], 50)
    for f in ("north", "east", "west", "south", "down"):
        x0, y0, w, h = box_faces(*UV["jaw"], *CUBES["jaw"][2])[f]
        for x in range(w):
            for y in range(h): S.put(x0 + x, y0 + y, FUR[5])
    # ears: a two-step point, dark inside
    x0, y0, w, h = box_faces(*UV["ear_l"], 3, 2, 1)["north"]
    S.put(x0 + 1, y0, DARK[1]); S.put(x0 + 1, y0 + 1, DARK[1]); S.put(x0 + 2, y0, DARK[2])
    x0, y0, w, h = box_faces(*UV["etip_l"], 2, 1, 1)["north"]
    S.put(x0 + 1, y0, DARK[2])
    # legs fade into fire toward the paws
    for key in ("fpaw_l", "shin_l"):
        for f, (x0, y0, w, h) in box_faces(*UV[key], *CUBES[key][2]).items():
            if f == "up": continue
            for y in range(h):
                g = (y + 1) / h if f != "down" else 1
                if g < .45: continue
                for x in range(w):
                    S.put(x0 + x, y0 + y, mix(FUR[5], GLOW[1], min(1, (g - .45) * 2)), 200 - int(150 * g))
    # flames (the only part that changes between frames)
    flame(S, "tail_v", frame, tail_v); flame(S, "tail_h", frame, tail_h); flame(S, "spine", frame, spine)
    # eyes: 2x2, bright white-cyan with the inner-bottom pixel a deep blue pupil; partial alpha so they glow
    x0, y0, w, h = PLANES["eyes"]
    for ex, pupil in ((0, 1), (4, 0)):
        for dx in (0, 1):
            for dy in (0, 1): S.put(x0 + ex + dx, y0 + dy, "#018085" if (dy == 1 and dx == pupil) else GLOW[2], 70)
    x0, y0, w, h = PLANES["brow"]
    for x in range(w): S.put(x0 + x, y0, DARK[0])
    return S.img

# ------------------------------------------------------------------ animation
G, SN, SP, HW = "variable.gait", "variable.snarl", "variable.spawn", "variable.howl"
gs = lambda phase=0, k=1.0: f"math.sin({G} * {float(k)} + {float(phase)})"
lift = lambda phase: f"math.max(0.0, {gs(phase + 90)})"

def animations():
    LOOP = lambda bones: {"loop": True, "bones": bones}
    sniff, tilt, twitch, yawn = pulse(36, 0, 24), pulse(23, 120, 30), pulse(41, 30, 40), pulse(17, 200, 46)
    idle = {
        "body": {"position": [0, f"{sin(100)} * 0.15", 0], "rotation": [f"{sin(100, 30)} * 0.8 + 3.0 * {sniff}", 0, f"{sin(30)} * 1.4"]},
        "head": {"rotation": [f"{sin(100, -40)} * 2.0 + 16.0 * {sniff} - 18.0 * {yawn}", f"{sin(25, 200)} * 12.0 + {sin(55, 60)} * 6.0",
                              f"{tilt} * 16.0"], "position": [0, f"-0.6 * {sniff}", f"-0.5 * {sniff}"]},
        "jaw": {"rotation": [f"2.0 + {sin(100, -60)} * 1.5 + 34.0 * {yawn}", 0, 0]},
        "ear_l": {"rotation": [f"-8.0 * {yawn}", 0, f"-26.0 * {twitch}"]}, "ear_r": {"rotation": [f"-8.0 * {yawn}", 0, f"{sin(41, 140)} * 2.0"]},
        "ruff": {"position": [0, f"{sin(100, -20)} * 0.12", 0]},
        "leg_fl": {"rotation": [f"{sin(30)} * -1.0", 0, 0]}, "leg_fr": {"rotation": [f"{sin(30)} * 1.0", 0, 0]},
        "tail": {"rotation": [f"{sin(140, 30)} * 4.0", f"{sin(70)} * 12.0", 0]},
        "tail_fire": {"rotation": [f"{sin(140, -10)} * 5.0", f"{sin(70, -45)} * 14.0", 0], "scale": [1, f"1.0 + {sin(380)} * 0.08", f"1.0 + {sin(300, 40)} * 0.1"]},
        "spine": {"scale": [1, f"1.0 + {sin(420)} * 0.12", 1]}}

    # trot: diagonal legs together (front left with back right). Each paw lifts, swings and plants
    walk = {
        "body": {"position": [0, f"{gs(0, 2.0)} * 0.5 - 0.2", 0], "rotation": [f"{gs(90, 2.0)} * 1.6", f"{gs(90)} * 4.0", f"{gs(0)} * 3.0"]},
        "head": {"rotation": [f"{gs(90, 2.0)} * -2.5 + 4.0", f"{gs(90)} * -5.0", f"{gs(0)} * -2.0"], "position": [0, f"{gs(40, 2.0)} * 0.25", 0]},
        "ruff": {"position": [0, f"{gs(-40, 2.0)} * 0.3", 0]},
        "ear_l": {"rotation": [-12, 0, 0]}, "ear_r": {"rotation": [-12, 0, 0]},
        "tail": {"rotation": [f"-28.0 + {gs(-60, 2.0)} * 6.0", f"{gs(30)} * 12.0", 0]},
        "tail_fire": {"rotation": [f"{gs(-110, 2.0)} * 8.0", f"{gs(-30)} * 16.0", 0]},
        "spine": {"rotation": [0, 0, f"{gs(-30)} * 6.0"], "scale": [1, f"1.1 + {sin(520)} * 0.1", 1]}}
    for leg, ph, front in (("fl", 0, True), ("br", 20, False), ("fr", 180, True), ("bl", 200, False)):
        walk[f"leg_{leg}"] = {"rotation": [f"{gs(ph)} * -30.0", 0, 0], "position": [0, f"{lift(ph)} * 0.8", 0]}
        walk[f"paw_{leg}"] = {"rotation": [f"{lift(ph)} * {42.0 if front else -26.0} + {gs(ph)} * {6.0 if front else -8.0}", 0, 0]}

    look = {"head": {"rotation": ["math.clamp(query.target_x_rotation, -30.0, 30.0) * 0.8", "math.clamp(query.target_y_rotation, -45.0, 45.0)", 0]}}

    # hunting: head low, ears pinned, hackles up, the spine fire flares, lips part with a growl tremble
    snarl = {
        "body": {"position": [0, -0.7, 0], "rotation": [4.0, 0, 0]},
        "head": {"rotation": [f"10.0 + {sin(1500)} * 1.2", 0, 0], "position": [0, -0.8, -0.3]},
        "jaw": {"rotation": [f"14.0 + {sin(1900, 30)} * 3.0", 0, 0]},
        "ear_l": {"rotation": [-42, 0, 10]}, "ear_r": {"rotation": [-42, 0, -10]},
        "brow_l": {"rotation": [0, 0, -24], "position": [0, -0.5, 0]}, "brow_r": {"rotation": [0, 0, 24], "position": [0, -0.5, 0]},
        "ruff": {"scale": 1.12, "position": [0, 0.4, 0]},
        "spine": {"scale": [1, f"1.7 + {sin(700)} * 0.15", 1.05]},
        "tail": {"rotation": [-6, 0, 0]}, "tail_fire": {"scale": [1, 1.25, 1.2]},
        "leg_fl": {"rotation": [-8, 0, 0]}, "leg_fr": {"rotation": [-8, 0, 0]}, "paw_fl": {"rotation": [12, 0, 0]}, "paw_fr": {"rotation": [12, 0, 0]}}

    # notice: it spots a target. The head jerks up with a snap of the jaws, then drops into the snarl
    notice = {"animation_length": 0.8, "bones": {
        "head": {"rotation": keys({0: (0, 0, 0), .15: (-24, 0, 0), .3: (-20, 0, 0), .5: (14, 0, 0), .8: (0, 0, 0)})},
        "jaw": {"rotation": keys({0: (0, 0, 0), .15: (36, 0, 0), .28: (36, 0, 0), .34: (0, 0, 0), .5: (20, 0, 0), .8: (0, 0, 0)}, (.34,))},
        "body": {"rotation": keys({0: (0, 0, 0), .15: (-6, 0, 0), .5: (5, 0, 0), .8: (0, 0, 0)}),
                 "position": keys({0: (0, 0, 0), .15: (0, .6, 0), .5: (0, -1, 0), .8: (0, 0, 0)})},
        "ruff": {"scale": keys({0: (1, 1, 1), .3: (1.2, 1.2, 1.2), .8: (1, 1, 1)})},
        "tail": {"rotation": keys({0: (0, 0, 0), .2: (8, 0, 0), .8: (0, 0, 0)})}}}

    # bite: crouch and rear back (tell), lunge with the jaws wide, snap shut on the hit (0.22 s), shake, settle
    HIT = .22
    S = (HIT,)
    bite = {"animation_length": 0.6, "bones": {
        "body": {"rotation": keys({0: (0, 0, 0), .12: (-7, 0, 0), HIT: (9, 0, 0), .3: (7, 0, 3), .38: (6, 0, -3), .6: (0, 0, 0)}, S),
                 "position": keys({0: (0, 0, 0), .12: (0, -1.2, 1.8), HIT: (0, .2, -3.6), .3: (0, 0, -3.2), .6: (0, 0, 0)}, S)},
        "head": {"rotation": keys({0: (0, 0, 0), .12: (-18, 0, 0), HIT: (16, 0, 0), .3: (14, 10, 0), .38: (14, -10, 0), .6: (0, 0, 0)}, S)},
        "jaw": {"rotation": keys({0: (0, 0, 0), .12: (40, 0, 0), .19: (44, 0, 0), HIT: (0, 0, 0), .45: (4, 0, 0), .6: (0, 0, 0)}, S)},
        "ear_l": {"rotation": keys({0: (0, 0, 0), .12: (-45, 0, 0), .45: (-30, 0, 0), .6: (0, 0, 0)})},
        "ear_r": {"rotation": keys({0: (0, 0, 0), .12: (-45, 0, 0), .45: (-30, 0, 0), .6: (0, 0, 0)})},
        "leg_fl": {"rotation": keys({0: (0, 0, 0), .12: (14, 0, 0), HIT: (-46, 0, 0), .35: (-30, 0, 0), .6: (0, 0, 0)}, S)},
        "leg_fr": {"rotation": keys({0: (0, 0, 0), .12: (14, 0, 0), HIT: (-40, 0, 0), .35: (-26, 0, 0), .6: (0, 0, 0)}, S)},
        "paw_fl": {"rotation": keys({0: (0, 0, 0), .12: (20, 0, 0), HIT: (10, 0, 0), .6: (0, 0, 0)}, S)},
        "paw_fr": {"rotation": keys({0: (0, 0, 0), .12: (20, 0, 0), HIT: (10, 0, 0), .6: (0, 0, 0)}, S)},
        "leg_bl": {"rotation": keys({0: (0, 0, 0), .12: (-16, 0, 0), HIT: (22, 0, 0), .6: (0, 0, 0)}, S)},
        "leg_br": {"rotation": keys({0: (0, 0, 0), .12: (-16, 0, 0), HIT: (22, 0, 0), .6: (0, 0, 0)}, S)},
        "tail": {"rotation": keys({0: (0, 0, 0), .12: (4, 0, 0), HIT: (-14, 18, 0), .38: (-8, -14, 0), .6: (0, 0, 0)}, S)},
        "spine": {"scale": keys({0: (1, 1, 1), HIT: (1, 1.8, 1), .6: (1, 1, 1)})}}}

    hurt = {"body": {"rotation": [-6, 6, 7], "position": [0, -.5, 1.2]}, "head": {"rotation": [-16, 14, 10]}, "jaw": {"rotation": [20, 0, 0]},
            "ear_l": {"rotation": [-40, 0, 0]}, "ear_r": {"rotation": [-40, 0, 0]}, "tail": {"rotation": [-20, 0, 0]}}
    # death: the legs fold, the head drops, and the spirit thins away to nothing (scale) as the game tips it over
    die = {"head": {"rotation": [26, 0, 12]}, "jaw": {"rotation": [18, 0, 0]}, "body": {"position": [0, -1.5, 0]},
           "leg_fl": {"rotation": [-40, 0, 0]}, "leg_fr": {"rotation": [-24, 0, 0]}, "leg_bl": {"rotation": [30, 0, 0]}, "leg_br": {"rotation": [18, 0, 0]},
           "paw_fl": {"rotation": [40, 0, 0]}, "paw_fr": {"rotation": [30, 0, 0]}, "ear_l": {"rotation": [-30, 0, 20]}, "ear_r": {"rotation": [-30, 0, -20]},
           "tail": {"rotation": [-40, 0, 0]}, "spine": {"scale": [1, 0.2, 1]},
           "root": {"scale": "math.max(0.001, 1.0 - math.clamp((query.death_ticks - 8.0) / 12.0, 0.0, 1.0))"}}
    # summoned: it rises spinning out of the ground, shakes itself, then lifts its head and howls
    spawn = {"root": {"scale": f"math.max(0.001, {SP})", "position": [0, f"({SP} - 1.0) * 5.0", 0], "rotation": [0, f"(1.0 - {SP}) * 200.0", 0]},
             "body": {"rotation": [0, 0, f"math.sin({T} * 1400.0) * 9.0 * math.clamp(({T} - 0.55) / 0.1, 0.0, 1.0) * math.clamp((0.85 - {T}) / 0.1, 0.0, 1.0)"]},
             "head": {"rotation": [f"-38.0 * {HW}", 0, 0]}, "jaw": {"rotation": [f"26.0 * {HW}", 0, 0]},
             "ear_l": {"rotation": [f"-20.0 * {HW}", 0, 0]}, "ear_r": {"rotation": [f"-20.0 * {HW}", 0, 0]},
             "tail": {"rotation": [f"-10.0 * {HW}", 0, 0]}, "spine": {"scale": [1, f"1.0 + 0.8 * {HW}", 1]}}
    names = {"idle": LOOP(idle), "walk": LOOP(walk), "look": LOOP(look), "snarl": LOOP(snarl), "notice": notice, "bite": bite,
             "hurt": LOOP(hurt), "die": LOOP(die), "spawn": LOOP(spawn)}
    return {"format_version": "1.8.0", "animations": {f"animation.mcrpg_{SID}.{k}": v for k, v in names.items()}}

C = f"controller.animation.mcrpg_{SID}."
CONTROLLER = {"format_version": "1.10.0", "animation_controllers": {
    C + "attack": {"initial_state": "default", "states": {
        "default": {"transitions": [{"biting": "variable.attack_time > 0.0"}], "blend_transition": 0.05},
        "biting": {"animations": ["bite"], "transitions": [{"default": "query.all_animations_finished"}], "blend_transition": 0.1}}},
    C + "notice": {"initial_state": "calm", "states": {
        "calm": {"transitions": [{"noticing": "query.has_target"}], "blend_transition": 0.1},
        "noticing": {"animations": ["notice"], "blend_transition": 0.15,
                     "transitions": [{"hunting": "query.all_animations_finished || variable.attack_time > 0.0"}]},
        "hunting": {"transitions": [{"calm": "!query.has_target"}], "blend_transition": 0.3}}}}}

CLIENT = {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
    "identifier": ID, "materials": {"default": "entity_emissive_alpha"},
    "textures": {f"f{i}": f"textures/entity/mcrpg_spirit_wolf_{i}" for i in range(FRAMES)},
    "geometry": {"default": "geometry.mcrpg.spirit_wolf"},
    "animations": {**{n: f"animation.mcrpg_{SID}.{n}" for n in ("idle", "walk", "look", "snarl", "notice", "bite", "hurt", "die", "spawn")},
                   "attack_controller": C + "attack", "notice_controller": C + "notice"},
    "scripts": {
        "initialize": [f"variable.{v} = 0.0;" for v in ("gait", "snarl", "snarl_e", "spawn", "howl")],
        "pre_animation": [
            "variable.gait = query.modified_distance_moved * 40.0;",
            "variable.snarl = query.has_target ? math.min(1.0, variable.snarl + query.delta_time * 3.0) : math.max(0.0, variable.snarl - query.delta_time * 1.5);",
            "variable.snarl_e = variable.snarl * variable.snarl * (3.0 - 2.0 * variable.snarl);",
            f"variable.spawn = math.clamp({T} / 0.6, 0.0, 1.0); variable.spawn = variable.spawn * variable.spawn * (3.0 - 2.0 * variable.spawn);",
            f"variable.howl = math.clamp(({T} - 0.8) / 0.25, 0.0, 1.0) * math.clamp((2.1 - {T}) / 0.4, 0.0, 1.0);"],
        "animate": [{"spawn": f"{T} < 2.2"}, {"idle": "1.0 - variable.snarl_e * 0.6"}, {"walk": "query.modified_move_speed"},
                    {"look": f"{T} > 2.2 ? 1.0 : 0.0"}, {"snarl": "variable.snarl_e"}, "notice_controller", "attack_controller",
                    {"hurt": "math.min(1.0, query.hurt_time * 0.12)"}, {"die": "query.is_alive ? 0.0 : math.min(1.0, query.death_ticks * 0.15)"}]},
    "render_controllers": [f"controller.render.mcrpg_{SID}"],
    "spawn_egg": {"base_color": "#16346a", "overlay_color": "#9adcff"}}}}
RENDER = {"format_version": "1.8.0", "render_controllers": {f"controller.render.mcrpg_{SID}": {
    "arrays": {"textures": {"Array.frames": [f"Texture.f{i}" for i in range(FRAMES)]}},
    "geometry": "Geometry.default", "materials": [{"*": "Material.default"}],
    "textures": [f"Array.frames[math.mod(math.floor({T} * 8.0), {FRAMES})]"]}}}
TEXTURES = {f"mcrpg_spirit_wolf_{i}": (lambda i=i: paint(i)) for i in range(FRAMES)}
