"""The 22x22 crescent scythe John liked ("Thats looks good, keep it in memory, try it in 20x20"), scaled to 20x20.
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
N = 20
R["bone_inset"] = ("#0000000",) + tuple(R["bone"][1:])

# the snath: a 2-pixel line from the end cap at (5, 21) up to the collar at (16, 5), steeper than 45 degrees
def snath_x(y): return 15 - (y - 5) * 10 / 15
SNATH = [(x, y) for y in range(5, 20) for x in (round(snath_x(y)), round(snath_x(y)) + 1)]
# the blade: part of a ring centred below and left of the heel. Angles in degrees, 0 = right, 90 = up.
CX, CY, RO = 8.6, 11.4, 9.8          # centre and outer radius (the back of the blade)
A0, A1 = 52, 166                       # heel angle (at the collar) and tip angle (the point, low on the left)
def width(a): return 3.9 - 2.9 * ((a - A0) / (A1 - A0)) ** 1.4       # 4.3 px at the heel down to 1 at the tip
BLADE, EDGE = set(), set()
for y in range(N):
    for x in range(N):
        dx, dy = x + 0.5 - CX, CY - (y + 0.5); r = math.hypot(dx, dy); a = math.degrees(math.atan2(dy, dx))
        if A0 <= a <= A1 and RO - width(a) <= r <= RO:
            BLADE.add((x, y))
            if r < RO - width(a) + 1.0 and a < A1 - 4: EDGE.add((x, y))
COLLAR = [(14, 4), (15, 4), (16, 4), (14, 5), (15, 5), (16, 5)]
NIB = [(13, 11), (14, 11), (14, 12)]                        # the side grip, sticking out to the right
CAP = [(x, y) for x, y in SNATH if y >= 18]
SCYTHE = [("rosewood", cells(SNATH)), ("bone", cells(CAP + NIB)), ("steel", cells(BLADE)), ("soulglow", cells(EDGE)),
          ("bone_inset", cells(COLLAR))]
def scythe(): return draw_n(SCYTHE, N)
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); scythe().save(os.path.join(out, "scythe20c.png")); print("ok")
