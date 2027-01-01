"""The painter for every rune machine: what each material looks like, pixel by pixel. looks(name, style) gives the two functions Ship.paint wants.
Detail comes from how things are made (planks, nails, end grain, rivets, stitches, facets), not from noise. Styles: "workshop", "guild", "ruin"."""
import math
from model import COLD, INKS, LIT, SIGNS, WOKEN
from kit import GLOW, LIGHT, noise, pick, rgb

BASE = {"beam": ["#1f150b", "#341f14", "#45291c", "#5c3a22", "#74502f"], "plank": ["#36210f", "#553620", "#6d482a", "#845b36", "#9d7346"], "iron": ["#17191f", "#2a2d36", "#3d4049", "#55575f", "#7f828b"],
        "brass": ["#5a3410", "#966822", "#d4a23e", "#ffe282"], "stone": ["#383b3d", "#4a4d4e", "#5c5f5f", "#707370", "#858881"], "leather": ["#2e1a12", "#4a2a1c", "#663a25", "#7f4d31", "#a06a45"],
        "cloth": ["#96703f", "#c39a5e", "#dbb87c", "#ecd3a0", "#f8e8c4"], "crystal": ["#4b2a86", "#6b3bb0", "#8a4fd0", "#b17df0", "#d7b2ff", "#f7ecff"]}
DYE = {"rune_plane": ["#1a3328", "#28503b", "#3a6e4e", "#568e66", "#7fb088"], "rune_airship": ["#3d1216", "#611c20", "#85292a", "#a8433a", "#c96a55"], "rune_raft": ["#14293f", "#1f4060", "#2f5b82", "#4a7ba3", "#77a3c4"], "rune_sling": ["#4f2f0c", "#7d4c12", "#aa6d1c", "#cf9233", "#eebb60"]}
RUIN = {"beam": ["#1c1916", "#2e2924", "#423b34", "#585047", "#6e655a"], "plank": ["#302b25", "#484138", "#60574b", "#786e5f", "#90866f"], "brass": ["#1d4540", "#2f6b60", "#4f9580", "#93cdb2"], "stone": ["#201c2d", "#312b44", "#463e60", "#55496f", "#6b5f8a"],
        "leather": ["#231a16", "#372a23", "#4d3c31", "#645042", "#7d6757"], "cloth": ["#6d6349", "#8f8464", "#aba07d", "#c3b995", "#d6cdae"]}
MOSS, RUST = ["#34481f", "#4b6529", "#668436", "#84a24a"], ["#5c2e1b", "#824523", "#a5622f"]
def hue(*k): return noise(*[7.3 * (i + 1) for i in range(2)], 1, ":".join(map(str, k)))

