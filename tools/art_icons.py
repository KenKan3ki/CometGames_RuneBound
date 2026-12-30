"""Phase 5: full 16 x 16 skill icons, drawn in layers (the look of the Mossling item art: dark outline, lit top-left
edges, shaded bottom-right edges, a highlight on top-left corners).

Each icon is a list of layers painted in order. A layer is (ramp, mask rows) where '#' (or any letter) is filled
and '.' is empty; a ramp is (outline, dark, mid, light, highlight). A layer whose ramp is None is a detail layer:
its letters are colours from DETAIL, painted as they are, with no outline or shading.
Used by make_content.py for any skill whose icon has art16: true (the icon is ART[skill id]).
"""
from PIL import Image

def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

R = {   # ramps: outline, dark, mid, light, highlight
    "steel": ("#1f1a1d", "#59626c", "#8d97a1", "#c4cbd2", "#f1f4f6"),
    "wood": ("#241510", "#4f3119", "#7a4f2a", "#a8743e", "#c89558"),
    "dirt": ("#20160e", "#46331f", "#6e5233", "#9c7a4d", "#bfa070"),
    "stone": ("#1c1b1f", "#4a4950", "#6f6e77", "#9a99a3", "#c3c2cb"),
    "blood": ("#2a0806", "#7a1612", "#b8261f", "#e8473c", "#ff8f80"),
    "bone": ("#2a2218", "#8e7f60", "#b8a682", "#e0d3b4", "#f7efdc"),
    "gold": ("#2a1a06", "#8c5a0c", "#c98d1e", "#f0c040", "#fff2a8"),
    "cloth": ("#0e1a2e", "#1f3a66", "#2f5a9e", "#4f86d6", "#8fbaf0"),
    "heart": ("#2a0806", "#8f1d1d", "#c8302a", "#ee5146", "#ffb3a8"),
    "smoke": ("#120c1a", "#2e2340", "#4a3a63", "#6e5a8f", "#9b88bd"),
    "poison": ("#0d1f08", "#2d5e22", "#4f9a3a", "#7cc85a", "#b8f08f"),
    "ash": ("#18171b", "#4a4850", "#6f6d77", "#9e9ca6", "#cfcdd6"),
    "leather": ("#1e120a", "#3a2516", "#523621", "#6b482c", "#86603a"),
    "copper": ("#2a120a", "#8a3e22", "#b8613a", "#e0875a", "#f5b48c"),
    "planks": ("#2b1d0e", "#6b4f2a", "#8f7148", "#b8945f", "#d6b682"),
    "diamond": ("#0c2b2a", "#178f88", "#2cc4b8", "#6fede0", "#d2fff9"),
    "netherite": ("#151012", "#3d3438", "#574c51", "#77696f", "#a1949a"),
    "feather": ("#2a2a30", "#9c9ca6", "#c8c8d0", "#e8e8ee", "#ffffff"),
    "flint": ("#16161a", "#3c3c44", "#5a5a64", "#7c7c88", "#a4a4b0"),
    "rope": ("#24180c", "#6b5330", "#94754a", "#bc9c68", "#dcc08c"),
    "wind": ("#00000000", "#9aa6b2", "#c2ccd6", "#e2e8ee", "#ffffff"),
}
DETAIL = {"q": "#59626c", "v": "#7cc85a", "R": "#7a1612", "d": "#c9b48a", "D": "#8a6b45", "k": "#1f1a1d", "w": "#ffffff", "y": "#fff2a8", "r": "#b8261f",
          "g": "#e0e6ec", "s": "#9aa6b2", "o": "#241510"}

