"""Two new designs for each Bard instrument (John: "make different models for each"). Usage: python3 -I instruments_options.py out_dir"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw, E, R, DETAIL
from sceptre_crystal import region
import instruments_art  # noqa: F401  (its ramps: spruce, rosewood, silver, drumred, skin, horn)
R.update({"bamboo": ("#1e2a0e", "#6a8a2c", "#8fb040", "#b8d460", "#e0f090"),
          "banner": ("#1a0808", "#7a1a16", "#a82a22", "#cf4436", "#ef7a64")})
def rows(pts, ch="#"):
    r = [list(E) for _ in range(16)]
    for x, y in pts:
        if 0 <= x < 16 and 0 <= y < 16: r[y][x] = ch
    return ["".join(x) for x in r]
def det(test, ch): return (None, [r.replace("#", ch) for r in region(test)])

# ---- Guitar A: a banjo, a round drum body with a gold rim and a long neck
def guitar_a():
    rim = lambda s, t: (s * s + (t + 8) ** 2) <= 4.6 ** 2 and -13 <= t <= -3
    face = lambda s, t: (s * s + (t + 8) ** 2) <= 3.2 ** 2
    return [("gold", region(rim)), ("skin", region(face)),
            ("rosewood", region(lambda s, t: abs(s) <= 0.5 and -3 <= t <= 10)),
            ("rosewood", region(lambda s, t: abs(s) <= 1.5 and 11 <= t <= 13)),
            det(lambda s, t: abs(s) <= 1.5 and t == -10, "o"),
            det(lambda s, t: abs(s) == 1.5 and t in (11, 13), "y")]
# ---- Guitar B: a lute, a round pear-shaped body and a pegbox bent back
def guitar_b():
    def body(s, t):
        if -13 <= t <= -1: return abs(s) <= 4.6 * (1 - ((t + 8) / 7.5) ** 2) ** 0.5 if abs(t + 8) <= 7.5 else False
        return False
    return [("planks", region(body)),
            ("rosewood", region(lambda s, t: abs(s) <= 0.5 and 0 <= t <= 8)),
            ("rosewood", rows([(12, 1), (13, 1), (13, 2), (14, 2), (14, 3), (15, 3)])),
            det(lambda s, t: abs(s) <= 0.5 and -6 <= t <= -5, "k"),
            det(lambda s, t: abs(s) <= 1.5 and t == -11, "o")]
# ---- Flute A: an ocarina, a round clay flute with finger holes and a mouthpiece
def flute_a():
    body = [E, E, E, E, ".....######.....", "...##########...", "..############..", ".##############.", ".##############.",
            "..############..", "...##########...", ".....######.....", E, E, E, E]
    return [("copper", body), ("copper", [E, E, E, E, E, E, E, E, "..............##", ".............###", E, E, E, E, E, E]),
            (None, [E, E, E, E, E, E, "....k...k...k...", ".......k...k....", E, "......k.........", E, E, E, E, E, E])]
# ---- Flute B: a pan flute, bamboo pipes from long to short, tied with a red band
def flute_b():
    pipes = []
    for i, h in enumerate([11, 10, 9, 8, 7, 6]):
        x = 2 + i * 2
        pipes += [(x, y) for y in range(3, 3 + h)]
    return [("bamboo", rows(pipes)),
            ("banner", rows([(x, 5) for x in range(2, 13)] + [(x, 6) for x in range(2, 13)])),
            (None, rows([(2 + i * 2, 3) for i in range(6)], "k"))]
# ---- War Drum A: a tall goblet hand drum
def drum_a():
    return [("planks", [E, E, E, "....########....", "...##########...", "...##########...", "....########....",
                        ".....######.....", "......####......", "......####......", ".....######.....", "....########....",
                        "....########....", "....########....", E, E]),
            ("skin", [E, E, "....########....", "...##########...", "....########....", E, E, E, E, E, E, E, E, E, E, E]),
            (None, [E, E, E, E, E, "...n.n.n.n.n....", "....n.n.n.n.....", E, E, E, E, "....nnnnnnnn....", E, E, E, E])]
# ---- War Drum B: the red war drum with two sticks crossed above it
def drum_b():
    base = instruments_art.drum()
    sticks = [("wood", rows([(3, 0), (4, 1), (5, 2), (12, 0), (11, 1), (10, 2)]))]
    shifted = [(r, ([E, E] + m[:-2]) if r else ([E, E] + m[:-2])) for r, m in base]
    return shifted + sticks
# ---- Harp A: a lyre, two curved gold arms, a crossbar and strings
def harp_a():
    arms = [(3, 2), (3, 3), (4, 4), (4, 5), (4, 6), (5, 7), (5, 8), (5, 9), (5, 10), (6, 11),
            (12, 2), (12, 3), (11, 4), (11, 5), (11, 6), (10, 7), (10, 8), (10, 9), (10, 10), (9, 11)]
    return [("gold", rows(arms + [(x, 3) for x in range(4, 12)] + [(x, 12) for x in range(5, 11)] + [(x, 13) for x in range(6, 10)])),
            (None, rows([(x, y) for x in (6, 9) for y in range(5, 12)], "n"))]
# ---- Harp B: a tall harp with a curved neck and a carved pillar
def harp_b():
    frame = [(3, y) for y in range(3, 15)] + [(4, 14), (5, 14)]
    neck = [(3, 2), (4, 2), (5, 1), (6, 1), (7, 1), (8, 2), (9, 2), (10, 3), (11, 3), (12, 4), (13, 4)]
    board = [(13, 5), (12, 6), (12, 7), (11, 8), (10, 9), (9, 10), (8, 11), (7, 12), (6, 13), (5, 13)]
    strings = []
    for x in range(5, 13, 2):
        top = max(y for (fx, y) in neck if fx == x) + 1 if any(fx == x for fx, _ in neck) else 3
        bot = min(y for (fx, y) in board if fx == x) - 1 if any(fx == x for fx, _ in board) else 12
        strings += [(x, y) for y in range(top, bot + 1)]
    return [("rosewood", rows(frame)), ("gold", rows(neck + board)), (None, rows(strings, "n")),
            (None, rows([(3, 6), (3, 10)], "y"))]
# ---- War Horn A: a curved hunting horn with a leather strap
def horn_a():
    def c(t): return 0.05 * (t - 2) ** 2 - 3.2
    def w(t): return 0.5 + max(0, t + 10) * 0.12
    inside = lambda s, t: -11 <= t <= 10 and abs(s - c(t)) <= w(t)
    return [("horn", region(inside)),
            ("gold", region(lambda s, t: inside(s, t) and (t >= 9 or t <= -10 or t in (-3, 3)))),
            ("leather", rows([(3, 13), (4, 14), (5, 14), (6, 14), (7, 14), (8, 14), (9, 13), (10, 12), (11, 11)]))]
# ---- War Horn B: a long straight herald's horn with a hanging banner
def horn_b():
    return [("banner", [E, E, E, E, E, E, E, "......######....", ".......######...", "........#####...", ".........####...",
                        ".........##.##..", E, E, E, E]),
            ("gold", region(lambda s, t: abs(s) <= 0.5 and -12 <= t <= 7)),
            ("gold", region(lambda s, t: 8 <= t <= 12 and abs(s) <= 0.5 + (t - 8) * 0.5)),
            (None, [r.replace("#", "k") for r in region(lambda s, t: t == 12 and abs(s) <= 1.5)])]

OPTIONS = {"guitar": (guitar_a, guitar_b), "flute": (flute_a, flute_b), "drum": (drum_a, drum_b), "harp": (harp_a, harp_b), "horn": (horn_b, horn_a)}
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, (a, b) in OPTIONS.items():
        draw(a()).save(os.path.join(out, f"{k}_a.png")); draw(b()).save(os.path.join(out, f"{k}_b.png"))
