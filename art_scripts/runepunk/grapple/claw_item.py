"""python3 claw_item.py <src folder>: the Hook Chain's claw as the Vine Hook's picture (John, Dec 31: "Claw in the hand too").
The hand shows the same picture, held like the Thorn hook, so only the picture changes. Back to the Thorn hook: python3 trinkets/hook/build.py <src folder>."""
import sys
from pathlib import Path
from PIL import Image
PAL = dict(a="#1f2127", b="#33353d", c="#50535d", d="#a4aab5", e="#bcc4ca", f="#f1f5f6", k="#7a4f16", l="#d4a23e", m="#ffe282", r="#5c8cf0", s="#a9c6ff")   # iron_hook.png's colours, with more contrast, so it reads on dark slots and on the pouch bar's grey
ART = """
..........ddc...
.........d..cb..
.........d...b..
.........cc.cb..
.......edccbb...
......ec.c......
......d..b......
f.....mllk.....f
fe...mllllk...ef
.ed...rssr...ed.
.dc..e.dcb.e.cb.
.cdc.d.dcb.d.cb.
..cddc.dcb.ccb..
...cddddccccb...
....bccccbbb....
......abba......
""".split()
assert len(ART) == 16 and all(len(r) == 16 for r in ART)
if __name__ == "__main__":
    im = Image.new("RGBA", (16, 16))
    for y, r in enumerate(ART):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((x, y), tuple(int(PAL[c][i:i+2], 16) for i in (1, 3, 5)) + (255,))
    im.save(Path(sys.argv[1]) / "resource_pack/textures/items/mcrpg_vine_hook.png")