def draw(layers):
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = im.load()
    for ramp, rows in layers:
        cells = {(x, y) for y, row in enumerate(rows) for x, ch in enumerate(row) if ch != "."}
        if ramp is None:
            for (x, y) in cells:
                ch = rows[y][x]
                px[x, y] = (0, 0, 0, 0) if ch == "x" else hexc(DETAIL[ch]) + (255,)   # x: erase
            continue
        out, dark, mid, light, hi = (hexc(c) if len(c) == 7 else None for c in R[ramp])
        if out:
            for (x, y) in cells:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + dx, y + dy)
                    if q not in cells and 0 <= q[0] < 16 and 0 <= q[1] < 16:
                        px[q] = out + (255,)
        for (x, y) in cells:
            up, left = (x, y - 1) not in cells, (x - 1, y) not in cells
            down, right = (x, y + 1) not in cells, (x + 1, y) not in cells
            ch = rows[y][x]
            if ch in "LHMDl":   # a forced shade: L light, H highlight, M mid, D dark
                col = {"L": light, "H": hi, "M": mid, "D": dark, "l": light}[ch]
            elif up and left: col = hi
            elif up or left: col = light
            elif down or right: col = dark
            else: col = mid
            px[x, y] = col + (255,)
    return im

E = "................"
ART = {
    # ---------------------------------------------------------------- Barbarian
    "leap_slam": [
        ("wood", [".......##.......", ".......##.......", ".......##.......", ".......##.......", ".......##.......",
                  ".......##.......", ".......##.......", E, E, E, E, E, E, E, E, E]),
        ("steel", [E, E, E, E, E, E, ".......###......", "....##.######...", "...###.#######..", "...###.########.",
                   "....##.########.", ".......######...", E, E, E, E]),
        ("dirt", [E, E, E, E, E, E, E, E, E, E, E, E, "###.####..######", "################", "################", "################"]),
        (None, [E, ".d............d.", "..d..........d..", E, ".d............d.", E, "d..............d", E, E, E, E,
                "..d.........d...", "...d.......d....", "....kk..k..kk...", "...k...k.k...k..", "..k....k..k...k."]),
    ],
    "rend": [
        ("blood", ["..........#....#", ".........##...##", "........##...##.", ".......##...##..", "......##...##..#",
                   ".....##...##..##", "....##...##..##.", "...##...##..##..", "..##...##..##...", ".##...##..##....",
                   ".#...##..##.....", "....##..##......", "...##..##.......", "...#..##........", "......#.........", E]),
        (None, [E, E, E, E, E, E, E, E, E, E, E, E, E, E, ".r.........r....", "...r....r......."]),
    ],
    "throwing_axe": [
        ("wind", ["....###.........", "..##............", ".#..............", "#...............", E, E, E, E, E, E, E, E, E,
                  E, E, E]),
        ("wood", [E, E, E, E, E, E, ".......#........", "......##........", ".....##.........", "....##..........",
                  "...##...........", "..##............", ".##.............", ".#..............", E, E]),
        ("steel", [E, "........##......", ".......####.....", "......######....", ".....########...", "......#######...",
                   "........#####...", ".........####...", "..........##....", E, E, E, E, E, E, E]),
    ],
    "war_cry": [
        ("bone", ["#..............#", "##............##", ".##..........##.", "..##........##..", "...#........#...",
                  E, E, E, E, E, E, E, E, E, E, E]),
        ("steel", [E, E, E, E, "....########....", "...##########...", "..############..", "..############..",
                   "..############..", "..############..", "..############..", "..####.##.####..", "..####.##.####..",
                   "...###.##.###...", E, E]),
        (None, [E, E, E, E, E, E, E, "...kkkk..kkkk...", "...kkkk..kkkk...", E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, ".......##.......", E, E, ".......##.......", ".......##.......", E, E, E, E, E]),
    ],
    "earthshaker": [
        ("stone", [E, "..#.............", "..#.......#.....", ".###......#.....", ".###.....###....", ".###.....###...#",
                   "#####...#####..#", "#####...#####.##", "#####..######.##", "######.#######.#", E, E, E, E, E, E]),
        ("dirt", [E, E, E, E, E, E, E, E, E, E, "################", "################", "################",
                  "################", "################", "################"]),
        (None, [".d.....d.....d..", "....d.....d.....", E, E, E, E, E, E, E, E, "..k....kk....k..", "...k..k..k..k...",
                "....kk....kk....", "...k........k...", "..k..........k..", E]),
    ],
    # ---------------------------------------------------------------- Vanguard
    "engage_leap": [
        ("wind", [E, E, E, E, E, E, E, E, "#...............", ".##.............", "...##...........", "....#...........",
                  E, E, E, E]),
        ("wood", [E, E, E, E, E, E, E, ".......#........", "......##........", ".....##.........", "....##..........",
                  "...##...........", "..##............", "..#.............", E, E]),
        ("steel", [E, "..........#.....", "........#####...", ".......#######..", "......########..", "....##########..",
                   "......#######...", "........####....", ".........#......", E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, E, E, E, E, ".#..............", "##..............", E]),
    ],
    "shield_wall": [
        ("gold", ["..############..", ".##############.", ".##############.", ".##############.", ".##############.",
                  ".##############.", ".##############.", "..############..", "..############..", "...##########...",
                  "...##########...", "....########....", ".....######.....", "......####......", ".......##.......", E]),
        ("cloth", [E, "..############..", "..############..", "..############..", "..############..", "..############..",
                   "..############..", "...##########...", "...##########...", "....########....", "....########....",
                   ".....######.....", "......####......", E, E, E]),
        ("steel", [E, E, ".......##.......", "......####......", "....########....", "......####......",
                   ".......##.......", ".......##.......", ".......##.......", E, E, E, E, E, E, E]),
    ],
    "ground_pound": [
        ("wood", ["......##........", "......##........", "......##........", "......##........", "......##........", E, E,
                  E, E, E, E, E, E, E, E, E]),
        ("steel", [E, E, E, E, ".......#........", "....########....", "..#.########.#..", "...##########...",
                   "..############..", "...##########...", "..#.########.#..", "....########....", E, E, E, E]),
        ("dirt", [E, E, E, E, E, E, E, E, E, E, E, E, "################", "################", "################", "################"]),
        (None, [E, E, E, ".s............s.", "s..............s", E, "s..............s", E, E, ".g............g.", E,
                "d..............d", "..kk.k....k.kk..", ".k...k....k...k.", "k....k....k....k", E]),
    ],
    "second_wind": [
        ("heart", [E, "..####....####..", ".######..######.", "################", "################", "################",
                   "################", ".##############.", "..############..", "...##########...", "....########....",
                   ".....######.....", "......####......", ".......##.......", E, E]),
        (None, [E, E, "..ww............", ".wy.............", ".w..............", E, E, E, E, E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, ".......##.......", ".......##.......", ".....######.....", ".....######.....",
                  ".......##.......", ".......##.......", E, E, E, E, E, E]),
    ],
    "challenge": [
        ("wood", ["..#.............", "..#.............", "..#.............", "..#.............", "..#.............",
                  "..#.............", "..#.............", "..#.............", "..#.............", "..#.............",
                  "..#.............", "..#.............", "..#.............", "..#.............", "..#.............", E]),
        ("cloth", [E, "...##########...", "...###########..", "...############.", "...###########..", "...##########...",
                   "...###########..", "...############.", "...###########..", "...##########...", E, E, E, E, E, E]),
        ("gold", [E, E, E, "......####......", ".....######.....", "......####......", ".......##.......",
                  "......####......", E, E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, E, E, E, E, E, ".#####..........", "#######........."]),
    ],
}


