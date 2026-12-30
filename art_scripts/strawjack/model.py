"""Old Strawjack, model and texture. The crows won: a flock wears the scarecrow that was meant to scare them."""
import math, random, sys; from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, "bedrock-mob/scripts")
from modelkit import *; from paintkit import *; from PIL import Image
COAT = ["#3a1512", "#5a211b", "#7c3126", "#9a4433", "#b45d45", "#c97b5c"]; DENIM = ["#22304a", "#32456a", "#486089", "#6580a6"]; SACK = ["#5b4527", "#7d6238", "#a0824e", "#bd9f68", "#d3b981", "#e5d09f"]
STRAW = ["#6f5520", "#957430", "#b8944a", "#d3b365", "#e8cf8c"]; WOOD = ["#33241a", "#4a3525", "#654a33", "#816145", "#9c7a59"]; CROW = ["#0d0b12", "#17141f", "#231f30", "#343048", "#4d4a6b"]; FELT = ["#241a15", "#372820", "#4d392d", "#66503f", "#7f6752"]
DIRT = ["#2f2015", "#432e1d", "#5a3f28", "#735335", "#8a6843"]; IRON = ["#33373b", "#4d5257", "#6c7278", "#92989d", "#bcc1c4"]; ROPE = ["#4f3a22", "#7a5d36", "#a5834f", "#cbab74"]; BEAK = ["#1b1a1f", "#2e2c33", "#47444c", "#6a666e"]; INK = rgb("#0b090d")
M = Model("strawjack", (256, 128), [], {"visible_bounds_width": 5, "visible_bounds_height": 5, "visible_bounds_offset": [0, 1.6, 0]}, "mcrpg")
UPL = 5; LOW = ("root", "post", "clod")                       # everything that hangs on the post sits 5 px higher than written below
up = lambda bone, v: v if bone in LOW or v is None else (v[0], v[1] + UPL, v[2])
mid = lambda o, s: tuple(a + q / 2 for a, q in zip(o, s))
def b(n, parent, pivot, r=None): M.bones.append((n, parent, up(n, pivot), r))
def c(k, bone, o, s, mat, inf=0, r=None, p=None): M.cube(k, bone, up(bone, o), s, mat, inf, **({"rot": r, "pivot": up(bone, p or mid(o, s))} if r else {}))
def sh(k, bone, o, s, mat, r=None, p=None): M.sheet(k, bone, up(bone, o), s, mat, **({"rot": r, "pivot": up(bone, p or mid(o, s))} if r else {}))
def drum(k, bone, x, y, z, w, h, l, mat, cut=2, inf=0): c(k + "a", bone, (x - w / 2, y, z - l / 2 + cut), (w, h, l - 2 * cut), mat, inf); c(k + "b", bone, (x - w / 2 + cut, y + .04, z - l / 2), (w - 2 * cut, h, l), mat, inf)
def turned(r, a):                                              # first turn round its own stalk by a, then tilt by r: written as one x, y, z rotation
    from render_model import rot; m = rot(r) @ rot((0, a, 0)); y = math.asin(max(-1, min(1, -m[2][0]))); return tuple(round(v, 3) for v in back(m, y))
def back(m, y):
    from render_model import rot; import numpy as np; best = None
    x, z = math.atan2(m[2][1], m[2][2]), math.atan2(m[1][0], m[0][0])
    for sx in (1, -1):
        for sy in (1, -1):
            for sz in (1, -1):
                q = (math.degrees(x) * sx, math.degrees(y) * sy, math.degrees(z) * sz); d = np.abs(rot(q) - m).max()
                if best is None or d < best[0]: best = (d, q)
    assert best[0] < 1e-3 or abs(math.cos(y)) < 1e-3, best; return best[1]
def tuft(k, bone, at, w, h, r=(0, 0, 0), n=2):                 # crossed straw sheets growing up from a point
    for i in range(n): sh(f"{k}{i}", bone, (at[0] - w / 2, at[1], at[2]), (w, h, 0), "tuft", turned(r, 45 + 90 * i), at)
