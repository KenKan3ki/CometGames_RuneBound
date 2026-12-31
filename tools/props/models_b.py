"""The new models that skills send out. Each one: the idea in a sentence, then its bones, cubes and paint. 16 px = 1 block, y is up, the front (where it flies) is -z.
You mostly see your own bolt from BEHIND, so every flying one is drawn to be read from there first."""
from kit import *
import math
from pathlib import Path
P = {}; SRC = Path(__file__).resolve().parents[2] / "src/resource_pack"      # the Spirit Bolt wears the Spirit Wolf's own head
def prop(f): P[f.__name__] = f; return f
R.update(violet=["#2a1259", "#45208f", "#6234c4", "#8455e8", "#a884f8", "#cdb4ff", "#efe4ff"], dark=["#17191f", "#2a2d36", "#3f424b", "#55575f", "#7f828b"], brass=["#5a3410", "#966822", "#d4a23e", "#ffe282"],
         slate=["#13111b", "#201c2d", "#312b44", "#463e60", "#615787"], sun=["#b8641a", "#e8a02c", "#ffcf4d", "#ffeb96", "#fffbe0"], soul=["#0b4f5e", "#0c7f8c", "#17b3bb", "#4fe3e2", "#a8fbf4", "#eafffc"],
         note=["#1d0f24", "#331a3f", "#4e2860", "#743c8c"], magenta=["#a31e78", "#e043ab", "#ff8ad2", "#ffe0f4"], sash=["#5c1018", "#8e1c24", "#bf3034", "#e25a4e"], soil=["#3a2718", "#50371f", "#6b4b2c", "#86613b"], leaf=["#3a5a1c", "#4f7a26", "#6b9a34", "#8dba4c"], navy=["#1c2f6b", "#2f55b5", "#5c8cf0", "#bcd4ff"])
hot = lambda c: tuple(c) + (GLOW,)
def ring(m, bone, r, n, size, mat, name, turn=0, z=0, skip=()):
    "n equal pieces in a circle round z. size: (length, thick, deep), whole numbers."
    l, t, d = size
    for i in range(n):
        if i in skip: continue
        m.box(bone, (-l / 2, r - t / 2, z - d / 2), size, mat, rot=(0, 0, turn + 360 / n * i), pivot=(0, 0, z), key=f"{name}0" if i == min(set(range(n)) - set(skip)) else None, like=None if i == min(set(range(n)) - set(skip)) else f"{name}0")
def mirror(m):
    "Left to right: a sign that has to read from behind."
    for c in list(m.cubes.values()) + list(m.sheets.values()):
        c["o"] = (-c["o"][0] - c["s"][0], *c["o"][1:])
        if c.get("rot"): c["rot"] = (c["rot"][0], -c["rot"][1], -c["rot"][2]); c["pivot"] = (-c["pivot"][0], *c["pivot"][1:])
    m.bones = [(n, p, (-v[0], *v[1:]), r and (r[0], -r[1], -r[2])) for n, p, v, r in m.bones]
def gem(ramp, k, f, x, y, w, h, core=.0):
    "Cut crystal: every long face one tone, a bright edge, a few glowing pixels."
    t = {"up": .74, "east": .52, "west": .34, "north": .86, "south": .60, "down": .20}[f] + .10 * (noise(x, y, 2.2, k + f) - .5) + core
    if f in ("up", "down"): edge = x == 0
    else: edge = y == 0
    if edge: t += .16
    c = pick(R[ramp], t); return hot(c) if t > .78 else c
def glow_sheet(ramp, t): return hot(pick(R[ramp], t))