def shift(rows, dx, dy):
    """Move a 16 x 16 mask by dx, dy (what falls off the edge is lost)."""
    out = [["."] * 16 for _ in range(16)]
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            X, Y = x + dx, y + dy
            if ch != "." and 0 <= X < 16 and 0 <= Y < 16: out[Y][X] = ch
    return ["".join(r) for r in out]

# The Rogue's dagger, drawn like a vanilla sword (tip top-right, pommel bottom-left), shorter and slimmer.
DAGGER = [
    # a straight 3-pixel band (x + y = 12 to 14) so both edges are mirror images: outline, highlight | outline, shade
    ("steel", [E, "...........##...", "..........###...", ".........###....", "........###.....", ".......###......",
               "......###.......", ".....###........", "....###.........", E, E, E, E, E, E, E]),
    ("gold", [E, E, E, E, E, E, "...##...........", "...###..........", "....###.........", ".....###........",
              "......##........", E, E, E, E, E]),
    ("leather", [E, E, E, E, E, E, E, E, E, "....#...........", "...##...........", "..##............", E, E, E, E]),
    ("gold", [E, E, E, E, E, E, E, E, E, E, E, E, ".###............", ".##.............", E, E]),
]
# Dagger tiers: like vanilla swords, the blade, guard and pommel are the tier's material and the leather grip
# stays. The iron dagger keeps its approved gold guard and pommel.
TIER_RAMP = {"wooden": "planks", "stone": "stone", "copper": "copper", "golden": "gold", "diamond": "diamond", "netherite": "netherite"}
TIER_GUARD = {"wooden": "wood", "stone": "stone", "copper": "copper", "golden": "gold", "diamond": "diamond", "netherite": "netherite"}
def dagger_tier(tier):
    out = []
    for r, m in DAGGER:
        out.append((TIER_RAMP[tier] if r == "steel" else TIER_GUARD[tier] if r == "gold" else r, m))
    return out

