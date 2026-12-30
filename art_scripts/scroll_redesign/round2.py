#!/usr/bin/env python3
"""Round 2: Loose sheet (3) and Sealed shut (4) together, one set of 10 x 10 pictures for both. Letters as in bases.py.
python3 round2.py OUT   writes one png per scroll and OUT/scroll-bases-round2.png"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
from bases import MAT, INK, PIC as P1, lines, rep, rgb
# class colours, light to darkest. Changed against today: barbarian, fighter, bard, rogue a little; necromancer black with bone (bone alone is the colour of the parchment)
C = {"mage": "#c3a3ff #7344d0 #4a2796 #2c1460", "fighter": "#ff8d8d #b81a30 #7f0f22 #4d0814", "barbarian": "#ffbe72 #e07818 #a34c0c #642c06", "vanguard": "#8fc0ff #2f62c4 #1e438f #122a5e",
 "rogue": "#b8c2da #6b7896 #46506b #262c3e", "ranger": "#a5dc74 #46902f #2d6a22 #1a4413", "cleric": "#fff3a6 #f2c42e #bd8214 #7d500c", "bard": "#f7b0e4 #c23fa0 #862472 #521146",
 "summoner": "#a6f4ec #1fa0aa #13707c #0a4350", "necromancer": "#d8cfb4 #3d2a49 #291c33 #150e1b"}
INK = dict(INK, b="#1c3a78", B="#3a76d0", c="#a4d2f8", T="#2aaab4", C="#a2f2ea", n="#24501a", N="#55a036", e="#b4e470", q="#1f3a48", Q="#33586a")
S = {   # id: name, class, kind, picture
"fireball": ("Fireball", "mage", "Active", P1["fireball"][1]),
"power_shot": ("Power Shot", "ranger", "Active", P1["power_shot"][1]),
"mend": ("Mend", "cleric", "Hybrid", "...gggg... ...gyyg... ...gyGg... ggggyGgggg gyyywwyyGg gyGGwwGGGg ggggyGgggg ...gyGg... ...gyGg... ...gggg..."),
"rend": ("Rend", "barbarian", "Strike", "...R..R..R ..rR.rR.rR ..rR.rR.rR ..rR.rR.rR .rR.rR.rR. .rR.rR.rR. .rR.rR.rR. rR.rR.rR.. rR.rR.rR.. r..r..r..."),
"venom_slash": ("Venom Slash", "rogue", "Strike", ".....nnnnn ...nnNeeNn ..nNeeNnn. .nNeeNn... .nNeNn.... nNeNn...n. nNNn...nen nNn....nNn nn......n. n........."),
"shield_wall": ("Shield Wall", "vanguard", "Guard", "bb......bb bcbbbbbbBb bcbcyyBbBb bcbcyyBbBb bcbyyyybBb bcbyyyybBb bcbcyyBbBb .bbcyyBbb. ..bbBBbb.. ....bb...."),
"cleave": ("Cleave", "fighter", "Active", "..RRRRr... .R....rsss ......sWWs .....sWSsR ....sWSs.R g..sWSs..R gGsWSs..Rr .gGss..Rr. .dDgG.r... dd..gg...."),
"song_of_haste": ("Song of Haste", "bard", "Hybrid", "...rrrrrrr ...rRRRRRr ...rrrrrrr ...rR...rR ...rR...rR ...rR...rR .rrrR.rrrR rPRRrrPRRr rRRRrrRRRr .rrr..rrr."),
"summon_wolf": ("Summon Wolf", "summoner", "Active", ".q......q. qQq....qQq qQQqqqqQQq qQQTCCTQQq qAwwwwwwAq qwkCwwCkwq .qwwwwwwq. ..qwkkwq.. ..qAwwAq.. ...qqqq..."),
"bone_shield": ("Bone Shield", "necromancer", "Guard", "aaa.aa.aaa awwaAAawwa .aaawAaaa. awwaAAawwa .aaawAaaa. .awaAAawa. ..aawAaa.. ..awAAwa.. ...aAAa... ....aa...."),
}
# the outside of the sheet is lined with cloth of the class, so the cloth shows where it curls
LOOSE = lines("""
...NNNNNNNNNNNNNooo.
..NLLLLLLLLLMMMNo22o
..NMMMMMMMMMMDDNoO3o
...NNNNNNNNNNNNNoo..
...o444444444444o...
""" + rep("...o222222222223o...", 10) + """
.oooNNNNNNNNNNNNN...
o22oNLLLLLLLLLMMMN..
o3OoNMMMMMMMMMMDDN..
.oooNDDDDDDDDDDDNN..
....NNNNNNNNNNNNN...""")
WAX = dict(zip("abcd", ("#ff8a78", "#d23a30", "#96201f", "#560f14"))); STEEL = dict(zip("abcd", ("#ffffff", "#c9d0d8", "#8b9199", "#33373f")))
ROUND = ".dddd. daabbd dabcbd dbcabd dbbbcd .dddd.".split()                 # same place on both: only shape and colour change
SHIELD = "ddddddd daabccd dabbccd dabbccd dabbccd .dabcd. ..ddd..".split()
def sealed(shield):
    g = [["."] * 20 for _ in range(20)]
    for y in range(20):
        for x in range(20):
            s, t = x + y - 19, x - y
            if abs(s) <= 6 and abs(t) <= 17: g[y][x] = "o" if s == -6 else "O" if s >= 6 or abs(t) == 17 else "1" if s <= -2 else "2" if s <= 1 else "3" if s <= 4 else "4"
            if abs(s) <= 6 and 8 <= abs(t) <= 13: g[y][x] = "L" if s <= -3 else "M" if s <= 2 else "D" if s < 6 else "N"
    if shield: half = [7] * 11 + [6, 6, 5, 3]; top = 2
    else: half = [3, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3]; top = 3
    for j, h in enumerate(half):
        for x in range(10 - h, 10 + h):
            y = top + j; edge = lambda n: j < n or j >= len(half) - n or x - n < 10 - min(half[max(0, j - n)], half[min(len(half) - 1, j + n)], h) or x + n >= 10 + min(half[max(0, j - n)], half[min(len(half) - 1, j + n)], h)
            g[y][x] = ("L" if x + y < 11 else "M" if x + y < 20 else "N") if edge(1) else "1" if y == top + 1 else FACE
    return ["".join(r) for r in g]
FACE = "2"
def scroll(i):
    _, cls, kind, art = S[i]; pal = dict(MAT, **dict(zip("LMDN", C[cls].split()))); im = Image.new("RGBA", (20, 20))
    def paint(rows, x0, y0, p):
        for y, r in enumerate(rows):
            for x, c in enumerate(r):
                if c != ".": im.putpixel((x0 + x, y0 + y), rgb(p[c]))
    a = art.split(); assert len(a) == 10 and all(len(r) == 10 for r in a), (i, [len(r) for r in a])
    if kind in ("Active", "Hybrid"):
        paint(LOOSE, 0, 0, pal); paint(a, 5, 5, INK); paint(ROUND, 14, 12, WAX) if kind == "Active" else paint(SHIELD, 13, 11, STEEL)
    else: paint(sealed(kind == "Guard"), 0, 0, pal); paint(a, 5, 4 if kind == "Guard" else 5, INK)
    return im
if __name__ == "__main__":
    O = sys.argv[1]; os.makedirs(O, exist_ok=True); L = {i: scroll(i) for i in S}; [im.save(f"{O}/{i}.png") for i, im in L.items()]
    W, H = 1080, 1520; g = Image.new("RGB", (W, H), (58, 62, 70)); d = ImageDraw.Draw(g); F = ImageFont.load_default
    def put(im, x, y, k): q = im.resize((20 * k, 20 * k), 0); g.paste(q, (x, y), q)
    def slot(im, x, y, light, k=3):
        n = 20 * k + 12; d.rectangle((x, y, x + n, y + n), fill=(139, 139, 139) if light else (24, 24, 26), outline=(255, 255, 255) if light else (80, 80, 84), width=2); put(im, x + 6, y + 6, k)
    for y, t, u, ids in ((10, "Loose sheet", "you cast it with a button", list(S)[:3]), (510, "Sealed shut", "it goes off by itself", list(S)[3:6])):
        d.text((24, y), t, font=F(44), fill="white"); d.text((290, y + 14), u, font=F(28), fill=(200, 200, 205))
        for i, n in enumerate(ids):
            x = 24 + i * 352; put(L[n], x, y + 70, 16); d.text((x, y + 398), S[n][0], font=F(28), fill="white"); d.text((x, y + 432), S[n][2], font=F(28), fill=(255, 214, 79)); 
            slot(L[n], x + 170, y + 396, 1); slot(L[n], x + 246, y + 396, 0)
    y = 1010; d.rectangle((0, y, W, H), fill=(44, 47, 53)); d.text((24, y + 10), "All ten classes in one bag", font=F(36), fill="white")
    for i, n in enumerate(S):
        x = 24 + i % 5 * 206; yy = y + 60 + i // 5 * 144; slot(L[n], x, yy, i < 5, 5); d.text((x + 56, yy + 116), S[n][1].capitalize(), font=F(18), fill=(225, 225, 225), anchor="ma")
    for i, n in enumerate(S): slot(L[n], 24 + i * 103, y + 350, 1); slot(L[n], 24 + i * 103, y + 424, 0)
    g.save(f"{O}/scroll-bases-round2.png")
