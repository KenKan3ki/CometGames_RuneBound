"""Both touch layouts on other screens: python3 touch_sizes.py RP VANILLA SCENE row.json OUT.png"""
import json, sys
from PIL import Image
import render_hud as R
RP, VAN, BG, ST, OUT = sys.argv[1:6]; bg = Image.open(BG).convert("RGB"); S = {s["name"]: s for s in json.load(open(ST))}
o = Image.new("RGB", (1920, 1300)); C = [("touch", 444, 250, "j_many"), ("pocket", 444, 250, "j_many"), ("pocket", 511, 230, "j_now"), ("touch", 480, 222, "fighter")]
for i, (lay, w, h, n) in enumerate(C):
    r = R.Hud(RP, VAN, w, h, 4); r.layout = lay; s = S[n]; im = r.draw(bg.resize((w * 4, h * 4)), s["title"], s["sub"], "!:l§a+14 XP §7Mage level 12\n§6Lucky Charm: free cast!" if i < 2 else s.get("bar"), dict(hp=15, hpmax=20, armor=11, food=17))
    im.thumbnail((950, 640)); o.paste(im, (i % 2 * 960, i // 2 * 650))
o.save(OUT)
