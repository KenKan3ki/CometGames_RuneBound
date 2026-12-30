#!/usr/bin/env python3
"""Round 1 of the scroll redesign: four 20 x 20 bases that differ in silhouette, each with the same 10 x 10 pictures.
python3 bases.py OUT  writes OUT/<base>_<scroll>.png and OUT/look.png (work sheet). sheet.py makes the picture for John.
Letters: 1-4 paper lit to deep shade, o O its edge, w W x wood, L M D N class colour light to darkest."""
import sys, os
from PIL import Image
CLASS = {"mage": ("#c3a3ff", "#7344d0", "#4a2796", "#2c1460"), "cleric": ("#fff3a6", "#f0bd2c", "#bd8214", "#7d500c"), "ranger": ("#a5dc74", "#46902f", "#2d6a22", "#1a4413")}
MAT = {"1": "#fff8e2", "2": "#f3e4bd", "3": "#dfc994", "4": "#bd9f66", "o": "#8f7244", "O": "#654b29", "w": "#b27d48", "W": "#865a30", "x": "#50311a"}
INK = {"k": "#2b1d16", "s": "#3f434b", "S": "#8b9199", "u": "#c4cad0", "W": "#eef1f3", "w": "#fffdf4", "r": "#8e1a1a", "R": "#d4372f", "P": "#ff9484", "o": "#a03a0c", "O": "#f0821e", "y": "#ffd64f",
       "d": "#4a2a14", "D": "#a87238", "g": "#97590c", "G": "#e6a817", "Y": "#ffd64f", "a": "#6b6246", "A": "#d8d0b0"}
PIC = {
"fireball": ("mage", "...o....o. .o.oo..oO. .oooOooOo. .oOOOOOOoo oOOyyyOOOo oOyywwyyOo oOyywwwyOo oOOyywyyOo .ooOOOOOo. ...ooooo.."),
"aegis": ("cleric", ".gggggggg. gYYYwwGGGg gYYYwwGGGg gwwwwwwwwg gwwwwwwwwg gYYYwwGGGg .gYYwwGGg. .gYYwwGGg. ..gYwwGg.. ...gggg..."),
"power_shot": ("ranger", "........ss ......ssWs .....sWWs. .....sWWs. ....dDss.. ..rdDd.... .rRDd..... rPDRr..... RDRr...... DRr......."),
}
def lines(s):
    r = s.split(); bad = [(i, len(x)) for i, x in enumerate(r) if len(x) != 20]
    assert len(r) == 20 and not bad, (len(r), bad); return r
def rep(row, n): return " ".join([row] * n)
# 1. HANGING: a fat roll with big knobs, the sheet falls from it and widens where it curls (the way Mojang draws its banner patterns)
HANGING = lines("""
....oooooooooooo....
.LMo111111111112oLM.
LLMo111111111122oMMD
LMMo222222222223oMMD
MMDo333333333334oMDN
.DNOOOOOOOOOOOOOODN.
....o4444444444o....
""" + rep("....o2222222223o....", 3) + " " + rep("...o22222222223o....", 2) + " " + rep("...o222222222223o...", 5) + """
...o111111111122o...
...OOOOOOOOOOOOOO...
....................""")
# 2. TWO ROLLS: pulled open sideways, a roll in each hand, class-coloured caps on all four ends
SIDE = lines("""
.LMD............LMD.
.MDN............MDN.
LLMMD..........LLMMD
MMDDNooooooooooMMDDN
o123O4333333334o123O
""" + rep("o123O3222222223o123O", 10) + """
o123O4222222224o123O
LLMMDooooooooooLLMMD
MMDDN..........MMDDN
.LMD............LMD.
.MDN............MDN.""")
# 3. CURL: one loose sheet and no wood, the top rolls away and the bottom rolls towards you, closed with wax
CURL = lines("""
...oLMooooooooooooo.
..o1LM1111111112o22o
..o2MD2222222233oO3o
...ODNOOOOOOOOOOOoo.
...o444444444444o...
""" + rep("...o222222222223o...", 10) + """
.oooooooooooooooo...
o22o11111111111112o.
o3Oo22222222222233o.
o33o33333333333344o.
.ooOOOOOOOOOOOOOOO..""")
KIND = {"Active": "..D.. .DMD. .DMD. ..D..", "Strike": "...DD ..DM. .MD.. DD...", "Guard": "DDDDD DMMMD .DMD. ..D..", "Hybrid": ".D..DDDDD DMD.DMMMD DMD..DMD. .D....D.."}   # diamond, slash, shield, both
SEAL = ".LLMM. LMDDMD LDMMLD MDMMLD MMLLDN .DDNN.".split()
def closed():   # 4. SEALED: rolled up and tied, a wax seal of the class with a small 8 x 8 picture on it
    g = [["."] * 20 for _ in range(20)]
    for y in range(20):
        for x in range(20):
            s, t = x + y - 19, x - y
            if abs(s) <= 6 and abs(t) <= 14: g[y][x] = "o" if s == -6 else "O" if s >= 6 or abs(t) == 14 else "1" if s <= -2 else "2" if s <= 1 else "3" if s <= 4 else "4"
            if abs(s) <= 6 and 8 <= abs(t) <= 10: g[y][x] = "L" if s <= -3 else "M" if s <= 2 else "D" if s < 6 else "N"
            d = ((x - 9.5) ** 2 + (y - 9.5) ** 2) ** .5
            if d < 6.1: g[y][x] = "N" if d > 5.1 else "D"
    return ["".join(r) for r in g]
