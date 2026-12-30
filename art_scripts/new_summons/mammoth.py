"""Frost Mammoth: the last bull of the ice age, thawed just enough to walk. A piece of his glacier still rides on his shoulders, one tusk is still frozen in, and where he stamps the ground freezes over."""
from kit import *; import rigkit
M = Beast("frost_mammoth", (256, 256), {"visible_bounds_width": 7, "visible_bounds_height": 6, "visible_bounds_offset": [0, 2, 0]}); b, bb, c, cc, s, ss = M.b, M.bb, M.c, M.cc, M.s_, M.ss
FUR = ["#2b1a16", "#3d251c", "#523224", "#69412d", "#815339", "#996848", "#b1805a"]; MANE = ["#5a3a24", "#7a5130", "#9a6c3f", "#b88a55", "#d2a970", "#e7c892"]; HIDE_ = ["#33241f", "#4a362e", "#63493d", "#7d604f", "#967866"]; IVORY = ["#8b775c", "#b3a07f", "#d6c7a4", "#eee4c8", "#fffaea"]
ICE_ = ["#2d5f9a", "#4585c0", "#6fb0de", "#a3d6f2", "#d2f0fc", "#f7feff"]; SNOW = ["#a9c3dc", "#cbdeee", "#e6f1f9", "#fbfeff"]
b("body", "root", (0, 22, 0)); b("chest", "body", (0, 26, -5)); b("rump", "body", (0, 24, 6)); b("head", "chest", (0, 31, -13)); b("fringe", "head", (0, 41, -24.3)); b("tail", "rump", (0, 28, 16.6), (12, 0, 0)); b("jaw", "head", (0, 24.5, -16), (10, 0, 0)); bb("ear", "head", (6.8, 35, -15), (0, 12, -8))
T_ = ((0, 27, -24.6, -14), (0, 21.4, -24.6, -4), (0, 15.6, -24.6, 10), (0, 10.4, -24.6, 24)); [b(f"trunk{i}", "head" if not i else f"trunk{i - 1}", p[:3], (p[3], 0, 0)) for i, p in enumerate(T_)]
bb("tusk", "head", (5, 26, -23), (42, -20, 0)); bb("tuskb", "tusk_", (5, 26, -33), (-36, 14, 0)); bb("tuskc", "tuskb_", (5, 26, -43), (-36, 28, 0)); bb("tuskd", "tuskc_", (5, 26, -51.4), (-32, 30, 0))
bb("skirt_f", "chest", (10.6, 22, -5)); bb("skirt_b", "rump", (9.6, 21, 9)); b("beard", "chest", (0, 21, -14.2)); b("glacier", "chest", (0, 40, -4)); b("berg", "root", (0, 0, 0)); b("spikes", "root", (0, 0, -12))
SPEC = {f"{n}{d}": dict(hip=(x * m, 20, z), foot=((x + .6) * m, 0, fz)) for n, x, z, fz in (("f", 6.4, -7, -7.6), ("b", 6, 11, 11.6)) for d, m in LR}
L = rigkit.Legs({k: v for k, v in SPEC.items()}, 10.4, 9.8, 3, "under"); M.bones += L.bones("body")
# body: high woolly shoulders, a back that falls away
c("chest", "chest", (-10, 20, -14), (20, 17, 17), "fur", .03); c("hump", "chest", (-8, 36.6, -12), (16, 4, 13), "mane"); c("hump2", "chest", (-6, 40, -11), (12, 3, 9), "mane", .1); c("mane", "chest", (-10.5, 31, -13), (21, 6, 14), "mane_box", .12); c("side", "chest", (-11, 22, -11), (22, 12, 12), "fur", .05); c("bib", "chest", (-7, 21, -16), (14, 13, 2), "fur", .05)
c("rump", "rump", (-9, 18, 2.4), (18, 13, 13), "fur", .1); c("back", "rump", (-7, 30.8, 2), (14, 3, 9), "fur"); c("back2", "rump", (-6, 33.6, 2), (12, 2, 4), "fur", .07); c("rump2", "rump", (-7, 19, 15), (14, 10, 2), "fur", .2); c("belly", "body", (-8, 17.4, -10), (16, 3, 23), "fur", .05); s("tail", "tail", (-1.5, 16, 17.2), (3, 12, 0), "tail"); s("tail2", "tail", (0, 16, 15.7), (0, 12, 3), "tail")
ss("skirt_f", "skirt_f", (11.2, 7, -13.6), (0, 16, 15), "skirt"); ss("skirt_b", "skirt_b", (10, 7.6, 1.6), (0, 14, 14), "skirt"); s("beard", "beard", (-7, 10, -14.6), (14, 13, 0), "skirt"); s("beard2", "beard", (-5, 8.4, -13), (10, 13, 0), "skirt")
# head: a tall dome, small old eyes deep under the wool
c("skull", "head", (-6.5, 25, -24), (13, 12, 11), "fur"); c("dome", "head", (-5.5, 36.8, -24.1), (11, 4, 10), "mane", .05); c("dome2", "head", (-4, 40.6, -23), (8, 3, 7), "mane"); c("cheek", "head", (-7.4, 24.4, -23), (15, 6, 7), "hide"); c("snout", "head", (-4, 24, -26), (8, 9, 3), "hide", .05); cc("socket", "head*", (3, 31, -24.6), (4, 3, 2), "socket", .05); cc("eye", "head*", (3.8, 31.2, -24.9), (2, 2, 1), "eye", .1)
cc("brow", "head*", (2.4, 33.4, -25.4), (5, 2, 3), "fur", .1, (0, 0, -9)); s("fringe", "fringe", (-5.5, 30, -24.35), (11, 11, 0), "fringe"); cc("ear", "ear", (6.6, 27.6, -15.6), (6, 9, 1), "ear", .05); c("jaw", "jaw", (-2.5, 20.4, -22), (5, 4, 7), "hide"); s("chin", "jaw", (-2.5, 15, -21.4), (5, 6, 0), "skirt")
for i, (w, h) in enumerate(((6, 7), (5, 7), (4, 6), (3, 6))): x, y, z, _ = T_[i]; c(f"trunk{i}", f"trunk{i}", (-w / 2, y - h + .8, z - w / 2), (w, h, w), "trunk", .02 * i)
c("lip", "trunk3", (-1.5, 3.6, -27), (3, 1, 2), "trunk", .1)
# tusks: four pieces that sweep down, out and in again; the right one ends in a block of ice
cc("socket_t", "tusk", (2.5, 23.5, -27), (5, 5, 5), "hide", .2); cc("tusk", "tusk", (3, 24, -34), (4, 4, 10), "ivory0", 0); cc("tuskb", "tuskb", (3, 24, -44), (4, 4, 11), "ivory1", -.3); cc("tuskc", "tuskc", (3.5, 24.5, -52), (3, 3, 9), "ivory2", -.05)
c("tuskd_l", "tuskd_l", (4, 25, -58), (2, 2, 7), "ivory3", .1); c("tuskt_l", "tuskd_l", (4.5, 25.5, -61), (1, 1, 4), "ivory3", .1); c("block", "tuskc_r", (-8, 23, -54), (6, 6, 7), "ice", 0, (0, 0, 14)); c("block2", "tuskd_r", (-7, 24, -58), (4, 4, 5), "ice", 0, (0, 0, -20)); c("block3", "tuskd_r", (-6, 25, -60), (2, 2, 3), "icetip", 0, (0, 0, 10))
[s(f"drip{i}", "tuskc_r", (x, 23.6 - 7, z), (2, 7, 0), "drip") for i, (x, z) in enumerate(((-7.4, -52), (-5.4, -49.4)))]
# the glacier: broken slabs driven up out of his shoulders, all leaning back, snow on every ledge
ICE = [(3, -6, 8, 15, 6, -6, 9), (-4.4, -5, 6, 11, 5, -4, -20), (7, -.6, 6, 12, 5, -14, 36), (-7.4, 0, 5, 8, 5, -24, -40), (0, .6, 7, 12, 6, -30, -5), (-3.6, 4, 4, 7, 4, -50, -16), (4.6, 4, 5, 9, 4, -48, 20)]
for i, (x, z, w, h, d, rx, rz) in enumerate(ICE):
    n = b(f"ice{i}", "glacier", (x, 40, z), (rx, 0, rz)); c(f"ice{i}", n, (x - w / 2, 38, z - d / 2), (w, h, d), "ice"); c(f"icet{i}", n, (x - w / 2 + 1, 38 + h, z - d / 2 + 1), (w - 2, 3 if w > 4 else 2, max(1, d - 3)), "icetip", .1)