# ---------------------------------------------------------------- Arcane Bolt, four ways
@prop
def bolt_shard():
    "1. The amethyst from your wand's tip breaks loose and flies: one long cut crystal, a brass band, and the splinters it was growing."
    m = Prop("bolt_shard", (64, 64), [("a1_orb", "tilt", (0, 0, 0), None)], 2, 2, 0)
    D = dict(rot=(0, 0, 45), pivot=(0, 0, 0))
    m.box("spin", (-2, -2, -4), (4, 4, 8), "gem", key="shaft", **D); m.box("spin", (-1.5, -1.5, -8), (3, 3, 4), "gem", key="tip", **D); m.box("spin", (-1, -1, -11), (2, 2, 3), "tipf", key="tip2", **D); m.box("spin", (-.5, -.5, -13), (1, 1, 2), "tipf", key="point", **D)
    m.box("spin", (-2, -2, 0), (4, 4, 1), "brass", inf=.45, key="band", **D); m.box("spin", (-1.5, -1.5, 4), (3, 3, 2), "tipb", key="end", **D); m.box("spin", (-1, -1, 6), (2, 2, 3), "tipb", key="end2", **D)
    for i, (ang, tilt, long, w) in enumerate(((20, 30, 5, 2), (105, 44, 3, 2), (180, 26, 6, 2), (265, 40, 4, 2), (320, 52, 3, 1))):       # splinters, no two alike
        bn = f"a1_s{i}"; m.bones.append((bn, "spin", (0, 0, 1), (0, 0, ang))); q = dict(rot=(tilt, 0, 0), pivot=(0, 1.5, 1))
        m.box(bn, (-w / 2, 1.5 - w / 2, 1), (w, w, long), "gem", key=f"fin{i}", **q); m.box(bn, (-.5, 1, 1 + long), (1, 1, 2), "tipb", key=f"fint{i}", **q)
    for i in range(3): m.box("a1_orb", (-.5, 5.6, -4 + 3 * i), (1, 1, 2), "tipb", rot=(0, 0, 120 * i), pivot=(0, 0, 0), key="chip" if i == 0 else None, like=None if i == 0 else "chip")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "brass": return base("brass", k, f, x, y, w, h, .1)
        if mat in ("tipf", "tipb"):                          # lighter toward the point
            along = (y if f in ("up", "down") else x if f == "west" else w - 1 - x) / max(1, (h if f in ("up", "down") else w) - 1) if f not in ("north", "south") else .5; along = 1 - along if mat == "tipf" else along
            if f == "east": along = 1 - along
            return hot(pick(R["violet"], .66 + .30 * along + .08 * (y == 0)))
        return gem("violet", k, f, x, y, w, h)
    return m, m.paint(sh)

SIGN = [".......", "...#...", "..###..", ".#.#.#.", "#..#..#", "...#...", "..###.."]
@prop
def bolt_wheel():
    "2. A carved stone wheel spins round a glowing sign that stays still: from behind you read the rune all the way."
    m = Prop("bolt_wheel", (64, 64), [("a2_wheel", "tilt", (0, 0, 0), None), ("a2_sign", "tilt", (0, 0, 0), None)], 2, 2, 0)
    ring(m, "a2_wheel", 5.6, 8, (5, 2, 3), "slate", "rim")
    for i in range(4): q = dict(rot=(0, 0, 90 * i + 22.5), pivot=(0, 0, 0)); L = lambda k: dict(key=k) if i == 0 else dict(like=k); m.box("a2_wheel", (-1, 6, -1), (2, 2, 2), "gem", **L("stud"), **q); m.box("a2_wheel", (-.5, 8, -.5), (1, 1, 1), "tip", **L("studt"), **q)
    m.sheet("sign", "a2_sign", (-3.5, -3.5, .6), (7, 7, 0), "sign")
    m.box("a2_sign", (-1.5, -1.5, -5), (3, 3, 4), "gem", rot=(0, 0, 45), pivot=(0, 0, 0), key="spike"); m.box("a2_sign", (-1, -1, -8), (2, 2, 3), "gem", rot=(0, 0, 45), pivot=(0, 0, 0), key="spikeb"); m.box("a2_sign", (-.5, -.5, -10), (1, 1, 2), "tip", rot=(0, 0, 45), pivot=(0, 0, 0), key="spiket")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "tip": return hot(pick(R["violet"], .95))
        if mat == "gem": return gem("violet", k, f, x, y, w, h)
        if f in ("north", "south") and y == 1 and x in (1, 2, 3): return hot(pick(R["violet"], .60 + .22 * (x == 2)))
        return base("slate", k, f, x, y, w, h, .24)
    def fl(mat, k, x, y, w, h):
        if SIGN[y][x] == "#": return hot(pick(R["violet"], .98 if x == 3 else .82))
    return m, m.paint(sh, fl)

