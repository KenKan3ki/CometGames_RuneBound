"""Runebound class armor sets: the worn model (one custom geometry per piece, bones named like the player's so the
attachable follows the body), one texture sheet per set, the four 16x16 item icons, and preview renders.

Worn textures follow the bedrock-mob skill's texture style: 5-tone hue-shifted ramps blended by smooth noise, lit from the
top left, no black outlines, detail from shapes. Each cube face is drawn from a small letter stamp (one letter per
material); same-letter areas are plates, lit on their top-left edge and shaded on their bottom-right edge where they meet
another plate. Icons use art_icons.draw (the bedrock-pixel-art skill's layer method).

    python3 -I armor_art.py OUT_DIR [set ...]      # renders sheets for the named sets (default: all)
"""
import os, sys, math
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_render
import mobkit as mk
import art_icons as ai

# ------------------------------------------------------------------------------------------------ worn texture ramps
RAMPS = {   # dark -> highlight, hue-shifted (shadows cooler or warmer, highlights yellower)
    "steel": ["#3b414b", "#5a636e", "#848e99", "#b3bcc5", "#dde3e8"],
    "chain": ["#2e333b", "#444b55", "#5e6672", "#7c8590", "#9aa3ad"],
    "gold": ["#7a4a0a", "#a8701a", "#d49a28", "#f0c040", "#fbe08a"],
    "red": ["#4a0f12", "#6e1a1c", "#962a26", "#b8402f", "#d86448"],
    "leather": ["#2e1c10", "#42291a", "#5a3a24", "#74502f", "#8e683f"],
    "blue": ["#1a1d4a", "#233472", "#2f4f96", "#4170bd", "#6797dd"],
    "purple": ["#221533", "#33224f", "#48336c", "#62498b", "#8366b0"],
}
FIXED = {"K": "#15141c", "W": "#f4f7ff", "Y": "#fff2a8", "w": "#c9d6ff"}


def rows(s):
    """A stamp from a block of text: one row per line, spaces ignored at the ends."""
    return [r.strip() for r in s.strip("\n").splitlines()]


class Piece:
    """One cube of a worn piece: bone, origin, size, inflate, a default letter and optional stamps per face."""
    def __init__(self, key, bone, origin, size, fill, inflate=0.0, faces=None, mirror_of=None, rot=None, parent=None, pivot=None):
        self.key, self.bone, self.origin, self.size, self.fill = key, bone, origin, size, fill
        self.inflate, self.faces, self.mirror_of, self.rot = inflate, faces or {}, mirror_of, rot
        self.parent, self.pivot = parent, pivot


def paint_face(S, rect, face, stamp, mats, seed):
    x0, y0, w, h = rect
    if w <= 0 or h <= 0: return
    grid = [list(stamp[y][:w].ljust(w, stamp[y][-1])) if y < len(stamp) else list(stamp[-1][:w].ljust(w, stamp[-1][-1]))
            for y in range(h)]
    for y in range(h):
        for x in range(w):
            ch = grid[y][x]
            if ch == ".": continue
            if ch in FIXED: S.put(x0 + x, y0 + y, FIXED[ch]); continue
            ramp = RAMPS[mats[ch]]
            same = lambda xx, yy: 0 <= xx < w and 0 <= yy < h and grid[yy][xx] == ch
            inside = lambda xx, yy: 0 <= xx < w and 0 <= yy < h and grid[yy][xx] != "."
            run = 1                                            # plate height at this column
            yy = y - 1
            while same(x, yy): run += 1; yy -= 1
            yy = y + 1
            while same(x, yy): run += 1; yy += 1
            bev = 0.0
            if inside(x, y - 1) and not same(x, y - 1) and run >= 3: bev += .16
            if inside(x, y + 1) and not same(x, y + 1): bev -= .2
            if inside(x - 1, y) and not same(x - 1, y): bev += .06
            if inside(x + 1, y) and not same(x + 1, y): bev -= .06
            metal = mats[ch] in ("steel", "gold", "chain")
            fy, fx = (y + .5) / h, (x + .5) / w
            spread = .12 if metal else .13
            t = .5 + spread * (.65 * mk.noise(x0 + x, y0 + y, 4, seed) + .35 * mk.noise(x0 + x, y0 + y, 2, seed + "b"))
            t += mk.FACE_LIT[face] + .12 * (.5 - fy) + .05 * (.5 - fx) + bev
            if metal and face not in ("up", "down"):
                t += .08 * math.cos((fx - .35) * math.pi)      # a soft shine down the plate
            i = max(0, min(4, int(round(t * 4))))
            S.put(x0 + x, y0 + y, ramp[i])


