"""Runebound phase 5: the Summoner's minions. Writes every file of three summoned mobs and the wisp's bolt:
  mcrpg:spirit_wolf  (Summon Spirit Wolf)  a ghostly blue wolf with a flame tail; fast melee
  mcrpg:wisp         (Summon Wisp)         a glowing orb in a cup of leaves; floats and shoots bolts
  mcrpg:stone_golem  (Stone Golem, Hold)   a two-block mossy golem; slow, heavy slams
  mcrpg:wisp_bolt    the wisp's projectile
Made with the bedrock-mob skill's recipe (vanilla look, light from the top-left, a face that shows its mood, glowing
eyes on the emissive material, animation with weight). Never edit the outputs: change this file and rerun.

    python3 -I make_minions.py <src root>

Minions are tamed to their Summoner by script the tick they spawn (engine/summons.js), so every owner behaviour
(follow, defend, attack what you hit) is the game's own. They are never spawned naturally and drop nothing.
Bedrock geometry: front is -z, the mob's left is +x."""
import json, math, random, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
import install_john_rp
import minion_wolf, minion_wisp, minion_golem

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
def dump(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2) + "\n")
def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def cube(origin, size, uv, inflate=None, mirror=False):
    c = {"origin": origin, "size": size, "uv": uv}
    if inflate: c["inflate"] = inflate
    if mirror: c["mirror"] = True
    return c
def plane(origin, size, face, u, v, w, h):
    """a zero-depth part with one textured face (no z-fighting)"""
    return {"origin": origin, "size": size, "uv": {face: {"uv": [u, v], "uv_size": [w, h]}}}

# ---------------------------------------------------------------- texture helpers (as in make_hawk.py)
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
LIT = {"up": 0.15, "north": 0.05, "east": -0.04, "west": -0.04, "south": -0.08, "down": -0.2}
class Painter:
    def __init__(self, uv, w=64, h=64): self.uv = uv; self.img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); self.px = self.img.load()
    def put(self, x, y, c, a=255):
        c = rgb(c) if isinstance(c, str) else c; self.px[x, y] = tuple(c[:3]) + (a,)
    def fill(self, rect, ramp, seed, base=0.5, spread=0.3, light=None, alpha=255):
        x0, y0, w, h = rect; n = len(ramp)
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                t = base + spread * (0.65 * noise(x, y, 4, seed) + 0.35 * noise(x, y, 2, seed + 7))
                if light: t += light((x - x0 + 0.5) / max(w, 1), (y - y0 + 0.5) / max(h, 1))
                self.put(x, y, ramp[max(0, min(n - 1, int(round(t * (n - 1)))))], alpha)
    def box(self, key, size, ramp, seed, only=None, **kw):
        u, v = self.uv[key]; w, h, d = size
        for name, rect in faces(u, v, w, h, d).items():
            if only and name not in only: continue
            self.fill(rect, ramp, seed + SEED[name], light=lambda fx, fy, lit=LIT[name]: lit + 0.1 * (0.5 - fy), **kw)
    def rect(self, key, size, face): u, v = self.uv[key]; return faces(u, v, *size)[face]
def add(*poses):
    out = {}
    for p in poses:
        for bone, ch in p.items():
            o = out.setdefault(bone, {})
            for k, v in ch.items(): o[k] = v if k not in o else [f"({a}) + ({b})" for a, b in zip(o[k], v)]
    return out
T = "query.life_time"
habit = lambda speed, phase, sharp=30: f"math.pow(math.max(0.0, math.sin({T} * {speed} + {phase})), {sharp})"
SPAWN_IN = f"math.clamp({T} / 0.6, 0, 1)"          # 0 -> 1 over the first 0.6 s: summoned minions grow in

# ================================================================ SPIRIT WOLF
WOLF_UV = {"body": (0, 0), "mane": (32, 0), "head": (0, 16), "snout": (22, 16), "ear": (34, 16), "leg": (40, 16),
           "tail": (0, 26), "flame": (16, 34)}
SPIRIT = ["#163a6e", "#1f5b96", "#3a8ccc", "#6cc0ec", "#b8eaff"]
SPIRIT_DARK = ["#0b1d3c", "#123060", "#1a447e"]
FLAME = ["#2a9ad8", "#5cd0f4", "#a8f0ff", "#ecffff"]
WOLF_GEO = {"format_version": "1.12.0", "minecraft:geometry": [{
    "description": {"identifier": "geometry.mcrpg.spirit_wolf", "texture_width": 64, "texture_height": 64,
                    "visible_bounds_width": 2, "visible_bounds_height": 2, "visible_bounds_offset": [0, 0.7, 0]},
    "bones": [
        {"name": "root", "pivot": [0, 0, 0]},
        {"name": "body", "parent": "root", "pivot": [0, 10, 0], "cubes": [cube([-3, 7, -5], [6, 6, 10], list(WOLF_UV["body"]))]},
        {"name": "mane", "parent": "body", "pivot": [0, 10, -4], "cubes": [cube([-3.5, 6.5, -6], [7, 7, 3], list(WOLF_UV["mane"]))]},
        {"name": "head", "parent": "body", "pivot": [0, 11, -6], "cubes": [
            cube([-3, 9, -11], [6, 5, 5], list(WOLF_UV["head"])), cube([-1.5, 9, -14], [3, 3, 3], list(WOLF_UV["snout"]))]},
        {"name": "ear_l", "parent": "head", "pivot": [2, 14, -8.5], "cubes": [cube([1, 14, -9], [2, 2, 1], list(WOLF_UV["ear"]))]},
        {"name": "ear_r", "parent": "head", "pivot": [-2, 14, -8.5], "cubes": [cube([-3, 14, -9], [2, 2, 1], list(WOLF_UV["ear"]), mirror=True)]},
        {"name": "leg_fl", "parent": "body", "pivot": [1.8, 7, -3.5], "cubes": [cube([0.8, 0, -4.5], [2, 7, 2], list(WOLF_UV["leg"]))]},
        {"name": "leg_fr", "parent": "body", "pivot": [-1.8, 7, -3.5], "cubes": [cube([-2.8, 0, -4.5], [2, 7, 2], list(WOLF_UV["leg"]), mirror=True)]},
        {"name": "leg_bl", "parent": "body", "pivot": [1.8, 7, 3.5], "cubes": [cube([0.8, 0, 2.5], [2, 7, 2], list(WOLF_UV["leg"]))]},
        {"name": "leg_br", "parent": "body", "pivot": [-1.8, 7, 3.5], "cubes": [cube([-2.8, 0, 2.5], [2, 7, 2], list(WOLF_UV["leg"]), mirror=True)]},
        {"name": "tail", "parent": "body", "pivot": [0, 12, 5], "rotation": [-25, 0, 0],
         "cubes": [cube([-1, 11, 5], [2, 2, 6], list(WOLF_UV["tail"]))]},
        {"name": "flame", "parent": "tail", "pivot": [0, 12, 8],
         "cubes": [plane([0, 10, 6], [0, 6, 8], "east", 16, 34, 8, 6), plane([0, 10, 6], [0, 6, 8], "west", 16, 34, 8, 6)]},
    ]}]}
