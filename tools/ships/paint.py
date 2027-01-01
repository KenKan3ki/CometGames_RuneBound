"""The painter for every rune machine, look B, "guild colors": what each material looks like, pixel by pixel. looks(name) gives the two functions Ship.paint wants.
Detail comes from how things are made (planks, bark, rivets, rope, facets), not from noise. Each machine has one dye, only on its cloth, its seats and a few rope wraps."""
import math
from model import INKS, LIT, SIGNS, WOKEN, place
from kit import GLOW, LIGHT, noise, pick, rgb

R = {"beam": ["#1f150b", "#341f14", "#45291c", "#5c3a22", "#74502f"], "plank": ["#36210f", "#553620", "#6d482a", "#845b36", "#9d7346"], "iron": ["#17191f", "#2a2d36", "#44474f", "#55575f", "#7f828b"],
     "brass": ["#5a3410", "#7f5419", "#a87428", "#c9953a", "#e2b653", "#ffe282"], "stone": ["#383b3d", "#4a4d4e", "#5c5f5f", "#707370", "#858881"],
     "cloth": ["#96703f", "#c39a5e", "#dbb87c", "#ecd3a0", "#f8e8c4"], "crystal": ["#4b2a86", "#6b3bb0", "#8a4fd0", "#b17df0", "#d7b2ff", "#f7ecff"]}
DYES = {"rune_plane": ["#1a3328", "#28503b", "#3a6e4e", "#568e66", "#7fb088"], "rune_airship": ["#3d1216", "#611c20", "#85292a", "#a8433a", "#c96a55"],
        "rune_raft": ["#14293f", "#1f4060", "#2f5b82", "#4a7ba3", "#77a3c4"], "rune_sling": ["#2c1428", "#4a2242", "#6b355d", "#8b4f78", "#b07a9b"],
        "rune_lift": ["#4a1d0e", "#7a3314", "#a94c1c", "#cf6c2e", "#e8975a"], "rune_drill": ["#2c3a12", "#47591a", "#667f24", "#8ba636", "#b3c866"], "rune_rail_cart": ["#0f3336", "#175054", "#237377", "#3f989a", "#74c0bd"]}
WRAPS = {("rune_plane", (7, 6, 14)): (6, 10), ("rune_airship", (3, 36, 3)): (13, 17), ("rune_airship", (3, 13, 4)): (5, 9), ("rune_sling", (3, 3, 24)): (6, 10), ("rune_lift", (4, 38, 4)): (18, 23), ("rune_lift", (32, 2, 2)): (13, 19), ("rune_rail_cart", (2, 12, 2)): (4, 8)}   # rope round a beam, from and to along it, by the size of the beam
NAIL = "#4a382a"
def chance(*k): return noise(7.3, 14.6, 1, ":".join(map(str, k)))

