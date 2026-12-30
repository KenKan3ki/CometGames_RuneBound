"""Shared by the two summons of 0.68.0: mirrored parts and a renderer. Needs the bedrock-mob skill (modelkit, paintkit, rigkit, anim_tool): BEDROCK_MOB=<its folder>."""
import glob, os, sys, math; from pathlib import Path
HERE = Path(__file__).resolve().parent; RP = HERE.parents[1] / "resource_pack"; OUT = Path(os.environ.get("OUT", "/tmp/new_summons")); OUT.mkdir(exist_ok=True)
SKILL = os.environ.get("BEDROCK_MOB") or next(iter(glob.glob(os.path.expanduser("~/.claude/plugins/**/skills/bedrock-mob"), recursive=True)), None)
assert SKILL, "set BEDROCK_MOB to the folder of the bedrock-mob skill"; sys.path.insert(0, SKILL + "/scripts")
import numpy as np; from PIL import Image
from modelkit import *; from paintkit import *; import render_model as R
LR = (("l", 1), ("r", -1))
class Beast(Model):
    """b = bone, c = cube, s_ = flat sheet; bb, cc, ss make both sides from the left one. A bone name that ends with * has no sides. like= draws a cube with another one's picture."""
    def __init__(s, name, size, bounds): super().__init__(name, size, [], bounds, "mcrpg"); s.same = {}; s.b("root", None, (0, 0, 0))
    def b(s, n, parent, pivot, rot=None): s.bones.append((n, parent, pivot, rot)); return n
    def c(s, key, bone, o, size, mat, inf=0, rot=None, pivot=None, like=None):
        s.cube(key, bone, o, size, mat, inf, **({"rot": rot, "pivot": pivot or tuple(a + b / 2 for a, b in zip(o, size))} if rot else {}))
        if like: assert s.cubes[like]["s"] == size; s.same[key] = like
    def s_(s, key, bone, o, size, mat, rot=None, pivot=None): s.sheet(key, bone, o, size, mat, **({"rot": rot, "pivot": pivot or tuple(a + b / 2 for a, b in zip(o, size))} if rot else {}))
    def bb(s, n, parent, pivot, rot=None):
        for d, m in LR: s.b(f"{n}_{d}", parent + d if parent.endswith("_") else parent, (pivot[0] * m, *pivot[1:]), (rot[0], rot[1] * m, rot[2] * m) if rot else None)
    def cc(s, key, bone, o, size, mat, inf=0, rot=None, pivot=None, flat=False):
        p = pivot or tuple(a + b / 2 for a, b in zip(o, size))
        for d, m in LR:
            at = (o[0] if m > 0 else -o[0] - size[0], *o[1:]); k = dict(rot=(rot[0], rot[1] * m, rot[2] * m), pivot=(p[0] * m, *p[1:])) if rot else {}; n = bone[:-1] if bone.endswith("*") else f"{bone}_{d}"
            s.sheet(f"{key}_{d}", n, at, size, mat, **k) if flat else s.cube(f"{key}_{d}", n, at, size, mat, inf, **k)
    def ss(s, *a, **k): s.cc(*a, flat=True, **k)
    def pack(s):
        W, H = s.size; full = np.zeros((H, W), int); s.uv = {}
        foot = {k: (2 * (c["s"][0] + c["s"][2]), c["s"][1] + c["s"][2]) for k, c in s.cubes.items() if k not in s.same} | {k: s.dims(k) for k in s.sheets}
        for k in sorted(foot, key=lambda k: (-foot[k][1], -foot[k][0], k)):         # the first free spot, biggest first
            w, h = foot[k]; q = np.pad(full.cumsum(0).cumsum(1), ((1, 0), (1, 0))); free = (q[h:, w:] - q[:-h, w:] - q[h:, :-w] + q[:-h, :-w]) == 0; assert free.any(), f"{s.name}: texture sheet full at {k}"
            y, x = np.unravel_index(free.argmax(), free.shape); s.uv[k] = (int(x), int(y)); full[y:y + h, x:x + w] = 1
        s.uv |= {k: s.uv[v] for k, v in s.same.items()}
VIEWS = {"front": (0, .12, -1), "left": (.9, .38, -1), "side": (1, .08, 0), "back": (-.7, .5, 1), "right": (-.9, .3, -1), "top": (.01, 1, -.05)}
def show(mod, name, hide=(), pose={}, size=560):
    m = mod.M; g = m.geometry()["minecraft:geometry"][0]; t = np.asarray(mod.textures()[mod.SHOW].convert("RGBA")) / 255; c, reach = mod.VIEW; im = Image.new("RGB", (size * 3, size * 2))
    for i, v in enumerate(VIEWS.values()): im.paste(R.draw(R.quads(g, pose, hide), t, m.size, v, np.array(c, float), reach, size, (125, 127, 134)), (size * (i % 3), size * (i // 3)))
    im.save(OUT / f"{name}.png")