# ---- bones: one post for a leg, everything else hangs on it
b("root", None, (0, 0, 0)); b("post", "root", (0, 0, 0), (3, 0, -2)); b("clod", "post", (0, 2, 0)); b("body", "post", (0, 14, 0), (4, 0, 0)); b("chest", "body", (0, 22, 0), (6, 0, 3)); b("neck", "chest", (0, 31, 0)); b("head", "neck", (0, 32.5, -1), (7, 0, 9)); b("hat", "head", (0, 42.5, 0), (-10, 0, -6))
b("arm_l", "chest", (6, 29.5, 0), (0, 0, -7)); b("fore_l", "arm_l", (12.5, 29.5, 0), (0, 6, 5)); b("arm_r", "chest", (-6, 29.5, 0), (0, 0, -6)); b("fore_r", "arm_r", (-15, 29.5, 0), (0, -14, -8)); b("hand_r", "fore_r", (-21.6, 29.5, 0), (0, 0, 0)); b("fork", "hand_r", (-23, 29.5, -.6), (0, 72, 0))
for i, (x, z, a) in enumerate(((-4.6, -4.6, 0), (4.6, -4.6, 0), (7, 0, 90), (3.6, 4.8, 180), (-3.6, 4.8, 180), (-7, 0, 270))): b(f"tail{i}", "body", (x, 17, z), (-9 - 3 * (i % 2), -a, 0))
b("tail_c", "chest", (1, 21.6, 5), (-34, 8, 6)); b("crow", "fore_l", (20, 31, 0), (0, 24, 2)); b("crow_head", "crow", (20, 36.5, -2.4), (8, -20, 0)); b("peek_a", "chest", (-1, 26, -3), (4, 18, 8)); b("peek_b", "chest", (1, 21.2, -3), (6, -22, -8))
# ---- post and the piece of field he tore out with it
c("post1", "post", (-1.5, 1, -1.5), (3, 14, 3), "wood"); c("post2", "post", (-1.5, 15, -1.5), (3, 18, 3), "wood", -.1); c("split", "post", (-2.3, 6, -1), (1, 7, 2), "wood", 0, (0, 0, 5)); drum("dirt", "clod", 0, 0, 0, 13, 3, 12, "dirt", 3); drum("dirt2", "clod", .4, 3, .3, 8, 2, 8, "dirt", 2, .1); c("clump", "clod", (4.4, 0, -6.4), (4, 2, 4), "dirt", 0, (0, 24, 0)); c("root1", "clod", (-8.4, .4, 1), (3, 1, 1), "wood", 0, (0, 20, -10))
for i, (x, z, h) in enumerate(((-4.4, -3, 8), (3.4, -4, 5), (4.6, 2.8, 10), (-3.4, 4, 7), (.6, 4.8, 6))): tuft(f"wheat{i}", "clod", (x, 2.6, z), 6, h, (4, 20 * i, 6))
# ---- the coat: open in front, black inside, somebody home
c("dark", "chest", (-4, 17, -2.6), (8, 13, 5), "ink"); c("back", "chest", (-7, 16, 2.4), (14, 15, 3), "coat"); c("side_l", "chest", (4.6, 16.4, -3.6), (3, 14, 6), "coat", .05); c("side_r", "chest", (-7.6, 16.4, -3.6), (3, 14, 6), "coat", .05); c("lap_l", "chest", (3, 16, -5.4), (4, 14, 2), "coat", .1, (0, -8, 0)); c("lap_r", "chest", (-7, 16, -5.4), (4, 14, 2), "coat", .1, (0, 8, 0))
c("yoke", "chest", (-7, 28, -4.4), (14, 3, 9), "coat", .2); c("col_l", "chest", (2, 25.6, -5.7), (4, 5, 1), "coat2", .1, (0, 0, -26)); c("col_r", "chest", (-6, 25.6, -5.7), (4, 5, 1), "coat2", .1, (0, 0, 26)); drum("belt", "body", 0, 15.4, 0, 14, 2, 10, "rope", 2, .1); c("knot", "body", (-4.4, 14.9, -6.1), (2, 3, 1), "rope", .2); c("end1", "body", (-4, 7.4, -6), (1, 8, 1), "rope", -.05, (-7, 0, 4), (-3.5, 15, -5.6)); c("end2", "body", (-4.5, 6, -6.4), (2, 2, 2), "rope", -.1, (-7, 0, 4), (-3.5, 15, -5.6)); c("patch", "chest", (4.2, 18.4, -5.9), (3, 4, 1), "denim", 0, (0, -8, 6))
drum("gut", "body", 0, 12.4, 0, 8, 5, 7, "straw", 2)
for i, (w, h) in enumerate(((5, 6), (5, 8), (8, 9), (7, 12), (7, 14), (8, 11))): x, z = ((-4.6, -4.6), (4.6, -4.6), (7, 0), (3.6, 4.8), (-3.6, 4.8), (-7, 0))[i]; c(f"flap{i}", f"tail{i}", (x - w / 2, 17 - h, z - .5), (w, h, 1), "ragged", .02 * i)
tuft("st_gut", "body", (0, 12.6, -1), 9, 6, (180, 0, 0)); c("tear", "chest", (-1.6, 20, 4.8), (5, 6, 1), "ink", -.1, (0, 0, 12)); c("btail", "tail_c", (-1, 20.6, 5.2), (4, 1, 7), "plumeb", 0); c("bwing", "tail_c", (2.2, 21, 4.6), (1, 5, 7), "plumeb", 0, (34, 26, 0)); tuft("st_back", "chest", (-2.6, 20.6, 5.4), 6, 5, (70, 0, 24)); tuft("st_neckl", "neck", (3.6, 30.4, -1), 8, 7, (0, 0, -58)); tuft("st_neckr", "neck", (-3.6, 30.4, -1), 8, 7, (0, 0, 58))
# ---- arms: the crossbeam. Left the sleeve is gone and a crow sits there, right a fist of straw
c("beam_l", "arm_l", (5, 28, -1.5), (8, 3, 3), "wood", -.05); drum("slv_l", "arm_l", 8.6, 26.4, 0, 6, 6, 7, "coat", 1, .1); c("beam_l2", "fore_l", (12, 28, -1.5), (14, 3, 3), "wood", -.12); c("wrap", "fore_l", (13.6, 28, -1.5), (2, 3, 3), "rope", .25); c("rag_l", "arm_l", (7, 20.4, 2.6), (5, 6, 1), "ragged", 0, (6, 0, 0), (9, 26.6, 3))
c("beam_r", "arm_r", (-16, 28, -1.5), (11, 3, 3), "wood", -.05); drum("slv_r", "arm_r", -10.6, 26, 0, 10, 7, 7, "coat", 1, .1); drum("cuff", "fore_r", -17.4, 25.2, 0, 7, 8, 8, "coat", 1, .15); c("rag_r", "fore_r", (-20.4, 17.4, 2.4), (6, 8, 1), "ragged", 0, (8, 0, 0), (-17.4, 25.6, 3)); c("rag_r2", "fore_r", (-20.6, 19.4, -3.4), (5, 6, 1), "ragged", 0, (-6, 0, 0), (-17.4, 25.6, -3)); c("patch2", "arm_r", (-12.6, 27.6, -4), (4, 4, 1), "denim", 0, (0, 0, -9))
drum("fist", "hand_r", -23, 27, -.6, 5, 5, 6, "strawx", 1); c("wrist", "hand_r", (-21.4, 27.4, -2.4), (1, 4, 4), "rope", .45); tuft("st_h1", "hand_r", (-24.6, 29.5, -.6), 8, 7, (0, 0, 84)); tuft("st_h2", "hand_r", (-20.6, 29.5, -.6), 7, 5, (0, 0, -70))
# ---- pitchfork
P, Q = -23, -.6; c("shaft", "fork", (P - 1, 5, Q - 1), (2, 40, 2), "wood", -.25); c("socket", "fork", (P - 1, 43, Q - 1), (2, 4, 2), "iron", .1); c("bar", "fork", (P - 5, 46.6, Q - .5), (10, 1, 1), "iron", .2)
for i, x in enumerate((-4.5, -.5, 3.5)): c(f"tine{i}", "fork", (P + x, 47.4, Q - .5), (1, 9 + (i == 1), 1), "iron", .12, (6, 0, 0), (P, 47.4, Q))
# ---- head: a burlap sack with a crow inside
drum("sack", "head", 0, 32.8, -.8, 11, 10, 10, "sack", 1); c("chin", "head", (-4.5, 31.6, -5), (9, 2, 8), "sack", .1); drum("tie", "neck", 0, 30.6, -.6, 7, 1, 7, "rope", 1, .2); drum("ruff", "neck", 0, 28.6, -.6, 9, 2, 8, "strawv", 1, .4); c("ear", "head", (4.6, 40, -2), (3, 3, 3), "sack", 0, (0, 0, -32))
c("beak1", "head", (-1, 37, -8.2), (2, 2, 3), "beak", .2, (10, 0, 0), (0, 38, -5.4)); c("beak2", "head", (-.5, 36.6, -10.6), (1, 2, 3), "beak", .15, (16, 0, 0), (0, 38, -7)); c("brow_l", "head", (.8, 41, -6.6), (5, 1, 2), "sack", .1, (0, 0, -16)); c("brow_r", "head", (-5.8, 41, -6.6), (5, 1, 2), "sack", .1, (0, 0, 16))
# ---- hat: wide, bent, the point gone soft
drum("brim", "hat", 0, 42, 0, 18, 1, 17, "felt", 3); c("brl", "hat", (8, 41.6, -5.5), (5, 1, 11), "felt", .05, (0, 0, -24), (8.5, 42.5, 0)); c("brr", "hat", (-13, 41.6, -5.5), (5, 1, 11), "felt", .05, (0, 0, 16), (-8.5, 42.5, 0)); drum("crown", "hat", 0, 43, .3, 11, 4, 11, "felt", 1); drum("band", "hat", 0, 43, .3, 11, 2, 11, "band", 1, .2); drum("crown2", "hat", -.4, 47, 1, 8, 4, 8, "felt", 1); c("tip", "hat", (-3.6, 50, -.6), (6, 3, 5), "felt", 0, (-14, 0, 20)); c("tip2", "hat", (-6.6, 50.6, .4), (4, 2, 3), "felt", 0, (-10, 0, 52)); tuft("st_hat", "hat", (5, 45, -3), 6, 6, (0, 0, -58)); c("plume", "hat", (5, 43, -1), (1, 11, 4), "plume", -.45, (-24, 40, -24), (5.5, 44, .5))
# ---- crows
def crowhead(k, bone, x, y, z): c(k + "h", bone, (x - 2, y - 2, z - 4), (4, 4, 4), "crowh"); c(k + "b1", bone, (x - 1, y - 1.4, z - 6), (2, 2, 2), "beak", -.05); c(k + "b2", bone, (x - .5, y - 1.6, z - 7.6), (1, 2, 2), "beak", -.1)
c("cb", "crow", (17.5, 32, -3), (5, 5, 7), "crow", 0, (-18, 0, 0)); c("cwl", "crow", (22, 32.6, -1.6), (1, 4, 8), "crow", .1, (-22, 5, 0)); c("cwr", "crow", (17, 32.6, -1.6), (1, 4, 8), "crow", .1, (-22, -5, 0)); c("ct", "crow", (18.5, 30.6, 3), (3, 1, 6), "crow", 0, (-14, 0, 0)); c("cl1", "crow", (18.4, 31, -1), (1, 2, 1), "beak", -.1); c("cl2", "crow", (20.6, 31, -1), (1, 2, 1), "beak", -.1)
crowhead("c", "crow_head", 20, 38, -.6); crowhead("pa", "peek_a", -1, 26, -2.2); crowhead("pb", "peek_b", 1, 21.2, -1.6)
# ---- the flock: seven crows that are scaled to nothing until he bursts, and one that brings the pitchfork back
FLOCK = [f"flock{i}" for i in range(7)] + ["fetch"]
for i, n in enumerate(FLOCK):
    x, y, z = .37 * i - 1.3, 27 + .23 * i, .29 * i; b(n, "root", (x, y, z)); b(n + "_l", n, (x + 1.5, y + 1, z)); b(n + "_r", n, (x - 1.5, y + 1, z)); q = "flk"
    c(f"{n}b", n, (x - 1.5, y - 1.5, z - 3), (3, 3, 6), "crow"); c(f"{n}h", n, (x - 1.5, y - .6, z - 5.4), (3, 3, 3), "crows", .05); c(f"{n}k", n, (x - .5, y - .2, z - 7.2), (1, 1, 2), "beak", .1); sh(f"{n}t", n, (x - 1.5, y + .4, z + 2.8), (3, 0, 4), "wing")
    sh(f"{n}wl", n + "_l", (x + 1.5, y + 1, z - 2.4), (8, 0, 5), "wing"); sh(f"{n}wr", n + "_r", (x - 9.5, y + 1, z - 2.4), (8, 0, 5), "wing")
