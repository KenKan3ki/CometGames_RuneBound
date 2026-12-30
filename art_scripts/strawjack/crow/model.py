"""A wild crow: model and texture. Heavy bill, cocky tilt, blue-violet shine, dark eyes (Strawjack's crows have glowing ones)."""
import sys; from pathlib import Path; H = Path(__file__).resolve().parent; sys.path.insert(0, "bedrock-mob/scripts")
from modelkit import *; from paintkit import *; from PIL import Image
INKY = ["#0b0a10", "#14131c", "#1e1c2a", "#2a2839", "#38364c", "#4a4864", "#5f6185"]; BILL = ["#17161a", "#25242a", "#36353d", "#4b4a54", "#656471"]; LEG = ["#19181d", "#2b2930", "#403d47"]
M = Model("crow", (64, 64), [], {"visible_bounds_width": 3, "visible_bounds_height": 2, "visible_bounds_offset": [0, 0.5, 0]}, "mcrpg"); LR = (("l", 1), ("r", -1))
def b(n, parent, pivot, r=None): M.bones.append((n, parent, pivot, r))
def c(k, bone, o, s, mat, inf=0, r=None, p=None): M.cube(k, bone, o, s, mat, inf, **({"rot": r, "pivot": p or tuple(a + q / 2 for a, q in zip(o, s))} if r else {}))
def sh(k, bone, o, s, mat, r=None, p=None): M.sheet(k, bone, o, s, mat, **({"rot": r, "pivot": p or tuple(a + q / 2 for a, q in zip(o, s))} if r else {}))
b("root", None, (0, 0, 0)); b("body", "root", (0, 5.6, .4), (-22, 0, 0)); b("head", "body", (0, 8, -2.6), (20, 0, 0)); b("jaw", "head", (0, 9.6, -6), (4, 0, 0)); b("loot", "head", (0, 10, -11), (0, 0, 14)); b("tail", "body", (0, 6.4, 4), (10, 0, 0))
# body: chest, back, rump taper toward the tail
c("chest", "body", (-2.5, 4, -3.4), (5, 5, 5), "body"); c("rump", "body", (-2, 4.4, 1.2), (4, 4, 4), "body", .05); c("belly", "body", (-2, 3.4, -2), (4, 2, 5), "body", -.1)
c("neck", "head", (-1.5, 7.4, -4), (3, 3, 3), "body", .2); c("skull", "head", (-2, 9, -6), (4, 4, 5), "head"); c("ruff", "head", (-1.5, 7.6, -5.4), (3, 2, 2), "ruff", .05, (24, 0, 0))
c("bill", "head", (-1, 10, -8.6), (2, 2, 3), "bill", .02, (5, 0, 0), (0, 11, -6)); c("tip", "head", (-.5, 10.1, -10.8), (1, 1, 3), "bill", .12, (5, 0, 0), (0, 11, -6)); c("loot", "loot", (-1, 9, -11.3), (2, 2, 1), "gold", -.15); c("low", "jaw", (-.5, 9.3, -9.2), (1, 1, 4), "bill", .06)
c("t0", "tail", (-1.5, 6, 3.6), (3, 1, 7), "feather", 0); [c(f"t{d}", "tail", (0 if m > 0 else -2, 5.9, 3.8), (2, 1, 6), "feather", -.08, (0, 12 * m, 0), (.6 * m, 6.4, 4)) for d, m in LR]
for d, m in LR:
    X = lambda x, w: x if m > 0 else -x - w
    b(f"fold_{d}", "body", (2.4 * m, 8.4, -2), (0, 0, -4 * m)); c(f"f1{d}", f"fold_{d}", (X(2.4, 1), 4.8, -2.8), (1, 4, 7), "wing"); c(f"f2{d}", f"fold_{d}", (X(1.9, 1), 5.6, 3.6), (1, 2, 5), "feather", .04, (-5, 0, 0), (2.4 * m, 7, 3.6))
    b(f"wing_{d}", "body", (2.2 * m, 8.2, -1.4), (22, 0, 0)); b(f"wing2_{d}", f"wing_{d}", (8.2 * m, 8.2, -1.4)); c(f"w1{d}", f"wing_{d}", (X(2.2, 6), 7.8, -3), (6, 1, 2), "wing"); sh(f"w2{d}", f"wing_{d}", (X(2.2, 6), 8.1, -1.2), (6, 0, 6), "vane"); c(f"w3{d}", f"wing2_{d}", (X(8.2, 5), 7.8, -3), (5, 1, 2), "wing", -.05); sh(f"w4{d}", f"wing2_{d}", (X(8.2, 9), 8.1, -2.4), (9, 0, 7), "fingers")
    b(f"leg_{d}", "root", (1.4 * m, 4.4, .6)); c(f"thigh{d}", f"leg_{d}", (1.4 * m - 1, 2.8, -.4), (2, 2, 2), "body", -.05); c(f"shank{d}", f"leg_{d}", (1.4 * m - .5, 0, .1), (1, 3, 1), "leg", -.1); b(f"foot_{d}", f"leg_{d}", (1.4 * m, .3, .6)); sh(f"foot{d}", f"foot_{d}", (1.4 * m - 1.5, .06, -2.4), (3, 0, 4), "foot")