def paint_wolf():
    rng.seed("mcrpg-spirit-wolf"); _G.clear(); P = Painter(WOLF_UV)
    P.box("body", (6, 6, 10), SPIRIT, 11)
    x0, y0, w, h = P.rect("body", (6, 6, 10), "up")                 # dark stripes across the back
    for y in range(y0 + 1, y0 + h, 3):
        for x in range(x0, x0 + w): P.put(x, y, SPIRIT_DARK[2])
    for face in ("east", "west"):                                    # flank stripes, pale belly
        x0, y0, w, h = P.rect("body", (6, 6, 10), face)
        for x in range(x0 + 1, x0 + w, 3):
            for y in range(y0, y0 + 3): P.put(x, y, SPIRIT_DARK[2])
        for x in range(x0, x0 + w): P.put(x, y0 + h - 1, SPIRIT[4])
    P.box("mane", (7, 7, 3), SPIRIT[1:], 21, base=0.6)
    P.box("head", (6, 5, 5), SPIRIT, 31)
    x0, y0, w, h = P.rect("head", (6, 5, 5), "north")               # face: glowing eyes under a dark brow
    for x in range(x0, x0 + w): P.put(x, y0, SPIRIT_DARK[1])
    for ex in (x0 + 1, x0 + 4):
        P.put(ex, y0 + 1, SPIRIT_DARK[0]); P.put(ex, y0 + 2, "#e8fdff", 60)
    P.box("snout", (3, 3, 3), SPIRIT[1:], 41, base=0.55)
    x0, y0, w, h = P.rect("snout", (3, 3, 3), "north")
    P.put(x0 + 1, y0, SPIRIT_DARK[0])                                # nose
    for x in range(x0, x0 + w): P.put(x, y0 + 2, "#e8fdff")         # fangs
    P.box("ear", (2, 2, 1), SPIRIT[2:], 51)
    P.box("leg", (2, 7, 2), SPIRIT, 61)
    for face in ("north", "east", "west", "south"):                  # glowing paws
        x0, y0, w, h = P.rect("leg", (2, 7, 2), face)
        for x in range(x0, x0 + w): P.put(x, y0 + h - 1, FLAME[2], 80)
    P.box("tail", (2, 2, 6), SPIRIT[1:], 71)
    x0, y0, w, h = 16, 34, 8, 6                                      # the flame: ragged tongues, partial alpha so it glows
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            f = (x - x0) / (w - 1); top = (y - y0) / (h - 1)       # f: 0 at the tail, 1 at the far end
            half = 1.0 - f ** 0.8 + 0.18 * noise(x, y, 2, 91)        # tongues taper to ragged points
            if abs(top - 0.5) * 2 <= half:
                core = abs(top - 0.5) * 2 < half * 0.45
                c = FLAME[3] if core and f < 0.5 else FLAME[2] if core else FLAME[1] if f < 0.7 else FLAME[0]
                P.put(x, y, c, 170 if core else 100)
    return P.img
