"""The Summoner's staff (0.12.0), drawn by hand pixel by pixel (the generated takes in staff_art.py came out muddy).
Each design is a 16 x 16 grid of palette letters; the outline round the whole item is added after.
Usage: python3 -I staff_hand.py out_dir"""
import os, sys
from PIL import Image, ImageDraw
PAL = {
    "o": "#1a110a",                                              # outline
    "a": "#4a2f1a", "b": "#6e4626", "c": "#93623a", "d": "#b07c48",   # twisted wood, dark to light
    "G": "#0b2a10", "1": "#2a8a36", "2": "#55c94f", "3": "#a4f08e", "4": "#f0fff0",   # orb
    "m": "#3f7f2e", "n": "#7cc85a",                              # moss and leaf
    "u": "#2e3f5a", "v": "#5a7aa8",                              # blue cloth grip
}
def grid(rows):
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = im.load()
    filled = {(x, y) for y, r in enumerate(rows) for x, ch in enumerate(r) if ch != "."}
    for (x, y) in filled:
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if q not in filled and 0 <= q[0] < 16 and 0 <= q[1] < 16: px[q] = tuple(int(PAL["o"][i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    for (x, y) in filled:
        h = PAL[rows[y][x]]; px[x, y] = tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    return im

# A: the claw. The shaft twists up and opens into two wooden fingers that hold the orb from below-left; the top
#    right of the orb is open so it glows out.
CLAW = [
    "................",  # 0
    "..........dGG...",  # 1
    ".........c332G..",  # 2
    "........c34322G.",  # 3
    "........c33221G.",  # 4
    "........b22211c.",  # 5
    "........ba211bd.",  # 6
    ".......mbbbbb...",  # 7
    "......ca........",  # 8
    ".....cb.........",  # 9
    "....nca.........",  # 10
    "...vu...........",  # 11
    "..uv............",  # 12
    "..ab............",  # 13
    ".ca.............",  # 14
    "................",  # 15
]
# B: the crook. The shaft climbs and curls over like a hook, and the orb hangs inside the curl.
CROOK = [
    "..........cddc..",  # 0
    ".........c....b.",  # 1
    ".........b.G2..a",  # 2
    ".........aG342.a",  # 3
    "........ca.3221.",  # 4
    "........b...1...",  # 5
    ".......ca.......",  # 6
    ".......b........",  # 7
    "......ca........",  # 8
    ".....nb.........",  # 9
    ".....ca.........",  # 10
    "...vu...........",  # 11
    "..uv............",  # 12
    "..ab............",  # 13
    ".ca.............",  # 14
    "................",  # 15
]
DESIGNS = {"A": CLAW, "B": CROOK}
# 0.12.0: John picked the crook (B) and asked for kinds like the sceptre's. Each kind recolours the wood (a..d),
# the orb (G, 1..4) and the grip (u, v).
KINDS = {
    "summoning_staff": {},
    "staff_amethyst": {"G": "#1e0f33", "1": "#6a3fb0", "2": "#9a6fe0", "3": "#c8a8f6", "4": "#f6eeff",
                       "u": "#2e2340", "v": "#6e5a8f"},
    "staff_bone": {"a": "#8e7f60", "b": "#b8a682", "c": "#e0d3b4", "d": "#f7efdc",
                   "G": "#0a2628", "1": "#2a9a9a", "2": "#58d2cc", "3": "#a4f2ea", "4": "#ecfffc", "u": "#3a2516", "v": "#6b482c"},
    "staff_blaze": {"a": "#7a3a06", "b": "#c06a0c", "c": "#f0a020", "d": "#ffd23f",
                    "G": "#3a0a02", "1": "#b8260f", "2": "#f05a1a", "3": "#ffa040", "4": "#fff0a0", "u": "#3a1a0a", "v": "#7a3a14"},
    "staff_golden": {"a": "#8c5a0c", "b": "#c98d1e", "c": "#f0c040", "d": "#fff2a8",
                     "G": "#3a0808", "1": "#a8201c", "2": "#e04a3c", "3": "#ff8f80", "4": "#ffe4de", "u": "#1f3a66", "v": "#4f86d6"},
}
def build(key="B", kind="summoning_staff"):
    keep = dict(PAL); PAL.update(KINDS[kind])
    try: return grid(DESIGNS[key])
    finally: PAL.clear(); PAL.update(keep)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    tiles = []
    for k in DESIGNS:
        im = build(k); im.save(os.path.join(out, f"staff_{k}.png")); tiles.append((k, im.resize((256, 256), Image.NEAREST)))
    for kind in list(KINDS)[1:]: tiles.append((kind, build("B", kind).resize((256, 256), Image.NEAREST)))
    sheet = Image.new("RGBA", (len(tiles) * 300 + 20, 320), (34, 36, 46, 255)); d = ImageDraw.Draw(sheet)
    for i, (k, im) in enumerate(tiles):
        sheet.paste(im, (20 + i * 300, 44), im); d.text((24 + i * 300, 14), k, fill=(240, 240, 240))
    sheet.save(os.path.join(out, "staff-hand.png")); print("done")
