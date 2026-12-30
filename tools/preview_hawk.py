"""Hawk previews made by running the real client files through the bedrock-mob skill's simulate.py and drawing them
with geo_render.py (this session's stand-in for render_model.js).
    python3 preview_hawk.py sheet|gif|views [clip ...]   -> renders/hawk/"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; RP = HERE.parent / "resource_pack"; OUT = HERE.parent / "renders/hawk"
SK = Path("/root/.claude/skills/bedrock-mob/scripts")
sys.path.insert(0, str(SK)); sys.path.insert(0, str(HERE))
from simulate import Sim
import geo_render
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
air = lambda extra=None: (lambda t: {"query.is_on_ground": 0, **(extra(t) if extra else {})})
ground = lambda extra=None: (lambda t: {"query.is_on_ground": 1, **(extra(t) if extra else {})})
CLIPS = {  # name: (title, seconds, queries, times for the sheet)
    "perch": ("Perched", 8, ground(), (0.2, 1.6, 2.4, 3.9, 5.2, 7.0)),
    "fly": ("Flying", 6, air(), (0.0, 0.12, 0.25, 0.37, 4.6, 5.4)),
    "takeoff": ("Taking off", 2, lambda t: {"query.is_on_ground": t < 0.4}, (0.3, 0.5, 0.7, 0.9, 1.2, 1.6)),
    "dive": ("Dive (attack)", 1.5, air(lambda t: {"variable.attack_time": 0.5 if 0.3 <= t < 0.35 else 0, "query.has_target": 1}),
             (0.3, 0.45, 0.6, 0.68, 0.85, 1.05)),
    "sit": ("Waiting (sit)", 3, ground(lambda t: {"query.is_sitting": 1, "query.is_tamed": 1}), (0.2, 1.0, 1.8, 2.5, 2.8, 2.9)),
    "hurt": ("Hurt", 1.2, air(lambda t: {"query.hurt_time": max(0, 10 - (t - 0.3) * 20) if t >= 0.3 else 0}), (0.25, 0.35, 0.45, 0.55, 0.7, 0.9)),
}
def sim(): return Sim(RP, "mcrpg_hawk")
def frames(n, fps):
    _, sec, q, _ = CLIPS[n]; return sim().run(sec, q, fps)
def draw(fr, view, size, fit=(0, 6, 0, 34), bg="#23262e"):
    s = sim(); geo = json.loads(Path(s.geo).read_text())
    return geo_render.render(geo, Image.open(fr["texture"]), fr["pose"], {"v": view}, size, list(fit), bg, fr.get("hide", []))["v"]
V = {"quarter": [-0.85, 0.45, -1], "side": [-1, 0.1, 0]}
if __name__ == "__main__":
    mode, names = (sys.argv[1] if len(sys.argv) > 1 else "sheet"), sys.argv[2:] or list(CLIPS)
    OUT.mkdir(parents=True, exist_ok=True)
    if mode == "views":
        tamed = {"query.is_on_ground": 1, "query.is_tamed": 1}
        fr = sim().run(1.0, lambda t: tamed, 20)[5]
        views = {"front": [0, 0.15, -1], "three_quarter": [-0.8, 0.5, -1], "side": [-1, 0.15, 0], "back": [0.3, 0.3, 1], "top": [0.01, 1, -0.3]}
        g = Image.new("RGB", (5 * 360, 400), "#23262e")
        for i, (k, v) in enumerate(views.items()):
            g.paste(draw(fr, v, 360, (0, 7, 0, 22)), (i * 360, 40)); ImageDraw.Draw(g).text((i * 360 + 10, 8), k.replace("_", " "), font=FONT, fill="white")
        g.save(OUT / "hawk_views.png"); print("views")
        fly = sim().run(6, air(), 20)[90]
        g = Image.new("RGB", (3 * 420, 460), "#23262e")
        for i, (k, v) in enumerate({"below": [-0.3, -0.8, -0.6], "above": [-0.3, 1, -0.4], "quarter": [-0.85, 0.45, -1]}.items()):
            g.paste(draw(fly, v, 420, (0, 6, 0, 34)), (i * 420, 40)); ImageDraw.Draw(g).text((i * 420 + 10, 8), f"gliding, {k}", font=FONT, fill="white")
        g.save(OUT / "hawk_glide.png"); print("glide")
    elif mode == "sheet":
        S = 260; g = Image.new("RGB", (S * 6, S * 2 * len(names)), "#23262e")
        for r, n in enumerate(names):
            title, sec, q, times = CLIPS[n]; fr = frames(n, 40)
            for c, x in enumerate(times):
                f = fr[min(len(fr) - 1, round(x * 40))]
                for k, v in enumerate(V.values()): g.paste(draw(f, v, S), (c * S, (r * 2 + k) * S))
                ImageDraw.Draw(g).text((c * S + 6, r * 2 * S + 4), f"{title} {x:.2f}s", font=FONT, fill="white")
        g.save(OUT / "hawk_anim_sheet.png"); print("sheet")
    else:
        for n in names:
            title, sec, q, _ = CLIPS[n]; fr = frames(n, 20)
            im = [draw(f, V["quarter"], 420) for f in fr]
            for i in im: ImageDraw.Draw(i).text((12, 10), title, font=FONT, fill="white")
            pal = max(im, key=lambda x: len(x.getcolors(1 << 20))).quantize(128)
            im = [x.quantize(palette=pal, dither=Image.Dither.NONE) for x in im]
            im[0].save(OUT / f"hawk_{n}.gif", save_all=True, append_images=im[1:], duration=50, loop=0); print(n, len(im))