WOLF_ANIM = {"format_version": "1.8.0", "animations": {
    "animation.mcrpg_spirit_wolf.idle": {"loop": True, "bones": {
        "body": {"position": [0, f"math.sin({T} * 100) * 0.15", 0]},
        "head": {"rotation": [f"{habit(19, 60)} * -12", f"{habit(27, 0, 10)} * 25 - {habit(27, 180, 10)} * 25", 0]},
        "ear_l": {"rotation": [0, 0, f"{habit(41, 30, 40)} * -30"]}, "ear_r": {"rotation": [0, 0, f"{habit(37, 120, 40)} * 30"]},
        "tail": {"rotation": [f"math.sin({T} * 160) * 6", f"math.sin({T} * 80) * 14", 0]},
        "flame": {"scale": [1, f"1 + math.sin({T} * 900) * 0.12", f"1 + math.sin({T} * 700 + 40) * 0.18"]}}},
    "animation.mcrpg_spirit_wolf.walk": {"loop": True, "bones": {
        "leg_fl": {"rotation": ["math.cos(query.anim_time * 760) * 40 * query.modified_move_speed", 0, 0]},
        "leg_br": {"rotation": ["math.cos(query.anim_time * 760) * 40 * query.modified_move_speed", 0, 0]},
        "leg_fr": {"rotation": ["math.cos(query.anim_time * 760 + 180) * 40 * query.modified_move_speed", 0, 0]},
        "leg_bl": {"rotation": ["math.cos(query.anim_time * 760 + 180) * 40 * query.modified_move_speed", 0, 0]},
        "body": {"rotation": ["math.sin(query.anim_time * 1520) * 2 * query.modified_move_speed", 0, 0]},
        "tail": {"rotation": [f"query.modified_move_speed * 30", 0, 0]}}},
    "animation.mcrpg_spirit_wolf.look_at_target": {"loop": True, "bones": {
        "head": {"rotation": ["query.target_x_rotation", "query.target_y_rotation", 0]}}},
    # Bite: a crouch (the tell), a lunge with the head, a snap back.
    "animation.mcrpg_spirit_wolf.bite": {"animation_length": 0.5, "bones": {
        "body": {"rotation": {"0.0": [0, 0, 0], "0.15": [8, 0, 0], "0.25": [-10, 0, 0], "0.5": [0, 0, 0]},
                 "position": {"0.0": [0, 0, 0], "0.15": [0, -1.2, 1.5], "0.25": [0, 0.4, -3.5], "0.5": [0, 0, 0]}},
        "head": {"rotation": {"0.0": [0, 0, 0], "0.15": [-25, 0, 0], "0.25": [35, 0, 0], "0.5": [0, 0, 0]}},
        "leg_fl": {"rotation": {"0.0": [0, 0, 0], "0.15": [20, 0, 0], "0.25": [-45, 0, 0], "0.5": [0, 0, 0]}},
        "leg_fr": {"rotation": {"0.0": [0, 0, 0], "0.15": [20, 0, 0], "0.25": [-45, 0, 0], "0.5": [0, 0, 0]}},
        "ear_l": {"rotation": {"0.0": [0, 0, 0], "0.15": [-40, 0, 0], "0.5": [0, 0, 0]}},
        "ear_r": {"rotation": {"0.0": [0, 0, 0], "0.15": [-40, 0, 0], "0.5": [0, 0, 0]}}}},
    "animation.mcrpg_spirit_wolf.angry": {"loop": True, "bones": {
        "ear_l": {"rotation": [-35, 0, 0]}, "ear_r": {"rotation": [-35, 0, 0]}, "head": {"position": [0, -0.6, 0]},
        "flame": {"scale": [1, 1.3, 1.3]}}},
    # Summoned: it rises out of the ground in a swirl, growing from nothing.
    "animation.mcrpg_spirit_wolf.spawn": {"loop": True, "bones": {
        "root": {"scale": SPAWN_IN, "position": [0, f"({SPAWN_IN} - 1) * 6", 0], "rotation": [0, f"(1 - {SPAWN_IN}) * 180", 0]}}},
    "animation.mcrpg_spirit_wolf.hurt": {"loop": True, "bones": {
        "body": {"rotation": [0, 0, "math.sin(query.hurt_time * 90) * 6"]}, "head": {"rotation": ["query.hurt_time * -2", 0, 0]}}},
    "animation.mcrpg_spirit_wolf.death": {"loop": True, "bones": {
        "root": {"scale": "math.max(0, 1 - query.death_ticks / 15)", "position": [0, "query.death_ticks * 0.3", 0]}}},
}}

# ================================================================ WISP
WISP_UV = {"core": (0, 0), "leaf": (16, 0), "ring": (0, 8)}
CORE_RAMP_NOTE = "bright centre, deeper green edge"
LEAF = ["#1a3a14", "#2d5e22", "#4f9a3a", "#7cc85a", "#b8f08f"]
CORE = ["#3fd28a", "#7af0b4", "#c8ffe0", "#ffffff"]
def leaf_bone(name, yaw):
    return {"name": name, "parent": "shell", "pivot": [0, 6, 0], "rotation": [0, yaw, 0],
            "cubes": [plane([-2, 6, -6], [4, 0, 4], "up", 16, 0, 4, 4), plane([-2, 6, -6], [4, 0, 4], "down", 20, 0, 4, 4)]}
WISP_GEO = {"format_version": "1.12.0", "minecraft:geometry": [{
    "description": {"identifier": "geometry.mcrpg.wisp", "texture_width": 64, "texture_height": 64,
                    "visible_bounds_width": 1.5, "visible_bounds_height": 1.5, "visible_bounds_offset": [0, 0.5, 0]},
    "bones": [
        {"name": "root", "pivot": [0, 0, 0]},
        {"name": "float", "parent": "root", "pivot": [0, 7, 0]},
        {"name": "core", "parent": "float", "pivot": [0, 8, 0], "cubes": [cube([-2, 6, -2], [4, 4, 4], list(WISP_UV["core"]))]},
        {"name": "shell", "parent": "float", "pivot": [0, 6, 0]},
        {"name": "leaf_n", "parent": "shell", "pivot": [0, 6, -2],
         "cubes": [plane([-2, 6, -6], [4, 0, 4], "up", 16, 0, 4, 4), plane([-2, 6, -6], [4, 0, 4], "down", 20, 0, 4, 4)]},
        {"name": "leaf_s", "parent": "shell", "pivot": [0, 6, 2],
         "cubes": [plane([-2, 6, 2], [4, 0, 4], "up", 16, 0, 4, 4), plane([-2, 6, 2], [4, 0, 4], "down", 20, 0, 4, 4)]},
        {"name": "leaf_e", "parent": "shell", "pivot": [2, 6, 0],
         "cubes": [plane([2, 6, -2], [4, 0, 4], "up", 16, 0, 4, 4), plane([2, 6, -2], [4, 0, 4], "down", 20, 0, 4, 4)]},
        {"name": "leaf_w", "parent": "shell", "pivot": [-2, 6, 0],
         "cubes": [plane([-6, 6, -2], [4, 0, 4], "up", 16, 0, 4, 4), plane([-6, 6, -2], [4, 0, 4], "down", 20, 0, 4, 4)]},
        {"name": "stem", "parent": "shell", "pivot": [0, 6, 0], "cubes": [cube([-0.5, 3, -0.5], [1, 3, 1], [24, 0])]},
    ]}]}
