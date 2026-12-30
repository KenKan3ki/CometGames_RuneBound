"""Butcher Table: a thick end-grain chopping block on a sturdy oak frame. Knives and hook hang from an iron rail under the edge, a leather apron beside them (iron, leather, planks: what it is crafted from)."""
from paint import R, _h; from PIL import Image
hx = lambda h: tuple(bytes.fromhex(h[1:])) + (255,)
END = "#6b4322 #8a5a2f #a06c3a #b17b45 #c08a52 #cd9a61".split()       # end grain: warm, between oak and spruce
OAK = "#33200f #452c15 #55381c #634223 #704c2a #7d5732".split()
IRON = "#22252a #3b3f47 #565b65 #767c87 #9aa1ab #c6cbd2".split()
LEA = "#3f1a10 #6a2c1a #8a3d24 #a34e2f #b55e39 #c67048".split()
RED = "#6e2f22 #8a3f2d #9c4c36".split()
def put(im, x, y, h): im.putpixel((x, y), hx(h))
def top():
    """End grain: square blocks glued in staggered rows, each with its heart in the middle. Iron on the corners, two knife cuts, and the wood worn darker in the middle where the meat lies."""
    im = Image.new("RGBA", (16, 16)); X = ([(1, 5), (5, 10), (10, 15)], [(1, 3), (3, 8), (8, 12), (12, 15)], [(1, 6), (6, 11), (11, 15)]); Y = ((1, 6), (6, 11), (11, 15)); tone = ((4, 3, 4), (3, 4, 3, 4), (4, 3, 3))
    for y in range(16):
        for x in range(16): put(im, x, y, END[1 if (x == 0 or y == 0) and x != 15 and y != 15 else 0])
    for r, (y0, y1) in enumerate(Y):
        for c, (x0, x1) in enumerate(X[r]):
            for y in range(y0, y1):
                for x in range(x0, x1):
                    i = tone[r][c]
                    if x == x1 - 1 and x1 != 15 or y == y1 - 1 and y1 != 15: i = 2                                  # glue line
                    elif x1 - x0 >= 5 and (x, y) == (x0 + (x1 - x0) // 2 - 1, y0 + 1 + (y1 - y0 > 4)): i -= 1            # heart
                    elif x == x0 or y == y0: i += 1
                    put(im, x, y, END[min(5, i)])
    for x, y in ((8, 3), (7, 4), (6, 5), (11, 7), (10, 8), (9, 9)): put(im, x, y, END[1])
    for a, b in ((0, 0), (15, 0), (0, 15), (15, 15)):
        sx, sy = (1 if a == 0 else -1), (1 if b == 0 else -1)
        for dx, dy, k in ((0, 0, 3), (1, 0, 3), (2, 0, 2), (0, 1, 3), (0, 2, 2), (1, 1, 4)): put(im, a + dx * sx, b + dy * sy, IRON[max(0, k - (1 if a or b else 0))])
    return im
def side():
    im = Image.new("RGBA", (16, 16))
    for y in range(16):
        for x in range(16):
            if y < 5:                                                    # the block: upright grain, glued from staves
                joint = x in (3, 8, 12); i = (4, 4, 3, 3, 1)[y] + (1 if _h(x, 0, 3) > .7 else 0) - (1 if _h(x, 0, 3) < .25 else 0) - (1 if joint else 0); put(im, x, y, END[max(0, min(5, i))])
            elif x < 2 or x > 13: i = 4 - (1 if x in (1, 15) else 0) - (1 if y == 5 else 0) - (1 if _h(x, y // 3, 8) > .65 else 0); put(im, x, y, OAK[max(0, i)])      # legs
            elif y == 5: put(im, x, y, IRON[1])
            elif y > 12: i = {13: 5, 14: 4, 15: 2}[y] - (1 if _h(x // 3, y, 4) > .6 else 0); put(im, x, y, OAK[i])                                          # shelf
            else: i = 1 if y == 6 else (0 if x in (5, 9) else 1) + (1 if _h(x, y // 3, 6) > .72 else 0); put(im, x, y, OAK[i])
    art = {  # cleaver, hook, apron
     (3, 5): "K", (3, 6): "W", (3, 7): "W", (3, 8): "w", (3, 9): "s", (4, 9): "S", (5, 9): "S", (3, 10): "s", (4, 10): "S", (5, 10): "L", (3, 11): "s", (4, 11): "S", (5, 11): "L", (3, 12): "d", (4, 12): "s", (5, 12): "S",
     (7, 5): "K", (7, 6): "S", (7, 7): "s", (7, 8): "s", (8, 9): "S", (7, 9): "s", (9, 8): "L"}
    C = {"K": IRON[4], "W": "#8a5a2f", "w": "#6b4322", "s": IRON[2], "S": IRON[3], "L": IRON[5], "d": IRON[1]}
    for (x, y), c in art.items(): put(im, x, y, C[c])
    ap = ["GGG.", "MLMD", "MLMD", "MMMD", "MMDD", "LMMD", "DDD0"]
    A = {"G": LEA[3], "M": LEA[3], "L": LEA[5], "D": LEA[1], "0": LEA[0]}
    for j, r in enumerate(ap):
        for k, c in enumerate(r):
            if c != ".": put(im, 10 + k, 6 + j, A[c])
    put(im, 10, 5, IRON[4]); put(im, 12, 5, IRON[4])
    return im
def bottom():
    im = Image.new("RGBA", (16, 16))
    for y in range(16):
        for x in range(16):
            leg = (x < 2 or x > 13) and (y < 2 or y > 13)
            i = 4 if leg else (0 if y % 4 == 3 else 2 + (1 if _h(x // 3, y, 9) > .5 else 0) - (1 if (x, y // 4) in ((5, 0), (11, 1), (3, 2), (9, 3)) else 0)); put(im, x, y, OAK[i])
    return im
if __name__ == "__main__":
    for n, f in (("top", top), ("side", side), ("bottom", bottom)): f().save(f"out/mcrpg_butcher_table_{n}.png")
