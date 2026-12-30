"""Other sceptre designs to pick from (John asked for a different model). Usage: python3 -I sceptre_options.py out_dir"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw, E, R, DETAIL
DETAIL["p"] = "#ee5a78"

R.update({"ruby": ("#2a0610", "#8a1430", "#c42048", "#ee5a78", "#ffb8c8"),
          "crystal": ("#16243c", "#6f9ad8", "#a8c8f4", "#dcebff", "#ffffff")})
def cells(pts, ch="#"):
    rows = [list(E) for _ in range(16)]
    for x, y in pts:
        if 0 <= x < 16 and 0 <= y < 16: rows[y][x] = ch
    return ["".join(r) for r in rows]
def band(a, b, ys):
    """the 2-wide diagonal rod: cells with x + y = a or b, for these rows"""
    return [(s - y, y) for y in ys for s in (a, b)]
def rod(top, wrap, ramp="ivory", wrap_ramp="cloth"):
    """ivory rod from row `top` down, a cloth grip, a gold pommel (rod runs along x + y = 15..16)"""
    return [(ramp, cells(band(15, 16, range(top, wrap)))), (wrap_ramp, cells(band(15, 16, range(wrap, wrap + 2)))),
            ("gold", cells(band(15, 16, range(wrap + 2, 15)) + [(1, 15)]))]

# 1. Royal orb: a gold orb with a band of rubies and a small cross on top, gold rings on the rod
ROYAL = [("ivory", cells(band(15, 16, range(8, 13)))),
         ("gold", cells([(8, 8), (9, 8), (8, 7), (5, 10), (6, 10)])),
         ("gold", cells(band(15, 16, range(13, 15)) + [(1, 15)])),
         ("gold", cells([(x, y) for y in range(2, 7) for x in range(9, 14) if (x - 11) ** 2 + (y - 4) ** 2 <= 5])),
         ("gold", cells([(13, 1), (14, 0), (12, 0), (14, 2)])),
         (None, cells([(10, 3), (12, 5)], "p")), (None, cells([(11, 4)], "r"))]
# 2. Winged: a pearl in a gold bezel with two white wings spread across the rod
def mirror(pts):
    """reflect across the rod's axis (the line through the head along x - y): (x, y) -> (15 - y, 15 - x)"""
    return [(15 - y, 15 - x) for x, y in pts]
WING = [(x, y) for y, xs in enumerate([(8, 10), (6, 9), (5, 9), (5, 9), (6, 9), (7, 8)]) for x in range(xs[0], xs[1] + 1)]
WINGED = rod(8, 12) + [
          ("feather", cells(WING + mirror(WING))),
          (None, cells([(6, 2), (7, 3), (8, 4), (7, 1), (8, 2), (9, 3)] + mirror([(6, 2), (7, 3), (8, 4), (7, 1), (8, 2), (9, 3)]), "s")),
          ("gold", cells([(10, 3), (11, 3), (12, 3), (10, 4), (12, 4), (10, 5), (11, 5), (12, 5), (9, 6), (10, 6), (9, 7)])),
          ("pearl", cells([(11, 4)])), (None, cells([(11, 4)], "H"))]
# 3. Holy cross: a gold cross along the rod with a glowing gem where the arms meet
CROSS = rod(9, 12) + [   # tried a cross: on a slanted 16 px rod it reads as an X, so this slot is now a star
         ("gold", cells([(10, 6), (9, 7), (8, 8)])),
         ("gold", cells([(x, y) for x in range(10, 13) for y in range(3, 6)] + [(11, 0), (11, 1), (11, 2), (13, 4), (14, 4), (15, 4),
                         (9, 4), (8, 4), (7, 4), (11, 6), (11, 7)])),
         ("pearl", cells([(11, 4)])), (None, cells([(11, 4)], "H")), (None, cells([(11, 1), (14, 4)], "y"))]
STAR = CROSS
# 4. Crystal: a long glowing crystal set in gold prongs
CRYSTAL = rod(9, 12) + [
         ("crystal", cells([(x, y) for x in range(9, 16) for y in range(0, 8) if 15 <= x + y <= 17 or (x + y == 14 and 3 <= y <= 4)] + [(14, 0), (15, 0)])),
         ("gold", cells([(8, 7), (9, 7), (8, 8), (7, 8), (10, 8), (7, 6)])),
         (None, cells([(13, 2), (12, 3)], "H")), (None, cells([(11, 4)], "h"))]
OPTIONS = {"royal": ROYAL, "star": STAR, "crystal": CRYSTAL}   # the winged one read as a double axe, so it was dropped

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, layers in OPTIONS.items(): draw(layers).save(os.path.join(out, f"sceptre_{k}.png"))