c("snow", "glacier", (-6, 43, -11), (12, 1, 8), "snow", .15); c("snow1", "glacier", (-8, 40.6, -4), (16, 1, 5), "snow", .15); c("snow2", "rump", (-5, 35.6, 2.6), (10, 1, 3), "snow", .1); c("snow4", "rump", (-6, 33.8, 6.4), (9, 1, 4), "snow", .1); c("snow3", "head", (-3, 43.6, -22), (6, 1, 5), "snow", .15)
for k in SPEC:
    j = L.joint(k); hx, hy, hz = j["hip"]; f = k[0] == "f"
    c(f"thigh_{k}", f"leg_{k}", (hx - 4, hy - 10, hz - 4), (8, 12, 8), "fur", 0 if f else .1); c(f"shin_{k}", f"shin_{k}", (hx - 3.5, hy - 20.4, hz - 3.5), (7, 11, 7), "fur"); c(f"feather_{k}", f"shin_{k}", (hx - 4, hy - 18.6, hz - 4), (8, 5, 8), "fringe_box", .15); c(f"foot_{k}", f"foot_{k}", (hx - 4, hy - 23.2, hz - 4.6), (8, 3, 9), "foot", .05)
# the block of ice he comes out of (six slabs), and the ice his stamp raises
SLABS = [("f", (10, 0, -33), (5, 40, 2)), ("g", (-15, 0, -33), (5, 40, 2)), ("b", (-15, 0, 19), (30, 40, 2)), ("l", (15, 0, -31), (2, 38, 50)), ("r", (-17, 0, -31), (2, 38, 50)), ("t", (-14, 38, -30), (28, 2, 48))]
DEEP = 16                                                                    # the spikes rest under the ground: a clip that blends in or out can never show them
for n, o, size in SLABS: b(f"slab_{n}", "berg", (o[0] + size[0] / 2, 0 if n != "t" else 39, o[2] + size[2] / 2)); c(f"slab_{n}", f"slab_{n}", o, size, "slab", like={"g": "slab_f", "r": "slab_l"}.get(n))
for i, (x, z, h, rx, rz) in enumerate(((-16, -13, 9, 10, 26), (16, -12, 10, 8, -26), (-13.6, -24, 7, 24, 16), (13.4, -23, 6, 24, -16), (-17, -2, 7, -10, 32), (17.6, -1, 8, -12, -32), (0, -31, 5, 40, 0))):
    n = b(f"spike{i}", "spikes", (x, -DEEP, z), (rx, 0, rz)); c(f"spike{i}", n, (x - 2, -1 - DEEP, z - 2), (4, h, 4), "ice"); c(f"spiket{i}", n, (x - 1, h - 1 - DEEP, z - 1), (2, 4, 2), "icetip")