def dagger(dx=0, dy=0):
    return [(r, shift(m, dx, dy)) for r, m in DAGGER]

ART.update({
    "dagger": DAGGER,
    **{f"{t}_dagger": dagger_tier(t) for t in TIER_RAMP},
    "shadow_strike": [
        ("smoke", [E, E, E, E, E, E, E, "..##............", ".####...........", "######..........", "#######.........",
                   "########........", ".######.........", "..####.##.......", "......####......", ".......##......."]),
    ] + dagger(1, -1),
    "venom_slash": [
        ("poison", [E, E, "..........###...", "........###.....", "......###.......", ".....##.........", "....##..........",
                    "...##...........", E, E, E, E, E, E, E, E]),
        ("poison", [E, E, E, E, E, E, "............###.", "..........###...", "........###.....", ".......##.......",
                    "......##........", ".....##.........", E, E, E, E]),
        (None, [E, E, E, E, E, E, E, E, "...v............", E, "...v............", E, ".....v..........", E,
                ".....v..........", E]),
    ],
    "vanish": [
        ("ash", [E, E, "....##..##......", "...####.####....", "..##########.##.", ".##############.",
                 ".##############.", "################", "################", ".##############.", "..############..",
                 ".####.####.###..", "..##...##...#...", E, E, E]),
        (None, [E, E, E, E, E, "..g.......g.....", "...g.....g......", E, E, E, E, E, E, E, E, E]),
        (None, [E, E, E, E, E, E, E, E, "....yy...yy.....", E, E, E, E, E, E, E]),
    ],
    "eviscerate": dagger(0, 0) + [
        (None, [E, E, E, E, "...........r....", "...........r....", ".........r..r...", ".........R......",
                "..........r.....", "..........R.....", E, E, E, "........y.y.y.y.", ".......y.y.y.y.y", E]),
    ],
    "fan_of_knives": [
        ("wood", [E, E, E, E, E, "....#.......#...", E, E, E, E, "....#.......#...", E, E, E, E, E]),
        ("steel", ["#..............#", "##............##", ".##..........##.", "..##........##..", "...#........#...",
                   E, E, E, E, E, E, "...#........#...", "..##........##..", ".##..........##.", "##............##",
                   "#..............#"]),
        ("gold", [E, E, E, E, E, E, "......####......", ".....######.....", ".....######.....", "......####......",
                  E, E, E, E, E, E]),
    ],
})

# ---- Ranger (phase 5): arrows drawn like the vanilla arrow item, tip to the top right ----
def rows_of(cells, ch="#"):
    g = [["."] * 16 for _ in range(16)]
    for (x, y) in cells:
        if 0 <= x < 16 and 0 <= y < 16: g[y][x] = ch
    return ["".join(r) for r in g]

