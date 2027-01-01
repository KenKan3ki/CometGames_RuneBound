"""The Rune Plane, the Rune Airship, the Rune Sling and the Rune Raft: shapes and paint. build.py writes the files.
The look follows John's RunePunk style guide: a dark wood body somebody made by hand, an amethyst crystal as the source, and carved runes that say what it does.
No engine, propeller, balloon or lamps; brass only at the joints; violet glow only on the runes and the crystal.
x is left/right, the front is -z, 16 = one block, y = 0 is the ground."""
import math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "props"))
from kit import GLOW, LIGHT, Model, Prop, noise, pick, rgb
import legs

R = {"wood": ["#1f150b", "#341f14", "#45291c", "#5c3a22", "#74502f"], "iron": ["#17191f", "#2a2d36", "#3d4049", "#55575f", "#7f828b"], "brass": ["#5a3410", "#966822", "#d4a23e", "#ffe282"], "stone": ["#383b3d", "#4a4d4e", "#5c5f5f", "#707370", "#858881"],
     "cloth": ["#96703f", "#c39a5e", "#dbb87c", "#ecd3a0", "#f8e8c4"], "leather": ["#2e1a12", "#4a2a1c", "#663a25", "#7f4d31"], "fire": ["#c8480f", "#f0761d", "#ffb13d", "#fff0b8"], "soot": ["#13111b", "#201c2d", "#312b44", "#463e60"], "rope": ["#4b3520", "#6c4e2e", "#8f6b40", "#b38c58"], "crystal": ["#4b2a86", "#6b3bb0", "#8a4fd0", "#b17df0", "#d7b2ff", "#f7ecff"]}
# the two signs, as they are drawn in the guide. a, b, c: dimmer at the ends of a line, brightest in one spot
SIGNS = {"lift": "...b... ..b.b.. .b...b. a.....a ...a... ...c... .accca.".split(), "push": "a..a... b...b.. b....b. b.....c b....b. b...b.. a..a...".split(),
         "turn": "..bbb.. .b...b. b.....b b..c..b .....ab a...ba. .aaa...".split(),
         "heat": "...c... ..b.b.. .b...b. .b.a.b. b.a.a.b .b...b. ..aaa..".split(),
         "guar": "abbbbba b.....b b..c..b b..c..b .b...b. ..b.b.. ...a...".split(),
         "call": "...c... ..b.b.. ..b.b.. .b...b. .b...b. aaaaaaa ...c...".split()}   # invented for the Call Bell: a bell   # invented for the Rune Ballista: a shield   # invented for the Rune Forge: a flame with a flame inside   # invented for the Rune Drill (January 1, 2027): a ring that doesn't close, with its hub
INKS = {"a": "#b17df0", "b": "#d7b2ff", "c": "#f7ecff"}
COLD, WOKEN, LIT = range(3)                          # nobody aboard; aboard and still on the ground: all but the Lift runes; in the air: all of them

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
            s.box(bone, (c[0] - w / 2, c[1] - h / 2, c[2] - deep / 2), (w, h, deep), mat, inf=.04 * i)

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

def lower(m, by):
    down = lambda v: (v[0], v[1] - by, v[2])
    for c in (*m.cubes.values(), *m.sheets.values()): c["o"] = down(c["o"]); c.update({"pivot": down(c["pivot"])} if c.get("pivot") else {})
    m.bones = [(n, up, down(at) if up else at, turn) for n, up, at, turn in m.bones]; return m

def place(c, f, x, y):
    """Where a pixel of a box sits in the model."""
    (ox, oy, oz), (w, h, d) = c["o"], c["s"]
    return {"north": (ox + x + .5, oy + h - y - .5, oz), "south": (ox + w - x - .5, oy + h - y - .5, oz + d), "east": (ox, oy + h - y - .5, oz + d - x - .5), "west": (ox + w, oy + h - y - .5, oz + x + .5),
            "up": (ox + x + .5, oy + h, oz + d - y - .5), "down": (ox + x + .5, oy, oz + d - y - .5)}[f]

def edge(f, x, y, w, h): return (.10 * (x == 0 or y == 0) - .12 * (x == w - 1 or y == h - 1)) if w > 2 and h > 2 else 0