def paint_wisp():
    rng.seed("mcrpg-wisp"); _G.clear(); P = Painter(WISP_UV)
    for face, (x0, y0, w, h) in faces(*WISP_UV["core"], 4, 4, 4).items():
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                d = max(abs(x - x0 - 1.5), abs(y - y0 - 1.5))          # 0.5 in the middle, 1.5 at the edge
                P.put(x, y, CORE[3] if d < 1 else CORE[1] if (x + y) % 2 else CORE[2], 150 if d < 1 else 200)
    x0, y0, w, h = P.rect("core", (4, 4, 4), "north")               # a little face: two dark eyes
    P.put(x0 + 1, y0 + 1, "#14523a", 230); P.put(x0 + 2, y0 + 1, "#14523a", 230)
    P.put(x0 + 1, y0 + 2, CORE[3], 200); P.put(x0 + 2, y0 + 2, CORE[3], 200)
    for x0, seed in ((16, 21), (20, 23)):                           # leaf top and bottom: veined, a pointed tip
        for y in range(4):
            for x in range(4):
                if y == 3 and x in (0, 3): continue                  # rounded corners at the outer end
                t = 0.55 + 0.25 * noise(x0 + x, y, 2, seed) - (0.2 if seed == 23 else 0)
                P.put(x0 + x, y, LEAF[max(0, min(4, int(round(t * 4))))])
            P.put(x0 + 1, y, LEAF[1]) if y < 3 else None
    for y in range(3):                                               # stem
        for x in range(24, 28): P.put(x, y, LEAF[1])
    return P.img
WISP_ANIM = {"format_version": "1.8.0", "animations": {
    "animation.mcrpg_wisp.idle": {"loop": True, "bones": {
        "float": {"position": [0, f"math.sin({T} * 120) * 0.8", 0], "rotation": [0, f"{T} * 30", 0]},
        "core": {"scale": f"1 + math.sin({T} * 300) * 0.06"},
        # the leaves cup the core: each is lifted about 50 degrees (this pose lives here, not in the geometry, so the
        # opening and the breathing add up the same way in the game and in the previews)
        "leaf_n": {"rotation": [f"-50 - math.sin({T} * 120) * 8", 0, 0]}, "leaf_s": {"rotation": [f"50 + math.sin({T} * 120) * 8", 0, 0]},
        "leaf_e": {"rotation": [0, 0, f"-50 - math.sin({T} * 120) * 8"]}, "leaf_w": {"rotation": [0, 0, f"50 + math.sin({T} * 120) * 8"]}}},
    # Shooting: the leaves flare open, the core pulses bright, then everything settles.
    "animation.mcrpg_wisp.shoot": {"animation_length": 0.6, "bones": {
        "core": {"scale": {"0.0": 1, "0.25": 1.35, "0.35": 0.9, "0.6": 1}},
        "leaf_n": {"rotation": {"0.0": [0, 0, 0], "0.25": [25, 0, 0], "0.6": [0, 0, 0]}},
        "leaf_s": {"rotation": {"0.0": [0, 0, 0], "0.25": [-25, 0, 0], "0.6": [0, 0, 0]}},
        "leaf_e": {"rotation": {"0.0": [0, 0, 0], "0.25": [0, 0, 25], "0.6": [0, 0, 0]}},
        "leaf_w": {"rotation": {"0.0": [0, 0, 0], "0.25": [0, 0, -25], "0.6": [0, 0, 0]}}}},
    "animation.mcrpg_wisp.angry": {"loop": True, "bones": {"float": {"rotation": [0, f"{T} * 120", 0]}}},
    "animation.mcrpg_wisp.spawn": {"loop": True, "bones": {"root": {"scale": SPAWN_IN, "rotation": [0, f"(1 - {SPAWN_IN}) * 360", 0]}}},
    "animation.mcrpg_wisp.hurt": {"loop": True, "bones": {"core": {"scale": "1 + query.hurt_time * 0.04"}}},
    "animation.mcrpg_wisp.death": {"loop": True, "bones": {"root": {"scale": "math.max(0, 1 - query.death_ticks / 12)"}}},
}}
BOLT_GEO = {"format_version": "1.12.0", "minecraft:geometry": [{
    "description": {"identifier": "geometry.mcrpg.wisp_bolt", "texture_width": 16, "texture_height": 16,
                    "visible_bounds_width": 1, "visible_bounds_height": 1, "visible_bounds_offset": [0, 0, 0]},
    "bones": [{"name": "bolt", "pivot": [0, 0, 0], "cubes": [cube([-1, -1, -1], [2, 2, 2], [0, 0]), cube([-1.5, -1.5, -1.5], [3, 3, 3], [0, 4], inflate=0.1)]}]}]}
def paint_bolt():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = img.load()
    for y in range(4):
        for x in range(8): px[x, y] = rgb(CORE[3 if (x + y) % 3 else 2]) + (230,)
    for y in range(4, 10):
        for x in range(12): px[x, y] = rgb(CORE[1]) + (70,)
    return img
BOLT_ANIM = {"format_version": "1.8.0", "animations": {"animation.mcrpg_wisp_bolt.spin": {"loop": True, "bones": {
    "bolt": {"rotation": [f"{T} * 720", f"{T} * 540", 0]}}}}}