@prop
def bolt_quill():
    "3. A Mage writes magic, so the pen itself flies: a brass nib with wet ink on it, and four feathers of light."
    m = Prop("bolt_quill", (64, 64), [(f"a3_v{i}", "spin", (0, 0, -2), (0, 0, 90 * i)) for i in range(4)], 2, 2, 0)
    m.box("spin", (-1, -1, -3), (2, 2, 5), "wood", key="shaft"); m.box("spin", (-.5, -.5, 2), (1, 1, 8), "rib", key="rib"); m.box("spin", (-1.5, -1.5, -5), (3, 3, 2), "brass", key="collar")
    m.box("spin", (-1.5, -.5, -8), (3, 1, 3), "brass", key="nib"); m.box("spin", (-1, -.5, -10), (2, 1, 2), "brass", key="nib2"); m.box("spin", (-.5, -.5, -12), (1, 1, 2), "ink", key="nib3")
    for i in range(4): m.sheet(f"v{i}", f"a3_v{i}", (-3.5, 1, -2), (7, 0, 12), "vane", rot=(24, 0, 0), pivot=(0, 1, -2))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "ink": return hot(pick(R["violet"], .92))
        if mat == "rib": return hot(pick(R["violet"], .95))
        if k == "nib" and f in ("up", "down") and x == 1: return rgb("#3b2008")
        return base(mat, k, f, x, y, w, h, .1)
    def fl(mat, k, x, y, w, h):                             # one feather lying flat: x across, y = 0 at the front
        y = h - 1 - y; d = abs(x - 3); half = min(3.3, .6 + y * .75) if y < 5 else 3.3 - (y - 7) * .45 if y > 7 else 3.3
        if d > half or d >= 2 and (y + d) % 4 == 0 and (x < 3 or y > 5): return None       # barbs split here and there
        if d == 0: return hot(pick(R["violet"], 1))
        t = .26 + .15 * d + .035 * y - .10 * ((y + d) % 2); c = pick(R["violet"], t); return hot(c) if d >= half - 1.2 or t > .6 else c
    return m, m.paint(sh, fl)

@prop
def bolt_star():
    "4. A caught spark of mana in a brass cage: two rings turn against each other round a bright heart."
    m = Prop("bolt_star", (64, 64), [("a4_r1", "tilt", (0, 0, 0), None), ("a4_r2", "a4_r1", (0, 0, 0), None), ("a4_heart", "tilt", (0, 0, 0), None), ("a4_tail", "tilt", (0, 0, 2), None)], 2, 2, 0)
    ring(m, "a4_r1", 6, 8, (5, 1, 2), "brass", "r1"); ring(m, "a4_r2", 4.4, 8, (4, 1, 1), "dark", "r2")
    m.box("a4_heart", (-2, -2, -2), (4, 4, 4), "heart", key="heart"); m.box("a4_heart", (-2, -2, -2), (4, 4, 4), "heart", rot=(45, 0, 45), pivot=(0, 0, 0), inf=-.2, like="heart")
    for i in range(2): m.sheet(f"t{i}", "a4_tail", (-3.5, 0, 2), (7, 0, 9), "tail", rot=(0, 0, 90 * i), pivot=(0, 0, 0))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "heart": return hot(pick(R["violet"], .98 - .17 * (abs(x - 1.5) + abs(y - 1.5) - 1)))
        if k == "r10" and f == "up" and x in (1, 3): return hot(pick(R["violet"], .8))
        return base(mat, k, f, x, y, w, h, .12)
    def fl(mat, k, x, y, w, h):
        y = h - 1 - y; d = abs(x - 3)                       # row 0 of a flat sheet is its back edge
        if d > 3.4 - y * .42 or (x + y) % 4 == 3 and d > 1: return None
        return hot(pick(R["violet"], .86 - .06 * y - .10 * d))
    return m, m.paint(sh, fl)