def arrow(tx, ty, n, head=True, fletch=True):
    """A diagonal arrow whose tip is at (tx, ty), n shaft pixels long, symmetric about its own shaft."""
    k = tx + ty                       # the shaft runs along x + y = k
    shaft = [(tx - 2 - i, ty + 2 + i) for i in range(n)]
    hd = [(tx, ty), (tx - 1, ty), (tx, ty + 1), (tx - 1, ty + 1), (tx - 2, ty + 1), (tx - 1, ty + 2)]
    ex, ey = shaft[-1]
    fl = [(ex - 1, ey + 1), (ex - 2, ey + 2), (ex - 1, ey), (ex, ey + 1), (ex - 2, ey + 1), (ex - 1, ey + 2)]
    out = [("wood", rows_of(shaft))]
    if head: out.append(("flint", rows_of(hd)))
    if fletch: out.append(("feather", rows_of(fl)))
    return out

def arrow_down(cx, top, n):
    """A small arrow pointing straight down: fletching at the top, head at the bottom."""
    shaft = [(cx, top + 1 + i) for i in range(n)]
    by = top + 1 + n
    hd = [(cx - 1, by), (cx, by), (cx + 1, by), (cx, by + 1)]
    fl = [(cx - 1, top), (cx + 1, top), (cx - 1, top + 1), (cx + 1, top + 1)]
    return [("wood", rows_of(shaft)), ("flint", rows_of(hd)), ("feather", rows_of(fl))]

def line(cells, ramp):
    return (ramp, rows_of(cells))

ART.update({
    "power_shot": [
        line([(x, 10 - x) for x in range(1, 5)] + [(x, 20 - x) for x in range(7, 11)], "wind"),
    ] + arrow(13, 2, 8) + [
        (None, rows_of([(14, 1)], "y")),
        (None, rows_of([(12, 0), (15, 3)], "y")),
    ],
    "volley": arrow(8, 1, 3) + arrow(12, 4, 4) + arrow(15, 8, 3),
    "snare_trap": [
        ("rope", ["................", "................", "................", "................", "................",
                  "................", "................", "................", "................",
                  "....########....", "..###......###..", ".##..........##.", "..###......###..", "....########....",
                  "................", "................"]),
        ("wood", rows_of([(7, y) for y in range(3, 11)] + [(8, y) for y in range(3, 11)])),
        ("steel", rows_of([(6, 2), (7, 1), (8, 1), (9, 2), (9, 3), (6, 3)])),
    ],
    "piercing_shot": arrow(13, 2, 9) + [
        line([(4, 7), (5, 8), (6, 9), (7, 10), (8, 11)], "wind"),
        line([(8, 3), (9, 4), (10, 5), (11, 6), (12, 7)], "wind"),
    ],
    "rain_of_arrows": [
        ("smoke", ["................", "...####..####...", "..############..", ".##############.", "..############..",
                   E, E, E, E, E, E, E, E, E, E, E]),
    ] + arrow_down(3, 6, 4) + arrow_down(8, 8, 4) + arrow_down(13, 5, 4),
})

def icon(skill_id):
    # 0.12.0: the Summoner's icons are drawn by hand pixel by pixel (summoner_icons.py)
    import summoner_icons
    if skill_id in summoner_icons.ICONS: return summoner_icons.icon(skill_id)
    # 0.13.0: the Necromancer's icons (necro_art.py)
    import necro_art
    if skill_id in necro_art.ICONS: return draw(necro_art.ICONS[skill_id])
    return draw(ART[skill_id])

if __name__ == "__main__":
    import sys
    keys = list(ART)
    sheet = Image.new("RGBA", (len(keys) * 90, 90), (40, 40, 48, 255))
    for i, k in enumerate(keys):
        im = icon(k).resize((80, 80), Image.NEAREST); sheet.paste(im, (i * 90 + 5, 5), im)
    sheet.save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/art16.png")

