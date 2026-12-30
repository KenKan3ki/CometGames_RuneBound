"""Before/after GIF per clip, like the bedrock-mob skill's compare.py: both versions run their real client files through
simulate.py with the same queries and timing, drawn side by side with geo_render.py (render_model.js needs a browser).
python3 compare_minions.py OLD_RP mob [clip ...] -> renders/minions/compare_<mob>_<clip>.gif"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw
import preview_minions as P
from simulate import Sim
import geo_render
old_rp, mob, names = sys.argv[1], sys.argv[2], sys.argv[3:] or list(P.clips(mob))
S = 360
def frames(rp, name):
    _, sec, q, _ = P.clips(mob)[name]; fr = Sim(rp, f"mcrpg_{mob}").run(sec, q, 15)
    if name == "death":
        for f in fr: f["pose"].setdefault("root", {"rotation": [0, 0, 0], "position": [0, 0, 0], "scale": [1, 1, 1]})["rotation"] = [0, 0, 90 * min(1, max(0, f["t"] - .3) * 1.6) ** .5]
    geo = json.loads(Path(Sim(rp, f"mcrpg_{mob}").geo).read_text())
    return [geo_render.render(geo, Image.open(f["texture"]), f["pose"], {"v": P.VIEWS["three_quarter"]}, S, list(P.FIT[mob]), P.BG, f.get("hide", []))["v"] for f in fr]
for name in names:
    title = P.clips(mob)[name][0]
    a, b = frames(old_rp, name), frames(str(P.RP), name)
    out = []
    for x, y in zip(a, b):
        g = Image.new("RGB", (S * 2 + 4, S + 40), "#15171c"); g.paste(x, (0, 40)); g.paste(y, (S + 4, 40)); d = ImageDraw.Draw(g)
        d.text((S // 2, 20), f"{title}: before", font=P.FONT, fill="#b9bcc6", anchor="mm"); d.text((S + 4 + S // 2, 20), f"{title}: after", font=P.FONT, fill="#ffb45a", anchor="mm")
        out.append(g)
    pal = max(out, key=lambda i: len(i.getcolors(1 << 20) or [])).quantize(160); im = [i.quantize(palette=pal, dither=Image.Dither.NONE) for i in out]
    p = P.OUT / f"compare_{mob}_{name}.gif"; im[0].save(p, save_all=True, append_images=im[1:], duration=67, loop=0); print(p.name, len(im))
