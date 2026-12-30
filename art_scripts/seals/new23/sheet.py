"""The two seal sheets.   python3 -B sheet.py RESOURCE_PACK   (the pack is only read, for the 18 seals already in)"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import signs2 as s
from PIL import Image, ImageDraw, ImageFont
D = "/usr/share/fonts/truetype/dejavu/DejaVuSans"; F = lambda z, b=True: ImageFont.truetype(D + ("-Bold" if b else "") + ".ttf", z)
T = [("Imbue seals", "look up + right-click, then your hits carry it", [("stone", "hits do more, shatter frozen mobs", 1), ("dawn", "hits do more, most against undead", 1), ("dusk", "hits give Weakness and Wither", 1), ("rift", "hits pull nearby mobs in", 1), ("prism", "a random element on each hit", 2)]),
     ("Weapon seals", "always on", [("giantslayer", "more damage to very big mobs", 1), ("spillover", "full bar = more damage", 1), ("second_edge", "every fifth hit strikes twice", 1), ("rupture", "hit while falling: the mob bleeds", 2), ("conductor", "element reactions fill your bar", 1), ("rhythm", "3 different skills refill your bar a bit", 1), ("reaching", "your skills reach farther", 2), ("breadth", "your area skills are bigger", 1), ("deep_breath", "Hold skills charge faster", 1)]),
     ("Armor seals", "always on", [("shellback", "crouch at low health: tougher", 1), ("rampart", "stand still: tougher", 1), ("purity", "poison and wither end sooner", 1), ("kinship", "more damage near other players", 1), ("grudge", "more damage to who last hurt you", 1)]),
     ("Any gear", "always on", [("ledger", "more class XP", 1), ("wellspring", "its imbue seal fills faster", 2), ("slow_burn", "its imbue seal lasts longer", 1), ("trophy", "counts kills, grows stronger", 1)])]
OLD = "fire_seal frost_seal storm_seal water_seal wind_seal soulbound momentum first_blood pin toll huntsman venom bramble soft_landing barbed evergreen everlast gleaner".split()
BG, INK, SUB, CARD, PICK = (30, 31, 36), (240, 240, 240), (176, 178, 188), (43, 45, 52), (120, 200, 110)
CW, CH, M = 650, 282, 16; W = 2 * CW + 3 * M
def icon(im, i, x, y, z): b = i.resize((16 * z, 16 * z), 0); im.paste(b, (x, y), b)
def slot(im, d, i, x, y, dark): d.rectangle((x, y, x + 69, y + 69), fill=(49, 49, 54) if dark else (139, 139, 139), outline=(20, 20, 22) if dark else (85, 85, 85), width=2); icon(im, i, x + 3, y + 3, 4)
def sheet(groups, n, old, out):
    rows = sum(-(-len(g[2]) // 2) for g in groups); H = len(groups) * 62 + rows * (CH + M) + (420 if old else 0) + 10; im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im); y = 10
    for title, how, items in groups:
        d.text((M, y + 6), title, font=F(34), fill=INK); d.text((M + d.textlength(title, F(34)) + 18, y + 16), how, font=F(24, False), fill=SUB)
        if y == 10: d.text((W - M, y + 14), "green = my pick", font=F(24), fill=PICK, anchor="ra")
        y += 62
        for q, (id, does, pick) in enumerate(items):
            x0 = M + q % 2 * (CW + M); y0 = y + q // 2 * (CH + M); d.rounded_rectangle((x0, y0, x0 + CW, y0 + CH), 12, fill=CARD)
            d.text((x0 + 18, y0 + 10), f"{n}. {id.replace('_', ' ').title()}", font=F(32), fill=INK); d.text((x0 + 18, y0 + 52), does, font=F(26, False), fill=SUB); two = len(s.S[id]) > 1
            for k in range(len(s.S[id])):
                i = s.seal(id, k); x = x0 + 12 + k * 316
                if two:
                    if k + 1 == pick: d.rounded_rectangle((x, y0 + 94, x + 308, y0 + CH - 10), 10, outline=PICK, width=5)
                    d.text((x + 12, y0 + 98), "AB"[k], font=F(30), fill=INK)
                icon(im, i, x + 42, y0 + 104, 10); slot(im, d, i, x + 222, y0 + 108, False); slot(im, d, i, x + 222, y0 + 190, True)
            n += 1
        y += -(-len(items) // 2) * (CH + M)
    if old:
        d.text((M, y + 6), "All 41 together, 18 old and 23 new", font=F(34), fill=INK); y += 62
        pics = [Image.open(Path(sys.argv[1]) / f"textures/items/mcrpg_{o}.png").convert("RGBA") for o in OLD] + [s.seal(id, p - 1) for g in T for id, _, p in g[2]]
        for k, i in enumerate(pics): icon(im, i, M + 8 + k % 14 * 94, y + k // 14 * 110, 5)
    im.save(HERE.parent / out); print(out, im.size)
if __name__ == "__main__":
    assert sum(len(g[2]) for g in T) == 23 == len(s.S) and all(1 <= p <= len(s.S[i]) for g in T for i, _, p in g[2])
    sheet(T[:2], 1, False, "seals-1.png"); sheet(T[2:], 15, True, "seals-2.png")
