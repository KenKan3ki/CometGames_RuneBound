"""Runebound Necromancer (0.13.0): the scythe and the five scroll icons, drawn with art_icons.draw (layers, outline and
shading generated from each layer's shape, light from the top left), following the bedrock-pixel-art skill.
Usage: python3 -I necro_art.py out_dir -> scythe.png, icons and a sheet"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import R, DETAIL, draw

R.update({
    "rosewood": ("#170c08", "#3d2016", "#57301f", "#73432c", "#8f5a3b"),   # the snath (handle)
    "soul": ("#0a2628", "#2a9a9a", "#58d2cc", "#a4f2ea", "#ecfffc"),
    "soulglow": ("#0000000", "#2a9a9a", "#58d2cc", "#a4f2ea", "#ecfffc"), # wisps: no outline
    "rot": ("#0f1f0c", "#2f5a2a", "#4a7f3c", "#6aa04f", "#8fc06a"),       # zombie skin
    "curse": ("#14081e", "#4a1f6e", "#7a3fae", "#a873d8", "#d8b8f6"),
})
DETAIL.update({"e": "#58d2cc", "E": "#ecfffc", "n": "#1f1a1d", "p": "#b8261f"})
E = "................"

def rows(cells, w=16, h=16, ch="#"):
    g = [["."] * w for _ in range(h)]
    for x, y, *c in cells: g[y][x] = c[0] if c else ch
    return ["".join(r) for r in g]

# ---------------------------------------------------------------- the scythe: handle bottom-left, blade over the top
ROD = [(x, y) for y in range(2, 15) for x in (15 - y, 16 - y) if 0 < x < 15]          # x + y = 15 or 16 (the rod axis), corner to corner
SCYTHE = [   # a reaper's scythe: a long snath from corner to corner and a wide blade that sweeps over the top and down the left
    ("rosewood", rows([(x, y) for x, y in ROD if y >= 3])),
    ("bone", rows([(1, 14), (2, 14), (11, 4), (12, 4), (12, 3), (13, 3)])),             # end cap and the collar under the blade
    ("steel", [E,
               ".....#########..",
               "...####LLLLL###.",
               "..####......##..",
               ".###............",
               ".##.............",
               ".#..............", E, E, E, E, E, E, E, E, E]),
]
def scythe(kind="plain"):
    # 11:55 John picked the 22x22 crescent (scythe22.py); the 16x16 SCYTHE above is the first draft, kept for reference
    import scythe22
    return scythe22.scythe(kind)

# ---------------------------------------------------------------- scroll icons
def skull(ox, oy, eyes="e"):
    """A 6x5 skull with glowing soul eyes (bone layer + detail)."""
    b = [(ox + x, oy + y) for y in range(5) for x in range(6) if not (y == 4 and x in (0, 5))]
    d = [(ox + 1, oy + 2, eyes), (ox + 4, oy + 2, eyes), (ox + 2, oy + 4, "n"), (ox + 3, oy + 4, "n")]
    return b, d

ICONS = {}
# Soul Siphon: a red heart on the right, a soul stream curling from it into a skull at the bottom left
sk, skd = skull(1, 9)
ICONS["soul_siphon"] = [
    ("heart", rows([(x, y) for x, y in [(10, 2), (11, 2), (13, 2), (14, 2), (9, 3), (10, 3), (11, 3), (12, 3), (13, 3), (14, 3), (9, 4), (10, 4),
                     (11, 4), (12, 4), (13, 4), (14, 4), (10, 5), (11, 5), (12, 5), (13, 5), (11, 6), (12, 6)]])),
    ("soulglow", rows([(11, 7), (10, 8), (9, 8), (8, 9), (7, 9), (7, 10), (12, 7)])),
    ("bone", rows(sk)), (None, rows(skd)),
]
# Raise Dead: a zombie hand bursting out of the ground, soul wisps around it
ICONS["raise_dead"] = [
    ("soulglow", rows([(2, 3), (2, 4), (13, 2), (13, 3), (1, 8), (14, 7)])),
    ("rot", rows([(x, y) for x, y in
                  [(5, 2), (5, 3), (5, 4), (7, 1), (7, 2), (7, 3), (7, 4), (9, 1), (9, 2), (9, 3), (9, 4), (11, 2), (11, 3), (11, 4),   # fingers
                   (5, 5), (6, 5), (7, 5), (8, 5), (9, 5), (10, 5), (11, 5), (5, 6), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6), (11, 6),  # palm
                   (3, 6), (4, 6), (4, 7), (5, 7), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7), (6, 8), (7, 8), (8, 8), (9, 8)]])),       # thumb, wrist
    ("cloth", rows([(5, 9), (6, 9), (7, 9), (8, 9), (9, 9), (10, 9), (5, 10), (6, 10), (7, 10), (8, 10), (9, 10), (10, 10), (11, 10)])),  # torn sleeve
    ("dirt", ["................"] * 11 + ["..###......###..", ".##############.", "################", "################", "................"]),
    (None, rows([(6, 11, "d"), (9, 11, "d"), (3, 13, "D"), (10, 14, "D"), (13, 13, "D")])),
]
# Bone Spear: a bone spear flying to the top right with a soul streak behind it
ICONS["bone_spear"] = [
    ("soulglow", rows([(1, 13), (2, 13), (2, 12), (3, 12), (1, 11), (4, 13)])),
    ("bone", rows([(x, y) for x, y in [(3, 11), (4, 11), (4, 10), (5, 10), (5, 9), (6, 9), (6, 8), (7, 8), (7, 7), (8, 7), (8, 6), (9, 6),
                     (9, 5), (10, 5), (2, 12), (3, 12), (2, 11)]])),
    ("ivory", rows([(10, 4), (11, 4), (11, 3), (12, 3), (12, 2), (13, 2), (10, 3), (11, 5), (13, 1)])),
]
# Curse: a purple skull ringed by a curse halo, its eyes glowing
sk, skd = skull(5, 6, "E")
ICONS["curse"] = [
    ("curse", rows([(x, y) for x, y in [(5, 2), (6, 2), (7, 2), (8, 2), (9, 2), (10, 2), (3, 3), (4, 3), (11, 3), (12, 3), (2, 4), (13, 4),
                     (2, 5), (13, 5), (2, 12), (13, 12), (3, 13), (4, 13), (11, 13), (12, 13), (5, 14), (6, 14), (9, 14), (10, 14),
                     (7, 14), (8, 14)]])),
    ("bone", rows(sk)), (None, rows(skd)),
]
# Army of the Dead: three skulls rising from the ground, the middle one in front
a, ad = skull(1, 5); b, bd = skull(9, 5); c, cd = skull(5, 8)
ICONS["army_dead"] = [
    ("soulglow", rows([(3, 2), (12, 2), (7, 4), (8, 3)])),
    ("bone", rows(a + b)), (None, rows(ad + bd)),
    ("bone", rows(c)), (None, rows(cd)),
    ("dirt", ["................"] * 13 + ["################", "################", "................"]),
]
def icon(k): return draw(ICONS[k])

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
    os.makedirs(out, exist_ok=True)
    scythe().save(os.path.join(out, "scythe.png"))
    tiles = [("Scythe", scythe())] + [(k.replace("_", " ").title(), icon(k)) for k in ICONS]
    sheet = Image.new("RGBA", (len(tiles) * 200 + 20, 240), (60, 60, 70, 255)); d = ImageDraw.Draw(sheet)
    for i, (k, im) in enumerate(tiles):
        im.save(os.path.join(out, f"tile_{i}.png"))
        big = im.resize((160, 160), Image.NEAREST); sheet.paste(big, (30 + i * 200, 50), big)
        d.text((30 + i * 200, 18), k, fill=(240, 240, 240))
    sheet.save(os.path.join(out, "necro_art_sheet.png")); print("art done")
