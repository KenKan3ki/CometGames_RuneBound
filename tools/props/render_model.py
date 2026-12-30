#!/usr/bin/env python3
"""Render a Bedrock entity model (.geo.json + texture) to PNGs. Needs only Python with numpy and Pillow.

python3 render_model.py model.geo.json texture.png out_dir [--pose pose.json] [--frames frames.json] [--views '{"hero":[-1,0.5,-0.8]}']
                        [--fit x,y,z,range] [--size 512] [--bg '#8a8a8a'] [--hide bone,bone]
  views   camera directions; the front of the model is -z and its left side appears on the right of the front view
  pose    {"bone": {"rotation": [x,y,z], "position": [x,y,z], "scale": [x,y,z]}} added on top of the model, signs as in the game
  frames  [{"pose": {...}, "texture": "path.png"}, ...] -> <name>_<view>_000.png ...   (simulate.py produces this)
Writes <out_dir>/<name>_{front,three_quarter,side,back,top}.png unless --views is given. Partly transparent pixels are drawn
solid and glowing, like the entity_emissive_alpha material; fully transparent ones are cut out.
"""
import argparse, json, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageColor

VIEWS = {"front": [0, .15, -1], "three_quarter": [-.8, .5, -1], "side": [-1, .15, 0], "back": [0, .15, 1], "top": [.01, 1, -.3]}
# face: (top-left corner, direction of the texture's columns, direction of its rows) on a cube from -1 to 1, seen from outside
FACES = {"east": ((1, 1, 1), (0, 0, -1), (0, -1, 0)), "west": ((-1, 1, -1), (0, 0, 1), (0, -1, 0)), "up": ((1, 1, 1), (-1, 0, 0), (0, 0, -1)),
         "down": ((1, -1, -1), (-1, 0, 0), (0, 0, 1)), "south": ((-1, 1, 1), (1, 0, 0), (0, -1, 0)), "north": ((1, 1, -1), (-1, 0, 0), (0, -1, 0))}
SUN = np.array([-3, 6, -4]) / math.sqrt(61)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)

def rot(r):                                                # x is mirrored in Bedrock geometry, so x and y turn the other way
    x, y, z = (math.radians(v) for v in (-r[0], -r[1], r[2])); cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
flip = lambda p: np.array([-p[0], p[1], p[2]], float)

def box_uv(c):
    (u, v), (w, h, d) = c["uv"], [math.floor(s) for s in c["size"]]
    return {"north": (u + d, v + d, w, h), "south": (u + 2 * d + w, v + d, w, h), "east": (u, v + d, d, h), "west": (u + d + w, v + d, d, h), "up": (u + d, v, w, d), "down": (u + d + w, v + d, w, -d)}

def quads(geo, pose, hidden=()):
    """Every visible cube face as (corner, column edge, row edge, uv rectangle) in world space."""
    bones = {b["name"]: b for b in geo["bones"]}; done, out = {}, []
    def place(n):                                          # world matrix and offset of a bone; None when hidden
        if n in done: return done[n]
        b = bones[n]; q = pose.get(n, {}); par = b.get("parent") if b.get("parent") in bones else None
        up = place(par) if par else (np.eye(3), np.zeros(3)); piv = flip(b.get("pivot", (0, 0, 0))); base = flip(bones[par].get("pivot", (0, 0, 0))) if par else np.zeros(3)
        if up is None or n in hidden: done[n] = None; return None
        turn = [a + e for a, e in zip(b.get("rotation", (0, 0, 0)), q.get("rotation", (0, 0, 0)))]; s = q.get("scale", (1, 1, 1)); s = (s,) * 3 if isinstance(s, (int, float)) else s
        done[n] = (up[0] @ rot(turn) @ np.diag([max(v, .001) for v in s]), up[0] @ (piv - base + flip(q.get("position", (0, 0, 0)))) + up[1]); return done[n]
    for n, b in bones.items():
        at = place(n)
        if at is None: continue
        M, T = at; piv = flip(b.get("pivot", (0, 0, 0)))
        for c in b.get("cubes", []):
            g = c.get("inflate", 0); half = np.array([max(s + 2 * g, .001) / 2 for s in c["size"]]); mid = flip([o + s / 2 for o, s in zip(c["origin"], c["size"])]); R = np.eye(3)
            if c.get("rotation"):
                R = rot(c["rotation"]); cp = flip(c["pivot"]) if "pivot" in c else mid; mid = cp + R @ (mid - cp)
            uv = box_uv(c) if isinstance(c["uv"], list) else {f: (*o["uv"], *o["uv_size"]) for f, o in c["uv"].items()}
            for f, (u, v, w, h) in uv.items():
                if c.get("mirror"): u, w = u + w, -w
                a, e, r = (np.array(k) * half for k in FACES[f])
                out.append((M @ (mid - piv + R @ a) + T, M @ R @ e * 2, M @ R @ r * 2, (u, v, w, h)))
    return out

