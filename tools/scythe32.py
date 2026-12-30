"""Runebound Necromancer scythe, redrawn at 32x32 (John: "you can make the item be smt like 26x26 if needed. Just make it
look more like a scythe", and "Make it face the other way?" for the held model).
A real scythe: a long snath with two side grips, and a long curved blade fixed near a right angle to the snath, wide at
the heel and tapering to a point, with the cutting edge on the inside of the curve. The blade stays open (John found the
curled-in tip "tight and closed"). Materials stay Reaper's: steel blade, soul-blue edge, rosewood snath, bone fittings.
Same layer rules as art_icons.draw (outline on the 4 sides, light from the top left), just on a bigger canvas.
Usage: python3 -I scythe32.py out_dir"""
import math, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import R, DETAIL, hexc
import necro_art  # noqa: F401  (adds the rosewood and soul ramps)

N = 32
def draw_n(layers, n=N):
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0)); px = im.load()
    for ramp, cells in layers:
        cells = dict(cells)                       # {(x, y): shade char or '#'}
        if ramp is None:
            for (x, y), ch in cells.items(): px[x, y] = hexc(DETAIL[ch]) + (255,)
            continue
        out, dark, mid, light, hi = (hexc(c) if len(c) == 7 else None for c in R[ramp])
        if out:
            for (x, y) in cells:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + dx, y + dy)
                    if q not in cells and 0 <= q[0] < n and 0 <= q[1] < n: px[q] = out + (255,)
        for (x, y), ch in cells.items():
            up, left = (x, y - 1) not in cells, (x - 1, y) not in cells
            down, right = (x, y + 1) not in cells, (x + 1, y) not in cells
            if ch in "LHMD": col = {"L": light, "H": hi, "M": mid, "D": dark}[ch]
            elif up and left: col = hi
            elif up or left: col = light
            elif down or right: col = dark
            else: col = mid
            px[x, y] = col + (255,)
    return im

def cells(it, ch="#"): return {c: ch for c in it}

# the snath, 3 pixels wide: x + y = 31 to 33, from the bone end cap at the bottom left up to the collar at the top right
SNATH = [(x, y) for y in range(6, 30) for x in (31 - y, 32 - y, 33 - y) if 0 < x < N - 1]
CAP = [(x, y) for x, y in SNATH if y >= 28]
COLLAR = [(x, y) for y in (6, 7, 8) for x in range(30 - y, 35 - y)]     # a bone ring, wider than the snath
# the nib: the second grip, sticking out down-right at a right angle from the middle of the snath
NIB = [(17 + k, 15 + k + j) for k in range(1, 5) for j in (0, 1)]
# 11:40 John: "It droops down too low": the tip now ends near the height where his arch starts, not far below it.
# John drew the spine he wants (his marked screenshot, 11:38): an arch that rises from the tip side, peaks about a
# third of the way along, and comes down in a rounded shoulder into the collar, instead of a flat top with a square heel.
TOP = [(2, 8.5), (3, 7), (5, 4.8), (7, 3.2), (10, 1.8), (13, 1.2), (16, 1), (19, 1.6), (22, 3), (25, 4.8), (27, 6)]
BOTTOM = [(2, 8.5), (3, 8), (5, 6.8), (7, 5.8), (10, 5.2), (13, 5), (16, 5), (19, 5.2), (22, 5.7), (25, 6.5), (27, 7)]
def interp(pts, x):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]
def blade():
    """The blade's columns, top to bottom: the spine follows John's arch, the cutting edge is a shallower curve under it."""
    return {x: (round(interp(TOP, x)), max(round(interp(TOP, x)), round(interp(BOTTOM, x)))) for x in range(2, 28)}
B = blade()
STEEL = {(x, y): "#" for x, (t, b) in B.items() for y in range(t, b + 1)}
for x, (t, b) in B.items():                                              # a bright line down the spine
    if b - t >= 2 and 6 <= x <= 25: STEEL[(x, t)] = "H"
EDGE = [(x, b) for x, (t, b) in B.items() if 3 <= x <= 26 and b > t]                      # the cutting edge glows soul blue
SCYTHE = [("rosewood", cells(SNATH)), ("bone", cells(CAP + NIB)),
          ("steel", STEEL), ("soulglow", cells(EDGE)), ("bone", cells(COLLAR)), (None, {(26, 7): "e"})]
def scythe(): return draw_n(SCYTHE)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    im = scythe(); im.save(os.path.join(out, "scythe32.png"))
    big = Image.new("RGBA", (360, 360), (60, 60, 70, 255)); s = im.resize((320, 320), Image.NEAREST); big.paste(s, (20, 20), s)
    big.save(os.path.join(out, "scythe32_flat.png")); print("ok")
