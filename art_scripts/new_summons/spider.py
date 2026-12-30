"""Spindle Spider: a tailor whose belly is a wheel of red thread. Needles for front legs, thimbles for shoes, pins in its back, a tape measure round its neck. The wheel is what reels its catch in."""
from kit import *; import rigkit
M = Beast("spindle_spider", (128, 128), {"visible_bounds_width": 5, "visible_bounds_height": 7, "visible_bounds_offset": [0, 3, 0]}); b, bb, c, cc, s, ss = M.b, M.bb, M.c, M.cc, M.s_, M.ss
EBONY = ["#17131a", "#251f29", "#37303b", "#4c434f", "#665a67", "#85788a"]; CREAM = ["#8d7a63", "#b39f82", "#d3c2a2", "#ebdfc4", "#f8f1df"]; BIRCH = ["#6b4a2c", "#8f683f", "#b48a57", "#d2ab74", "#e9cc97", "#f6e4bd"]
RED = ["#4d0a1c", "#7a1128", "#a81c35", "#cf3145", "#ea5a5e", "#fb948a"]; STEEL = ["#4a5160", "#6e7887", "#99a4b1", "#c3ccd4", "#e8eef2", "#ffffff"]; TAPE = ["#a8741a", "#d59e2a", "#f2c647", "#fce38a"]
HUB = (0, 14.5, 8)
b("body", "root", (0, 8, -1)); b("chest", "body", (0, 8, -2)); b("head", "chest", (0, 8.5, -7)); bb("fang", "head", (1.4, 5.4, -12.8), (0, 0, -8)); bb("palp", "head", (3.9, 5.6, -11), (4, -14, 0)); b("eyes", "head", (0, 8.5, -13)); b("cradle", "body", (0, 8, 1)); b("wheel", "cradle", HUB)
b("tape", "chest", (5.4, 10, -6), (0, 0, -14)); b("tape2", "tape", (5.5, 4, -6), (0, 0, 8)); [b(f"pin{i}", "chest", p, r) for i, (p, r) in enumerate((((-1.7, 12, -2.6), (6, 0, -14)), ((1.7, 12, -3.4), (14, 0, 10))))]
bb("arm", "chest", (3.4, 9, -5.6), (-62, -36, 0)); bb("needle", "arm_", (3.4, 9, -13.4), (92, 24, 0)); bb("loop", "needle_", (3.4, 9.4, -14.6)); b("cast", "cradle", (0, 14, 5)); b("line", "root", (0, 21, 8))
SPEC = {f"{n}{d}": dict(hip=(3.6 * m, 8, z), foot=(x * m, 0, fz)) for n, z, x, fz in (("a", -4.8, 12.6, -11), ("b", -2.6, 15, -.4), ("c", -.4, 13.6, 10)) for d, m in LR}
L = rigkit.Legs(SPEC, 9, 12.5, 2, "sprawl"); M.bones += L.bones("body")
# chest: a rounded dark thimble of a body, with a cream seam down the middle and pins stuck in it
c("chest", "chest", (-4, 6, -7), (8, 5, 8), "coat"); c("chest2", "chest", (-3, 10.6, -5), (6, 2, 5), "velvet", .3); c("chest3", "chest", (-5, 6.8, -5.4), (10, 3, 5), "coat", .05); c("keel", "chest", (-2.5, 4.8, -6), (5, 2, 6), "under")
c("collar", "chest", (-5, 5.8, -7.2), (10, 6, 2), "tape", .12); s("tape_l", "tape", (5.5, 4, -7), (0, 6, 2), "tape"); s("tape_l2", "tape2", (5.5, -.6, -7), (0, 5, 2), "tape")
for i, (p, _) in enumerate((((-1.7, 12, -2.6), 0), ((1.7, 12, -3.4), 0))): c(f"pin{i}", f"pin{i}", (p[0] - .5, p[1] - .5, p[2] - .5), (1, 4, 1), "steel", -.15); c(f"bead{i}", f"pin{i}", (p[0] - 1, p[1] + 3, p[2] - 1), (2, 2, 2), f"bead{i}", 0)
# head: two big lamps of eyes, two small ones, cream palps like a moustache
c("head", "head", (-5, 5.6, -13), (10, 6, 6), "coat"); c("brow", "head", (-4, 11.4, -12.4), (8, 1, 5), "coat", .1); c("muzzle", "head", (-3, 4.6, -13.2), (6, 2, 4), "coat", .05); s("eyes", "eyes", (-5, 6.6, -13.12), (10, 5, 0), "eyes"); cc("temple", "head*", (4.5, 8.4, -11.6), (1, 2, 2), "side", .05)
cc("fang", "fang", (.4, 3.2, -13.8), (2, 2, 2), "coat", .15); cc("tooth", "fang", (.9, 1.6, -13.3), (1, 2, 1), "steel", 0); cc("palp", "palp", (3.4, 4, -13.6), (1, 2, 3), "coat", .2); cc("palp2", "palp", (3.4, 1.9, -14), (1, 3, 1), "cream", .25)
# needle arms: a sleeve with a cream cuff, then the needle with thread through its eye
cc("arm", "arm", (2.4, 8, -13), (2, 2, 8), "coat", .1); cc("cuff", "arm", (1.9, 7.5, -13.8), (3, 3, 2), "cream", .1); cc("eye_n", "needle", (2.4, 8, -16), (2, 2, 3), "needle_eye", 0); cc("needle", "needle", (2.9, 8.5, -24), (1, 1, 8), "steel", .2); cc("tip", "needle", (2.9, 8.5, -26.6), (1, 1, 3), "steel", -.15); ss("loop", "loop", (3.4, 5, -16.6), (0, 5, 4), "loop")
# the wheel: a drum of thread between two birch discs, on a dark cradle with brass arms
c("cradle", "cradle", (-2, 5.6, .4), (4, 4, 6), "coat", -.06); c("cradle2", "cradle", (-1.5, 5, 6), (3, 3, 3), "under", -.12); c("spinner", "cradle", (-1, 5.2, 8.8), (2, 2, 2), "cream", -.1); cc("strut", "cradle*", (5.6, 5.6, 7), (1, 8, 2), "brass"); c("bar", "cradle", (-7, 5.3, 6.8), (14, 1, 2), "brass", .12); cc("shoulder", "cradle*", (5.4, 5, 6.4), (2, 2, 3), "brass", -.04); cc("hub", "cradle*", (5, 13, 6.5), (2, 3, 3), "brass", .05)
for i, (h, d) in enumerate(((10, 6), (6, 10), (8, 8))): c(f"drum{i}", "wheel", (-3, HUB[1] - h / 2, HUB[2] - d / 2), (6, h, d), "thread", .2 + .05 * i)
for i, (h, d) in enumerate(((14, 6), (6, 14), (12, 10), (10, 12))): cc(f"disc{i}", "wheel*", (3, HUB[1] - h / 2, HUB[2] - d / 2), (2, h, d), "disc", .04 * i)
for k in SPEC:
    j = L.joint(k); m = j["side"]; hx, hy, hz = j["hip"]; kx = j["knee"][0]; X = min(hx, kx)
    c(f"thigh_{k}", f"leg_{k}", (X, hy - 1, hz - 1), (9, 2, 2), "leg", .1); c(f"knee_{k}", f"shin_{k}", (kx - 1.5, hy - 1.5, hz - 1.5), (3, 3, 3), "knee", -.3); c(f"shin_{k}", f"shin_{k}", (kx - 1, hy - 7.5, hz - 1), (2, 6, 2), "leg", 0); c(f"shin2_{k}", f"shin_{k}", (kx - .5, hy - 12.5, hz - .5), (1, 6, 1), "leg", .2); c(f"foot_{k}", f"foot_{k}", (kx - 1.5, hy - 14.5, hz - 1.5), (3, 3, 3), "thimble", -.15)
