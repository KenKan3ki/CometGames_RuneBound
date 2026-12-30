"""Pictures of the table as a block, with things lying on it."""
import sys, numpy as np; from pathlib import Path; from PIL import Image; sys.path.insert(0, "/home/user/w/skill/scripts"); import render_model as RM; from relief import cubes
T = lambda n: Image.open(f"out/mcrpg_butcher_table_{n}.png").convert("RGBA")
def item(n):
    p = Path(f"out/{n}.png"); p = p if p.exists() else Path(f"/home/user/w/van/items/{n}.png"); return Image.open(p).convert("RGBA").crop((0, 0, 16, 16))
def scene(tables, view=(-.75, .75, -1), size=520, reach=30, at=(0, 9, 0), bg=(126, 160, 200), top=2):
    tex = [T("top"), T("side"), T("bottom")]; Q = []; face = {"up": 0, "down": 2, "north": 1, "south": 1, "east": 1, "west": 1}
    for n, (px, pz) in tables:
        off = np.array((px, 0, pz), float); q = {"bones": [{"name": "t", "cubes": [{"origin": [-8, 0, -8], "size": [16] * 3, "uv": {f: {"uv": [0, 16 * k], "uv_size": [16, 16]} for f, k in face.items()}}]}]}
        Q += [(o + off, a, b, uv) for o, a, b, uv in RM.quads(q, {})]
        if n:
            k = len(tex); tex.append(item(n)); g = {"bones": [{"name": "c", "cubes": cubes(item(n), top=top)}]}
            Q += [(o + off, a, b, (u, v + 16 * k, w, h)) for o, a, b, (u, v, w, h) in RM.quads(g, {})]
    im = np.concatenate([np.asarray(t) for t in tex]) / 255
    return RM.draw(Q, im, (16, 16 * len(tex)), view, np.array(at, float), reach, size, bg)
if __name__ == "__main__":
    A = ["cow_carcass", "pig_carcass", "sheep_carcass", "goat_carcass", "chicken_raw", "fish_raw"]
    g = Image.new("RGB", (3 * 420, 2 * 420))
    for i, n in enumerate(A): g.paste(scene([(n, (0, 0))], size=420), (i % 3 * 420, i // 3 * 420))
    g.save("/home/user/w/b1.png"); print({n: len(cubes(item(n))) for n in A})