# ---------------------------------------------------------------- the first scrolls of the other classes
@prop
def smite_sun():
    "Smite. The lamp of the Cleric is a small sun, and it flies: a white-gold heart, eight rays that turn, a tail of light."
    m = Prop("smite_sun", (64, 64), [("b1_rays", "tilt", (0, 0, 0), None), ("b1_heart", "tilt", (0, 0, 0), None), ("b1_tail", "tilt", (0, 0, 2), None)], 2, 2, 0)
    for i in range(4):
        q = dict(rot=(0, 0, 90 * i), pivot=(0, 0, 0)); d = dict(rot=(0, 0, 90 * i + 45), pivot=(0, 0, 0)); L = lambda k: dict(key=k) if i == 0 else dict(like=k)
        m.box("b1_rays", (-1.5, 3, -1), (3, 2, 2), "gold", **L("ray"), **q); m.box("b1_rays", (-1, 5, -.5), (2, 2, 1), "gold", **L("ray2"), **q); m.box("b1_rays", (-.5, 7, -.5), (1, 2, 1), "sunny", **L("ray3"), **q)
        m.box("b1_rays", (-1, 3.4, -.5), (2, 2, 1), "gold", **L("sr"), **d); m.box("b1_rays", (-.5, 5.4, -.5), (1, 1, 1), "sunny", **L("sr2"), **d)
    m.box("b1_heart", (-2.5, -2.5, -2.5), (5, 5, 5), "sunny", key="heart"); m.box("b1_heart", (-2.5, -2.5, -2.5), (5, 5, 5), "sunny", rot=(45, 0, 45), pivot=(0, 0, 0), inf=-.4, like="heart")
    for i in range(2): m.sheet(f"t{i}", "b1_tail", (-3.5, 0, 2), (7, 0, 9), "tail", rot=(0, 0, 90 * i), pivot=(0, 0, 0))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if k == "heart": return hot(pick(R["sun"], 1.04 - .14 * (abs(x - 2) + abs(y - 2))))
        if mat == "sunny": return hot(pick(R["sun"], .92))
        c = base("gold", k, f, x, y, w, h, .34); return hot(c) if k in ("ray2", "sr") else c
    def fl(mat, k, x, y, w, h):
        y = h - 1 - y; d = abs(x - 3)
        if d > 3.2 - y * .42 or (x + y) % 4 == 3 and d > 1: return None
        return hot(pick(R["sun"], .92 - .07 * y - .10 * d))
    return m, m.paint(sh, fl)

@prop
def sour_note():
    "Sour Note. A note so out of tune that it's bent: a kinked stem, a crack that glows, and it can't fly straight."
    m = Prop("sour_note", (64, 64), [("b2_note", "tilt", (0, 0, 0), None), ("b2_flag", "b2_note", (2, 8, 0), None), ("b2_bit", "b2_note", (6, -4, 0), None)], 2, 2, 0)
    m.box("b2_note", (-5, -7, -1.5), (6, 4, 3), "note", rot=(0, 0, 18), pivot=(-2, -5, 0), key="head"); m.box("b2_note", (-4, -8, -1.5), (4, 6, 3), "note", rot=(0, 0, 18), pivot=(-2, -5, 0), inf=-.15, key="head2")
    m.box("b2_note", (0, -5, -.5), (1, 7, 1), "note", inf=.25, key="stem"); m.box("b2_note", (0, 1.4, -.5), (1, 7, 1), "note", rot=(0, 0, 16), pivot=(.5, 1.5, 0), inf=.25, key="stem2")
    m.box("b2_flag", (1.6, 5.4, -.5), (3, 3, 1), "note", rot=(0, 0, 24), pivot=(2, 8, 0), key="flag"); m.box("b2_flag", (4.2, 2.9, -.5), (2, 4, 1), "note", rot=(0, 0, 6), pivot=(5, 5, 0), key="flag2"); m.box("b2_flag", (5, 1, -.5), (1, 2, 1), "lit", rot=(0, 0, -14), pivot=(5, 3, 0), key="flag3")
    m.box("b2_bit", (4, -6, -.5), (2, 2, 1), "note", rot=(0, 0, 30), key="bit"); m.box("b2_bit", (3, 6 - 13, -.5), (1, 1, 1), "lit", rot=(0, 0, 50), key="bit2")
    mirror(m); m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "lit": return hot(pick(R["magenta"], .7))
        if k in ("head", "head2") and f in ("north", "south"):
            X = x if f == "south" else w - 1 - x
            if k == "head" and (X, y) in ((4, 0), (3, 1), (3, 2), (2, 3)) or k == "head2" and (X, y) in ((3, 1), (2, 2), (2, 3), (1, 4)): return hot(pick(R["magenta"], .72))
        if k in ("stem", "flag", "flag2") and f in ("north", "south") and x == 0 and (k != "stem"): return hot(pick(R["magenta"], .45))
        return base("note", k, f, x, y, w, h, .16)
    return m, m.paint(sh)