def build(SET, W=128, H=64):
    """Pack and paint one set. Returns (sheet image, {piece name: [bone dicts]})."""
    allp = [p for ps in SET["pieces"].values() for p in ps if not p.mirror_of]
    uv = mk.pack({p.key: [math.ceil(s) for s in p.size] for p in allp}, W, H)
    S = mk.Sheet(W, H)
    for p in allp:
        u, v = uv[p.key]; w, h, d = (math.ceil(s) for s in p.size)
        for face, rect in mk.box_faces(u, v, w, h, d).items():
            st = p.faces.get(face, p.faces.get("side" if face in ("east", "west", "south") else "_", [p.fill]))
            if isinstance(st, str): st = [st]
            paint_face(S, rect, face, st, SET["mats"], f"{SET['id']}:{p.key}:{face}")
    out = {}
    for name, ps in SET["pieces"].items():
        bones = {}
        for p in ps:
            src = next(q for q in allp if q.key == (p.mirror_of or p.key))
            b = bones.setdefault(p.bone, {"name": p.bone, "cubes": []})
            if p.parent: b["parent"] = p.parent
            if p.pivot: b["pivot"] = p.pivot
            if p.rot: b["rotation"] = p.rot
            c = {"origin": p.origin, "size": p.size, "uv": list(uv[src.key])}
            if p.inflate: c["inflate"] = p.inflate
            if p.mirror_of: c["mirror"] = True
            b["cubes"].append(c)
        out[name] = list(bones.values())
    return S.img, out


# ------------------------------------------------------------------------------------------------ player for previews
PIVOT = {"body": [0, 24, 0], "head": [0, 24, 0], "rightArm": [-5, 22, 0], "leftArm": [5, 22, 0],
         "rightLeg": [-1.9, 12, 0], "leftLeg": [1.9, 12, 0]}
SKIN, HAIR, SHIRT, PANTS, SHOE, EYE, WHITE = "#b98b6a", "#4a2f22", "#2f8f8a", "#3b3f8f", "#5a5a5a", "#3c2a5a", "#ffffff"
SW = {SKIN: (0, 0), HAIR: (4, 0), SHIRT: (8, 0), PANTS: (12, 0), SHOE: (16, 0)}


def player_tex():
    t = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    for c, (x, y) in SW.items(): d.rectangle([x, y, x + 3, y + 3], fill=c)
    d.rectangle([0, 8, 7, 15], fill=SKIN); d.rectangle([0, 8, 7, 9], fill=HAIR)
    for x in (1, 5): d.point((x, 12), fill=WHITE); d.point((x + 1, 12), fill=EYE)
    d.rectangle([3, 13, 4, 13], fill="#8a5a40"); d.rectangle([2, 14, 5, 14], fill="#6a3f2a")
    return t


def _sw(c): return {"uv": list(SW[c]), "uv_size": [1, 1]}
def _cube(o, s, side, top=None, front=None, bottom=None):
    f = {k: _sw(side) for k in ("north", "south", "east", "west")}
    f["up"] = _sw(top or side); f["down"] = _sw(bottom or side)
    if front: f["north"] = front
    return {"origin": o, "size": s, "uv": f}


def preview_geo(worn_bones, sheet_h=64):
    """Player (texture rows 0-63) plus the worn cubes (sheet placed below at v + 64)."""
    base = {
        "body": [_cube([-4, 12, -2], [8, 12, 4], SHIRT)],
        "head": [_cube([-4, 24, -4], [8, 8, 8], SKIN, top=HAIR, front={"uv": [0, 8], "uv_size": [8, 8]})],
        "rightArm": [_cube([-8, 12, -2], [4, 12, 4], SKIN)], "leftArm": [_cube([4, 12, -2], [4, 12, 4], SKIN)],
        "rightLeg": [_cube([-3.9, 0, -2], [4, 12, 4], PANTS, bottom=SHOE)],
        "leftLeg": [_cube([-0.1, 0, -2], [4, 12, 4], PANTS, bottom=SHOE)]}
    parents = {"head": "body", "rightArm": "body", "leftArm": "body", "rightLeg": "body", "leftLeg": "body"}
    bones = {n: {"name": n, "pivot": PIVOT[n], "cubes": list(c), **({"parent": parents[n]} if n in parents else {})}
             for n, c in base.items()}
    for b in worn_bones:
        if b["name"] in bones:
            for c in b["cubes"]:
                c = dict(c); c["uv"] = [c["uv"][0], c["uv"][1] + 64]; bones[b["name"]]["cubes"].append(c)
        else:
            nb = dict(b); nb["cubes"] = [dict(c, uv=[c["uv"][0], c["uv"][1] + 64]) for c in b["cubes"]]
            bones[b["name"]] = nb
    return {"format_version": "1.16.0", "minecraft:geometry": [{"description": {
        "identifier": "geometry.preview", "texture_width": 128, "texture_height": 64 + sheet_h}, "bones": list(bones.values())}]}


