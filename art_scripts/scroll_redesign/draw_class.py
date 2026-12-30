#!/usr/bin/env python3
"""Draws one class to STYLE.md: python3 draw_class.py mage OUT   reads pictures/<class>.txt (id, kind, 9 rows) and scrolls.tsv, stops at any picture that breaks a rule."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
import round2 as R, clean
R.INK.update(z="#4a3f2b", m="#33373f", M="#7c828d", t="#0f5560", v="#3f2270", V="#7d50d0", L="#ccacff")
HERE = os.path.dirname(os.path.abspath(__file__))
UNDER = {"Active": {(9, 7), (9, 8)}, "Hybrid": {(x, y) for x in (8, 9) for y in (6, 7, 8)}}     # picture pixels under the seal
TEXT = {"Active": "you cast it with a button", "Hybrid": "a button, or armor", "Strike": "every few hits", "Guard": "armor"}
def load(cls):
    names = {i: n for i, c, n in (l.rstrip("\n").split("\t") for l in open(f"{HERE}/scrolls.tsv")) if c == cls}; out = {}; bad = 0
    for l in open(f"{HERE}/pictures/{cls}.txt"):
        i, kind, art = l.split(None, 2); px = clean.new(art); b = clean.breaks(clean.measure(px, 12, 11))
        if any((x + 1, y + 1) in px for x, y in UNDER.get(kind, ())): b.append("under the seal")
        if b: bad += 1; print("BREAKS", i, b, clean.measure(px, 12, 11))
        out[i] = (names[i], cls, kind, " ".join(art.split()) + " " + "." * 10)
    assert set(out) == set(names), set(out) ^ set(names); return out, bad
if __name__ == "__main__":
    cls, O = sys.argv[1:3]; S, bad = load(cls); os.makedirs(O, exist_ok=True); R.S.update(S); L = {i: R.scroll(i) for i in S}; [im.save(f"{O}/{i}.png") for i, im in L.items()]
    g = Image.new("RGB", (1080, 3000), (58, 62, 70)); d = ImageDraw.Draw(g); F = ImageFont.load_default; y = 8
    def put(im, x, y, k): q = im.resize((20 * k, 20 * k), 0); g.paste(q, (x, y), q)
    for kind in TEXT:
        ids = [i for i in S if S[i][2] == kind]
        if not ids: continue
        d.text((14, y), kind, font=F(38), fill="white"); d.text((30 + d.textlength(kind, F(38)), y + 13), f"{len(ids)}, {TEXT[kind]}", font=F(24), fill=(200, 200, 205)); y += 58
        for k, i in enumerate(ids):
            x, yy = 10 + k % 5 * 213, y + k // 5 * 184; put(L[i], x, yy, 7); d.text((x + 102, yy + 144), S[i][0], font=F(21 if len(S[i][0]) < 19 else 17), fill="white", anchor="ma")
            for j, bg in enumerate(((139, 139, 139), (24, 24, 26))): d.rectangle((x + 142, yy + j * 68, x + 206, yy + 64 + j * 68), fill=bg); put(L[i], x + 144, yy + 2 + j * 68, 3)
        y += (len(ids) + 4) // 5 * 184 + 6
    g.crop((0, 0, 1080, y)).save(f"{O}/sheet-{cls}.png"); print(len(S), "drawn,", bad, "break a rule"); sys.exit(bad > 0)
