"""Shared helpers for the Summoner's minions (remade 0.12.0 with the bedrock-mob skill's recipe, the Scorchmaw build as
the standard): box-UV shelf packing, smooth seeded noise, ramp painting lit from the top left, Molang helpers and
eased keyframes. Each minion lives in its own minion_<name>.py; make_minions.py writes them all."""
import json, math, random
from PIL import Image

def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): a, b = rgb(a) if isinstance(a, str) else a, rgb(b) if isinstance(b, str) else b; return tuple(round(x + (y - x) * t) for x, y in zip(a, b))

# ---------------------------------------------------------------- noise (smooth value noise, seeded by name)
_cache = {}
def _g(i, j, cell, seed):
    k = (i, j, cell, seed)
    if k not in _cache: _cache[k] = random.Random(f"{seed}:{i}:{j}:{cell}").uniform(-1, 1)
    return _cache[k]
def noise(x, y, cell, seed):
    gx, gy = x / cell, y / cell; ix, iy = math.floor(gx), math.floor(gy); fx, fy = gx - ix, gy - iy
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    g = lambda a, b: _g(a, b, cell, seed)
    return (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy

# ---------------------------------------------------------------- box UV
def box_faces(u, v, w, h, d):
    """Bedrock box UV of a cube of size (w, h, d) placed at (u, v): face -> (x, y, w, h) on the sheet."""
    return {"up": (u + d, v, w, d), "down": (u + d + w, v, w, d), "east": (u, v + d, d, h), "north": (u + d, v + d, w, h),
            "west": (u + d + w, v + d, d, h), "south": (u + d + w + d, v + d, w, h)}
def foot(size):
    w, h, d = (math.ceil(s) for s in size); return 2 * (w + d), h + d
def pack(parts, W, H, reserved=()):
    """Shelf-pack every part's box UV. parts: {key: size}. reserved: [(x, y, w, h)] kept free (planes, frames)."""
    uv, x, y, row = {}, 0, 0, 0
    for k in sorted(parts, key=lambda k: (-foot(parts[k])[1], k)):
        w, h = foot(parts[k])
        while True:
            if x + w > W: x, y, row = 0, y + row, 0
            hit = any(x < rx + rw and rx < x + w and y < ry + rh and ry < y + h for rx, ry, rw, rh in reserved)
            if not hit: break
            x += 1
        uv[k] = (x, y); x += w; row = max(row, h)
        assert y + h <= H, f"texture sheet full at {k}"
    return uv

LIGHT = {"up": .18, "north": .05, "east": 0, "west": -.02, "south": -.06, "down": -.22}
class Sheet:
    def __init__(self, W, H): self.img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); self.px = self.img.load()
    def put(self, x, y, c, a=255): self.px[x, y] = (rgb(c) if isinstance(c, str) else tuple(c[:3])) + (a,)
    def get(self, x, y): return self.px[x, y]
    def ramp(self, ramp, t): n = len(ramp); return ramp[max(0, min(n - 1, round(t * (n - 1))))]

# ---------------------------------------------------------------- Molang and keyframes
T = "query.life_time"
def sin(speed, phase=0, t=T): return f"math.sin({t} * {float(speed)} + {float(phase)})"
def pulse(speed, phase, sharp, t=T): return f"math.pow(math.max(0.0, {sin(speed, phase, t)}), {float(sharp)})"
def keys(table, sharp=()):
    """Smooth (catmullrom) keyframes; times listed in `sharp` keep a hard corner (impacts)."""
    out = {}
    for t, v in sorted(table.items()):
        v = list(v) if isinstance(v, (tuple, list)) else v
        out[f"{t:.2f}"] = v if t in sharp else {"post": v, "lerp_mode": "catmullrom"}
    return out

def dump(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2) + "\n")


# ------------------------------------------------------------------ depth (after "they're pretty flat")
import random as _random

def form(x, y, w, h, face):
    """Light a face like a solid block: brighter top rim, darker toward the bottom and the side edges."""
    if face == "down": return -.08
    if face == "up":
        e = min(x, y, w - 1 - x, h - 1 - y)
        return .06 if e > 0 else -.04
    t = .14 - .3 * (y + .5) / h
    if y == 0: t += .1
    if x == 0 or x == w - 1: t -= .06
    return t

def facets(w, h, cell, seed):
    """Chunky facets (jittered-grid Voronoi). Returns the facet id of every pixel and its tone offset."""
    rng = _random.Random(seed)
    pts = []
    gx, gy = int(w / cell) + 2, int(h / cell) + 2
    for j in range(-1, gy):
        for i in range(-1, gx):
            pts.append(((i + .2 + .6 * rng.random()) * cell, (j + .2 + .6 * rng.random()) * cell, rng.uniform(-1, 1)))
    ids = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            ids[y][x] = min(range(len(pts)), key=lambda k: (pts[k][0] - x - .5) ** 2 + ((pts[k][1] - y - .5) * 1.15) ** 2)
    return ids, [p[2] for p in pts]

def bevel(ids, x, y):
    """+1 on a facet's top-left rim, -1 on its bottom-right seam, 0 inside."""
    h, w = len(ids), len(ids[0]); me = ids[y][x]
    if (y + 1 < h and ids[y + 1][x] != me) or (x + 1 < w and ids[y][x + 1] != me): return -1
    if (y > 0 and ids[y - 1][x] != me) or (x > 0 and ids[y][x - 1] != me): return 1
    return 0

def tufts(x, y, seed, size=3):
    """Fur in overlapping clumps, each lit on top and shadowed underneath (offset rows like scales)."""
    j = int(1.2 * (noise(x, 0, 2, seed) + 1))                 # rows wander a little
    row = (y + j) // size
    col = (x + (size // 2 if row % 2 else 0)) // size
    ly = (y + j) % size
    tone = .07 * noise(col * 5.3, row * 3.1, 1, seed + "c")
    return tone + (.11 if ly == 0 else -.13 if ly == size - 1 else 0)


# ------------------------------------------------------------------ the skill's texture method (texture-style.md)
FACE_LIT = {"up": 0.15, "north": 0.05, "east": -0.05, "west": -0.05, "south": -0.1, "down": -0.25}

def blend(S, rect, ramp, seed, face, base=.5, spread=.35, edge=True, extra=None):
    """The approved Goblin fill: neighbouring ramp tones blended by smooth noise (cells 4 and 2), each face lit as the
    game lights it plus a top-left highlight, and the bottom-right edge a step darker (never the darkest tone).
    extra(x, y, w, h) adds a value offset for painted shapes."""
    x0, y0, w, h = rect; n = len(ramp)
    for y in range(h):
        for x in range(w):
            fx, fy = (x + .5) / w, (y + .5) / h
            t = base + spread * (.65 * noise(x0 + x, y0 + y, 4, seed) + .35 * noise(x0 + x, y0 + y, 2, seed + "7"))
            t += FACE_LIT[face] + .12 * (.5 - fy) + .06 * (.5 - fx)
            if extra: t += extra(x, y, w, h)
            i = max(0, min(n - 1, int(round(t * (n - 1)))))
            if edge and face not in ("up", "down") and y == h - 1 and h >= 4 and w >= 3: i = max(1, i - 1)   # bottom edge
            S.put(x0 + x, y0 + y, ramp[i])
