"""0.65.0: the MAIN and SUB name tags of the Arcane Table and the gold rims.   python3 tag_art.py RESOURCE_PACK   (drawn a pixel to a screen unit, like the screen)"""
import math, sys
from pathlib import Path
from PIL import Image
import layout as L
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
GOLD = ["#54340a", "#8a5f17", "#c9952f", "#f1cf6b", "#fff0b4"]
def ringed(n):
    """A round gold rim n pixels across, lit from the top left like the medallion."""
    im = Image.new("RGBA", (n, n)); px = im.load(); c, R = (n - 1) / 2, n / 2
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - c, y - c); a = (x - c + y - c) / (R * 1.42)      # -1 top left, 1 bottom right
            if R - 2.1 <= d <= R - .1: px[x, y] = hexc(GOLD[0] if d > R - 1.1 else GOLD[4] if a < -.8 else GOLD[3] if a < .05 else GOLD[2] if a < .6 else GOLD[1])
    return im
FONT = {"M": "#...#/##.##/#.#.#/#...#/#...#", "A": ".##./#..#/####/#..#/#..#", "I": "#/#/#/#/#", "N": "#..#/##.#/#.##/#..#/#..#", "S": ".###/#.../.##./...#/###.", "U": "#..#/#..#/#..#/#..#/.##.", "B": "###./#..#/###./#..#/###."}
def tag(word, back, edge, ink):
    g = [FONT[c].split("/") for c in word]; w = sum(len(x[0]) for x in g) + len(g) + 3; im = Image.new("RGBA", (w, 9)); px = im.load(); X = 2
    for y in range(9):
        for x in range(w):
            if x not in (0, w - 1) or y not in (0, 8): px[x, y] = hexc(edge if x in (0, w - 1) or y in (0, 8) else back)
    for l in g:
        for y, r in enumerate(l):
            for x, c in enumerate(r):
                if c == "#": px[X + x, 2 + y] = hexc(ink)
        X += len(l[0]) + 1
    return im
if __name__ == "__main__":
    out = Path(sys.argv[1]) / "textures/spellbook/book"
    tag("MAIN", GOLD[3], GOLD[0], "#3a2408").save(out / "tag_main.png"); tag("SUB", "#6b7283", "#2e323d", "#ffffff").save(out / "tag_sub.png")
    for o, p in ((L.TV, ""), (L.PHONE, "_phone")): ringed(o["cell"] + 2).save(out / f"socket_main{p}.png"); ringed(o["bead"][2] + 4).save(out / f"bead_main{p}.png")
