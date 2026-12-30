"""The Summoner's staff (0.12.0): a twisted wooden staff holding a green summoning orb. Three takes so John can pick.
Drawn in pixel coordinates (x right, y down) with one outline round the whole item, so the wood and the orb meet
without a double black line. Each part is shaded the usual way: light on its top and left edges, dark on its
bottom and right ones, and parts can force a shade on a pixel.
Usage: python3 -I staff_art.py out_dir   (writes staff_<n>.png and staff-options.png)"""
import math, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import R, hexc

R.update({
    "root": ("#1c120b", "#4a2f1a", "#6e4626", "#93623a", "#b07c48"),      # twisted wood
    "summon": ("#0b2410", "#2a8a36", "#55c94f", "#a4f08e", "#eeffe8"),   # the green orb
    "moss": ("#0d1f08", "#2d5e22", "#4f9a3a", "#7cc85a", "#b8f08f"),
    "grip": ("#1e120a", "#2e3f5a", "#3f5a80", "#5a7aa8", "#86a6d0"),   # a blue cloth wrap
})
OUTLINE = "#1a110a"

def compose(parts):
    """parts: [(ramp, {(x, y): forced shade or None})] in paint order. One outline round everything."""
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = im.load()
    owner = {}
    for i, (_, cells) in enumerate(parts):
        for c in cells: owner[c] = i
    for (x, y) in owner:
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if q not in owner and 0 <= q[0] < 16 and 0 <= q[1] < 16: px[q] = hexc(OUTLINE) + (255,)
    for i, (ramp, cells) in enumerate(parts):
        _, dark, mid, light, hi = (hexc(c) for c in R[ramp])
        for (x, y), force in cells.items():
            if owner.get((x, y)) != i: continue
            mine = lambda q: owner.get(q) == i
            up, left, down, right = not mine((x, y - 1)), not mine((x - 1, y)), not mine((x, y + 1)), not mine((x + 1, y))
            if force: col = {"H": hi, "L": light, "M": mid, "D": dark}[force]
            elif up and left: col = hi
            elif up or left: col = light
            elif down or right: col = dark
            else: col = mid
            px[x, y] = col + (255,)
    return im

def cells(pred, force=None):
    return {(x, y): (force(x, y) if callable(force) else force) for y in range(16) for x in range(16) if pred(x, y)}
def st(x, y, ax=14.5): return x + y - ax, x - y          # across the rod, up the rod
def shaft(t0, t1, ax=14.5): return lambda x, y: abs(st(x, y, ax)[0]) <= 0.5 and t0 <= st(x, y, ax)[1] <= t1
def angle(x, y, cx, cy): return math.degrees(math.atan2(-(y - cy), x - cx)) % 360
def dist(x, y, cx, cy): return math.hypot(x - cx, y - cy)
def orb(cx, cy, r):
    """a round orb, lit from the top left: highlight, light, mid, then dark toward the bottom right"""
    def shade(x, y):
        d = (x - cx) + (y - cy)
        if (x - cx, y - cy) in ((-1, -1),): return "H"
        return "L" if d <= -1 else "M" if d <= 1 else "D"
    return cells(lambda x, y: dist(x, y, cx, cy) <= r, shade)
def twist(x, y):
    """bands across the shaft that alternate light and dark, so it reads as twisted"""
    t = x - y
    return "L" if t % 4 in (0, 1) else "D" if t % 4 == 2 else "M"

def staff_1():
    """Twisted claw: the shaft opens into three wooden fingers that hold the orb from below; the top right is open."""
    cx, cy = 11, 4
    ring = lambda x, y: 2.2 <= dist(x, y, cx, cy) <= 3.4
    fingers = lambda x, y: ring(x, y) and (120 <= angle(x, y, cx, cy) <= 335)
    return [
        ("root", cells(shaft(-13, 0), twist)),
        ("grip", cells(shaft(-9, -6), lambda x, y: "L" if (x - y) % 2 == 0 else "D")),
        ("root", cells(lambda x, y: fingers(x, y) or (x, y) in ((8, 1), (14, 7)))),   # the fingertips curl in
        ("moss", cells(lambda x, y: (x, y) in ((7, 7), (8, 8)), "L")),
        ("summon", orb(cx, cy, 1.9)),
    ]

def staff_2():
    """Leafy crown: a twisted branch ending in a crown of leaves round the orb."""
    cx, cy = 11, 4
    ring = lambda x, y: 2.2 <= dist(x, y, cx, cy) <= 3.4
    leaves = lambda x, y: ring(x, y) and not (40 <= angle(x, y, cx, cy) <= 100)
    return [
        ("root", cells(shaft(-13, 0), twist)),
        ("moss", cells(leaves, lambda x, y: "L" if (x + y) % 3 == 0 else None)),
        ("summon", orb(cx, cy, 1.9)),
    ]

def staff_3():
    """Forked: a twisted staff ending in a short fork, the orb resting in it."""
    cx, cy = 11, 4
    fork = lambda x, y: (2.6 <= dist(x, y, cx, cy) <= 3.55 and 175 <= angle(x, y, cx, cy) <= 280)
    tips = ((7, 3), (10, 8))
    return [
        ("root", cells(shaft(-13, 0), twist)),
        ("grip", cells(shaft(-9, -6), lambda x, y: "L" if (x - y) % 2 == 0 else "D")),
        ("root", cells(lambda x, y: fork(x, y) or (x, y) in tips)),
        ("summon", orb(cx, cy, 1.9)),
    ]

STAVES = {"1": staff_1, "2": staff_2, "3": staff_3}
build = lambda key="1": compose(STAVES[key]())

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    tiles = []
    for k in STAVES:
        im = build(k); im.save(os.path.join(out, f"staff_{k}.png"))
        tiles.append((k, im.resize((256, 256), Image.NEAREST)))
    sheet = Image.new("RGBA", (len(tiles) * 300 + 20, 320), (34, 36, 46, 255)); d = ImageDraw.Draw(sheet)
    for i, (k, im) in enumerate(tiles):
        sheet.paste(im, (20 + i * 300, 44), im); d.text((24 + i * 300, 14), f"Option {k}", fill=(240, 240, 240))
    sheet.save(os.path.join(out, "staff-options.png"))
    print("staves done")
