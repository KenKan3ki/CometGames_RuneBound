"""The rope of the Vine Hook: textures/particle/vine_rope.png, 32 x 32. Row 0: one block of rope, 16 x 8 (beside it without leaves: the two take turns). Row 1: the thrown hook, 16 x 16, upside down: its thorn points up into the block.
python3 rope_art.py <out.png> <vine hook icon.png>"""
import sys
from PIL import Image
PAL = dict(d="#16330f", u="#24501a", v="#357a26", w="#55a036", x="#aee06a", y="#dcf7a0", l="#7fc94a")
# two strands around each other with a light edge, dark outline above and below, and a leaf now and then
VINE = ["""
...uu...........
..uxwu..........
dduwvudddddddddd
xxwvuxxxwvuxxxwv
wvuxxwwvuxxwwvux
dddddddduuuddddd
........uwxu....
.........uu.....""", """
................
................
dddddddddddddddd
xxwvuxxxwvuxxxwv
wvuxxwwvuxxwwvux
dddddddddddddddd
................
................"""]
def rows(t): r = t.split(); assert len(r) == 8 and all(len(x) == 16 for x in r), [len(x) for x in r]; return r
def build(icon, art=VINE):
    im = Image.new("RGBA", (32, 32))
    for k, t in enumerate(art):
        for y, r in enumerate(rows(t)):
            for x, c in enumerate(r):
                if c != ".": im.putpixel((k * 16 + x, y), tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    im.paste(icon.convert("RGBA").rotate(180), (0, 16))
    return im
if __name__ == "__main__": build(Image.open(sys.argv[2])).save(sys.argv[1])
