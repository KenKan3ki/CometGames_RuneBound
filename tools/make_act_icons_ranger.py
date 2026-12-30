"""Runebound phase 5: trigger medallions for the bow and crossbow, in the style of the existing ones (32x32, drawn on a
16x16 grid of 2x2 pixels, dark purple outline, cream and wood colours):
  act_draw        Overdraw: an arrow with the gold "ready" sparkle of act_use
  act_draw_sneak  Crouch + overdraw: the crouching figure of act_use_sneak (its sparkle is the same ready glow)
  act_arrow_hit   Arrow hits a mob: an arrow striking a red splat
  act_bolt        Special bolt (crossbow): a short bolt with the sparkle
Usage: python3 -I make_act_icons_ranger.py <resource_pack>"""
import os, sys, math
from PIL import Image
UI = os.path.join(sys.argv[1], "textures/spellbook/ui")
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
DISC, SHADE, EDGE, OUT = H("543878"), H("482e68"), H("1e1030"), H("160c1e")
CREAM, WOOD, WOODD, GOLD, GOLDL = H("f3e3bf"), H("96683c"), H("604024"), H("ffcc4d"), H("fff6be")
RED, REDL = H("b8261f"), H("ff8f80")
ICON = {CREAM, WOOD, WOODD, GOLD, GOLDL, OUT}

def disc(name="act_use.png"):
    """The medallion with its icon wiped back to the plain disc."""
    im = Image.open(os.path.join(UI, name)).convert("RGBA"); px = im.load()
    for y in range(32):
        for x in range(32):
            if px[x, y][3] and px[x, y] in ICON and math.hypot(x - 15.5, y - 15.5) < 13:
                px[x, y] = SHADE if (y >= 22 or x >= 26) else DISC
    return im

def sparkle(im):
    """Copy act_use's gold sparkle (top right) onto im."""
    src = Image.open(os.path.join(UI, "act_use.png")).convert("RGBA").load(); px = im.load()
    for y in range(2, 14):
        for x in range(15, 28):
            if src[x, y] in (GOLD, GOLDL) or (src[x, y] == OUT and any(src[x + dx, y + dy] in (GOLD, GOLDL) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))):
                px[x, y] = src[x, y]
    return im

def put(im, cells):
    """cells: {(gx, gy): colour} on the 16x16 grid; adds the dark outline round them."""
    px = im.load()
    for (gx, gy) in cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (gx + dx, gy + dy)
            if q not in cells and math.hypot(q[0] * 2 + 1 - 15.5, q[1] * 2 + 1 - 15.5) < 12:
                for a in range(2):
                    for b in range(2): px[q[0] * 2 + a, q[1] * 2 + b] = OUT
    for (gx, gy), c in cells.items():
        for a in range(2):
            for b in range(2): px[gx * 2 + a, gy * 2 + b] = c
    return im

def diag_arrow(tx, ty, n):
    """Tip at (tx, ty) pointing up-right; n shaft cells; cream head and fletching, wood shaft."""
    c = {}
    for k in range(n): c[(tx - 2 - k, ty + 2 + k)] = WOOD if k % 2 == 0 else WOODD
    c.update({(tx, ty): CREAM, (tx - 1, ty): CREAM, (tx, ty + 1): CREAM, (tx - 1, ty + 1): CREAM})
    ex, ey = tx - 2 - (n - 1), ty + 2 + (n - 1)
    c.update({(ex - 1, ey): CREAM, (ex, ey + 1): CREAM, (ex - 1, ey + 1): CREAM})
    return c

def bolt(tx, y, n):
    c = {(tx - 1 - k, y): WOOD if k % 2 == 0 else WOODD for k in range(n)}
    c.update({(tx, y): CREAM, (tx - 1, y - 1): CREAM, (tx - 1, y + 1): CREAM})
    ex = tx - n
    c.update({(ex, y - 1): CREAM, (ex, y + 1): CREAM})
    return c

out = {
    "act_draw": put(sparkle(disc()), diag_arrow(8, 8, 3)),
    "act_arrow_hit": put(put(disc(), {(10, 4): RED, (11, 5): RED, (9, 5): RED, (10, 6): RED, (10, 5): REDL, (11, 3): RED, (8, 4): RED, (12, 5): RED, (11, 6): RED, (9, 3): RED, (12, 7): RED, (11, 4): REDL}),
                         diag_arrow(9, 6, 3)),
    "act_bolt": put(sparkle(disc()), bolt(10, 10, 5)),
}
for k, im in out.items(): im.save(os.path.join(UI, k + ".png"))
Image.open(os.path.join(UI, "act_use_sneak.png")).save(os.path.join(UI, "act_draw_sneak.png"))
print("act icons:", ", ".join(list(out) + ["act_draw_sneak"]))
