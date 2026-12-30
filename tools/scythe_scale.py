"""Side view at player scale: a 2-block-tall player holding each scythe option at the attachable's 2.4x size.
Usage: python3 -I scythe_scale.py out.png"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw
import necro_art, scythe_options as so
Z, SCALE, GRIP = 5, 2.4, (3, 12)       # 5 screen px per game px
picks = [("Current", necro_art.scythe()), ("1 Reaper", draw(so.OPT1)), ("2 Grim Reaper", draw(so.OPT3))]
W, H = 260, 300
out = Image.new("RGBA", (W * len(picks), H), (60, 60, 70, 255)); d = ImageDraw.Draw(out)
for i, (name, im) in enumerate(picks):
    ox, ground = i * W + 80, H - 20
    def box(x, y, w, h, c):  # game px, y up from the ground
        d.rectangle([ox + x * Z, ground - (y + h) * Z, ox + (x + w) * Z - 1, ground - y * Z - 1], fill=c)
    box(0, 0, 8, 12, "#3b3f8f"); box(0, 12, 8, 12, "#2f8f8a"); box(0, 24, 8, 8, "#b98b6a"); box(4, 26, 4, 2, "#4a2f22")
    box(2, 12, 4, 12, "#b98b6a")                       # the arm in front, the hand at about 13 px up
    big = im.resize((int(16 * SCALE * Z), int(16 * SCALE * Z)), Image.NEAREST)
    hx, hy = ox + 4 * Z, ground - 13 * Z
    out.paste(big, (int(hx - (GRIP[0] + 0.5) * SCALE * Z), int(hy - (GRIP[1] + 0.5) * SCALE * Z)), big)
    box(2, 12, 4, 3, "#a77a5a")                        # the hand over the snath
    d.text((i * W + 10, 8), name, fill=(240, 240, 240))
    d.line([i * W, ground, i * W + W, ground], fill=(90, 160, 80), width=3)
out.save(sys.argv[1]); print("ok")