# ================================================================ STONE GOLEM
GOLEM_UV = {"body": (0, 0), "head": (40, 0), "arm": (0, 18), "leg": (18, 18), "brow": (40, 12), "moss": (0, 40)}
STONE = ["#2e2c30", "#4a4950", "#6f6e77", "#8f8e98", "#b3b2bc"]
MOSS = ["#1d3a12", "#2d5e22", "#4f8a34", "#78b048"]
GLOW = "#9cff7a"
GOLEM_GEO = {"format_version": "1.12.0", "minecraft:geometry": [{
    "description": {"identifier": "geometry.mcrpg.stone_golem", "texture_width": 64, "texture_height": 64,
                    "visible_bounds_width": 3, "visible_bounds_height": 3, "visible_bounds_offset": [0, 1.2, 0]},
    "bones": [
        {"name": "root", "pivot": [0, 0, 0]},
        {"name": "body", "parent": "root", "pivot": [0, 12, 0], "cubes": [cube([-6, 12, -4], [12, 10, 8], list(GOLEM_UV["body"]))]},
        {"name": "moss", "parent": "body", "pivot": [0, 22, 0], "cubes": [cube([-6.2, 21.9, -4.2], [12.4, 1, 8.4], list(GOLEM_UV["moss"]))]},
        {"name": "head", "parent": "body", "pivot": [0, 21, -3], "cubes": [cube([-3, 20, -7], [6, 6, 6], list(GOLEM_UV["head"]))]},
        {"name": "brow", "parent": "head", "pivot": [0, 24.5, -7], "cubes": [cube([-3.4, 24, -7.5], [6.8, 1.5, 2], list(GOLEM_UV["brow"]))]},
        {"name": "arm_l", "parent": "body", "pivot": [8, 20, 0], "cubes": [cube([6, 4, -2.5], [4, 17, 5], list(GOLEM_UV["arm"]))]},
        {"name": "arm_r", "parent": "body", "pivot": [-8, 20, 0], "cubes": [cube([-10, 4, -2.5], [4, 17, 5], list(GOLEM_UV["arm"]), mirror=True)]},
        {"name": "leg_l", "parent": "root", "pivot": [3, 12, 0], "cubes": [cube([1, 0, -2.5], [4, 12, 5], list(GOLEM_UV["leg"]))]},
        {"name": "leg_r", "parent": "root", "pivot": [-3, 12, 0], "cubes": [cube([-5, 0, -2.5], [4, 12, 5], list(GOLEM_UV["leg"]), mirror=True)]},
    ]}]}
def paint_golem():
    rng.seed("mcrpg-stone-golem"); _G.clear(); P = Painter(GOLEM_UV)
    for key, size, seed in (("body", (12, 10, 8), 11), ("head", (6, 6, 6), 21), ("arm", (4, 17, 5), 31), ("leg", (4, 12, 5), 41)):
        P.box(key, size, STONE, seed)
        for face in ("north", "east", "west", "south"):              # cracks and block seams
            x0, y0, w, h = P.rect(key, size, face)
            for y in range(y0 + 3, y0 + h, 5):
                for x in range(x0, x0 + w): P.put(x, y, STONE[0]) if (x + y) % 4 else None
    for face in ("up",):                                             # moss on top of the shoulders and head
        for key, size in (("body", (12, 10, 8)), ("head", (6, 6, 6)), ("arm", (4, 17, 5))):
            P.fill(P.rect(key, size, face), MOSS, 51, base=0.6)
    for key, size in (("body", (12, 10, 8)), ("head", (6, 6, 6)), ("arm", (4, 17, 5))):   # moss dripping down the sides
        for face in ("north", "east", "west", "south"):
            x0, y0, w, h = P.rect(key, size, face)
            for x in range(x0, x0 + w):
                drip = 1 + int(2.5 * (noise(x, y0, 2, 61) + 1))
                for y in range(y0, min(y0 + h, y0 + drip)): P.put(x, y, MOSS[1 + (y - y0 == 0)])
    P.box("moss", (12, 1, 8), MOSS, 71, base=0.55)
    x0, y0, w, h = P.rect("head", (6, 6, 6), "north")               # face: deep-set glowing eyes, a crack for a mouth
    for ex in (x0 + 1, x0 + 4):
        P.put(ex, y0 + 2, GLOW, 60); P.put(ex, y0 + 3, STONE[0])
    for x in range(x0 + 2, x0 + 4): P.put(x, y0 + 4, STONE[0])
    P.box("brow", (7, 1, 2), STONE[:4], 81, base=0.4)
    for face in ("north", "east", "west", "south"):                  # glowing rune on the chest and fists
        pass
    x0, y0, w, h = P.rect("body", (12, 10, 8), "north")
    for (dx, dy) in ((5, 4), (6, 4), (5, 5), (6, 5), (4, 6), (7, 6), (5, 7), (6, 7)): P.put(x0 + dx, y0 + dy, GLOW, 60)
    return P.img