SMALL = {"fireball": "..o...o. .oOo.oO. .oOOOOOo oOOyyOOo oOywwyOo oOywwyOo .oOyyOo. ..oooo..", "aegis": ".gggggg. gYYwwGGg gwwwwwwg gwwwwwwg gYYwwGGg .gYwwGg. .gYwwGg. ..gggg..",
 "power_shot": "......ss ....ssWs ...sWWs. ...sWWs. ..RDss.. .PDR.... RDR..... DR......"}
BASES = [("hanging", HANGING, (5, 7)), ("two_rolls", SIDE, (5, 5)), ("curl", CURL, (5, 5)), ("sealed", closed(), (6, 6))]
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def scroll(base, pic, kind=None):
    name, g, (px, py) = base; cls, art = PIC[pic]; pal = dict(MAT, **dict(zip("LMDN", CLASS[cls])))
    im = Image.new("RGBA", (20, 20))
    for y, r in enumerate(g):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((x, y), rgb(pal[c]))
    n = 8 if name == "sealed" else 10; a = (SMALL[pic] if n == 8 else art).split(); assert len(a) == n and all(len(r) == n for r in a), pic
    for y, r in enumerate(a):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((px + x, py + y), rgb(INK[c]))
    if name == "curl":
        for y, r in enumerate(SEAL):
            for x, c in enumerate(r):
                if c != ".": im.putpixel((14 + x, 12 + y), rgb(pal[c]))
    if kind:
        m = KIND[kind].split()
        for y, r in enumerate(m):
            for x, c in enumerate(r):
                if c != ".": im.putpixel((10 - (len(r) + 1) // 2 + x, 1 + y), rgb(pal[c]))
    return im
if __name__ == "__main__":
    O = sys.argv[1]; os.makedirs(O, exist_ok=True); s = Image.new("RGB", (3 * 250 + 250, len(BASES) * 250), (109, 116, 123))
    for j, b in enumerate(BASES):
        for i, p in enumerate(PIC):
            im = scroll(b, p); im.save(f"{O}/{b[0]}_{p}.png"); q = im.resize((240, 240), 0); s.paste(q, (i * 250 + 5, j * 250 + 5), q)
            for k, bg in enumerate(((139, 139, 139), (30, 30, 30))):
                q = im.resize((40, 40), 0); s.paste(bg, (770 + k * 60, j * 250 + 10 + i * 60, 820 + k * 60, j * 250 + 60 + i * 60)); s.paste(q, (775 + k * 60, j * 250 + 15 + i * 60), q)
            z = Image.new("RGBA", (20, 20), (0, 0, 0, 255)); s.paste(z.resize((40, 40)), (900, j * 250 + 15 + i * 60), im.resize((40, 40), 0))
    s.save(f"{O}/look.png")