def preview_tex(sheet):
    t = Image.new("RGBA", (128, 64 + sheet.height), (0, 0, 0, 0))
    t.paste(player_tex(), (0, 0)); t.paste(sheet, (0, 64)); return t


POSE = {"rightArm": {"rotation": [12, 0, 6]}, "leftArm": {"rotation": [-12, 0, -6]},
        "rightLeg": {"rotation": [-10, 0, 0]}, "leftLeg": {"rotation": [10, 0, 0]}}
VIEWS = {"front": [-0.75, 0.3, -1], "back": [0.8, 0.3, 1], "side": [-1, 0.15, 0.08]}


def icon_of(SET, piece):
    """Round-4 hand-placed pixels where they exist, else the generated icon."""
    if SET["id"] in PXI.ICONS: return PXI.draw(SET["id"], piece)
    return ICON_DRAW(SET["icons"][piece])


def render_set(SET, out_dir, size=420):
    sheet, worn = build(SET)
    allb = [b for bs in worn.values() for b in bs]
    shots = geo_render.render(preview_geo(allb), preview_tex(sheet), POSE, VIEWS, size=size, fit=[0, 20, 0, 46], bg="#23262e")
    icons = SET["icons"]
    pad = 20; isz = 128
    W = size * 3; Ht = 40 + size + isz + pad * 2
    img = Image.new("RGB", (W, Ht), (35, 38, 46)); d = ImageDraw.Draw(img)
    d.text((12, 10), f"{SET['name']}  ({SET['cls']})", fill=(240, 240, 240))
    for i, v in enumerate(("front", "side", "back")):
        img.paste(shots[v], (i * size, 36))
    names = ["helmet", "chest", "legs", "boots"]
    for i, n in enumerate(names):
        ic = icon_of(SET, n).resize((isz, isz), Image.NEAREST)
        x = 30 + i * (isz + 40); y = 40 + size + pad
        img.paste((60, 60, 70), (x - 6, y - 6, x + isz + 6, y + isz + 6)); img.paste(ic, (x, y), ic)
    sx = 30 + 4 * (isz + 40)
    tile = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST)
    img.paste((60, 60, 70), (sx - 4, 40 + size + pad - 4, sx + tile.width + 4, 40 + size + pad + tile.height + 4))
    img.paste(tile, (sx, 40 + size + pad), tile)
    os.makedirs(out_dir, exist_ok=True)
    img.save(os.path.join(out_dir, f"armor_{SET['id']}.png"))
    sheet.save(os.path.join(out_dir, f"armor_{SET['id']}_sheet.png"))
    for n in names: icon_of(SET, n).save(os.path.join(out_dir, f"{SET['id']}_{n}.png"))
    return img


# ------------------------------------------------------------------------------------------------ icon ramps
ai.R.setdefault("plume", ("#2a0808", "#7a1a16", "#a82a22", "#cf4436", "#ef7a64"))
ai.R.setdefault("robe", ("#0f1230", "#233472", "#2f4f96", "#4170bd", "#6797dd"))
ai.R.setdefault("sash", ("#160c22", "#33224f", "#48336c", "#62498b", "#8366b0"))
E = "................"

# ================================================================================================ FIGHTER
FIGHTER = {"id": "fighter", "cls": "Fighter", "name": "Duelist's Plate",
           "mats": {"S": "steel", "s": "steel", "t": "steel", "G": "gold", "g": "gold", "R": "red", "r": "red",
                    "L": "leather", "C": "chain"}}
