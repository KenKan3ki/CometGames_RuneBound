"""Runes, seals and sigils. A rune is a slab of stone with a sign cut into it that glows; a seal is a blob of coloured wax
pressed with a stamp (raised rim, raised sign); a sigil is an eight-sided medal made of what its boss is made of."""
import math
from PIL import Image
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def grid(t): return t.strip("\n").split("\n")
# ---------------------------------------------------------------- runes
STONE = {"O": "#3a3d4a", "o": "#23252e", "H": "#aab0c0", "L": "#898fa0", "M": "#6b7080", "D": "#4d515f"}
SLAB = grid("""
................
...OOOOOOOOO....
..OHHHHHHHHLo...
..OHLLLLLLLMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OHLMMMMMMMDo..
..OLLMMMMMMMDo..
..OLMMMMMMMMDo..
...oDDDDDDDDDo..
....ooooooooo...
................
""")
RUNES = {
 "empower": ({"a": "#2456a6", "b": "#4f93e6", "c": "#ffe27a", "d": "#fffbe0"}, grid("""
...bb...
...cc...
..bccb..
bccddccb
bccddccb
..bccb..
...cc...
...bb...
""")),
 "far_reach": ({"a": "#2456a6", "b": "#4f93e6", "c": "#a4d8ff", "d": "#f2fbff"}, grid("""
...bcccd
.....bcc
....bccc
...bcb.c
..bcb..b
.bcb....
bcb.....
ab......
""")),
 "widen": ({"a": "#2c7a2a", "b": "#55b545", "c": "#a8ec7e", "d": "#f1ffe2"}, grid("""
ccb..bcc
cb....bc
b.bccb.b
..cddc..
..cddc..
b.bccb.b
cb....bc
ccb..bcc
""")),
}
def rune(name):
    im = Image.new("RGBA", (16, 16)); px = im.load(); pal, g = RUNES[name]
    for y, r in enumerate(SLAB):
        for x, c in enumerate(r):
            if c != ".": px[x, y] = hexc(STONE[c])
    on = {(4 + x, 4 + y) for y, r in enumerate(g) for x, c in enumerate(r) if c != "."}
    for x, y in on:                                   # the cut: its upper left wall is in shadow, its lower right lip catches light
        if (x - 1, y) not in on and 4 <= x - 1: px[x - 1, y] = hexc(STONE["D"])
        if (x, y - 1) not in on and y - 1 >= 4: px[x, y - 1] = hexc(STONE["D"])
    for x, y in on: px[x, y] = hexc(pal[g[y - 4][x - 4]])
    return im
# ---------------------------------------------------------------- seals
WAX = {  # outline shadow, outline lit, dark, middle, light, shine, sign, sign shadow
 "fire_seal": ("#5c1a06", "#8f2f0a", "#b8410d", "#dd5f16", "#f28434", "#ffc48a", "#ffe07a", "#8a2c08"),
 "frost_seal": ("#123a66", "#1f5a94", "#2c74b8", "#4594d8", "#79b9ee", "#d4edff", "#f2fbff", "#1d5288"),
 "storm_seal": ("#6b3c04", "#a06208", "#c98210", "#eba41c", "#f8c446", "#ffeeb0", "#fffbe6", "#8f5606"),
 "water_seal": ("#0e2458", "#183c84", "#2050a4", "#2f6cc8", "#5a92e2", "#b4d3fa", "#a8e0ff", "#142f6e"),
 "wind_seal": ("#2d6a5a", "#439080", "#5fb29e", "#84d0ba", "#aee8d6", "#ecfff8", "#ffffff", "#3c8372"),
 "soulbound": ("#07343c", "#0c525c", "#116a74", "#1a8992", "#3fb0b4", "#a6ece6", "#c8fff4", "#0a4650"),
}
SIGN = {
 "fire_seal": grid("""
...#....
...##.#.
.#.##.#.
.#####..
.##**##.
.#****#.
.#****#.
..#**#..
"""), "frost_seal": grid("""
...##...
.#.##.#.
..####..
###**###
###**###
..####..
.#.##.#.
...##...
"""), "storm_seal": grid("""
....###.
...###..
..###...
.######.
...###..
..###...
..##....
..#.....
"""), "water_seal": grid("""
...#....
...##...
..####..
..####..
.######.
.*#####.
.#**###.
..####..
"""), "wind_seal": grid("""
...##...
..#..#..
.....#..
######..
........
#######.
.......#
.....##.
"""), "soulbound": grid("""
..####..
.######.
.#.##.#.
.#.##.#.
.######.
.######.
.######.
.#.##.#.
"""), }
LUMP = {0: 6.9, 1: 7.3, 2: 6.8, 3: 7.2, 4: 6.9, 5: 7.4, 6: 7.0, 7: 6.7, 8: 7.2, 9: 7.4, 10: 6.8, 11: 7.1}   # wax never spreads evenly
def disc(shape):
    out = set()
    for y in range(16):
        for x in range(16):
            dx, dy = x - 7.5, y - 7.5
            if shape == "wax": k = (math.degrees(math.atan2(dy, dx)) % 360) / 30; lim = LUMP[int(k) % 12]; ok = math.hypot(dx, dy) <= lim
            else: ok = max(abs(dx), abs(dy)) <= 6.5 and abs(dx) + abs(dy) <= 9
            if ok: out.add((x, y))
    return out
