"""Painting toolkit: the material recipes behind the finished examples. Used with modelkit.Model after m.pack().

    img = new(m); px = img.load()
    fill(m, px, shader)          shader(mat, key, face, x, y, w, h) -> (r, g, b) or (r, g, b, a) or None for a hole
    tone("bark", ...)            0..1 brightness for a surface, feed it to pick(ramp, t)
    flames / leaf / membrane / drips / fringe / glyph   for flat sheets, ragged edges and marks
Rules of thumb: 5-step ramps, shadows shift to a cooler or redder hue; one strong contrast at the focal point; glow (alpha GLOW) only where the story has energy.
Texture size: 16 px per block of model, whatever sheet it takes (64x64 for small mobs, 128x128 or 256x128 for detailed ones). Never paint finer than that.
"""
import math, random
from PIL import Image, ImageDraw
from modelkit import GLOW, LIGHT, MOSS, SOUL, STONE, noise, pick, rgb
BARK = ["#1f150f", "#302118", "#442f21", "#5a402b", "#725338", "#8b6b48"]; WOOD = ["#7a5a38", "#9a764a", "#b8935f", "#d0ae78"]; BONE = ["#4a3b31", "#75614c", "#a38d6c", "#cfbb92", "#ece0bf"]
FLAME = ["#8f260a", "#c8440b", "#ee7a16", "#fbae2e", "#ffdc62", "#fff3b4"]; SOOT = ["#1d1214", "#2d1b1c", "#432826", "#5d3630", "#7c4b3e"]; OBSIDIAN = ["#13111b", "#201c2d", "#312b44", "#463e60", "#615787", "#8379ad"]
ICE = ["#34508f", "#5478c0", "#83a7e4", "#b3d0f7", "#dcecff", "#fbfeff"]; FLESH = ["#3c0d18", "#651629", "#8f2436", "#b53d45", "#d96a5c"]; POISON = ["#3d5c0a", "#6d9a10", "#a4d41e", "#d3f54e", "#f4ffb0"]
SIDE = ("north", "south", "east", "west")

def new(m): return Image.new("RGBA", m.size, (0, 0, 0, 0))
def fill(m, px, shader):
    for k, c in m.cubes.items():
        for f, (x0, y0, w, h) in m.faces(k).items():
            for y in range(h):
                for x in range(w):
                    col = shader(c["mat"], k, f, x, y, w, h)
                    if col: px[x0 + x, y0 + y] = tuple(col) + ((255,) if len(col) == 3 else ())
