"""The Bard's instruments (0.11.0): guitar, flute, war drum, harp, war horn. Slanted ones are laid out along the
rod axis like the sceptre (t = x - y up the neck, s = x + y - 14.5 across). Usage: python3 -I instruments_art.py out_dir"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw, E, R, DETAIL
from sceptre_crystal import region, AX

R.update({
    "spruce": ("#2a1a0c", "#7a5230", "#a87444", "#cf9a5e", "#e8bf84"),   # guitar top
    "rosewood": ("#170c08", "#3d2016", "#57301f", "#73432c", "#8f5a3b"),  # necks, heads
    "silver": ("#1a1c22", "#7a828e", "#a9b1bc", "#d4dae2", "#f6f8fb"),
    "drumred": ("#2a0808", "#7a1a16", "#a82a22", "#cf4436", "#ef7a64"),
    "skin": ("#2a2218", "#b8a682", "#d8c8a4", "#efe4c8", "#fff8e8"),
    "horn": ("#2a2014", "#9c8460", "#c4aa80", "#e2cfa6", "#f6ead0"),
})
DETAIL.update({"k": "#1f1a1d", "s": "#9aa6b2", "w": "#ffffff", "n": "#e8e2d0", "o": "#241510"})

def guitar():
    def body(s, t):   # a lower bout, a waist and an upper bout
        if -12 <= t <= -6: return abs(s) <= 4.2 - max(0, abs(t + 9) - 1.5) * 0.9
        if -5 <= t <= -1: return abs(s) <= 3.2 - max(0, abs(t + 3) - 0.5) * 0.8
        return False
    return [
        ("spruce", region(body)),
        ("rosewood", region(lambda s, t: abs(s) <= 0.5 and 0 <= t <= 9)),
        ("rosewood", region(lambda s, t: abs(s) <= 1.5 and 10 <= t <= 12)),
        (None, [r.replace("#", "k") for r in region(lambda s, t: abs(s) <= 0.5 and -5 <= t <= -4)]),     # sound hole
        (None, [r.replace("#", "o") for r in region(lambda s, t: abs(s) <= 2.5 and t == -10)]),          # bridge
        (None, [r.replace("#", "y") for r in region(lambda s, t: abs(s) == 1.5 and t in (10, 12))]),     # tuning pegs
    ]

def flute():
    return [
        ("silver", region(lambda s, t: abs(s) <= 0.5 and -12 <= t <= 12)),
        ("gold", region(lambda s, t: abs(s) <= 0.5 and (t in (-12, -11) or t == 12))),
        (None, [r.replace("#", "k") for r in region(lambda s, t: s == -0.5 and t in (-6, -3, 0, 3, 6))]),   # finger holes
        (None, [r.replace("#", "k") for r in region(lambda s, t: s == -0.5 and t == 10)]),                  # mouth hole
    ]

def drum():
    return [
        ("drumred", ["................", "................", "................", "................", "...##########...",
                     "..############..", "..############..", "..############..", "..############..", "..############..",
                     "..############..", "..############..", "...##########...", E, E, E]),
        ("gold", [E, E, E, E, E, "..############..", E, E, E, E, E, "..############..", E, E, E, E]),
        ("skin", [E, E, "....########....", "...##########...", "....########....", E, E, E, E, E, E, E, E, E, E, E]),
        (None, [E, E, E, E, E, E, "...n...n...n....", "....n.n.n.n.n...", ".....n...n...n..", E, E, E, E, E, E, E]),
    ]

def harp():
    frame = set()
    for y in range(2, 15): frame.add((3, y))                                  # front pillar
    for x in range(3, 14):                                                    # curved neck along the top
        frame.add((x, round(2 + 2.2 * math.sin((x - 3) / 10 * math.pi) * -0.6 + (x - 3) * 0.25)))
    for k in range(0, 11): frame.add((13 - k, 5 + k) if 5 + k <= 14 else (13 - k, 14))   # soundboard
    for x in range(3, 14): frame.add((x, 14)) if x <= 4 else None
    rows = [list(E) for _ in range(16)]
    for x, y in frame: rows[y][x] = "#"
    strings = [list(E) for _ in range(16)]
    for x in (5, 7, 9, 11):
        top = min(y for (fx, y) in frame if fx == x) + 1
        bot = max(y for (fx, y) in frame if fx == x and y > top) - 1 if any(fx == x and y > top for (fx, y) in frame) else 13
        for y in range(top, bot + 1): strings[y][x] = "n"
    return [("gold", ["".join(r) for r in rows]), (None, ["".join(r) for r in strings])]

def horn():
    # a curved war horn: mouthpiece at the bottom left, the body sweeps right and up to a wide gold bell at the top
    body = [E, E, E, "..........####..", "..........####..", "...........###..", "...........###..", "...........###..",
            "..........###...", ".........####...", ".......#####....", "..#######.......", "..#####.........", E, E, E]
    return [
        ("horn", body),
        ("gold", [E, ".........######.", ".........######.", E, E, E, E, E, E, ".........####...", E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, E, E, ".##.............", ".##.............", E, E, E]),
        ("leather", [E, E, E, E, E, E, E, E, E, E, E, E, E, "....#...........", ".....######.....", E]),
        (None, [E, ".........kkkkkk.", E, E, E, E, E, E, E, E, E, E, E, E, E, E]),
    ]

INSTR = {"guitar": guitar(), "flute": flute(), "drum": drum(), "harp": harp(), "horn": horn()}
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, layers in INSTR.items(): draw(layers).save(os.path.join(out, f"{k}.png"))
