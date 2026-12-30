"""Kitchen Counter: a pale worktop on brick, a cupboard under it, a checked cloth over the door. On top: a cutting board with a knife and tomato slices, and a bowl (bowl, brick, crafting table, planks: what it is crafted from)."""
from paint import _h; from PIL import Image
hx = lambda h: tuple(bytes.fromhex(h[1:])) + (255,)
TOP = "#8a6f45 #a98d5c #bda06c #cbb07c #d8c08e #e6d2a6".split(); OAK = "#4a3318 #67492a #7d5c34 #937041 #a5824e #b8955f".split(); BR = "#5e3226 #7c4434 #8f5140 #9f5f4c #b0705b".split(); MO = "#8d8078 #a19389".split()
IRON = "#22252a #3b3f47 #565b65 #767c87 #9aa1ab #c6cbd2 #eef0f2".split(); BOARD = "#4f2f16 #6b4322 #84542a #9a6636 #ad7743".split()
def put(im, x, y, h): im.putpixel((x, y), hx(h))
def rows(im, x0, y0, art, C):
    for j, r in enumerate(art):
        for i, c in enumerate(r):
            if c != ".": put(im, x0 + i, y0 + j, C[c])
def top():
    im = Image.new("RGBA", (16, 16))
    for y in range(16):
        for x in range(16):
            e = x in (0, 15) or y in (0, 15); t = 3 + (1 if _h(x // 5, y, 3) > .66 else 0) - (1 if _h(x // 4, y, 7) < .2 else 0) - (1 if y in (5, 10) else 0)
            if e: t = 4 if (x == 0 or y == 0) and x != 15 and y != 15 else 1
            put(im, x, y, TOP[max(0, t)])
    rows(im, 1, 3, ["33333332.", "34444331s", "34RRR321s", "3RrrrR31s", "3RrwrR31s", "3RrrrR21s", "33RRR331s", "34333321s", "23333321s", "11111110s", ".ssssssss"], {**{str(i): h for i, h in enumerate(BOARD)}, "R": "#9c1610", "r": "#e0402c", "w": "#ffc48a", "s": TOP[1]})
    rows(im, 7, 3, ["K.", "K.", "IL", "IL", "IL", "IL", "IL", "i."], {"K": "#3a2414", "I": IRON[4], "L": IRON[6], "i": IRON[3]})
    rows(im, 9, 6, [".aaaa.", "abGgba", "agGLGcs", "abLgGcs", "abggbcs", ".cccc.s", "..sss.."], {"a": "#8a6232", "b": "#5a3f1c", "c": "#453010", "G": "#4a9f2c", "g": "#2f7d22", "L": "#8fd048", "s": TOP[1]})
    rows(im, 11, 2, ["aeb", "eec", "bcds", ".ss"], {"a": "#d9b48c", "e": "#fbe9cf", "b": "#e2c19c", "c": "#cfa67c", "d": "#a87e58", "s": TOP[1]})
    return im
def side():
    im = Image.new("RGBA", (16, 16))
    for y in range(16):
        for x in range(16):
            if y < 3: t = (5, 4, 2)[y] - (1 if _h(x // 3, y, 2) > .7 else 0); c = TOP[t]
            elif y == 3: c = OAK[0]
            elif y > 13: c = OAK[(2, 1)[y - 14]]
            elif x < 3 or x > 12:
                r = (y - 4) // 3; m = (y - 4) % 3 == 2 or (x in ((1, 14) if r % 2 else (2, 13)))
                c = MO[0 if (y - 4) % 3 == 2 else 1] if m and not (y == 13) else BR[2 + (1 if (y - 4) % 3 == 0 else 0) + (1 if _h(x // 2, r, 5) > .6 else 0) - (1 if x > 12 else 0)]
            else:
                l = x < 8; i = x - (3 if l else 8); fr = i in (0, 4) or y in (4, 13); t = 4 if i == 0 or y == 4 else 2 if i == 4 or y == 13 else 3
                if not fr: t = 2 if i == 1 or y == 5 else 3 + (1 if i == 3 or y == 12 else 0) - (1 if _h(x, y // 3, 4) > .75 else 0)
                c = OAK[t]
            put(im, x, y, c)
    put(im, 6, 9, IRON[5]); put(im, 6, 10, IRON[2]); put(im, 9, 9, IRON[5]); put(im, 9, 10, IRON[2])
    rows(im, 9, 4, ["WWWW", "RwRw", "wRwR", "RwRw", "wRwd"], {"W": "#f1ebdd", "w": "#ddd3c0", "R": "#b8302a", "d": "#8a2420"}); return im
def bottom():
    im = Image.new("RGBA", (16, 16))
    for y in range(16):
        for x in range(16): t = 0 if y % 4 == 3 else 2 + (1 if _h(x // 3, y, 9) > .5 else 0) - (1 if (x, y // 4) in ((5, 0), (11, 1), (3, 2), (9, 3)) else 0); put(im, x, y, OAK[t])
    return im
if __name__ == "__main__":
    import sys; sys.argv = ["x"]
    for n, f in (("top", top), ("side", side), ("bottom", bottom)): f().save(f"out/mcrpg_kitchen_counter_{n}.png")
    import block, numpy as np
    def one(name): block.T = lambda n: Image.open(f"out/mcrpg_{name}_{n}.png").convert("RGBA"); return block.scene([(None, (0, 0))], size=420, at=(0, 7, 0), reach=26)
    g = Image.new("RGB", (1260, 420 + 330), "#3b3f45"); g.paste(one("kitchen_counter"), (0, 0)); g.paste(one("butcher_table"), (420, 0))
    for i, n in enumerate(("top", "side", "bottom")): g.paste(Image.open(f"out/mcrpg_kitchen_counter_{n}.png").convert("RGB").resize((320, 320), 0), (i * 330, 425))
    V = "/home/user/w/van/blocks/"
    for i, n in enumerate(("crafting_table_top", "crafting_table_side", "brick")): g.paste(Image.open(V + n + ".png").convert("RGB").resize((192, 192), 0), (850 + (i % 2) * 200, 5 + i // 2 * 200))
    g.save("/home/user/w/c.png")
