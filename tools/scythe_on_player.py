"""A Steve-sized player holding each scythe option, drawn with geo_render (the stand-in for the skill's renderer).
The scythe is the same 1-pixel-thick model the attachable uses, 2.4x bigger, gripped low on the snath.
This shows the size and look on a player; the exact in-game hold angle can only be checked in the game.
Usage: python3 -I scythe_on_player.py out.png"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_render
from art_icons import draw
import scythe_options as so

SKIN, HAIR, SHIRT, PANTS, SHOE, EYE, WHITE = "#b98b6a", "#4a2f22", "#2f8f8a", "#3b3f8f", "#5a5a5a", "#3c2a5a", "#ffffff"
SW = {SKIN: (0, 0), HAIR: (4, 0), SHIRT: (8, 0), PANTS: (12, 0), SHOE: (16, 0)}
def tex(sprite):
    t = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    for c, (x, y) in SW.items(): d.rectangle([x, y, x + 3, y + 3], fill=c)
    d.rectangle([0, 8, 7, 15], fill=SKIN); d.rectangle([0, 8, 7, 9], fill=HAIR)           # the face: hair fringe,
    for x in (1, 5): d.point((x, 12), fill=WHITE); d.point((x + 1, 12), fill=EYE)          # eyes
    d.rectangle([3, 13, 4, 13], fill="#8a5a40"); d.rectangle([2, 14, 5, 14], fill="#6a3f2a")
    t.paste(sprite, (48, 48), sprite); return t
def sw(c, n=4): return {"uv": list(SW[c]), "uv_size": [1, 1]}
def cube(o, s, side, top=None, front=None, bottom=None):
    f = {k: sw(side) for k in ("north", "south", "east", "west")}
    f["up"] = sw(top or side); f["down"] = sw(bottom or side)
    if front: f["north"] = front
    return {"origin": o, "size": s, "uv": f}
def player(sprite):
    sc = []; px = sprite.load(); gx, gy = 3, 12; hx, hy, hz = -6, 11, 0
    for y in range(16):
        for x in range(16):
            if px[x, y][3] == 0: continue
            face = {"uv": [48 + x, 48 + y], "uv_size": [1, 1]}
            sc.append({"origin": [hx - 0.5, hy + (gy - y), hz - (x - gx) - 1], "size": [1, 1, 1],
                       "uv": {f: dict(face) for f in ("north", "south", "east", "west", "up", "down")}})
    bones = [
        {"name": "body", "pivot": [0, 24, 0], "cubes": [cube([-4, 12, -2], [8, 12, 4], SHIRT)]},
        {"name": "head", "parent": "body", "pivot": [0, 24, 0], "cubes": [cube([-4, 24, -4], [8, 8, 8], SKIN, top=HAIR,
                                                                              front={"uv": [0, 8], "uv_size": [8, 8]})]},
        {"name": "rightArm", "parent": "body", "pivot": [-5, 22, 0], "cubes": [cube([-8, 12, -2], [4, 12, 4], SKIN)]},
        {"name": "leftArm", "parent": "body", "pivot": [5, 22, 0], "cubes": [cube([4, 12, -2], [4, 12, 4], SKIN)]},
        {"name": "rightLeg", "parent": "body", "pivot": [-1.9, 12, 0], "cubes": [cube([-4, 0, -2], [4, 12, 4], PANTS, bottom=SHOE)]},
        {"name": "leftLeg", "parent": "body", "pivot": [1.9, 12, 0], "cubes": [cube([0, 0, -2], [4, 12, 4], PANTS, bottom=SHOE)]},
        {"name": "scythe", "parent": "rightArm", "pivot": [hx, hy + 0.5, hz - 0.5], "cubes": sc},
    ]
    return {"format_version": "1.16.0", "minecraft:geometry": [{"description": {"identifier": "geometry.preview",
            "texture_width": 64, "texture_height": 64}, "bones": bones}]}
POSE = {"rightArm": {"rotation": [-20, 0, 0]}, "scythe": {"rotation": [-15, 0, 0], "scale": [2.4, 2.4, 2.4]}}
VIEWS = {"front": [-0.9, 0.35, -1], "side": [-1, 0.2, 0.05]}
if __name__ == "__main__":
    picks = [("Reaper", so.OPT1), ("A Flatter", so.OPEN_A), ("B Open wide", so.OPEN_B)]
    S = 360; sheet = Image.new("RGB", (S * len(picks), S * 2 + 30), (35, 38, 46)); d = ImageDraw.Draw(sheet)
    for i, (name, layers) in enumerate(picks):
        spr = draw(layers)
        shots = geo_render.render(player(spr), tex(spr), POSE, VIEWS, size=S, fit=[-6, 24, 2, 68], bg="#23262e")
        sheet.paste(shots["front"], (i * S, 30)); sheet.paste(shots["side"], (i * S, 30 + S))
        d.text((i * S + 10, 8), name, fill=(240, 240, 240))
    sheet.save(sys.argv[1]); print("ok")
