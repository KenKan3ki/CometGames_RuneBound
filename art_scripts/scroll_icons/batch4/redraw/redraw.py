#!/usr/bin/env python3
"""Three versions each of Earthbind, Elemental Surge and Ghost Step. python3 redraw.py OUT"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scrolls_b4 as X
from PIL import Image, ImageDraw, ImageFont
S = X.S; CUR = {n: X.A[n] for n in ("earthbind", "elemental_surge", "ghost_step")}; V = {n: [] for n in CUR}
def v(n, rows):
    r = rows.split(); bad = [(i, len(x)) for i, x in enumerate(r) if len(x) != 14]
    if len(r) != 14 or bad: print("SIZE", n, len(V[n]) + 1, len(r), bad); r = [(x + "." * 14)[:14] for x in (r + ["." * 14] * 14)[:14]]
    V[n].append(" ".join(r))
# 1 a zombie stuck to the waist in grey rock, arms out
v("earthbind", """
....nnnnnn....
....nNeNNn....
....nNNNNn....
....nkNkNn....
....nNNNNn....
nnnnbbbbbbnnnn
nNNNbcBBBbNNNn
nnnnbcBBBbnnnn
..mmbcBBBbmm..
.muMmbBBbmuMm.
muuMMmmmmuMMMm
muMMkMuuMMMkMm
mMMkMMuMMMkMMm
mmmmmmmmmmmmmm""")
# 2 spikes of stone that shut a mob in like bars
v("earthbind", """
..............
...nnnnnnnn...
...nNNeNNNn...
.m.nNmNNmNn.m.
mumnmuMnmuMmum
muMmmuMmmuMmuM
muMkmuMkmuMmuM
muMNmuMNmuMmuM
muMnmuMnmuMmuM
muMbmuMbmuMmuM
muMBmuMBmuMmuM
muMmmuMmmuMmuM
nmmnnmmnnmmnmm
NNDNNNDNNNDNNN""")
# 3 a boot caught between two jaws of stone
v("earthbind", """
.....qqqqq....
.....qQQQq....
m....qQQQq...m
um...qQQQq..mu
uMm..qQQQq.mMu
uMMm.dDDDdmMMM
uMMMmdDDDdMMMM
MMMMMmDDDDmMMM
MMkMMmDDDDDmMM
MMMMkMmdddmMkM
MkMMMMMmmmMMMM
MMMMkMMMMMMkMM
nnnnnnnnnnnnnn
DDkDDDDkDDDDkD""")
# 1 three streams that turn into one white core
g = [["."] * 14 for _ in range(14)]
for y in range(14):
    for x in range(14):
        r = math.hypot(x - 6.5, y - 6.5)
        if r < 7.2:
            a = (math.degrees(math.atan2(y - 6.5, x - 6.5)) + 90 - r * 16) % 360; k = int(a // 120); f = a % 120
            dark, mid, light = (("r", "R", "P"), ("b", "B", "c"), ("g", "y", "w"))[k]
            g[y][x] = "w" if r < 2 else "L" if r < 2.8 else dark if r > 6.4 or f > 96 else light if 30 < f < 54 and r > 3.4 else mid
v("elemental_surge", " ".join("".join(r) for r in g))
# 2 night behind them, so fire, water and lightning all glow
v("elemental_surge", """
.qqqqqqqqqqqq.
qqqqqqyyyyqqqq
qqqqqyyyyqqqqq
qqqqyyyyyyqqqq
qqqqqqyyyqqqqq
qqqqqyyLLqqqqq
qqRqqLwwwLqBqq
qqORqLwwwLqBBq
qRORqqLLLqBcBq
qROORqqqqqBcBB
qOyOORqqqBcwcB
qOyyORqqqBccBB
qRyyORqqqqBBBq
.qRRRqqqqqqqq.""")
# 3 three stones of power on a violet ring, lightning, fire and water
v("elemental_surge", """
.....gggg.....
....gGyyGg....
...gGyyGGGg...
...gGyyyyGg...
...gGGyyGGg...
...vgyyGGgv...
..vVvggggvVv..
.rrrrvLLvbbbb.
rROORRLLbBcBBb
rROyORrbBccBBb
rOyyORrbBcwcBb
rROyORrbBBcBBb
.rRRRrvvbBBBb.
..rrrvVVvbbb..""")
# 1 the sword hits the pale copy, the real rogue already stands beside it
v("ghost_step", """
.bbbb....mmmm.
bwcccb..mMMMMm
bcbbcb..mMkkkm
bcbbcb..mkykym
bccccb..mMkkkm
.bccb...qmMMmq
s.bb.s.qQQQQQq
Sssssss.qQQQQq
WWWWWWWsqQQQQq
Sssssss.qQQQQq
sbccccb.qQQQQq
.bccccb.qQqqQq
.bcbbcb.qQqqQq
.bb..bb.dd..dd""")
# 2 a real ghost: round head, no neck, wavy hem, and the blade goes straight through
v("ghost_step", """
....qqqqqq....
..qqwwwwccqq..
.qwwwwwwwcccq.
.qwwkkwwkkccq.
qwwwkkwwkkcccq
qwwwwwwwwwcccq
qwwwwkkkwwcccq
qsssssssssssss
gsWWWWWWWWWWWW
qsssssssssssss
qwwwwwwwwwcccq
qwwqwwwqcccqcq
qwq.qwq.qcq.qq
.q...q...q....""")
# 3 a boot of mist that leaves wisps behind
v("ghost_step", """
.....qqqqqqq..
.....qwwwccq..
.B...qwwwccq..
B.B..qwwwccq..
....BqwwwccBq.
.BB.cqwwwcccq.
B..Bccwwwccccq
..Bcccwwwwcccc
BBccwcwwwwwwcc
.cccwwwwwwwwcq
BccBqqqqqqqqqq
.B..B.cc.B.B..
B.BB.B..BB..B.
..............""")
if __name__ == "__main__":
    O = sys.argv[1]; os.makedirs(O, exist_ok=True); names = {"earthbind": "Earthbind", "elemental_surge": "Elemental Surge", "ghost_step": "Ghost Step"}
    W, H = 250, 290; im = Image.new("RGB", (4 * W + 40, 60 + 3 * H), (109, 116, 123)); d = ImageDraw.Draw(im); F = ImageFont.load_default
    d.rectangle((0, 0, W + 20, im.height), fill=(84, 90, 97)); d.text((W / 2 + 10, 30), "Now", font=F(24), fill="white", anchor="mm")
    for i in range(3): d.text((40 + (i + 1) * W + W / 2 - 10, 30), str(i + 1), font=F(28), fill="white", anchor="mm")
    for r, n in enumerate(CUR):
        for i, a in enumerate([CUR[n]] + V[n]):
            s = S.scroll(n, a); x = (10 if not i else 30) + i * W + 25; y = 60 + r * H
            if i: s.save(f"{O}/{n}_{i}.png")
            b = s.resize((200, 200), 0); im.paste(b, (x, y), b); t = s.resize((40, 40), 0); im.paste(t, (x + 80, y + 206), t)
        d.text((W / 2 + 10, 60 + r * H + 262), names[n], font=F(22), fill="white", anchor="mm")
    im.save(f"{O}/redraw-options.png")
