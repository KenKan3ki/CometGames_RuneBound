"""The Arcane Table's numbers, for arcane_ui.py (the screen) and arcane_show.py (the pictures). One unit is a screen unit; at() lists are top left corners."""
import math
def ring(n, cx, cy, r, s):
    """n slots of size s around (cx, cy), the first on top and on clockwise."""
    return [(round(cx + r * math.sin(2 * math.pi * i / n) - s / 2), round(cy - r * math.cos(2 * math.pi * i / n) - s / 2)) for i in range(n)]
def line(n, x, y, s): return [(x + s * i, y) for i in range(n)]
def seals(n, cx, cy, r, s): return ring({1: 1, 2: 2, 3: 3}[n], cx, cy, r, s)
# TV and computer: the pages side by side. Left: your gear, then the triggers. Right: the circle, then your inventory
TV = dict(size=(400, 240), cell=18, item=16, left=(11, 23, 189, 207), right=(200, 23, 189, 207), title=(30, 8), icon=(10, 4), close=(379, 3), mid_size=26,
          worn=line(4, 16, 36, 18), gear=line(5, 98, 36, 18), heads=((16, 26), (98, 26)), rows=[(14, 61 + 33 * i, 180, 31) for i in range(5)], act=24, name=(34, 5), bead=(34, 17, 9, 11),
          center=(294, 82), radius=40, ring=100, medal=40, head=(204, 27), cost=(385, 27), bar=(218, 136, 76), inv=[(212 + 18 * (k % 9), 208 if k < 9 else 150 + 18 * (k // 9 - 1)) for k in range(36)])
# phone: the circle sits beside the triggers, so your inventory can have slots big enough for a thumb
PHONE = dict(size=(507, 231), cell=26, item=24, left=(9, 21, 246, 201), right=(255, 21, 243, 201), title=(30, 7), icon=(10, 3), close=(485, 2), mid_size=32,
             worn=line(4, 259, 38, 26), gear=line(5, 366, 38, 26), heads=((261, 27), (368, 27)), rows=[(12, 25 + 39 * i, 100, 37) for i in range(5)], act=22, name=(28, 4), bead=(28, 16, 8, 9),
             center=(183, 109), radius=53, ring=128, medal=44, head=(183, 26), cost=(183, 184), bar=(118, 197, 64), inv=[(261 + 26 * (k % 9), 168 if k < 9 else 82 + 26 * (k // 9 - 1)) for k in range(36)], inv_head=(261, 71), centered=True)
