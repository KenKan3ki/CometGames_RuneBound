"""Runebound phase 5: the Ranger's hawk (mcrpg:hawk). Writes every file of the mob into the add-on's packs:
geometry, texture, client entity, animations, animation controller, render controller, lang lines, BP entity,
spawn rule and loot table. Made with the bedrock-mob skill's recipe (vanilla look, no black outlines, light from the
top-left, a face that shows its mood, animation with weight). Never edit the outputs: change this file and rerun.

    python3 -I make_hawk.py <src root>

The model is built in its gliding pose (body along z, wings out along x); perching is an animation that pitches the
body up and folds the wings. Bedrock geometry: front is -z, the hawk's left is +x.
"""
import json, math, os, random, sys
from pathlib import Path
from PIL import Image

ROOT = Path(sys.argv[1]); BP, RP = ROOT / "behavior_pack", ROOT / "resource_pack"
ID = "mcrpg:hawk"
TAME_ITEMS = ["minecraft:rabbit", "minecraft:chicken"]

def dump(p, o):
    p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2) + "\n")
def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

# ============================================================================ palettes (dark -> light)
BROWN = ["#2e1c10", "#4a2e18", "#6a4424", "#8a5c32", "#a87842"]        # back, wings, cap
CREAM = ["#a88c62", "#c6aa7e", "#dcc69c", "#ece0c0", "#f8f0dc"]        # chest, belly, underwing
RUST = ["#5e1e10", "#86301a", "#ac4624", "#c86234", "#de8452"]         # tail
BEAK = ["#9a741c", "#c89a28", "#e6bc40", "#f6d870"]                    # cere and legs
HOOK = ["#24242a", "#3c3c44", "#5c5c66"]
LEATHER = ["#3a2516", "#523621", "#6b482c"]
BRASS = "#d0ae48"
EYE, PUPIL, EYE_ALPHA = (255, 176, 40), (70, 30, 8), 110

# ============================================================================ geometry
def cube(origin, size, uv, inflate=None, mirror=False):
    c = {"origin": origin, "size": size, "uv": uv}
    if inflate: c["inflate"] = inflate
    if mirror: c["mirror"] = True
    return c

UV = {  # box-UV top-left; footprint 2*(d+w) x (d+h) of the floored size
    "body": (0, 0),      # 5x5x8   -> 26 x 13
    "head": (26, 0),     # 4x4x4   -> 16 x 8
    "brow": (42, 0),     # 4x1x2   -> 12 x 3
    "beak": (42, 4),     # 2x2x2   -> 8 x 4
    "hook": (50, 4),     # 1x1x1   -> 4 x 2
    "wing": (0, 13),     # 7x1x6   -> 26 x 7
    "tip": (26, 13),     # 5x0x5   -> 20 x 5
    "tail": (0, 20),     # 4x1x6   -> 20 x 7
    "leg": (20, 20),     # 1x3x1   -> 4 x 4
    "foot": (24, 20),    # 2x0x2   -> 8 x 2
    "jess": (32, 20),    # 1x0x1   -> 4 x 1
}
L = lambda k: list(UV[k])
GEO = {"format_version": "1.12.0", "minecraft:geometry": [{
    "description": {"identifier": "geometry.mcrpg.hawk", "texture_width": 64, "texture_height": 64,
                    "visible_bounds_width": 3, "visible_bounds_height": 2, "visible_bounds_offset": [0, 0.5, 0]},
    "bones": [
        {"name": "root", "pivot": [0, 0, 0]},
        {"name": "body", "parent": "root", "pivot": [0, 4, 1],
         "cubes": [cube([-2.5, 3, -4], [5, 5, 8], L("body"))]},
        {"name": "head", "parent": "body", "pivot": [0, 7, -4],
         "cubes": [cube([-2, 5.5, -8], [4, 4, 4.2], L("head"))]},
        {"name": "brow", "parent": "head", "pivot": [0, 8.5, -8],
         "cubes": [cube([-2.25, 8, -8.25], [4.5, 1, 2.5], L("brow"))]},
        {"name": "beak", "parent": "head", "pivot": [0, 7, -8],
         "cubes": [cube([-1, 6, -9.9], [2, 2, 2.1], L("beak")),
                   cube([-0.5, 5, -9.8], [1, 1.5, 1], L("hook"))]},
        {"name": "wing_l", "parent": "body", "pivot": [2.6, 7.5, -1],
         "cubes": [cube([2.6, 7, -3.5], [7, 1, 6], L("wing"))]},
        {"name": "tip_l", "parent": "wing_l", "pivot": [9.6, 7.5, -1],
         "cubes": [cube([9.6, 7.1, -3], [5, 0.8, 5], L("tip"))]},
        {"name": "wing_r", "parent": "body", "pivot": [-2.6, 7.5, -1],
         "cubes": [cube([-9.6, 7, -3.5], [7, 1, 6], L("wing"), mirror=True)]},
        {"name": "tip_r", "parent": "wing_r", "pivot": [-9.6, 7.5, -1],
         "cubes": [cube([-14.6, 7.1, -3], [5, 0.8, 5], L("tip"), mirror=True)]},
        {"name": "tail", "parent": "body", "pivot": [0, 6, 4],
         "cubes": [cube([-2, 5.5, 4], [4, 1, 6], L("tail"))]},
        {"name": "leg_l", "parent": "body", "pivot": [1.2, 3.5, 1],
         "cubes": [cube([0.7, 0.5, 0.5], [1, 3, 1], L("leg")), cube([0.2, 0, -0.6], [2, 0.6, 2], L("foot"))]},
        {"name": "jess", "parent": "leg_l", "pivot": [1.2, 2, 1],
         "cubes": [cube([0.7, 1.6, 0.5], [1, 0.6, 1], L("jess"), inflate=0.2)]},
        {"name": "leg_r", "parent": "body", "pivot": [-1.2, 3.5, 1],
         "cubes": [cube([-1.7, 0.5, 0.5], [1, 3, 1], L("leg"), mirror=True), cube([-2.2, 0, -0.6], [2, 0.6, 2], L("foot"), mirror=True)]},
    ]}]}