M.pack()
def shader(mat, k, f, x, y, w, h):
    sd = f"{k}:{f}"; n = noise(x, y, 2, sd); q = .30 + .30 * (n - .4) + LIGHT[f] * 1.5
    if mat == "bill": return pick(BILL, .42 + .2 * (n - .5) + LIGHT[f] * 1.6 + (.18 if f in SIDE and y == 0 else 0))
    if mat == "gold": return pick(["#8a5a14", "#c98f1e", "#f2c53d", "#ffe98a", "#fffbe0"], .72 - .22 * (x + y) + LIGHT[f] + (.2 if (x, y) == (0, 0) else 0))
    if mat == "leg": return pick(LEG, .4 + .3 * n + LIGHT[f])
    if mat == "head":
        if f in ("east", "west"):
            z = w - 1 - x if f == "east" else x                 # 0 = front
            if (z, y) == (1, 1): return rgb("#0a0709")
            if (z, y) == (2, 1): return rgb("#7d6044")
            if y == 0 and z in (1, 2): return pick(INKY, .12)              # a brow, so it looks sly
        return pick(INKY, q + (.12 if f == "up" else 0))
    if mat == "ruff": return (0, 0, 0, 0) if f in SIDE and y == h - 1 and x % 2 else pick(INKY, .5 + .3 * (n - .5) + LIGHT[f])
    if mat in ("wing", "feather"):                               # rows of feathers with a shine on the edge
        if mat == "feather" and f in ("up", "down"): q += .14 * (x % 2) + .10
        if mat == "wing" and f in SIDE: q += .22 * (y % 2 == 0) + .16 * ((x + y) % 4 == 0) - .05
        return pick(INKY, q + .04)
    return pick(INKY, q + (.14 if (x + 2 * y) % 5 == 0 and f != "down" else 0))
def texture():
    im = new(M); px = im.load(); fill(M, px, shader)
    for k, q in M.sheets.items():
        (x0, y0), (w, h) = M.uv[k], M.dims(k); left = k.endswith("l")
        for x in range(w):
            far = x if left else w - 1 - x
            for y in range(h):                                   # row 0 is the back edge
                back = y; on, t = True, .35
                if q["mat"] == "vane": on = back > 0 or far % 2 == 0; t = .32 + .14 * (far % 2) + .15 * (y > 3)
                elif q["mat"] == "fingers": on = (far % 2 == 0 or back >= 2) and back >= (0, 0, 0, 1, 1, 2, 2, 3, 4)[far] and (far < 5 or y < h - (far - 4) // 2); t = .26 + .15 * (far % 2 == 0) + .12 * (y > 4)
                elif q["mat"] == "foot": on = (x == 1) if y == 0 or y == 1 else x in (0, 1, 2) if y == 2 else x in (0, 2) or x == 1; t = None
                if on: px[x0 + x, y0 + y] = (pick(LEG, .7 if y < 3 else .2) if t is None else pick(INKY, t + .1 * (noise(x, y, 1.5, k) - .5))) + (255,)
    return im
FLYING = [f"{n}_{d}" for n in ("wing", "wing2") for d in "lr"]; SITTING = ["fold_l", "fold_r"]
