"""Turns a 16 x 16 item sprite into a 1-pixel-thick model (how the game draws a held sword or dagger), for
rendering with the bedrock-mob skill's render_model.js. Usage: python3 -I item_preview.py sprite.png out.geo.json"""
import json, sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); px = im.load()
cubes = []
for y in range(16):
    for x in range(16):
        if px[x, y][3] > 0:
            uv = {f: {"uv": [x, y], "uv_size": [1, 1]} for f in ("north", "south", "east", "west", "up", "down")}
            cubes.append({"origin": [8 - x - 1, 16 - y - 1, -0.5], "size": [1, 1, 1], "uv": uv})
json.dump({"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.item_preview",
    "texture_width": 16, "texture_height": 16, "visible_bounds_width": 2, "visible_bounds_height": 2},
    "bones": [{"name": "item", "pivot": [0, 8, 0], "cubes": cubes}]}]}, open(sys.argv[2], "w"))
print(len(cubes), "pixels")
