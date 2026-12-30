"""Star Compass frames from John's own picture (never written to): his needle is painted over with the face, and a new one is drawn per direction.
frame 0 = the bed is straight ahead, then clockwise. frame(None) = no needle (kept for nothing to point at)."""
import math
from pathlib import Path
from PIL import Image
SRC = Path(__file__).resolve().parents[3] / "resource_pack/textures/items/mcrpg_star_compass.png"
RED, WHITE, FACE = (208, 58, 44, 255), (238, 244, 255, 255), (34, 51, 110, 255)
base = Image.open(SRC).convert("RGBA").copy()
for y in range(16):
    for x in range(16):
        if base.getpixel((x, y)) in (RED, WHITE): base.putpixel((x, y), FACE)
def line(ang, r0, r1):
    """Pixels from r0 to r1 blocks of the middle (7.5, 7.5) along a direction, one pixel wide."""
    dx, dy = math.sin(ang), -math.cos(ang); out = []
    major = max(abs(dx), abs(dy))
    for k in range(4):
        t = (k + .5) / major
        if t < r0 - .01 or t > r1: continue
        p = (math.floor(8 + dx * t + 1e-9 * (dx > 0)), math.floor(8 + dy * t + 1e-9 * (dy > 0)))
        if p not in out: out.append(p)
    return out
def frame(k, n):
    im = base.copy()
    if k is None: return im
    a = 2 * math.pi * k / n + 1e-4
    for p in line(a + math.pi, 0, 2.95): im.putpixel(p, WHITE)
    for p in line(a, 0, 3.6): im.putpixel(p, RED)
    return im
if __name__ == "__main__":
    for n in (16, 32): print(n, len({frame(k, n).tobytes() for k in range(n)}))
    S = 8; sh = Image.new("RGB", (8 * 17 * S, 6 * 17 * S), "#6d747c")
    for k in range(16): f = frame(k, 16).resize((16 * S, 16 * S), 0); sh.paste(f, (k % 8 * 17 * S, k // 8 * 17 * S), f)
    for k in range(32): f = frame(k, 32).resize((16 * S, 16 * S), 0); sh.paste(f, (k % 8 * 17 * S, (2 + k // 8) * 17 * S), f)
    o = Image.open(SRC).convert("RGBA"); sh.save("frames.png")