def looks(machine, style):
    R = {**BASE, **(RUIN if style == "ruin" else {})}; dye = DYE.get(machine, DYE["rune_sling"]) if style == "guild" else None; ruin = style == "ruin"
    if dye: R["leather"] = dye
    def shader(m, glow):
        step = lambda c, d: any(d_.get("like") == c[0] and all(abs(d_["o"][i] - c[1]["o"][i] - (c[1]["s"][i] if i == d else 0)) < .2 for i in range(3)) for d_ in m.cubes.values() if d_ is not c[1])
        joined = {k for k, c in m.cubes.items() for d in [max(range(3), key=lambda i: c["s"][i])] if step((k, c), d)}      # long boxes made of two halves: no end bands in the middle
        def wood(key, f, x, y, w, h):
            s = m.cubes[key]["s"]; L = max(range(3), key=lambda i: s[i]); ax = {"up": (0, 2), "down": (0, 2), "north": (0, 1), "south": (0, 1), "east": (2, 1), "west": (2, 1)}[f]; lit = LIGHT[f] * .8
            if L not in ax and min(s) < s[L] * .7 and max(w, h) < 1.6 * min(w, h) and w < 11:                  # sawn across: rings, and bark round them
                d = min(x, y, w - 1 - x, h - 1 - y)
                return pick(R["beam"], .18 + lit) if d == 0 and min(w, h) > 3 else pick(R["plank"], (.62 if d % 2 else .38) + lit)
            a, c, n, wide = (x, y, w, h) if ax[0] == L or L not in ax and w >= h else (y, x, h, w)
            if wide < 7:                                              # one beam: light on its upper edge, dark on the lower, long quiet grain
                g = noise(a / 7, c * 2.1, 1, key); t = .50 + lit + (.20 if c == 0 else -.22 if c == wide - 1 and wide > 2 else 0) + (.16 if g > .68 else -.14 if g < .30 else 0)
                end = min(a, n - 1 - a)
                if dye and n >= 9 and key not in joined and end < 3: return pick(dye, t + (.14 if end < 2 else -.16) + .05)
                return pick(R["beam"], t)
            rows = max(2, round(wide / 4.6)); r = int(c * rows / wide); top = math.ceil(r * wide / rows); deep = math.ceil((r + 1) * wide / rows) - top; i = c - top
            cut = int(6 + hue(key, f, r) * max(1, n - 12)) if n > 17 else -9; t = .40 + .26 * hue(key, r, "p") + lit
            if i == deep - 1: return pick(R["plank"], .02 + lit * .5)     # the gap between two planks
            if a == cut: return pick(R["plank"], .05)
            if a in (cut - 2, cut + 2, 1, n - 2) and i == (deep - 1) // 2: return pick(R["iron"], .30)                          # a nail on each side of a joint
            g = noise(a / 6, i * 3.3 + r * 11, 1, key + f); t += (.16 if i == 0 else 0) + (.15 if g > .70 else -.15 if g < .28 else 0)
            return pick(R["plank"], t)
        def paint(mat, key, f, x, y, w, h):
            lit, edge = LIGHT[f], min(x, y, w - 1 - x, h - 1 - y); tl, br = x == 0 or y == 0, x == w - 1 or y == h - 1; soft = noise(x, y, 4, key + f) - .5; old = ruin and mat != "crystal"
            if old and f == "up" and ":" not in mat and noise(x, y, 3.1, key + "moss") > .66: return pick(MOSS, .35 + .6 * noise(x, y, 1.7, "m") + (.1 if tl else 0))
            if old and f in ("north", "south", "east", "west") and h > 4 and y < 3 * noise(x, 0, 2.2, key + "drip") - .9: return pick(MOSS, .5 - .2 * y)
            if mat == "chest":
                if f == "up" and edge > 0: return pick(R["beam"], .02 + .2 * (y == 1))
                mat = "wood"
            if mat == "wood": return wood(key, f, x, y, w, h)
            if mat == "crystal":                                      # tall facets with one sharp bright edge, darker toward the foot; only the edges go nearly white
                if f in ("up", "down"): v = .80 if x + y < (w + h) / 2 else .58
                else:
                    u = (x + .5) / w + .10 * math.sin(y * .9 + len(key)); v = (.56 if u < .36 else .38 if u < .72 else .20) - .16 * (y / max(1, h)) + (.30 if x == 0 or (x == int(w * .36) and w > 3 and y < h * .7) else 0) + (.10 if y == 0 else 0)
                return pick(R["crystal"][1:] if glow else R["crystal"][:5], v + (.04 if glow else 0)) + ((GLOW,) if glow else ())
            if ":" in mat:                                            # a dressed stone: a smooth rim, a slightly sunk field, and the sign cut into it
                name, face = mat.split(":"); size = 2 if name[-1] == "2" else 1; sign = SIGNS[name[:4]]
                if f == face or face == "out" and f in ("east", "west"):
                    a, b, W, H = (x, h - 1 - y, w, h) if f == "up" and name[:4] == "lift" else (y, x, h, w) if f == "up" else (x, h - 1 - y, w, h) if f == "down" else (x, y, w, h)
                    at = lambda a, b: (lambda q, r: sign[r][q] if 0 <= q < 7 and 0 <= r < 7 else ".")((a - (W - 7 * size) // 2) // size, (b - (H - 7 * size) // 2) // size); ink, on = at(a, b), glow == LIT or glow == WOKEN and name[:4] == "push"
                    if ink != ".": return rgb(INKS[ink]) + (GLOW,) if on else rgb("#1d1b26" if ruin else "#26282b")
                    if at(a, b + 1) != ".": return pick(R["stone"], .08)
                    if at(a, b - 1) != ".": return pick(R["stone"], 1)
                    if edge == 1 and min(w, h) > 10: return pick(R["stone"], .18 if x == 1 or y == 1 else .78)
                mat = "stone"
            if mat == "stone": return pick(R["stone"], .50 + lit + .30 * soft + (.24 if tl else -.22 if br else 0) - (.25 if hue(key, f, x, y) > .93 and edge > 1 else 0))
            if mat == "iron":                                         # a forged plate: a bright bevel, a calm face, rivets in the corners or along a strap
                if ruin and noise(x, y, 2.3, key + "rust") > .72: return pick(RUST, .5 + soft)
                t = .40 + lit + .22 * soft + (.34 if tl else -.24 if br else 0); a, c, n, wide = (x, y, w, h) if w >= h else (y, x, h, w)
                riv = min(w, h) >= 5 and min(x, w - 1 - x) in (1, 2) and min(y, h - 1 - y) in (1, 2) and (min(x, w - 1 - x), min(y, h - 1 - y)) == (1, 1) or wide in (3, 4) and n > 7 and c == 1 and a % 6 == 2
                return pick(R["iron"], 1 if riv else t)
            if mat == "brass": return pick(R["brass"], .40 + lit * .5 + (.26 if tl else -.34 if br else 0) + (.45 if x == y == 0 and f == "up" else 0) + .1 * soft)
            t = .46 + lit + .16 * soft                                # leather: a cushion with a rolled rim, stitches and a button; a wrapped grip when it's small
            if min(w, h) >= 7:
                if edge == 0: return pick(R["leather"], .20 + lit + (.14 if tl else 0))
                if edge == 1: return pick(BASE["cloth"], .35) if (x + y) % 2 else pick(R["leather"], t)
                cx, cy = abs(x - (w - 1) / 2), abs(y - (h - 1) / 2)
                if cx < 1 and cy < 1: return pick(R["brass"], .6)
                return pick(R["leather"], t + (-.18 if abs(cx - cy) < .6 else .14 if x + y < (w + h) / 2 - 1 else 0))
            return pick(R["leather"], t + (.16 if y == 0 else -.20 if y == h - 1 and h > 1 else -.10 if h > 4 and y % 2 else 0))
        return paint
    def cloth(mat, key, x, y, w, h):
        """Shapes as in model.py: dragonfly wings, and the airship's sail in two pieces."""
        wood, C = R["beam"], R["cloth"]; torn = lambda s, c: ruin and noise(s, c, 2.6, key[:3] + "hole") > .86
        if mat[:4] in ("wing", "tail"):
            s, c = (x if mat[-1] == "l" else w - 1 - x), h - 1 - y; u = (s + .5) / w; front = 0 if u < .9 else (u - .9) * 22; back = h * (.40 + .60 * math.sin(math.pi * (.10 + .74 * u))) - (max(0, u - .9) * 25)
            if not front <= c < back: return None
            vein = math.floor(h * .36); cell = s % 7 if c < vein else s % 5
            if c < front + 1: return pick(wood, .85)
            if c >= back - 1 or c == vein or cell == (3 if c < vein else 2): return pick(wood, .62 - .3 * u)
            if torn(s, c): return None
            if dye and mat[:4] == "wing" and .58 < u < .90: return pick(dye, .62 - .3 * (cell == (4 if c < vein else 3)) + .1 * (c < vein))
            if not dye and mat[:4] == "wing" and .76 < u < .86 and c < vein: return pick(C, 0)
            return pick(C, .80 - .28 * (cell == (4 if c < vein else 3)) - .25 * c / h)          # each pane is darkest just behind its rib
        s, c = h - 1 - y + (h if key.startswith("top") else 0), x; u = (s + .5) / (2 * h); q = s / 10 - math.floor(s / 10)
        lead = 8.4 * max(0, u - .5) + max(0, u - .92) * 90; back = w * (.74 + .26 * math.sin(math.pi * min(1, .12 + .80 * u)) - .34 * max(0, u - .55) ** 1.2) - max(0, u - .92) * 90 - 3 * math.sin(math.pi * q)
        if not lead <= c < back: return None
        if s % 10 == 0 or s == 2 * h - 1 or c < lead + 1: return pick(wood, .8 if s % 10 else .6)
        if c >= back - 1: return pick(C, .1)
        if torn(s, c): return None
        if s % 10 in (1, 9) and c % 3 == 1: return pick(wood, .4)                              # lashed to its ribs
        t = .80 - .30 * (s % 10 > 7) - .14 * (s % 10 == 1) - .20 * c / w + .10 * (noise(s, c / 3, 3, "sail") - .5)
        if dye and (30 < s < 40 or 50 < s): return pick(dye, t - .12)
        if not dye and 21 < s < 28 and 24 < c < 31: return pick(C, .1 if (s in (22, 27) or c in (25, 30)) and (s + c) % 2 else .42)      # a stitched patch
        return pick(C, t)
    return shader, cloth
