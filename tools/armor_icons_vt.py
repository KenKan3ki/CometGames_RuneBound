"""Round 5 armor icons: Mojang's vanilla armor icons as the base, the way Aether, Twilight Forest and Iron's Spells keep
the Minecraft feel. Each vanilla icon's colours are ranked dark to light and mapped onto a 7-tone class ramp (so the
vanilla silhouette, two-tone outline and dithered texture stay), then class details are painted on top.
Templates: mcrpg/art/vanilla_icons (from Mojang's public bedrock-samples, resource_pack/textures/items).
Overlay chars: '.' keep, '0'-'6' a ramp tone, letters from DETAIL, 'x' erase."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.join(HERE, "..", "art", "vanilla_icons")

RAMP7 = {  # bottom outline, top outline, deep, shade, mid, light, highlight
    "steel": ["#15161c", "#2b2d36", "#4f5561", "#737b88", "#9aa2ad", "#b5bcc5", "#dfe4ea"],
    "navy": ["#0e1226", "#1b2246", "#283868", "#34497f", "#4660a0", "#5a78b8", "#8aa6dc"],
    "purple": ["#150f22", "#261a3c", "#3a2a5a", "#4d3a72", "#63508e", "#7a66a6", "#a796cc"],
    "darksteel": ["#0d0e12", "#22242c", "#3b3f4a", "#555b68", "#707885", "#8b93a0", "#b9c0ca"],
    "brown": ["#170e08", "#2e1d12", "#4a2f1c", "#634026", "#7d5532", "#976b42", "#c0925f"],
    "forest": ["#0c1609", "#1a2a12", "#2a421c", "#375626", "#476c31", "#5a853e", "#86ad5f"],
    "shadow": ["#0c0a10", "#1c1824", "#2b2536", "#3a3247", "#4a4159", "#5d536e", "#857a96"],
    "ivory": ["#3a3530", "#6f6758", "#a79c86", "#c4baa4", "#ddd4c0", "#ece6d6", "#ffffff"],
    "crimson": ["#1c0608", "#3a0e12", "#5e1a1d", "#7c2426", "#9a3330", "#b8473a", "#df7a5c"],
    "teal": ["#07181a", "#11302f", "#1b4a47", "#24605b", "#2f7a72", "#3f968b", "#6cc4b6"],
    "grave": ["#09090c", "#17161c", "#25232b", "#34313b", "#44404c", "#57525f", "#7c7686"],
}
DETAIL = {"r": "#3a0d10", "R": "#6a1b1d", "Q": "#932c28", "q": "#bd4b38",
          "g": "#6e4710", "G": "#b07a22", "Y": "#e8bd50", "y": "#ffe39a",
          "k": "#0c0e1a", "w": "#e6ecff", "P": "#7a66a6", "p": "#4d3a72", "z": "#261a3c",
          "b": "#8e7f60", "B": "#d6c9a6", "h": "#efe6cc", "f": "#6b4a2c", "F": "#b08a5a", "L": "#2b1a10",
          "t": "#1f6f6a", "T": "#5fe0d0", "c": "#8ff3ea", "v": "#4f7a2a", "V": "#7fae46", "s": "#c9ced6",
          "o": "#d8742a", "O": "#f2a65a", "u": "#1f3a7a", "U": "#3c64b0", "m": "#3d3850", "M": "#5a5470"}
E = "................"


def hexa(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def lum(p): return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]


def recolor(name, ramp):
    im = Image.open(os.path.join(TPL, name + ".png")).convert("RGBA"); px = im.load()
    cols = sorted({px[x, y][:3] for y in range(16) for x in range(16) if px[x, y][3] > 0}, key=lum)
    n = len(cols); out = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); po = out.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][3] == 0: continue
            po[x, y] = hexa(ramp[round(cols.index(px[x, y][:3]) * 6 / (n - 1))])
    return out


def paint(im, rows, ramp):
    px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == ".": continue
            px[x, y] = (0, 0, 0, 0) if ch == "x" else hexa(ramp[int(ch)]) if ch.isdigit() else hexa(DETAIL[ch])
    return im

# A hood in the study's helmet box (x 1-12, y 3-11), the back of the hood hanging on the left; 'k' = the dark inside.
HOOD = ["................", "................", "................", ".....1111110....", "...1145554320...",
        ".114554444330...", ".1454kkkkk320...", "..144kkkkk320...", "...14kkkkk320...", "...14kkkkk220...",
        "...13kkkkk220...", "....10000000....", "................", "................", "................",
        "................"]


def hood(ramp):
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    return paint(im, HOOD, ramp)


def blank(ramp): return Image.new("RGBA", (16, 16), (0, 0, 0, 0))


ICONS = {
    "fighter": {
        "helmet": ("iron_helmet", "steel", [
            ".......rr.......", "......rqQr......", "......rQRr......", E, E, E, E,
            ".......YG.......", ".......Gg.......", ".......g........", E, E, E, E, E, E]),
        "chest": ("iron_chestplate", "steel", [
            E, E, E, E, E, E, E, ".......YG.......", "......qQQR......", "......qQQR......", "......qQQR......",
            "......qQRR......", "......qQRR......", "......RRRr......", E, E]),
        "legs": ("iron_leggings", "steel", [E, E, E, ".......YG.......", E, E, E, E, E, E, E, E, E, E, E, E]),
        "boots": ("iron_boots", "steel", [E, E, E, E, "....YGg...YGg...", E, E, E, E, E, E, E, E, E, E, E]),
    },
    "mage": {
        "helmet": (None, "navy", [
            E, "...........10...", "..........1450..", ".........14540..", "........145430..", ".......1454430..",
            "......14545430..", ".....145w44330..", ".....1454434320.", "....1gGYkYGGgg0.", ".11145454434330.",
            "1565454443433320", ".00000000000000.", E, E, E]),
        "chest": ("leather_chestplate", "navy", [
            E, E, E, E, E, "......G..g......", "......GkkG......", "......GkkG......", "..w...GkkG......",
            "...ppPYkkYPpp...", "......GkkG......", "......GkkG......", "......GkkG......", "......YkkG......", E, E]),
        "legs": ("iron_leggings", "navy", [
            E, E, E, "....PppYGppz....", E, E, E, E, E, E, E, E, "....YG....Gg....", E, E, E]),
        "boots": ("iron_boots", "purple", [E, E, E, E, "....YGg...YGg...", E, E, E, E, E, E, E, E, E, E, E]),
    },
}

def _cuff(a, b, c): return [E, E, E, E, f"....{a}{b}{c}...{a}{b}{c}...", E, E, E, E, E, E, E, E, E, E, E]
def _hem(a, b): return [E, E, E, E, E, E, E, E, E, E, E, f"....{a}{b}....{a}{b}....", E, E, E, E]
def _waist(row): return [E, E, E, row, E, E, E, E, E, E, E, E, E, E, E, E]
HOOD_PEAK = [E, ".......1........", "......150......."]

ICONS.update({
    "vanguard": {
        "helmet": ("iron_helmet", "darksteel", [E, ".......uu.......", ".......Uu.......", E, E, E, E,
                   ".....455443.....", ".....kkkkkk.....", ".....454443.....", ".....3k3k32.....", ".....000000.....",
                   E, E, E, E]),
        "chest": ("iron_chestplate", "darksteel", [E, E, E, E, "...s........s...", E, E,
                  ".......ss.......", "......uUUu......", "......uUUu......", "......uUUu......", "......uUUu......",
                  "......uUUu......", "......uuuu......", E, E]),
        "legs": ("iron_leggings", "darksteel", _waist("....uuuUUuuu....")),
        "boots": ("iron_boots", "darksteel", _cuff("u", "U", "u")),
    },
    "barbarian": {
        "helmet": ("iron_helmet", "darksteel", ["................", "b..............b", "Bb............bB",
                   "hBb..........bBh", ".hBb........bBh.", "..hB........Bh..", E, E, E, E, E, E, E, E, E, E]),
        "chest": ("leather_chestplate", "brown", [E, E, ".FFFFF....FFFFF.", ".FfFfF....FfFfF.", E, E,
                  ".....L..........", "......L.........", ".......h........", "........L.......", ".........L......",
                  "..........L.....", E, E, E, E]),
        "legs": ("iron_leggings", "brown", _hem("F", "f")),
        "boots": ("iron_boots", "brown", _cuff("F", "f", "F")),
    },
    "ranger": {
        "helmet": ("HOOD", "forest", [E, E, E, E, E, E, E, E, E, E, E, "......VvV.......", E, E, E, E]),
        "chest": ("leather_chestplate", "forest", [E, E, E, E, E, "..........f.....", ".........f......",
                  "........F.......", ".......f........", "......f.........", ".....f..........", "....f...........",
                  E, E, E, E]),
        "legs": ("iron_leggings", "brown", _waist("....vvvVVvvv....")),
        "boots": ("iron_boots", "brown", _cuff("v", "V", "v")),
    },
    "rogue": {
        "helmet": ("HOOD", "shadow", [E, E, E, E, E, E, E, "......w.w.......", ".....MMMMm......",
                   ".....MMMmm......", ".....mmmmm......", E, E, E, E, E]),
        "chest": ("leather_chestplate", "shadow", [E, E, E, E, E, ".....L....L.....", "......L..L......",
                  ".......ss.......", "......L..L......", ".....L....L.....", E, "...LLLLsLLLL....",
                  E, E, E, E]),
        "legs": ("iron_leggings", "shadow", _waist("....LLLsLLLL....")),
        "boots": ("iron_boots", "shadow", [E, E, E, E, E, E, E, "....s.....s.....", E, E, E, E, E, E, E, E]),
    },
    "cleric": {
        "helmet": (None, "ivory", [E, ".......10.......", "......1540......", ".....15Y440.....", "....155Y4430....",
                   "....1YYYYY30....", "....155Y4430....", "....154Y4330....", "....154Y4330....", "....1YGGGGg0....",
                   "....14544330....", "....10000000....", E, E, E, E]),
        "chest": ("leather_chestplate", "ivory", [E, E, E, E, E, "......G..g......", ".......Y........",
                  "......YYY.......", ".......Y........", ".......G........", ".......G........", E, E, E, E, E]),
        "legs": ("iron_leggings", "ivory", [E, E, E, "....GGGYYGGG....", E, E, E, E, E, E, E, "....YG....Gg....",
                 E, E, E, E]),
        "boots": ("iron_boots", "ivory", _cuff("Y", "G", "g")),
    },
    "bard": {
        "helmet": (None, "crimson", [E, "............Oo..", "...........Oo...", "..........Oo....", ".........Oo.....",
                   "....1111Oo11....", "...1566544320...", "...1554443330...", "...1544433320...", "...1GYGGGGGg0...",
                   "..156544443330..", "..100000000000..", E, E, E, E]),
        "chest": ("leather_chestplate", "crimson", [E, E, E, E, E, "......Y..Y......", ".......Y........", E,
                  ".......Y........", E, ".......Y........", E, ".......Y........", E, E, E]),
        "legs": ("iron_leggings", "crimson", _hem("Y", "G")),
        "boots": ("iron_boots", "crimson", _cuff("Y", "G", "g")),
    },
    "summoner": {
        "helmet": ("HOOD", "teal", [E, E, E, E, ".......Tt.......", E, E, E, "......T.T.......", E, E, E,
                   E, E, E, E]),
        "chest": ("leather_chestplate", "teal", [E, E, E, E, E, E, E, ".......T........", "......T.T.......",
                  ".......T........", E, E, E, E, E, E]),
        "legs": ("iron_leggings", "teal", _hem("T", "t")),
        "boots": ("iron_boots", "teal", _cuff("t", "T", "t")),
    },
    "necromancer": {
        "helmet": ("HOOD", "grave", [E, E, E, E, E, E, ".....hBBBb......", ".....BcBcb......", ".....BBkBb......",
                   ".....bkbkb......", E, E, E, E, E, E]),
        "chest": ("leather_chestplate", "grave", [E, E, ".BBBBb....BBBBb.", ".BhBBb....BhBBb.", E, E, E,
                  "....BB.bb.BB....", ".......bb.......", "....BB.bb.BB....", ".......bb.......", ".....B.bb.B.....",
                  E, E, E, E]),
        "legs": ("iron_leggings", "grave", [E, E, E, E, E, E, E, E, "....B.....B.....", E, E, E, E, E, E, E]),
        "boots": ("iron_boots", "grave", _cuff("b", "B", "b")),
    },
})
ORDER = ["fighter", "vanguard", "barbarian", "ranger", "rogue", "mage", "cleric", "bard", "summoner", "necromancer"]
NAMES = {"fighter": "Duelist's Plate", "vanguard": "Bulwark Plate", "barbarian": "Berserker Hides",
         "ranger": "Ranger's Leathers", "rogue": "Shadow Garb", "mage": "Archmage Robes", "cleric": "Holy Vestments",
         "bard": "Minstrel's Garb", "summoner": "Conjurer's Mantle", "necromancer": "Gravecaller Shroud"}


def sheet(path, S=80):
    from PIL import ImageDraw
    pieces = ["helmet", "chest", "legs", "boots"]
    W = 200 + 4 * (S + 8) + 30 + 4 * 18 * 2 + 20; H = len(ORDER) * (S + 8) + 10
    img = Image.new("RGB", (W, H), (139, 139, 139)); d = ImageDraw.Draw(img)
    for r, sid in enumerate(ORDER):
        y = 6 + r * (S + 8)
        d.text((8, y + S // 2 - 6), f"{sid.title()}: {NAMES[sid]}", fill=(20, 20, 20))
        for i, p in enumerate(pieces):
            im = draw(sid, p); big = im.resize((S, S), Image.NEAREST); img.paste(big, (200 + i * (S + 8), y), big)
            x = 200 + 4 * (S + 8) + 30 + i * 36
            img.paste((55, 55, 55), (x - 2, y + S // 2 - 20, x + 34, y + S // 2 + 16))
            img.paste((139, 139, 139), (x, y + S // 2 - 18, x + 32, y + S // 2 + 14))
            two = im.resize((32, 32), Image.NEAREST); img.paste(two, (x, y + S // 2 - 18), two)
    img.save(path)


# ------------------------------------------------------------------ round 6: rules from the pixel study of the 40
# Iron's Spells icons (renders/armor/irons_pixel_study.md). Measured there -> applied here:
# - interior brightness mean 0.32 (ours was 0.39-0.46): fills sit one step darker, highlights stay (DARKEN).
# - outlines use ~4 colours: each outline pixel takes the darkest shade of the part it wraps (sel-out), lighter on
#   the top-left (0.19) than the bottom-right (0.15).
# - about 6 bright accent pixels per icon: gold or glow glints (in the overlays).
# - hoods sit in a box 1-12 x 3-11 with the back of the hood hanging on the left (HOOD rows below).
DARKEN = 0.86


def _shade(rgb, f): return tuple(max(0, min(255, round(c * f))) for c in rgb[:3]) + (255,)


def finish(im):
    px = im.load()
    cells = {(x, y) for y in range(16) for x in range(16) if px[x, y][3] > 0}
    edge = {k for k in cells if any((k[0] + dx, k[1] + dy) not in cells for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    orig = {k: px[k] for k in cells}
    for k in cells - edge:                                     # fills one step darker, top highlights kept
        p = orig[k]
        if lum(p) < 200: px[k] = _shade(p, DARKEN)
    import colorsys
    bucket = lambda p: int(colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])[0] * 12) % 12
    darkest = {}
    for k in cells - edge:                                     # darkest tone of each coloured material
        p = orig[k]
        if max(p[:3]) - min(p[:3]) < 40: continue
        b = bucket(p)
        if b not in darkest or lum(p) < lum(darkest[b]): darkest[b] = p
    for k in edge:                                             # sel-out from the part it wraps
        inside = [orig[(k[0] + dx, k[1] + dy)] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                  if (k[0] + dx, k[1] + dy) in cells and (k[0] + dx, k[1] + dy) not in edge]
        if not inside: continue
        part = max(inside, key=lambda p: max(p[:3]) - min(p[:3]))      # the most coloured neighbour names the part
        if max(part[:3]) - min(part[:3]) < 40: continue        # grey parts keep the vanilla outline
        base = darkest[bucket(part)]
        tl = (k[0], k[1] - 1) not in cells or (k[0] - 1, k[1]) not in cells
        px[k] = _shade(base, 0.62 if tl else 0.42)
    return im


def draw(set_id, piece):
    tpl, ramp_name, over = ICONS[set_id][piece]
    ramp = RAMP7[ramp_name]
    im = hood(ramp) if tpl == 'HOOD' else recolor(tpl, ramp) if tpl else blank(ramp)
    assert len(over) == 16 and all(len(r) == 16 for r in over), (set_id, piece)
    return finish(paint(im, over, ramp))
