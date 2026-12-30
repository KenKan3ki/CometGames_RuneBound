"""Pixel icons for Runebound scrolls, runes and seals: an 8x8 glyph painted on a scroll, rune stone or seal frame.
Copied from SpellBook's tools/v0120/make_items_0120.py; the frames come from tools/templates/."""
import os
from PIL import Image
TPL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "templates")
def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def dark(c, k): return tuple(round(v * k) for v in c)
W = (255, 255, 255)

# ---------------------------------------------------------------- icon frames, taken from the 0.10 icons
def load(n): return Image.open(os.path.join(TPL, n.replace("spell_", "") + ".png")).convert("RGBA")

def scroll_icon(glyph, c1, c2):
    im = load("spell_firebolt"); px = im.load()
    G, H, J, C = hexc("fcf2d6"), hexc("eedeb6"), hexc("d6c092"), hexc("b07c48")
    for y in range(5, 12):
        px[3, y] = G + (255,)
        for x in range(4, 11): px[x, y] = H + (255,)
        for x in (11, 12): px[x, y] = J + (255,)
    for x in range(2, 14):
        if px[x, 12][3] and x not in (1, 14): px[x, 12] = C + (255,) if 2 <= x <= 12 else px[x, 12]
    rows = glyph if glyph[7].strip(".") == "" else glyph[1:] if glyph[0].strip(".") == "" else glyph[:7]
    rows = rows[:7]
    paint(px, rows, 4, 5, c1, c2, outline=dark(c1, 0.55))
    return im

def rune_icon(glyph, c1, c2):
    im = load("spell_empower"); px = im.load()
    B, C, D = hexc("959aab"), hexc("737786"), hexc("4a4d59")
    for y in range(3, 12):
        px[3, y] = B + (255,)
        for x in range(4, 12): px[x, y] = C + (255,)
        px[12, y] = D + (255,)
    paint(px, glyph, 4, 3, c1, c2, outline=hexc("4a4d59"), glyph_rows=9)
    return im

SEAL_ROLES = {"0a2b4a": "A", "124f88": "B", "5395d1": "C", "1971c2": "D", "8cb8e1": "E", "104678": "F", "a5d8ff": "G"}
def seal_icon(glyph, c1, c2):
    base = load("spell_efficiency"); src = base.load()
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = im.load()
    pal = {"A": dark(c1, 0.3), "B": dark(c1, 0.55), "C": mix(c1, W, 0.3), "D": c1, "E": mix(c1, W, 0.5), "F": dark(c1, 0.75), "G": mix(c1, W, 0.7)}
    for y in range(16):
        for x in range(16):
            p = src[x, y]
            if not p[3]: continue
            role = SEAL_ROLES.get("%02x%02x%02x" % p[:3], "D")
            if role in "EFG" and 3 <= x <= 12 and 3 <= y <= 12: role = "D"
            px[x, y] = pal[role] + (255,)
    light = mix(c1, W, 0.72)
    for y, row in enumerate(glyph):
        for x, ch in enumerate(row):
            if ch == ".": continue
            X, Y = x + 4, y + 4
            if X + 1 < 16 and Y + 1 < 16 and (y + 1 >= 8 or x + 1 >= 8 or glyph[y + 1][x + 1] == "."): px[X + 1, Y + 1] = pal["A"] + (255,)
    for y, row in enumerate(glyph):
        for x, ch in enumerate(row):
            if ch != ".": px[x + 4, y + 4] = (light if ch == "#" else c2) + (255,)
    return im

def paint(px, rows, ox, oy, c1, c2, outline, glyph_rows=7):
    filled = {(x, y) for y, r in enumerate(rows) for x, ch in enumerate(r) if ch != "."}
    for (x, y) in filled:  # soft outline on the right and below
        for dx, dy in ((1, 0), (0, 1)):
            q = (x + dx, y + dy)
            if q not in filled and q[0] < 8 and q[1] < glyph_rows and q[1] < len(rows) + 1:
                X, Y = ox + q[0], oy + q[1]
                if 0 <= X < 16 and 0 <= Y < 16 and px[X, Y][3]: px[X, Y] = outline + (255,)
    for (x, y) in filled:
        ch = rows[y][x]
        col = c1 if ch == "#" else c2
        if ch == "#" and (x, y - 1) not in filled: col = mix(c1, W, 0.25)  # lit top edge
        px[ox + x, oy + y] = col + (255,)


def scroll_art(rows, pal):
    """Phase 5: a hand-drawn 10 x 8 picture on the scroll's parchment (cols 3-12, rows 4-11), with its own palette."""
    im = load("spell_firebolt"); px = im.load()
    G, H, J = hexc("fcf2d6"), hexc("eedeb6"), hexc("d6c092")
    for y in range(4, 12):
        for x in range(3, 13):
            px[x, y] = (G if x == 3 else J if x >= 11 else H) + (255,)
    C = hexc("b07c48")
    for x in range(2, 13):
        if px[x, 12][3]: px[x, 12] = C + (255,)
    for y, row in enumerate(rows[:8]):
        for x, ch in enumerate(row[:10]):
            if ch != "." and ch in pal:
                px[3 + x, 4 + y] = hexc(pal[ch]) + (255,)
    return im
