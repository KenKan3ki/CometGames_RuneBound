"""Before the scripts have sent anything (left) and before a class is picked (right), in the game's three layouts: hearts or card, never neither.
python3 heart_check.py RP VANILLA SCENE hud_states.json OUT.png   (hud_states.json: t_hud.mjs)"""
import json, sys
from PIL import Image
import render_hud as R
RP, VAN, BG, ST, OUT = sys.argv[1:6]; bg = Image.open(BG).convert("RGB"); S = {s["name"]: s for s in json.load(open(ST))}; o = Image.new("RGB", (1500, 1290))
for j, lay in enumerate(("tv", "touch", "pocket")):
    for i, (t, sub) in enumerate((("", ""), (S["noclass"]["title"], S["noclass"]["sub"]))):
        r = R.Hud(RP, VAN, 480, 270, 3); r.layout = lay;
        im = r.draw(bg.resize((1440, 810)), t, sub or "spellicon:" + "aa" + "Qaa" * 36, None, dict(hp=13, hpmax=20, armor=11, food=17, level=17, sel=0)); o.paste(im.resize((745, 420)), (i * 755, j * 430))
o.save(OUT)
