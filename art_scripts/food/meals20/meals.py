"""Meals, in John's three passes: 1 shape (a letter per ingredient), 2 texture (one light from the top left over each piece), 3 details (tones set on top, second grid)."""
import math, sys; from PIL import Image; from pathlib import Path
R = {k: v.split() for k, v in dict(
 B="#4a2c0c #8a5a1e #7a4c16 #a56c26 #c48a38 #dea653 #f4cd84", b="#8a6430 #cfa863 #bd9550 #dcbc7c #ecd49c #f7e6bd #fff6dc", C="#8a5208 #cf8e14 #bd7c0e #e09f1a #f4bc2c #ffd750 #fff0a0",
 L="#1d5a1c #358a26 #2f7d22 #4a9f2c #67b534 #8fd048 #c4ea80", T="#5c0b0c #9c1610 #92140f #bd1f16 #dc2f20 #f05638 #ffa88c", M="#2a130c #58301f #4c281a #683a26 #804a30 #9c6242 #c48a64",
 H="#6a2a26 #b0605a #a85650 #c4716a #dc8c82 #eeaa9e #fcd2c6", F="#6e3c0c #ad6a1a #a26016 #c48028 #dc9c40 #f0bb62 #ffe0a0", K="#6b3d10 #b0742a #a26824 #c48a3a #dca658 #f0c680 #fde6b4",
 O="#7a5a80 #b89ab8 #ad8fae #cdb5cc #e2d2e0 #f3e9f1 #ffffff", P="#7a4f0e #c08a24 #b07c1c #d09c34 #e4b64c #f5d070 #ffeeb0", R="#4e0a11 #8c1417 #7a1115 #a91a1b #cc2622 #e64a3a #ffa58e",
 G="#1d5a1c #348a28 #2e7c24 #48a02e #62b83a #86d04c #b4e67c", Y="#80500f #b87c1c #a86e17 #cb9026 #e8b63c #f7d262 #fff0b0", W="#8f8364 #c4b896 #b8ab88 #d6ccb0 #ebe4d0 #f8f4e8 #ffffff",
 w="#1f1502 #45320d #302109 #553b0c #6a4a0f #7f5a16 #9a7224", v="#241804 #33240a #2a1d07 #36270a #45320d #45320d #553b0c", p="#5f6470 #a9aeb8 #9298a4 #c2c6cd #dcdfe3 #eef0f2 #ffffff", E="#a8a08e #d6d0c2 #c9c2b2 #e6e1d6 #f4f1ea #ffffff #ffffff", e="#9a5208 #d8860e #cc7a0a #ee9a14 #ffb524 #ffd050 #fff0a0",
 X="#5c0c15 #a01c22 #8c181e #b8252a #d93732 #ee6152 #ffb09c", c="#a08a74 #dccdb8 #ccbba4 #e8dccb #f6eee2 #fffaf2 #ffffff", o="#7a2f04 #bd5608 #ad4c06 #d8690e #f28318 #ffa53c #ffd08a", k="#3c1712 #7c3428 #6e2c22 #94442f #b05c40 #d08a62 #f0c69c",
 l="#7a6c50 #bdb08c #b0a27e #d2c8a8 #e8e0c8 #f6f1e0 #ffffff", s="#5c0c0c #96180f #a41e12 #b8280f #cc3a18 #dc5226 #f08a50", y="#8a5c10 #b98222 #b0781c #c8922c #dcab40 #eac25e #fae29a", h="#8a7440 #d2bc7c #c8b070 #dcc888 #ead9a0 #f4e8bc #fffbe6",
 g="#28120a #50281a #48231a #5e3220 #74422a #8a5638 #ac7a54", d="#2e0a06 #5e1a0e #581a0e #701f10 #8a2c16 #a8421f #d07a48", u="#7a3c04 #b06410 #a85c0c #c07418 #d88c26 #eca640 #ffd080", q="#5a2a0a #9a5420 #8c4a1a #b0662c #cc8240 #e4a264 #fad0a0", t="#4a2c0c #7c5220 #6e4618 #946628 #ae7e38 #c89a52 #e6c488", z="#7a3a08 #bc6a18 #ae6012 #cc7a22 #e49238 #f6b060 #ffd8a0").items()}
I = {}; D = {}
def det(n, *q):
    """details: "Y5 3,4 6,4": ingredient ramp + tone, then the pixels. A lone + or - lightens or darkens what is there."""
    D[n] = [(w.split()[0], [tuple(map(int, p.split(","))) for p in w.split()[1:]]) for w in q]
def meal(n, shape, tone=""): 
    f = lambda t: [(q.replace(" ", "") + "." * 16)[:16] for q in t.strip("\n").split("\n")]
    a = (f(shape) + ["." * 16] * 16)[:16]; b = (f(tone) + ["." * 16] * 16)[:16] if tone else ["." * 16] * 16; I[n] = (a, b)
def build(n, step=3):
    a, b = I[n]; at = lambda x, y: a[y][x] if 0 <= x < 16 and 0 <= y < 16 else "."; N4 = ((1, 0), (-1, 0), (0, 1), (0, -1)); im = Image.new("RGBA", (16, 16)); seen = {}
    for y in range(16):                                                     # every connected piece of one ingredient is lit as its own body
        for x in range(16):
            if at(x, y) == "." or (x, y) in seen: continue
            st, comp = [(x, y)], set()
            while st:
                q = st.pop()
                if q in comp: continue
                comp.add(q); st += [(q[0] + i, q[1] + j) for i, j in N4 if at(q[0] + i, q[1] + j) == at(x, y)]
            xs, ys = [q[0] for q in comp], [q[1] for q in comp]; box = ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, (max(xs) - min(xs)) / 2 + .8, (max(ys) - min(ys)) / 2 + .8)
            for q in comp: seen[q] = box
    for (x, y), (cx, cy, rx, ry) in seen.items():
        q = at(x, y)
        if step == 1: t = 4
        else:
            u, v = (x - cx) / rx, (y - cy) / ry; n_ = math.sqrt(max(0, 1 - min(1, u * u + v * v))); l = -.5 * u - .6 * v + .6 * n_ + .08
            t = 5 if l > .78 else 4 if l > .28 else 3 if l > -.1 else 2
            if at(x + 1, y) == "." or at(x, y + 1) == ".": t = 0
            elif at(x - 1, y) == "." or at(x, y - 1) == ".": t = 1
            elif at(x, y - 1) != q and t > 2: t -= 1
            if step == 3 and b[y][x] != ".": c = b[y][x]; t = max(0, t - 1) if c == "-" else min(6, t + 1) if c == "+" else int(c)
        if q == "l" and step > 1: t = max(t, 2) if t != 1 else 4                    # bones are thin: a dark rim would eat them
        for k, ps in (D.get(n, []) if step == 3 else []):
            if (x, y) in ps:
                if k in "+-": t = max(0, min(6, t + (1 if k == "+" else -1)))
                else: q, t = k[0], int(k[1])
        im.putpixel((x, y), tuple(bytes.fromhex(R[q][t][1:])) + (255,))
    return im
if __name__ == "__main__":
    import kitchen
    for s in (1, 2, 3):
        o = Path("st") / str(s) / "out"; o.mkdir(parents=True, exist_ok=True)
        for n in I: build(n, s).save(o / f"{n}.png")
