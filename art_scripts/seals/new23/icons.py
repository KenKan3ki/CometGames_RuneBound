"""The 23 seals of 0.65.0 over add_seals.py's stand-ins: the item icon and its dark 'not found yet' twin. John, Dec 30: "For the seals, go with your pick" (the picks are in sheet.py).
python3 -B icons.py RESOURCE_PACK"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet
from PIL import Image
for g in sheet.T:
    for n, _, k in g[2]:
        im = sheet.s.seal(n, k - 1); im.save(f"{sys.argv[1]}/textures/items/mcrpg_{n}.png")
        dark = Image.new("RGBA", im.size); s, o = im.load(), dark.load()
        for x in range(16):
            for y in range(16):
                if s[x, y][3]: o[x, y] = (186, 160, 120, 140)
        dark.save(f"{sys.argv[1]}/textures/spellbook/dark/mcrpg_{n}.png")
