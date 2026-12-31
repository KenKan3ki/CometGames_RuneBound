"""The Rune Plane and the Rune Airship: shapes and paint. build.py writes the files.
RunePunk: timber, canvas, rope and iron, and a carved rune stone does the work you would expect of an engine.
x is left/right, the front is -z, 16 = one block, y = 0 is the ground."""
import math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "props"))
from kit import GLOW, LIGHT, Model, Prop, R, noise, pick, rgb

R = {**R, "canvas": ["#8d7a58", "#ab9871", "#c7b68e", "#dccfaa", "#ece2c4"], "dye": ["#1b2348", "#26356b", "#34498c", "#4a63a8", "#6c84c0"], "oak": ["#3a2718", "#543923", "#6f4d2f", "#8a633d", "#a57c50"],
     "leather": ["#3b1816", "#5a2420", "#7a332a", "#964838"], "slate": ["#2f343c", "#434a53", "#5a626b", "#747c83", "#92999d"], "glow": ["#0c7f8c", "#17b3bb", "#4fe3e2", "#a8fbf4", "#e6fffb"], "lamp": ["#f59a2c", "#ffc24a", "#ffe184", "#fff6cf"]}
CARVED = "#1c2530"                                   # a rune with nobody aboard: only a groove
# made up for Runebound, no real alphabet
GLYPHS = ["..#.. .#.#. #...# .#.#. ..#.. #.#.# .###.", "#...# ##.## ..#.. .###. ..#.. #.#.# .#.#.", ".###. #...# ..#.. .#.#. ..#.. #...# .###.", "..#.. .#.#. #.#.# .#.#. ..#.. .#.#. #...#"]
CREST = [".....###.....", "....#.#.#....", "#..#..#..#..#", "##.#.###.#.##", ".#.##.#.##.#.", ".##..###..##.", "..#...#...#..", "..###.#.###..", "....#.#.#....", ".....###....."]