@prop
def bone_spear():
    "Bone Spear. A spine pulled straight and sharpened: joints down the middle, ribs swept back like the feathers of an arrow."
    m = Prop("bone_spear", (64, 64), [], 3, 2, 0); D = dict(rot=(0, 0, 45), pivot=(0, 0, 0))
    m.box("spin", (-1, -1, -13), (2, 2, 7), "bone", key="ridge", **D); m.box("spin", (-2.5, -.5, -11), (5, 1, 4), "bone", key="blade"); m.box("spin", (-1.5, -.5, -15), (3, 1, 4), "bone", key="blade2"); m.box("spin", (-.5, -.5, -18), (1, 1, 3), "bone", key="blade3"); m.box("spin", (-1.5, -.5, -7), (3, 1, 1), "bone", key="blade0")
    m.box("spin", (-1, -1, -6), (2, 2, 16), "marrow", key="cord", inf=-.2)
    for i in range(5):
        z = -5.5 + 3.2 * i; L = lambda k: dict(key=k) if i == 0 else dict(like=k); m.box("spin", (-1.5, -1.5, z), (3, 3, 2), "bone", **L("vert")); m.box("spin", (-.5, 1.4, z + .4), (1, 2, 1), "bone", rot=(-32, 0, 0), pivot=(0, 1.4, z + 1), **L("proc"))
    for j, (z, lg) in enumerate(((4, 5), (8, 5))):
        for i, a in enumerate((60, 120, 240, 300)):
            bn = f"b3_r{j}{i}"; m.bones.append((bn, "spin", (0, 0, z), (0, 0, a))); F = j == 0 and i == 0; L = lambda k: dict(key=k) if F else dict(like=k)
            m.box(bn, (-.5, 1, z), (1, 1, 4), "bone", rot=(52, 0, 0), pivot=(0, 1, z), **L("rib")); y2, z2 = 1 + 4 * math.sin(math.radians(52)), z + 4 * math.cos(math.radians(52)); m.box(bn, (-.5, y2 - .2, z2 - .3), (1, 1, 4), "bone", rot=(14, 0, 0), pivot=(0, y2, z2), **L("rib2"))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "marrow": return hot(pick(R["soul"], .45 + .3 * noise(x, y, 2, k)))
        if k in ("blade", "blade2") and f in ("up", "down"): return pick(R["bone"], .98 if x in (0, w - 1) else .62)
        return base("bone", k, f, x, y, w, h, .2 if "blade" in k else .1)
    return m, m.paint(sh)

@prop
def throwing_knife():
    "Throwing Knife. A thief's knife: slim steel, a wrapped grip, a ring, and a red ribbon that whips behind it."
    m = Prop("throwing_knife", (64, 64), [("b4_k", "spin", (0, 0, 0), (0, 0, 38)), ("b4_r1", "b4_k", (0, 0, 7), None), ("b4_r2", "b4_r1", (0, 0, 10), None)], 2, 2, 0)
    m.box("b4_k", (-1.5, -.5, -6), (3, 1, 6), "steel", key="blade"); m.box("b4_k", (-1, -.5, -8), (2, 1, 2), "steel", key="blade2"); m.box("b4_k", (-.5, -.5, -9), (1, 1, 1), "steel", key="blade3")
    m.box("b4_k", (-2.5, -.5, 0), (5, 1, 1), "dark", inf=.2, key="guard"); m.box("b4_k", (-.5, -.5, 1), (1, 1, 4), "wrap", inf=.25, key="grip")
    m.box("b4_k", (-1.5, -.5, 5), (3, 1, 1), "brass", key="ra"); m.box("b4_k", (-1.5, -.5, 7), (3, 1, 1), "brass", like="ra"); m.box("b4_k", (-1.5, -.5, 6), (1, 1, 1), "brass", key="rb"); m.box("b4_k", (.5, -.5, 6), (1, 1, 1), "brass", like="rb")
    m.sheet("s1", "b4_r1", (-1, 0, 7), (2, 0, 3), "sash"); m.sheet("s2", "b4_r2", (-1, 0, 10), (2, 0, 4), "sash")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "steel" and f in ("up", "down"): return pick(R["steel"], .95 if x in (0, w - 1) else .38 + .1 * (y % 2))
        if mat == "wrap": return pick(R["sash"], .7 if (y + x) % 2 else .3)
        return base(mat, k, f, x, y, w, h, .12)
    def fl(mat, k, x, y, w, h):
        y = h - 1 - y
        if k == "s2" and y == 3 and x == 0: return None
        return pick(R["sash"], .8 - .1 * y - .2 * x)
    return m, m.paint(sh, fl)

