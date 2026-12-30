"""The scythe at 22x22, redesigned around how a scythe cuts (John: "I cant cut a mob from the inside with this scythe.
Think of it that way and redesign it 22x22").
A scythe cuts on the pull: the cutting edge is the INSIDE of a crescent blade that curves round toward the wielder,
so there must be a wide open mouth between the blade and the handle for a mob to be caught in. So:
  - the blade is a crescent (an arc of a ring), not a dome: its inner edge curves the same way as its back,
  - the soul-blue cutting edge is that inner curve, and the tip hooks down toward the inside,
  - the handle is steeper than 45 degrees, so the mouth under the blade stays wide open (John found the curled-in
    Reaper "tight and closed", and the domes "droop down too low").
Usage: python3 -I scythe22.py out_dir"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scythe32 import draw_n, cells
from art_icons import R
N = 22
R["bone_inset"] = ("#0000000",) + tuple(R["bone"][1:])

# the snath: a 2-pixel line from the end cap at (5, 21) up to the collar at (16, 5), steeper than 45 degrees
def snath_x(y): return 16 - (y - 5) * 11 / 16
SNATH = [(x, y) for y in range(5, 22) for x in (round(snath_x(y)), round(snath_x(y)) + 1)]
# the blade: part of a ring centred below and left of the heel. Angles in degrees, 0 = right, 90 = up.
CX, CY, RO = 9.5, 12.5, 10.8          # centre and outer radius (the back of the blade)
A0, A1 = 52, 158                       # heel angle (at the collar) and tip angle (the point, low on the left)
def width(a): return 4.3 - 3.3 * ((a - A0) / (A1 - A0)) ** 1.4       # 4.3 px at the heel down to 1 at the tip
BLADE, EDGE = set(), set()
for y in range(N):
    for x in range(N):
        dx, dy = x + 0.5 - CX, CY - (y + 0.5); r = math.hypot(dx, dy); a = math.degrees(math.atan2(dy, dx))
        if A0 <= a <= A1 and RO - width(a) <= r <= RO:
            BLADE.add((x, y))
            if r < RO - width(a) + 1.0 and a < A1 - 4: EDGE.add((x, y))
# 12:09 John: "look at the daggers and tell me whats wrong with the scythes". Two things the daggers have that the
# scythes didn't: (1) a bright highlight line running down the blade, so it reads as polished metal, not a flat
# shape; (2) the fittings (guard and pommel there; collar, side grip and end cap here) in the tier's material too.
SHINE = {(x, y) for (x, y) in BLADE if (x, y) not in EDGE
         and 0.9 <= RO - math.hypot(x + 0.5 - CX, CY - (y + 0.5)) < 1.9
         and A0 + 6 <= math.degrees(math.atan2(CY - (y + 0.5), x + 0.5 - CX)) <= A1 - 8}
COLLAR = [(15, 4), (16, 4), (17, 4), (15, 5), (16, 5), (17, 5)]
NIB = [(13, 12), (14, 12), (14, 13), (15, 13)]                        # the side grip, sticking out to the right
CAP = [(x, y) for x, y in SNATH if y >= 20]
R["witherglow"] = ("#0000000", "#4a1f6e", "#7a3fae", "#a873d8", "#d8b8f6")   # a glow, no outline
R["steel_inset"] = ("#0000000",) + tuple(R["steel"][1:])
# 12:05 John: "Make it material tiers" (he first said kinds with perks, then changed it). Like the dagger tiers: the blade
# takes the tier's material; the soul-blue cutting edge, the bone collar and the rosewood snath mark it as the
# Necromancer's in every tier. Netherite gets a pale edge so the dark blade still shows its edge.
KINDS = {   # tier: blade, (unused edge), fittings (collar, side grip, end cap), as the dagger tiers' guard and pommel
    "wooden": ("planks", None, "wood"),
    "stone": ("stone", None, "stone"),
    "copper": ("copper", None, "copper"),
    "plain": ("steel", None, "gold"),        # iron: gold fittings, like the approved iron dagger
    "golden": ("gold", None, "gold"),
    "diamond": ("diamond", None, "diamond"),
    "netherite": ("netherite", None, "netherite"),
}
def band(x, y):
    dx, dy = x + 0.5 - CX, CY - (y + 0.5)
    d, a = RO - math.hypot(dx, dy), math.degrees(math.atan2(dy, dx)); w = width(a)
    if w < 2.2: return "L" if d < w - 0.8 else "M"       # the thin tip: two clean tones
    if d >= w - 1: return "D"                             # the cutting edge
    if d < 1: return "L"                                  # the back
    if d < 2: return "H"                                  # the shine line
    return "M"
def bands():
    """Clean, unbroken bands: down each column across the top of the arch (back light, shine, middle, dark edge),
    and along each row where the blade turns down at the tip (outside light, shine, inside dark)."""
    out = {}
    for x in {c[0] for c in BLADE}:
        col = sorted(y for (cx, y) in BLADE if cx == x)
        if x <= 3: continue
        for i, y in enumerate(col):
            n = len(col)
            out[(x, y)] = "L" if i == 0 else ("D" if i == n - 1 and n >= 4 else ("H" if i == 1 else "M"))
    for y in {c[1] for (c) in BLADE if c[0] <= 3}:
        row = sorted(x for (x, cy) in BLADE if cy == y and x <= 3)
        for i, x in enumerate(row):
            n = len(row)
            out[(x, y)] = "L" if i == 0 else ("D" if i == n - 1 and n >= 3 else "H")
    return out
def layers(kind="plain"):
    blade, edge, collar = KINDS[kind]
    # 12:07 John: "Remove the blue line it looks weird": no glowing edge; the blade is its tier's material all through
    # 12:11 John: "they still feel a bit dirty/unpolished blade texture wise". The open-side shading speckled the
    # curve (every step of the arc lit or darkened a pixel). Shade in bands along the curve instead, like the
    # dagger's straight blade: light back edge, a bright shine line, clean middle, dark cutting edge.
    blade_cells = bands()
    inset = collar + "_inset"
    R[inset] = ("#0000000",) + tuple(R[collar][1:])
    return [("rosewood", cells(SNATH)), (collar, cells(CAP + NIB)), (blade, blade_cells), (inset, cells(COLLAR))]
SCYTHE = layers()
def scythe(kind="plain"): return draw_n(layers(kind), N)
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); scythe().save(os.path.join(out, "scythe22.png")); print("ok")