M.pack()
# ---- the pitchfork arm: upper arm and forearm without twist, elbow hanging, the fist closed round the shaft
import numpy as np; from rigkit import Rig, flip
def least(a, b_):                                              # smallest turn that takes direction a to b
    v = np.cross(a, b_); c_ = float(a @ b_); K_ = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K_ + K_ @ K_ / (1 + c_) if c_ > -.999 else np.diag([-1., -1, 1])
unit = lambda v: np.array(v, float) / np.linalg.norm(v)
UPPER, LOWER, IN_FIST = 9.0, 6.6, np.array([1.4, 0, -.6])
def arm_pose(rk, clip, t, grip, axis, hint=(-.45, -1, .5), local=False, old=None):
    """grip: from the shoulder, in the chest's own directions; axis: where the tines point, in the world (local: seen from the chest). Returns the three rotations."""
    C_ = rk.place(clip, "chest", t)[0]; free = {k: v for k, v in clip.items() if k not in ("arm_r", "fore_r", "hand_r")}; S = rk.place(free, "arm_r", t)[1]; G = S + C_ @ flip(grip); a = unit(flip(axis)); a = C_ @ a if local else a; h = C_ @ unit(flip(hint)); fx = unit(G - S)
    for _ in range(5):                                          # wrist, then elbow, then the fist again
        x = unit(fx - (fx @ a) * a); H = np.stack([x, a, np.cross(x, a)], 1); d = G - H @ IN_FIST - S; L_ = np.linalg.norm(d); u = d / L_; L_ = min(L_, UPPER + LOWER - .05); q = (UPPER ** 2 + L_ ** 2 - LOWER ** 2) / (2 * L_); side = unit(h - (h @ u) * u); el = S + u * q + side * math.sqrt(max(0, UPPER ** 2 - q * q)); w = S + u * L_; fx = unit(w - el)
    A_ = least(C_[:, 0], unit(el - S)) @ C_; F_ = least(A_[:, 0], fx) @ A_; out, full = {}, dict(free)
    for n, m in (("arm_r", A_), ("fore_r", F_), ("hand_r", H)):
        r, _ = rk.pin(full, n, (m, np.zeros(3)), t); r = rk.near(n, r, (old or {}).get(n, [0, 0, 0])); full[n] = {"rotation": r}; out[n] = r
    return out