# ============================================================================ texture
rng = random.Random(); _G = {}
def _grid(i, j, cell, seed):
    k = (i, j, cell, seed)
    if k not in _G: _G[k] = rng.uniform(-1, 1)
    return _G[k]
def noise(x, y, cell, seed):
    gx, gy = x / cell, y / cell; ix, iy = math.floor(gx), math.floor(gy); fx, fy = gx - ix, gy - iy
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    g = lambda a, b: _grid(a, b, cell, seed)
    return (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy
def faces(u, v, w, h, d):
    return {"up": (u + d, v, w, d), "down": (u + d + w, v, w, d), "east": (u, v + d, d, h), "north": (u + d, v + d, w, h),
            "west": (u + d + w, v + d, d, h), "south": (u + d + w + d, v + d, w, h)}
SEED = {"up": 1, "down": 13, "east": 29, "north": 41, "west": 53, "south": 67}

class Painter:
    def __init__(self): self.img = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); self.px = self.img.load()
    def put(self, x, y, c, a=255):
        c = rgb(c) if isinstance(c, str) else c; self.px[x, y] = tuple(c[:3]) + (a,)
    def fill(self, rect, ramp, seed, base=0.5, spread=0.3, light=None):
        x0, y0, w, h = rect; n = len(ramp)
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                t = base + spread * (0.65 * noise(x, y, 4, seed) + 0.35 * noise(x, y, 2, seed + 7))
                if light: t += light((x - x0 + 0.5) / max(w, 1), (y - y0 + 0.5) / max(h, 1))
                self.put(x, y, ramp[max(0, min(n - 1, int(round(t * (n - 1)))))])
    def box(self, key, size, ramp, seed, only=None, **kw):
        u, v = UV[key]; w, h, d = size
        for name, rect in faces(u, v, w, h, d).items():
            if only and name not in only: continue
            lit = {"up": 0.15, "north": 0.05, "east": -0.04, "west": -0.04, "south": -0.08, "down": -0.2}[name]
            self.fill(rect, ramp, seed + SEED[name], light=lambda fx, fy, lit=lit: lit + 0.1 * (0.5 - fy), **kw)
    def rect(self, key, size, face):
        u, v = UV[key]; return faces(u, v, *size)[face]

