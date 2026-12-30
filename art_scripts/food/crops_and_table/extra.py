"""Fat and the Cleaver."""
from paint import paint, R; from PIL import Image
E = {}
# Trimmed off the meat: a soft slab, a thin pink streak shows where it came from.
E["fat"] = lambda: paint("""
................
................
................
.......FFFF.....
.....FFFFFFFF...
...FFFFFFFFFFF..
..FFFFFPPPFFFF..
.FFFFPPFFFFFFFF.
.FFFPFFFFFFFFFF.
.FFFFFFFFFFPPF..
..FFFFFFFPPFFF..
..FFFFFFFFFFF...
....FFFF.FFF....
................
................
................
""", dict(F="tallow", P="pork:5"), 7, rough=.7)
def cleaver():
    """One heavy plate of iron, so the weight does the cutting. The hole is for the hook on the table. Edge on the side that hits, as on Mojang's axe; handle on the corner line."""
    im = Image.new("RGBA", (16, 16)); S, W = R["steel"], R["wood"]; hx = lambda h: tuple(bytes.fromhex(h[1:])) + (255,)
    blade = lambda x, y: 9 <= x + y <= 16 and -3 <= x - y <= 9 and y >= 0
    for y in range(16):
        for x in range(16):
            a, b = x - y, x + y
            if blade(x, y):
                edge = [q for q in ((x+1,y),(x,y+1),(x-1,y),(x,y-1)) if not blade(*q)]
                i = 6 if b == 9 else 5 if b == 10 else 0 if b == 16 or a <= -3 and b > 13 else 1 if b == 15 or a in (9, 8) and b > 11 or a <= -3 else 3 if b == 11 else 4 if (a // 2 + b) % 5 else 3
                if (x, y) == (10, 3): im.putpixel((x, y), hx(S[0])); continue
                im.putpixel((x, y), hx(S[i]))
            elif 14 <= b <= 16 and -13 <= a < -3:
                i = {14: 4, 15: 3, 16: 0}[b]
                if b == 14 and a % 4 == 0: i = 5
                im.putpixel((x, y), hx(W[i]))
    return im
E["cleaver"] = cleaver
if __name__ == "__main__":
    for k, f in E.items(): f().save(f"out/{k}.png")
