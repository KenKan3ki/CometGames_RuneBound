"""The 23 seals that are left, on the same wax as the 18 in the add-on (../art/stones.py, unchanged). Pictures only.
A sign is at most 10 wide and 9 high: '#' sign colour, '*' accent, 'o' the dark cut, other letters: that seal's own colours (MORE)."""
import colorsys, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent / "../art")); sys.dont_write_bytecode = True
import stones
from stones import grid, hexc
def wax(mid, sign, turn=-.02):
    """Eight tones round one wax colour, in the steps the first 18 have: darker ones turn a little (turn), light ones pale."""
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in hexc(mid)[:3]])
    t = lambda k, sat, dh: "#%02x%02x%02x" % tuple(round(255 * c) for c in colorsys.hsv_to_rgb((h + dh) % 1, min(1, s * sat), min(1, v * k)))
    lift = lambda a: "#%02x%02x%02x" % tuple(round(c + (255 - c) * a) for c in hexc(mid)[:3])
    return (t(.40, 1.15, turn), t(.62, 1.1, turn), t(.79, 1.06, turn / 2), mid, lift(.27), lift(.72), sign, t(.52, 1.12, turn))
# wax, sign | accent
WAX = {
 "stone":        (wax("#6f6a72", "#fbf8f0"), "#c9c4ba"),
 "dawn":         (wax("#e8806a", "#fff0b0", -.03), "#ffd45a"),
 "dusk":         (wax("#5a3a6e", "#f6d9c4", .03), "#ff9a6a"),
 "rift":         (wax("#1f6e66", "#e6b8ff"), "#ffffff"),
 "prism":        (wax("#4c5262", "#ffffff", .0), "#ffffff"),
 "giantslayer":  (wax("#8f9a3c", "#fff6d0"), "#d83c2c"),
 "spillover":    (wax("#7e4a1e", "#fff2d6"), "#ffab1e"),
 "second_edge":  (wax("#a62f3e", "#f2f5fa"), "#ffce5c"),
 "rupture":      (wax("#7a5546", "#f0dcc8"), "#ff4a4a"),
 "conductor":    (wax("#c86e42", "#ffe8d2"), "#8ff0ff"),
 "rhythm":       (wax("#c0408a", "#ffffff"), "#ffd6ee"),
 "reaching":     (wax("#3a6ea8", "#ffe0a0"), "#c8f0ff"),
 "breadth":      (wax("#4a9a4a", "#f4ffe0"), "#ffe27a"),
 "deep_breath":  (wax("#3f9fc0", "#d2f590"), "#6cc04a"),
 "shellback":    (wax("#96649a", "#f6def2"), "#ffe68a"),
 "rampart":      (wax("#6d7686", "#f0ead8"), "#d8503c"),
 "purity":       (wax("#8cc4e6", "#ffffff"), "#7a8494"),
 "kinship":      (wax("#c47a2c", "#fff4d8"), "#3f7cc8"),
 "grudge":       (wax("#5a1a22", "#ffb04a"), "#ff5a3a"),
 "ledger":       (wax("#3f7a4a", "#fff6dc"), "#b8f04a"),
 "wellspring":   (wax("#2a8fa8", "#e4fbff"), "#9fe8ff"),
 "slow_burn":    (wax("#3a3436", "#efe4d0"), "#ff9a2e"),
 "trophy":       (wax("#4a4fa0", "#ffd45a"), "#fff6c4"),
}
MORE = {
 "stone": {"d": "#908a88", "k": "#5e585c"}, "dawn": {"r": "#ffc04a", "w": "#a8402e"}, "dusk": {"s": "#ffe9a8"},
 "rift": {"d": "#2a0e3e", "p": "#a050d8"},
 "prism": {"r": "#f0603a", "y": "#f4c02c", "b": "#3f8fe0", "n": "#2456b8", "g": "#48b890", "w": "#ffffff", "k": "#6d7886"},
 "giantslayer": {"d": "#3a3c14"}, "spillover": {"d": "#6e3a10", "p": "#e08a1c"},
 "second_edge": {"p": "#f0909c", "b": "#ffce5c", "h": "#ffce5c"}, "rupture": {"b": "#ffc85a", "w": "#ffc0b8"},
 "conductor": {"c": "#7a3418", "w": "#ffffff", "g": "#6be07a"}, "reaching": {"b": "#c07a30", "d": "#7a4418"},
 "deep_breath": {"d": "#2c6e2a", "k": "#17381c", "p": "#ffb0b8", "q": "#e06a7c"},
 "shellback": {"d": "#4a2650", "p": "#d49ad0", "k": "#2c1432", "s": "#c08abc"}, "rampart": {"d": "#454d5c"},
 "purity": {"g": "#c4ccd8", "d": "#4e5868"}, "kinship": {"b": "#5a8ad0"}, "grudge": {"w": "#fff0d0"},
 "ledger": {"d": "#cdbf98", "l": "#8a7a5a", "b": "#7a3c1e"}, "wellspring": {"s": "#b0aca4", "d": "#5a5650", "b": "#8a5a30"},
 "slow_burn": {"y": "#fff2a0", "g": "#c4b69c", "k": "#17151a", "r": "#e0442a"}, "trophy": {"d": "#c08a1e"},
}
S = {
"stone": ["""
...##...
.######.
########
*######d
***##ddd
**k*dddd
*k**dddd
.*k*ddd.
...*d...
"""],
"dawn": ["""
....#.....
.#..#..#..
..#...#...
....**....
#..****..#
..******..
..******..
##########
..wwwwww..
"""],
"dusk": ["""
..###...
.##...s.
##...sss
##....s.
##......
###....#
.######.
..####..
"""],
"rift": ["""
.....#..
....##..
...#d#..
..#dd#..
.#ddd#..
.#dddd#.
..#ddd#.
..#dd#..
..#d#...
..##....
""".replace("\n.....#..\n", "\n", 1), """
..####..
.#....#.
#..pp..#
#.p..p.#
#.p.*..#
#..p...#
.#..ppp.
..#.....
"""],
"prism": ["""
..rrww..
.rrrwwy.
rrrwwyyy
bbbgggnn
.bbggnn.
..bggn..
...gn...
""", """
...rr...
..rrrr..
bb.rr.yy
bbb..yyy
bb.ww.yy
...ww...
.gg..nn.
ggg..nnn
.gg..nn.
"""],
"giantslayer": ["""
d......d
ddd..ddd
.dddddd.
..####..
.##**##.
.##**##.
..####..
........
.#dd#dd.
"""],
"spillover": ["""
.**.**...
*******..
**#**#*##
#*###*#.#
#####*#.#
#######.#
########.
.#####...
"""],
"second_edge": ["""
.....p.#
....p.##
...p.##.
..p.##..
.p.##...
.h##....
..hh....
.b.h....
""", """
#......#
##....##
.##..##.
..####..
...##...
*.####.*
.**..**.
.h*..*h.
"""],
"rupture": ["""
########
##.##.##
.#.##.#.
...##...
...#....
........
...*....
..w**...
..***...
""", """
...bb...
.bbbbbb.
...##...
...##...
*..##..*
*..##..*
...##...
*...#..*
"""],
"conductor": ["""
....**..
...**...
..****..
....*...
...##...
..####..
...##...
...##...
.######.
""", """
..####..
.######.
.#oooo#.
.#oooo#.
.######.
.#****#.
.#****#.
.#****#.
.######.
"""],
"rhythm": ["""
...#####
...#####
...#...#
...#...#
...#...#
.###.###
########
.##..##.
"""],
"reaching": ["""
.....##..
....#**#.
...bb#**#
..bbbb##.
.ddbbbb..
#ddd.b...
##dd.....
.##......
""", """
...#####
.....###
....####
...###.#
..###..#
.###....
###.....
.#......
"""],
"breadth": ["""
###..###
##....##
#.#..#.#
...**...
...**...
#.#..#.#
##....##
###..###
"""],
"deep_breath": ["""
...dd...
..d**d.#
.d*dd*##
.*d**d##
d*d**d##
.######.
.##..##.
""", """
....#....
....#....
.pp.#.pp.
ppp###ppp
ppp#.#ppp
ppq...qpp
ppq...qpp
pq.....qp
"""],
"shellback": ["""
.######.
#pppppp#
#p####p#
dddddddd
dk*kk*kd
dddddddd
#pppppp#
.######.
"""],
"rampart": ["""
##.##.##
##.##.##
########
dddddddd
##d###d#
dddddddd
d###d###
"""],
"purity": ["""
..dddd..
.d....d.
d######d
dg####gd
dggggggd
dggggggd
.dggggd.
..dddd..
"""],
"kinship": ["""
.##..**.
.##..**.
........
.###***.
####****
####****
####****
"""],
"grudge": ["""
#......#
##....##
.##..##.
.w##.#w.
.ww..ww.
........
..####..
.#....#.
"""],
"ledger": ["""
.........
####.####
#ll#d#ll#
####d####
#ll#d#ll#
####d####
bbbbbb**b
.....****
......**.
"""],
"wellspring": ["""
..**.**..
.*..#..*.
*.*.#.*.*
*...#...*
....#....
sssssssss
.sssssss.
...sss...
""", """
....bb....
..bbbbbb..
.bbbbbbbb.
..b.d..b..
..b.d..b..
..b.#..b..
.ssssssss.
.s******s.
.ssdssdss.
"""],
"slow_burn": ["""
...r....
...**...
..*yy*..
..*yy*..
...g....
..###g..
..###g..
..###g..
.gggggg.
"""],
"trophy": ["""
########
#.####.#
#.#*##.#
.##*###.
..####..
...##...
...dd...
..####..
"""],
}
def seal(name, k):
    tones, acc = WAX[name]; g = grid(S[name][k]); w = max(map(len, g)); h = len(g); ox, oy = 8 - (w + 1) // 2, 8 - (h + 1) // 2
    col = {"#": tones[6], "*": acc, "o": tones[7], **MORE.get(name, {})}
    im = stones.pressed("wax", [], tones); px = im.load(); body = stones.disc("wax"); out = stones.edge(body); rim = stones.edge(body - out); face = body - out - rim
    on = {(ox + x, oy + y): c for y, r in enumerate(g) for x, c in enumerate(r) if c != "."}
    bad = [p for p in on if p not in face | rim]; assert not bad, (name, k + 1, bad)
    for x, y in on:
        if (x + 1, y + 1) in face and (x + 1, y + 1) not in on: px[x + 1, y + 1] = hexc(tones[7])
    for p, c in on.items(): px[p] = hexc(col[c])
    return im
