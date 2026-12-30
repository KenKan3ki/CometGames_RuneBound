"""Pictures of the spell row: python3 row_show.py RESOURCE_PACK VANILLA_SPRITES SCENE.png row.json OUT_DIR   (row.json: tools/rec_row.mjs)"""
import json, os, sys
from PIL import Image
import render_hud as R
RP, VAN, BG, ST, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True); bg = Image.open(BG).convert("RGB")
it = "textures/items/"; S = {s["name"]: s for s in json.load(open(ST))}
ICON = {"mcrpg:wand": it + "mcrpg_wand", "minecraft:iron_sword": it + "iron_sword", "minecraft:bow": it + "bow_standby", "minecraft:crossbow": it + "bow_standby", "mcrpg:staff_archmage": it + "mcrpg_staff_archmage", "mcrpg:sceptre": it + "mcrpg_sceptre", "mcrpg:wand_blaze": it + "mcrpg_wand_blaze"}
def draw(name, W=640, H=360, Z=3, layout="tv", scene=None, **k):
    s = S[name]; h = R.Hud(RP, VAN, W, H, Z); h.layout = layout; b = scene or bg
    v = dict(hotbar=[(ICON[s["held"]], 1), (it + "mcrpg_book_apprentice", 1), (it + "iron_pickaxe", 1), (it + "beef_cooked", 23), (it + "apple_golden", 3), (it + "ender_pearl", 8), None, None, None], sel=0, level=17, hp=s["hp"], hpmax=20, armor=11, food=17, xp=.45, effects=["speed_effect"]); v.update(k)
    return h.draw(b.resize((W * Z, H * Z)), s["title"], s["sub"], s.get("bar"), v)
if __name__ == "__main__":
    for n in S: draw(n).save(f"{OUT}/{n}.png")
    for w, h, z in ((480, 270, 4), (427, 240, 3), (640, 180, 3), (320, 240, 4)): draw("full", w, h, z).save(f"{OUT}/full_{w}.png"); draw("mage", w, h, z, air=7).save(f"{OUT}/mage_{w}.png")
    # the picture for John: the whole screen, what the signs mean, and close-ups
    clean = Image.open(sys.argv[6]).convert("RGB") if len(sys.argv) > 6 else bg
    Zc, box = 5, (412, 264, 540, 360); w, hh = 640, 480; T = R.Hud(RP, VAN); T.Z = 4; C = lambda s, c: (s, c)
    full = draw("mage"); im = Image.new("RGBA", (1920, 1080 + 130 + 2 * (hh + 130) + 10), (26, 22, 34, 255)); im.paste(full, (0, 0))
    x = 40
    for sign, word in (("A", "Right-click"), ("B", "Crouch + right-click"), ("C", "Hit a mob"), ("D", "Hold right-click")):
        s = Image.open(f"{RP}/textures/spell_ui/row/o_{sign}.png").crop((5, 11, 17, 22)); T.blit(im, s, x / 4, 1112 / 4, 18, 16.5); T.text(im, word, x / 4 + 23, 1112 / 4 + 5, (255, 255, 255)); x += (23 + sum(len(R.glyph(c)) + 1 for c in word)) * 4 + 56
    cells = [("mage", "Mage, standing", "The first slot is the one you have now"), ("mage_sneak", "Mage, crouching", "The gold frame moves to that spell"), ("mage_hold", "Mage, holding", "Same thing while Meteor charges"),
             ("fighter", "Fighter", "Two spells on one click stack up"), ("ranger", "Ranger", "Bows get a row too, empty slots show"), ("many", "Archmage Staff, 8 spells", "The row never gets wider, only taller")]
    T.Z = 3
    for i, (n, a, b) in enumerate(cells):
        s = draw(n, Z=Zc, scene=clean).crop(tuple(v * Zc for v in box)); X, Y = (i % 3) * 640, 1210 + (i // 3) * (hh + 130); im.paste(s.crop((0, 0, 632, hh)), (X + 4, Y))
        T.text(im, a, X / 3 + 6, (Y + hh + 14) / 3, (249, 223, 136)); T.text(im, b, X / 3 + 6, (Y + hh + 50) / 3, (205, 198, 220), False)
    im.convert("RGB").save(OUT + "/spell-row.png")
