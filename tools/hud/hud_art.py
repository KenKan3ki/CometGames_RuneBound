"""Copies the pictures the character card uses (drawn by renders/hud_v1/work/art.py) and draws what it lacks.
Usage: python3 hud_art.py HUD_V1_TEXTURES SRC/resource_pack"""
import json, os, sys, shutil
from PIL import Image
A, OUT = sys.argv[1], os.path.join(sys.argv[2], "textures/spell_ui/hud2"); os.makedirs(OUT, exist_ok=True)
C = "health poison wither mage mage2 mage3 mage4 vanguard barbarian ranger rogue cleric bard summoner spend".split()
N = ["card", "medal_42", "plate_level", "plate", "trough", "trough_thin", "gem_on", "gem_off", "soul", "soul_off", "combo_on", "combo_off", "xp_step", "hold_step", "log"] + \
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
# 0.63.0: what glows when something doesn't work (hud_card.py): white round the class bar, red round the health bar, orange round the class picture. d: how far outside the edge
import math
halo = lambda d: (0 if d > 5.5 or d <= -1 else 255 if d <= 1 else int(235 * (1 - (d - 1) / 5)))
for name, colour in (("glow_bar", (255, 255, 255)), ("glow_heart", (255, 60, 52))):      # nine-slice: 5 of glow, then the bar's edge
    im = Image.new("RGBA", (19, 21))
    for y in range(21):
        for x in range(19):
            dx, dy = max(5 - x, x - 13, 0), max(5 - y, y - 15, 0); a = halo(math.hypot(dx, dy)) if dx or dy else 0
            if a: im.putpixel((x, y), colour + (a,))
    save(im, name); open(os.path.join(OUT, name + ".json"), "w").write('{ "nineslice_size": 6, "base_size": [19, 21] }\n')
im = Image.new("RGBA", (52, 52))
for y in range(52):
    for x in range(52):
        a = halo(math.hypot(x - 25.5, y - 25.5) - 20)
        if a: im.putpixel((x, y), (255, 150, 40, a))
save(im, "glow_medal")
GOLD = ["fceaa8", "fceaa8", "f8e198", "f5d988", "f2d178", "efc968", "efc968"]                                    # the level digits' gold, row by row
def gold(n, rows):                                                          # 0.64.0: the summon count beside the class name (o: the dark rim)
    im = Image.new("RGBA", (len(rows[0]), len(rows)))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != " ": im.putpixel((x, y), h(GOLD[y] if c == "#" else "1c1014"))
    save(im, n)
gold("gold_of", ["  oo", "  o#", " oo#", " o#o", "oo#o", "o#oo", "o#o "])
gold("paw", ["  # #  ", "  # #  ", "#     #", "#  #  #", "  ###  ", " ##### ", " ## ## "])
print(len(os.listdir(OUT)), "files")
