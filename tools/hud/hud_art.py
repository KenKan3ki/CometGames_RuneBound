"""Copies the pictures the character card uses (drawn by renders/hud_v1/work/art.py) and draws what it lacks.
Usage: python3 hud_art.py HUD_V1_TEXTURES SRC/resource_pack"""
import json, os, sys, shutil
from PIL import Image
A, OUT = sys.argv[1], os.path.join(sys.argv[2], "textures/spell_ui/hud2"); os.makedirs(OUT, exist_ok=True)
C = "health poison wither mage mage2 mage3 mage4 vanguard barbarian ranger rogue cleric bard summoner spend".split()
N = ["card", "medal_42", "plate_level", "plate", "trough", "trough_thin", "gem_on", "gem_off", "soul", "soul_off", "combo_on", "combo_off", "xp_step", "hold_step", "warn", "warn_icon", "log"] + \
    ["bar_" + c for c in C] + [f"{s}_{d}" for s in ("small", "gold") for d in range(10)]
def save(im, n): im.save(os.path.join(OUT, n + ".png"))
for n in N:
    im = Image.open(os.path.join(A, n + ".png")); save(Image.frombytes("RGBA", im.size, im.convert("RGBA").tobytes()), n)
    if os.path.exists(os.path.join(A, n + ".json")): shutil.copyfile(os.path.join(A, n + ".json"), os.path.join(OUT, n + ".json"))
h = lambda s, a=255: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (a,)
lock = Image.open(os.path.join(A, "bar_lock.png")).convert("RGBA")          # the chain, cut in its two steps
for i in (0, 1): save(lock.crop((i * 4, 0, i * 4 + 4, 7)), f"bar_lock_{i}")
im = Image.new("RGBA", (16, 15))                                            # golden apple hearts: a bright rim round the health bar
for y in range(15):
    for x in range(16):
        b = min(x, 15 - x, y, 14 - y); e = min(x, 15 - x) + min(y, 14 - y)
        if e < 1 or b > 3: continue
        c = {0: h("8a5a10"), 1: h("fff3a8") if y < 7 or x < 2 else h("ffcf3c"), 2: h("ffd83c") if y < 7 or x < 3 else h("f0a81c"), 3: h("8a5a10")}[b]
        im.putpixel((x, y), c)
save(im, "rim_gold"); open(os.path.join(OUT, "rim_gold.json"), "w").write('{ "nineslice_size": 4, "base_size": [16, 15] }\n')
print(len(os.listdir(OUT)), "files")
