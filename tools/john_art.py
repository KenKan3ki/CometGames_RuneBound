"""John's own art (sent Dec 23, 19:57 local), used in place of ours from 0.16.0 on.
Every art writer asks here first, so a rerun of make_content.py or make_items_phase5.py keeps his icons.
- icon(tex): his 16x16 item icon for textures/items/<tex>.png, or None if he didn't draw that one.
- apply(rp): copies all 107 of his item icons over the resource pack's textures/items.
The files themselves live in ../art/john_textures_dec23 and are never changed by a script."""
import os, shutil
from PIL import Image
ART = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "art", "john_textures_dec23")
ITEMS = os.path.join(ART, "items")
def icon(tex):
    p = os.path.join(ITEMS, f"{tex}.png")
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None
def apply(rp):
    out = os.path.join(rp, "textures", "items"); n = 0
    for f in sorted(os.listdir(ITEMS)):
        if f.endswith(".png"): shutil.copyfile(os.path.join(ITEMS, f), os.path.join(out, f)); n += 1
    return n
