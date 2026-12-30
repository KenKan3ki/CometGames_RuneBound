"""Turns an icon into a low relief that lies on the table: rim 1 pixel high, body 2 to 3. Works for any icon, so a new animal needs no model."""
import numpy as np; from PIL import Image
def heights(im, top=3):
    a = np.asarray(im.convert("RGBA"))[:16, :16, 3] > 9; h = a.astype(int); cur = a.copy()
    for k in range(1, top):
        p = np.pad(cur, 1); cur = p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]; h += cur
    return h
def rects(m):
    m = m.copy(); out = []
    for y in range(16):
        for x in range(16):
            if not m[y, x]: continue
            w = 1
            while x + w < 16 and m[y, x + w]: w += 1
            d = 1
            while y + d < 16 and m[y + d, x:x + w].all(): d += 1
            m[y:y + d, x:x + w] = False; out.append((x, y, w, d))
    return out
def cubes(im, base=16.0, top=2, inst=None, off=(0, 0)):
    """In the file the picture's left is -x and its top is +z: a player on the block's north side sees it upright (turn the block for the others).
    The game lays an up face with u toward file +x and v toward -z, so runs keep their pixels in order that way round."""
    h = heights(im, top); C = []
    for k in range(1, top + 1):
        for x, y, w, d in rects(h >= k):
            m = y + d // 2; f = {"up": {"uv": [x, y], "uv_size": [w, d]}, "north": {"uv": [x, y + d - 1], "uv_size": [w, 1]}, "south": {"uv": [x + w, y], "uv_size": [-w, 1]},
                 "west": {"uv": [x + w - 1, m], "uv_size": [1, 1]}, "east": {"uv": [x, m], "uv_size": [1, 1]}}
            if inst: [v.__setitem__("material_instance", inst) for v in f.values()]
            C.append({"origin": [x - 8 + off[0], base + k - 1, 8 - y - d + off[1]], "size": [w, 1, d], "uv": f})
    return C
