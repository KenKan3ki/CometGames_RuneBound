"""A Steve-sized player holding the 32x32 scythe (geo_render), the old way round and turned the other way
(John: "Make it face the other way?"). Same size in the hand as before: 32 texels at 1.2 = 16 at 2.4.
Usage: python3 -I scythe32_player.py out.png"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_render, scythe32
import scythe_on_player as sp
GRIP, SCALE = (7, 24), 1.2
def tex(sprite):
    t = Image.new("RGBA", (64, 96), (0, 0, 0, 0)); t.paste(sp.tex(Image.new("RGBA", (16, 16))), (0, 0))
    t.paste(sprite, (0, 64), sprite); return t
def player(sprite, flip, grip=None):
    geo = sp.player(Image.new("RGBA", (16, 16)))
    g = geo["minecraft:geometry"][0]; g["description"]["texture_height"] = 96
    px = sprite.load(); n = sprite.size[0]; gx, gy = grip or GRIP; hx, hy, hz = -6, 11, 0; sc = []
    for y in range(n):
        for x in range(n):
            if px[x, y][3] == 0: continue
            face = {"uv": [x, 64 + y], "uv_size": [1, 1]}
            z = hz + (x - gx) if flip else hz - (x - gx) - 1
            sc.append({"origin": [hx - 0.5, hy + (gy - y), z], "size": [1, 1, 1],
                       "uv": {f: dict(face) for f in ("north", "south", "east", "west", "up", "down")}})
    for b in g["bones"]:
        if b["name"] == "scythe": b["cubes"] = sc
    return geo
if __name__ == "__main__":
    spr = scythe32.scythe(); S = 380
    views = {"front": [-0.9, 0.35, -1], "side": [-1, 0.2, 0.05]}
    cases = [("Before: blade behind", False, -15), ("After: blade in front", True, 50)]
    sheet = Image.new("RGB", (S * 2 + 380, S * 2 + 30), (35, 38, 46)); d = ImageDraw.Draw(sheet)
    flat = spr.resize((320, 320), Image.NEAREST); sheet.paste((60, 60, 70), (S * 2, 30, S * 2 + 380, 30 + 380))
    sheet.paste(flat, (S * 2 + 30, 60), flat); d.text((S * 2 + 10, 8), "Item (32x32)", fill=(240, 240, 240))
    for i, (name, flip, rot) in enumerate(cases):
        pose = {"rightArm": {"rotation": [-20, 0, 0]}, "scythe": {"rotation": [rot, 0, 0], "scale": [SCALE] * 3}}
        shots = geo_render.render(player(spr, flip), tex(spr), pose, views, size=S, fit=[-6, 24, 0, 72], bg="#23262e")
        sheet.paste(shots["front"], (i * S, 30)); sheet.paste(shots["side"], (i * S, 30 + S))
        d.text((i * S + 10, 8), name, fill=(240, 240, 240))
    sheet.save(sys.argv[1]); print("ok")
