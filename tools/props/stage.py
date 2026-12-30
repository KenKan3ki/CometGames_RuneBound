"""Puts props, a dummy mob and grass in one picture. scene([(name, x, z, yaw, t, vars)...], view, ...)"""
import sys, math
import numpy as np
from PIL import Image
import models_a, render_model as RM
from kit import Prop, base, noise, pick, rgb, R
from anims import pose
_c = {}
def model(n):
    if n not in _c:
        m, img = models_a.P[n]() if n in models_a.P else dummy() if n == "dummy" else ground(int(n[6:])); _c[n] = (m.geometry()["minecraft:geometry"][0], np.asarray(img.convert("RGBA")) / 255)
    return _c[n]
def dummy():
    m = Prop("dummy", (64, 64), []); m.box("root", (-4, 24, -4), (8, 8, 8), "h", key="head"); m.box("root", (-4, 12, -2), (8, 12, 4), "b", key="body")
    for s in (0, 1): m.box("root", (0 if s else -4, 0, -2), (4, 12, 4), "l", **(dict(key="leg") if not s else dict(like="leg"))); m.box("root", (4 if s else -8, 20, -10), (4, 4, 12), "a", **(dict(key="arm") if not s else dict(like="arm")))
    m.pack(); G = ["#3b5a2c", "#4b7038", "#5b8444", "#6d9750"]; B = ["#1c5a66", "#27717c", "#338a92"]; L = ["#2c2f66", "#383c80", "#474c99"]
    def sh(mat, k, f, x, y, w, h):
        if mat == "h" and f == "north" and y == 4 and x in (1, 2, 5, 6): return (14, 14, 14)
        return pick({"h": G, "a": G, "b": B, "l": L}[mat], .3 + .5 * noise(x, y, 2, k + f))
    return m, m.paint(sh)
def ground(n):
    m = Prop("ground", (512, 512), []); m.sheet("g", "root", (-8 * n, 0, -8 * n), (16 * n, 0, 16 * n), "g"); m.pack()
    return m, m.paint(None, lambda mat, k, x, y, w, h: pick(["#4f7d34", "#5b8b3c", "#679846", "#73a34f"], .2 + .6 * noise(x, y, 1.5, "gr") ))
def scene(items, view=(-.8, .55, -1), size=(420, 420), fit=None, ground_n=5, bg="#9fc0e8", over=2):
    W, H = size[0] * over, size[1] * over; z = np.array(view, float); z /= np.linalg.norm(z); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    if fit is None: fit = (0, 14, 0, 70)
    c = RM.flip(fit[:3]); k = W / fit[3]; img = np.empty((H, W, 3)); img[:] = np.array(rgb(bg)) / 255; dep = np.full((H, W), -1e9); late = []
    if ground_n: items = [(f"ground{ground_n}", 0, 0, 0, 0, {})] + list(items)
    def put(qs, tex, sheet, blend):
        nonlocal img
        for o, e, r, (u, v, w, h) in qs:
            P = lambda p: ((p - c) @ x * k + W / 2, H / 2 - (p - c) @ y * k, (p - c) @ z); O = P(o); E = (e @ x * k, -(e @ y) * k, e @ z); F = (r @ x * k, -(r @ y) * k, r @ z); det = E[0] * F[1] - E[1] * F[0]
            if abs(det) < 1e-6: continue
            xs = [O[0] + a * E[0] + b * F[0] for a in (0, 1) for b in (0, 1)]; ys = [O[1] + a * E[1] + b * F[1] for a in (0, 1) for b in (0, 1)]
            x0, x1, y0, y1 = max(0, math.floor(min(xs))), min(W, math.ceil(max(xs)) + 1), max(0, math.floor(min(ys))), min(H, math.ceil(max(ys)) + 1)
            if x0 >= x1 or y0 >= y1: continue
            gx, gy = np.meshgrid(np.arange(x0, x1) + .5 - O[0], np.arange(y0, y1) + .5 - O[1]); a = (gx * F[1] - gy * F[0]) / det; b = (gy * E[0] - gx * E[1]) / det; dz = O[2] + a * E[2] + b * F[2]
            wy = (o @ np.array([0, 1, 0])) + a * e[1] + b * r[1]
            ok = (a >= 0) & (a < 1) & (b >= 0) & (b < 1) & (dz >= dep[y0:y1, x0:x1]) & (wy > -.2)
            if not ok.any(): continue
            t = tex[np.clip(np.floor(v + h * b[ok]).astype(int), 0, sheet[1] - 1), np.clip(np.floor(u + w * a[ok]).astype(int), 0, sheet[0] - 1)]; s = t[:, 3] > 8 / 255
            n = np.cross(r, e); n = n / (np.linalg.norm(n) or 1); n = -n if n @ z < 0 else n; light = (2.1 + 1.3 * max(0, n @ RM.SUN)) / math.pi
            lit = np.clip(RM.srgb(RM.lin(t[:, :3]) * light), 0, 1); iy, ix = np.nonzero(ok); iy, ix = iy[s] + y0, ix[s] + x0
            if blend: al = t[s, 3:4]; img[iy, ix] = img[iy, ix] * (1 - al) + lit[s] * al
            else: img[iy, ix] = np.where((t[:, 3] < 250 / 255)[:, None], t[:, :3], lit)[s]
            dep[iy, ix] = dz[ok][s]
    for n, X, Z, yaw, t, v in items:
        geo, tex = model(n); q = pose(t, n, jaw=v.get("jaw", 0)) if n in models_a.P else {}
        s = v.get("scale", 1); q["root"] = {"position": [X, v.get("y", 0), Z], "rotation": [0, yaw, 0], "scale": s}; q["tilt"] = {"rotation": [v.get("pitch", 0), 0, 0]}
        qs = RM.quads(geo, q); sheet = (tex.shape[1], tex.shape[0]); (late.append((qs, tex, sheet)) if n == "frozen_tomb" else put(qs, tex, sheet, False))
    for qs, tex, sheet in late: put(sorted(qs, key=lambda q: (q[0] + q[1] / 2 + q[2] / 2) @ z), tex, sheet, True)
    return Image.fromarray((img * 255 + .5).astype(np.uint8)).resize(size, Image.Resampling.BOX)