class Ship(Prop):
    def __init__(s, name, size, bones, bounds): Model.__init__(s, name, size, bones, bounds, "mcrpg"); s.n = 0
    def pair(s, bone, o, size, mat, **k):
        """The same box on both sides. bone "x_" becomes x_l and x_r."""
        l, r = (bone + "l", bone + "r") if bone.endswith("_") else (bone, bone); a = s.box(l, o, size, mat, **k); like = k.pop("like", None) or a
        if k.get("rot"): k["rot"] = (k["rot"][0], -k["rot"][1], -k["rot"][2])
        if k.get("pivot"): k["pivot"] = (-k["pivot"][0], *k["pivot"][1:])
        k.pop("key", None); s.box(r, (-o[0] - size[0], o[1], o[2]), size, mat, like=like, **k); return a
    def rope(s, bone, a, b, mat="rope", thick=1):
        d = [q - p for p, q in zip(a, b)]; n = max(1, round(math.dist(a, b))); mid = [(p + q) / 2 for p, q in zip(a, b)]; u = [v / math.dist(a, b) for v in d]
        like = next((k for k, c in s.cubes.items() if c["mat"] == mat and tuple(c["s"]) == (thick, n, thick) and not c.get("like")), None)
        s.box(bone, (mid[0] - thick / 2, mid[1] - n / 2, mid[2] - thick / 2), (thick, n, thick), mat, like=like, rot=(round(math.degrees(math.asin(-u[2])), 2), 0, round(math.degrees(math.atan2(u[0], u[1])), 2)), pivot=tuple(mid))
    def halves(s, bone, o, size, mat, twin=False, **k):
        """A long box as two halves with one texture."""
        half = (size[0], size[1], size[2] // 2); put = s.pair if twin else s.box; a = put(bone, o, half, mat, **k); put(bone, (o[0], o[1], o[2] + half[2]), half, mat, like=a, **k)
    def disc(s, bone, c, r, deep, mat):
        """A round wheel facing front and back, out of three boxes. Each is a hair deeper, so no faces share a plane."""
        for i, (w, h) in enumerate([(2 * r, r), (r, 2 * r), (r * 2 - 4, r * 2 - 4)] if r > 4 else [(2 * r, 2 * r - 2), (2 * r - 2, 2 * r)]):
            s.box(bone, (c[0] - w / 2, c[1] - h / 2, c[2] - deep / 2), (w, h, deep), mat, inf=.04 * i, key=f"{mat}@{c[0]},{c[1]}#{s.n}")

def settle(m):
    """No two faces in one plane, or they flicker: of two untilted boxes that share one, the later grows by a hair until they don't."""
    span = lambda c, i, j: c["o"][i] - c["inf"] if j == 0 else c["o"][i] + c["s"][i] + c["inf"]
    boxes = [c for c in m.cubes.values() if not c.get("rot")]
    for _ in range(20):
        moved = False
        for n, b in enumerate(boxes):
            for a in boxes[:n]:
                for i in range(3):
                    if any(abs(span(a, i, j) - span(b, i, j)) < .06 for j in (0, 1)) and all(min(span(a, k, 1), span(b, k, 1)) - max(span(a, k, 0), span(b, k, 0)) > .01 for k in range(3) if k != i): b["inf"] = round(b["inf"] + .07, 2); moved = True; break
        if not moved: return m
    raise SystemExit(f"{m.name}: faces still share a plane")

def place(c, f, x, y):
    """Where a pixel of a box sits in the model."""
    (ox, oy, oz), (w, h, d) = c["o"], c["s"]
    return {"north": (ox + x + .5, oy + h - y - .5, oz), "south": (ox + w - x - .5, oy + h - y - .5, oz + d), "east": (ox, oy + h - y - .5, oz + d - x - .5), "west": (ox + w, oy + h - y - .5, oz + x + .5),
            "up": (ox + x + .5, oy + h, oz + d - y - .5), "down": (ox + x + .5, oy, oz + d - y - .5)}[f]

def edge(f, x, y, w, h): return (.10 * (x == 0 or y == 0) - .12 * (x == w - 1 or y == h - 1)) if w > 2 and h > 2 else 0
def rune(lit, near): return rgb(R["glow"][3 if near else 2]) + (GLOW,) if lit else rgb(CARVED)
def stamp(rows, x, y, w, h):
    gx, gy = x - (w - len(rows[0])) // 2, y - (h - len(rows)) // 2
    return 0 <= gy < len(rows) and 0 <= gx < len(rows[0]) and rows[gy][gx] == "#"

def shader(m, lit, balloon=None):
    def paint(mat, key, f, x, y, w, h):
        c = m.cubes[key]; X, Y, Z = place(c, f, x, y); L = LIGHT[f]
        if mat in ("oak", "wood"):                                      # planks run along the longest side of the box
            long = max(range(3), key=lambda i: c["s"][i]); P = (X, Y, Z); along = P[long]
            across = {"up": (X, Z), "down": (X, Z), "north": (X, Y), "south": (X, Y), "east": (Z, Y), "west": (Z, Y)}[f]; across = across[0] if long == {"up": 2, "down": 2, "north": 1, "south": 1, "east": 1, "west": 1}[f] else across[1]
            row = math.floor(across / 4); t = .36 + .26 * noise(along / 5, row * 3.1, 1.3, f"{mat}{row}") + .18 * noise(along, across, 2.2, mat) + L + edge(f, x, y, w, h)
            if min(w, h) > 4 and math.floor(across) % 4 == 0: t -= .20
            elif min(w, h) > 4 and math.floor(along + row * 11) % 26 == 0: t -= .16
            return pick(R[mat], t)
        if mat == "balloon":
            (cy, rx, ry, rz) = balloon; d = (X / rx, (Y - cy) / ry, Z / rz); n = math.hypot(*d) or 1
            t = .56 + .34 * d[1] / n - .05 * abs(d[2]) / n + .16 * (noise(X + Z, Y, 5, "sail") - .5); az, side = abs(Z), f in ("east", "west")
            if math.floor(az) % 14 == 0: t -= .15                                                                     # seams of the gores
            ramp = "dye" if az > 28 else "canvas"
            if side and abs(Z) < 13 and abs(Y - cy) < 10:                                                              # the crest, twice as big as a rune, dyed into the cloth
                gx, gy = math.floor((Z + 13) / 2), math.floor((cy + 10 - Y) / 2)
                if CREST[gy][gx] == "#": ramp = "dye"
            if (math.floor(Z), math.floor(Y / 6)) in ((17, 13), (18, 13), (19, 13), (20, 13)) and side: t += .16       # a newer patch
            return pick(R[ramp], t)
        if mat in ("wheel", "wheelb"):                                                                                # the rune wheel: a millstone with a ring of runes
            cx, cy = (float(v) for v in key.split("@")[1].split("#")[0].split(",")); r = math.hypot(X - cx, Y - cy); big = m.wheel
            t = .44 + .30 * noise(X, Y + Z, 2.4, "mill") + L
            if f in ("north", "south"):
                a = (math.degrees(math.atan2(Y - cy, X - cx)) + 360) % 60
                if big * .52 < r < big * .80 and 13 < a < 47 and not (26 < a < 34 and r > big * .66): return rune(lit, r < big * .66)
                if r > big * .84 or big * .36 < r < big * .5: t -= .14
                if r <= big * .3: return pick(R["iron"], .45 + .3 * (Y > cy) + .1 * noise(X, Y, 2, "nail"))
            return pick(R["slate"], t)
        if mat == "rune":
            t = .42 + .34 * noise(X, Y + Z, 3, key) + L + edge(f, x, y, w, h)
            if f in ("north", "south", "east", "west") and min(w, h) >= 5:
                if w >= 5 and h >= 9 and stamp(GLYPHS[(len(key) + ("north", "east", "south", "west").index(f)) % 4].split(), x, y, w, h): return rune(lit, True)
                if w >= 8 and y in (1, h - 2) and x % 3 != 0: return rune(lit, False)
            return pick(R["slate"], t)
        if mat == "lamp": return rgb(R["lamp"][3 if .25 < (x + .5) / w < .75 and .25 < (y + .5) / h < .75 else 1]) + (GLOW,)
        if mat == "rope": return pick(R["rope"], .45 + .25 * ((x + y) % 3 == 0) - .15 * ((x + y) % 3 == 1) + L)
        if mat in ("shieldb", "shieldc"):
            dy, dz = Y - m.shield_y, (Z - m.shield_z + 6) % 12 - 6
            if f in ("east", "west"):
                r = math.hypot(dy, dz)
                if r < 1.6: return pick(R["gold"], .75 - .15 * (dy < 0))
                if r > (4.1 if m.wheel > 8 else 3.2): return pick(R["iron"], .6 + .2 * (dy > 0))
                return pick(R["dye" if (mat == "shieldb") == (dy * dz > 0) else "canvas"], .55 + .05 * dy)
            return pick(R["iron"], .5 + L)
        t = .44 + .26 * noise(x, y, 3, key) + L + edge(f, x, y, w, h) + (.16 if mat in ("gold", "iron") and (x + y) % 6 == 0 else 0)
        return pick(R[mat], t)
    return paint

def cloth(mat, key, x, y, w, h):
    """Canvas on ribs, like a bat's wing: "wing" grows out from the hull along x, "fin" stands up. One scallop between two ribs along the back edge."""
    if mat in ("wingl", "wingr", "tailr", "taill"):
        s, c = (x if mat[-1] == "l" else w - 1 - x), h - 1 - y                                                       # from the root out, from the front back
        ribs = 3
    elif mat == "fin": s, c, ribs = h - 1 - y, x, 3
    elif mat == "pennant": return None if abs(y - (h - 1) / 2) > (h - 1) / 2 * (1 - x / w * .4 * (key == "p1")) else pick(R["dye"], .55 + .25 * noise(x, y, 3, key)- .12 * (y == h - 1))
    span, chord = (h, w) if mat == "fin" else (w, h)
    u = (s + .5) / span; bay = u * ribs; q = bay - math.floor(bay); back = chord * (1 - .30 * u ** 1.5) - 3.2 * math.sin(math.pi * q)
    if c > back or key.startswith("wing_") and s < 3 and c > 14: return None                                       # room for the pilot's shoulders
    if c > back - 1: return pick(R["rope"], .35)
    if q < 1.01 / (span / ribs) and s: return pick(R["oak"], .55 - .2 * (c / chord))
    t = .60 + .18 * noise(s, c, 4, key) + .14 * math.sin(math.pi * q) - .12 * c / chord
    dyed = math.floor(bay) == ribs - 1 and not key.startswith("wing_")
    return pick(R["dye" if dyed else "canvas"], t)

def plane():
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 18, 8), None), ("prop", "body", (0, 19, -34), None), ("tail", "body", (0, 20, 32), None), ("rudder", "tail", (0, 22, 40), None), ("p0", "rudder", (0, 42, 37.4), None), ("p1", "p0", (0, 42, 45.4), None),
         ("stick", "body", (0, 17, -5), None)]
    for q, k in (("l", 1), ("r", -1)): b += [("wing_" + q, "body", (7 * k, 22, -8), (0, 0, -5 * k)), ("out_" + q, "wing_" + q, (30 * k, 22, -8), (0, -6 * k, -7 * k)), ("elev_" + q, "tail", (3 * k, 21, 34), None)]
    m = Ship("rune_plane", (256, 256), b, {"visible_bounds_width": 9, "visible_bounds_height": 5, "visible_bounds_offset": [0, 1.5, 0]}); m.wheel = 8; m.shield_y = 18; m.shield_z = 7
    # hull: a skiff, open where you sit
    m.box("body", (-5, 12, -21), (10, 3, 40), "oak"); m.pair("body", (5, 13, -21), (2, 8, 40), "oak"); m.halves("body", (6.4, 19.3, -22), (1, 2, 42), "gold", True); m.halves("body", (6.3, 13.5, -19), (1, 3, 36), "dye", True); m.pair("body", (6.8, 14, 4), (1, 8, 6), "shieldb"); m.pair("body", (6.85, 15, 3), (1, 6, 8), "shieldb")
    m.box("body", (-5, 14, -20), (10, 6, 13), "oak"); m.box("body", (-5.5, 13, -28), (11, 9, 7), "oak"); m.box("body", (-4.5, 14, -31.5), (9, 9, 4), "iron")
    m.box("body", (-5, 14, 18), (10, 7, 8), "oak"); m.box("tail", (-3.5, 16, 25), (7, 5, 9), "oak"); m.box("tail", (-2, 18, 33), (4, 3, 12), "wood"); m.box("body", (-6.6, 12.6, -24), (13, 9, 2), "iron", inf=.2); m.box("body", (-7, 12.4, 15.5), (14, 9, 2), "iron", inf=.1)
    # the pilot's place
    m.box("body", (-4, 15, 4), (8, 1, 9), "leather"); m.box("body", (-4.5, 15, 13), (9, 10, 2), "leather", rot=(-10, 0, 0), pivot=(0, 15, 13)); m.box("body", (-5, 19.5, -8), (10, 3, 3), "rune", rot=(20, 0, 0)); m.box("stick", (-.5, 15, -3), (1, 7, 1), "wood"); m.box("stick", (-2.5, 21.6, -3.1), (5, 1, 1), "rope")
    # what pulls it: a rune wheel with four paddles
    m.disc("prop", (0, 19, -34), 8, 4, "wheel"); first = None
    for i in range(4): first = m.box("prop", (-2, 26, -34.5), (4, 9, 1), "oak", rot=(0, 24, 90 * i), pivot=(0, 19, -34), like=first) if first else m.box("prop", (-2, 26, -34.5), (4, 9, 1), "oak", rot=(0, 24, 0), pivot=(0, 19, -34))
    m.box("prop", (-2, 17, -38), (4, 4, 3), "iron")
    # wings: canvas on a spar, held up by a standing stone where the two halves meet
    for q, k in (("l", 1), ("r", -1)):
        o = lambda a, n: a if k > 0 else -a - n
        m.sheet("wing_" + q, "wing_" + q, (o(6, 25), 22.5, -13), (25, 0, 27), "wing" + q); m.sheet("out_" + q, "out_" + q, (o(30, 20), 22.5, -13), (20, 0, 22), "wing" + q); m.sheet("elev_" + q, "elev_" + q, (o(2, 17), 20.6, 33), (17, 0, 15), "tail" + q)
    m.pair("wing_", (4, 21.5, -14), (27, 2, 2), "wood"); m.pair("out_", (30, 21.6, -13.8), (20, 1, 1), "wood", inf=.25); m.pair("wing_", (6, 21.4, 2), (25, 1, 1), "wood"); m.pair("out_", (30, 21.5, 1), (15, 1, 1), "wood")
    m.pair("wing_", (26, 9, -15.5), (7, 16, 9), "rune"); m.pair("wing_", (27, 25, -14), (5, 2, 6), "slate"); m.pair("wing_", (28, 27, -13), (3, 1, 4), "slate"); m.pair("wing_", (27, 7, -14), (5, 2, 6), "slate"); m.pair("wing_", (25.5, 20.3, -16), (8, 3, 10), "iron", inf=-.2)
    m.pair("elev_", (2, 20, 32.4), (17, 1, 1), "wood")
    # tail
    m.sheet("fin", "rudder", (0, 21, 37), (0, 18, 15), "fin"); m.box("rudder", (-.5, 20.5, 36.4), (1, 24, 1), "wood")
    for i in range(2): m.sheet(f"p{i}", f"p{i}", (0, 40, 37.4 + 8 * i), (0, 4, 8), "pennant")
    # skids, and the ropes that hold it all
    m.pair("body", (9, 0, -20), (2, 2, 36), "wood"); m.pair("body", (9.1, .1, -25.5), (2, 2, 6), "wood", rot=(-32, 0, 0), pivot=(10, 1, -20), inf=-.1); m.box("body", (-.9, 0, 26), (2, 2, 5), "wood"); m.rope("body", (0, 1, 27), (0, 17, 26), "wood")
    for z in (-15, 10):
        for k in (1, -1): m.rope("body", (10 * k, 1.5, z), (5 * k, 13, z), "iron")
    for k, q in ((1, "l"), (-1, "r")): m.rope("wing_" + q, (6 * k, 14, -13), (26 * k, 21, -13)); m.rope("wing_" + q, (6 * k, 14, 2), (26 * k, 21, 2))
    return m