GOLEM_ANIM = {"format_version": "1.8.0", "animations": {
    "animation.mcrpg_stone_golem.idle": {"loop": True, "bones": {
        "body": {"rotation": [f"math.sin({T} * 60) * 1.5", 0, 0], "position": [0, f"math.sin({T} * 60) * 0.2", 0]},
        "head": {"rotation": [0, f"{habit(13, 40, 12)} * 30 - {habit(13, 220, 12)} * 30", 0]},
        "arm_l": {"rotation": [f"math.sin({T} * 60 + 30) * 3", 0, -4]}, "arm_r": {"rotation": [f"math.sin({T} * 60 + 30) * 3", 0, 4]}}},
    "animation.mcrpg_stone_golem.walk": {"loop": True, "bones": {
        "leg_l": {"rotation": ["math.cos(query.anim_time * 300) * 28 * query.modified_move_speed", 0, 0]},
        "leg_r": {"rotation": ["math.cos(query.anim_time * 300 + 180) * 28 * query.modified_move_speed", 0, 0]},
        "arm_l": {"rotation": ["math.cos(query.anim_time * 300 + 180) * 22 * query.modified_move_speed", 0, 0]},
        "arm_r": {"rotation": ["math.cos(query.anim_time * 300) * 22 * query.modified_move_speed", 0, 0]},
        "body": {"rotation": [0, 0, "math.sin(query.anim_time * 300) * 3 * query.modified_move_speed"],
                 "position": [0, "math.abs(math.sin(query.anim_time * 300)) * 0.6 * query.modified_move_speed", 0]}}},
    "animation.mcrpg_stone_golem.look_at_target": {"loop": True, "bones": {
        "head": {"rotation": ["query.target_x_rotation * 0.6", "query.target_y_rotation * 0.6", 0]}}},
    # Slam: both fists rise over the head (a long tell), then smash down; the body follows the blow.
    "animation.mcrpg_stone_golem.slam": {"animation_length": 1.0, "bones": {
        "arm_l": {"rotation": {"0.0": [0, 0, 0], "0.45": {"post": [-160, 0, 12], "lerp_mode": "catmullrom"}, "0.55": [-30, 0, 0],
                               "0.7": [-20, 0, 0], "1.0": [0, 0, 0]}},
        "arm_r": {"rotation": {"0.0": [0, 0, 0], "0.45": {"post": [-160, 0, -12], "lerp_mode": "catmullrom"}, "0.55": [-30, 0, 0],
                               "0.7": [-20, 0, 0], "1.0": [0, 0, 0]}},
        "body": {"rotation": {"0.0": [0, 0, 0], "0.45": [-10, 0, 0], "0.55": [18, 0, 0], "0.8": [10, 0, 0], "1.0": [0, 0, 0]},
                 "position": {"0.0": [0, 0, 0], "0.55": [0, -1.5, -1], "1.0": [0, 0, 0]}},
        "head": {"rotation": {"0.0": [0, 0, 0], "0.45": [-15, 0, 0], "0.55": [10, 0, 0], "1.0": [0, 0, 0]}}}},
    "animation.mcrpg_stone_golem.angry": {"loop": True, "bones": {"brow": {"rotation": [18, 0, 0], "position": [0, -0.5, 0]}}},
    # Summoned: it climbs out of the ground.
    "animation.mcrpg_stone_golem.spawn": {"loop": True, "bones": {
        "root": {"position": [0, f"(math.clamp({T} / 1.2, 0, 1) - 1) * 26", 0]},
        "arm_l": {"rotation": [f"(1 - math.clamp({T} / 1.2, 0, 1)) * -150", 0, 0]},
        "arm_r": {"rotation": [f"(1 - math.clamp({T} / 1.2, 0, 1)) * -150", 0, 0]}}},
    "animation.mcrpg_stone_golem.hurt": {"loop": True, "bones": {"body": {"rotation": [0, 0, "math.sin(query.hurt_time * 90) * 2"]}}},
    "animation.mcrpg_stone_golem.death": {"loop": True, "bones": {
        "root": {"position": [0, "-math.min(query.death_ticks * 1.2, 24)", 0]},
        "body": {"rotation": ["math.min(query.death_ticks * 2, 30)", 0, 0]}}},
}}

# ================================================================ client files, behaviour, all mobs
def client(mid, name, anims, idle, walk, attack_anim, spawn_egg, glow_bones, extra_animate=None):
    sid = mid.split(":")[1]
    ctrl = f"controller.animation.mcrpg_{sid}.attack"
    animate = [{"spawn": f"{T} < 1.4"}, {idle: "1.0"}]
    if walk: animate.append({walk: "query.modified_move_speed > 0.05"})
    animate += [e for e in [{"look_at_target": "1.0"}, {"angry": "query.has_target"}, {"hurt": "query.hurt_time > 0"},
                            {"death": "!query.is_alive"}] if next(iter(e)) in anims] + ["attack_controller"]
    return {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
        "identifier": mid,
        "materials": {"default": "entity_alphatest", "glow": "entity_emissive_alpha"},
        "textures": {"default": f"textures/entity/mcrpg_{sid}"},
        "geometry": {"default": f"geometry.mcrpg.{sid}"},
        "scripts": {"animate": animate},
        "animations": {**{k: f"animation.mcrpg_{sid}.{k}" for k in anims}, "attack_controller": ctrl},
        "render_controllers": [f"controller.render.mcrpg_{sid}"],
        "spawn_egg": spawn_egg}}}, \
        {"format_version": "1.10.0", "animation_controllers": {ctrl: {"initial_state": "default", "states": {
            "default": {"transitions": [{"attacking": "variable.attack_time > 0"}]},
            "attacking": {"animations": [attack_anim], "blend_transition": 0.1, "transitions": [{"default": "query.all_animations_finished"}]}}}}}, \
        {"format_version": "1.8.0", "render_controllers": {f"controller.render.mcrpg_{sid}": {
            "geometry": "Geometry.default", "textures": ["Texture.default"],
            "materials": [{"*": "Material.default"}] + [{b: "Material.glow"} for b in glow_bones]}}}