c("cast", "cast", (-.5, 13.5, 4), (1, 1, 1), "cast", 0); s("line", "line", (-.5, 21, 8), (1, 110, 0), "cast"); s("line2", "line", (0, 21, 7.5), (0, 110, 1), "cast")
M.pack()
def shader(mat, k, f, x, y, w, h):
    sd = f"{k}:{f}"; t = tone("plain", f, x, y, w, h, sd); X, Y, Z = M.where(k, f, x, y); side = f in SIDE
    if mat == "coat":
        if k in ("chest", "head", "brow", "cradle") and f == "up" and abs(X) < 1: return pick(CREAM, .55 + .3 * (y % 2)) if y % 3 else pick(EBONY, .3)        # a row of stitches
        return pick(EBONY, t + .06)
    if mat == "velvet": return pick(["#0d3238", "#15494f", "#1f656b", "#2f858a", "#54a9a8"], t + .1 + (.12 if (x + y) % 4 == 0 and f == "up" else 0))
    if mat == "under": return pick(EBONY, t - .1)
    if mat == "leg": return pick(CREAM, t + .1) if (f == "down" or side) and k.startswith("thigh") and x in (3, 4) and f != "east" else pick(EBONY, t + .12)
    if mat == "knee": return pick(CREAM, t + .1) if f != "down" else pick(EBONY, t)
    if mat == "cream" or mat == "side": return rgb("#8ff3ee") + (GLOW,) if mat == "side" and y == 0 and f in ("east", "west") and x == 1 else pick(CREAM if mat == "cream" else EBONY, t + .16)
    if mat == "steel" or mat == "needle_eye":
        if mat == "needle_eye" and side and f != "north" and x == 1 and y < 2: return pick(RED, .7)
        return pick(STEEL, .45 + .3 * (f == "up" or x == 0) - .3 * (f == "down") + .2 * (noise(x, y, 2, sd) - .5))
    if mat == "thimble":
        if side: return pick(STEEL, .92 if y == h - 1 else .38 if x == 1 and y == 0 else .62 - .2 * (x == w - 1) + .1 * (x == 0))
        return pick(STEEL, .6)
    if mat == "brass": return pick(["#5a3c12", "#86601e", "#b88a2e", "#e2b84c", "#f9e08c"], t + .1)
    if mat == "tape":
        q = X if f in ("north", "south", "up", "down") else Y; return pick(EBONY, .3) if int(math.floor(q)) % 3 == 0 and (y == 0 if f in ("up", "down") else x == 0) else pick(TAPE, t + .25)
    if mat.startswith("bead"): return pick([RED[2:], TAPE, CREAM][int(mat[4])], t + .25)
    if mat == "cast": return pick(RED, .55 + .35 * ((x + y) % 2)) + (GLOW,)
    dy, dz = Y - HUB[1], Z - HUB[2]; r = math.hypot(dy, dz); a = math.degrees(math.atan2(dy, dz))
    if mat == "thread":
        return pick(RED, .42 + .2 * (math.floor(X + 3 + .9 * math.sin(math.radians(a * 2))) % 2) + .18 * (noise(X * 1.4, a / 14, 2, "th") - .5) + .14 * (abs(X) < 1))
    if mat == "disc":
        if f in ("east", "west"):
            if r > 5.6: t = .78 - .5 * max(0, r - 6.6)
            elif r > 4.7: t = .30
            elif r > 2.2: return pick(BIRCH, .62 + .1 * noise(Y, Z, 2, "sp")) if min(abs((a - q + 180) % 360 - 180) for q in range(0, 360, 60)) * r < 52 else pick(RED, .30 + .25 * ((math.floor(r * 1.4)) % 2))
            else: t = .5
            return pick(BIRCH, t + .14 * (noise(Y, Z, 2, "d") - .5))
        return pick(BIRCH, .56 + .2 * (x % 2 == 0) * 0 + .24 * (noise(X, a / 20, 1.5, "rim") - .5) + (.12 if f == "up" else -.12 if f == "down" else 0))
