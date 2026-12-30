"""John's picks (Dec 29, "Use yours") over add_seals.py's stand-ins: the item icon and its dark 'not found yet' twin."""
import sys; sys.path.insert(0, sys.argv[2])
import signs
from PIL import Image
PICK = dict(momentum=1, first_blood=2, pin=1, toll=1, huntsman=2, venom=2, bramble=1, soft_landing=1, barbed=1, evergreen=1, everlast=1, gleaner=3)
for n, k in PICK.items():
    im = signs.seal(n, k - 1); im.save(f"{sys.argv[1]}/textures/items/mcrpg_{n}.png")
    dark = Image.new("RGBA", im.size); s, o = im.load(), dark.load()
    for x in range(16):
        for y in range(16):
            if s[x, y][3]: o[x, y] = (186, 160, 120, 140)
    dark.save(f"{sys.argv[1]}/textures/spellbook/dark/mcrpg_{n}.png")
