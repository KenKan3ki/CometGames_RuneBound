"""Quick 3D view of a 16 x 16 item sprite drawn 1 pixel thick (how the game draws a held sword or dagger).
Used when the bedrock-mob skill's browser renderer can't start. Usage: python3 -I voxel_render.py sprite.png out.png"""
import math, sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert("RGBA"); px = im.load()
S, W = 28, 640
yaw, pitch = math.radians(-35), math.radians(18)
def proj(x, y, z):
    x, z = x * math.cos(yaw) - z * math.sin(yaw), x * math.sin(yaw) + z * math.cos(yaw)
    y, z = y * math.cos(pitch) - z * math.sin(pitch), y * math.sin(pitch) + z * math.cos(pitch)
    return (W / 2 + x * S, W / 2 - y * S, z)
faces = []
vox = {(x, y) for x in range(16) for y in range(16) if px[x, y][3] > 0}
for (x, y) in vox:
    c = px[x, y][:3]; X, Y = x - 8, 8 - y
    quads = {
        "front": ([(X, Y, -0.5), (X + 1, Y, -0.5), (X + 1, Y - 1, -0.5), (X, Y - 1, -0.5)], 1.0, True),
        "back": ([(X, Y, 0.5), (X + 1, Y, 0.5), (X + 1, Y - 1, 0.5), (X, Y - 1, 0.5)], 0.6, True),
        "top": ([(X, Y, -0.5), (X + 1, Y, -0.5), (X + 1, Y, 0.5), (X, Y, 0.5)], 1.12, (x, y - 1) not in vox),
        "bottom": ([(X, Y - 1, -0.5), (X + 1, Y - 1, -0.5), (X + 1, Y - 1, 0.5), (X, Y - 1, 0.5)], 0.55, (x, y + 1) not in vox),
        "left": ([(X, Y, -0.5), (X, Y - 1, -0.5), (X, Y - 1, 0.5), (X, Y, 0.5)], 0.8, (x - 1, y) not in vox),
        "right": ([(X + 1, Y, -0.5), (X + 1, Y - 1, -0.5), (X + 1, Y - 1, 0.5), (X + 1, Y, 0.5)], 0.7, (x + 1, y) not in vox),
    }
    for name, (pts, k, show) in quads.items():
        if not show: continue
        pp = [proj(*p) for p in pts]
        faces.append((sum(p[2] for p in pp) / 4, [(p[0], p[1]) for p in pp], tuple(min(255, int(v * k)) for v in c)))
out = Image.new("RGBA", (W, W), (36, 38, 46, 255)); d = ImageDraw.Draw(out)
for _, pts, col in sorted(faces, key=lambda f: -f[0]):
    d.polygon(pts, fill=col)
out.save(sys.argv[2])