READY = ((-8.5, -9, -8), (.10, .80, -.60)); CROSS = {n: next(q[3] for q in M.bones if q[0] == n) for n in ("arm_r", "fore_r", "hand_r")}      # CROSS: arm straight out, as he stands in the field
for n, r in arm_pose(Rig(M.geometry()), {}, 0, *READY).items():
    i = next(i for i, q in enumerate(M.bones) if q[0] == n); q = M.bones[i]; M.bones[i] = (*q[:3], tuple(round((a or 0) + e, 2) for a, e in zip(q[3] or (0, 0, 0), r)))
CROSS = {n: tuple(a - b_ for a, b_ in zip(v, next(q[3] for q in M.bones if q[0] == n))) for n, v in CROSS.items()}
def where(k, f, x, y):
    (ox, oy, oz), (sx, sy, sz) = M.cubes[k]["o"], M.cubes[k]["s"]; Y = oy + sy - y - .5
    return {"north": (ox + x + .5, Y, oz), "south": (ox + sx - x - .5, Y, oz + sz), "west": (ox + sx, Y, oz + sz - x - .5), "east": (ox, Y, oz + x + .5), "up": (ox + x + .5, oy + sy, oz + sz - y - .5), "down": (ox + x + .5, oy, oz + sz - y - .5)}[f]
