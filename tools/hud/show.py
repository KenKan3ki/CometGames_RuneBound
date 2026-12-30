"""Pictures of the finished HUD, drawn from the add-on's own files and the texts its scripts really send (t_hud.mjs writes those).
Usage: python3 show.py RESOURCE_PACK VANILLA_SPRITES SCENE.png hud_states.json OUT_DIR [APPROVED.png]
VANILLA_SPRITES: a flat folder with the game's HUD sprites and item icons (Mojang/bedrock-samples), not kept here."""
import json, os, sys
from PIL import Image, ImageChops
import render_hud as R
RP, VAN, BG, ST, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True)
bg = Image.open(BG); it = "textures/items/"; S = {s["name"]: s for s in json.load(open(ST))}
def world(s, **k):
    v = dict(hotbar=[(it + "mcrpg_wand", 1), (it + "mcrpg_book_apprentice", 1), (it + "iron_pickaxe", 1), (it + "beef_cooked", 23), (it + "apple_golden", 3), (it + "ender_pearl", 8), None, None, None],
             sel=0, level=17, hp=-(-s["hp"] // 1), hpmax=s["hpmax"], armor=11, food=17, xp=.45, effects=["speed_effect"]); v.update(k); return v
def draw(name, W=640, H=360, Z=3, layout="tv", bar=None, **k):
    h = R.Hud(RP, VAN, W, H, Z); h.layout = layout; s = S[name]
    return h.draw(bg.resize((W * Z, H * Z)) if (W * Z, H * Z) != bg.size else bg, s["title"], s["sub"], bar if bar is not None else s.get("bar"), world(s, **k))
Z = 3; box = (4, 4, 146, 60); w, hh = (box[2] - box[0]) * Z, (box[3] - box[1]) * Z; T = R.Hud(RP, VAN)
crop = lambda im, b=box: im.crop(tuple(v * Z for v in b))
CL = ["mage", "fighter", "vanguard", "barbarian", "ranger", "rogue", "cleric", "bard", "summoner", "necromancer"]
CAP = ["Mage", "Fighter", "Vanguard", "Barbarian", "Ranger", "Rogue", "Cleric", "Bard", "Summoner", "Necromancer"]
RES = ["Mana (pale: the cost)", "3 of 5 actions left", "Resolve", "Rage", "Focus", "Energy, 3 combo points", "Faith", "Inspiration", "Mana, 45 locked", "14 of 20 souls"]
def grid(cells, y0, cols, im, cw):
    for i, (p, a, b) in enumerate(cells):
        x, y = (i % cols) * cw + (cw - p.width) // 2, y0 + (i // cols) * (p.height + 84); im.paste(p, (x, y)); T.text(im, a, x / 3, (y + p.height + 9) / 3, (255, 255, 255)); T.text(im, b, x / 3, (y + p.height + 42) / 3, (170, 162, 190))
cards = [crop(draw(c)) for c in CL]
full = draw("hold"); full.save(OUT + "/screen.png")
im = Image.new("RGBA", (1920, 1080 + 60 + 3 * (hh + 84) + 10), (26, 22, 34, 255)); im.paste(full, (0, 0)); T.text(im, "The character card, for all ten classes", 10, 366, (249, 223, 136)); grid(list(zip(cards, CAP, RES)), 1140, 4, im, 480); im.convert("RGB").save(OUT + "/classes.png")
odd = [("low", "Almost dead", "The skill costs too much"), ("poison", "Poison", "Focus full"), ("wither", "Wither", "Nothing left"), ("golden", "Golden apple", "Gold rim"), ("layers", "Mage level 50", "330 mana"), ("locked", "Summoner", "80 mana held by minions"), ("souls", "Necromancer", "20 of 20 souls"), ("seven", "Fighter level 10", "6 of 6 actions"), ("noclass", "No class yet", "Health still shows"), ("hurt", "19.9 health", "Not drawn as full"), ("long", "Vanguard", "Poison, 22 of 28")]
im = Image.new("RGBA", (1920, 20 + 3 * (hh + 84) + 10), (26, 22, 34, 255)); grid([(crop(draw(n)), a, b) for n, a, b in odd], 20, 4, im, 480); im.convert("RGB").save(OUT + "/odd_states.png")
glows = [("glow_bar_mage", "Not enough mana", "The bar glows"), ("glow_bar_fighter", "No actions left", "The same"), ("glow_heart_barbarian", "Not enough health", "The health bar"), ("glow_who_vanguard", "Not your class or level", "The class picture")]
im = Image.new("RGBA", (1920, 20 + hh + 84 + 10), (26, 22, 34, 255)); grid([(crop(draw(n)), a, b) for n, a, b in glows], 20, 4, im, 480); im.convert("RGB").save(OUT + "/glows.png")
B = (180, 150, 460, 250); L = (0, 170, 280, 270)
im = Image.new("RGBA", (1770, 870), (26, 22, 34, 255)); W2, H2 = 840, 300
for i, (a, b, p) in enumerate([("Holding a skill", "Its icon, its name and a bar", crop(full, B)), ("Good to know", "Small lines on the left edge, the last three", crop(draw("news"), L)), ("A long line", "Goes on to a second row", crop(draw("long"), L))]):
    x, y = 30 + (i % 2) * 870, 30 + (i // 2) * 420; im.paste(p, (x, y)); T.text(im, a, x / 3, (y + H2 + 12) / 3, (249, 223, 136)); T.text(im, b, x / 3, (y + H2 + 45) / 3, (190, 184, 206))
im.convert("RGB").save(OUT + "/messages.png")
chat = ["John joined the game", "John: hello there"]
tiles = [draw("long", 480, 270, 4, chat=chat, air=7), draw("long", 427, 240, 3, chat=chat, air=7), draw("news", 480, 270, 4, chat=chat), draw("hold", 427, 240, 3), draw("long", 427, 240, 3, "touch"), draw("news", 427, 240, 3, "pocket")]
im = Image.new("RGB", (1920, 1620))
for i, t in enumerate(tiles): im.paste(t.resize((960, 540), Image.LANCZOS), (i % 2 * 960, i // 2 * 540))
im.save(OUT + "/sizes.png")
if len(sys.argv) > 6:       # the picture John approved: same places, same size
    ap = Image.open(sys.argv[6]).convert("RGB")
    for i, c in enumerate(CL):
        x, y = (i % 4) * 480 + 27, 1140 + (i // 4) * (hh + 84); a = ap.crop((x, y, x + w, y + hh)); d = ImageChops.difference(a, cards[i].convert("RGB")).convert("L").point(lambda v: 255 if v > 12 else 0); print(c, "pixels that differ from the approved card:", d.histogram()[255], "of", w * hh, d.getbbox())