def edge(s): return {p for p in s if any((p[0] + a, p[1] + b) not in s for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
def pressed(shape, sign, tones, accent="#ffffff"):
    od, ol, d, m, l, hi, s, sh = map(hexc, tones); body = disc(shape); im = Image.new("RGBA", (16, 16)); px = im.load()
    out = edge(body); rim = edge(body - out); face = body - out - rim
    for x, y in out: px[x, y] = ol if x + y < 15 else od
    for x, y in rim: px[x, y] = l if x + y < 13 else m if x + y < 18 else d
    for x, y in face: px[x, y] = d if (x - 1, y) in rim and x + y < 15 or (x, y - 1) in rim and x + y < 15 else m
    for p in ((4, 3), (3, 4), (5, 2)) if shape == "wax" else ((3, 4), (4, 3)):
        if p in rim: px[p] = hi
    on = {(4 + x, 4 + y) for y, r in enumerate(sign) for x, c in enumerate(r) if c in "#*"}
    for x, y in on:
        if (x + 1, y + 1) in face and (x + 1, y + 1) not in on: px[x + 1, y + 1] = sh
    for x, y in on: px[x, y] = hexc(accent) if sign[y - 4][x - 4] == "*" else s
    return im
ACCENT = {"fire_seal": "#fffbe0", "frost_seal": "#a8d8f8", "water_seal": "#ffffff"}
def seal(name): return pressed("wax", SIGN[name], WAX[name], ACCENT.get(name, "#ffffff"))
# ---------------------------------------------------------------- sigils
MEDAL = {  # rim: outline shadow, outline lit, dark, middle, light, shine | face dark, face, sign, sign accent
 "trial_sigil": ("#5a2a1b", "#7f3b26", "#a04a30", "#c8684a", "#f0966e", "#ffd8c6", "#3a2c28", "#54403a", "#ffb84a", "#fff0b0"),
 "abyss_sigil": ("#1d4a44", "#2f6e64", "#46907f", "#66b5a2", "#98dcc6", "#e4fff4", "#10303a", "#1a4650", "#f0a860", "#fff2d8"),
 "dragon_sigil": ("#4a4a34", "#77775a", "#a3a37c", "#c9cc9e", "#e6e9bd", "#fdffe2", "#1a1024", "#2c1c3c", "#c25af0", "#ffd0ff"),
 "wither_sigil": ("#0d0d10", "#1e1e24", "#2d2d35", "#3f3f49", "#5a5a66", "#9a9aa8", "#17171b", "#232329", "#d6d6d0", "#7ac4ff"),
 "warden_sigil": ("#04161d", "#0a2a34", "#0d3a46", "#15505e", "#1f7480", "#5fd8d0", "#050f16", "#0a1c26", "#29dfd0", "#d8fff6"),
}
MSIGN = {  # what you beat: the trial key, the guardian's eye, the dragon's eye, the Wither's skull, the Warden's soul
 "trial_sigil": grid("""
..####..
..#..#..
..#..#..
..####..
...##...
...###..
...##...
...###..
"""), "abyss_sigil": grid("""
........
..####..
.##**##.
##*@@*##
##*@%*##
.##**##.
..####..
........
"""), "dragon_sigil": grid("""
..####..
.##@@##.
#%%@@*##
#%#@@*##
##*@@*##
##*@@*##
.##@@##.
..####..
"""), "wither_sigil": grid("""
.######.
########
#%%##%%#
#%%##%%#
###..###
.######.
.#.##.#.
.#.##.#.
"""), "warden_sigil": grid("""
#......#
##....##
.#.##.#.
..#**#..
.#*%%*#.
.#*%%*#.
..#**#..
...##...
"""), }
def sigil(name):
    od, ol, d, m, l, hi, fd, f, s, a = map(hexc, MEDAL[name]); body = disc("medal"); im = Image.new("RGBA", (16, 16)); px = im.load()
    out = edge(body); rim = edge(body - out); face = body - out - rim
    for x, y in out: px[x, y] = ol if x + y < 15 else od
    for x, y in rim: px[x, y] = l if x + y < 13 else m if x + y < 18 else d
    for x, y in face: px[x, y] = fd if (x - 1, y) in rim or (x, y - 1) in rim else f
    px[3, 3] = px[4, 2] = hi if (4, 2) in rim else px[4, 2]
    mid = tuple((s[i] + a[i]) // 2 for i in range(4))
    for y, r in enumerate(MSIGN[name]):
        for x, c in enumerate(r):
            if c != ".": px[4 + x, 4 + y] = {"#": s, "*": mid, "%": a, "@": fd}[c]
    return im
ALL = [(n, rune) for n in RUNES] + [(n, seal) for n in WAX] + [(n, sigil) for n in MEDAL]