EYES = ("..........", ".aab..baa.", ".abd..dba.", ".bcd..dcb.", "..........")
SHUT = ("..........", "..........", "..........", ".eee..eee.", ".........."); ANGRY = ("..........", ".ee....ee.", ".abe..eba.", ".bcd..dcb.", "..........")
def textures():
    im = new(M); px = im.load(); fill(M, px, shader); out = {}
    for k, q in M.sheets.items():
        (x0, y0), (w, h) = M.uv[k], M.dims(k)
        for y in range(h):
            for x in range(w):
                if q["mat"] == "tape": col = pick(EBONY, .3) if y % 2 == 0 and x == 0 else pick(TAPE, .62 + .2 * (x == 0) - .3 * (k == "tape_l2" and y == h - 1))
                elif q["mat"] == "cast": col = pick(RED, .6 + .3 * (y % 2))
                elif q["mat"] == "loop":
                    if (x, y) not in {(0, 0), (0, 1), (0, 2), (1, 3), (2, 4), (3, 3), (3, 2)}: continue
                    col = pick(RED, .7 - .08 * y)
                else: continue
                px[x0 + x, y0 + y] = col + (255,)
    for i, eyes in enumerate((EYES, SHUT, ANGRY)):
        q = im.copy(); glyph(q.load(), (*M.uv["eyes"], 10, 5), eyes, {"a": "#e9fffb", "b": "#8ff3ee", "c": "#4fe3e2", "d": "#0b4f5e", "e": "#4c434f"}); out[f"spindle_spider_{i}"] = q
    return out
SHOW = "spindle_spider_0"; VIEW = ((0, 9, -3), 44); HIDE = ("line",)
if __name__ == "__main__": show(sys.modules[__name__], "spider", HIDE)