def tone(style, f, x, y, w, h, seed):
    """Brightness of a surface pixel: soft noise + light from above + lit top-left edge + worn bottom-right edge, plus the pattern of the material."""
    n = .65 * noise(x, y, 3.2, seed) + .35 * noise(x, y, 1.6, seed + "b"); side = f in SIDE; t = .28 + .44 * n
    if style == "bark": t = .14 + .34 * noise(x * 1.35, y / 4.5, 1.5, seed + "g") + .28 * n                                       # grain runs down the limb
    elif style == "burl": t = .24 + .26 * (.5 + .5 * math.sin(math.hypot(x - w * .45, y - h * .5) * 2.3 + 2 * n)) + .24 * n      # swirled knots, clubs, fists
    elif style == "crystal": t = .30 + .17 * (((x * 2 + y) // 3) % 3) + .18 * n + (.24 if x == 0 or side and y == 0 else 0)       # facets
    elif style == "glass": t = .18 + .46 * n + (.18 if (x + 2 * y + round(3 * n)) % 7 == 0 else 0)                                # dark stone with streaks
    elif style == "ribs": t = .30 + .34 * n + (.12 if x % 3 == 1 else -.10 if x % 3 == 0 else 0)                                  # plants, gums, bellies
    elif style == "scales": t = .30 + .30 * n + .22 * ((x + (y // 2) % 2 * 2) % 4 in (1, 2)) - .16 * (y % 2 == 1)
    t += LIGHT[f] + ((.09 - .19 * (y + .5) / h) if side and h > 2 else 0)
    if w > 3 and h > 3 and style != "crystal": t += .11 * (x == 0 or y == 0) - .12 * (x == w - 1 or y == h - 1)
    return t
def blotch(x, y, seed, size=2.6, share=.35): return noise(x, y, size, seed) > 1 - share                                            # soft patches: spots, moss, rust
def moss_edge(f, x, y, seed, depth): return f == "up" and noise(x, y, 3, seed) > .34 or f in SIDE and y < depth + round(3.4 * noise(x, 0, 2, seed + "m")) - 1     # moss, snow, mud from the top
def fringe(f, x, y, seed, depth): return f == "up" or f in SIDE and y < depth + round(2.4 * noise(x * 1.3, 5, 1.2, seed)) - x % 2 # fur and feather shells: keep these pixels, cut the rest
def glyph(px, box, rows, colours, glow=True):                                                                                     # rows like "#.#", letters pick a colour
    x0, y0, w, h = box; ox, oy = (w - len(rows[0])) // 2, (h - len(rows)) // 2
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != ".": px[x0 + ox + x, y0 + oy + y] = rgb(colours[c]) + (GLOW if glow else 255,)

def flames(px, x0, y0, w, h, seed, frame, ramp=FLAME, turn=False, period=4.5, arch=.4, alpha=GLOW):
    """Tongues of fire, each with its own height, hottest low in the middle. turn: they grow toward +x (trails). Draw 3 or 4 frames and flip through them at 8 per second."""
    span, tall = (h, w) if turn else (w, h); drift = frame * .55
    for i in range(span):
        q = (i + drift) / period; n = math.floor(q); peak = 1 - abs(q - n - .5) * 2; env = 1 - arch * abs((i + .5) / span * 2 - 1) ** 1.6
        top = tall * env * (.32 + (.34 + .42 * noise(n, frame, 1, seed)) * peak ** .8)
        if turn: top = tall * (1 - .72 * abs((i + .5) / span * 2 - 1)) - 2 * ((i + frame) % 2)
        for j in range(tall):
            if j >= max(1, round(top)): continue
            u = j / max(top, 1); t = .34 + .46 * math.sin(math.pi * min(1, u * 1.2 + .10)) * (.6 + .4 * peak) - .30 * max(0, u - .5) + .10 * noise(i, j - frame * 1.5, 2, seed)
            x, y = (j, i) if turn else (i, tall - 1 - j); px[x0 + x, y0 + y] = pick(ramp, t) + (alpha,)
def polygon(w, h, pts, up=8):
    """Pixels inside a polygon given in 0..1 (x right, y down), and its one-pixel rim."""
    im = Image.new("L", (w * up, h * up)); ImageDraw.Draw(im).polygon([(x * w * up, y * h * up) for x, y in pts], fill=255); m = im.resize((w, h), Image.Resampling.BOX).load()
    ok = {(x, y) for x in range(w) for y in range(h) if m[x, y] > 120}; return ok, {(x, y) for x, y in ok if any((x + a, y + b) not in ok for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
def line(a, b): n = max(1, int(max(abs(b[0] - a[0]), abs(b[1] - a[1])) * 1.5)); return {(round(a[0] + (b[0] - a[0]) * i / n), round(a[1] + (b[1] - a[1]) * i / n)) for i in range(n + 1)}
def membrane(px, x0, y0, w, h, pts, root, ends, ramp, rim_col, vein_col, seed, flip=False, spot=None):
    """Wings, fins, sails: a polygon with veins from root to ends (0..1), lighter near the root. spot: ((x, y), radius, colour) for an eye spot."""
    ok, rim = polygon(w, h, pts); R = (root[0] * (w - 1), root[1] * (h - 1)); vein = set().union(*[line(R, (e[0] * (w - 1), e[1] * (h - 1))) for e in ends])
    for x, y in ok:
        d = math.hypot(x - R[0], y - R[1]) / math.hypot(w, h); col = pick(ramp, .85 - .75 * d + .16 * noise(x, y, 3.5, seed))
        if spot and math.hypot(x - spot[0][0] * w, y - spot[0][1] * h) < spot[1]: col = rgb(spot[2])
        elif (x, y) in vein: col = rgb(vein_col)
        if (x, y) in rim and d > .1: col = rgb(rim_col)
        px[x0 + (w - 1 - x if flip else x), y0 + y] = col + (255,)
def leaf(px, x0, y0, w, h, ramp, seed, vein=None, toothed=False):
    """A leaf growing down the sheet from the middle of its top edge: narrow stalk, wide middle, pointed tip, light midrib and slanted side veins."""
    for y in range(h):
        u = (y + .5) / h; half = (w / 2) * min(1, .22 + 1.9 * u) * min(1, 2.1 * (1 - u) + .06); half -= .8 * (toothed and y % 3 == 0)
        for x in range(w):
            d = x + .5 - w / 2
            if abs(d) > max(.6, half): continue
            t = .30 + .34 * noise(x, y, 2.6, seed) + .16 * (d < 0) - .16 * (abs(d) > half - 1)
            if abs(d) < .6 + .5 * (w % 2 == 0): t += .30
            elif (y - round(abs(d))) % 4 == 0: t += .14
            px[x0 + x, y0 + y] = (rgb(vein) if vein and abs(d) < .6 else pick(ramp, t)) + (255,)
def drips(px, x0, y0, w, h, ramp, seed, alpha=GLOW, every=2):
    """Slime, vines, icicles hanging from the top edge, each strand with a fat end."""
    for x in range(w):
        n = noise(x, 0, 1.1, seed); long = round(h * (.25 + .75 * n)) if x % every == 0 else round(h * .22 * n) + 1
        if x % every and n < .55: continue                 # gaps, so the top never reads as a solid bar
        for y in range(min(h, long)): px[x0 + x, y0 + y] = pick(ramp, .35 + .5 * y / max(1, long) + .2 * (n - .5)) + (alpha,)
