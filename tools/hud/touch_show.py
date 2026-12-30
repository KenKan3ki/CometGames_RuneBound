"""John's own touch screen (his screenshot, 2556x1179, 5 pixels to a unit) with the card and the spells drawn on it.
python3 touch_show.py RP VANILLA SHOT.png row.json OUT_DIR"""
import json, sys, os
import numpy as np
from PIL import Image
import render_hud as R
RP, VAN, SHOT, ST, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True); S = {s["name"]: s for s in json.load(open(ST))}
a = np.array(Image.open(SHOT).convert("RGB")); b = a.copy()
def cover(x0, y0, x1, y1, slope):            # what stood behind the hearts and orbs, copied from just above them (mirrored where it's only snow)
    h = y1 - y0
    if not slope: b[y0:y1, x0:x1] = a[y0 - h:y0, x0:x1][::-1]; return
    for y in range(y0, y1):
        dx = round(slope * h); b[y, x0:x1] = a[y - h, x0 - dx:x1 - dx]
cover(770, 940, 1188, 995, 0); cover(1374, 890, 1790, 943, .48)
clean = Image.fromarray(b); clean.save(OUT + "/clean.png")
class T(R.Hud): layout = "touch"
def draw(n, **k):
    s = S[n]; h = T(RP, VAN, 511.2, 229.2, 5); return h.draw(clean, s["title"], s["sub"], k.pop("bar", s.get("bar")), dict(photo=True, hp=20, hpmax=20, **k))
if __name__ == "__main__":
    for n in ("j_now", "j_many", "j_hold", "j_full"): draw(n).save(f"{OUT}/{n}.png")
    draw("j_many", bar="!:l§a+14 XP §7Mage level 1\n§6Attuned: §7this one cost 40% less\n§6Lucky Charm: free cast!").save(OUT + "/j_news.png")
    draw("j_now", bar="!:wNot enough mana (4 of 12)").save(OUT + "/j_warn.png")
    Z = R.Hud(RP, VAN); Z.Z = 3; im = Image.new("RGBA", (1920, 886 + 20 + 470 + 110), (26, 22, 34, 255)); im.paste(Image.open(OUT + "/j_now.png").resize((1920, 886), Image.LANCZOS), (0, 0))
    for x, n, box, t1, t2 in ((0, "j_news", (0, 0, 1310, 648), "News under the card", "It stays above the joystick"), (970, "j_many", (1246, 531, 2556, 1179), "Several spells on one trigger", "They stack up, clear of the sneak button")):
        im.paste(Image.open(f"{OUT}/{n}.png").crop(box).resize((950, 470), Image.LANCZOS), (x, 906)); Z.text(im, t1, x / 3 + 6, 1392 / 3, (249, 223, 136)); Z.text(im, t2, x / 3 + 6, 1430 / 3, (205, 198, 220), False)
    im.convert("RGB").save(OUT + "/touch.png")