assert all(c["o"][1] + c["s"][1] < 0 for k, c in M.cubes.items() if k.startswith("spike")), "a spike shows at rest"
M.pack()
def shader(lit):
    def f(mat, k, face, x, y, w, h):
        sd = f"{k}:{face}"; t = tone("plain", face, x, y, w, h, sd); X, Y, Z = M.where(k, face, x, y); side = face in SIDE
        if mat in ("fur", "fringe_box", "mane", "mane_box"):                     # locks three wide, light above and dark below, over a slow change from dark legs to a straw mane
            cut = {"fringe_box": 3, "mane_box": 4}.get(mat); col = (x + (face in ("east", "west"))) // 3; ramp = MANE if mat[:4] == "mane" else FUR
            if cut and side and y >= cut + round(2 * noise(col, 2, 1, sd)) - (x % 3 == 0): return None
            if cut and face == "down": return None
            if not side: return pick(ramp, .5 + .22 * (noise(x, y, 3.4, sd) - .5) + LIGHT[face] * .8)
            row = (y + round(5 * noise(col * 3, 7, 1, k))) % 7; high = min(1, max(0, (Y - 4) / 34))
            return pick(ramp, .20 + (.36 if ramp is FUR else .2) * high + .10 - .035 * row + .16 * (noise(X + Z, Y, 4, "fur") - .5) + (.06 if x % 3 == 0 else 0) - (.05 if x % 3 == 2 else 0) + (.16 if ramp is MANE else 0) + LIGHT[face] * .6)
        if mat == "hide": return pick(HIDE_, t + .06)
        if mat == "socket": return pick(HIDE_, .04 if face == "north" else t - .1)
        if mat == "eye": return rgb("#e6fffb" if y == 0 and x == (1 if k[-1] == "r" else 0) else "#4fe3e2" if y == 0 else "#17b3bb") + (GLOW,)
        if mat == "ear": return pick(HIDE_, t + .1) if face == "north" and 0 < x < w - 1 and 0 < y < h - 1 else pick(FUR, t + .1)
        if mat == "trunk": return pick(HIDE_, t + .08 - (.22 if side and y % 3 == 2 else 0) + (.12 if y % 3 == 0 and side else 0))
        if mat == "foot": return pick(IVORY, .5 + .2 * (x % 3 == 1)) if face == "north" and y > 0 and x % 3 != 2 else pick(HIDE_, t)
        if mat.startswith("ivory"): return pick(IVORY, .22 + .2 * int(mat[5]) + (.2 if face == "up" else -.2 if face == "down" else .05) + .16 * (noise(X, Z / 2, 1.6, "iv") - .5) - (.14 if noise(Z, X, 1.5, "crack") > .8 else 0))
        if mat == "snow":
            return pick(SNOW, .72 + .3 * (noise(x, y, 3, sd) - .3) - (.35 if side else 0))
        if mat == "slab":                                                        # clear at the edges, cloudy in the middle, two long cracks
            e = min(x, y, w - 1 - x, h - 1 - y); q = abs((x * .7 + y + 5 * noise(x, y, 7, "slab")) % 23 - 11); return pick(ICE_, .92 if q < .8 or e == 0 else .42 + .34 * noise(x, y, 6, sd) + .1 * ((x + y // 2) % 9 == 0)) + (255,)
        if mat in ("ice", "icetip"):
            v = tone("crystal", face, x, y, w, h, sd) + (.24 if mat == "icetip" else .40 * (1 - (y + .5) / h) - .26 if side else 0)
            if k == "ice0" and face == "north" and 2 <= y < 9 and 1 <= x < 6 and RUNE[y - 2][x - 1] == "#": return rgb("#e6fffb" if lit else "#17b3bb") + (GLOW,)
            return pick(ICE_, v + .14 * lit) + ((GLOW,) if v > .72 and (lit or mat == "icetip") else (255,))
    return f
RUNE = ("..#..", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "..#..")             # a snow star
def textures():
    out = {}
    for lit in (0, 1):
        im = new(M); px = im.load(); fill(M, px, shader(lit))
        for k, q in M.sheets.items():
            (x0, y0), (w, h) = M.uv[k], M.dims(k)
            for x in range(w):
                lock = x // 3 if q["mat"] == "skirt" else x // 2; n = noise(lock, 0, 1, k); long = h * (.62 + .38 * n) if q["mat"] != "fringe" else h * (.55 + .45 * abs((x + .5) / w * 2 - 1)) - 2 * (lock % 2)
                if q["mat"] == "drip": long = h if x == 0 else 3
                long -= x % 3 * .9
                for y in range(h):
                    if y >= long: continue
                    if q["mat"] == "drip": px[x0 + x, y0 + y] = pick(ICE_, .5 + .4 * y / h) + (255,); continue
                    t = .44 - .22 * y / h + .08 * (x % 3 == 0) + .3 * (noise(lock, y / 5, 1, k + "s") - .5) + (.12 if y > long - 2 else 0) + (.12 if q["mat"] == "fringe" else 0)
                    fur = MANE if q["mat"] == "fringe" else FUR
                    frost = q["mat"] == "skirt" and y > long - 3 + 2 * noise(x, 3, 1.4, k); px[x0 + x, y0 + y] = (pick(SNOW, .3 + .4 * n) if frost else pick(fur, t)) + (255,)
        out[f"frost_mammoth_{lit}"] = im
    return out
SHOW = "frost_mammoth_0"; VIEW = ((0, 24, -12), 84); HIDE = ("berg", "spikes") + tuple(n for n, *_ in M.bones if n.startswith(("slab_", "spike")))
if __name__ == "__main__": show(sys.modules[__name__], "mammoth", HIDE)
