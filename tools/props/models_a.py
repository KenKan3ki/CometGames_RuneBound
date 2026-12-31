"""The 13 objects of batch 6. Each one: an idea in a sentence, then its joints, cubes and paint. 16 px = 1 block, y is up, the front is -z."""
from kit import *
P = {}
def prop(f): P[f.__name__] = f; return f

@prop
def rally_banner():
    "A torn war banner lashed to a broken spear, held up by a heap of stones and a shield someone left there."
    m = Prop("rally_banner", (96, 96), [("bn_pole", "root", (0, 0, 0), (0, 0, 2)), ("bn_bar", "bn_pole", (0, 43, 0), None)] + [(f"bn_c{i}", "bn_bar" if i == 0 else f"bn_c{i-1}", (0, 43 - 7 * i, -1.6), None) for i in range(4)] + [("bn_rag", "bn_pole", (0, 49, 0), None)], 3, 5, 2)
    m.box("bn_pole", (-1, 0, -1), (2, 26, 2), "wood", key="pole"); m.box("bn_pole", (-1, 26, -1), (2, 24, 2), "wood")
    m.box("bn_bar", (-11, 42, -1.5), (22, 2, 2), "wood", inf=-.1, key="bar"); [m.box("bn_bar", (x, 41.5, -2), (2, 3, 3), "gold", key=k, like=l) for x, k, l in ((-12.5, "capl", None), (10.5, "capr", "capl"))]
    m.box("bn_bar", (-1.5, 41, -1.6), (3, 4, 3), "rope", inf=.15); m.box("bn_pole", (-1.5, 50, -1.5), (3, 2, 3), "gold", inf=.1); m.box("bn_pole", (-2, 52, -.5), (4, 5, 1), "steel", key="tip1"); m.box("bn_pole", (-1, 57, -.5), (2, 3, 1), "steel")
    for i in range(4): m.sheet(f"cloth{i}", f"bn_c{i}", (-9, 36 - 7 * i, -1.6), (18, 7, 0), "cloth")
    m.sheet("rag", "bn_rag", (0, 45, 0), (0, 5, 9), "rag")
    m.box("root", (-7, 0, -4), (7, 4, 7), "stone", rot=(0, 18, 0), key="s1"); m.box("root", (1, 0, -3), (6, 5, 6), "stone", rot=(0, -24, 6)); m.box("root", (-4, 0, 2), (8, 3, 5), "stone", rot=(0, 8, 0)); m.box("root", (-3, 3.4, -2), (5, 3, 5), "stone", rot=(4, 40, 0))
    m.box("root", (1.5, 0, -7.2), (8, 9, 1), "shield", rot=(-24, 16, 4), pivot=(5, 0, -6), key="shield"); m.box("root", (4, 3.2, -8), (3, 3, 1), "gold", rot=(-24, 16, 4), pivot=(5, 0, -6))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "shield":
            if f in ("north", "south"):
                if (x in (0, 7) and y in (0, 7, 8)) or (y == 8 and x in (1, 6)): return None
                rim = x in (0, 7) or y in (0, 8) or (x in (1, 6) and y in (1, 7)); return base("steel" if rim else "blue" if (x < 4) == (y < 5) else "marble", k, f, x, y, w, h, .05)
            return base("steel", k, f, x, y, w, h)
        if mat == "stone" and moss_edge(f, x, y, k, 0) and f == "up": return base("moss", k, f, x, y, w, h)
        return base(mat, k, f, x, y, w, h)
    TOWER = ["#.#.#.#", "#######", ".#####.", ".##o##.", ".#ooo#.", ".#ooo#.", ".#####.", "#######"]
    def fl(mat, k, x, y, w, h):
        if mat == "rag": return pick(R["blue"], .75 - .05 * x) if (abs(y - 2 - (x // 3) % 2) <= (1 if x < 6 else 0)) else None
        i = int(k[-1]); Y = i * 7 + y; H = 28
        cut = 27 - round(2.5 * noise(x, 0, 2.2, "hem")) - (6 - abs(x - 8.5) * .72 if 1 else 0) + 2
        if Y > cut or (x, Y) in ((14, 16), (15, 16), (14, 17), (3, 20), (3, 21)): return None
        t = .46 + .16 * noise(x, Y, 3.5, "bn") + .11 * math.cos(x * 1.05) - .010 * Y
        if x in (1, 16) and Y < cut - 1 or Y == 1: return pick(R["gold"], .62 + .2 * noise(x, Y, 2, "g"))
        gx, gy = x - 5, Y - 7
        if 0 <= gy < 8 and 0 <= gx < 8:
            row = TOWER[gy]; c = row[min(gx, 7 - gx)] if gx < 8 else "."
            if c == "#": return pick(R["gold"], .72 - .04 * gy + .12 * (gx == 1))
        if x in (0, 17) or Y >= cut - 1: t -= .16
        return pick(R["blue"], t)
    return m, m.paint(sh, fl)

@prop
def stone_bastion():
    "A little castle wall grows round you: ten merlons, no two the same height, moss on their caps."
    n = 10; m = Prop("stone_bastion", (128, 96), [(f"bs{i}", "root", (0, 0, 0), (0, i * 360 / n, 0)) for i in range(n)], 7, 4)
    z = -40
    for i in range(n):
        b = f"bs{i}"; tall = (0, 4, 1, 5, 2, 0, 3, 6, 1, 3)[i]; v = i % 3; lean = (-5, 3, -2, 6, -4, 2, -6, 4, 0, -3)[i]; L = lambda k: None if i == v else k
        m.box(b, (-11, -2, z - 4), (22, 11, 9), "stone", key=None if i != v else f"b{v}", like=L(f"b{v}"))
        m.box(b, (-9 + v, 9, z - 3.4), (18, 9 , 8), "stone", rot=(0, 0, lean * .3), key=None if i != v else f"m{v}", like=L(f"m{v}"))
        m.box(b, (-8 + v * 2, 17.5 + tall * .0, z - 3), (13, 6, 7), "stone", rot=(0, lean, lean * .5), key=None if i != v else f"t{v}", like=L(f"t{v}"))
        if tall > 1: m.box(b, (-5 + v * 2, 23 + (tall - 6) * .5, z - 2.5), (7, 6, 6), "stone", rot=(0, lean * 2, -lean * .7), key="cap" if i == 1 else None, like=None if i == 1 else "cap")
        m.box(b, (8 - v * 14, -1, z - 7), (5, 5, 4), "stone", rot=(0, 30 + 40 * v, 0), key="peb" if i == 0 else None, like=None if i == 0 else "peb")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        t = 0
        if f in SIDE and h > 5:                                       # courses of stone blocks
            row = y // 5; off = (row * 4 + len(k)) % 7
            if y % 5 == 4 or (x + off) % 7 == 6: t = -.24
            elif y % 5 == 0 or (x + off) % 7 == 0: t = .10
            t += .14 * (noise((x + off) // 7, row, 1, k) - .5)
        if k[0] in "tc" and moss_edge(f, x, y, k, 1) or k[0] == "b" and f in SIDE and h - y < 2 + 2 * noise(x, 1, 2, k): return base("moss", k, f, x, y, w, h)
        return base("stone", k, f, x, y, w, h, t + .04)
    return m, m.paint(sh)

@prop
def straw_decoy():
    "A scarecrow dressed as you: burlap head with a stitched grin, your hood, and a stick it holds like a dagger."
    m = Prop("straw_decoy", (96, 64), [("dc_post", "root", (0, 0, 0), None), ("dc_body", "dc_post", (0, 12, 0), None), ("dc_head", "dc_body", (0, 24, 0), (4, -8, 5)), ("dc_al", "dc_body", (4, 22, 0), (0, 0, 8)), ("dc_ar", "dc_body", (-4, 22, 0), (0, 0, 6)), ("dc_cape", "dc_body", (0, 24, 2.7), (10, 0, 0))], 3, 4)
    m.box("dc_post", (-1, -.5, -1), (2, 25, 2), "wood"); m.box("dc_post", (-3, 0, -3), (6, 1, 6), "rock", rot=(0, 30, 0)); m.box("dc_post", (-2, 7, -1.5), (4, 2, 3), "rope")
    m.box("dc_body", (-4, 12, -2.5), (8, 12, 5), "tunic", key="tunic"); m.box("dc_body", (-4, 14, -2.5), (8, 2, 5), "rope", inf=.35); m.box("dc_body", (-3, 23, -2), (6, 2, 4), "straw")
    for i, r in enumerate((0, 90)): m.sheet(f"skirt{i}", "dc_body", (-5, 6, 0), (10, 7, 0), "strawflat", rot=(0, r, 0), pivot=(0, 9, 0))
    m.sheet("skirtf", "dc_body", (-4, 6, -2.4), (8, 7, 0), "strawflat"); m.sheet("skirtb", "dc_body", (-4, 6, 2.4), (8, 7, 0), "strawflat", like="skirtf")
    m.box("dc_head", (-4, 24.5, -4), (8, 8, 8), "sack", key="sack"); m.box("dc_head", (-4, 24.5, -4), (8, 8, 8), "hoodcut", inf=.55, key="hood"); m.box("dc_head", (-2, 31.5, 2), (4, 3, 4), "hood", rot=(-30, 0, 0)); m.sheet("tuft", "dc_head", (-3, 30.6, -4.8), (6, 2, 0), "tuft")
    for s, b, x in ((1, "dc_al", 4), (-1, "dc_ar", -12)): m.box(b, (x, 20, -1.5), (8, 3, 3), "tunic", key="armr" if s > 0 else None, like=None if s > 0 else "armr"); m.box(b, (x + (8 if s > 0 else -3), 20.5, -1), (3, 2, 2), "straw", key="hand" if s > 0 else None, like=None if s > 0 else "hand"); m.sheet(f"wisp{s}", b, (11 if s > 0 else -16, 19, 0), (5, 5, 0), "strawflat", like=None if s > 0 else "wisp1")
    m.box("dc_ar", (-14, 20, -8), (1, 1, 8), "wood"); m.box("dc_ar", (-14.5, 19.5, -2.5), (2, 2, 1), "rope")
    m.sheet("cape", "dc_cape", (-4.5, 10, 2.8), (9, 14, 0), "cape")
    m.pack()
    FACE = {(1, 3): 1, (2, 4): 1, (1, 4): 0, (2, 3): 0, (5, 3): 1, (6, 4): 1, (5, 4): 0, (6, 3): 0, (1, 6): 1, (2, 6): 1, (3, 6): 1, (4, 6): 1, (5, 6): 1, (6, 5): 1, (2, 5): 2, (4, 7): 2, (4, 5): 2, (6, 6): 2}
    def sh(mat, k, f, x, y, w, h):
        if mat == "sack":
            if f == "north":
                if x in (1, 2, 5, 6) and y in (3, 4): return rgb("#120d10" if (x, y) not in ((1, 3), (5, 3)) else "#e8dcc0")     # two buttons
                if y == 6 and 1 <= x <= 6 or (x, y) in ((2, 7), (4, 7), (4, 5)): return rgb("#2b1811")
            return base("burlap", k, f, x, y, w, h, .05 * ((x + y) % 2))
        if mat == "hoodcut":
            if f == "down" or f == "north" and 1 <= x <= 6 and y >= 2 - (x in (3, 4)): return None
            return base("hood", k, f, x, y, w, h, .08 if f == "north" else 0)
        if mat == "tunic":
            if f == "north" and k == "tunic" and x in (2, 3) and y in (7, 8): return base("burlap", k, f, x, y, 4, 4)
            return base("hood", k, f, x, y, w, h, .10)
        return base(mat, k, f, x, y, w, h)
    def fl(mat, k, x, y, w, h):
        if mat == "cape": return pick(R["hood"], .5 + .2 * noise(x, y, 3, "cp") - .02 * y + .1 * (x % 3 == 0)) if y < h - 1 - round(3 * noise(x, 0, 1.4, "hem")) else None
        if mat == "tuft": return pick(R["straw"], .5 + .4 * noise(x, y, 1.5, "t")) if y > (x * 2 + 1) % 3 - (x == 2) else None
        d = 1 if k.startswith("wisp") else 0
        if d: return pick(R["straw"], .5 + .4 * noise(x, y, 1.4, k)) if y in (0 if x % 2 else 1, 2, 4 if x < 4 else 3) and x < 5 - (y % 2) else None
        return pick(R["straw"], .35 + .45 * noise(x * 1.4, y / 4, 1.2, k) + .1 * (x % 2)) if y < h - (x * 3 + 1) % 4 else None
    return m, m.paint(sh, fl)

@prop
def caltrops():
    "Nine iron jacks thrown on the floor, each one with a point that always looks up."
    m = Prop("caltrops", (32, 32), [(f"ct{i}", "root", (x, 0, z), (0, r, 0)) for i, (x, z, r) in enumerate(((0, -2, 10), (15, -8, 70), (-13, -12, 130), (9, 13, 200), (-16, 7, 40), (2, -19, 95), (-4, 19, 15), (21, 6, 160), (-7, 4, 250)))], 4, 2, 0)
    for i in range(9):
        b = f"ct{i}"; px, pz = m.bones[3 + i][2][0], m.bones[3 + i][2][2]; q = lambda k: dict(key=k) if i == 0 else dict(like=k)
        m.box(b, (px - 1, 1.6, pz - 1), (2, 2, 2), "iron", **q("hub"))
        m.box(b, (px - .5, 3, pz - .5), (1, 4, 1), "spike", **q("up"))
        for a in range(3): m.box(b, (px - .5, 2.5, pz - .5), (1, 5, 1), "spike", rot=(112, a * 120, 0), pivot=(px, 2.6, pz), **(q("arm") if a == 0 else dict(like="arm")))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "spike" and f in SIDE: return pick(R["steel"], (1.0, .86, .62, .40, .25)[min(y, 4)] - (.12 if f in ("east", "south") else 0))
        if mat == "spike": return rgb(R["steel"][5])
        return base("iron", k, f, x, y, w, h, .1)
    return m, m.paint(sh)

@prop
def net():
    "A rope net that has just dropped over them, hanging from the tallest head to stones tied round its edge."
    m = Prop("net", (128, 96), [("nt_top", "root", (0, 34, 0), None)] + [(f"nt{i}", "nt_top", (0, 34, 0), (0, i * 45, 0)) for i in range(8)], 5, 4)
    m.sheet("top", "nt_top", (-7, 34, -7), (14, 0, 14), "net")
    for i in range(8):
        b = f"nt{i}"; r = 7 if i % 2 == 0 else 7.6
        m.sheet(f"sd{i}", b, (-10, -4, -r), (20, 38, 0), "net", rot=(-26, 0, 0), pivot=(0, 34, -r), **(dict(like="sd0") if i else {}))
        z = -r - 34 * math.tan(math.radians(26)); m.box(b, (-7, 0, z - 1.6), (3, 3, 3), "stone", rot=(0, 25, 0), **(dict(key="w1") if i == 0 else dict(like="w1"))); m.box(b, (4, 0, z - 1.6), (3, 3, 3), "stone", rot=(0, -15, 0), like="w1") if i % 2 else None
    m.pack()
    def fl(mat, k, x, y, w, h):
        a, b = x % 5 - 2, y % 5 - 2; edge = y >= h - 1 or (k == "top" and (x in (0, w - 1) or y == 0))
        if k == "top" and math.hypot(x - 6.5, y - 6.5) > 8.5: return None
        if not (a == 0 or b == 0 or edge): return None
        t = .30 + .34 * noise(x, y, 2, k); t += .30 if a == 0 and b == 0 else .10 if a == 0 else 0
        return pick(R["rope"], t + (.1 if edge else 0))
    return m, m.paint(lambda mat, k, f, x, y, w, h: base("rope" if f in SIDE and x == 1 or f == "up" and 1 == x else mat, k, f, x, y, w, h, .05), fl)

@prop
def bear_trap():
    "Two rows of iron teeth held open by one small plate, on a chain that goes nowhere."
    m = Prop("bear_trap", (64, 64), [("bt_a", "root", (0, 1.5, -.5), None), ("bt_b", "root", (0, 1.5, .5), None), ("bt_pan", "root", (0, 1, 0), None)], 3, 2, 0)
    m.box("root", (-10, 0, -1), (20, 1, 2), "iron", key="spine"); m.box("root", (-1, 0, -8), (2, 1, 16), "iron", inf=-.05, key="cross")
    m.box("bt_pan", (-2.5, .9, -2.5), (5, 1, 5), "plate", key="pan"); m.box("bt_pan", (-1, 1.7, -1), (2, 1, 2), "rust")
    for s in (1, -1): m.box("root", (10 if s > 0 else -15, 0, -2), (5, 3, 4), "spring", **(dict(key="spr") if s > 0 else dict(like="spr"))); m.box("root", (8.6 if s > 0 else -10.6, .2, -2), (2, 3, 4), "iron", inf=-.05, **(dict(key="hin") if s > 0 else dict(like="hin")))
    for s, b in ((-1, "bt_a"), (1, "bt_b")):                       # a half circle in five straight pieces, a tooth on each joint and middle
        q = lambda k: dict(key=k) if s < 0 else dict(like=k); C = [(-9, .6), (-8.2, 5.2), (-4.6, 8.6), (4.6, 8.6), (8.2, 5.2), (9, .6)]
        for n, k in ((0, "e"), (1, "d"), (2, "c"), (3, "d"), (4, "e")):
            (x0, z0), (x1, z1) = C[n], C[n + 1]; L = {"e": 5, "d": 6, "c": 10}[k]; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2 * s; a = math.degrees(math.atan2((z1 - z0) * s, x1 - x0))
            m.box(b, (cx - L / 2, 1, cz - 1), (L, 2, 2), "jaw", rot=(0, a, 0), pivot=(cx, 2, cz), **(q("j" + k) if n < 3 else dict(like="j" + k)))
        for i, (x, z) in enumerate(((-8.5, 3.2), (-6.4, 6.9), (-3, 8.6), (0, 8.6), (3, 8.6), (6.4, 6.9), (8.5, 3.2))):
            a = math.degrees(math.atan2(-x, z * s)); r = dict(rot=(0, -a, 0))
            m.box(b, (x - 1, 3, z * s - .5), (2, 2, 1), "tooth", **r, **(q("t1") if i == 0 else dict(like="t1"))); m.box(b, (x - .5, 5, z * s - .5), (1, 2, 1), "point", **r, **(q("t2") if i == 0 else dict(like="t2")))
    for i in range(5): m.box("root", ((i % 2) * .4 - i * 1.7 - 1, .1, 8.5 + i * 2.5), (2, 1, 3), "iron", rot=(0, -30 + 25 * (i % 2), 0 if i % 2 else 60), **(dict(key="link") if i == 0 else dict(like="link")))
    m.box("root", (-9.6, 0, 20), (1, 3, 1), "iron", rot=(14, 0, -10)); m.box("root", (-10.1, 2.6, 19.6), (2, 1, 2), "iron", rot=(14, 0, -10))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "tooth": return pick(R["steel"], .62 - .16 * y - .1 * (x == 1))
        if mat == "point": return pick(R["steel"], 1 - .2 * y - .1 * (f == "south"))
        if mat == "spring": return base("iron", k, f, x, y, w, h, .14 if y % 2 == 0 else -.12)
        if mat == "plate": return base("steel", k, f, x, y, w, h, -.1 - .2 * (f == "up" and (x + y) % 4 == 0))
        if noise(x, y, 2, k + "r") > .74: return base("rust", k, f, x, y, w, h, .1)
        return base("iron", k, f, x, y, w, h, .12 if mat == "jaw" else .02)
    return m, m.paint(sh)

@prop
def holy_hammer():
    "A judge's hammer: white stone in a gold frame, a sun cut into each face, and two prayer ribbons that trail behind it."
    m = Prop("holy_hammer", (96, 64), [("hh_rib", "spin", (0, -9, 0), None)], 4, 4, 0)
    m.box("spin", (-1, -14, -1), (2, 18, 2), "wood", key="shaft"); m.box("spin", (-1.5, -16, -1.5), (3, 3, 3), "gold"); m.box("spin", (-1.5, -9, -1.5), (3, 2, 3), "gold"); m.box("spin", (-1.5, 1, -1.5), (3, 2, 3), "gold", inf=.4)
    m.box("spin", (-3.5, 3, -6), (7, 7, 12), "marble", key="head"); m.box("spin", (-4, 2.5, -8), (8, 8, 3), "face", key="face"); m.box("spin", (-4, 2.5, 5), (8, 8, 3), "face", like="face"); m.box("spin", (-4, 2.5, -1.5), (8, 8, 3), "gold", inf=.12, key="band")
    m.box("spin", (-1.5, 10.4, -1.5), (3, 2, 3), "gold", inf=.05); m.box("spin", (-1, 12, -1), (2, 2, 2), "light", rot=(0, 45, 0))
    for i, x in ((0, -1.6), (1, 1.6)): m.sheet(f"rib{i}", "hh_rib", (x, -20, -1 + i), (0, 11, 3), "ribbon", rot=(-14 + 30 * i, 0, 8 * (1 if i else -1)), pivot=(x, -9, 0))
    m.pack()
    SUN = ["...oo...", "..o..o..", "...yy...", "o.yyyy.o", "o.yyyy.o", "...yy...", "..o..o..", "...oo..."]
    def sh(mat, k, f, x, y, w, h):
        if mat == "face":
            if f in ("north", "south"):
                c = SUN[y][x]
                if c != ".": return rgb("#fff0a0" if c == "y" else "#ffc845") + (GLOW,)
                if x in (0, 7) or y in (0, 7): return base("gold", k, f, x, y, w, h)
                return base("marble", k, f, x, y, w, h, -.05)
            return base("gold", k, f, x, y, w, h)
        if mat == "band" or k == "band":
            if f in ("east", "west") and x == 1 and 2 <= y <= 5: return rgb("#ffe184") + (GLOW,)
        if mat == "light": return rgb(R["light"][2 if (x + y) % 2 else 3]) + (GLOW,)
        return base(mat, k, f, x, y, w, h, .05 if mat == "marble" else 0)
    def fl(mat, k, x, y, w, h):
        if y > 9 and x == 1 or y > 10: return None
        return pick(R["red"] if x != 1 else R["gold"], .72 - .035 * y + .1 * (x == 0))
    return m, m.paint(sh, fl)

@prop
def beacon_of_hope():
    "A shepherd's crook pushed into the ground, with a lantern on it that has a small sun inside instead of a flame."
    m = Prop("beacon_of_hope", (96, 64), [("hb_lan", "root", (0, 36, -8), None), ("hb_sun", "hb_lan", (0, 26, -8), None), ("hb_ring", "hb_lan", (0, 26, -8), None), ("hb_ring2", "hb_lan", (0, 26, -8), (0, 45, 0))], 4, 4)
    m.box("root", (-1, 0, 0), (2, 22, 2), "wood", key="p1"); m.box("root", (-1, 22, 0), (2, 17, 2), "wood"); m.box("root", (-1, 38, -2), (2, 3, 3), "wood", inf=.1); m.box("root", (-1, 40, -7), (2, 2, 6), "wood", key="hk1"); m.box("root", (-1, 38, -9), (2, 3, 3), "wood", inf=.1); m.box("root", (-1, 35.4, -9.4), (2, 3, 2), "wood")
    m.box("root", (-1.5, 21, -.5), (3, 3, 3), "gold"); m.box("root", (-1.5, 36, -.5), (3, 2, 3), "gold", inf=-.1)
    m.box("hb_lan", (-.5, 32, -8.5), (1, 4, 1), "gold", key="chain"); m.box("hb_lan", (-2, 30.5, -10), (4, 2, 4), "gold"); m.box("hb_lan", (-4, 29, -12), (8, 2, 8), "gold", key="roof"); m.box("hb_lan", (-4, 20.5, -12), (8, 2, 8), "gold", key="floor"); m.box("hb_lan", (-1, 19.5, -9), (2, 1, 2), "gold")
    for x, z in ((-3.6, -11.6), (2.6, -11.6), (-3.6, -5.4), (2.6, -5.4)): m.box("hb_lan", (x, 22.5, z), (1, 7, 1), "gold", **(dict(key="bar") if (x, z) == (-3.6, -11.6) else dict(like="bar")))
    m.box("hb_sun", (-2, 24, -10), (4, 4, 4), "sun", key="sun"); m.box("hb_sun", (-2, 24, -10), (4, 4, 4), "sun", rot=(45, 0, 45), like="sun")
    m.sheet("ring", "hb_ring", (-9, 17, -8), (18, 18, 0), "ring"); m.sheet("ring2", "hb_ring2", (-9, 17, -8), (18, 18, 0), "ring", like="ring")
    m.box("root", (-5, 0, -4), (6, 3, 6), "stone", rot=(0, 20, 0)); m.box("root", (0, 0, -1), (5, 4, 5), "stone", rot=(0, -30, 0)); m.box("root", (-3, 0, 2), (5, 2, 4), "stone", rot=(0, 5, 0))
    for i, (x, z) in enumerate(((-6, -5), (5, -4), (-5, 4), (4, 5))): m.sheet(f"fl{i}", "root", (x - 2, 0, z), (4, 5, 0), "flower", rot=(0, 35 + 60 * i, 0), pivot=(x, 0, z), **(dict(like="fl0") if i else {}))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "sun": return rgb("#fff6cf" if 1 <= x <= 2 and 1 <= y <= 2 else "#ffd75e") + (GLOW,)
        if mat == "stone" and moss_edge(f, x, y, k, 0): return base("moss", k, f, x, y, w, h)
        return base(mat, k, f, x, y, w, h)
    def fl(mat, k, x, y, w, h):
        if mat == "ring":
            a = math.degrees(math.atan2(y - 8.5, x - 8.5)) % 45; d = math.hypot(x - 8.5, y - 8.5)
            ray = min(a, 45 - a) * d / 57 < .62
            return rgb("#ffe184" if d < 7 else "#ffc24a") + (GLOW,) if (ray and 5.6 < d < (8.9 if int((math.degrees(math.atan2(y - 8.5, x - 8.5)) + 22) // 45) % 2 else 7.6)) else None
        return (rgb("#ffffff") if (x, y) in ((1, 0), (0, 1), (2, 1), (1, 2)) else rgb("#ffcf45") if (x, y) == (1, 1) else pick(R["moss"], .6 - .1 * y + .2) if x == 1 or (x, y) in ((2, 3), (0, 4), (3, 2)) else None)
    return m, m.paint(sh, fl)

@prop
def frozen_tomb():
    "Ice that grew too fast: one clear block round the mob, and crystals pushing out of its feet and shoulders."
    sp = ((-10, -9, 9, 20, (14, 20, 16)), (9, -10, 8, 16, (18, -10, -18)), (11, 8, 9, 22, (-16, 10, -14)), (-11, 9, 7, 15, (-18, 0, 20)), (0, -13, 6, 11, (30, 0, 4)), (1, 13, 8, 13, (-26, 8, 0)))
    m = Prop("frozen_tomb", (128, 128), [("ft_core", "root", (0, 0, 0), None)] + [(f"ft{i}", "root", (x, 0, z), r) for i, (x, z, w, h, r) in enumerate(sp)] + [("ft_top", "root", (0, 34, 0), (4, 20, -5))], 4, 4)
    m.box("ft_core", (-9, 0, -9), (18, 34, 18), "clear", rot=(0, 6, 0), key="core"); m.box("ft_top", (-6, 32, -6), (12, 7, 12), "clear", key="cap"); m.box("ft_top", (-3, 38, -2), (6, 4, 6), "ice", rot=(0, 30, 8))
    for i, (x, z, w, h, r) in enumerate(sp):
        m.box(f"ft{i}", (x - w / 2, -2, z - w / 2), (w, h, w), "ice", key=f"c{i}"); u = w - 3; m.box(f"ft{i}", (x - u / 2, h - 2, z - u / 2), (u, 5, u), "ice", key=f"d{i}"); 
        if u > 3: m.box(f"ft{i}", (x - (u - 3) / 2, h + 3, z - (u - 3) / 2), (u - 3, 3, u - 3), "ice", key=f"e{i}")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "clear":
            t = .42 + .28 * noise(x, y, 5, "cl"); edge = x in (0, w - 1) or y in (0, h - 1); streak = (x + y * 1 + round(4 * noise(x, y, 6, "s"))) % 17 in (0, 1)
            return pick(R["ice"], .62 if edge else .82 if streak else t - .12) + ((190 if edge else 170 if streak else 96),)
        if f in ("up",) and noise(x, y, 2, k) > .4: return base("snow", k, f, x, y, w, h, .2) + (255,)
        return base("ice", k, f, x, y, w, h, -.24 + .30 * (1 - y / max(h, 1)) * (f in SIDE)) + (235,)
    return m, m.paint(sh)

@prop
def sword_wall():
    "Five greatswords dropped point first out of the sky, still leaning the way they fell."
    A = (-52, -26, 0, 26, 52); lean = (7, -5, 3, -8, 6)
    m = Prop("sword_wall", (64, 64), [(f"sw{i}", "root", (0, 0, 0), (0, a, 0)) for i, a in enumerate(A)] + [(f"sk{i}", f"sw{i}", (0, 0, -48), None) for i in range(5)] + [(f"sx{i}", f"sw{i}", (0, 0, -48), ((-6, 4, -3, 7, -5)[i], (20, -14, 0, 12, -24)[i], lean[i])) for i in range(5)], 8, 5)
    for i in range(5):
        b = f"sx{i}"; q = lambda k: dict(key=k) if i == 0 else dict(like=k); z = -48
        m.box(b, (-2.5, -4, z - .5), (5, 26, 1), "blade", **q("blade")); m.box(b, (-1, 0, z - 1), (2, 20, 2), "fuller", **q("ful"))
        m.box(b, (-7, 22, z - 1.5), (14, 3, 3), "gold", **q("guard")); [m.box(b, (x, 20.6, z - 1), (2, 3, 2), "gold", **(q("tipg") if x < 0 else dict(like="tipg"))) for x in (-8.4, 6.4)]
        m.box(b, (-1, 25, z - 1), (2, 8, 2), "grip", **q("grip")); m.box(b, (-1.5, 33, z - 1.5), (3, 3, 3), "gold", **q("pom")); m.box(b, (-1, 22.5, z - 1.8), (2, 2, 4), "gem", inf=.05, **q("gem"))
        for j, (dx, dz) in enumerate(((-4, 1), (3, -3), (2, 3))): m.box(f"sk{i}", (dx, -.6, z + dz - 1), (3, 2, 3), "rock", rot=(10, 40 * j, 12), **(q("clod") if j == 0 else dict(like="clod")))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "blade": return pick(R["steel"], (.98 if x in (0, w - 1) else .66 + .12 * noise(x, y, 4, "bl")) - .006 * y - (.1 if f == "south" else 0)) if f in ("north", "south") else rgb(R["steel"][4])
        if mat == "fuller": return pick(R["steel"], .34 + .12 * noise(x, y, 4, "fu") + .1 * (x == 0))
        if mat == "grip": return pick(R["red"], .42 + .3 * ((x + y) % 3 == 0) + .1 * (x == 0))
        if mat == "gem": return rgb("#ff7a5c" if (x + y) % 2 else "#e33a34") + (GLOW,)
        return base(mat, k, f, x, y, w, h)
    return m, m.paint(sh)

@prop
def boulder():
    "A lump of hillside that has already lost its corners, with one crack and the grass it was sleeping under."
    m = Prop("boulder", (128, 128), [("bo", "spin", (0, 0, 0), None)], 3, 3, 0)
    for i, (k, (a, b, c)) in enumerate(dict(xx=(20, 10, 10), yy=(10, 20, 10), zz=(10, 10, 20), xy=(16, 16, 10), xz=(16, 10, 16), yz=(10, 16, 16)).items()): m.box("bo", (-a / 2, -b / 2, -c / 2), (a, b, c), "rock", key=k, inf=(0, .05, .1, -.05, -.1, -.15)[i])   # a hair apart, or they flicker
    m.box("bo", (-6.5, -6.5, -6.5), (13, 13, 13), "rock", key="core"); m.box("bo", (2, 4, 3), (6, 5, 6), "rock", rot=(20, 30, 10), key="k1"); m.box("bo", (-9, -8, 1), (6, 6, 6), "rock", rot=(-20, 20, 30), key="k2")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if f in ("up", "north", "west") and k in ("yy", "xy", "yz", "k1") and (y < h / 2 or f == "up") and noise(x, y, 3, f + "ms") > .56: return base("moss", k, f, x, y, w, h)
        t = noise(x, y, 5, k + f) - .5; crack = k in ("xx", "zz", "xy") and h > 8 and abs(x - (w * .4 + 2.6 * math.sin(y * .7 + len(f)))) < .6 and f in ("north", "south", "up", "east")
        return base("rock", k, f, x, y, w, h, (-.30 if crack else 0) + .22 * t + .06)
    return m, m.paint(sh)

@prop
def bone_prison():
    "The rib cage of something much bigger comes up round the mob: a spine over its head, ribs down into the ground, and the skull still on."
    m = Prop("bone_prison", (96, 64), [("bp_up", "root", (0, 0, 0), None)] + [(f"bp{s}{i}", "bp_up", (0, 38 - abs(i - 2) * 1.1, -13 + 7 * i), None) for i in range(5) for s in "lr"] + [("bp_skull", "bp_up", (0, 35, -17), (14, 0, 0)), ("bp_tail", "bp_up", (0, 35, 19), (0, 0, 0))], 4, 5, 2)
    for i in range(5):
        Y = 38 - abs(i - 2) * 1.1; Z = -13 + 7 * i; q = lambda k: dict(key=k) if i == 0 else dict(like=k); p = 1 + .06 * (2 - abs(i - 2))
        m.box("bp_up", (-2, Y - 2, Z - 2.5), (4, 4, 5), "vert", **q("vert")); m.box("bp_up", (-.5, Y + 1.5, Z - 1), (1, 4, 2), "bone", rot=(-24, 0, 0), pivot=(0, Y + 1.5, Z), **q("spike")); m.box("bp_up", (-1.5, Y - 1.5, Z + 2.2), (3, 3, 3), "marrow", **q("gap"))
        for s, b in ((1, "l"), (-1, "r")):                                                   # each rib: out and down, straight down, back in under the feet
            B = f"bp{b}{i}"; w = 13 + 1.6 * (2 - abs(i - 2)); L = lambda k: dict(key=k) if i == 0 and s > 0 else dict(like=k)
            x0, y0 = 1.2 * s, Y; pts = [(x0, y0), (w * .74 * s, Y - 5), (w * s, Y - 17), (w * .93 * s, 9), (w * .60 * s, -2)]; thick = (3, 3, 3, 2); ln = (11, 13, 14, 13)
            for n in range(4):
                (ax, ay), (bx, by) = pts[n], pts[n + 1]; a = math.degrees(math.atan2(bx - ax, ay - by)); k = f"r{n}"; T = thick[n]; cx, cy = (ax + bx) / 2, (ay + by) / 2
                m.box(B, (cx - T / 2, cy - ln[n] / 2, Z - T / 2), (T, ln[n], T), "bone", rot=(0, 0, -a), pivot=(cx, cy, Z), inf=-.04 * n, **L(k))
    m.box("bp_skull", (-4.5, 29, -26), (9, 8, 9), "skull", key="skull"); m.box("bp_skull", (-3, 28, -30), (6, 5, 5), "snout", key="snout"); m.box("bp_skull", (-3, 25.4, -28.5), (6, 2, 9), "jaw", rot=(12, 0, 0), pivot=(0, 27, -20), key="jaw")
    for s in (1, -1): m.box("bp_skull", (2.5 if s > 0 else -4.5, 36, -21), (2, 6, 2), "horn", rot=(-50, 0, -20 * s), pivot=(3.5 * s, 36, -20), **(dict(key="h1") if s > 0 else dict(like="h1")))
    m.box("bp_tail", (-1.5, 33, 18), (3, 3, 5), "vert", rot=(-20, 0, 0), key="ta"); m.box("bp_tail", (-1, 31, 22), (2, 2, 5), "vert", rot=(-34, 0, 0), key="tb")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "skull":
            if f == "north" and y in (2, 3, 4) and x in (0, 1, 2, 6, 7, 8): return rgb("#8ff8f0" if y == 3 and x in (1, 7) else "#123038") + ((GLOW,) if y == 3 and x in (1, 7) else (255,))
            if f in ("east", "west") and (x if f == "west" else w - 1 - x) in (0, 1) and y in (2, 3, 4): return rgb("#123038")
        if mat == "snout" and f == "north" and (x, y) in ((1, 1), (4, 1), (1, 2), (4, 2)): return rgb("#2b2420")
        if mat in ("snout", "jaw") and f in SIDE and y == (h - 1 if mat == "snout" else 0): return pick(R["bone"], 1) if x % 2 == 0 else rgb("#2b2420")
        if mat == "horn": return pick(R["bone"], .95 - .13 * (5 - y)) if y > 2 else pick(R["marrow"], .3 + .3 * y)
        if mat == "vert": return base("bone", k, f, x, y, w, h, -.02 if x % 4 else -.22)
        return base("bone" if mat != "marrow" else mat, k, f, x, y, w, h, .05 - (.18 if h > 9 and noise(x, y, 2.4, k) > .74 else 0))
    return m, m.paint(sh)

@prop
def bone_wall():
    "Giant leg bones hammered into the ground side by side, two long ones tied across them, and skulls hung on the front to keep watch."
    m = Prop("bone_wall", (128, 96), [(f"bw{i}", "root", (-48 + 16 * i, 0, 0), None) for i in range(7)] + [("bw_sp", "root", (0, 0, 0), None)], 9, 4)
    H = ((19, 25, 21), (27, 22, 28), (23, 30, 25), (29, 33, 27), (24, 28, 31), (26, 21, 27), (24, 20, 16)); T = ((5, -2, 3), (-3, 4, -4), (3, -1, 4), (-4, 1, 3), (-3, 4, -2), (4, -3, 2), (-2, 3, -6))
    for i in range(7):
        b = f"bw{i}"; X = -48 + 16 * i; q = lambda k: dict(key=k) if i == 0 else dict(like=k)
        for j in range(3):
            dx = -5.4 + 5.4 * j; h = H[i][j]; dz = (.8, -.7, .5)[(i + j) % 3]; pv = dict(rot=(0, 0, T[i][j]), pivot=(X + dx, 0, dz)); v = "abc"[(i + j) % 3]
            m.box(b, (X + dx - 2, h - 29, dz - 2), (4, 25, 4), "shaft", **pv, **(dict(key="sh" + v) if i == 0 else dict(like="sh" + v)))
            for e, ex in enumerate((-3, 0)): m.box(b, (X + dx + ex, h - 5 + e * .6, dz - 2.5), (3, 4, 5), "knob", **pv, **(q("kn") if j == e == 0 else dict(like="kn")))
        for y, o, r in ((6, 1, 3), (14, -2, -4)):                           # the two long bones across the front
            m.box("bw_sp", (X - 7 + o, y + (i % 2), -4.6), (14, 3, 3), "cross", rot=(0, 0, r if i % 2 else -r), **(dict(key="cr") if i == 0 and y == 6 else dict(like="cr"))); [m.box("bw_sp", (X + ex + o, y - .6 + (i % 2), -5), (3, 4, 4), "knob", **(dict(key="ck") if i == 0 and y == 6 and ex < 0 else dict(like="ck"))) for ex in (-8.4, )]
        m.box("bw_sp", (X + (2 if i % 2 else -5), 13, -5.2), (3, 5, 8), "rope", inf=.1, **q("tie")); m.box("bw_sp", (X + (-4 if i % 2 else 3), 5.4, -5.2), (3, 5, 8), "rope", inf=.1, like="tie")
        m.box(b, (X - 7, -1, -6), (13, 3, 12), "soil", rot=(0, (8, -6, 4, -9, 7, -4, 5)[i], 0), **q("dirt"))
        if i in (1, 3, 5):
            Y = (15, 18, 14)[i // 2]; x = X + (2, 0, -1)[i // 2]; r = (8, (10, 0, -10)[i // 2], (6, -4, -9)[i // 2]); pv = dict(rot=r, pivot=(x, Y + 6, -6))
            m.box(b, (x - 4, Y, -11.5), (8, 7, 7), "skull", **pv, **(dict(key="sk") if i == 1 else dict(like="sk"))); m.box(b, (x - 3, Y - 2, -11.2), (6, 2, 5), "jaw", **pv, **(dict(key="jw") if i == 1 else dict(like="jw")))
            for s in (1, -1): m.box(b, (x + 3.4 if s > 0 else x - 6.4, Y + 4.4, -9), (3, 2, 2), "horn", **pv, **(dict(key="h1") if i == 1 and s > 0 else dict(like="h1"))); m.box(b, (x + 5 if s > 0 else x - 6.6, Y + 5.8, -8.8), (1, 3, 1), "horn", **pv, **(dict(key="h2") if i == 1 and s > 0 else dict(like="h2")))
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "skull" and f == "north":
            if y in (2, 3, 4) and x in (1, 2, 5, 6): return rgb("#8ff8f0" if y == 3 and x in (2, 5) else "#123038") + ((GLOW,) if y == 3 and x in (2, 5) else (255,))
            if (x, y) in ((3, 5), (4, 5)): return rgb("#2b2420")
        if mat == "jaw" and f in SIDE: return base("bone", k, f, x, y, w, h, .1 if x % 2 == 0 else -.25)
        if mat == "horn": return base("marrow", k, f, x, y, w, h, .2)
        if mat == "soil": return base("bone" if noise(x, y, 1.6, k + "b") > .80 else "wood", k, f, x, y, w, h, -.05)
        if mat == "rope": return base("rope", k, f, x, y, w, h, -.15 if y % 2 else .1)
        if mat in ("knob", "skull"): return base("bone", k, f, x, y, w, h, .10)
        if mat == "cross": return base("bone", k, f, x, y, w, h, .06)
        return base("bone", k, f, x, y, w, h, {"sha": -.04, "shb": -.16, "shc": -.26}.get(k, 0) - (.14 if noise(x * 1.5, y / 2, 2, k) > .72 else 0) - (.012 * max(0, y - 6) if f in SIDE else 0))
    return m, m.paint(sh)

FUR = ["#54747c", "#7fa1a5", "#a9c6c4", "#d0e2dc", "#eff8f2", "#ffffff"]; EAR = ["#6d1218", "#9c1d22", "#c9322f", "#e8604c"]; MIST = ["#4fb7ae", "#8fe6da", "#d2fff4"]
def ghost(k, f, x, y, w, h, lift=0): return pick(FUR, tone("plain", f, x, y, w, h, k) + .10 + lift)
@prop
def hunt_hound():
    "The white hounds of the old story: red ears, red eyes, ribs like a bow, and legs that turn to mist before they touch the grass."
    m = Prop("hunt_hound", (96, 64), [("hw", "root", (0, 12, 2), None), ("hw_ch", "hw", (0, 13, 0), None), ("hw_nk", "hw_ch", (0, 15, -6), (-24, 0, 0)), ("hw_hd", "hw_nk", (0, 17, -11), (26, 0, 0)), ("hw_jw", "hw_hd", (0, 15.4, -13), (4, 0, 0)), ("hw_hp", "hw", (0, 13, 6), None), ("hw_t1", "hw_hp", (0, 15, 11), (-28, 0, 0)), ("hw_t2", "hw_t1", (0, 15, 18), (16, 0, 0))]
        + [b for s, X in (("l", 2.4), ("r", -2.4)) for b in ((f"hw_f{s}", "hw_ch", (X, 12, -5), None), (f"hw_g{s}", f"hw_f{s}", (X, 6, -5), None), (f"hw_b{s}", "hw_hp", (X, 12, 9), (-14, 0, 0)), (f"hw_c{s}", f"hw_b{s}", (X, 6.6, 9), (26, 0, 0)))], 3, 3)
    m.box("hw_ch", (-3.5, 9, -8), (7, 8, 9), "rib", key="chest"); m.box("hw_ch", (-2.5, 10.5, .6), (5, 5, 6), "fur", key="waist"); m.box("hw_hp", (-3, 10, 6), (6, 6, 6), "fur", key="hip"); m.box("hw_ch", (-1, 16.6, -7), (2, 1, 13), "fur", key="ridge")
    m.box("hw_nk", (-2.5, 12, -12), (5, 7, 8), "fur", key="neck"); m.box("hw_nk", (-3, 11.5, -8.5), (6, 8, 4), "fur", key="ruff", rot=(-8, 0, 0)); m.box("hw_hd", (-3, 14.6, -16), (6, 6, 6), "head", key="head"); m.box("hw_hd", (-2, 15.6, -21), (4, 3, 5), "snout", key="snout"); m.box("hw_jw", (-1.5, 14.3, -20.4), (3, 1, 5), "jaw", key="jaw", inf=.12)
    for s, S in ((1, "l"), (-1, "r")):
        L = lambda k: dict(key=k) if s > 0 else dict(like=k); X = 2.4 * s
        m.box("hw_hd", (1.1 if s > 0 else -4.1, 19.6, -12.4), (3, 3, 1), "ear", rot=(30, -14 * s, -14 * s), pivot=(2.6 * s, 20, -12), **L("ear")); m.box("hw_hd", (1.9 if s > 0 else -3.9, 22.4, -12.4), (2, 2, 1), "ear", rot=(30, -14 * s, -14 * s), pivot=(2.6 * s, 20, -12), **L("eat"))
        m.box(f"hw_f{S}", (X - 1.5, 5.5, -6.8), (3, 8, 4), "fur", **L("fu")); m.box(f"hw_g{S}", (X - 1, 0, -6), (2, 7, 2), "leg", **L("fl")); m.box(f"hw_b{S}", (X - 1.5, 6, 6.8), (3, 8, 5), "fur", **L("bu")); m.box(f"hw_c{S}", (X - 1, 0, 8), (2, 8, 2), "leg", **L("bl"))
        for n, (b, z) in enumerate(((f"hw_g{S}", -4), (f"hw_c{S}", 10))): m.sheet(f"ms{S}{n}", b, (X, -1, z), (0, 6, 6), "mist", **(dict(like="msl0") if (S, n) != ("l", 0) else {}))
    m.box("hw_t1", (-1, 14, 11), (2, 2, 8), "fur", key="t1"); m.sheet("t2", "hw_t2", (0, 12.5, 18), (0, 5, 10), "tail"); m.sheet("mane", "hw_nk", (0, 15.5, -11), (0, 6, 10), "mane")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "ear": return pick(EAR, .75 - .14 * y - .2 * (f == "north" and x == 1))
        if mat == "head":
            fx = x if f == "west" else w - 1 - x
            if f == "north" and y == 2 and x in (0, 5) or f in ("east", "west") and y == 2 and fx in (0, 1): return rgb("#ff4a30" if f == "north" or fx == 0 else "#ffb08a") + (GLOW,)
            if (f in ("east", "west") and y == 2 and fx == 2) or (f != "up" and y == 1 and (fx < 3 if f != "north" else x in (0, 1, 4, 5))): return pick(FUR, .08)
            if f in ("east", "west", "north") and y == 0: return ghost(k, f, x, y, w, h, .2)
        if mat == "snout" and (f == "north" and y < 2 and x in (1, 2) or f == "up" and y == h - 1 and x in (1, 2)): return rgb("#241a20")
        if mat == "snout" and f in SIDE and y == h - 1: return (255, 255, 255) if x % 2 == 0 else rgb("#3a1a20")
        if mat in ("jaw",) and f in SIDE and x % 2 == 0: return (255, 255, 255)
        if mat == "rib" and f in ("east", "west") and 2 <= y <= 6 and x in (1, 3, 5, 7): return pick(FUR, .12 + .05 * y)
        if mat == "leg" and f in SIDE and y >= h - 3: return rgb(MIST[2 - (y - h + 3) % 3]) + (GLOW,)
        if f == "up": return ghost(k, f, x, y, w, h, .08)
        return ghost(k, f, x, y, w, h, -.05 if mat == "jaw" else 0)
    def fl(mat, k, x, y, w, h):
        if mat == "mist": return rgb(MIST[0 if x > 3 else 1 if noise(x, y, 1.7, "ms") > .4 else 2]) + (GLOW,) if abs(y - 3.2 - .3 * x) < 2.3 - .38 * x + .8 * ((x * 5 + y) % 3 == 0) else None
        if mat == "tail": return ghost(k, "north", x, y, w, h, .1 - .02 * x) if abs(y - 2 - .8 * math.sin(x * .7)) < 2.4 - .22 * x else None
        if mat == "mane": return ghost(k, "north", x, y, w, h, .12 - .05 * (5 - y)) if h - 1 - y < 2.6 + 1.8 * noise(x, 3, 1.1, "mn") + (x % 3 == 0) else None
        return ghost(k, "north", x, y, w, h, .15) if x < 3 + 2.4 * ((y * 2) % 3 == 0) + (1 - y / h) * 1.5 else None
    return m, m.paint(sh, fl)

@prop
def hunt_hawk():
    "The hunt's own bird: white with blood red wing tips, and it leaves a line of mist."
    m = Prop("hunt_hawk", (64, 64), [("hk", "root", (0, 0, 0), None), ("hk_wl", "hk", (1.8, 1.5, -1), None), ("hk_wm", "hk_wl", (9.8, 1.5, -1), None), ("hk_wr", "hk", (-1.8, 1.5, -1), None), ("hk_wn", "hk_wr", (-9.8, 1.5, -1), None), ("hk_tl", "hk", (0, .6, 4), None)], 3, 2, 0)
    m.box("hk", (-2, -2, -5), (4, 4, 9), "fur", key="body"); m.box("hk", (-1.5, -.6, -8), (3, 3, 4), "head", key="head"); m.box("hk", (-.5, -.4, -9.4), (1, 2, 2), "beak", key="beak"); m.box("hk", (-1, 2.1, -6.4), (2, 1, 4), "ear", rot=(18, 0, 0), key="crest")
    for s in (1, -1):
        L = lambda k: dict(like=k) if s < 0 else {}
        m.box("hk_wl" if s > 0 else "hk_wr", (1.8 if s > 0 else -9.8, 1, -4), (8, 1, 3), "fur", inf=-.05, **(dict(key="arm") if s > 0 else dict(like="arm"))); m.sheet(f"wa{s}", "hk_wl" if s > 0 else "hk_wr", (1.8 if s > 0 else -9.8, 1.4, -4), (8, 0, 9), "wa" if s > 0 else "wb"); m.sheet(f"wt{s}", "hk_wm" if s > 0 else "hk_wn", (9.8 if s > 0 else -20.8, 1.5, -4.5), (11, 0, 10), "ta" if s > 0 else "tb")
        m.box("hk", (.6 if s > 0 else -1.6, -3.6, 1), (1, 2, 2), "beak", **(dict(key="foot") if s > 0 else dict(like="foot")))
    m.sheet("tail", "hk_tl", (-3, .6, 3.5), (6, 0, 9), "tl")
    m.pack()
    def sh(mat, k, f, x, y, w, h):
        if mat == "beak": return pick(R["gold"], .7 - .2 * y)
        if mat == "ear": return pick(EAR, .4 + .15 * y)
        if mat == "head" and f in ("east", "west") and y == 1 and (x if f == "west" else w - 1 - x) == 1: return rgb("#ff5a3c") + (GLOW,)
        return ghost(k, f, x, y, w, h, .05)
    def fl(mat, k, x, y, w, h):                                                                  # bottom row = front of the wing
        v = h - 1 - y
        if mat in ("wa", "wb"): X = x if mat == "wa" else w - 1 - x; return (ghost(k, "up", x, y, w, h, -.02 * v - .16 * (X % 3 == 2)) if v < 7 + (X % 3 != 2) else None)
        if mat in ("ta", "tb"):
            X = x if mat == "ta" else w - 1 - x; fin = X % 3 != 2 or v < 4; lim = 8 - .25 * X + (X % 3 == 0)
            if X > 9 and v > 5 or not (fin and .35 * X < v + 1 < lim + 1): return None
            return pick(EAR, .35 + .25 * noise(x, y, 2, "tip")) if X + v * .4 > 8.5 else ghost(k, "up", x, y, w, h, -.03 * v - .12 * (X % 3 == 1))
        c = abs(x - 2.5); lim = 8 - .7 * c
        return None if y < h - 1 - lim else pick(EAR, .5) if y in (2, 3) else ghost(k, "up", x, y, w, h, -.1 * (x % 2))
    return m, m.paint(sh, fl)

import models_b; P.update(models_b.P)      # 0.72.0
