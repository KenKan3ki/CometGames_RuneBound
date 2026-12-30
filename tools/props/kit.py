"""Props: modelkit.Model, plus cubes that share another cube's texture (like=), and a painter per material."""
import math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from modelkit import GLOW, LIGHT, Model, noise, pick, rgb
from paintkit import SIDE, fill, moss_edge, new, tone
R = dict(
    steel=["#2f3440", "#4a5160", "#6b7482", "#929ba6", "#bcc4ca", "#e6ebec"], iron=["#1d1f25", "#2f323a", "#454a53", "#60666f", "#7f858c", "#a3a8ac"],
    rust=["#3b1d14", "#5c2e1b", "#824523", "#a5622f"], gold=["#6b3d12", "#9a6018", "#c98a1f", "#eab536", "#fbdb62", "#fff3a8"],
    blue=["#131d42", "#1b2f6a", "#264796", "#3562bd", "#5a88da"], red=["#4a0f16", "#741a1f", "#a0282a", "#c8403a", "#e2695a"], hood=["#17131f", "#241e30", "#352c46", "#4a3f60", "#64577c"],
    straw=["#6e5019", "#957024", "#bd9335", "#dbb651", "#f0d67c"], burlap=["#5c4a2c", "#76603a", "#917a4b", "#ab9460", "#c6b07c"], rope=["#4b3520", "#6c4e2e", "#8f6b40", "#b38c58", "#cfae7c"],
    wood=["#2c1d12", "#432d1b", "#5c4027", "#765534", "#906b43"], stone=["#3b3d40", "#4e5153", "#646766", "#7c7f7c", "#959892", "#aeb0a6"], rock=["#362f2b", "#4b423b", "#63584d", "#7d7061", "#978a77", "#b0a48e"],
    moss=["#3d5a1c", "#4f7024", "#62872d", "#759d36", "#8ab446"], bone=["#6f695f", "#97907f", "#bdb6a0", "#dbd5bf", "#f0ecda"], marrow=["#4a3b31", "#6b5a49", "#8e7c64"],
    ice=["#4a78c4", "#6d9ce0", "#94bff2", "#bcdcfb", "#e2f3ff", "#ffffff"], marble=["#8f8a86", "#b3aea6", "#d0ccc2", "#e6e3da", "#f8f6ef"], light=["#f59a2c", "#ffc24a", "#ffe184", "#fff6cf"], teal=["#0b4f5e", "#17b3bb", "#4fe3e2", "#a8fbf4"], snow=["#b9cbe2", "#d6e4f2", "#edf5fb", "#ffffff"])

class Prop(Model):
    def __init__(s, name, size, bones, wide=4, high=4, off=1): super().__init__(name, size, [("root", None, (0, 0, 0), None), ("tilt", "root", (0, 0, 0), None), ("spin", "tilt", (0, 0, 0), None)] + bones, {"visible_bounds_width": wide, "visible_bounds_height": high, "visible_bounds_offset": [0, off, 0]}, "spellbook.fx"); s.n = 0
    def box(s, bone, o, size, mat, like=None, rot=None, pivot=None, inf=0, key=None):
        key = key or like and f"{like}~{s.n}" or f"{bone}_{mat}_{s.n}"; s.n += 1
        ex = dict(rot=rot, pivot=pivot or tuple(a + b / 2 for a, b in zip(o, size))) if rot else {}
        s.cube(key, bone, o, size, mat, inf, **ex)
        if like: s.cubes[key]["like"] = like; assert tuple(s.cubes[like]["s"]) == tuple(size), (key, size, s.cubes[like]["s"])
        return key
    def pack(s):
        own = s.cubes; s.cubes = {k: c for k, c in own.items() if not c.get("like")}; sheets = s.sheets; s.sheets = {k: c for k, c in sheets.items() if not c.get("like")}
        super().pack(); s.unique, s.usheets = s.cubes, s.sheets; s.cubes, s.sheets = own, sheets
        for d in (own, sheets):
            for k, c in d.items():
                if c.get("like"): s.uv[k] = s.uv[c["like"]]
    def paint(s, shader, flats=None):
        img = new(s); px = img.load(); own = s.cubes; s.cubes = s.unique; fill(s, px, shader); s.cubes = own
        for k in s.usheets:
            (u, v), (w, h) = s.uv[k], s.dims(k)
            for y in range(h):
                for x in range(w):
                    c = flats(s.sheets[k]["mat"], k, x, y, w, h)
                    if c: px[u + x, v + y] = tuple(c) + ((255,) if len(c) == 3 else ())
        return img
STYLE = dict(wood="bark", rope="ribs", straw="ribs", ice="crystal")
def base(mat, key, f, x, y, w, h, lift=0):
    t = tone(STYLE.get(mat, "plain"), f, x, y, w, h, key)
    if mat in ("steel", "gold"): t = .46 + (t - .46) * 1.15 + (.10 if (x + y) % 7 == 0 and w > 3 else 0)
    return pick(R[mat], t + lift)