def paint():
    rng.seed("mcrpg-hawk-texture"); _G.clear(); P = Painter()
    # ---- body 5x5x8: brown back with feather rows, cream barred chest and belly
    P.box("body", (5, 5, 8), BROWN, 11)
    x0, y0, w, h = P.rect("body", (5, 5, 8), "up")                 # back: rows of feather edges, light every other pixel
    for y in range(y0 + 1, y0 + h, 2):
        for x in range(x0 + ((y - y0) // 2) % 2, x0 + w, 2): P.put(x, y, BROWN[3])
    x0, y0, w, h = P.rect("body", (5, 5, 8), "down")               # belly: cream with a few brown bars
    P.fill((x0, y0, w, h), CREAM, 17, base=0.6, spread=0.2)
    for y in range(y0 + 1, y0 + h - 1, 2):
        for x in range(x0 + ((y - y0) // 2) % 2, x0 + w, 3): P.put(x, y, CREAM[0])
    x0, y0, w, h = P.rect("body", (5, 5, 8), "north")              # chest under the head: cream, two bars
    P.fill((x0, y0, w, h), CREAM, 19, base=0.65, spread=0.15)
    for x in range(x0, x0 + w): P.put(x, y0, BROWN[2])
    for x in (x0 + 1, x0 + 3): P.put(x, y0 + 3, CREAM[0])
    for face in ("east", "west"):                                   # flanks: brown above, cream below
        x0, y0, w, h = P.rect("body", (5, 5, 8), face)
        for x in range(x0, x0 + w):
            for k, y in enumerate(range(y0 + 3, y0 + h)): P.put(x, y, CREAM[2 - k] if (x - x0) % 3 else CREAM[1])
    # ---- head 4x4x4: brown cap, cream throat, dark cheek stripe, glowing eyes on the sides at the front
    P.box("head", (4, 4, 4), BROWN, 21)
    x0, y0, w, h = P.rect("head", (4, 4, 4), "north")
    for x in range(x0, x0 + w):
        P.put(x, y0 + 2, CREAM[2]); P.put(x, y0 + 3, CREAM[3])
    P.put(x0, y0 + 2, BROWN[1]); P.put(x0 + 3, y0 + 2, BROWN[1])     # cheek stripes
    for face, front in (("east", 3), ("west", 0)):                  # the front column of each side face
        x0, y0, w, h = P.rect("head", (4, 4, 4), face)
        P.put(x0 + front, y0 + 1, EYE, EYE_ALPHA)
        P.put(x0 + front + (-1 if front else 1), y0 + 1, PUPIL, EYE_ALPHA)
        for x in range(x0, x0 + w): P.put(x, y0 + 3, CREAM[2])
        P.put(x0 + front, y0 + 2, BROWN[0])
    # ---- brow 4x1x2: a dark ridge that hangs over the eyes (the scowl)
    P.box("brow", (4, 1, 2), BROWN[:3], 31, base=0.35, spread=0.2)
    x0, y0, w, h = P.rect("brow", (4, 1, 2), "north")
    for x in range(x0, x0 + w): P.put(x, y0, BROWN[0])
    # ---- beak: yellow cere, dark hooked tip
    P.box("beak", (2, 2, 2), BEAK, 41, base=0.55, spread=0.2)
    x0, y0, w, h = P.rect("beak", (2, 2, 2), "north")
    P.put(x0, y0 + 1, HOOK[2]); P.put(x0 + 1, y0 + 1, HOOK[2])
    P.box("hook", (1, 1, 1), HOOK, 43, base=0.4, spread=0.2)
    # ---- wings 7x1x6: brown on top with lighter coverts, cream barred underside, dark trailing edge
    P.box("wing", (7, 1, 6), BROWN, 51)
    x0, y0, w, h = P.rect("wing", (7, 1, 6), "up")
    for x in range(x0, x0 + w):
        P.put(x, y0, BROWN[4] if (x - x0) % 2 == 0 else BROWN[3])   # leading edge, light
        P.put(x, y0 + h - 1, BROWN[0])                               # trailing edge, dark
    for x in range(x0 + 1, x0 + w, 2): P.put(x, y0 + 2, BROWN[3])   # one row of coverts
    x0, y0, w, h = P.rect("wing", (7, 1, 6), "down")
    P.fill((x0, y0, w, h), CREAM, 57, base=0.55, spread=0.2)
    for x in range(x0, x0 + w):
        P.put(x, y0 + h - 1, BROWN[1] if (x - x0) % 2 else BROWN[2])
        if (x - x0) % 2 == 0: P.put(x, y0 + 3, CREAM[0])
    # ---- wing tips 5x0x5: the primaries, split into fingers at the end (transparent notches)
    for face in ("up", "down"):
        x0, y0, w, h = P.rect("tip", (5, 0, 5), face)
        P.fill((x0, y0, w, h), BROWN if face == "up" else CREAM, 61 + (face == "down"), base=0.45 if face == "up" else 0.5)
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                f = x - x0 if face == "up" else w - 1 - (x - x0)       # distance out along the wing
                if f >= 3 and (y - y0) % 2 == 1: P.px[x, y] = (0, 0, 0, 0)   # gaps between the fingers
                elif face == "up" and f >= 3: P.put(x, y, BROWN[0] if f == 4 else BROWN[1])
                elif face == "down" and f >= 3: P.put(x, y, BROWN[1] if f == 4 else CREAM[1])
    # ---- tail 4x1x6: rust with a dark band near the end and a cream tip
    P.box("tail", (4, 1, 6), RUST, 71)
    for face in ("up", "down"):
        x0, y0, w, h = P.rect("tail", (4, 1, 6), face)
        for x in range(x0, x0 + w):
            P.put(x, y0 + h - 2, RUST[0]); P.put(x, y0 + h - 1, CREAM[3])
            if face == "up": P.put(x, y0, RUST[4] if (x - x0) % 2 else RUST[3])
    for face in ("east", "west", "south"):
        x0, y0, w, h = P.rect("tail", (4, 1, 6), face)
        for x in range(x0, x0 + w): P.put(x, y0, RUST[1])
    # ---- legs and feet: yellow, dark talons; leather jess with a brass ring
    P.box("leg", (1, 3, 1), BEAK, 81, base=0.5, spread=0.2)
    lx, ly, lw, lh = P.rect("leg", (1, 3, 1), "north")
    P.put(lx, ly, BROWN[2])                                          # feathered "trousers" at the top
    for face in ("up", "down", "north", "east", "west", "south"):
        x0, y0, w, h = P.rect("foot", (2, 0, 2), face)
        for y in range(y0, y0 + max(h, 1)):
            for x in range(x0, x0 + max(w, 1)): P.put(x, y, BEAK[1])
    x0, y0, w, h = P.rect("foot", (2, 0, 2), "up")
    P.put(x0, y0, HOOK[0]); P.put(x0 + 1, y0, HOOK[0])              # talon tips at the front
    for face in ("up", "down", "north", "east", "west", "south"):
        x0, y0, w, h = P.rect("jess", (1, 0, 1), face)
        for y in range(y0, y0 + max(h, 1)):
            for x in range(x0, x0 + max(w, 1)): P.put(x, y, LEATHER[2] if face != "north" else BRASS)
    return P.img

# ============================================================================ animations
# Perched: body pitched up, head level, wings folded down along the flanks with the hands swept back over the tail.
PERCH = {
    "body": {"rotation": [-52, 0, 0], "position": [0, 1, 0]},
    "head": {"rotation": [52, 0, 0]},
    # folded: each wing rolls on its own length (top side out), sweeps back along the flank and folds narrower;
    # its shoulder moves down and forward so the wing covers the middle of the flank (John's mark-up, Dec 23),
    # and the tips cross over the tail
    "wing_l": {"rotation": [90, -84, 0], "position": [0.6, -2, -3], "scale": [0.8, 1, 0.8]}, "tip_l": {"rotation": [0, -20, 0]},
    "wing_r": {"rotation": [90, 84, 0], "position": [-0.6, -2, -3], "scale": [0.8, 1, 0.8]}, "tip_r": {"rotation": [0, 20, 0]},
    "tail": {"rotation": [-14, 0, 0]},
    "leg_l": {"rotation": [52, 0, 0]}, "leg_r": {"rotation": [52, 0, 0]},
}
def add(*poses):
    out = {}
    for p in poses:
        for bone, ch in p.items():
            o = out.setdefault(bone, {})
            for k, v in ch.items(): o[k] = v if k not in o else [f"({a}) + ({b})" for a, b in zip(o[k], v)]
    return out

T = "query.life_time"
habit = lambda speed, phase, sharp=30: f"math.pow(math.max(0.0, math.sin({T} * {speed} + {phase})), {sharp})"
ANIM = {"format_version": "1.8.0", "animations": {
    # Perched idle: breathing, quick hawk head snaps (it looks one way, holds, looks the other), a tail flick and
    # now and then a wing shuffle (wings lift a little and settle).
    "animation.mcrpg_hawk.perch": {"loop": True, "bones": add(PERCH, {
        "body": {"position": [0, f"math.sin({T} * 140) * 0.12", 0], "rotation": [f"math.sin({T} * 140) * 1.2", 0, 0]},
        "head": {"rotation": [f"{habit(23, 40)} * -10", f"({habit(31, 0, 8)} - {habit(31, 180, 8)}) * 55", f"{habit(23, 40)} * 8"]},
        "tail": {"rotation": [f"{habit(47, 90)} * -16", 0, 0]},
        "wing_l": {"rotation": [0, f"{habit(17, 200, 20)} * 25", 0]},
        "wing_r": {"rotation": [0, f"{habit(17, 200, 20)} * -25", 0]},
    })},
    # Flight: body level, legs tucked back, wings beat with the hands lagging behind the arms; a long glide between
    # bursts of beats (beats fade out with the glide weight), the tail fans and steers.
    "animation.mcrpg_hawk.fly": {"loop": True, "bones": {
        "body": {"rotation": [f"6 + math.sin({T} * 720) * 3 * variable.beat", 0, f"math.sin({T} * 40) * 6"],
                 "position": [0, f"math.sin({T} * 720 - 60) * 0.6 * variable.beat", 0]},
        "head": {"rotation": ["-6", f"math.sin({T} * 40) * -5", f"math.sin({T} * 40) * -6"]},
        "wing_l": {"rotation": [0, 0, f"math.sin({T} * 720) * 34 * variable.beat + (1 - variable.beat) * -4"]},
        "wing_r": {"rotation": [0, 0, f"math.sin({T} * 720) * -34 * variable.beat + (1 - variable.beat) * 4"]},
        "tip_l": {"rotation": [0, f"math.sin({T} * 720 - 50) * 14 * variable.beat", f"math.sin({T} * 720 - 70) * 22 * variable.beat"]},
        "tip_r": {"rotation": [0, f"math.sin({T} * 720 - 50) * -14 * variable.beat", f"math.sin({T} * 720 - 70) * -22 * variable.beat"]},
        "tail": {"rotation": [f"math.sin({T} * 720 - 90) * 4 * variable.beat", f"math.sin({T} * 40) * 8", 0],
                 "scale": ["1.15 + (1 - variable.beat) * 0.2", 1, 1]},
        "leg_l": {"rotation": [62, 0, 0]}, "leg_r": {"rotation": [62, 0, 0]},
    }},
    "animation.mcrpg_hawk.look_at_target": {"loop": True, "bones": {
        "head": {"rotation": ["query.target_x_rotation", "query.target_y_rotation", 0]}}},
    # Dive (the melee attack): it folds its wings and drops at the mob talons first, strikes, then beats away.
    # 0.0-0.3 s tuck (the tell), 0.3 strike, then 0.4 s of recovery.
    "animation.mcrpg_hawk.dive": {"animation_length": 0.75, "bones": {
        "body": {"rotation": {"0.0": [0, 0, 0], "0.3": {"post": [28, 0, 0], "lerp_mode": "catmullrom"}, "0.38": [-34, 0, 0],
                              "0.55": {"post": [-14, 0, 0], "lerp_mode": "catmullrom"}, "0.75": [0, 0, 0]},
                 "position": {"0.0": [0, 0, 0], "0.3": [0, -1.5, -1], "0.38": [0, -2, -2.5], "0.75": [0, 0, 0]}},
        "head": {"rotation": {"0.0": [0, 0, 0], "0.3": [-22, 0, 0], "0.38": [20, 0, 0], "0.75": [0, 0, 0]}},
        "wing_l": {"rotation": {"0.0": [0, 0, 0], "0.25": {"post": [0, -35, -62], "lerp_mode": "catmullrom"}, "0.38": [0, -20, -70],
                                "0.5": [0, 0, 40], "0.62": [0, 0, -30], "0.75": [0, 0, 0]}},
        "wing_r": {"rotation": {"0.0": [0, 0, 0], "0.25": {"post": [0, 35, 62], "lerp_mode": "catmullrom"}, "0.38": [0, 20, 70],
                                "0.5": [0, 0, -40], "0.62": [0, 0, 30], "0.75": [0, 0, 0]}},
        "tip_l": {"rotation": {"0.0": [0, 0, 0], "0.25": [0, -60, 0], "0.45": [0, 0, 0]}},
        "tip_r": {"rotation": {"0.0": [0, 0, 0], "0.25": [0, 60, 0], "0.45": [0, 0, 0]}},
        "leg_l": {"rotation": {"0.0": [0, 0, 0], "0.3": [-30, 0, 0], "0.38": [-95, 0, 0], "0.55": [-60, 0, 0], "0.75": [0, 0, 0]}},
        "leg_r": {"rotation": {"0.0": [0, 0, 0], "0.3": [-30, 0, 0], "0.38": [-95, 0, 0], "0.55": [-60, 0, 0], "0.75": [0, 0, 0]}},
        "tail": {"rotation": {"0.0": [0, 0, 0], "0.3": [-15, 0, 0], "0.38": [25, 0, 0], "0.75": [0, 0, 0]}},
    }},
    # Sitting (told to wait): a lower, puffed-up perch with the head drawn in.
    "animation.mcrpg_hawk.sit": {"loop": True, "bones": {
        "root": {"position": [0, -1.5, 0]}, "body": {"rotation": [10, 0, 0], "scale": [1.08, 1.08, 1]},
        "head": {"rotation": [-6, 0, 0], "position": [0, -0.6, 0.4]},
        "leg_l": {"rotation": [-20, 0, 0]}, "leg_r": {"rotation": [-20, 0, 0]}}},
    # Angry (a wild hawk you hit): brow down, beak forward, wings half raised, crest of feathers on the head.
    "animation.mcrpg_hawk.angry": {"loop": True, "bones": {
        "brow": {"rotation": [14, 0, 0], "position": [0, -0.4, 0]},
        "head": {"rotation": [8, 0, 0]}}},
    "animation.mcrpg_hawk.hurt": {"loop": True, "bones": {
        "body": {"rotation": ["query.hurt_time * 1.6", 0, "math.sin(query.hurt_time * 90) * 6"]},
        "head": {"rotation": ["query.hurt_time * -2.2", 0, 0]},
        "wing_l": {"rotation": [0, 0, "query.hurt_time * -3"]}, "wing_r": {"rotation": [0, 0, "query.hurt_time * 3"]}}},
    "animation.mcrpg_hawk.death": {"loop": True, "bones": {
        "wing_l": {"rotation": [0, 0, "math.min(query.death_ticks * 6, 60)"]}, "wing_r": {"rotation": [0, 0, "math.min(query.death_ticks * -6, -60)"]},
        "head": {"rotation": ["math.min(query.death_ticks * 5, 50)", 0, 0]},
        "leg_l": {"rotation": ["math.min(query.death_ticks * -8, -70)", 0, 0]}, "leg_r": {"rotation": ["math.min(query.death_ticks * -8, -70)", 0, 0]}}},
}}

CONTROLLERS = {"format_version": "1.10.0", "animation_controllers": {
    "controller.animation.mcrpg_hawk.attack": {"initial_state": "default", "states": {
        "default": {"transitions": [{"diving": "variable.attack_time > 0"}]},
        "diving": {"animations": ["dive"], "blend_transition": 0.1, "transitions": [{"default": "query.all_animations_finished"}]}}},
}}

CLIENT = {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
    "identifier": ID,
    "materials": {"default": "entity_alphatest", "glow": "entity_emissive_alpha"},
    "textures": {"default": "textures/entity/mcrpg_hawk"},
    "geometry": {"default": "geometry.mcrpg.hawk"},
    "scripts": {
        "initialize": ["variable.beat = 1.0;", "variable.fly = 0.0;"],
        # fly eases in and out so taking off and landing blend; beat fades for glides (6 s cycle, 2 s gliding)
        "pre_animation": [
            "variable.fly = math.lerp(variable.fly, (query.is_on_ground || query.is_sitting) ? 0.0 : 1.0, 0.2);",
            "variable.beat = math.lerp(variable.beat, math.mod(query.life_time, 6.0) < 4.0 ? 1.0 : 0.0, 0.08);"],
        "animate": [{"perch": "1.0 - variable.fly"}, {"fly": "variable.fly"}, {"look_at_target": "!query.is_sitting"},
                    {"sit": "query.is_sitting"}, {"angry": "query.is_angry || query.has_target"},
                    {"hurt": "query.hurt_time > 0"}, {"death": "!query.is_alive"}, "attack_controller"]},
    "animations": {"perch": "animation.mcrpg_hawk.perch", "fly": "animation.mcrpg_hawk.fly",
                   "look_at_target": "animation.mcrpg_hawk.look_at_target", "dive": "animation.mcrpg_hawk.dive",
                   "sit": "animation.mcrpg_hawk.sit", "angry": "animation.mcrpg_hawk.angry",
                   "hurt": "animation.mcrpg_hawk.hurt", "death": "animation.mcrpg_hawk.death",
                   "attack_controller": "controller.animation.mcrpg_hawk.attack"},
    "render_controllers": ["controller.render.mcrpg_hawk"],
    "spawn_egg": {"base_color": "#6a4424", "overlay_color": "#c86234"}}}}

RENDER = {"format_version": "1.8.0", "render_controllers": {"controller.render.mcrpg_hawk": {
    "geometry": "Geometry.default", "textures": ["Texture.default"],
    "materials": [{"*": "Material.default"}, {"head": "Material.glow"}],
    "part_visibility": [{"jess": "query.is_tamed"}]}}}

# ============================================================================ behaviour
ENTITY = {"format_version": "1.21.0", "minecraft:entity": {
    "description": {"identifier": ID, "is_spawnable": True, "is_summonable": True},
    "component_groups": {
        "mcrpg:hawk_wild": {
            "minecraft:tameable": {"probability": 0.25, "tame_items": TAME_ITEMS, "tame_event": {"event": "mcrpg:hawk_tamed", "target": "self"}},
            "minecraft:behavior.random_fly": {"priority": 6, "avoid_damage_blocks": True, "can_land_on_trees": True, "xz_dist": 15, "y_dist": 4,
                                              "y_offset": 0, "speed_multiplier": 1.0},
            "minecraft:despawn": {"despawn_from_distance": {}},
            "minecraft:health": {"value": 10, "max": 10},
            "minecraft:attack": {"damage": 3},
            "minecraft:type_family": {"family": ["hawk", "hawk_wild", "mob"]}},
        "mcrpg:hawk_tame": {
            "minecraft:is_tamed": {},
            "minecraft:health": {"value": 16, "max": 16},
            "minecraft:attack": {"damage": 4},
            "minecraft:sittable": {},
            "minecraft:healable": {"items": [{"item": i, "heal_amount": 4} for i in TAME_ITEMS]},
            "minecraft:behavior.stay_while_sitting": {"priority": 2},
            "minecraft:behavior.owner_hurt_by_target": {"priority": 1},
            "minecraft:behavior.owner_hurt_target": {"priority": 2},
            "minecraft:behavior.teleport_to_owner": {"priority": 1, "filters": {"any_of": [
                {"test": "owner_distance", "operator": ">", "value": 24}]}},
            "minecraft:behavior.follow_owner": {"priority": 5, "speed_multiplier": 1.2, "start_distance": 8, "stop_distance": 3},
            "minecraft:type_family": {"family": ["hawk", "hawk_tame", "mob"]}},
    },
    "components": {
        "minecraft:collision_box": {"width": 0.8, "height": 1.0},
        "minecraft:health": {"value": 10, "max": 10},
        "minecraft:movement": {"value": 0.4},
        "minecraft:flying_speed": {"value": 0.45},
        "minecraft:movement.fly": {}, "minecraft:can_fly": {},
        "minecraft:navigation.fly": {"can_path_from_air": True, "can_path_over_water": True},
        "minecraft:jump.static": {}, "minecraft:physics": {},
        "minecraft:pushable": {"is_pushable": True, "is_pushable_by_piston": True},
        "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0},
        "minecraft:damage_sensor": {"triggers": {"cause": "fall", "deals_damage": "no"}},
        "minecraft:hurt_on_condition": {"damage_conditions": [{"filters": {"test": "in_lava", "subject": "self", "operator": "==", "value": True},
                                                               "cause": "lava", "damage_per_tick": 4}]},
        "minecraft:nameable": {}, "minecraft:leashable": {}, "minecraft:balloonable": {},
        "minecraft:conditional_bandwidth_optimization": {},
        "minecraft:game_event_movement_tracking": {"emit_flap": True},
        "minecraft:loot": {"table": "loot_tables/entities/mcrpg_hawk.json"},
        "minecraft:experience_reward": {"on_death": "query.last_hit_by_player ? Math.Random(1,3) : 0"},
        "minecraft:behavior.float": {"priority": 0},
        "minecraft:behavior.hurt_by_target": {"priority": 1},
        # John's talon strike: 0.9 s with a 0.30 s tell, talons hit at 0.38 s, so the damage lands with them
        "minecraft:behavior.delayed_attack": {"priority": 3, "speed_multiplier": 1.6, "track_target": True, "attack_once": False,
            "require_complete_path": False, "random_stop_interval": 0, "reach_multiplier": 1.4, "attack_duration": 0.9, "hit_delay_pct": 0.42},
        "minecraft:behavior.look_at_player": {"priority": 8, "look_distance": 8},
        "minecraft:behavior.random_look_around": {"priority": 9},
    },
    "events": {
        "minecraft:entity_spawned": {"add": {"component_groups": ["mcrpg:hawk_wild"]}},
        "mcrpg:hawk_tamed": {"remove": {"component_groups": ["mcrpg:hawk_wild"]}, "add": {"component_groups": ["mcrpg:hawk_tame"]}},
    }}}

SPAWN = {"format_version": "1.8.0", "minecraft:spawn_rules": {
    "description": {"identifier": ID, "population_control": "animal"},
    "conditions": [{
        "minecraft:spawns_on_surface": {}, "minecraft:brightness_filter": {"min": 7, "max": 15, "adjust_for_weather": False},
        "minecraft:weight": {"default": 4}, "minecraft:herd": {"min_size": 1, "max_size": 1},
        "minecraft:biome_filter": {"any_of": [{"test": "has_biome_tag", "value": "mountains"}, {"test": "has_biome_tag", "value": "extreme_hills"},
                                              {"test": "has_biome_tag", "value": "taiga"}, {"test": "has_biome_tag", "value": "savanna"}]}}]}}

LOOT = {"pools": [{"rolls": 1, "entries": [{"type": "item", "name": "minecraft:feather", "weight": 1,
                                             "functions": [{"function": "set_count", "count": {"min": 1, "max": 3}},
                                                           {"function": "looting_enchant", "count": {"min": 0, "max": 1}}]}]}]}

LANG = {"entity.mcrpg:hawk.name": "Hawk", "item.spawn_egg.entity.mcrpg:hawk.name": "Hawk Spawn Egg",
        "action.interact.mcrpg_hawk_tame": "Tame"}

def write_lang():
    for lang in ("en_US", "en_GB"):
        p = RP / "texts" / f"{lang}.lang"
        lines = [l for l in (p.read_text().splitlines() if p.exists() else []) if l and not any(l.startswith(k + "=") for k in LANG)]
        lines += [f"{k}={v}" for k, v in LANG.items()]
        p.parent.mkdir(parents=True, exist_ok=True); p.write_text("\n".join(lines) + "\n")
    lj = RP / "texts" / "languages.json"
    dump(lj, sorted(set((json.loads(lj.read_text()) if lj.exists() else []) + ["en_US", "en_GB"])))

if __name__ == "__main__":
    # the client side is John's own model now (art/john_rp); this script keeps the behaviour, spawn rule and loot
    import install_john_rp; install_john_rp.install(RP.parent, ("hawk",))
    write_lang()
    dump(BP / "entities/mcrpg_hawk.json", ENTITY)
    dump(BP / "spawn_rules/mcrpg_hawk.json", SPAWN)
    dump(BP / "loot_tables/entities/mcrpg_hawk.json", LOOT)
    print("hawk: geometry, texture, client entity, animations, controller, render controller, lang, entity, spawn rule, loot")
