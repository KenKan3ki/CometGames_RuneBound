"""The Bard's drum kit (John: "drums : a kit of drums"): a bass drum, two toms, a hi-hat and a cymbal on stands.
Usage: python3 -I drumkit_art.py out.png"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw, E
import instruments_art  # noqa: F401  (ramps: drumred, skin, silver)
def rows(pts, ch="#"):
    r = [list(E) for _ in range(16)]
    for x, y in pts:
        if 0 <= x < 16 and 0 <= y < 16: r[y][x] = ch
    return ["".join(x) for x in r]
def disc(cx, cy, rad):
    return [(x, y) for x in range(16) for y in range(16) if (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad]
def drumkit():
    return [
        ("silver", rows([(14, y) for y in range(3, 15)] + [(13, 15), (15, 15)] + [(1, y) for y in range(4, 15)] + [(0, 15), (2, 15)])),   # stands
        ("gold", rows([(x, 1) for x in range(12, 16)] + [(13, 0), (14, 0)])),                    # cymbal
        ("gold", rows([(x, 3) for x in range(0, 4)] + [(1, 2), (2, 2)])),                         # hi-hat
        ("drumred", rows(disc(7.5, 11.5, 4.1))),                                                   # bass drum
        ("skin", rows(disc(7.5, 11.5, 2.6))),                                                      # its front head
        ("drumred", rows([(x, y) for x in range(4, 7) for y in range(5, 8)])),                     # left tom
        ("drumred", rows([(x, y) for x in range(9, 12) for y in range(5, 8)])),                    # right tom
        ("skin", rows([(x, 4) for x in range(4, 7)] + [(x, 4) for x in range(9, 12)])),            # tom heads
        (None, rows([(7, 11), (8, 12)], "y")),                                                     # a glint on the bass head
    ]
if __name__ == "__main__":
    draw(drumkit()).save(sys.argv[1])

# ---- More drum kit designs (John 08:09: "give me more models of the drum kit")
from art_icons import R
R.update({"bluekit": ("#0a1430", "#1d3c7a", "#2f5cb0", "#4f86e0", "#9cc0ff")})
def kit_front():
    """A big bass drum seen from the front, one tom on top, a crash cymbal on the right"""
    return [
        ("silver", rows([(14, y) for y in range(4, 15)] + [(13, 15), (15, 15)])),
        ("gold", rows([(x, 3) for x in range(11, 16)] + [(12, 2), (13, 2), (14, 2)])),
        ("drumred", rows(disc(7, 10.5, 5.0))),
        ("skin", rows(disc(7, 10.5, 3.6))),
        ("drumred", rows([(x, y) for x in range(5, 10) for y in range(2, 5)])),
        ("skin", rows([(x, 1) for x in range(5, 10)])),
        ("gold", rows([(6, 10), (7, 10), (8, 10), (6, 11), (7, 11), (8, 11)])),
    ]
def kit_wood():
    """A folk kit for an adventurer: three wooden drums with rope ties, big at the bottom, small on top"""
    def drum(x0, x1, y0, y1):
        body = [(x, y) for x in range(x0, x1 + 1) for y in range(y0 + 1, y1 + 1)]
        head = [(x, y0) for x in range(x0, x1 + 1)]
        h = y1 - y0
        ropes = [(x, y) for x in range(x0 + 1, x1) for y in range(y0 + 2, y1)
                 if (x - x0 + (y - y0)) % (2 * (h - 2) or 2) == 0 or (x - x0 - (y - y0)) % (2 * (h - 2) or 2) == 0]
        return body, head, ropes
    layers = []
    for (x0, x1, y0, y1) in [(1, 14, 9, 15), (2, 7, 3, 8), (9, 13, 5, 8)]:
        body, head, ropes = drum(x0, x1, y0, y1)
        hoop = [(x, y1) for x in range(x0, x1 + 1)] + [(x, y0 + 1) for x in range(x0, x1 + 1)]
        layers += [("planks", rows(body)), ("wood", rows(hoop)), ("skin", rows(head)), (None, rows(ropes, "n"))]
    return layers
def kit_blue():
    """The first kit in blue with silver cymbals"""
    out = []
    for r, m in drumkit():
        out.append(("bluekit" if r == "drumred" else "silver" if r == "gold" else r, m))
    return out
def kit_marching():
    """A snare drum with two crossed sticks and a cymbal, slung on a strap"""
    return [
        ("leather", rows([(1, y) for y in range(2, 9)] + [(14, y) for y in range(2, 9)] + [(x, 1) for x in range(2, 14)])),
        ("drumred", rows([(x, y) for x in range(2, 14) for y in range(9, 14)])),
        ("gold", rows([(x, 8) for x in range(2, 14)] + [(x, 14) for x in range(2, 14)])),
        ("skin", rows([(x, 7) for x in range(3, 13)])),
        (None, rows([(x, y) for x in range(3, 13) for y in range(9, 14) if (x + y) % 3 == 0], "n")),
        ("wood", rows([(4, 2), (5, 3), (6, 4), (7, 5), (11, 2), (10, 3), (9, 4), (8, 5)])),
    ]
MORE = {"front": kit_front, "wood": kit_wood, "blue": kit_blue, "marching": kit_marching}

# ---- Marching snare options (John 08:11: "rn it looks like a radio"). The fix: show the drum as a round drum,
# an oval head on top and a curved bottom (a 3/4 view), with no handle-shaped strap over it.
def ell(cx, cy, rx, ry):
    return [(x, y) for x in range(16) for y in range(16) if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1]
def snare_shell(top, bottom, rx=6.6, ry=2.2, cx=7.5):
    """a cylinder in 3/4 view: everything between the top and bottom ovals"""
    body = set(ell(cx, bottom, rx, ry)) | {(x, y) for x in range(16) for y in range(top, bottom + 1) if abs(x - cx) <= rx}
    return sorted(body), ell(cx, top, rx - 0.6, ry - 0.5)
def sticks_x(y0=0):
    return [(2 + k, y0 + k) for k in range(5)] + [(13 - k, y0 + k) for k in range(5)]
def snare_a():
    """Red snare in 3/4 view, gold rims and lugs, two sticks crossed above it"""
    body, head = snare_shell(6, 12)
    lugs = [(x, y) for x in (3, 6, 9, 12) for y in range(8, 12)]
    return [("drumred", rows(body)),
            ("gold", rows([(x, y) for (x, y) in body if y >= 12 and (x, y + 1) not in body] + [(x, 6) for x in range(1, 15)])),
            ("skin", rows(head)), (None, rows(lugs, "y")),
            ("wood", rows(sticks_x(0)))]
def snare_b():
    """A field drum: the same round snare with rope tension in a zigzag and wooden rims"""
    body, head = snare_shell(6, 12)
    zig = [(x, y) for (x, y) in body if 8 <= y <= 11 and 1 <= x <= 14 and ((x + y) % 4 == 0 or (x - y) % 4 == 0)]
    return [("drumred", rows(body)),
            ("wood", rows([(x, y) for (x, y) in body if y >= 12 and (x, y + 1) not in body] + [(x, 7) for x in range(1, 15)])),
            ("skin", rows(head)), (None, rows(zig, "n")),
            ("wood", rows(sticks_x(0)))]
def snare_c():
    """Seen from above: a round drum head in a gold rim with two sticks crossed over its top"""
    return [("drumred", rows(disc(7.5, 8.5, 6.8))),
            ("gold", rows([p for p in disc(7.5, 8.5, 6.0) if p not in disc(7.5, 8.5, 5.0)])),
            ("skin", rows(disc(7.5, 8.5, 4.8))),
            ("wood", rows([(3 + k, k) for k in range(7)] + [(12 - k, k) for k in range(7)])),
            (None, rows([(7, 10), (8, 11)], "y"))]
SNARES = {"a": snare_a, "b": snare_b, "c": snare_c}