FIGHTER["pieces"] = {
    "helmet": [
        Piece("helm", "head", [-4, 24, -4], [8, 8, 8], "S", 1.0, faces={
            "north": rows("""
                SSSggSSS
                SSSggSSS
                SSSggSSS
                S..gg..S
                S..gg..S
                S......S
                S......S
                SS....SS"""),
            "side": rows("""
                SSSSSSSS
                SSSSSSSS
                SSSSSSSS
                GGGGGGGG
                SSSSSSSS
                SSSSSSSS
                SSSSSSSS
                SSSSSSSS"""),
            "up": rows("""
                SSSggSSS""")}),
        Piece("plume", "head", [-1, 33, -3], [2, 3, 8], "R", 0.0, faces={"side": ["RRRRRRRR", "RRRRRRRR", "rrrrrrrr"]}),
        Piece("plume_tail", "head", [-1, 27, 5], [2, 6, 1], "R", 0.0),
    ],
    "chest": [
        Piece("cuirass", "body", [-4, 12, -2], [8, 12, 4], "S", 1.0, faces={
            "north": rows("""
                SgSSSSgS
                SSgSSgSS
                SSSggSSS
                SSSSSSSS
                SSSSSSSS
                ssssssss
                ssssssss
                LLLGGLLL
                gRRRRRRg
                gRRggRRg
                gRRggRRg
                gRRRRRRg"""),
            "south": rows("""
                SSSSSSSS
                SSSSSSSS
                SSSSSSSS
                SSSSSSSS
                SSSSSSSS
                ssssssss
                ssssssss
                LLLLLLLL
                gRRRRRRg
                gRRRRRRg
                gRRRRRRg
                gRRRRRRg"""),
            "side": rows("""
                SSSS
                SSSS
                SSSS
                SSSS
                SSSS
                ssss
                ssss
                LLLL
                RRRR
                RRRR
                RRRR
                RRRR""")}),
        Piece("arm_r", "rightArm", [-8, 12, -2], [4, 12, 4], "C", 1.0, faces={
            "_": rows("""
                CCCC
                CCCC
                CCCC
                CCCC
                SSSS
                SSSS
                SSSS
                gggg
                SSSS
                SSSS
                SSSS
                LLLL"""), "side": rows("""
                CCCC
                CCCC
                CCCC
                CCCC
                SSSS
                SSSS
                SSSS
                gggg
                SSSS
                SSSS
                SSSS
                LLLL""")}),
        Piece("arm_l", "leftArm", [4, 12, -2], [4, 12, 4], "C", 1.0, mirror_of="arm_r"),
        Piece("pauldron_r", "rightArm", [-9.5, 22, -3], [6, 3, 6], "S", 0.5, faces={
            "_": ["SSSSSS", "SSSSSS", "GGGGGG"], "side": ["SSSSSS", "SSSSSS", "GGGGGG"], "up": ["SSSSSS"]}),
        Piece("pauldron_l", "leftArm", [3.5, 22, -3], [6, 3, 6], "S", 0.5, mirror_of="pauldron_r"),
    ],
    "legs": [
        Piece("waist", "body", [-4, 12, -2], [8, 4, 4], "L", 0.5),
        Piece("leg_r", "rightLeg", [-3.9, 0, -2], [4, 12, 4], "S", 0.5, faces={
            "_": rows("""
                SSSS
                SSSS
                SSSS
                SSSS
                SSSS
                SGGS
                SGGS
                CCCC
                CCCC
                CCCC
                CCCC
                CCCC"""), "side": rows("""
                SSSS
                SSSS
                SSSS
                SSSS
                SSSS
                SSSS
                SSSS
                CCCC
                CCCC
                CCCC
                CCCC
                CCCC""")}),
        Piece("leg_l", "leftLeg", [-0.1, 0, -2], [4, 12, 4], "S", 0.5, mirror_of="leg_r"),
    ],
    "boots": [
        Piece("boot_r", "rightLeg", [-3.9, 0, -2], [4, 6, 4], "S", 1.0, faces={
            "_": ["GGGG", "SSSS", "SSSS", "SSSS", "SSSS", "LLLL"], "side": ["GGGG", "SSSS", "SSSS", "SSSS", "SSSS", "LLLL"],
            "down": ["LLLL"]}),
        Piece("boot_l", "leftLeg", [-0.1, 0, -2], [4, 6, 4], "S", 1.0, mirror_of="boot_r"),
    ],
}
FIGHTER["icons"] = {
    "helmet": [
        ("steel", [E, E, E, ".....######.....", "...##########...", "..############..", "..############..",
                   "..############..", "..###......###..", "..###......###..", "..###......###..", "...##......##...", E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, "..############..", ".......##.......", ".......##.......", E, E, E, E, E, E]),
        ("plume", [E, "......###.......", ".....#####......", ".......###......", E, E, E, E, E, E, E, E, E, E, E, E]),
    ],
    "chest": [
        ("steel", [E, ".###......###...", "####......####..", "#####....#####..", ".##############.", "..############..",
                   "..############..", "..############..", "..############..", E, E, E, E, E, E, E]),
        ("gold", [E, E, E, ".....#....#.....", "......####......", E, E, E, E, E, E, E, E, E, E, E]),
        ("leather", [E, E, E, E, E, E, E, E, E, "..############..", E, E, E, E, E, E]),
        ("plume", [E, E, E, E, E, E, E, E, E, E, "...##########...", "...##########...", "...##########...",
                   "....########....", E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, ".......##.......", ".......##.......", "......####......", ".......##.......", E, E, E]),
    ],
    "legs": [
        ("steel", [E, E, "...##########...", "...##########...", "...##########...", "...####..####...",
                   "...###....###...", "...###....###...", "...###....###...", "...###....###...", "...###....###...",
                   "...###....###...", "...###....###...", E, E, E]),
        ("leather", [E, E, "...##########...", E, E, E, E, E, E, E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, "....#......#....", "...###....###...", "....#......#....", E, E, E, E, E, E]),
    ],
    "boots": [
        ("steel", [E, E, E, E, E, "...###....###...", "...###....###...", "...###....###...", "...###....###...",
                   "..####....####..", ".#####....#####.", ".#####....#####.", E, E, E, E]),
        ("gold", [E, E, E, E, "...###....###...", E, E, E, E, E, E, E, E, E, E, E]),
        ("leather", [E, E, E, E, E, E, E, E, E, E, E, ".#####....#####.", E, E, E, E]),
    ],
}

