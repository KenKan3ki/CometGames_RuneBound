"""The scythe at 20x20 (John: "Make it in 20x20"): the same design as the 16x16 and 32x32 drafts. It has an open arch with
the tip level with the heel, a thin blade with a soul-blue edge, a bone collar, a bone side grip and an end cap.
Usage: python3 -I scythe20.py out_dir"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scythe32 import draw_n, cells, interp
N = 20
SNATH = [(x, y) for y in range(6, 19) for x in (19 - y, 20 - y) if 0 < x < N - 1]
# 11:43 John: "It had the same problem as the image i sent": the steel ran on past the collar in a flat stub. Now the
# spine curves down in one arc and ends on the collar's right end, as his green line did; no steel past the collar.
# 11:44 John: "It droops down too low": the tip now ends level with the heel instead of 3 pixels below it.
TOP = [(1, 4.5), (2, 3.6), (3, 2.9), (5, 2), (7, 1.4), (9, 1.1), (11, 1.1), (13, 1.6), (14, 2.4), (15, 3.4), (16, 4.4)]
BOTTOM = [(1, 4.5), (2, 4.4), (3, 4), (5, 3.5), (7, 3.1), (9, 3), (11, 3), (13, 3.4), (14, 3.9), (15, 4.4), (16, 5)]
BLADE = {x: (round(interp(TOP, x)), max(round(interp(TOP, x)), round(interp(BOTTOM, x)))) for x in range(1, 16)}
STEEL = {(x, y): "#" for x, (t, b) in BLADE.items() for y in range(t, b + 1)}
EDGE = [(x, b) for x, (t, b) in BLADE.items() if 2 <= x <= 13 and b > t]
BONE = [(1, 18), (2, 18), (10, 11), (11, 11), (11, 12), (12, 12)]
# 11:47 John circled the collar: the blade's back should come down and wrap round it. The steel now curls down the
# collar's right side and under it into the snath, and the collar sits inside the curl (drawn without an outline, so no
# dark line cuts between steel and bone).
HOOK = [(16, 4), (16, 5), (16, 6), (15, 7), (14, 7)]
STEEL.update({c: "#" for c in HOOK})
COLLAR = [(14, 5), (15, 5), (14, 6), (15, 6)]
from art_icons import R
R["bone_inset"] = ("#0000000",) + tuple(R["bone"][1:])
SCYTHE = [("rosewood", cells(SNATH)), ("steel", STEEL), ("soulglow", cells(EDGE)), ("bone", cells(BONE)),
          ("bone_inset", cells(COLLAR))]
def scythe(): return draw_n(SCYTHE, N)
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); scythe().save(os.path.join(out, "scythe20.png")); print("ok")