FACE = {}                                                      # painted by hand on the front of the sack: (x from the middle, y in the model)
def face():                                                    # y counts from the bottom row of the sack
    rows = {8: ".HH.......HH.", 7: ".HHHH...HHHH.", 6: "..HeE...EeH..", 5: "...HH...HH...", 4: ".H.........H.", 3: ".HH.s.s.s.HH.", 2: "..HHHHHHHHH..", 1: "....s.s.s...."}
    for y, r in rows.items():
        for x, ch in enumerate(r):
            if ch != ".": FACE[(x - 6, y)] = {"H": "hole", "e": "eye2", "E": "eye", "s": "stitch"}[ch]
face()
SKIN = 0
def shader(mat, k, f, x, y, w, h):
    v = shade(mat, k, f, x, y, w, h)
    if SKIN == 2 and mat != "crows" and len(v) == 4 and v[3] == GLOW: return INK if mat == "sack" else rgb(CROW[1])
    if SKIN == 1 and not (len(v) == 4 and v[3] == 0):
        X, Y, Z = where(k, f, x, y)
        if len(v) == 4 and v[3] == GLOW: return (rgb("#ff5a1f") if v[:3] != rgb("#ffe27a") else rgb("#ffd0a0")) + (GLOW,)
        if mat in ("coat", "coat2", "ragged", "straw", "strawx", "strawv", "felt", "band", "denim"):
            e = noise(X * 1.1 + Z, Y * .8, 3.2, "ember") + (.10 if mat == "ragged" and y > h - 5 else 0); return rgb("#ffcf5c") + (GLOW,) if e > .86 else rgb("#ff7a22") + (GLOW,) if e > .79 else rgb("#2a0f0a") if e > .70 else tuple(round(a * .72) for a in v[:3])
    return v