def minion_entity(mid, health, attack, speed, combat, extra=None, flies=False, arrive=0):
    fam = ["mcrpg_minion", mid.split(":")[1], "mob"]
    comps = {
        "minecraft:type_family": {"family": fam},
        "minecraft:health": {"value": health, "max": health},
        "minecraft:collision_box": extra.pop("box") if extra and "box" in extra else {"width": 0.6, "height": 0.8},
        "minecraft:movement": {"value": speed},
        "minecraft:jump.static": {}, "minecraft:physics": {}, "minecraft:pushable": {"is_pushable": True, "is_pushable_by_piston": True},
        "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0},
        "minecraft:damage_sensor": {"triggers": [{"cause": "fall", "deals_damage": "no"},
            # never hurt by their own Summoner, by other minions, or by fire (they're conjured)
            {"on_damage": {"filters": {"any_of": [{"test": "is_family", "subject": "other", "value": "mcrpg_minion"},
                                                  {"test": "is_owner", "subject": "other", "value": True}]}}, "deals_damage": "no"}]},
        "minecraft:tameable": {"probability": 0, "tame_event": {"event": "mcrpg:bound", "target": "self"}},
        "minecraft:nameable": {}, "minecraft:conditional_bandwidth_optimization": {},
        "minecraft:behavior.float": {"priority": 0},
        "minecraft:behavior.look_at_player": {"priority": 9, "look_distance": 8},
        "minecraft:behavior.random_look_around": {"priority": 10},
    }
    if attack: comps["minecraft:attack"] = {"damage": attack}
    if flies:
        comps.update({"minecraft:movement.fly": {}, "minecraft:can_fly": {}, "minecraft:flying_speed": {"value": 0.25},
                      "minecraft:navigation.fly": {"can_path_from_air": True, "can_path_over_water": True}})
    else:
        comps.update({"minecraft:movement.basic": {}, "minecraft:navigation.walk": {"can_path_over_water": True, "avoid_damage_blocks": True}})
    bound = {
        "minecraft:is_tamed": {},
        "minecraft:behavior.owner_hurt_by_target": {"priority": 1},
        "minecraft:behavior.owner_hurt_target": {"priority": 2},
        "minecraft:behavior.hurt_by_target": {"priority": 2},
        "minecraft:behavior.nearest_attackable_target": {"priority": 3, "must_see": True, "reselect_targets": True, "within_radius": 12,
            "entity_types": [{"filters": {"all_of": [{"test": "is_family", "subject": "other", "value": "monster"}]}, "max_dist": 12}]},
        "minecraft:behavior.teleport_to_owner": {"priority": 1, "filters": {"any_of": [{"test": "owner_distance", "operator": ">", "value": 20}]}},
        "minecraft:behavior.follow_owner": {"priority": 6, "speed_multiplier": 1.2, "start_distance": 6, "stop_distance": 2}}
    if extra: comps.update(extra)
    # While its summon animation plays (John's models: wolf 2.5 s, golem 2.94 s, wisp 1.6 s) it stands still and can't
    # attack; the fighting group comes when the timer ends.
    arriving = {"minecraft:movement": {"value": 0},
                "minecraft:timer": {"looping": False, "time": arrive, "time_down_event": {"event": "mcrpg:arrived", "target": "self"}}}
    if flies: arriving["minecraft:flying_speed"] = {"value": 0}
    # Removing mcrpg:arriving removes its movement component outright (the base value doesn't come back), so the minion
    # could never walk again: the speed is given back by a group of its own when it arrives (John, Dec 23: "they stay at one spot")
    moving = {"minecraft:movement": {"value": speed}}
    if flies: moving["minecraft:flying_speed"] = {"value": 0.25}
    return {"format_version": "1.21.0", "minecraft:entity": {
        "description": {"identifier": mid, "is_spawnable": False, "is_summonable": True},
        "component_groups": {"mcrpg:bound": bound, "mcrpg:fighting": combat, "mcrpg:arriving": arriving, "mcrpg:moving": moving},
        "components": comps,
        "events": {"minecraft:entity_spawned": {"add": {"component_groups": ["mcrpg:arriving"]}},
                   "mcrpg:arrived": {"remove": {"component_groups": ["mcrpg:arriving"]}, "add": {"component_groups": ["mcrpg:fighting", "mcrpg:moving"]}},
                   "mcrpg:bound": {"add": {"component_groups": ["mcrpg:bound"]}}}}}

MOBS = {
    # 0.12.0 remake (bedrock-mob skill recipe): the whole client side lives in minion_wolf.py
    "spirit_wolf": dict(name="Spirit Wolf", mod=minion_wolf,
        entity=minion_entity("mcrpg:spirit_wolf", 16, 4, 0.33,
            {"minecraft:behavior.melee_attack": {"priority": 4, "speed_multiplier": 1.4, "track_target": True}},
            extra={"box": {"width": 1.0, "height": 1.4}}, arrive=2.5)),
    # 0.12.0 remake: the whole client side lives in minion_wisp.py. The charge triggers give the bud its bloom before
    # each shot (query.is_charged), like the Scorchmaw's fireball.
    "wisp": dict(name="Wisp", mod=minion_wisp,
        entity=minion_entity("mcrpg:wisp", 10, 0, 0.3,
            {"minecraft:behavior.ranged_attack": {"priority": 4, "attack_interval_min": 1.2, "attack_interval_max": 1.8, "attack_radius": 12,
                                                  "speed_multiplier": 1.0, "charge_charged_trigger": 0.5, "charge_shoot_trigger": 1.15},
             "minecraft:shooter": {"def": "mcrpg:wisp_bolt"}},
            extra={"box": {"width": 0.7, "height": 1.2}, "minecraft:behavior.random_hover": {"priority": 8, "xz_dist": 4, "y_dist": 2,
                   "y_offset": -1, "interval": 1, "hover_height": [1, 3]}}, flies=True, arrive=1.6)),
    # 0.12.0 remake: the whole client side lives in minion_golem.py. Ravager-style delayed attack, so the damage
    # lands when the fists hit (0.62 s into the 1.3 s slam).
    "stone_golem": dict(name="Stone Golem", mod=minion_golem,
        entity=minion_entity("mcrpg:stone_golem", 60, 10, 0.22,
            {"minecraft:behavior.delayed_attack": {"priority": 4, "speed_multiplier": 1.0, "track_target": True, "attack_once": False,
                "require_complete_path": False, "random_stop_interval": 0, "reach_multiplier": 1.6,
                "attack_duration": 1.3, "hit_delay_pct": 0.48},   # fists land at 0.62 s in John's slam
             "minecraft:knockback_resistance": {"value": 1.0}},
            extra={"box": {"width": 1.6, "height": 2.2}}, arrive=2.94)),
}
BOLT_ENTITY = {"format_version": "1.21.0", "minecraft:entity": {
    "description": {"identifier": "mcrpg:wisp_bolt", "is_spawnable": False, "is_summonable": True},
    "components": {
        "minecraft:collision_box": {"width": 0.25, "height": 0.25},
        "minecraft:projectile": {"on_hit": {"impact_damage": {"damage": 3, "knockback": True, "destroy_on_hit": True},
                                             "remove_on_hit": {}, "particle_on_hit": {"particle_type": "villagerHappy", "num_particles": 6}},
                                  "power": 1.2, "gravity": 0.0, "inertia": 1.0, "liquid_inertia": 1.0, "uncertainty_base": 1,
                                  "uncertainty_multiplier": 0, "anchor": 1, "offset": [0, -0.1, 0], "reflect_on_hurt": False,
                                  "homing": False}   # Dec 24: homing bolts never flew right in game (John: "the wisps bullet doesn't work"),
        "minecraft:physics": {}, "minecraft:pushable": {"is_pushable": False, "is_pushable_by_piston": False},
        "minecraft:despawn": {"despawn_from_distance": {}}}}}
