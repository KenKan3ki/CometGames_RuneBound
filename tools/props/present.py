"""python3 present.py out_dir: the labelled sheet and the moving picture John sees."""
import sys, math; sys.path.insert(0, ".")
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from sheet import SC
ORDER = ["rally_banner", "stone_bastion", "sword_wall", "rockslide", "frozen_tomb", "straw_decoy", "holy_hammer", "beacon_of_hope", "caltrops", "net", "bear_trap", "wild_hunt", "bone_prison", "bone_wall"]
NAME = {"net": "Net Shot", "wild_hunt": "The Wild Hunt", "beacon_of_hope": "Beacon of Hope"}
label = lambda n: NAME.get(n, n.replace("_", " ").title())
def font(s):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",):
        try: return ImageFont.truetype(f, s)
        except OSError: pass
    return ImageFont.load_default(s)
def cell(a):
    n, t, size = a; from stage import scene; items, fit = SC[n]; its = []
    for m, x, z, yaw, t0, v in items:
        v = dict(v); T = t0
        if t is not None and m != "dummy":
            T = t
            if n == "bear_trap": T, v["jaw"] = 2, (0 if t < 1.0 else min(76, (t - 1.0) / .08 * 76)) if x < 0 else 0
            if n == "rockslide": z = 90 - 100 * t; v["y"] = 10
            if n == "holy_hammer": u = min(1, t / 1.6); z = 40 - 95 * math.sin(math.pi * u)
            if n == "wild_hunt": z = z + 70 - 60 * t if m == "hunt_hound" else z + 60 - 60 * t
        if t is not None and n == "bear_trap" and x > 0: continue
        its.append((m, x, z, yaw, T, v))
    if t is not None and n == "bear_trap": its = [("bear_trap", 0, 0, 0, 2, dict(jaw=0 if t < 1 else min(76, (t - 1) / .08 * 76)))]
    im = scene(its, fit=fit, ground_n=9 if n != "wild_hunt" else 12, size=(size, size), over=2); d = ImageDraw.Draw(im); d.rectangle((0, size - size // 11, size, size), fill="#1c1a24"); d.text((size // 2, size - size // 22), label(n), font=font(size // 18), fill="#f3ecff", anchor="mm"); return im
if __name__ == "__main__":
    o = Path(sys.argv[1]); o.mkdir(exist_ok=True); s = 400
    with ProcessPoolExecutor(4) as ex:
        ims = list(ex.map(cell, [(n, None, s) for n in ORDER])); S = Image.new("RGB", (s * 4 + 50, (s + 10) * 4 + 10), "#1c1a24")
        for i, a in enumerate(ims): r = i // 4; S.paste(a, (10 + (s + 10) * (i % 4) + ((s + 10) if r == 3 else 0), 10 + (s + 10) * r))
        S.save(o / "models.png")
        s, F = 230, 30; fr = list(ex.map(cell, [(n, k / 12, s) for k in range(F) for n in ORDER], chunksize=14)); G = []
        for k in range(F):
            S = Image.new("RGB", (s * 5 + 24, (s + 4) * 3 + 4), "#1c1a24")
            for i in range(len(ORDER)): S.paste(fr[k * len(ORDER) + i], (4 + (s + 4) * (i % 5), 4 + (s + 4) * (i // 5)))
            G.append(S)
        q = G[20].quantize(200); G = [g.quantize(palette=q, dither=0) for g in G]; G[0].save(o / "models-moving.gif", save_all=True, append_images=G[1:], duration=[83] * (F - 1) + [900], loop=0)