# ================================================================================================ MAGE
MAGE = {"id": "mage", "cls": "Mage", "name": "Archmage Robes",
        "mats": {"B": "blue", "b": "blue", "G": "gold", "g": "gold", "P": "purple", "p": "purple", "L": "leather"}}
HAT_ROT = [-10, 0, 0]
MAGE["pieces"] = {
    "helmet": [
        Piece("brim", "head", [-6, 31, -6], [12, 1, 12], "B", 0.0, faces={"_": ["bbbbbbbbbbbb"], "side": ["bbbbbbbbbbbb"],
                                                                            "down": ["PPPPPPPPPPPP"]}),
        Piece("cone1", "hat1", [-3.5, 32, -3.5], [7, 4, 7], "B", 0.0, faces={
            "north": ["BBBBBBB", "BBBBBBB", "BBBWBBB", "GGGGGGG"], "side": ["BBBBBBB", "BBBBBBB", "BBBBBBB", "GGGGGGG"]},
            parent="head", pivot=[0, 32, 0], rot=[-6, 0, 3]),
        Piece("cone2", "hat2", [-2.5, 36, -2.5], [5, 4, 5], "B", 0.0, parent="hat1", pivot=[0, 36, 0], rot=[-10, 0, 4]),
        Piece("cone3", "hat3", [-1.5, 40, -1.5], [3, 3, 3], "B", 0.0, parent="hat2", pivot=[0, 40, 0], rot=[-14, 0, 5]),
        Piece("tip", "hat4", [-0.5, 43, -0.5], [1, 3, 1], "B", 0.0, parent="hat3", pivot=[0, 43, 0], rot=[-24, 0, 8],
              faces={"_": ["b"]}),
    ],
    "chest": [
        Piece("robe", "body", [-4, 12, -2], [8, 12, 4], "B", 1.0, faces={
            "north": rows("""
                BGBBBBGB
                BBGbbGBB
                BBBGGBBB
                BWBGGBBB
                BBBGGBBB
                BBBGGBBB
                BBBGGBBB
                PPPgGPPP
                BBBGGBBB
                BBBGGBWB
                BBBGGBBB
                BBBGGBBB"""),
            "south": rows("""
                GGGGGGGG
                BBBBBBBB
                BBBBBBBB
                BBBBBBBB
                BBBBBBBB
                BBBBWBBB
                BBBBBBBB
                PPPPPPPP
                BBBBBBBB
                BBBBBBBB
                BBBBBBBB
                BBBBBBBB"""),
            "side": rows("""
                BBBB
                BBBB
                BBBB
                BBBB
                BBBB
                BBBB
                BBBB
                PPPP
                BBBB
                BBBB
                BBBB
                BBBB""")}),
        Piece("sleeve_r", "rightArm", [-8, 15, -2], [4, 9, 4], "B", 1.0, faces={
            "_": ["GGGG", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB"],
            "side": ["GGGG", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB", "BBBB"]}),
        Piece("sleeve_l", "leftArm", [4, 15, -2], [4, 9, 4], "B", 1.0, mirror_of="sleeve_r"),
        Piece("cuff_r", "rightArm", [-9, 13, -3], [6, 3, 6], "B", 0.5, faces={
            "_": ["bbbbbb", "bbbbbb", "GGGGGG"], "side": ["bbbbbb", "bbbbbb", "GGGGGG"], "down": ["PPPPPP"]}),
        Piece("cuff_l", "leftArm", [3, 13, -3], [6, 3, 6], "B", 0.5, mirror_of="cuff_r"),
    ],
    "legs": [
        Piece("sash", "body", [-4, 12, -2], [8, 4, 4], "B", 0.5),
        Piece("skirt_r", "rightLeg", [-3.9, 0, -2], [4, 12, 4], "B", 0.75, faces={
            "north": ["BBBG"] * 12, "_": ["BBBB"] * 12, "side": ["BBBB"] * 12}),
        Piece("hem_r", "rightLeg", [-4.9, 3, -2.5], [5, 3, 5], "B", 0.5, faces={
            "_": ["bbbbb", "bbbbb", "GGGGG"], "side": ["bbbbb", "bbbbb", "GGGGG"], "down": ["PPPPP"], "up": ["bbbbb"]}),
        Piece("skirt_l", "leftLeg", [-0.1, 0, -2], [4, 12, 4], "B", 0.75, mirror_of="skirt_r"),
        Piece("hem_l", "leftLeg", [-0.1, 3, -2.5], [5, 3, 5], "B", 0.5, mirror_of="hem_r"),
    ],
    "boots": [
        Piece("shoe_r", "rightLeg", [-3.9, 0, -2], [4, 3, 4], "P", 1.0, faces={
            "_": ["GGGG", "PPPP", "pppp"], "side": ["GGGG", "PPPP", "pppp"], "down": ["pppp"]}),
        Piece("toe_r", "rightLeg", [-2.9, 0, -5], [2, 2, 2], "P", 0.0, faces={"_": ["pp", "pp"]}),
        Piece("toe_tip_r", "rightLeg", [-2.4, 1.5, -6], [1, 1, 1], "P", 0.0, faces={"_": ["G"]}),
        Piece("shoe_l", "leftLeg", [-0.1, 0, -2], [4, 3, 4], "P", 1.0, mirror_of="shoe_r"),
        Piece("toe_l", "leftLeg", [0.9, 0, -5], [2, 2, 2], "P", 0.0, mirror_of="toe_r"),
        Piece("toe_tip_l", "leftLeg", [1.4, 1.5, -6], [1, 1, 1], "P", 0.0, mirror_of="toe_tip_r"),
    ],
}
MAGE["icons"] = {
    "helmet": [
        ("robe", [E, "...........##...", "..........##....", ".........###....", "........####....", ".......#####....",
                  "......######....", ".....#######....", ".....########...", "....##########..", E,
                  ".##############.", "################", E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, "....##########..", "....##########..", E, E, E, E, E]),
        (None, [E, E, E, E, E, E, "........w.......", E, E, E, E, E, E, E, E, E]),
    ],
    "chest": [
        ("robe", [E, ".###......###...", "####......####..", "#####....#####..", ".##############.", "..############..",
                  "..############..", "..############..", "..############..", "..############..", "..############..",
                  "..############..", "..############..", "..############..", E, E]),
        ("gold", [E, E, E, E, E, ".....#....#.....", "......####......", ".......##.......", ".......##.......", E,
                  ".......##.......", ".......##.......", ".......##.......", "..############..", E, E]),
        ("sash", [E, E, E, E, E, E, E, E, E, "..#####..#####..", E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, ".......##.......", E, E, E, E, E, E]),
        (None, [E, E, E, E, E, E, "...w............", E, E, E, E, "............w...", E, E, E, E]),
    ],
    "legs": [
        ("robe", [E, E, "...##########...", "...##########...", "...##########...", "...####..####...",
                  "...####..####...", "..#####..#####..", "..#####..#####..", "..#####..#####..", ".######..######.",
                  ".######..######.", E, E, E, E]),
        ("sash", [E, E, "...##########...", E, E, E, E, E, E, E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, E, E, ".######..######.", E, E, E, E]),
    ],
    "boots": [
        ("sash", [E, E, E, E, E, E, "....###...###...", "....###...###...", "...####..####...", ".#####..#####....",
                  "######.######...", E, E, E, E, E]),
        ("gold", [E, E, E, E, E, "....###...###...", E, E, E, E, E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, "#.......#.......", E, E, E, E, E, E]),
    ],
}


# ================================================================================================ icons, v2 (after the
# texture pack study: vanilla iron armor, Pixel Perfection). Rules taken from them:
# - 7 colours per material like vanilla: a two-tone outline in the material's own dark (lighter on the top-left
#   side, darker on the bottom-right), then deep, shade, mid, light, highlight. No shared near-black outline.
# - Mostly flat mid tone, a lit rim on the top-left edges, a shaded rim inside the bottom-right edges, the deep tone
#   in bottom-right corners, white highlight only where both top and left are open.
# - One main material and one small accent; inner details are lines in the same material's darker tones, not stripes
#   of another material across the whole item.
IR = {  # outline top, outline bottom, deep, shade, mid, light, highlight
    "steel": ("#2d2d33", "#18181c", "#6b6c73", "#96989e", "#c6c7cb", "#d9dadd", "#ffffff"),
    "gold": ("#5b3a08", "#3a2304", "#a0610e", "#c98d1e", "#eab53a", "#f8d870", "#fff6c8"),
    "red": ("#4a0f12", "#2e0709", "#6e1a1c", "#962a26", "#b8402f", "#d86448", "#f29a80"),
    "blue": ("#1c2258", "#10143a", "#2a3d80", "#3558a6", "#4876c4", "#6d9ce2", "#b4d0f8"),
    "purple": ("#2c1c44", "#1a1029", "#3d2a5e", "#523b7c", "#6a4f97", "#8a6dbb", "#c0aae2"),
    "leather": ("#3a2516", "#1e120a", "#523621", "#6b482c", "#86603a", "#a07a4c", "#c49a64"),
}
IFIX = {"k": "#1b1b20", "w": "#ffffff", "y": "#fff2a8", "d": "#1c2258"}


def draw_icon(layers):
    """layers: (material, 16 rows). Fill chars: '#' auto shade, H L M D E force highlight/light/mid/shade/deep.
    Material None: detail pixels from IFIX ('x' erases)."""
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = im.load()
    hexa = lambda h: tuple(int(h.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
    for mat, rws in layers:
        cells = {(x, y) for y, r in enumerate(rws) for x, ch in enumerate(r) if ch != "."}
        if mat is None:
            for (x, y) in cells:
                ch = rws[y][x]; px[x, y] = (0, 0, 0, 0) if ch == "x" else hexa(IFIX[ch])
            continue
        ot, ob, deep, shade, mid, light, hi = (hexa(c) for c in IR[mat])
        outl = {}
        for (x, y) in cells:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q in cells or not (0 <= q[0] < 16 and 0 <= q[1] < 16): continue
                dark = dx == 1 or dy == 1                      # the outline lies below or right of the fill
                outl[q] = ob if (dark or outl.get(q) == ob) else ot
        lit = {(x, y) for (x, y) in cells if (x, y - 1) not in cells or (x - 1, y) not in cells}
        soft = tuple((a + b) // 2 for a, b in zip(ot, deep))   # sel-out: lighter line beside lit edges
        for q, c in outl.items():
            if c == ot and ((q[0], q[1] + 1) in lit or (q[0] + 1, q[1]) in lit) and \
               ((q[0], q[1] + 1) in cells and (q[0], q[1] + 2) in cells or (q[0] + 1, q[1]) in cells and (q[0] + 2, q[1]) in cells):
                c = soft if IR[mat][0] != IR["steel"][0] else c   # keep vanilla's dark top line on steel
            px[q] = c
        for (x, y) in cells:
            up, left = (x, y - 1) not in cells, (x - 1, y) not in cells
            down, right = (x, y + 1) not in cells, (x + 1, y) not in cells
            ch = rws[y][x]
            if ch in "HLMDE": col = {"H": hi, "L": light, "M": mid, "D": shade, "E": deep}[ch]
            elif up and left: col = hi
            elif up or left: col = light
            elif down and right: col = deep
            elif down or right: col = shade
            else: col = mid
            px[x, y] = col
    return im


FIGHTER["icons"] = {
    "helmet": [
        ("steel", [E, E, E, ".....######.....", "....########....", "...##########...", "...##########...",
                   "...##########...", "...###....###...", "...##......##...", "...##......##...", "....#......#....", E, E, E, E]),
        (None, [E, E, E, E, E, E, E, E, "......kkkk......", ".....kkkkkk.....", ".....kkkkkk.....", ".....kkkkkk.....",
                E, E, E, E]),
        ("gold", [E, E, E, E, E, E, ".......##.......", ".......##.......", ".......##.......", ".......##.......", E,
                  E, E, E, E, E]),
        ("red", [".......##.......", ".......##.......", ".......##.......", E, E, E, E, E, E, E, E, E, E, E, E, E]),
    ],
    "chest": [
        ("steel", [E, E, E, "..####....####..", "..#####..#####..", "..####E##E####..", "..#####EE#####..",
                   "...##########...", "....########....", "....########....", "....########....", "....########....",
                   "....########....", ".....######.....", E, E]),
        ("red", [E, E, E, E, E, E, E, E, E, ".....######.....", ".....######.....", ".....######.....", ".....######.....",
                 ".....######.....", E, E]),
        ("gold", [E, E, E, E, E, E, E, E, ".......##.......", E, E, E, E, E, E, E]),
    ],
    "legs": [
        ("steel", [E, E, "....DDDDDDDD....", "...##########...", "...####EE####...", "...####..####...", "...###....###...",
                   "...###....###...", "...H##....##H...", "...###....###...", "...###....###...", "...###....###...",
                   "...###....###...", E, E, E]),
        ("gold", [E, E, ".......##.......", E, E, E, E, E, E, E, E, E, E, E, E, E]),
    ],
    "boots": [
        ("steel", [E, E, E, E, "...###....###...", "...###....###...", "...###....###...", "...###....###...",
                   "...###....###...", "..####....####..", ".#####....#####.", ".#####....#####.", E, E, E, E]),
        ("gold", [E, E, E, "...###....###...", E, E, E, E, E, E, E, E, E, E, E, E]),
    ],
}
MAGE["icons"] = {
    "helmet": [
        ("blue", [E, "...........##...", "..........##....", ".........###....", "........####....", ".......#####....",
                  "......######....", ".....#######....", ".....########...", "....#########...", E, E, E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, E, "....DDD##DDDDD..", E, E, E, E, E]),
        ("blue", [E, E, E, E, E, E, E, E, E, E, E, ".##############.", ".##############.", E, E, E]),
        (None, [E, E, E, E, E, E, ".........w......", E, E, E, E, E, E, E, E, E]),
    ],
    "chest": [
        ("blue", [E, E, "..####....####..", ".######..######.", ".##############.", ".##############.",
                  "..############..", "...##########...", "...##########...", "...##########...", "...##########...",
                  "..############..", "..############..", "..############..", E, E]),
        ("gold", [E, E, E, E, "......#..#......", "......#..#......", "......#..#......", "......#..#......",
                  "......#..#......", "......#..#......", "......#..#......", "......#..#......", "......#..#......",
                  "......#..#......", E, E]),
        (None, [E, E, E, E, ".......dd.......", ".......dd.......", ".......dd.......", ".......dd.......",
                ".......dd.......", ".......dd.......", ".......dd.......", ".......dd.......", ".......dd.......",
                ".......dd.......", E, E]),
        (None, [E, E, E, E, E, E, "....w...........", E, E, E, E, "...........w....", E, E, E, E]),
    ],
    "legs": [
        ("blue", [E, E, "....########....", "...##########...", "...##########...", "...####..####...",
                  "...####..####...", "...####..####...", "...####..####...", "..#####..#####..", "..#####..#####..",
                  "..#####..#####..", E, E, E, E]),
        ("gold", [E, E, E, E, E, E, E, E, E, E, E, "..#####..#####..", E, E, E, E]),
    ],
    "boots": [
        ("purple", [E, E, E, E, E, E, "....###....###..", "....###....###..", ".#..###.#..###..", ".######.######..",
                    "..#####..#####..", E, E, E, E, E]),
        ("gold", [E, E, E, E, E, "....###....###..", E, E, E, E, E, E, E, E, E, E]),
    ],
}
ICON_DRAW = draw_icon
import armor_icons_vt as PXI

SETS = {s["id"]: s for s in (FIGHTER, MAGE)}

if __name__ == "__main__":
    out = sys.argv[1]
    for sid in (sys.argv[2:] or list(SETS)):
        render_set(SETS[sid], out); print("ok", sid)
