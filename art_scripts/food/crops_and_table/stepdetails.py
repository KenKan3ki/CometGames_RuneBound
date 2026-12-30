"""Pass 3 of steps.py: what is set on top once shape and light are right. Few, and each one says what the thing is."""
import steps as s; from steps import px, S
for k, v in dict(lett="#1d5a1c #358a26 #2f7d22 #4a9f2c #67b534 #8fd048 #c4ea80", leaf="#12461a #22701f #1f661d #2f8a27 #45a830 #63c43e #96e063", husk="#1d5a1c #348a28 #2e7c24 #48a02e #62b83a #86d04c #b4e67c", tomato="#5c0b0c #9c1610 #92140f #bd1f16 #dc2f20 #f05638 #ffa88c", onion="#5c2c10 #9c5820 #8c4c1a #b26a24 #d08a34 #e8ac54 #fbdc9c").items(): s.P[k] = v.split()
r = lambda n: S[n][0]
def setd(n, d, over=None): a = S[n]; S[n] = (a[0], a[1], d, a[3] if over is None else over)
stem = lambda ramp, *q: px(ramp, 3, *q)
# shape touch-ups found in the black silhouettes: air round the lettuce, an open corner under the corn's right leaf
S["lettuce"] = (["................", "................", "....ggg.ggg.....", "..ggggggggggg...", "..gggggggggggg..", ".ggggggggggggg..", "..ggggfgggggggg.", "..gggfffgggggg..", "..gggfffgggggg..", "...gfffffgggg...", "...gfffffgggg...", "....fffffggg....", ".....fffffg.....", "......www.......", "......www.......", "................"], {"g": ("lett", 7.5, 6, 9, 7, .1), "f": ("lett", 7, 9, 3.5, 5, .4), "w": ("heart", 7, 13.5, 3, 2, .3)}, [], {("f", "g")})
setd("tomato", stem("leaf", (8, 3), (9, 2)) + px("tomato", 6, (3, 7), (4, 8), (3, 8)) + [(q[0], q[1], '+', -1) for q in ((10, 8), (11, 9), (11, 10), (10, 11))] + px("leaf", 5, (6, 5), (9, 5)))
setd("lettuce", px("heart", 5, (7, 12), (7, 11), (7, 10)) + px("heart", 4, (7, 9), (7, 8)) + px("heart", 3, (7, 7), (6, 9), (8, 10), (6, 11), (8, 8)) + px("lett", 6, (4, 9), (3, 7), (4, 8), (5, 10), (3, 6), (11, 8), (10, 9), (12, 7)) + px("lett", 2, (5, 4), (5, 5), (4, 3), (9, 4), (9, 5), (10, 3), (12, 5), (2, 5), (7, 3)))
setd("onion", px("neck", 4, (7, 1), (8, 2), (7, 3)) + px("neck", 2, (8, 1)) + px("onion", 6, (4, 8), (3, 9), (4, 9)) + [(q[0], q[1], "+", -1) for q in ((6, 6), (5, 7), (5, 8), (5, 9), (5, 10), (6, 11), (8, 6), (9, 7), (9, 8), (9, 9), (9, 10), (8, 11)  )])
k = []
for y in range(16):
    for x in range(16):
        if r("corn")[y][x] == "C":
            b = x + y - 15; edge = any(not (0 <= x + dx < 16 and 0 <= y + dy < 16) or r("corn")[y + dy][x + dx] == "." for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)))
            if not edge: T = {-3: (5, 5), -2: (5, 5), -1: (6, 5), 0: (6, 5), 1: (4, 5), 2: (5, 4), 3: (3, 4), 4: (3, 2), 5: (2, 2)}; k.append((x, y, "corn", T[max(-4, min(5, b))][(y // 1) % 2]))
setd("corn", k + [(2, 13, "husk", 5), (4, 7, "husk", 6), (4, 9, "husk", 6), (12, 9, "husk", 5), (10, 11, "husk", 5)])
setd("chili", stem("leaf", (12, 1), (12, 2), (11, 3)) + px("chili", 6, (8, 8), (8, 9)) + px("chili", 5, (8, 7), (7, 10), (7, 11), (6, 12), (9, 8)) + px("leaf", 2, (9, 6), (11, 6)))
setd("rice", px("rice", 6, (7, 6), (6, 7), (5, 9), (3, 11), (4, 10), (6, 10), (7, 9)) + [(q[0], q[1], "+", -1) for q in ((8, 6), (7, 8), (8, 8), (5, 11), (6, 11), (9, 10), (10, 10), (11, 12), (4, 12), (8, 12), (9, 13), (6, 9))] + [(q[0], q[1], "rice", 5) for q in ((10, 9), (11, 11), (8, 11), (7, 12), (12, 13), (9, 7))])
setd("strawberry", stem("leaf", (8, 2), (9, 1), (3, 3), (12, 3)) + px("pip", 4, (4, 9), (7, 9), (10, 9), (5, 11), (9, 11), (7, 13)) + [(q[0], q[1] + 1, "+", -1) for q in ((7, 9), (10, 9), (5, 11), (9, 11))] + px("berry", 6, (3, 7), (4, 7), (3, 8)))
if __name__ == "__main__":
    for st in (1, 2, 3):
        (s.OUT / str(st) / "out").mkdir(parents=True, exist_ok=True)
        for n in S: s.build(n, st).save(s.OUT / str(st) / "out" / f"{n}.png")
