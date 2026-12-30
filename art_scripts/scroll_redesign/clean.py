#!/usr/bin/env python3
"""Measures the picture on a scroll, without its base. python3 clean.py ITEMS scrolls.tsv OUT.tsv  ranks today's 300 (20 x 20, picture 14 x 14)."""
import sys
from collections import Counter
from PIL import Image, ImageDraw, ImageFont
def groups(cells, same=None):
    left, out = set(cells), []
    while left:
        st = [left.pop()]; g = []
        while st:
            x, y = st.pop(); g.append((x, y))
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    n = (x + dx, y + dy)
                    if n in left and (same is None or same[n] == same[x, y]): left.remove(n); st.append(n)
        out.append(g)
    return out
def measure(px, w, h):
    """px = {(x, y): colour} of the drawing alone, on a sheet of w x h."""
    xs, ys = [x for x, _ in px], [y for _, y in px]; tone = groups(px, px)
    return {"colors": len(set(px.values())), "pieces": len(groups(px)), "margin": min(min(xs), min(ys), w - 1 - max(xs), h - 1 - max(ys)),
            "lone": sum(len(g) == 1 for g in tone), "patches": len(tone), "fill": len(px) / (w * h)}
PAPER = {"7": (0xd3, 0xb9, 0x84), "8": (0xf3, 0xe4, 0xbd), "9": (0xe4, 0xd1, 0xa4)}
def old(path):
    im = Image.open(path).convert("RGBA"); assert im.size == (20, 20), path
    return {(x, y): im.getpixel((x + 3, y + 3))[:3] for y in range(14) for x in range(14) if im.getpixel((x + 3, y + 3))[:3] != PAPER["7" if y == 0 else "9" if x == 13 else "8"]}
LIMIT = {"colors": 4, "pieces": 3, "lone": 2}      # and margin at least 1; the reasons are in STYLE.md
def breaks(m): return [k for k, v in LIMIT.items() if m[k] > v] + (["margin"] if m["margin"] < 1 else [])
SEAL_AT = [(9, 7), (9, 8)]                         # the wax seal of the loose sheet lies on these picture pixels
def new(art):
    """A picture of the new norm: 9 rows of 10 letters, checked on the 12 x 11 pixels of free paper."""
    rows = art.split(); assert len(rows) == 9 and all(len(r) == 10 for r in rows), (art, [len(r) for r in rows])
    return {(x + 1, y + 1): c for y, r in enumerate(rows) for x, c in enumerate(r) if c != "."}
def clutter(m): return m["patches"] + 2 * m["pieces"] + 1.5 * m["colors"] + m["lone"]
if __name__ == "__main__":
    _, items, tsv, out = sys.argv; R = []
    for l in open(tsv):
        i, c, n = l.rstrip("\n").split("\t"); m = measure(old(f"{items}/mcrpg_{i}.png"), 14, 14); R.append((clutter(m), i, c, n, m))
    R.sort(key=lambda r: (-r[0], r[1]))
    with open(out, "w") as f:
        print("rank\tid\tclass\tname\tclutter\tcolors\tpieces\tlone\tmargin\tbreaks", file=f)
        for k, (s, i, c, n, m) in enumerate(R): print(k + 1, i, c, n, s, m["colors"], m["pieces"], m["lone"], m["margin"], ",".join(breaks(m)), sep="\t", file=f)
    n = Counter(b for r in R for b in breaks(r[4])); print(len(R), dict(n), "clean apart from the margin:", sum(set(breaks(r[4])) <= {"margin"} for r in R))
