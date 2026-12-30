"""The approved-in-progress 32x32 scythe shape (open arch, rounded shoulder into the collar, tip level with the heel,
soul edge, bone collar and nib), redrawn at 16x16 (John: "Can you make it in 16x16?").
Usage: python3 -I scythe16.py out_dir"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_icons import draw
from necro_art import rows
from scythe_options import snath, cols
BLADE = {1: (5, 5), 2: (4, 5), 3: (3, 4), 4: (2, 3), 5: (2, 3), 6: (1, 2), 7: (1, 2), 8: (1, 2), 9: (1, 2), 10: (1, 2),
         11: (1, 3), 12: (2, 3), 13: (3, 3)}   # a thin blade (2 pixels) reads more like a scythe than a 3-pixel one
EDGE = [(x, b) for x, (t, b) in BLADE.items() if 2 <= x <= 11 and b > t]
SCYTHE = [
    ("rosewood", rows(snath(15, 5, 14))),
    ("steel", rows(cols(BLADE))),
    ("soulglow", rows(EDGE)),
    ("bone", rows([(1, 14), (2, 14), (11, 4), (12, 4), (8, 9), (9, 9), (9, 10)])),
]
def scythe(): return draw(SCYTHE)
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); im = scythe(); im.save(os.path.join(out, "scythe16.png"))
    print("ok")