def shader(m, glow):
    def paint(mat, key, f, x, y, w, h):
        c = m.cubes[key]; X, Y, Z = place(c, f, x, y); L = LIGHT[f]
        if mat == "chest":                                              # wood, and open at the top
            if f == "up" and 0 < x < w - 1 and 0 < y < h - 1: return pick(R["wood"], .02 + .16 * (y == 1))
            mat = "wood"
        if mat == "wood":                                               # planks run along the longest side of the box
            long = max(range(3), key=lambda i: c["s"][i]); P = (X, Y, Z); flat = {"up": (0, 2), "down": (0, 2), "north": (0, 1), "south": (0, 1), "east": (2, 1), "west": (2, 1)}[f]
            across = P[flat[0] if long == flat[1] else flat[1]]; along = P[long]; row = math.floor(across / 4)
            t = .44 + .28 * noise(along / 5, row * 3.1, 1.3, f"wood{row}") + .16 * noise(along, across, 2.2, "wood") + L + edge(f, x, y, w, h)
            if min(w, h) > 4 and (math.floor(across) % 4 == 0 or math.floor(along + row * 11) % 26 == 0): t -= .24
            return pick(R["wood"], t)
        if mat == "fire":                                               # the forge's fire: burning while it works, embers when it's cold
            t = .25 + .55 * noise(x, y * 1.6, 2, key) + .25 * (1 - y / max(1, h))
            return pick(R["fire"], t) + (GLOW,) if glow else pick(R["soot"], .35 + .5 * noise(x, y, 2, key))
        if mat == "soot": return pick(R["soot"], .3 + .4 * noise(x, y, 2, key))
        if mat == "crystal":
            t = .30 + .20 * (((x * 2 + y) // 3) % 3) + .20 * noise(x, y, 3, key) + L * .6 + (.18 if x == 0 or y == 0 else 0)
            return pick(R["crystal"][2:] if glow else R["crystal"], t if glow else t - .25) + ((GLOW,) if glow else ())
        if ":" in mat:                                                  # a carved stone, an odd number of pixels wide and high where it shows, so the 7 pixel sign sits in the middle. "lift:down" has its sign on that face, "push2:south" twice as big
            name, face = mat.split(":"); size = 2 if name[-1] == "2" else 1; sign = SIGNS[name[:4]]
            if f == face or face == "out" and f in ("east", "west"):
                a, b, W, H = (x, h - 1 - y, w, h) if f == "up" and name[:4] == "lift" else (y, x, h, w) if f == "up" else (x, h - 1 - y, w, h) if f == "down" else (x, y, w, h)              # up: the sign points to the front
                at = lambda a, b: (lambda q, r: sign[r][q] if 0 <= q < 7 and 0 <= r < 7 else ".")((a - (W - 7 * size) // 2) // size, (b - (H - 7 * size) // 2) // size)
                assert (W - 7 * size) % 2 == (H - 7 * size) % 2 == 0, (key, W, H); ink, lit = at(a, b), glow == LIT or glow == WOKEN and name[:4] in ("push", "turn", "heat")
                if ink != ".": return rgb(INKS[ink]) + (GLOW,) if lit else rgb("#26282b")
                if at(a, b + 1) != ".": return pick(R["stone"], .05)      # carved, not painted: dark above the groove, light under it
                if at(a, b - 1) != ".": return pick(R["stone"], 1)
            return pick(R["stone"], .40 + .28 * noise(X / 2.2, Y + Z, 1.7, "stone") + L + edge(f, x, y, w, h))
        t = .42 + .26 * noise(x, y, 3, key) + L + edge(f, x, y, w, h) * (1.6 if mat in ("iron", "brass") else 1)
        return pick(R[mat], t)
    return paint

def cloth(mat, key, x, y, w, h):
    """Parchment on dark wood ribs: "wing" is a dragonfly's, along x from the body out; "sail" stands up from the rail, in two pieces."""
    if mat[:4] == "wing" or mat[:4] == "tail":
        s, c = (x if mat[-1] == "l" else w - 1 - x), h - 1 - y; u = (s + .5) / w; front = 0 if u < .9 else (u - .9) * 22; back = h * (.40 + .60 * math.sin(math.pi * (.10 + .74 * u))) - (max(0, u - .9) * 25)
        if not front <= c < back: return None
        vein = math.floor(h * .36)
        if c >= back - 1 or c < front + 1 or c == vein or (s % 7 == 3 if c < vein else s % 5 == 2): return pick(R["wood"], .85 - .3 * u)
        if mat[:4] == "wing" and .76 < u < .86 and c < vein: return pick(R["cloth"], 0)                                        # the dark cell every dragonfly has near the tip
        return pick(R["cloth"], .72 + .2 * noise(s, c, 4, key) - .25 * c / h)
    s, c = h - 1 - y + (h if key.startswith("top") else 0), x; u = (s + .5) / (2 * h); q = s / 10 - math.floor(s / 10)
    lead = 8.4 * max(0, u - .5) + max(0, u - .92) * 90; back = w * (.74 + .26 * math.sin(math.pi * min(1, .12 + .80 * u)) - .34 * max(0, u - .55) ** 1.2) - max(0, u - .92) * 90 - 3 * math.sin(math.pi * q)
    if not lead <= c < back: return None
    if s % 10 == 0 or s == 2 * h - 1 or c >= back - 1 or c < lead + 1: return pick(R["wood"], .8)
    if 21 < s < 28 and 24 < c < 31: return pick(R["cloth"], .40 + .1 * noise(s, c, 3, "patch"))
    return pick(R["cloth"], .70 + .22 * noise(s / 2, c, 5, "sail") + .10 * math.sin(math.pi * q) - .22 * c / w)

def plane():
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 16, 8), None), ("stick", "body", (0, 16, -1), None), ("tail1", "body", (0, 17, 24), None), ("tail2", "tail1", (0, 17, 36), None), ("tail3", "tail2", (0, 17.5, 48), None)]
    for q, k in (("l", 1), ("r", -1)):
        b += [("fore_" + q, "body", (6 * k, 25.5, -14), (0, 13 * k, 0)), ("hind_" + q, "body", (6 * k, 24.9, -5), (0, -10 * k, 0))]
    b += legs.bones("body", lift=5)
    m = Ship("rune_plane", (256, 128), b, {"visible_bounds_width": 9, "visible_bounds_height": 5, "visible_bounds_offset": [0, 1.5, 0]})
    # head and chest
    m.box("body", (-5, 13, -19), (10, 9, 19), "wood"); m.box("body", (-4, 13, -26), (8, 8, 7), "wood"); m.box("body", (-3, 14, -29), (6, 5, 3), "wood"); m.box("body", (-5.5, 12.5, -20.5), (11, 10, 2), "brass"); m.pair("body", (3.4, 15, -27), (4, 6, 6), "iron"); m.pair("body", (2.8, 16, -28), (4, 4, 8), "iron")
    # the Push rune, tilted back a little: you see it from your seat and still see over it, and the four wings that beat on it
    m.box("body", (-6, 21, -18), (12, 3, 17), "iron"); m.box("body", (-5.5, 17, -16), (11, 9, 13), "push:up", rot=(-10, 0, 0), pivot=(0, 23, -4))
    for q, k in (("l", 1), ("r", -1)):
        o = lambda a, n: a if k > 0 else -a - n
        for name, y, z, n, d in (("fore", 25.5, -17, 42, 10), ("hind", 24.9, -7, 38, 12)):
            m.sheet(f"{name}_{q}", f"{name}_{q}", (o(7, n), y, z), (n, 0, d), "wing" + q); m.box(f"{name}_{q}", (o(4, 34), y - .5, z - .4), (34, 1, 1), "wood", inf=.15, **({"like": name} if k < 0 else {"key": name})); m.box(f"{name}_{q}", (o(5.2, 4), y - 1.5, z), (4, 3, 5), "brass", **({"like": "hinge"} if (name, k) != ("fore", 1) else {"key": "hinge"}))
    # where you sit: on the stone with the Lift rune
    m.box("body", (-5.5, 9, 1), (11, 4, 11), "lift:down"); m.box("body", (-3, 12.6, -1), (6, 2, 25), "wood"); m.box("body", (-4, 14, 3), (8, 2, 9), "leather"); m.pair("body", (6, 15, -3), (2, 2, 25), "wood"); m.pair("body", (5, 9.5, 2), (1, 7, 2), "iron"); m.pair("body", (5, 9.5, 9), (1, 7, 2), "iron")
    m.box("stick", (-.5, 15, -1), (1, 8, 1), "wood"); m.box("stick", (-3, 22.4, -1.1), (6, 1, 1), "leather")
    # the source: one amethyst crystal in an iron cradle
    m.box("body", (-4, 14, 14), (8, 3, 8), "iron"); m.box("body", (-2.5, 16.5, 15.5), (5, 10, 5), "crystal", rot=(-8, 45, 0), pivot=(0, 17, 18)); m.box("body", (-1.5, 26, 16.5), (3, 4, 3), "crystal", rot=(-8, 45, 0), pivot=(0, 17, 18))
    m.pair("body", (3, 16.5, 17), (1, 6, 2), "iron", rot=(0, 0, 10), pivot=(3.5, 16.5, 18)); m.box("body", (-1, 16.5, 21), (2, 6, 1), "iron", rot=(-8, 0, 0), pivot=(0, 16.5, 21))
    # tail, thinner with every joint
    m.box("tail1", (-3.5, 13.5, 21.5), (7, 6, 14), "wood"); m.box("tail2", (-2.5, 14.5, 36), (5, 5, 12), "wood"); m.box("tail3", (-2, 15.5, 48), (4, 4, 11), "wood"); m.box("tail2", (-3, 14, 35), (6, 6, 2), "brass"); m.box("tail3", (-2.5, 15, 47), (5, 5, 2), "brass")
    for q, k in (("l", 1), ("r", -1)): m.sheet("tail_" + q, "tail3", (1 if k > 0 else -15, 17.6, 52), (14, 0, 10), "tail" + q, rot=(0, -28 * k, 0), pivot=(0, 17.6, 54))
    # six legs, an insect's: brass hip, wooden thigh arching out, brass knee, iron shin that thins to a point, iron foot pad. Hung unbent (thigh out along x, shin
    # straight down) on bones whose rest rotation is the standing pose, so the clips in legs.py only say how they change.
    for n, k in enumerate(legs.SPEC):
        j = {a: (v[0], v[1] + 5, v[2]) for a, v in legs.joint(k).items() if a != "side"}; s = legs.joint(k)["side"]; (hx, hy, hz), (kx, ky, kz), (ax, ay, az) = j["hip"], j["knee"], j["ankle"]
        like = lambda name: {"key": name} if n == 0 else {"like": name}
        m.box(f"hip_{k}", (hx - 1.5, hy - 1.5, hz - 1.5), (3, 3, 3), "brass", **like("hipcap")); m.box(f"leg_{k}", (min(hx, kx) + (1 if s > 0 else 0), hy - 1, hz - 1), (9, 2, 2), "wood", **like("thigh"))
        m.box(f"shin_{k}", (kx - 1.5, ky - 1.5, kz - 1.5), (3, 3, 3), "brass", **like("knee")); m.box(f"shin_{k}", (kx - 1, ky - 7.5, kz - 1), (2, 6, 2), "iron", **like("shin"))
        m.box(f"shin_{k}", (ax - .5, ay, az - .5), (1, 6, 1), "iron", **like("spike")); m.box(f"foot_{k}", (ax - 1.5, ay - 1, az - 1.5), (3, 1, 3), "iron", **like("foot"))
    return lower(m, 5)

def airship():
    b = [("root", None, (0, 0, 0), None), ("hull", "root", (0, 16, 0), None), ("helm", "hull", (0, 30, 21), None), ("rudder", "hull", (0, 8, 46), None), ("lid", "hull", (7, 22.7, -31.2), None)]
    for q, k in (("l", 1), ("r", -1)): b += [("sail_" + q, "hull", (18 * k, 24, 2), (0, 0, 40 * k)), ("top_" + q, "sail_" + q, (18 * k, 56, 2), (0, 0, -14 * k))]
    m = Ship("rune_airship", (512, 256), b, {"visible_bounds_width": 10, "visible_bounds_height": 7, "visible_bounds_offset": [0, 2.5, 0]})
    # hull, on a keel with four carved stones
    m.halves("hull", (-2, 0, -40), (4, 5, 84), "wood"); m.halves("hull", (-9, 4, -36), (18, 6, 76), "wood"); m.halves("hull", (-14, 10, -38), (28, 6, 80), "wood"); m.halves("hull", (13, 14, -38), (3, 10, 80), "wood", True)
    m.halves("hull", (15.5, 18, -38), (1, 2, 80), "wood", True); m.halves("hull", (13.4, 12, -37), (1, 2, 78), "wood", True); m.box("hull", (-11, 9, -47), (22, 15, 10), "wood"); m.box("hull", (-6, 6, -54), (12, 18, 8), "wood"); m.box("hull", (-7, 3, -44), (14, 7, 9), "wood"); m.halves("hull", (12.6, 23.6, -39), (4, 2, 82), "wood", True); m.box("hull", (-11.6, 23.4, -47.6), (23, 2, 9), "wood"); m.box("hull", (-6.6, 23.3, -54.6), (13, 4, 8), "wood"); m.pair("hull", (12.7, 25.4, 27), (3, 5, 2), "wood"); m.pair("hull", (12.7, 25.4, 40), (3, 5, 2), "wood"); m.pair("hull", (12.5, 29.6, 26), (3, 2, 18), "wood")
    for z in (-23.5, 12.5): m.pair("hull", (5, 1, z), (6, 9, 11), "lift:out", **({"key": "stone"} if z < 0 else {"like": "stone"}))
    # iron ribs, bolted from the keel up to the rail
    for z in (-33, -8, 28): m.pair("hull", (15.2, 9, z), (2, 16, 3), "iron", **({"key": "rib"} if z == -33 else {"like": "rib"})); m.pair("hull", (8, 3.4, z), (7, 7, 3), "iron", **({"key": "rib2"} if z == -33 else {"like": "rib2"})); m.pair("hull", (12.2, 24.6, z - .5), (5, 2, 4), "brass", **({"key": "cap"} if z == -33 else {"like": "cap"}))
    # bow
    m.box("hull", (-2, 3, -59), (4, 23, 6), "wood"); m.box("hull", (-1.5, 24, -61), (3, 13, 4), "wood", rot=(14, 0, 0), pivot=(0, 24, -58)); m.box("hull", (-2, 34.5, -65.5), (4, 4, 5), "brass"); m.box("hull", (-2.5, 9, -59.6), (5, 3, 7), "iron")
    # stern: the helm, and the Push rune behind it
    m.box("hull", (-11, 6, 41), (22, 19, 7), "wood"); m.box("hull", (-13.5, 15, 26), (27, 6, 16), "wood"); m.box("hull", (-13, 9, 47), (26, 26, 3), "iron"); m.box("hull", (-10, 12, 48), (20, 20, 4), "push2:south"); [m.box("hull", (x, y, 47.5), (4, 4, 4), "brass", **({"like": "corner"} if (x, y) != (-14, 8) else {"key": "corner"})) for x in (-14, 10) for y in (8, 32)]
    m.box("hull", (-5, 20, 31), (10, 4, 7), "wood"); m.box("hull", (-4, 23.6, 31), (8, 1, 7), "leather"); m.box("hull", (-1.5, 15, 22), (3, 14, 3), "wood"); m.box("rudder", (-1, 0, 44.5), (2, 9, 11), "wood"); m.box("rudder", (-1.5, 2, 44), (3, 2, 8), "iron")
    m.disc("helm", (0, 30, 20.6), 4, 1, "wood"); m.box("helm", (-1, 29, 19.6), (2, 2, 3), "brass"); [m.box("helm", (-.5, 33, 20.1), (1, 3, 1), "wood", rot=(0, 0, 45 * i), pivot=(0, 30, 20.6), like=None if not i else "spoke", key="spoke" if not i else None) for i in range(8)]
    # benches for three, and a chest whose lid opens
    m.box("hull", (-13, 16, -13), (26, 3, 6), "wood"); m.pair("hull", (3, 18.8, -13), (9, 1, 6), "leather", key="seat"); m.box("hull", (-13, 16, -27), (13, 3, 6), "wood"); m.box("hull", (-12, 18.8, -27), (9, 1, 6), "leather", like="seat")
    m.box("hull", (1, 16, -31), (12, 7, 11), "chest"); m.box("lid", (.7, 22.6, -31.3), (12, 4, 11), "wood", inf=.2); m.box("lid", (6, 20.5, -20.4), (2, 4, 1), "brass")
    for x in (2.5, 10.5): m.box("hull", (x, 16, -31.6), (1, 6, 12), "iron"); m.box("lid", (x, 23, -31.6), (1, 4, 12), "iron")
    # the source: a crystal in a cage in the middle of the deck, low so the helmsman sees over it
    m.box("hull", (-7, 15.5, -3), (14, 3, 14), "iron"); m.box("hull", (-7, 28, -3), (14, 2, 14), "iron"); m.box("hull", (-3.5, 18, .5), (7, 7, 7), "crystal", rot=(0, 45, 0), pivot=(0, 18, 4)); m.box("hull", (-2, 24.5, 2), (4, 3, 4), "crystal", rot=(0, 45, 0), pivot=(0, 18, 4)); m.box("hull", (2, 18, 7), (3, 5, 3), "crystal", rot=(-12, 20, 14), pivot=(3, 18, 8)); m.box("hull", (-5, 18, -2), (3, 6, 3), "crystal", rot=(10, 30, -12), pivot=(-3, 18, 0))
    [m.box("hull", (x, 18, z), (1, 10, 1), "iron", inf=.2, **({"like": "bar"} if (x, z) != (-6.5, -2.5) else {"key": "bar"})) for x in (-6.5, 5.5) for z in (-2.5, 9.5)]; [m.box("hull", (x, 27.2, z), (3, 3, 3), "brass", **({"like": "knob"} if (x, z) != (-7.6, -3.6) else {"key": "knob"})) for x in (-7.6, 4.6) for z in (-3.6, 8.6)]
    # two sails on hinges outside the rails: folded upright when parked, they open below the helmsman's eyes and row (build.py)
    for q, k in (("l", 1), ("r", -1)):
        like = lambda n: {"key": n} if k > 0 else {"like": n}
        m.sheet("sail_" + q, "sail_" + q, (18 * k, 26, -20), (0, 30, 50), "sail"); m.sheet("top_" + q, "top_" + q, (18 * k, 56, -20), (0, 30, 50), "sail"); m.box("sail_" + q, (18 * k - 1.5, 20, -19), (3, 36, 3), "wood", **like("mast")); m.box("top_" + q, (18 * k - 1, 55, -18), (2, 28, 2), "wood", rot=(-8, 0, 0), pivot=(18 * k, 56, -17), **like("topmast"))
        m.box("sail_" + q, (18 * k - 1, 25, -20), (2, 1, 42), "wood", **like("boom")); m.box("sail_" + q, (18 * k - 2, 54, -19.5), (4, 3, 4), "brass", **like("joint")); m.box("sail_" + q, (18 * k - 2.5, 21, -20), (5, 3, 5), "iron", **like("foot"))
    return m
def sling():
    """A catapult for a person: two arms on one axle, a carved Push stone on the short end of each, and a leather seat on the long end, held down by a latch.
    The arms are modelled level; the bones' rest rotation (ARM) is the cocked position, and the seat hangs level from them. Nothing is in front of the seat but the gap between the stones."""
    b = [("root", None, (0, 0, 0), None), ("arm", "root", (0, 32, 0), (-ARM, 0, 0)), ("seat", "arm", (0, 32, 30), (ARM, 0, 0)), ("latch", "root", (0, 3, 33), None)]
    m = Ship("rune_sling", (256, 128), b, {"visible_bounds_width": 7, "visible_bounds_height": 6, "visible_bounds_offset": [0, 2, 0]})
    # the frame: two runners, three cross beams, an A on each side
    m.halves("root", (15, 0, -20), (3, 4, 54), "wood", True); m.box("root", (-15.5, .5, -17), (31, 3, 4), "wood", key="cross"); [m.box("root", (-15.5, .5, z), (31, 3, 4), "wood", like="cross") for z in (12, 29.5)]
    for k in (16.5, -16.5): m.rope("root", (k, 3, 15), (k, 32, 1), "wood", 3); m.rope("root", (k, 3, -15), (k, 32, -1), "wood", 3)
    m.pair("root", (15.6, 13, -10), (2, 2, 20), "wood"); m.pair("root", (14.4, 29, -3), (4, 6, 6), "iron"); m.pair("root", (18, 30.5, -1.5), (2, 3, 3), "brass"); m.pair("root", (14.6, -.1, -20.6), (4, 5, 2), "iron"); m.pair("root", (14.6, -.1, 32.6), (4, 5, 2), "iron")
    # the source: one amethyst crystal in an iron cradle, on a stone between the runners
    m.box("root", (-10, 0, -9), (20, 3, 18), "stone"); m.box("root", (-4, 2.6, -4), (8, 3, 8), "iron"); m.box("root", (-2.5, 5, -2.5), (5, 9, 5), "crystal", rot=(-6, 45, 0), pivot=(0, 5, 0)); m.box("root", (-1.5, 13.5, -1.5), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(0, 5, 0)); m.box("root", (.5, 4.6, 2), (3, 5, 3), "crystal", rot=(16, 20, 8), pivot=(2, 5, 3))
    # the arms, and the two stones that drive them down
    m.halves("arm", (8.5, 30.5, -15), (3, 3, 48), "wood", True); m.pair("arm", (11, 30.8, -1.2), (4, 2, 2), "iron"); m.pair("arm", (8, 30, -3), (4, 4, 6), "brass"); m.pair("arm", (8, 30, 12), (4, 4, 2), "iron"); m.pair("arm", (8, 30, 28), (4, 4, 4), "brass")
    m.pair("arm", (5.5, 27.5, -25), (9, 9, 11), "push:up"); m.pair("arm", (7.5, 29.5, -26.4), (5, 5, 2), "iron"); m.pair("arm", (7.5, 29.5, -14.6), (5, 5, 2), "iron")
    # the seat: a plank and leather on two iron straps, with a tongue at the back for the latch
    m.pair("seat", (6, 31, 29), (3, 2, 2), "iron"); m.pair("seat", (6, 26.6, 29), (1, 6, 2), "iron"); m.box("seat", (-6, 27, 24), (12, 2, 12), "wood"); m.box("seat", (-5, 28.8, 25), (10, 1, 10), "leather"); m.box("seat", (-5, 28.6, 35), (10, 7, 1), "leather", rot=(-12, 0, 0), pivot=(0, 28.6, 35.5)); m.box("seat", (-1, 27.3, 35.5), (2, 1, 4), "iron")
    m.box("latch", (-1, 2, 32.6), (2, 8, 2), "iron"); m.box("latch", (-1.5, 9.2, 29.8), (3, 2, 5), "brass")
    return m
def raft():
    """A floor that flies: five logs lashed under a square deck of 4 by 4 blocks, flat and free to walk on, because Minecraft makes its box solid (build.py). Whatever rises above the deck stands at the edge.
    A big Lift rune lies in the middle of the deck and four carved stones under it, which are also its feet; the Push rune hangs at the back, under the crystal."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 6, 0), None), ("stick", "body", (0, 11, -28), None)]
    m = Ship("rune_raft", (256, 256), b, {"visible_bounds_width": 8, "visible_bounds_height": 4, "visible_bounds_offset": [0, 1, 0]})
    # what it stands on
    for i, (x, z) in enumerate([(-24, -24), (8, -24), (-24, 8), (8, 8)]): m.box("body", (x, 0, z), (16, 4, 16), "lift2:down", **({"key": "foot"} if not i else {"like": "foot"}))
    # the logs, none cut to the same length, and the lashings that hold them
    for i, (x, a, e) in enumerate([(-31, 33, 34), (-17, 35, 33), (-3.5, 34, 35), (10, 33, 35), (24, 35, 34)]):
        like = lambda n: {"key": n} if not i else {"like": n}
        m.box("body", (x, 1.6, -a), (7, 7, 34), "wood", **like("log")); m.box("body", (x, 1.6, e - 34), (7, 7, 34), "wood", inf=-.04, **like("log2"))
        for z in (-30, 27): m.box("body", (x - .5, 1.1, z), (8, 8, 3), "leather", inf=.1, **({"key": "lash"} if (i, z) == (0, -30) else {"like": "lash"}))
    # the deck: planks from side to side, with the great Lift rune let into the middle
    for i, z in enumerate((-32, -16, 0, 16)):
        for k, x in enumerate((-32, 0)): m.box("body", (x, 8, z), (32, 3, 16), "wood", **({"key": f"deck{k}"} if not i else {"like": f"deck{(i + k) % 2}"}))
    m.box("body", (-10, 7.5, -10), (20, 3, 20), "iron", inf=.62); m.box("body", (-9, 7, -9), (18, 4, 18), "lift2:up", inf=.3)
    # iron corners
    for i, (x, z) in enumerate([(-33, -33), (27, -33), (-33, 27), (27, 27)]): m.box("body", (x, 7, z), (6, 5, 6), "iron", inf=-.3, **({"key": "corner"} if not i else {"like": "corner"})); m.box("body", (x + 1.5, 11, z + 1.5), (3, 1, 3), "brass", **({"key": "bolt"} if not i else {"like": "bolt"}))
    # five cushions: the pilot in front in the middle, two at the sides, two at the back
    for i, (x, z) in enumerate(CUSHIONS): m.box("body", (x - 5, 11, z - 5), (10, 2, 10), "leather", inf=.05, **({"key": "cushion"} if not i else {"like": "cushion"}))
    # the pilot's bar
    m.box("body", (-3, 10.5, -31), (6, 2, 5), "iron"); m.box("stick", (-1, 12, -29.5), (2, 9, 2), "wood"); m.box("stick", (-6, 20.6, -29.5), (12, 2, 2), "wood"); m.box("stick", (-1.5, 20.1, -30), (3, 3, 3), "brass"); m.pair("stick", (4, 20.1, -30), (3, 3, 3), "leather")
    # the source at the back edge: a crystal in an iron cradle, and the Push rune below it
    m.box("body", (-6, 10.6, 22), (12, 2, 10), "iron"); m.box("body", (-2.5, 12, 24), (5, 9, 5), "crystal", rot=(-6, 45, 0), pivot=(0, 12, 26.5)); m.box("body", (-1.5, 20.5, 25), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(0, 12, 26.5)); m.box("body", (2, 11.6, 24.5), (3, 5, 3), "crystal", rot=(0, 20, -16), pivot=(3.5, 12, 26)); m.box("body", (-5, 11.6, 25), (3, 4, 3), "crystal", rot=(0, 10, 18), pivot=(-3.5, 12, 26))
    m.box("body", (-7.5, -.2, 33.5), (15, 13, 3), "iron"); m.box("body", (-6.5, .8, 34), (13, 11, 4), "push:south")
    return m
def lift():
    """A deck that rides straight up and down, for four, inside a frame of two posts and a beam that rides with it, so it needs no shaft.
    It stands on the stone with the Lift rune under the deck; the great Lift rune lies in the planks; the crystal sits in the back corner. Version A of John's pick (January 1, 2027)."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 0, 0), None), ("cord", "body", (10, 36, 15), None)]
    m = Ship("rune_lift", (512, 256), b, {"visible_bounds_width": 4, "visible_bounds_height": 4, "visible_bounds_offset": [0, 1.5, 0]})
    # what it stands on, and the deck: iron under planks, the great Lift rune let into the middle
    m.box("body", (-7.5, 0, -7.5), (15, 5, 15), "lift:down"); m.box("body", (-16, 4, -16), (32, 4, 32), "iron", inf=.1)
    for i, z in enumerate((-16, 0)):
        for k, x in enumerate((-16, 0)): m.box("body", (x, 8, z), (16, 2, 16), "wood", **({"key": f"pl{k}"} if not i else {"like": f"pl{(i + k) % 2}"}))
    m.box("body", (-9, 6.8, -9), (18, 3, 18), "iron", inf=.1); m.box("body", (-8, 6.3, -8), (16, 4, 16), "lift2:up")
    # the frame: two posts at the back with iron bands and brass caps, a beam across the top, and the sliders that hold the deck to them
    for i, x in enumerate((-19, 15)):
        like = lambda n: {"key": n} if not i else {"like": n}
        m.box("body", (x, 4, 14), (4, 38, 4), "wood", **like("post")); m.box("body", (x - .5, 41, 13.5), (5, 3, 5), "brass", **like("cap")); m.box("body", (x - 1, 3, 12), (6, 8, 8), "iron", **like("slider"))
        for j, y in enumerate((18, 30)): m.box("body", (x - .5, y, 13.5), (5, 2, 5), "iron", **({"key": "band"} if (i, j) == (0, 0) else {"like": "band"}))
    m.box("body", (-19, 38, 15), (38, 3, 2), "wood")
    # a rail on the front and the left side
    m.box("body", (-16, 10, -16), (2, 10, 2), "iron"); m.box("body", (14, 10, -16), (2, 10, 2), "iron"); m.box("body", (-16, 19, -16), (32, 2, 2), "wood")
    m.box("body", (-16.2, 19, -16), (2, 2, 30), "wood", inf=.05); m.box("body", (-16.2, 10, -2), (2, 10, 2), "iron", inf=.05)
    for x, z in ((-17, -17), (13, -17)): m.box("body", (x, 19.5, z), (4, 3, 4), "brass")
    # the source: one amethyst crystal in an iron cradle, in the back left corner
    m.box("body", (-16, 10.2, 6), (8, 3, 8), "iron"); m.box("body", (-14.5, 12.7, 7.5), (5, 9, 5), "crystal", rot=(-6, 45, 0), pivot=(-12, 13.2, 10)); m.box("body", (-13.5, 21.2, 8.5), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(-12, 13.2, 10)); m.box("body", (-11, 12.7, 11), (3, 5, 3), "crystal", rot=(12, 20, -14), pivot=(-10, 13.2, 12))
    # a pull cord from the beam, which swings as it climbs
    m.rope("cord", (10, 10, 13), (10, 36, 15), "rope")
    return m
def round_wheel(m, bone, x, y, z, r, w, key):
    """A wheel on both sides that reads as a circle (John: "a wheel is a wheel"): a tyre of 16 short segments turned round the axle, a brass rim, six spokes, a hub.
    (x, y, z): the left wheel's centre; w: its width. The bone turns them (its pivot is the axle)."""
    N = 16; L = math.ceil(2 * r * math.tan(math.pi / N) + .6)
    for i in range(N): m.pair(bone, (x, y + r - 2, z - L / 2), (w, 2, L), "iron", rot=(360 / N * i, 0, 0), pivot=(x + w / 2, y, z), **({"key": key + "t"} if not i else {"like": key + "t"}))
    ri = r - 2; Li = math.ceil(2 * ri * math.tan(math.pi / 12) + .6)
    for i in range(12): m.pair(bone, (x + .5, y + ri - 1, z - Li / 2), (w - 1, 1, Li), "brass", rot=(30 * i + 15, 0, 0), pivot=(x + w / 2, y, z), **({"key": key + "r"} if not i else {"like": key + "r"}))
    for i in range(3): m.pair(bone, (x + .5, y - ri + .5, z - .5), (w - 1, 2 * ri - 1, 1), "wood", rot=(60 * i, 0, 0), pivot=(x + w / 2, y, z), **({"key": key + "s"} if not i else {"like": key + "s"}))
    m.pair(bone, (x - .3, y - 2, z - 2), (w + 1, 4, 4), "brass", key=key + "h"); m.pair(bone, (x + w, y - 1, z - 1), (1, 2, 2), "iron", key=key + "c")

def mudguard(m, x, y, z, r, w, key, span=75):
    """A round mudguard over a wheel, both sides: short pieces turned round the axle, over the top half."""
    R = r + 2.5; N = 9; L = math.ceil(2 * R * math.tan(math.radians(span / (N - 1)) / 2) + .8)
    for i in range(N): m.pair("body", (x - .5, y + R - 1, z - L / 2), (w + 1, 1, L), "iron", rot=(-span + 2 * span / (N - 1) * i, 0, 0), pivot=(x + w / 2, y, z), **({"key": key} if not i else {"like": key}))

def roadster():
    """The Rune Roadster: John's pick, the Grand Roadster (January 1, 2027), from his Speedster and Roadster. Long and low, big back wheels, two seats side by side,
    the crystal behind a brass grille in the nose, round mudguards, running boards, the Push rune across the tail. It replaces the Rune Rail Cart and drives anywhere."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 0, 0), None), ("front", "body", (0, 7, -24), None), ("back", "body", (0, 10, 16), None)]
    m = Ship("rune_roadster", (512, 256), b, {"visible_bounds_width": 5, "visible_bounds_height": 3, "visible_bounds_offset": [0, 1, 0]})
    m.box("body", (-9, 6, -34), (18, 4, 62), "wood")
    m.box("body", (-8, 10, -32), (16, 7, 22), "iron"); m.box("body", (-7, 16.6, -31), (14, 2, 20), "iron", inf=.1)
    for i, z in enumerate((-28, -24, -20, -16)): m.pair("body", (7.6, 11, z), (1, 5, 2), "soot", **({"key": "vent"} if not i else {"like": "vent"}))
    # the grille, and the source behind it
    m.box("body", (-7, 7, -36), (14, 12, 3), "brass")
    for i in range(4): m.box("body", (-5.5 + i * 10 / 3, 8, -36.6), (1, 10, 1), "iron", **({"key": "bar"} if not i else {"like": "bar"}))
    m.box("body", (-2.5, 8, -35), (5, 10, 5), "crystal", rot=(0, 45, 0), pivot=(0, 8, -32.5)); m.box("body", (-1.5, 9, -36.5), (3, 8, 3), "crystal", rot=(0, 0, 45), pivot=(0, 13, -35))
    # the seats, the tiller, a low windscreen frame
    m.pair("body", (7, 10, -10), (2, 8, 34), "wood"); m.pair("body", (6.6, 17.6, -10.4), (3, 1, 35), "brass"); m.box("body", (-7, 10, 22), (14, 8, 2), "wood"); m.box("body", (-7, 10, -10), (14, 6, 2), "wood")
    for i, x in enumerate((-3.5, 3.5)):
        like = lambda n: {"key": n} if not i else {"like": n}
        m.box("body", (x - 3.5, 10, 0), (7, 3, 9), "wood", **like("seat")); m.box("body", (x - 3, 12.8, .5), (6, 1, 8), "leather", **like("cushion")); m.box("body", (x - 3, 13, 8), (6, 9, 2), "leather", rot=(-10, 0, 0), pivot=(x, 13, 9), **like("back"))
    m.box("body", (-3.5, 15, -7), (1, 9, 1), "iron", rot=(-25, 0, 0), pivot=(-3, 15, -7)); m.box("body", (-7, 22.5, -11), (8, 2, 2), "leather")
    m.box("body", (-7, 18, -9), (14, 6, 1), "iron", rot=(-20, 0, 0), pivot=(0, 18, -9))
    m.pair("body", (9, 6, -14), (4, 2, 22), "wood"); m.pair("body", (9, 5.4, -14.5), (4, 1, 23), "brass")
    # round wheels that turn, and mudguards over them
    round_wheel(m, "front", 9, 7, -24, 7, 3, "fw"); round_wheel(m, "back", 9, 10, 16, 10, 4, "bw")
    mudguard(m, 9, 7, -24, 7, 3, "fg"); mudguard(m, 9, 10, 16, 10, 4, "bg")
    # the Push rune across the tail, and a small brass fin
    m.box("body", (-8, 8, 28), (16, 13, 2), "iron"); m.box("body", (-7.5, 9, 29.2), (15, 11, 4), "push:south")
    m.box("body", (-1, 18, 20), (2, 7, 8), "brass", rot=(-10, 0, 0), pivot=(0, 18, 24))
    return m
def drill():
    """A drum with the Turn rune on both sides, turning a stepped iron bit, on a dark wood frame with iron skids and a seat at the back. Version A of John's pick (January 1, 2027).
    It digs a tunnel three blocks wide and three high ahead of it (engine/ships.js); the bit turns while somebody drives it."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 0, 0), None), ("bit", "body", (0, 18, -23), None)]
    m = Ship("rune_drill", (512, 256), b, {"visible_bounds_width": 5, "visible_bounds_height": 3, "visible_bounds_offset": [0, 1, 0]})
    m.pair("body", (9, 0, -22), (5, 5, 44), "iron"); m.pair("body", (9.5, 4, -24), (4, 3, 4), "iron", rot=(40, 0, 0), pivot=(11.5, 4, -22))
    m.box("body", (-12, 5, -20), (24, 5, 40), "wood")
    m.box("body", (-6, 10, 10), (12, 4, 10), "wood"); m.box("body", (-5, 13.8, 11), (10, 1, 8), "leather"); m.box("body", (-5, 14, 19), (10, 8, 2), "leather", rot=(-12, 0, 0), pivot=(0, 14, 20))
    m.pair("body", (4, 10, 4), (1, 10, 1), "iron", rot=(-15, 0, 0), pivot=(4.5, 10, 4)); m.pair("body", (3.5, 19, 1), (2, 2, 3), "leather")
    # the drum with the Turn rune, banded with iron, and a brass plate where the bit's shaft goes in
    m.box("body", (-10.5, 10, -20), (21, 17, 17), "turn:out")
    m.box("body", (-11, 9.6, -21), (22, 2, 19), "iron"); m.box("body", (-11, 25.6, -21), (22, 2, 19), "iron")
    m.box("body", (-8, 11, -23), (16, 14, 3), "brass")
    # the bit: stepped iron plates turned 45 degrees, smaller to a point, with two brass rings
    z = -23
    for i, (s_, d) in enumerate(((20, 4), (16, 5), (12, 5), (8, 5), (4, 5))):
        z -= d
        m.box("bit", (-s_ / 2, 18 - s_ / 2, z), (s_, s_, d), "iron", rot=(0, 0, 45), pivot=(0, 18, z + d / 2))
        if i in (0, 2): m.box("bit", (-s_ / 2 - .5, 18 - s_ / 2 - .5, z + d - 1.5), (s_ + 1, s_ + 1, 1), "brass", rot=(0, 0, 45), pivot=(0, 18, z + d - 1))
    m.box("bit", (-1, 17, -49), (2, 2, 4), "iron")
    # the source: a crystal in an iron cradle on top, behind the drum
    m.box("body", (-4, 10, -3), (8, 3, 8), "iron"); m.box("body", (-2.5, 12.5, -1.5), (5, 7, 5), "crystal", rot=(-6, 45, 0), pivot=(0, 13, 1)); m.box("body", (-1.5, 19, -.5), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(0, 13, 1)); m.box("body", (1, 12.5, 2), (3, 5, 3), "crystal", rot=(12, 20, -14), pivot=(2, 13, 3))
    return m
def forge():
    """A stone furnace banded with dark iron, a real fire in its mouth, the Heat rune above the mouth, a crystal on top and a small anvil on a block beside it.
    Version A of John's pick (January 1, 2027). It smelts what you give it and melts snow and ice around it while it works (engine/forge.js)."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 0, 0), None)]
    m = Ship("rune_forge", (512, 256), b, {"visible_bounds_width": 4, "visible_bounds_height": 4, "visible_bounds_offset": [0, 1.5, 0]})
    m.box("body", (-14, 0, -14), (28, 30, 28), "stone")
    m.box("body", (-15, 0, -15), (30, 4, 30), "iron", inf=.1); m.box("body", (-15, 26, -15), (30, 4, 30), "iron", inf=.1)
    for i, (x, z) in enumerate([(-15.5, -15.5), (12.5, -15.5)]): m.box("body", (x, 0, z), (3, 30, 3), "iron", inf=.15, **({"key": "edge"} if not i else {"like": "edge"}))
    # the mouth, with the fire in it
    m.box("body", (-7, 4, -15), (14, 11, 2), "soot"); m.box("body", (-6, 5, -15.6), (12, 8, 1), "fire")
    m.box("body", (-8, 15, -16), (16, 2, 3), "brass"); m.box("body", (-8, 4, -16), (2, 11, 3), "iron"); m.box("body", (6, 4, -16), (2, 11, 3), "iron")
    # the Heat rune, above the mouth
    m.box("body", (-5.5, 16.5, -16.4), (11, 9, 3), "heat:north")
    # the worktop, and the source on it
    m.box("body", (-13, 30, -13), (26, 2, 26), "stone")
    m.box("body", (-4, 32, -2), (8, 3, 8), "iron"); m.box("body", (-2.5, 34.5, -.5), (5, 10, 5), "crystal", rot=(-6, 45, 0), pivot=(0, 35, 2)); m.box("body", (-1.5, 44, .5), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(0, 35, 2)); m.box("body", (1, 34.5, 3), (3, 5, 3), "crystal", rot=(12, 20, -14), pivot=(2, 35, 4))
    # the smith's block and anvil beside it
    m.box("body", (14, 0, -8), (12, 14, 16), "wood"); m.box("body", (15, 14, -6), (10, 2, 12), "iron"); m.box("body", (17, 16, -5), (6, 5, 10), "iron")
    return m
def ballista():
    """A big bow on a wooden cradle, on a stone turntable with the Guard rune in front; the Push rune on the stock behind the bolt, a gunner's seat and a crystal at the side.
    Version A of John's pick (January 1, 2027). Sit in it and jump to shoot where you look, or leave it with fuel to guard: engine/ballista.js. The whole of it turns."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 0, 0), None), ("bolt", "body", (0, 21, -20), None)]
    m = Ship("rune_ballista", (512, 256), b, {"visible_bounds_width": 5, "visible_bounds_height": 3, "visible_bounds_offset": [0, 1, 0]})
    m.box("body", (-15, 0, -15), (30, 7, 30), "stone"); m.box("body", (-16, 6, -16), (32, 3, 32), "iron", inf=.1)
    m.box("body", (-4.5, .6, -16.6), (9, 9, 3), "guar:north")
    m.box("body", (-7, 9, -6), (14, 6, 20), "wood")
    m.box("body", (-3, 15, -28), (6, 5, 40), "wood"); m.box("body", (-3.5, 14.6, -29), (7, 6, 2), "brass")
    m.box("body", (-4.5, 14, -12), (9, 9, 11), "push:up")
    for k in (1, -1):
        m.box("body", (3 if k > 0 else -27, 17, -27), (24, 3, 3), "wood", rot=(0, -14 * k, 0), pivot=(0, 18.5, -25.5), **({"key": "arm"} if k > 0 else {"like": "arm"}))
        m.box("body", (23 if k > 0 else -27, 16.5, -21.5), (4, 4, 4), "brass", **({"key": "tip"} if k > 0 else {"like": "tip"}))
        m.rope("body", (25 * k, 18.5, -19.5), (1.5 * k, 18.5, 8), "rope")
    m.box("body", (-3.5, 16, -29), (7, 3, 4), "iron")
    # the bolt, loaded: it's gone for a moment after each shot
    m.box("bolt", (-1, 20, -36), (2, 2, 36), "wood"); m.box("bolt", (-2, 19.5, -41), (4, 3, 5), "iron"); m.box("bolt", (-.5, 20, -43), (1, 2, 2), "iron"); m.box("bolt", (-3, 20.5, -4), (6, 1, 5), "cloth")
    # the gunner's seat, and the source at the side
    m.box("body", (-6, 9, 14), (12, 6, 10), "wood"); m.box("body", (-5, 14.8, 15), (10, 1, 8), "leather"); m.box("body", (-5, 15, 23), (10, 9, 2), "leather")
    m.box("body", (7, 9, 4), (8, 3, 8), "iron"); m.box("body", (8.5, 11.5, 5.5), (5, 7, 5), "crystal", rot=(-6, 45, 0), pivot=(11, 12, 8)); m.box("body", (9.5, 18, 6.5), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(11, 12, 8)); m.box("body", (12, 11.5, 9), (3, 5, 3), "crystal", rot=(12, 20, -14), pivot=(13, 12, 10))
    return m
def bell():
    """A dark iron bell with a brass rim, hung between two wooden posts on a stone foot with the Call rune, a crystal on the beam.
    Version A of John's pick (January 1, 2027). Use it and it rings, and calls your summons and tamed pets to it: engine/bell.js. The bell swings when it rings."""
    b = [("root", None, (0, 0, 0), None), ("body", "root", (0, 0, 0), None), ("bell", "body", (0, 44, 0), None)]
    m = Ship("rune_bell", (512, 256), b, {"visible_bounds_width": 3, "visible_bounds_height": 4, "visible_bounds_offset": [0, 1.5, 0]})
    m.box("body", (-11, 0, -8), (22, 11, 16), "stone"); m.box("body", (-12, 10, -9), (24, 2, 18), "iron", inf=.1)
    m.box("body", (-4.5, 1.5, -8.8), (9, 9, 3), "call:north")
    for i, x in enumerate((-10, 6)):
        m.box("body", (x, 12, -2), (4, 34, 4), "wood", **({"key": "post"} if not i else {"like": "post"}))
        m.box("body", (x - .5, 20, -2.5), (5, 2, 5), "iron", **({"key": "strap"} if not i else {"like": "strap"}))
    m.box("body", (-13, 44, -3), (26, 4, 6), "wood"); m.pair("body", (10, 43.5, -3.5), (3, 5, 7), "brass")
    # the source, on the beam
    m.box("body", (-4, 48, -4), (8, 3, 8), "iron"); m.box("body", (-2.5, 50.5, -2.5), (5, 9, 5), "crystal", rot=(-6, 45, 0), pivot=(0, 51, 0)); m.box("body", (-1.5, 59, -1.5), (3, 3, 3), "crystal", rot=(-6, 45, 0), pivot=(0, 51, 0)); m.box("body", (1, 50.5, 1), (3, 5, 3), "crystal", rot=(12, 20, -14), pivot=(2, 51, 2))
    # the bell: dark iron stepped wider to a brass rim, and its clapper
    m.box("bell", (-2, 40, -2), (4, 4, 4), "iron"); m.box("bell", (-3, 36, -3), (6, 4, 6), "iron"); m.box("bell", (-4, 30, -4), (8, 6, 8), "iron"); m.box("bell", (-5, 26, -5), (10, 4, 10), "iron")
    m.box("bell", (-6, 24, -6), (12, 2, 12), "brass"); m.box("bell", (-1, 21, -1), (2, 3, 2), "brass")
    return m
LIFT_SEATS = [(7, -7), (-7, -7), (7, 6), (-3, 6)]   # -z is the front here; the pilot first
CUSHIONS = [(0, -19), (24, 0), (-24, 0), (20, 22), (-20, 22)]   # -z is the front here
ARM = 40                                              # degrees the long end hangs down when the sling is ready
SHIPS = {"rune_plane": lambda: settle(plane()), "rune_airship": lambda: settle(airship()), "rune_sling": lambda: settle(sling()), "rune_raft": lambda: settle(raft()), "rune_lift": lambda: settle(lift()), "rune_roadster": lambda: settle(roadster()), "rune_drill": lambda: settle(drill()), "rune_forge": lambda: settle(forge()), "rune_ballista": lambda: settle(ballista()), "rune_bell": lambda: settle(bell())}