# ---- Cleric (phase 5): the sceptre, an ivory rod with a gold sun head and a glowing pearl, tip to the top right ----
R.update({
    "holy": ("#3a2a08", "#c9a032", "#f0d060", "#fff0a0", "#ffffe8"),
    "rays": ("#0000000", "#e8b830", "#f6d65a", "#ffec90", "#fff8d0"),     # sun rays: no outline
    "pearl": ("#0000000", "#9fb6e4", "#cddcf6", "#eef4ff", "#ffffff"),    # set inside a gold bezel: no outline
    "ivory": ("#2a2218", "#a8987a", "#cdbf9f", "#ebe0c6", "#fbf5e6"),
})
DETAIL.update({"h": "#fff6c0", "H": "#ffffff", "b": "#8ea6d8"})
def sun_head():
    return [
        ("rays", ["...........#....", E, E, E, ".......#.......#", E, E, E, "...........#....", E, E, E, E, E, E, E]),
        ("gold", [E, E, "..........###...", ".........#...#..", ".........#...#..", ".........#...#..", ".........####...",
                  E, E, E, E, E, E, E, E, E]),
        ("pearl", [E, E, E, "..........###...", "..........###...", "..........###...", E, E, E, E, E, E, E, E, E, E]),
    ]
SCEPTRE = sun_head() + [
    ("gold", [E, E, E, E, E, E, E, "........##......", ".......##.......", E, E, E, E, E, E, E]),
    ("ivory", [E, E, E, E, E, E, E, E, E, "......##........", ".....##.........", "....##..........", E, E, E, E]),
    ("cloth", [E, E, E, E, E, E, E, E, E, E, E, E, "...##...........", "..##............", E, E]),
    ("gold", [E, E, E, E, E, E, E, E, E, E, E, E, E, E, ".##.............", ".#.............."]),
    (None, [E, E, E, "..........H.....", E, E, E, E, E, E, E, E, E, E, E, E]),
]
ART["sceptre"] = SCEPTRE

def star4(x, y, ch="H"):
    """A small 4-point sparkle centred on (x, y): detail pixels, no outline."""
    rows = [list(E) for _ in range(16)]
    for dx, dy, c in ((0, 0, "H"), (1, 0, "h"), (-1, 0, "h"), (0, 1, "h"), (0, -1, "h")):
        if 0 <= x + dx < 16 and 0 <= y + dy < 16: rows[y + dy][x + dx] = c
    return (None, ["".join(r) for r in rows])

ART.update({
    # Smite: a ball of holy light that streaks down at a mob, trailing sun rays
    "smite": [
        ("rays", [E, "..............#.", ".............##.", "...........###..", "..........###...", ".........###....",
                  "........###.....", ".......##.......", E, E, E, E, E, E, E, E]),
        ("holy", [E, E, E, E, E, E, E, ".....###........", "....#####.......", "....#####.......", "....#####.......",
                  ".....###........", E, E, E, E]),
        (None, [E, E, E, E, E, E, E, E, ".....H..........", "......h.........", E, E, E, E, E, E]),
        star4(2, 13), star4(13, 9),
    ],
    # Mend: a heart with a glowing plus
    "mend": [
        ("heart", [E, E, E, "..###...###.....", ".#####.#####....", ".###########....", ".###########....", "..#########.....",
                   "...#######......", "....#####.......", ".....###........", "......#.........", E, E, E, E]),
        ("holy", [E, E, E, E, E, E, E, E, E, "............#...", "............#...", "..........#####.", "............#...",
                  "............#...", E, E]),
        (None, [E, E, E, E, "..H.............", "...h............", E, E, E, E, E, E, E, E, E, E]),
    ],
    # Aegis: a gold-rimmed ivory shield with a sun in the middle
    "aegis": [
        ("gold", [E, "..############..", "..#..........#..", "..#..........#..", "..#..........#..", "..#..........#..",
                  "..#..........#..", "..#..........#..", "...#........#...", "...#........#...", "....#......#....",
                  ".....#....#.....", "......####......", E, E, E]),
        ("ivory", [E, E, "...##########...", "...##########...", "...##########...", "...##########...", "...##########...",
                   "...##########...", "....########....", "....########....", ".....######.....", "......####......", E, E, E, E]),
        ("rays", [E, E, E, ".......##.......", "....#......#....", "......####......", ".....######.....", ".....######.....",
                  "......####......", "....#......#....", ".......##.......", E, E, E, E, E]),
    ],
    # Sanctuary: a disc of holy light on the ground with light rising out of it
    "sanctuary": [
        ("rays", [E, E, E, "...........M....", "....M......L....", "....L..M...L....", "....L..L...H....", "....H..L...H....",
                  "....H..H...H....", "....H..H...H....", "....H..H...H....", E, E, E, E, E]),
        ("holy", [E, E, E, E, E, E, E, E, E, E, E, "....########....", "..############..", ".##############.",
                  "..############..", "....########...."]),
        (None, [E, E, E, E, E, E, E, E, E, E, E, E, "......HhhH......", ".....hHHHHh.....", "......HhhH......", E]),
        star4(7, 1),
    ],
    # Divine Light: the hold skill. A wide column of light pours down from the sky onto a glowing disc
    "divine_light": [
        ("rays", ["....DMLHHLMD....", "....DMLHHLMD....", "....DMLHHLMD....", "...DMMLHHLMMD...", "...DMLLHHLLMD...",
                  "...DMLHHHHLMD...", "..DMMLHHHHLMMD..", "..DMLLHHHHLLMD..", "..DMLHHHHHHLMD..", "..DMLHHHHHHLMD..",
                  "..DMLHHHHHHLMD..", E, E, E, E, E]),
        ("holy", [E, E, E, E, E, E, E, E, E, E, E, "...##########...", ".##############.", "################",
                  ".##############.", "...##########..."]),
        (None, [E, E, ".h..........h...", "h.h........h.h..", ".h..........h...", E, E, E, E, E, E, E, "......HHHH......",
                ".....HHHHHH.....", "......HHHH......", E]),
    ],
})