@prop
def grave_hands():
    "Grave Hands. Two dead hands break out of the soil on both sides of a mob, and the fingers close round its legs."
    bn = [("b5", "root", (0, 0, 0), None)]
    for s, a in (("l", 0), ("r", 180)):
        bn += [(f"b5{s}", "b5", (0, 0, 0), (0, a + 20, 0)), (f"b5{s}w", f"b5{s}", (9, 6, 0), None)]
        for i in range(4): bn += [(f"b5{s}{i}", f"b5{s}w", (8, 10.5, -2.6 + 1.7 * i), None), (f"b5{s}{i}t", f"b5{s}{i}", (8, 14, -2.6 + 1.7 * i), None)]
        bn += [(f"b5{s}h", f"b5{s}w", (8, 7.5, -3), None)]
    m = Prop("grave_hands", (64, 64), bn, 3, 2, 1)
    for s in "lr":
        F = s == "l"; L = lambda k, f=True: dict(key=k) if F and f else dict(like=k)
        m.box(f"b5{s}", (8.6, -4, -1.8), (1, 10, 1), "bone", inf=.1, **L("ulna")); m.box(f"b5{s}", (8.6, -4, .8), (1, 10, 1), "bone", inf=.1, like="ulna")
        m.box(f"b5{s}w", (8, 5.6, -2), (2, 2, 4), "bone", **L("wrist")); m.box(f"b5{s}w", (8, 7.4, -3), (1, 4, 6), "bone", inf=.2, **L("palm"))
        for i in range(4):
            z = -3.1 + 1.7 * i; f0 = i == 0; m.box(f"b5{s}{i}", (7.5, 10.5, z), (1, 4 if i in (1, 2) else 3, 1), "bone", **(L("fa", f0) if i in (0, 3) else L("fb", i == 1))); m.box(f"b5{s}{i}t", (7.5, 14 - (i in (0, 3)), z), (1, 3, 1), "bone", inf=-.1, **L("tip", f0))
        m.box(f"b5{s}h", (7.4, 7.5, -4.6), (1, 4, 1), "bone", rot=(-24, 0, -14), pivot=(8, 7.5, -4), **L("thumb"))
        for j, (x, z, w, d, r) in enumerate(((6, -5, 4, 3, 20), (9, 1, 4, 4, -30), (5.5, 2, 3, 3, 48), (11, -4, 3, 3, 12))): m.box(f"b5{s}", (x, -1, z), (w, 2 if j else 3, d), "soil", rot=(6, r, 8 - 5 * j), **L(f"clod{j}"))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "soil" and f == "up" and noise(x, y, 1.6, k) > .62: return pick(["#4a7a32", "#5e9440"], noise(x, y, 1, "gr"))
        if mat == "soil": return base("soil", k, f, x, y, w, h, .1)
        if k == "tip" and y == 0: return base("marrow", k, f, x, y, w, h)
        if k == "palm" and f in ("east", "west") and x % 2 == 1 and y < 3: return base("marrow", k, f, x, y, w, h)
        if k in ("fa", "fb") and y == (h - 1): return pick(R["bone"], .15)
        return base("bone", k, f, x, y, w, h, .12)
    return m, m.paint(sh)

