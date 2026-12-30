"""The crystal sceptre John picked, redrawn centred on the rod and seated in a gold cup with prongs.
Shapes are laid out along the rod: t = x - y runs up the rod to the tip, s = x + y runs across it (axis s = 14.5).
Usage: python3 -I sceptre_crystal.py out.png"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw, E, R, DETAIL
R.setdefault("crystal", ("#16243c", "#6f9ad8", "#a8c8f4", "#dcebff", "#ffffff"))
R.update({
    "amethyst": ("#1e0f33", "#7a4bc0", "#a77ee0", "#d2b8f6", "#f6eeff"),
    "sunstone": ("#3a2606", "#e0b860", "#fbe7a4", "#fff8dc", "#ffffff"),
    "soul": ("#0a2628", "#2a9a9a", "#58d2cc", "#a4f2ea", "#ecfffc"),
    "prismarine": ("#0e2a26", "#3a8a78", "#5cb39e", "#8fdcc4", "#d6fff1"),
    "prismarine_dark": ("#0b1f1d", "#2b5c55", "#3d7a70", "#52998b", "#74b8a8"),
})
# Each sceptre kind: crystal, cup and prongs, rod, grip, pommel
KINDS = {
    "sceptre": ("crystal", "gold", "ivory", "cloth", "gold"),
    "sceptre_amethyst": ("amethyst", "gold", "ivory", "smoke", "gold"),
    "sceptre_golden": ("sunstone", "gold", "gold", "heart", "gold"),
    "sceptre_bone": ("soul", "bone", "bone", "leather", "bone"),
    "sceptre_prismarine": ("prismarine", "gold", "ivory", "prismarine_dark", "gold"),
}
AX = 14.5
def region(test):
    rows = [list(E) for _ in range(16)]
    for y in range(16):
        for x in range(16):
            if test(x + y - AX, x - y): rows[y][x] = "#"
    return ["".join(r) for r in rows]
def half(t, base, tip, wide=3.0):
    """half width of the crystal at t: narrow at the base, widest in the middle, a point at the tip"""
    if t < base or t > tip: return -1
    rise, fall = base + 3, tip - 4
    if t < rise: return 1.5 + (t - base) * (wide - 1.5) / 3
    if t <= fall: return wide
    return wide - (t - fall) * (wide - 0.5) / 4
def build(kind="sceptre", base=2, tip=12):
    crystal, cup, rod, grip, pommel = KINDS[kind]
    return [
        (rod, region(lambda s, t: abs(s) <= 0.5 and -6 <= t < base - 2)),
        (grip, region(lambda s, t: abs(s) <= 0.5 and -10 <= t < -6)),
        (pommel, region(lambda s, t: abs(s) <= 0.5 and -14 <= t < -10)),
        (crystal, region(lambda s, t: abs(s) <= half(t, base, tip))),
        (cup, region(lambda s, t: (base - 2 <= t <= base - 1 and abs(s) <= 2.5) or (base <= t <= base + 2 and 2.5 <= abs(s) <= 3.5))),
        (None, [r.replace("#", "H") for r in region(lambda s, t: s == -1.5 and base + 3 <= t <= tip - 3)]),
    ]
if __name__ == "__main__":
    draw(build()).save(sys.argv[1])