def shade(mat, k, f, x, y, w, h):
    X, Y, Z = where(k, f, x, y); sd = f"{k}:{f}"; n = noise(x, y, 2.4, sd); side = f in SIDE; t = tone("plain", f, x, y, w, h, sd); U = X if f in ("north", "south") else Z
    if mat in ("coat", "coat2", "ragged"):                      # worn flannel: a soft check that runs on over all parts, darker and frayed at the bottom
        if mat == "ragged" and side and y > h - 2 - 3 * noise(x * 1.7, 3, 1.3, k): return (0, 0, 0, 0)
        if mat == "ragged" and f == "down": return (0, 0, 0, 0)
        q = .46 + .20 * (n - .5) + LIGHT[f] * .9 - (.12 if mat == "coat2" else 0) - (.16 * y / h if mat == "ragged" else 0); a, v = math.floor(U + 40) % 6, math.floor(Y) % 6
        q += -.14 * (a in (0, 1)) - .14 * (v in (0, 1)) + .16 * (a == 4) + .10 * (v == 4) if f in SIDE else 0
        return pick(COAT, q)
    if mat == "denim": return rgb(SACK[4]) if f == "north" and (x, y) in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)) else pick(DENIM, t + .06)
    if mat == "sack":
        q = .56 + .24 * (n - .5) + LIGHT[f] * .8 + .07 * ((x + y) % 2) - (.22 * (y + 1) / h if side and h > 4 else 0) + .08 * (y == 0 and side)
        if f == "north" and k in ("sacka", "sackb") and (m := FACE.get((math.floor(X), h - 1 - y))): return {"hole": INK, "eye": rgb("#ffb52e") + (GLOW,), "eye2": rgb("#ffe27a") + (GLOW,), "stitch": rgb("#3a2a18")}[m]
        return pick(SACK, q)
    if mat == "strawx": s_ = noise(y * 2.3, x / 5, 1, sd + "s") if side or f in ("up", "down") else noise(x * 2, y * 2, 1, sd); return pick(["#5c4212"] + STRAW, .15 + .85 * s_ + LIGHT[f])
    if mat == "strawv": s_ = noise(x * 2.3, y / 5, 1, sd + "s"); return (0, 0, 0, 0) if side and y == h - 1 and x % 3 == 0 else pick(["#5c4212"] + STRAW, .15 + .85 * s_ + LIGHT[f])
    if mat == "plumeb": return (0, 0, 0, 0) if (f in ("up", "down") and (y if f == "down" else y) == 0 and x % 2) else pick(CROW, .4 + LIGHT[f] + .3 * ((x if f in ("up", "down") else y) % 2))
    if mat == "plume":                                          # one feather: narrow at both ends, pale quill, two nicks; only its two broad sides are painted
        z = math.floor(Z - M.cubes[k]["o"][2]); vane = {0: (1,), 1: (1, 2), 5: (0, 1, 2), 8: (1, 2), 9: (1,), 10: (1,)}.get(y, (0, 1, 2, 3) if y in (3, 4, 6) else (0, 1, 2)); return pick(CROW, 1 if z == 1 else .35 + .2 * (z == 0) + .1 * (y % 2)) if f in ("east", "west") and z in vane else (0, 0, 0, 0)
    if mat == "straw": return pick(STRAW, .42 + .5 * (noise(x * 2.2, y / 4, 1, sd) - .4) + LIGHT[f])
    if mat == "wood": return pick(WOOD, tone("bark", f, x, y, w, h, sd) + .1)
    if mat == "ink": return INK
    if mat == "crows": return rgb("#ffd34d") + (GLOW,) if f in ("east", "west") and y == 1 and x == 1 else pick(CROW, .45 + LIGHT[f] + .3 * (n - .5))
    if mat in ("crow", "crowh"):
        if mat == "crowh" and f in ("east", "west") and (y, x if f == "west" else w - 1 - x) in ((1, 2), ): return rgb("#ffd34d") + (GLOW,)
        if mat == "crowh" and f == "north" and y == 1 and x in (0, 3): return rgb("#ffd34d") + (GLOW,)
        return pick(CROW, .34 + .5 * (n - .5) + LIGHT[f] * 1.4 + .16 * (side and x % 3 == 0 and h > 3 and mat == "crow"))
    if mat == "beak": return pick(BEAK, t + .1)
    if mat == "felt": return pick(FELT, .40 + .16 * (n - .5) + LIGHT[f] * 1.3 + .14 * (side and y == 0) - .1 * (side and y == h - 1 and h > 2))
    if mat == "band": return pick(COAT, .5 + LIGHT[f] + .1 * (n - .5))
    if mat == "dirt": return pick(["#4c6b26", "#5f8330", "#78a03e"], n) if f == "up" and n > .45 else pick(DIRT, .4 + .5 * (n - .5) + LIGHT[f])
    if mat == "iron": return pick(IRON, t + (.2 if side and x == 0 else 0) - .2 * (noise(x, y, 2, sd) > .72))
    if mat == "rope": return pick(ROPE, .5 + .3 * ((x + y) % 3 == 0) - .2 * ((x + y) % 3 == 1) + LIGHT[f])