def draw(qs, tex, sheet, d, centre, reach, size, bg):
    z = np.array(d, float); z /= np.linalg.norm(z); up = np.array([0, 1, 0.]) if abs(z[1]) < .9999 else np.array([0, 0, 1.]); x = np.cross(up, z); x /= np.linalg.norm(x); y = np.cross(z, x)
    k = size / (reach * 1.1); img = np.empty((size, size, 3)); img[:] = np.array(bg[:3]) / 255; depth = np.full((size, size), -1e9); th, tw = tex.shape[:2]
    P = lambda p: np.array([size / 2 + (p - centre) @ x * k, size / 2 - (p - centre) @ y * k, (p - centre) @ z])
    V = lambda p: np.array([p @ x * k, -(p @ y) * k, p @ z])
    for o, e, r, (u, v, w, h) in qs:
        O, E, F = P(o), V(e), V(r); det = E[0] * F[1] - E[1] * F[0]
        if abs(det) < 1e-6: continue                       # seen exactly edge-on
        xs, ys = [O[0] + a * E[0] + b * F[0] for a in (0, 1) for b in (0, 1)], [O[1] + a * E[1] + b * F[1] for a in (0, 1) for b in (0, 1)]
        x0, x1, y0, y1 = max(0, math.floor(min(xs))), min(size, math.ceil(max(xs)) + 1), max(0, math.floor(min(ys))), min(size, math.ceil(max(ys)) + 1)
        if x0 >= x1 or y0 >= y1: continue
        gx, gy = np.meshgrid(np.arange(x0, x1) + .5 - O[0], np.arange(y0, y1) + .5 - O[1]); a = (gx * F[1] - gy * F[0]) / det; b = (gy * E[0] - gx * E[1]) / det
        dz = O[2] + a * E[2] + b * F[2]; ok = (a >= 0) & (a < 1) & (b >= 0) & (b < 1) & (dz >= depth[y0:y1, x0:x1])
        if not ok.any(): continue
        t = tex[np.clip(np.floor((v + h * b[ok]) * th / sheet[1]).astype(int), 0, th - 1), np.clip(np.floor((u + w * a[ok]) * tw / sheet[0]).astype(int), 0, tw - 1)]; solid = t[:, 3] > 8 / 255
        n = np.cross(r, e); n = n / (np.linalg.norm(n) or 1); n = -n if n @ z < 0 else n; light = (2.1 + 1.3 * max(0, n @ SUN)) / math.pi
        col = np.where((t[:, 3] < 250 / 255)[:, None], t[:, :3], np.clip(srgb(lin(t[:, :3]) * light), 0, 1)); iy, ix = np.nonzero(ok); iy, ix = iy[solid] + y0, ix[solid] + x0
        img[iy, ix] = col[solid]; depth[iy, ix] = dz[ok][solid]
    return Image.fromarray((img * 255 + .5).astype(np.uint8))

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for n in ("geo", "texture", "out"): ap.add_argument(n)
    for n in ("pose", "frames", "views", "fit", "hide"): ap.add_argument("--" + n)
    ap.add_argument("--size", type=int, default=720); ap.add_argument("--bg", default="#8a8a8a"); a = ap.parse_args()
    geo = json.loads(Path(a.geo).read_text(encoding="utf-8-sig"))["minecraft:geometry"][0]; ds = geo["description"]; sheet = (ds.get("texture_width", 64), ds.get("texture_height", 64))
    frames = json.loads(Path(a.frames).read_text()) if a.frames else [{"pose": json.loads(Path(a.pose).read_text()) if a.pose else {}}]
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True); name = Path(a.geo).name.removesuffix(".json").removesuffix(".geo"); hide = a.hide.split(",") if a.hide else []; cache = {}
    for i, f in enumerate(frames):
        p = f.get("texture") or a.texture
        if p not in cache: cache[p] = np.asarray(Image.open(p).convert("RGBA")) / 255
        qs = quads(geo, f.get("pose") or {}, hide)
        if a.fit: *c, reach = map(float, a.fit.split(","))
        else:
            pts = np.array([o + s * e + t * r for o, e, r, _ in qs for s in (0, 1) for t in (0, 1)]); c = (pts.max(0) + pts.min(0)) / 2; reach = (pts.max(0) - pts.min(0)).max() * 1.15
        for v, d in (json.loads(a.views) if a.views else VIEWS).items():
            q = out / f"{name}_{v}{f'_{i:03d}' if a.frames else ''}.png"; draw(qs, cache[p], sheet, d, np.array(c, float), reach, a.size, ImageColor.getrgb(a.bg)).save(q)
            if not a.frames: print(q)
if __name__ == "__main__": main()