CY = 88
def airship():
    b = [("root", None, (0, 0, 0), None), ("hull", "root", (0, 20, 0), None), ("core", "hull", (0, 34, 8), None), ("helm", "hull", (0, 28, 21), None), ("wheel", "hull", (0, 21, 58), None), ("rudder", "hull", (0, 10, 50), None),
         ("sky", "root", (0, 62, 0), None), ("lamp_f", "hull", (0, 40, -63), None), ("p0", "sky", (0, 124.5, 33), None), ("p1", "p0", (0, 124.5, 41), None)]
    for q, k in (("l", 1), ("r", -1)): b += [("oar1_" + q, "hull", (17 * k, 17, -16), (0, 0, 10 * k)), ("oar2_" + q, "hull", (17 * k, 17, 14), (0, 0, 10 * k)), ("lamp_" + q, "hull", (13 * k, 46, 46), None)]
    m = Ship("rune_airship", (512, 512), b, {"visible_bounds_width": 11, "visible_bounds_height": 9, "visible_bounds_offset": [0, 3.5, 0]}); m.wheel = 12; m.shield_y = 21; m.shield_z = 6
    # hull: a longship
    m.halves("hull", (-2, 0, -38), (4, 4, 80), "wood"); m.box("hull", (-9, 3, -34), (18, 6, 72), "oak"); m.box("hull", (-14, 8, -38), (28, 7, 80), "oak"); m.pair("hull", (14, 13, -38), (3, 10, 80), "oak")
    m.halves("hull", (16.4, 21.7, -40), (1, 2, 84), "gold", True); m.halves("hull", (16.3, 13.4, -39), (1, 3, 82), "dye", True); m.halves("hull", (13.3, 8.5, -36), (1, 2, 76), "wood", True)
    m.box("hull", (-12, 9, -47), (24, 14, 10), "oak"); m.box("hull", (-7, 7, -54), (14, 17, 8), "oak"); m.box("hull", (-8, 4, -42), (16, 6, 9), "oak"); m.box("hull", (-12.6, 21.6, -47.6), (25, 2, 4), "wood")
    # prow: it climbs, curls back over and carries the bow lamp
    m.box("hull", (-2, 4, -58), (4, 22, 5), "wood"); m.box("hull", (-2, 24, -60), (4, 12, 4), "wood", rot=(12, 0, 0), pivot=(0, 24, -58), inf=-.1); m.box("hull", (-1.5, 34, -64), (3, 12, 3), "wood", rot=(-8, 0, 0), pivot=(0, 34, -62)); m.box("hull", (-1.5, 43, -68), (3, 3, 7), "wood", inf=-.1); m.box("hull", (-1.5, 39.5, -69), (3, 5, 3), "wood", inf=-.2)
    # stern: a raised deck for the helm
    m.box("hull", (-12, 7, 41), (24, 16, 8), "oak"); m.box("hull", (-13.9, 14, 26), (28, 6, 17), "oak"); m.box("hull", (-13, 23, 46), (26, 6, 2), "oak"); m.box("hull", (-14, 28.6, 45.5), (28, 2, 3), "wood"); m.pair("hull", (12, 23, 45), (2, 25, 2), "wood"); m.pair("hull", (14.5, 23, 28), (2, 6, 2), "wood"); m.pair("hull", (14.4, 28.6, 27), (2, 1, 20), "wood")
    m.box("hull", (-5, 20, 32), (10, 5, 6), "wood"); m.box("hull", (-4, 25, 32), (8, 1, 6), "leather"); m.box("hull", (-1.5, 15, 22), (3, 12, 3), "wood")
    m.disc("helm", (0, 28, 20.5), 4, 1, "gold"); [m.box("helm", (-.5, 31.5, 20), (1, 3, 1), "wood", rot=(0, 0, 45 * i), pivot=(0, 28, 20.5), like=None if not i else "spoke", key="spoke" if not i else None) for i in range(8)]
    for z in (-12, -27): m.box("hull", (-13.8, 15, z), (27, 4, 6), "wood", like="bench" if z < -12 else None, key="bench" if z == -12 else None); m.pair("hull", (3.5, 19, z), (9, 1, 6), "leather", **({"key": "seat"} if z == -12 else {"like": "seat"}))
    # shields along the side
    for i, z in enumerate((-30, -18, 6, 18)):
        mat = "shieldb" if i % 2 else "shieldc"; m.pair("hull", (17.2, 16, z - 3), (1, 10, 6), mat); m.pair("hull", (17.25, 18, z - 5), (1, 6, 10), mat)
    # the heart: a standing stone that wants to go up, held down by iron
    m.box("core", (-5, 24, 3), (10, 22, 10), "rune"); m.box("core", (-4, 46, 4), (8, 4, 8), "slate"); m.box("core", (-3, 49.5, 5), (5, 3, 5), "slate"); m.box("core", (-4, 20, 4), (8, 4, 8), "slate"); m.box("hull", (-8, 15, 0), (16, 2, 16), "iron")
    for x in (-7.5, 5.5):
        for z in (.5, 13.5): m.box("hull", (x, 17, z), (2, 14, 2), "iron", like="claw" if (x, z) != (-7.5, .5) else None, key="claw" if (x, z) == (-7.5, .5) else None)
    for z in (.2, 13.8): m.box("hull", (-8, 30, z), (16, 2, 2), "iron", inf=.1)
    m.pair("hull", (6, 29.8, 2), (2, 2, 12), "iron")
    # what pushes it, and what steers
    m.disc("wheel", (0, 21, 58), 12, 4, "wheel"); m.box("hull", (-2, 19, 48), (4, 4, 9), "iron"); first = None
    for i in range(6): k = m.box("wheel", (-3, 31, 57.5), (6, 10, 1), "oak", rot=(0, 28, 60 * i), pivot=(0, 21, 58), like=first); first = first or k
    m.box("rudder", (-1, 0, 49.5), (2, 9, 5), "oak")
    # oars with canvas on them
    for q, k in (("l", 1), ("r", -1)):
        for n, z in ((1, -16), (2, 14)):
            o = lambda a, w: a if k > 0 else -a - w
            m.sheet(f"oar{n}_{q}", f"oar{n}_{q}", (o(18, 27), 17.6, z - 6), (27, 0, 21), "wing" + q); m.rope(f"oar{n}_{q}", (15 * k, 17.5, z - 6), (46 * k, 17.5, z - 6), "wood", 2)
    # lamps
    m.box("lamp_f", (-2.5, 31, -70), (5, 6, 5), "lamp", inf=-.4); m.box("lamp_f", (-3, 36.4, -70.5), (6, 1, 6), "iron"); m.box("lamp_f", (-3, 30.4, -70.5), (6, 1, 6), "iron"); m.rope("lamp_f", (0, 37, -67.5), (0, 40, -67.5), "iron")
    m.pair("lamp_", (10.5, 38, 43.5), (5, 6, 5), "lamp", inf=-.4); m.pair("lamp_", (10, 43.4, 43), (6, 1, 6), "iron"); m.pair("lamp_", (10, 37.4, 43), (6, 1, 6), "iron"); m.pair("lamp_", (12.5, 44, 45.5), (1, 3, 1), "iron")
    # the balloon: crossed boxes, painted as one round thing (shader "balloon")
    def ring(rows, z, l, tag, mat="balloon", inf=0):
        for i, (w, h) in enumerate(rows):
            for side in ((-z - l, z) if z is not None else (-l / 2,)):
                key = f"{tag}{i}"; m.box("sky", (-w / 2, CY - h / 2, side), (w, h, l), mat, inf=inf + .03 * i, **({"like": key} if key in m.cubes else {"key": key}))
    ring([(52, 22), (42, 36), (28, 44)], None, 60, "mid"); ring([(44, 18), (34, 30), (22, 36)], 30, 10, "a"); ring([(34, 14), (26, 22), (16, 28)], 40, 7, "b"); ring([(22, 8), (16, 14), (8, 18)], 47, 5, "c"); ring([(8, 8)], 52, 3, "d", "gold")
    ring([(52, 22), (42, 36), (28, 44)], 21, 2, "band", "rope", .6)
    m.halves("sky", (-2, 62, -46), (4, 3, 92), "wood")
    for z in (-26, 24):
        m.box("sky", (-17, 62.4, z), (34, 2, 2), "wood", like="yard" if z > 0 else None, key="yard" if z < 0 else None)
        for k in (1, -1): m.rope("sky", (15.5 * k, 23, z + (-6 if z < 0 else 8)), (16 * k, 63, z + 1)); m.rope("sky", (16.5 * k, 63, z + 1), (24 * k, 78, z + 1))
    m.rope("sky", (0, 24, -56), (0, 63, -42)); [m.rope("sky", (12.8 * k, 48, 46), (2 * k, 63, 42)) for k in (1, -1)]
    m.sheet("fin", "sky", (0, 98, 32), (0, 24, 24), "fin"); m.sheet("fin_l", "sky", (15, CY, 34), (22, 0, 20), "taill"); m.sheet("fin_r", "sky", (-37, CY, 34), (22, 0, 20), "tailr")
    for i in range(2): m.sheet(f"p{i}", f"p{i}", (0, 122, 33 + 8 * i), (0, 5, 8), "pennant")
    m.box("sky", (-.5, 98, 31.6), (1, 30, 1), "wood"); [m.box("sky", (15 if k > 0 else -37, CY - .5, 33.4), (22, 1, 1), "wood", like="finspar" if k < 0 else None, key="finspar" if k > 0 else None) for k in (1, -1)]
    return m
SHIPS = {"rune_plane": (lambda: settle(plane()), None), "rune_airship": (lambda: settle(airship()), (CY, 26, 22, 55))}
