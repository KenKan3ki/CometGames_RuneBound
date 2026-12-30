"""The three small signs beside the class bar, 11 x 11: which meal effect is on. Bowl = your bar fills faster, plate = more hearts, sweet = more side skill XP."""
from PIL import Image
A = dict(meal_bowl="""
...........
...a...a...
....a...a..
...a...a...
...........
.fffffffff.
fSSssSSsssd
bBBbbbbbbbd
.bBbbbbbcd.
..bbbbccd..
....ddd....
""", meal_plate="""
.......ll..
......lll..
..mmmmml...
.mMMmmmnn..
.mMmmmmmnn.
.mmmmmmmnn.
..mmmmmnn..
...nnnnn...
pppppppppp.
.PPPPPPPPq.
...qqqqq...
""", meal_sweet="""
....gG.....
...XxxR....
...xxxR....
.ccxxRccc..
cCCCCCCccc.
oOOOOOoooo.
cXcXxcXxcc.
oOOOOooooo.
oooooooood.
.dddddddd..
...........
""")
C = dict(a="#e8e8ec", f="#4a3012", S="#ffb04a", s="#e8862a", b="#8a6420", B="#a87e30", c="#e8dccb", d="#33200a", l="#f2ead2", m="#c06a34", M="#eea468", n="#74381a", p="#eef0f2", P="#c2c6cd", q="#7a808c",
         g="#62b83a", G="#2e7c24", X="#ff8a78", x="#e03a34", R="#9a1a20", C="#ffffff", o="#dcbc7c", O="#f7e6bd")
def make(n):
    im = Image.new("RGBA", (11, 11)); r = A[n].strip("\n").split("\n")
    for y, q in enumerate(r):
        for x, c in enumerate(q):
            if c != ".": h = C[c] if not (n == "meal_bowl" and c == "c") else "#5a3f12"; im.putpixel((x, y), tuple(bytes.fromhex((h if not (n == "meal_sweet" and c == "d") else "#8a6430")[1:])) + (255,))
    return im
if __name__ == "__main__":
    g = Image.new("RGB", (900, 260), "#3b3f45")
    for i, n in enumerate(A):
        im = make(n); im.save(f"out/{n}.png"); b = im.resize((220, 220), 0); g.paste(b, (10 + i * 235, 10), b); b = im.resize((33, 33), 0); g.paste(b, (730 + i * 45, 20), b); b = im.resize((22, 22), 0); g.paste(b, (730 + i * 45, 80), b)
    a = Image.open("/home/user/w/c.png").crop((0, 0, 850, 750)); G = Image.new("RGB", (900, 1010)); G.paste(a, (0, 0)); G.paste(g, (0, 750)); G.save("/home/user/w/c.png")