# ---- Bard (phase 5): song scrolls. Music notes with what the song does ----
def note8(x, y):
    """an eighth note: a 3x2 head with its bottom-left at (x, y), a stem up 5 and a 2-pixel flag"""
    cells = [(x, y), (x + 1, y), (x + 2, y), (x, y - 1), (x + 1, y - 1), (x + 2, y - 1)]
    cells += [(x + 2, y - k) for k in range(2, 7)] + [(x + 3, y - 5), (x + 4, y - 4)]
    return cells
ART.update({
    # Song of Valor: a note in front of a sword
    "song_of_valor": dagger(1, 1) + [("blood", rows_of(note8(1, 8)))],
    # Song of Haste: two notes with speed lines
    "song_of_haste": [
        line([(1, 5), (2, 5), (3, 5), (0, 9), (1, 9), (2, 9), (3, 9), (1, 13), (2, 13), (3, 13)], "wind"),
        ("cloth", rows_of(note8(5, 13) + note8(10, 9))),
    ],
    # Song of Mending: a note and a heart
    "song_of_mending": [
        ("heart", ["................", "................", "................", "................", "................",
                   "................", "................", "................", "..........##.##.", ".........#######",
                   ".........#######", "..........#####.", "...........###..", "............#...", E, E]),
        ("poison", rows_of(note8(2, 12))),
    ],
    # Discord: a cracked note between jagged sound waves
    "discord": [
        ("smoke", rows_of([(1, 3), (2, 4), (1, 5), (2, 6), (1, 7), (2, 8), (1, 9), (2, 10), (1, 11),
                           (14, 3), (13, 4), (14, 5), (13, 6), (14, 7), (13, 8), (14, 9), (13, 10), (14, 11)])),
        ("smoke", rows_of(note8(5, 12))),
        (None, rows_of([(7, 9), (8, 8), (7, 7)], "y")),
    ],
    # Finale: a big burst of light with notes flying out
    "finale": [
        ("rays", ["..H....#....H...", "...H...#...H....", "....H..#..H.....", ".....H.#.H......", "......###.......",
                  "#######H#######.", "......###.......", ".....H.#.H......", "....H..#..H.....", "...H...#...H....",
                  "..H....#....H...", E, E, E, E, E]),
        ("holy", rows_of([(6, 4), (7, 4), (8, 4), (6, 5), (7, 5), (8, 5), (6, 6), (7, 6), (8, 6)])),
        ("gold", rows_of(note8(1, 15) + note8(10, 15))),
    ],
})