def texture(skin=0):
    global SKIN; SKIN = skin
    im = new(M); px = im.load(); fill(M, px, shader)
    for k, q in M.sheets.items():
        if q["mat"] == "wing":
            (x0, y0), (w, h) = M.uv[k], M.dims(k)
            for x in range(w):
                far = x if k.endswith("wl") else w - 1 - x
                for y in range(h):
                    if w == 3 and (y == 0 and x != 1) or w > 3 and (y > 0 or far < 7) and (y < h - far // 2 or far < 3) or w == 3 and y: px[x0 + x, y0 + y] = pick(CROW, (.85 if (x + y) % 3 == 0 else .4)) + (255,)
            continue
        (x0, y0), (w, h) = M.uv[k], tuple(abs(v) for v in M.dims(k)); r = random.Random(k)
        for s in range(max(4, w)):                              # single stalks that fan out from the middle of the foot
            a, e = w / 2 + r.uniform(-1.4, 1.4), r.uniform(0, w - 1) if s > 1 else (0, w - 1)[s]; top = r.uniform(0, h * .45); col = r.uniform(.25, .95)
            for y in range(h):
                if y < top: continue
                u = (h - 1 - y) / max(1, h - 1); x = round(a - .5 + (e - a + .5) * u); px[x0 + min(w - 1, max(0, x)), y0 + y] = rgb("#ff8a2a") + (GLOW,) if skin == 1 and y < top + 2 else pick(STRAW, col - .25 * (1 - u) + (.25 if y < top + 2 else 0)) + (255,)
    return im