def looks(machine):
    dye = DYES[machine]
    def rope(turn, c, wide, lit): return pick(dye, (.46 if turn % 2 else .78 if machine == "rune_sling" else .66) + lit + (.14 if c == 0 else -.16 if c == wide - 1 else 0))      # one band a turn, light and dark by turns
    def shader(m, glow):
        def wood(key, f, x, y, w, h):
            box = m.cubes[key]; s = tuple(box["s"]); L = max(range(3), key=lambda i: s[i]); L = L if L != 1 or min(s) < 7 else (0 if s[0] > s[2] else 2)           # the boards of a hull lie flat
            P = place(box, f, x, y); lit = LIGHT[f] * .8; deck = s == (32, 3, 16)
            if box["bone"] == "helm": return pick(R["beam"], .2) if f in ("north", "south") and math.hypot(P[0], P[1] - 30) < 2.2 else pick(R["plank"], .85 + lit)           # a light rim round a dark middle: the pilot looks straight at it
            ax = {"up": (0, 2), "down": (0, 2), "north": (0, 1), "south": (0, 1), "east": (2, 1), "west": (2, 1)}[f]
            if L not in ax and max(w, h) < 8:                         # sawn across: rings, and bark round them
                d = min(x, y, w - 1 - x, h - 1 - y)
                return pick(R["beam"], .22 + lit) if d == 0 and min(w, h) > 3 else pick(R["plank"], (.75 if d % 2 else .48) + lit)
            a, c, n, wide = (x, y, w, h) if ax[0] == L or L not in ax else (y, x, h, w)
            if machine == "rune_raft" and s[:2] == (7, 7): g = noise(a / 5, c * 2.3, 1, key + f); return pick(R["beam"], .44 + lit + (.30 if g > .72 else .0 if g > .34 else -.26) + (.10 if c == 1 else -.12 if c == wide - 1 else 0))     # bark
            lo, hi = WRAPS.get((machine, s), (0, 0)); al = math.floor(P[L] - box["o"][L])
            if lo <= al < hi: return rope(al - lo, c, wide, lit)
            if s == (18, 3, 38) and (f not in ("up", "down") or f == "up" and min(x, y, w - 1 - x, h - 1 - y) == 0): return pick(R["plank"], .20 if c == wide - 1 and f != "up" else .36 + LIGHT["east"])           # the sill of the cart
            g = noise(a / 7, c * 2.1, 1, key); grain = .15 if g > .68 else -.14 if g < .30 else 0
            if sorted(s)[1] < 8 or wide < 7:                          # a beam, or the edge of a board: one wood for the whole box
                return pick(R["beam" if sorted(s)[1] < 8 else "plank"], .50 + lit + (.18 if c == 0 else -.20 if c == wide - 1 and wide > 2 else 0) + grain)
            if f in ("up", "down"): rows = max(2, round(wide / 4.6)); r = int(c * rows / wide); top = math.ceil(r * wide / rows); deep = math.ceil((r + 1) * wide / rows) - top; i = c - top
            else: r = math.floor(P[1] / 5); deep = 5; i = 4 - math.floor(P[1]) % 5                                  # the boards of a hull run on from box to box
            cut = int(6 + chance(key, f, r) * max(1, n - 12)) if n > 17 else -9
            if i == deep - 1 and (c < wide - 1 or deck): return pick(R["plank"], .25 + lit * .4)          # the gap between two boards
            if a == cut: return pick(R["plank"], .05)
            if a == cut + 2 and i == (deep - 1) // 2: return rgb(NAIL)    # one nail at a joint
            calm = 1 if f in ("up", "down") else .5; grain = grain if calm == 1 else .2 if g > .76 else -.2 if g < .2 else 0                     # the steps of a bow break the rows often enough
            return pick(R["plank"], .42 + .24 * calm * chance(r, "p") + lit + calm * (.14 if i == 0 else 0) + grain)
        def paint(mat, key, f, x, y, w, h):
            lit, edge = LIGHT[f], min(x, y, w - 1 - x, h - 1 - y); tl, br = x == 0 or y == 0, x == w - 1 or y == h - 1; corner = min(x, w - 1 - x) == 1 and min(y, h - 1 - y) == 1
            if mat == "chest":
                if f == "up" and edge > 0: return pick(R["beam"], .02 + .2 * (y == 1))
                mat = "wood"
            if mat == "wood": return wood(key, f, x, y, w, h)
            if mat == "crystal":                                      # tall facets with one sharp bright edge, darker toward the foot; only the edges go nearly white
                if f in ("up", "down"): v = .80 if x + y < (w + h) / 2 else .58
                else:
                    u = (x + .5) / w + .10 * math.sin(y * .9 + len(key)); v = (.56 if u < .36 else .38 if u < .72 else .20) - .16 * (y / max(1, h)) + (.30 if x == 0 or (x == int(w * .36) and w > 3 and y < h * .7) else 0) + (.10 if y == 0 else 0)
                return pick(R["crystal"][1:] if glow else R["crystal"][:4], v + (.04 if glow else -.02)) + ((GLOW,) if glow else ())
            calm = .6
            if ":" in mat:                                            # a dressed stone: a smooth rim, a slightly sunk field, and the sign cut into it
                name, face = mat.split(":"); size = 2 if name[-1] == "2" else 1; sign = SIGNS[name[:4]]
                if f == face or face == "out" and f in ("east", "west"):
                    a, b, W, H = (x, h - 1 - y, w, h) if f == "up" and name[:4] == "lift" else (y, x, h, w) if f == "up" else (x, h - 1 - y, w, h) if f == "down" else (x, y, w, h)
                    at = lambda a, b: (lambda q, r: sign[r][q] if 0 <= q < 7 and 0 <= r < 7 else ".")((a - (W - 7 * size) // 2) // size, (b - (H - 7 * size) // 2) // size); ink, on = at(a, b), glow == LIT or glow == WOKEN and name[:4] in ("push", "turn")
                    assert (W - 7 * size) % 2 == (H - 7 * size) % 2 == 0, (key, W, H)
                    if ink != ".": return rgb(INKS[ink]) + (GLOW,) if on else rgb("#26282b")
                    if min(w, h) < 7 * size + 4 and edge == 0: return pick(R["iron"], .75 if tl else .25)                # no room for a sunk field: an iron frame
                    if at(a, b + 1) != ".": return pick(R["stone"], .08)
                    if at(a, b - 1) != ".": return pick(R["stone"], 1)
                    if edge == 1 and min(w, h) >= 7 * size + 4: return pick(R["stone"], .18 if x == 1 or y == 1 else .78)
                    calm = .35                                         # quiet round the sign, so it reads
                mat = "stone"
            if mat == "stone":                                        # soft patches, long and low, and a chip out of the rim here and there
                n = noise(x / 4.5, y * 2.3, 1, key + f) - .5; rim = 0 if chance(key, f, x // 2, y // 2, "chip") > .92 else .22 if tl else -.22 if br else 0
                return pick(R["stone"], .48 + lit * .9 + calm * n + rim)
            if mat == "iron":                                         # a forged plate: a bright bevel, a calm face, a rivet in each corner or along a strap
                a, c, n, wide = (x, y, w, h) if w >= h else (y, x, h, w)
                s = tuple(m.cubes[key]["s"]); lo, hi = WRAPS.get((machine, s), (0, 0)); al = math.floor(place(m.cubes[key], f, x, y)[1] - m.cubes[key]["o"][1])
                if lo <= al < hi and f not in ("up", "down"): return rope(al - lo, x, w, lit)
                if s == (3, 7, 7) and f in ("east", "west"):          # a wheel: cut corners, a rim, four spokes
                    far = abs(x - 3) + abs(y - 3); return pick(R["iron"], .25 if far > 4 else (.62 if x + y < 6 else .42) if abs(x - 3) == abs(y - 3) == 2 else .62 + .25 * tl - .12 * br if edge == 0 else .62 if x == 3 or y == 3 else .22)
                if s == (32, 4, 32) and f == "up" and edge == 0: return pick(R["iron"], .40)
                if f == "down" and (min(w, h) > 20 or s == (6, 8, 8)): lit *= .2
                if min(w, h) > 20:      # a big one is four plates
                    u, v = x % (w / 2), y % (h / 2); near = min(u, w / 2 - 1 - u), min(v, h / 2 - 1 - v); corner = all(.5 <= k < 1.6 for k in near); tl, br = min(u, v) < 1, max(u - w / 2, v - h / 2) >= -1
                if min(w, h) >= 7 and corner or f != "up" and wide in (3, 4) and n > 11 and c == 1 and a % 8 == 3 or w == h == 5 and x == y == 2: return pick(R["iron"], 1)
                return pick(R["iron"], .46 + lit * .9 + ((.27 if x == 0 or y == 0 else .08) if tl else (-.12 if wide == 2 else -.26) if br else 0))
            if mat == "brass": return pick(R["brass"], 1 if x == y == 0 and f in ("up", "north") else .58 + lit * .5 + (.20 if tl else -.20 if br else 0))
            if mat == "rope": return pick(dye, (.66 if (y + "nesw".find(f[0])) % 4 < 2 else .46) + lit)                  # a hanging cord: its two strands wind round it
            s = m.cubes[key]["s"]                                     # leather: a lashing, a cushion with a soft middle, or a grip
            if tuple(s) == (8, 8, 3): return pick(dye, .25 + lit) if w == h else rope(y, x, w, lit) if w > h else rope(x, y, h, lit)
            if min(w, h) < 5: return pick(dye, .48 + lit + (.18 if y == 0 and h > 1 else -.20 if y == h - 1 and h > 1 else 0))
            return pick(dye, .48 + lit + (-.24 if br else -.22 if edge == 1 else 0))      # a seam all the way round
        return paint
    def cloth(mat, key, x, y, w, h):
        """Shapes as in model.py: dragonfly wings, and the airship's sail in two pieces."""
        wood, C = R["beam"], R["cloth"]
        if mat[:4] in ("wing", "tail"):
            s, c = (x if mat[-1] == "l" else w - 1 - x), h - 1 - y; u = (s + .5) / w; front = 0 if u < .9 else (u - .9) * 22; back = h * (.40 + .60 * math.sin(math.pi * (.10 + .74 * u))) - (max(0, u - .9) * 25)
            if not front <= c < back: return None
            vein = math.floor(h * .36); cell = s % 7 if c < vein else s % 5
            if c < front + 1: return pick(wood, .85)
            if c >= back - 1 or c == vein or cell == (3 if c < vein else 2): return pick(wood, .62 - .3 * u)
            first, step = (3, 7) if c < vein else (2, 5); pane = first + step * (math.floor((s - first) / step) + .5)          # its middle: a pane is dyed whole or not at all
            if mat[:4] == "wing" and .58 < pane / w < .90: return pick(dye, .62 - .3 * (cell == (4 if c < vein else 3)) + .1 * (c < vein))
            return pick(C, .80 - .28 * (cell == (4 if c < vein else 3)) - .25 * c / h)          # each pane is darkest just behind its rib
        s, c = h - 1 - y + (h if key.startswith("top") else 0), x; u = (s + .5) / (2 * h); q = s / 10 - math.floor(s / 10)
        lead = 8.4 * max(0, u - .5) + max(0, u - .92) * 90; back = w * (.74 + .26 * math.sin(math.pi * min(1, .12 + .80 * u)) - .34 * max(0, u - .55) ** 1.2) - max(0, u - .92) * 90 - 3 * math.sin(math.pi * q)
        if not lead <= c < back: return None
        if s % 10 == 0 or s == 2 * h - 1 or c < lead + 1: return pick(wood, .8 if s % 10 else .6)
        if c >= back - 1: return pick(C, .1)
        t = .80 - .30 * (s % 10 > 7) - .14 * (s % 10 == 1) - .20 * c / w + .10 * (noise(s, c / 3, 3, "sail") - .5)
        if s % 10 == 1 and c % 6 == 2: t = .3                         # where it is lashed to the rib
        return pick(dye, t - .12) if 30 < s < 40 or 50 < s else pick(C, t)
    return shader, cloth
