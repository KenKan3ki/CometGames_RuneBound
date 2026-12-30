"""A software stand-in for the bedrock-mob skill's render_model.js (which needs a browser this cloud session can't get).
It draws a Bedrock .geo.json with its texture the same way: bones and pivots, rotations (x and y negated, z kept, as in
the game), inflate, box or per-face UVs, mirror, partial-alpha pixels drawn bright (glow), alpha test, orthographic
views, light from the top-left front.

    python3 geo_render.py model.geo.json texture.png out_dir [--pose pose.json] [--frames frames.json]
        [--views '{"hero":[-1,0.5,-0.8]}'] [--fit x,y,z,range] [--size 512] [--bg '#23262e'] [--hide a,b]

Same output names as render_model.js: <name>_<view>.png, or <name>_<view>_NNN.png with --frames.
Also importable: render(geo, texture_image, pose, views, size, fit, bg, hidden) -> {view: Image}.
"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image

DEFAULT_VIEWS = {"front": [0, 0.15, -1], "three_quarter": [-0.8, 0.5, -1], "side": [-1, 0.15, 0], "back": [0, 0.15, 1],
                 "top": [0.01, 1, -0.3]}
LIGHT = np.array([-3.0, 6.0, -4.0]); LIGHT /= np.linalg.norm(LIGHT)


def rot_x(a):
    c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])
def rot_y(a):
    c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1.0]])
def rot_z(a):
    c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.0]])
def trans(x, y, z):
    m = np.eye(4); m[:3, 3] = [x, y, z]; return m
def scale(x, y, z):
    return np.diag([x, y, z, 1.0])
def euler_zyx(rx, ry, rz):
    """three.js Euler order 'ZYX': R = Rz * Ry * Rx."""
    return rot_z(rz) @ rot_y(ry) @ rot_x(rx)


def box_uv(c):
    (u, v), (w, h, d) = c["uv"], [math.floor(s) for s in c["size"]]
    return {"north": [u + d, v + d, w, h], "south": [u + d + w + d, v + d, w, h], "east": [u, v + d, d, h],
            "west": [u + d + w, v + d, d, h], "up": [u + d, v, w, d], "down": [u + d + w, v + d, w, -d]}


# three.js BoxGeometry faces: +x,-x,+y,-y,+z,-z built by buildPlane(u, v, w, udir, vdir, width, height, depth)
PLANES = [("z", "y", "x", -1, -1, "D", "H", "W"), ("z", "y", "x", 1, -1, "D", "H", "-W"),
          ("x", "z", "y", 1, 1, "W", "D", "H"), ("x", "z", "y", 1, -1, "W", "D", "-H"),
          ("x", "y", "z", 1, -1, "W", "H", "D"), ("x", "y", "z", -1, -1, "W", "H", "-D")]
ORDER = ["east", "west", "up", "down", "south", "north"]
AX = {"x": 0, "y": 1, "z": 2}


def box_faces(W, H, D):
    """For each three.js face: 4 corners (x,y,z) and their (ix, iy) grid index, in the order a, b, c, d."""
    dims = {"W": W, "H": H, "D": D, "-W": -W, "-H": -H, "-D": -D}
    out = []
    for (u, v, w, ud, vd, wi, he, de) in PLANES:
        width, height, depth = dims[wi], dims[he], dims[de]
        corners = {}
        for iy in (0, 1):
            for ix in (0, 1):
                p = [0.0, 0.0, 0.0]
                p[AX[u]] = (ix * width - width / 2) * ud
                p[AX[v]] = (iy * height - height / 2) * vd
                p[AX[w]] = depth / 2
                corners[(ix, iy)] = p
        out.append(corners)
    return out


def triangles(geo, pose, hidden):
    """World-space triangles: list of (3x3 points, 3x2 texel coords, normal)."""
    g = geo["minecraft:geometry"][0]
    bones = {b["name"]: b for b in g["bones"]}
    mats = {}

    def world(name):
        if name in mats: return mats[name]
        b = bones[name]; p = b.get("pivot", [0, 0, 0])
        par = b.get("parent")
        pp = bones[par].get("pivot", [0, 0, 0]) if par else [0, 0, 0]
        ps = pose.get(name, {})
        pr, pt, sc = ps.get("rotation", [0, 0, 0]), ps.get("position", [0, 0, 0]), ps.get("scale", [1, 1, 1])
        rot = [a + b2 for a, b2 in zip(b.get("rotation", [0, 0, 0]), pr)]
        pos = [-(p[0] - pp[0]) - pt[0], p[1] - pp[1] + pt[1], p[2] - pp[2] + pt[2]]
        local = trans(*pos) @ euler_zyx(math.radians(-rot[0]), math.radians(-rot[1]), math.radians(rot[2])) @ scale(*[max(s, 0.001) for s in sc])
        m = (world(par) if par else np.eye(4)) @ local
        mats[name] = m
        return m

    def is_hidden(name):
        while name:
            if name in hidden: return True
            name = bones[name].get("parent")
        return False

    tris = []
    for name, b in bones.items():
        if is_hidden(name): continue
        M = world(name); bp = b.get("pivot", [0, 0, 0])
        for c in b.get("cubes", []):
            inf = c.get("inflate", 0); w, h, d = c["size"]; o = c["origin"]
            W, H, D = max(w + 2 * inf, 0.001), max(h + 2 * inf, 0.001), max(d + 2 * inf, 0.001)
            faces = box_uv(c) if isinstance(c.get("uv"), list) else {f: [x["uv"][0], x["uv"][1], x["uv_size"][0], x["uv_size"][1]]
                                                                        for f, x in (c.get("uv") or {}).items()}
            cx, cy, cz = -(o[0] + w / 2), o[1] + h / 2, o[2] + d / 2
            if c.get("rotation"):
                piv = c.get("pivot", [o[0] + w / 2, o[1] + h / 2, o[2] + d / 2]); cr = c["rotation"]
                CM = M @ trans(-piv[0] + bp[0], piv[1] - bp[1], piv[2] - bp[2]) @ euler_zyx(math.radians(-cr[0]), math.radians(-cr[1]), math.radians(cr[2])) \
                    @ trans(cx + piv[0], cy - piv[1], cz - piv[2])
            else:
                CM = M @ trans(cx + bp[0], cy - bp[1], cz - bp[2])
            for fi, corners in enumerate(box_faces(W, H, D)):
                fu = faces.get(ORDER[fi])
                if not fu: continue
                u0, v0, uw, vh = fu
                if c.get("mirror"): u0 += uw; uw = -uw
                P = {k: (CM @ np.array(p + [1.0]))[:3] for k, p in corners.items()}
                T = {k: (u0 + uw * k[0], v0 + vh * k[1]) for k in corners}
                a, bb, cc, dd = (0, 0), (0, 1), (1, 1), (1, 0)
                for tri in ((a, bb, dd), (bb, cc, dd)):
                    pts = np.array([P[k] for k in tri]); uvs = np.array([T[k] for k in tri])
                    n = np.cross(pts[1] - pts[0], pts[2] - pts[0]); ln = np.linalg.norm(n)
                    if ln < 1e-9: continue
                    tris.append((pts, uvs, n / ln))
    return tris


def render(geo, tex, pose=None, views=None, size=512, fit=None, bg="#8a8a8a", hidden=()):
    tex = tex.convert("RGBA"); T = np.asarray(tex).astype(np.float32); th, tw = T.shape[:2]
    g = geo["minecraft:geometry"][0]
    gw, gh = g["description"].get("texture_width", 64), g["description"].get("texture_height", 64)
    sx, sy = tw / gw, th / gh
    tris = triangles(geo, pose or {}, set(hidden))
    if not tris: return {}
    allp = np.concatenate([t[0] for t in tris])
    lo, hi = allp.min(0), allp.max(0); mid = (lo + hi) / 2; R = max(hi - lo) * 1.15
    if fit: mid = np.array(fit[:3], float); R = fit[3]
    half = R / 2 * 1.1
    bgc = tuple(int(bg.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    shots = {}
    for vname, dvec in (views or DEFAULT_VIEWS).items():
        dv = np.array(dvec, float); dv /= np.linalg.norm(dv)
        fwd = -dv; up0 = np.array([0, 1.0, 0])
        if abs(np.dot(fwd, up0)) > 0.999: up0 = np.array([0, 0, 1.0])
        right = np.cross(fwd, up0); right /= np.linalg.norm(right); up = np.cross(right, fwd)
        img = np.zeros((size, size, 3), np.float32); img[:] = bgc
        zb = np.full((size, size), np.inf, np.float32)
        S = size / (2 * half)
        for pts, uvs, n in tris:
            rel = pts - mid
            X = (rel @ right) * S + size / 2; Y = size / 2 - (rel @ up) * S; Z = rel @ fwd
            x0, x1 = int(max(0, math.floor(X.min()))), int(min(size - 1, math.ceil(X.max())))
            y0, y1 = int(max(0, math.floor(Y.min()))), int(min(size - 1, math.ceil(Y.max())))
            if x0 > x1 or y0 > y1: continue
            xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            (ax, bx, cx), (ay, by, cy) = X, Y
            den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
            if abs(den) < 1e-12: continue
            w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / den
            w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / den
            w2 = 1 - w0 - w1
            inside = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
            if not inside.any(): continue
            z = w0 * Z[0] + w1 * Z[1] + w2 * Z[2]
            u = (w0 * uvs[0, 0] + w1 * uvs[1, 0] + w2 * uvs[2, 0]) * sx
            v = (w0 * uvs[0, 1] + w1 * uvs[1, 1] + w2 * uvs[2, 1]) * sy
            ui = np.clip(np.floor(u - 1e-4 * np.sign(u - u.mean())).astype(int), 0, tw - 1)
            vi = np.clip(np.floor(v - 1e-4 * np.sign(v - v.mean())).astype(int), 0, th - 1)
            texel = T[vi, ui]
            alpha = texel[..., 3]
            sub = zb[y0:y1 + 1, x0:x1 + 1]
            ok = inside & (alpha > 8) & (z < sub)
            if not ok.any(): continue
            nn = n if np.dot(n, dv) >= 0 else -n           # double sided
            lam = max(0.0, float(np.dot(nn, LIGHT)))
            shade = 0.62 + 0.45 * lam
            col = texel[..., :3] * shade
            glow = (alpha < 250)[..., None]
            col = np.where(glow, texel[..., :3], col)
            img[y0:y1 + 1, x0:x1 + 1][ok] = np.clip(col, 0, 255)[ok]
            sub[ok] = z[ok]
        shots[vname] = Image.fromarray(img.astype(np.uint8))
    return shots


def main(argv):
    geo_p, tex_p, out = argv[:3]; rest = argv[3:]
    opt = lambda n: rest[rest.index(n) + 1] if n in rest else None
    geo = json.loads(Path(geo_p).read_text())
    views = json.loads(opt("--views")) if opt("--views") else None
    fit = [float(x) for x in opt("--fit").split(",")] if opt("--fit") else None
    size = int(opt("--size") or 512); bg = opt("--bg") or "#8a8a8a"
    hidden = opt("--hide").split(",") if opt("--hide") else []
    frames = json.loads(Path(opt("--frames")).read_text()) if opt("--frames") else [{"pose": json.loads(Path(opt("--pose")).read_text()) if opt("--pose") else {}}]
    Path(out).mkdir(parents=True, exist_ok=True)
    base = Path(geo_p).name.replace(".geo.json", "").replace(".json", "")
    for i, f in enumerate(frames):
        shots = render(geo, Image.open(f.get("texture") or tex_p), f.get("pose", {}), views, size, fit, bg, hidden + f.get("hide", []))
        for v, im in shots.items():
            p = Path(out) / (f"{base}_{v}_{i:03d}.png" if opt("--frames") else f"{base}_{v}.png")
            im.save(p)
            if not opt("--frames"): print(p)


if __name__ == "__main__":
    main(sys.argv[1:])