@prop
def snare_trap():
    "Snare Trap. A real snare: a noose of rope held open by pegs, tied to a bent branch. Step in, the branch springs up and the noose pulls shut."
    n = 10; bn = [("b6_up", "root", (0, 0, 0), None), ("b6_n", "b6_up", (0, 0, 0), None)] + [(f"b6_b{i}", "root" if i == 0 else f"b6_b{i-1}", (13, 0, 0) if i == 0 else (13, 5 * i, 0), (0, 0, -(10 if i == 0 else 27))) for i in range(4)]
    m = Prop("snare_trap", (64, 64), bn, 3, 2, 1)
    for i in range(n): m.box("b6_n", (-3, 0, 7.4 + .25 * (i % 2)), (6, 1, 1), "rope", rot=(0, 36 * i, 0), pivot=(0, 0, 0), inf=.12 if i % 2 else .02, **(dict(key="rp") if i == 0 else dict(like="rp")))
    m.box("b6_n", (6.6, -.3, -1), (3, 2, 2), "rope", key="knot")
    for i, a in enumerate((60, 180, 300)): L = lambda k: dict(key=k) if i == 0 else dict(like=k); m.bones.append((f"b6_p{i}", "root", (0, 0, 0), (0, a, 0))); m.box(f"b6_p{i}", (-1, -2, 8.6), (2, 6, 2), "wood", rot=(-24, 0, 0), pivot=(0, 0, 9), **L("peg")); m.box(f"b6_p{i}", (-1, 3.4, 8.6), (2, 1, 2), "cut", rot=(-24, 0, 0), pivot=(0, 0, 9), inf=.02, **L("pegt")); m.box(f"b6_p{i}", (-1, 1, 8.6), (2, 1, 2), "rope", rot=(-24, 0, 0), pivot=(0, 0, 9), inf=.3, **L("pegr"))
    for i in range(4): m.box(f"b6_b{i}", (12 if i < 2 else 12.5, 5 * i - (i > 0) * .4, -1 if i < 2 else -.5), (2, 6, 2) if i < 2 else (1, 6, 1), "wood", inf=-.1 * (i % 2), key=f"br{i}")
    m.box("b6_b3", (12.6, 9.6, -.5), (1, 11, 1), "rope", rot=(0, 0, 93), pivot=(13, 20.6, 0), inf=-.2, key="line")
    m.sheet("lf0", "b6_b3", (10, 17, 0), (5, 5, 0), "leaf", rot=(0, 30, 0), pivot=(13, 19, 0)); m.sheet("lf1", "b6_b2", (13, 11, 0), (5, 5, 0), "leaf", rot=(0, -30, 0), pivot=(13, 13, 0))
    for i, (x, z, r) in enumerate(((-4, -3, 20), (1, 3, 70), (3, -5, -30))): m.sheet(f"g{i}", "root", (x - 2.5, .15 + .06 * i, z - 2.5), (5, 0, 5), "leaf", rot=(0, r, 0), pivot=(x, 0, z))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "cut": return pick(["#a5824f", "#c6a26a", "#dcbf88"], noise(x, y, 1, k)) if f == "up" else base("wood", k, f, x, y, w, h, .2)
        if mat == "rope": return pick(R["rope"], .35 + .35 * ((x + y) % 3 != 0) + LIGHT[f] + .1 * noise(x, y, 2, k))
        return base(mat, k, f, x, y, w, h, .1)
    LF = ["..#..", ".###.", "#####", ".###.", "..#.."]
    def fl(mat, k, x, y, w, h):
        if LF[y][x] == "#": return pick(R["leaf"], .3 + .5 * noise(x, y, 1.5, k) + .25 * (x == y))
    return m, m.paint(sh, fl)

@prop
def iron_hook():
    "Hook Chain. A ship's grapnel in dark iron: four barbed claws, a collar with one blue rune, a ring for the chain."
    m = Prop("iron_hook", (64, 64), [(f"b7_c{i}", "tilt", (0, 0, -4), (0, 0, 90 * i + 45)) for i in range(4)], 3, 2, 0)
    m.box("tilt", (-1, -1, -7), (2, 2, 11), "dark", key="shaft"); m.box("tilt", (-2, -2, -1), (4, 4, 3), "dark", key="collar"); m.box("tilt", (-1.5, -1.5, 2), (3, 3, 1), "brass", inf=.25, key="band"); m.box("tilt", (-1.5, -1.5, -8), (3, 3, 2), "dark", key="nose"); m.box("tilt", (-.5, -.5, -10), (1, 1, 2), "steel", key="nose2")
    m.box("tilt", (-2, -.5, 4), (1, 1, 3), "dark", key="ra", inf=.1); m.box("tilt", (1, -.5, 4), (1, 1, 3), "dark", like="ra", inf=.1); m.box("tilt", (-2, -.5, 7), (4, 1, 1), "dark", key="rb", inf=.16)
    for i in range(4):
        b = f"b7_c{i}"; L = lambda k: dict(key=k) if i == 0 else dict(like=k)
        m.box(b, (-.5, 1, -7), (1, 6, 1), "dark", rot=(14, 0, 0), pivot=(0, 1, -6.5), inf=.3, **L("ca")); m.box(b, (-.5, 6.2, -5.6), (1, 1, 5), "dark", rot=(-6, 0, 0), pivot=(0, 6.8, -5), inf=.25, **L("cb")); m.box(b, (-.5, 6.7, -1), (1, 1, 4), "steel", rot=(24, 0, 0), pivot=(0, 7.2, -1), **L("cc")); m.box(b, (-.5, 5, -1.4), (1, 2, 1), "steel", rot=(-20, 0, 0), pivot=(0, 6.6, -1), **L("cd"))
    m.pack()
    RUNE = ["#..#", ".##.", "#..#"]
    def sh(mat, k, f, x, y, w, h):
        if k == "collar" and f in SIDE:
            q = (y, x) if f in ("east", "west") else None
            if f in ("east", "west") and 0 <= x < 3 and RUNE[x][y] == "#": return hot(pick(R["navy"], .75))
        if k == "collar" and f in ("up", "down") and RUNE[min(y, 2)][x] == "#": return hot(pick(R["navy"], .75))
        if mat == "steel": return base("steel", k, f, x, y, w, h, .25)
        t = .30 if mat == "dark" else .1; return base(mat, k, f, x, y, w, h, t)
    return m, m.paint(sh)

