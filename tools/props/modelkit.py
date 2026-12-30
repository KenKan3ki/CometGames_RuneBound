"""Toolkit for build scripts: bones + cubes + flat sheets -> packed UVs, geometry JSON and faces to paint.

    from modelkit import Model, rgb, pick, noise, crack, scaled, GLOW, LIGHT
    m = Model("my_mob", (64, 64), [(bone, parent, pivot, rest_rotation), ...], {"visible_bounds_width": 3, ...}, prefix="test")
    m.cube("skull", "head", origin, size, "fur", inflate)     m.sheet("flame", "tail", origin, size_with_one_zero, "fire", pivot=, rot=)
    m.pack(); m.geometry(); m.faces("skull")["north"] -> (x, y, width, height) on the texture; m.uv / m.dims for sheets
Use whole-number cube sizes (box UV); shift origins or use inflate for the offsets. Full use: examples/runebound_minions/tools/build.py
"""
import math, random
GLOW = 24                                                   # alpha of glowing pixels (entity_emissive_alpha)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
pick = lambda ramp, t: rgb(ramp[max(0, min(len(ramp) - 1, round(t * (len(ramp) - 1))))])

def noise(x, y, cell, seed):
    at = lambda i, j: random.Random(f"{seed}:{i}:{j}").random()
    x, y = x / cell, y / cell; i, j = math.floor(x), math.floor(y); u, v = x - i, y - j
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v

class Model:
    """Collects bones, cubes and flat sheets, packs their UVs, writes geometry and hands out faces to paint."""
    def __init__(s, name, size, bones, bounds, prefix="test"):
        s.prefix = prefix; s.name, s.size, s.bones, s.bounds, s.cubes, s.sheets = name, size, bones, bounds, {}, {}
    def cube(s, key, bone, origin, size, mat, inflate=0, **k): s.cubes[key] = dict(bone=bone, o=origin, s=size, mat=mat, inf=inflate, **k)
    def sheet(s, key, bone, origin, size, mat, **k): s.sheets[key] = dict(bone=bone, o=origin, s=size, mat=mat, **k)
    def dims(s, k):                                         # texture width/height of a flat sheet
        x, y, z = s.sheets[k]["s"]; return (z, y) if x == 0 else (x, z) if y == 0 else (x, y)
    def pack(s):
        foot = {k: (2 * (c["s"][0] + c["s"][2]), c["s"][1] + c["s"][2]) for k, c in s.cubes.items()} | {k: s.dims(k) for k in s.sheets}
        s.uv, used = {}, set(); W, H = s.size
        for k in sorted(foot, key=lambda k: (-foot[k][1], -foot[k][0], k)):
            w, h = foot[k]
            spot = next(((x, y) for y in range(H - h + 1) for x in range(W - w + 1) if (x, y) not in used and (x + w - 1, y + h - 1) not in used
                         and not any((i, j) in used for i in range(x, x + w) for j in range(y, y + h))), None)
            assert spot, f"{s.name}: texture sheet full at {k}"
            s.uv[k] = spot; used |= {(i, j) for i in range(spot[0], spot[0] + w) for j in range(spot[1], spot[1] + h)}
    def faces(s, k):
        (u, v), (w, h, d) = s.uv[k], s.cubes[k]["s"]
        return {"up": (u + d, v, w, d), "down": (u + d + w, v, w, d), "east": (u, v + d, d, h), "north": (u + d, v + d, w, h),
                "west": (u + d + w, v + d, d, h), "south": (u + 2 * d + w, v + d, w, h)}
    def geometry(s):
        out = []
        for name, parent, pivot, rot in s.bones:
            b = {"name": name, "pivot": list(pivot)}
            if parent: b["parent"] = parent
            if rot: b["rotation"] = list(rot)
            cs = []
            for k, c in s.cubes.items():
                if c["bone"] != name: continue
                q = {"origin": list(c["o"]), "size": list(c["s"]), "uv": list(s.uv[k])}
                if c["inf"]: q["inflate"] = c["inf"]
                if c.get("rot"): q["pivot"], q["rotation"] = list(c["pivot"]), list(c["rot"])
                cs.append(q)
            for k, c in s.sheets.items():
                if c["bone"] != name: continue
                (u, v), (w, h) = s.uv[k], s.dims(k); a, m = {"uv": [u, v], "uv_size": [w, h]}, {"uv": [u + w, v], "uv_size": [-w, h]}
                x, y, z = c["s"]
                f = {"east": m, "west": a} if x == 0 else {"up": a, "down": {"uv": [u, v + h], "uv_size": [w, -h]}} if y == 0 else {"north": a, "south": m}
                q = {"origin": list(c["o"]), "size": list(c["s"]), "uv": f}
                if c.get("rot"): q["pivot"], q["rotation"] = list(c["pivot"]), list(c["rot"])
                cs.append(q)
            if cs: b["cubes"] = cs
            out.append(b)
        return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": f"geometry.{s.prefix}.{s.name}",
            "texture_width": s.size[0], "texture_height": s.size[1], **s.bounds}, "bones": out}]}

LIGHT = {"up": .20, "north": .04, "east": 0, "west": 0, "south": -.06, "down": -.24}
SOUL = ["#0b4f5e", "#0c7f8c", "#17b3bb", "#4fe3e2", "#a8fbf4", "#e6fffb"]          # vanilla-like soul fire, dark to hot

STONE = ["#383b3d", "#4a4d4e", "#5c5f5f", "#707370", "#858881", "#9b9d93"]
MOSS = ["#3d5a1c", "#4f7024", "#62872d", "#759d36", "#8ab446"]

def crack(rng, fw, fh):
    x, y, out = rng.randint(1, fw - 2), rng.randint(0, 2), []
    while y < fh - rng.randint(1, 3):
        out.append((x, y))
        if rng.random() < .5: x = max(0, min(fw - 1, x + rng.choice((-1, 1)))); out.append((x, y))
        y += 1
    return out

def scaled(geo, k):
    """Shrink a finished geometry. Box UVs depend on the cube size, so they become per-face UVs that keep every pixel."""
    r = lambda v: [round(a * k, 4) for a in v]
    for b in geo["minecraft:geometry"][0]["bones"]:
        b["pivot"] = r(b["pivot"])
        for c in b.get("cubes", []):
            if isinstance(c["uv"], list):
                (u, v), (w, h, d) = c["uv"], c["size"]; f = lambda x, y, a, b: {"uv": [x, y], "uv_size": [a, b]}
                c["uv"] = {"north": f(u + d, v + d, w, h), "south": f(u + 2 * d + w, v + d, w, h), "east": f(u, v + d, d, h), "west": f(u + d + w, v + d, d, h),
                           "up": f(u + d, v, w, d), "down": f(u + d + w, v + d, w, -d)}
            c["origin"], c["size"] = r(c["origin"]), r(c["size"])
            if "pivot" in c: c["pivot"] = r(c["pivot"])
            if "inflate" in c: c["inflate"] = round(c["inflate"] * k, 4)
    return geo