BOLT_CLIENT = {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
    "identifier": "mcrpg:wisp_bolt", "materials": {"default": "entity_emissive_alpha"},
    "textures": {"default": "textures/entity/mcrpg_wisp_bolt"}, "geometry": {"default": "geometry.mcrpg.wisp_bolt"},
    "scripts": {"animate": ["spin"]}, "animations": {"spin": "animation.mcrpg_wisp_bolt.spin"},
    "render_controllers": ["controller.render.default"]}}}

def write(root):
    BP, RP = root / "behavior_pack", root / "resource_pack"
    lang = {}
    for sid, m in MOBS.items():
        lang[f"entity.mcrpg:{sid}.name"] = m["name"]; lang[f"item.spawn_egg.entity.mcrpg:{sid}.name"] = f"{m['name']} Spawn Egg"
        dump(BP / f"entities/mcrpg_{sid}.json", m["entity"])
        if sid in install_john_rp.MOBS: continue   # John's own client files, installed below
        if "mod" in m:   # a remade minion: its module has every client file
            mod = m["mod"]
            dump(RP / f"models/entity/mcrpg_{sid}.geo.json", mod.geometry())
            (RP / "textures/entity").mkdir(parents=True, exist_ok=True)
            for old in (RP / "textures/entity").glob(f"mcrpg_{sid}*.png"): old.unlink()
            for name, fn in mod.TEXTURES.items(): fn().save(RP / f"textures/entity/{name}.png")
            dump(RP / f"entity/mcrpg_{sid}.entity.json", mod.CLIENT)
            dump(RP / f"animations/mcrpg_{sid}.animation.json", mod.animations())
            dump(RP / f"animation_controllers/mcrpg_{sid}.animation_controllers.json", mod.CONTROLLER)
            dump(RP / f"render_controllers/mcrpg_{sid}.render_controllers.json", mod.RENDER)
            continue
        dump(RP / f"models/entity/mcrpg_{sid}.geo.json", m["geo"])
        (RP / "textures/entity").mkdir(parents=True, exist_ok=True); m["paint"]().save(RP / f"textures/entity/mcrpg_{sid}.png")
        anims = [k.split(".")[-1] for k in m["anim"]["animations"]]
        cl, ctrl, rc = client(f"mcrpg:{sid}", m["name"], anims, m["idle"], m["walk"], m["attack"], m["egg"], m["glow"])
        dump(RP / f"entity/mcrpg_{sid}.entity.json", cl)
        dump(RP / f"animations/mcrpg_{sid}.animation.json", m["anim"])
        dump(RP / f"animation_controllers/mcrpg_{sid}.animation_controllers.json", ctrl)
        dump(RP / f"render_controllers/mcrpg_{sid}.render_controllers.json", rc)
        dump(BP / f"entities/mcrpg_{sid}.json", m["entity"])
        lang[f"entity.mcrpg:{sid}.name"] = m["name"]; lang[f"item.spawn_egg.entity.mcrpg:{sid}.name"] = f"{m['name']} Spawn Egg"
    install_john_rp.install(root)
    dump(RP / "models/entity/mcrpg_wisp_bolt.geo.json", BOLT_GEO); paint_bolt().save(RP / "textures/entity/mcrpg_wisp_bolt.png")
    dump(RP / "entity/mcrpg_wisp_bolt.entity.json", BOLT_CLIENT); dump(RP / "animations/mcrpg_wisp_bolt.animation.json", BOLT_ANIM)
    dump(BP / "entities/mcrpg_wisp_bolt.json", BOLT_ENTITY)
    lang["entity.mcrpg:wisp_bolt.name"] = "Wisp Bolt"
    for lg in ("en_US", "en_GB"):
        p = RP / "texts" / f"{lg}.lang"
        lines = [l for l in (p.read_text().splitlines() if p.exists() else []) if l and not any(l.startswith(k + "=") for k in lang)]
        p.write_text("\n".join(lines + [f"{k}={v}" for k, v in lang.items()]) + "\n")
    print("minions:", ", ".join(MOBS), "+ wisp_bolt")

if __name__ == "__main__" and ROOT:
    write(ROOT)