@prop
def spirit_head():
    "Spirit Bolt. The bite goes ahead of the pack: the head of your own Spirit Wolf, jaws snapping, its mane burning behind it. Shapes and texture are the summon's, unchanged."
    import json; from PIL import Image; from types import SimpleNamespace
    g = json.loads((SRC / "models/entity/spirit_wolf.geo.json").read_text())["minecraft:geometry"][0]; keep = {"head": "tilt", "jaw": "head", "brow_l": "head", "brow_r": "head", "ear_l": "head", "ear_r": "head", }
    mv = lambda v: [round(v[0], 3), round(v[1] - 15.5, 3), round(v[2] + 12, 3)]; back = lambda v: [round(v[0], 3), round(v[1] - 16.5, 3), round(v[2] - 20, 3)]; out = [{"name": "root", "pivot": [0, 0, 0]}, {"name": "tilt", "parent": "root", "pivot": [0, 0, 0]}]
    for b in g["bones"]:
        if b["name"] not in keep: continue
        s = back if b["name"] == "tail_fire" else mv; q = dict(b, name="b8_" + b["name"], parent=keep[b["name"]] if keep[b["name"]] == "tilt" else "b8_" + keep[b["name"]], pivot=s(b["pivot"])); q.pop("rotation", 0) if b["name"] == "tail_fire" else 0
        q["cubes"] = [dict(c, origin=s(c["origin"]), **({"pivot": s(c["pivot"])} if "pivot" in c else {})) for c in b["cubes"]]; out.append(q)
    M = next(b for b in g["bones"] if b["name"] == "mane")["cubes"]; (u0, v0) = M[0]["uv"]["north"]["uv"] if isinstance(M[0]["uv"], dict) else M[0]["uv"]; u0, v0 = u0 + 3, v0      # its own mane flames, laid back round the neck: the texture's first row is the tips
    for i, (w, lg, tip) in enumerate(((11, 15, 20), (11, 12, 26), (11, 13, 20), (11, 12, 26), (11, 15, 14), (11, 13, 14))):
        a = (0, 72, 144, 216, 288, 36)[i]; r = 2.6 if i < 5 else 1.2; n = f"b8_f{i}"; out.append({"name": n, "parent": "b8_head", "pivot": [0, 0, .5], "rotation": [0, 0, a]})
        out[-1]["cubes"] = [{"origin": [-w / 2, r, .5], "size": [w, 0, lg], "pivot": [0, r, .5], "rotation": [tip, 0, 0], "uv": {"up": {"uv": [u0, v0 + 15 - lg if lg < 15 else v0], "uv_size": [w, lg]}, "down": {"uv": [u0, v0 + 15], "uv_size": [w, -lg]}}}]
    geo = {"minecraft:geometry": [{"description": dict(g["description"], identifier="geometry.spellbook.fx.spirit_head", visible_bounds_width=3, visible_bounds_height=3, visible_bounds_offset=[0, 0, 0]), "bones": out}]}
    return SimpleNamespace(geometry=lambda: geo), Image.open(SRC / "textures/entity/spirit_wolf_0.png").convert("RGBA")

@prop
def fence_arrow():
    "Arrow Fence. A real arrow, standing in the ground where it landed: wooden shaft, iron head, three feathers."
    m = Prop("fence_arrow", (64, 64), [], 2, 2, 0)
    m.box("tilt", (-.5, -.5, -5), (1, 1, 13), "wood", key="shaft"); m.box("tilt", (-1.5, -.5, -8), (3, 1, 3), "steel", key="head"); m.box("tilt", (-.5, -.5, -10), (1, 1, 2), "steel", key="head2")
    for i in range(3): m.sheet(f"f{i}", "tilt", (0, .4, 4), (0, 2, 4), "plume", rot=(0, 0, 120 * i), pivot=(0, 0, 0))
    m.pack()
    def fl(mat, k, x, y, w, h): return pick(["#b9b4a6", "#d8d4c8", "#f1eee6"], .9 - .3 * y - .15 * (x % 2)) if not (y == 0 and x in (0, 3)) else None
    return m, m.paint(lambda mat, k, f, x, y, w, h: base(mat, k, f, x, y, w, h, .12), fl)
