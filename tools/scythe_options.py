"""Runebound Necromancer scythe options, after looking online (John: "Look online for inspiration").
What the good ones share (Minecraft Dungeons Soul Scythe icon and sprite, the ScytheMace pack):
  - a long dark snath from corner to corner,
  - a thin blade that tapers to a point and is as long as the top half of the snath,
  - a small side grip (the nib) sticking out of the snath,
  - a pale or glowing cutting edge on the inner curve.
Usage: python3 -I scythe_options.py out_dir"""
import os, subprocess, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw
import necro_art
from necro_art import rows

def snath(a, y0, y1):
    """The handle: the cells with x + y = a or a + 1, from row y0 to row y1."""
    return [(x, y) for y in range(y0, y1 + 1) for x in (a - y, a + 1 - y) if 0 < x < 15]

def cols(spec):
    """{x: (top, bottom)} -> cells."""
    return [(x, y) for x, (t, b) in spec.items() for y in range(t, b + 1)]

# 1. Reaper: the blade leaves the top of the snath and sweeps left over the top, curling down at its tip
#    (like the Dungeons sprite). Steel spine, soul-glow cutting edge underneath, bone collar and nib.
B1 = {13: (2, 3), 12: (1, 3), 11: (1, 3), 10: (1, 3), 9: (1, 2), 8: (1, 2), 7: (1, 2), 6: (2, 3), 5: (2, 3),
      4: (3, 4), 3: (3, 4), 2: (4, 5), 1: (5, 6)}
EDGE1 = [(x, b) for x, (t, b) in B1.items() if 3 <= x <= 11]
OPT1 = [
    ("rosewood", rows(snath(15, 3, 14))),
    ("steel", rows(cols(B1))),
    ("soulglow", rows(EDGE1)),
    ("bone", rows([(1, 14), (2, 14), (11, 4), (12, 4), (8, 9), (9, 9), (9, 10)])),   # end cap, collar, nib
]

# 2. Soul Scythe: the blade arcs off the top to the right and hangs down the right side (like the Dungeons icon).
B2 = {10: (2, 2), 11: (1, 2), 12: (1, 5), 13: (1, 9), 14: (3, 12)}
EDGE2 = [(12, 4), (12, 5)] + [(13, y) for y in range(6, 10)] + [(14, 10), (14, 11)]
OPT2 = [
    ("rosewood", rows(snath(13, 3, 13))),
    ("steel", rows(cols(B2))),
    ("soulglow", rows(EDGE2)),
    ("bone", rows([(1, 13), (10, 3), (11, 3), (5, 7), (5, 6)])),                       # end cap, collar, nib
]

# 3. Grim reaper: a heavier blade over the top that ends in a long hook, dark netherite iron with a bright soul edge,
#    a back spike past the collar, and a leather grip low on the snath.
B3 = {14: (1, 1), 13: (1, 3), 12: (1, 3), 11: (1, 3), 10: (1, 3), 9: (2, 4), 8: (2, 4), 7: (2, 4), 6: (3, 4), 5: (3, 5),
      4: (4, 5), 3: (4, 6), 2: (5, 7), 1: (6, 8)}
EDGE3 = [(x, b) for x, (t, b) in B3.items() if 2 <= x <= 11]
OPT3 = [
    ("rosewood", rows(snath(15, 3, 14))),
    ("netherite", rows(cols(B3))),
    ("soulglow", rows(EDGE3)),
    ("leather", rows([(3, 12), (4, 12), (2, 13), (3, 13)])),
    ("bone", rows([(1, 14), (2, 14), (11, 4), (12, 4), (8, 9), (9, 9), (9, 10)])),
]

# Option 2 was dropped: hanging down the side it reads as a hook or a pickaxe, not a scythe.
OPTIONS = {"1 Reaper": OPT1, "2 Grim Reaper": OPT3}

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    here = os.path.dirname(os.path.abspath(__file__))
    tiles = [("Current", necro_art.scythe())] + [(k, draw(v)) for k, v in OPTIONS.items()]
    W = 230
    sheet = Image.new("RGBA", (len(tiles) * W + 20, 450), (60, 60, 70, 255)); d = ImageDraw.Draw(sheet)
    for i, (k, im) in enumerate(tiles):
        p = os.path.join(out, f"opt_{i}.png"); im.save(p)
        big = im.resize((192, 192), Image.NEAREST); sheet.paste(big, (24 + i * W, 40), big)
        subprocess.run([sys.executable, "-I", os.path.join(here, "voxel_render.py"), p, p + ".held.png"], check=True)
        h = Image.open(p + ".held.png").resize((200, 200), Image.LANCZOS); sheet.paste(h, (20 + i * W, 245))
        d.text((24 + i * W, 14), k, fill=(240, 240, 240))
    sheet.save(os.path.join(out, "scythe_options.png")); print("ok")

# ---- John: "Reaper is the best one but it feels very tight and closed". The tip curled back toward the handle.
# Open variants keep Reaper's materials (steel, soul edge, bone collar, nib) and turn the blade away from the handle.
def reaper(blade, snath_top=3, collar=((11, 4), (12, 4)), nib=((8, 9), (9, 9), (9, 10)), edge_x=(1, 11)):
    edge = [(x, b) for x, (t, b) in blade.items() if edge_x[0] <= x <= edge_x[1]]
    return [("rosewood", rows(snath(15, snath_top, 14))), ("steel", rows(cols(blade))), ("soulglow", rows(edge)),
            ("bone", rows([(1, 14), (2, 14), *collar, *nib]))]
# A: the same blade, but flatter and thinner: it runs straight out to the left and the tip only dips one pixel
OPEN_A = reaper({13: (2, 3), 12: (1, 3), 11: (1, 2), 10: (1, 2), 9: (1, 2), 8: (1, 2), 7: (1, 2), 6: (1, 2), 5: (2, 3),
                 4: (2, 3), 3: (2, 3), 2: (3, 3), 1: (3, 3)}, edge_x=(3, 11))
# B: the blade at a right angle to the handle, rising to the top-left corner, so the space under it opens wide
OPEN_B = reaper({11: (4, 5), 10: (4, 5), 9: (3, 5), 8: (3, 4), 7: (2, 4), 6: (2, 3), 5: (2, 3), 4: (1, 2), 3: (1, 2),
                 2: (1, 1), 1: (1, 1)}, snath_top=6, collar=((9, 6), (10, 6)), nib=((6, 11), (7, 11), (7, 12)), edge_x=(2, 9))
OPEN = {"Reaper": OPT1, "A Flatter": OPEN_A, "B Open wide": OPEN_B}
