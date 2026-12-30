"""Runebound 0.15.0 'easy to navigate' mock-ups (CubeCraft-style layout in the book look). Not the game: a PIL drawing
with the pack's own textures, to agree on the layout before the JSON UI is rebuilt.

    python3 -I navmock.py RESOURCE_PACK VANILLA_ICON_DIR OUT_DIR

Screen is 480 x 270 units (drawn 4x = 1920 x 1080); the book is 340 x 222 units (82% of the screen height).
The bright frame marks where the controller cursor sits; gold frames mark the picked thing.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

RP, VAN, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
Z = 4
SW, SH = 480, 270
BX, BY = (SW - 340) // 2, (SH - 222) // 2
DJ = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
MCW = {" ": 3, "!": 1, '"': 3, "'": 1, "(": 4, ")": 4, ",": 1, ".": 1, ":": 1, ";": 1, "<": 4, ">": 4, "@": 6,
       "I": 3, "[": 3, "]": 3, "`": 2, "f": 4, "i": 1, "k": 4, "l": 2, "t": 3, "|": 1, "·": 1, "›": 3, "‹": 3}
INK, MUTE, PURP, GOLD, BLUE = (58, 38, 20), (110, 90, 70), (170, 0, 170), (255, 214, 90), (40, 60, 200)
_f, _t = {}, {}


def font(px):
    k = round(px * Z)
    if k not in _f:
        _f[k] = ImageFont.truetype(DJ, k)
    return _f[k]


def mcw(t, s):
    return sum(MCW.get(c, 5) + 1 for c in t) * s


def text(cv, t, x, y, s=0.6, fill=INK, center_w=None, right=None):
    if center_w is not None:
        x += (center_w - mcw(t, s)) / 2
    if right is not None:
        x = right - mcw(t, s)
    f, d, xx = font(8.2 * s), ImageDraw.Draw(cv), x
    for ch in t:
        adv = (MCW.get(ch, 5) + 1) * s
        if ch != " ":
            gw = f.getlength(ch) / Z
            d.text((round((xx + (adv - 0.6 * s - gw) / 2) * Z), round(y * Z)), ch, font=f, fill=fill)
        xx += adv


def tex(path):
    if path not in _t:
        im, n = None, None
        for p in (os.path.join(RP, path + ".png"), os.path.join(VAN, os.path.basename(path) + ".png")):
            if os.path.exists(p):
                im = Image.open(p).convert("RGBA")
                js = os.path.join(RP, path + ".json")
                if os.path.exists(js):
                    import json
                    n = json.load(open(js)).get("nineslice_size")
                    n = n[0] if isinstance(n, list) else n
                break
        if im is None:
            print("missing", path)
        _t[path] = (im, n)
    return _t[path]


def img(cv, path, x, y, w, h, alpha=1.0):
    im, n = tex(path)
    if im is None:
        return
    W, H = round(w * Z), round(h * Z)
    if not n:
        out = im.resize((W, H), Image.NEAREST)
    else:
        out, (sw, sh), k = Image.new("RGBA", (W, H)), im.size, n * Z
        for a, b, c, d in ((0, n, 0, k), (n, sw - n, k, W - k), (sw - n, sw, W - k, W)):
            for e, f, g, hh in ((0, n, 0, k), (n, sh - n, k, H - k), (sh - n, sh, H - k, H)):
                if d > c and hh > g:
                    out.paste(im.crop((a, e, b, f)).resize((d - c, hh - g), Image.NEAREST), (c, g))
    if alpha < 1:
        out.putalpha(out.getchannel("A").point(lambda v: int(v * alpha)))
    cv.alpha_composite(out, (round(x * Z), round(y * Z)))


def frame(cv, x, y, w, h, col, t=1.0):
    d = ImageDraw.Draw(cv)
    for i in range(round(t * Z)):
        d.rectangle([round(x * Z) - i, round(y * Z) - i, round((x + w) * Z) + i - 1, round((y + h) * Z) + i - 1], outline=col)


def cursor(cv, x, y, w, h):
    """Where the controller cursor is: a bright double frame."""
    frame(cv, x - 1.4, y - 1.4, w + 2.8, h + 2.8, (255, 255, 255, 255), 1.0)
    frame(cv, x - 2, y - 2, w + 4, h + 4, (40, 30, 20, 200), 0.5)


def picked(cv, x, y, w, h):
    frame(cv, x, y, w, h, (226, 170, 40, 255), 1.0)


def book(title, icon=None, back=True, extra=None):
    cv = Image.new("RGBA", (SW * Z, SH * Z), (28, 28, 34, 255))
    img(cv, "textures/spellbook/book/cover_full", BX, BY, 340, 222)
    img(cv, "textures/spellbook/book/page_left", BX + 8, BY + 21, 162, 195)
    img(cv, "textures/spellbook/book/page_right", BX + 170, BY + 21, 162, 195)
    x = BX + 12
    if icon:
        img(cv, icon, x, BY + 3, 13, 13); x += 17
    text(cv, title, x, BY + 5, 0.95, GOLD)
    # header buttons, always the same place: [extra] [Back] [Close]
    hx = BX + 340 - 22
    img(cv, "textures/spellbook/book/clasp_close", hx, BY + 2, 16, 16)
    hb = {"close": (hx, BY + 2, 16, 16)}
    if back:
        hx -= 19
        img(cv, "textures/spellbook/book/clasp_back", hx, BY + 2, 16, 16)
        hb["back"] = (hx, BY + 2, 16, 16)
    for name, ic in (extra or []):
        hx -= 19
        img(cv, "textures/spellbook/book/gilt", hx, BY + 2, 16, 16)
        img(cv, ic, hx + 2, BY + 4, 12, 12)
        hb[name] = (hx, BY + 2, 16, 16)
    return cv, hb


def entry(cv, x, y, w, h, state="normal"):
    img(cv, {"normal": "textures/spellbook/book/entry", "hover": "textures/spellbook/book/entry_hover",
             "pressed": "textures/spellbook/book/entry_pressed"}[state], x, y, w, h)


def pill(cv, x, y, w, h, label, gilt=False, hover=False, s=0.75, dim=False):
    base = "gilt_pill" if gilt else "pill"
    img(cv, f"textures/spellbook/book/{base}{'_hover' if hover else ''}", x, y, w, h, 0.45 if dim else 1)
    text(cv, label, x, y + (h - 8 * s) / 2 - 0.5, s, (90, 70, 50) if dim else INK, center_w=w)


def tooltip(cv, x, y, lines, w=78):
    h = 5 + 8.5 * len(lines)
    img(cv, "textures/spellbook/book/tip", x, y, w, h)
    for i, (t, c) in enumerate(lines):
        text(cv, t, x + 4, y + 3 + 8.5 * i, 0.6, c)


def arrow(cv, x0, y0, x1, y1, col=(255, 255, 255, 235)):
    d = ImageDraw.Draw(cv)
    p0, p1 = (x0 * Z, y0 * Z), (x1 * Z, y1 * Z)
    d.line([p0, p1], fill=col, width=round(1.1 * Z))
    import math
    a = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    L = 4 * Z
    d.polygon([p1, (p1[0] - L * math.cos(a - 0.45), p1[1] - L * math.sin(a - 0.45)),
               (p1[0] - L * math.cos(a + 0.45), p1[1] - L * math.sin(a + 0.45))], fill=col)


def save(cv, name):
    cv.convert("RGB").save(os.path.join(OUT, name))
    print("wrote", name)


# ---------------------------------------------------------------------------------------------- 1. Class Table
CLASSES = [("Mage", "textures/items/mcrpg_wand"), ("Fighter", "textures/items/iron_sword"),
           ("Vanguard", "textures/items/mace"), ("Barbarian", "textures/items/iron_axe"),
           ("Ranger", "textures/items/bow_standby"), ("Rogue", "textures/items/mcrpg_dagger"),
           ("Cleric", "textures/items/mcrpg_sceptre"), ("Bard", "textures/items/mcrpg_guitar"),
           ("Summoner", "textures/items/mcrpg_summoning_staff"), ("Necromancer", "textures/items/mcrpg_scythe")]


def class_table(show_paths=False):
    cv, hb = book("Class Table", "textures/blocks/mcrpg_class_table_top", back=False)
    L = BX + 16
    text(cv, "Pick a class", L, BY + 27, 0.6, PURP)
    tiles = {}
    for i, (name, ic) in enumerate(CLASSES):
        c, r = i % 2, i // 2
        x, y, w, h = L + c * 75, BY + 37 + r * 35, 71, 31
        st = "hover" if name == "Fighter" else "normal"
        entry(cv, x, y, w, h, st)
        img(cv, ic, x + 5, y + 7.5, 16, 16)
        text(cv, name, x + 24, y + 8, 0.6 if len(name) < 10 else 0.52)
        text(cv, "yours · lvl 4" if name == "Mage" else "lvl 1", x + 24, y + 17, 0.55, PURP if name == "Mage" else MUTE)
        tiles[name] = (x, y, w, h)
    picked(cv, *tiles["Fighter"])
    cursor(cv, *tiles["Fighter"])
    # right page: the picked class
    R = BX + 180
    img(cv, "textures/spellbook/book/icon_well", R, BY + 29, 28, 28)
    img(cv, "textures/items/iron_sword", R + 5, BY + 34, 18, 18)
    text(cv, "Fighter", R + 34, BY + 31, 0.95)
    text(cv, "Level 1 · 0/42 XP", R + 34, BY + 44, 0.7, MUTE)
    rows = [("textures/spellbook/ui/act_use", "Actions", "max 3, refill as you fight"),
            ("textures/items/iron_sword", "Weapon: Sword", "only it holds Fighter skills"),
            ("textures/items/mcrpg_lunge", "First skill: Lunge", "paper + iron ingot"),
            ("textures/items/mcrpg_trial_sigil", "Next gate: level 10", "beat a Breeze in Trial Chambers")]
    for k, (ic, a, b) in enumerate(rows):
        y = BY + 66 + k * 24
        img(cv, ic, R + 2, y + 2, 14, 14)
        text(cv, a, R + 21, y + 1, 0.62)
        text(cv, b, R + 21, y + 10, 0.55, MUTE)
    text(cv, "Sword combos, 4 actions", R, BY + 166, 0.6, MUTE)
    pill(cv, R, BY + 183, 144, 24, "Become a Fighter", gilt=True, s=0.85)
    if show_paths:
        fx, fy, fw, fh = tiles["Fighter"]
        arrow(cv, fx + fw + 2, fy + fh / 2, R - 2, BY + 195)
    save(cv, "1_class_table.png" if not show_paths else "1_class_table_paths.png")


# ------------------------------------------------------------------------ 2. Weapon screen (gear page + editor)
TRIGGERS = [("textures/spellbook/ui/act_use", "Use", "btn_ps_l2", 2), ("textures/spellbook/ui/act_use_sneak", "Crouch + use", "btn_ps_l2", 0),
            ("textures/spellbook/ui/act_hit_mob", "Hit a mob", "btn_ps_r2", 0), ("textures/spellbook/ui/act_hold", "Hold use", "btn_ps_l2", 1),
            ("textures/spellbook/ui/act_seals", "Seals", None, 1)]
BAG = [("Blink", "textures/spellbook/elem/blink", "Mage · 18 mana"), ("Frost Nova", "textures/spellbook/elem/frost_nova", "Mage · 20 mana"),
       ("Empower", "textures/items/mcrpg_empower", "Rune · +8 mana"), ("Widen", "textures/items/mcrpg_widen", "Rune · +8 mana")]


def weapon(show_paths=False):
    cv, hb = book("Wand", "textures/items/mcrpg_wand", back=True,
                  extra=[("grimoire", "textures/items/mcrpg_book_apprentice")])
    L = BX + 16
    text(cv, "Pick a trigger", L, BY + 27, 0.6, PURP)
    trig = {}
    for i, (ic, name, badge, n) in enumerate(TRIGGERS):
        x, y, w, h = L, BY + 37 + i * 35, 146, 31
        entry(cv, x, y, w, h)
        img(cv, "textures/spellbook/book/icon_well", x + 4, y + 5, 21, 21)
        img(cv, ic, x + 6.5, y + 7.5, 16, 16)
        if badge:
            img(cv, f"textures/spellbook/ui/{badge}", x + 17, y + 18, 10, 10)
        text(cv, name, x + 31, y + 7.5, 0.7)
        cap = 1 if name == "Seals" else 4
        text(cv, f"{n} of {cap}" if n else "empty", x + 31, y + 17.5, 0.58, MUTE)
        for k in range(cap):
            img(cv, "textures/spellbook/book/socket", x + w - 12 - (cap - 1 - k) * 9, y + 11, 8, 8, 1 if k < n else 0.35)
        trig[name] = (x, y, w, h)
    picked(cv, *trig["Use"])
    # right page: the casting order of the picked trigger, then the bag
    R = BX + 180
    text(cv, "Use · left trigger", R, BY + 27, 0.6, PURP)
    text(cv, "22 of 100 mana", R, BY + 27, 0.6, BLUE, right=R + 144)
    slots = [("textures/spellbook/elem/arcane_bolt", "8"), ("textures/spellbook/elem/firebolt", "14"), (None, ""), (None, "")]
    sl = {}
    for k, (ic, cost) in enumerate(slots):
        x, y = R + k * 38, BY + 37
        img(cv, "textures/spellbook/book/pocket", x, y, 30, 30)
        if ic:
            img(cv, ic, x + 5, y + 5, 20, 20)
            text(cv, cost, x, y + 32, 0.55, MUTE, center_w=30)
        else:
            text(cv, str(k + 1), x, y + 11, 0.7, (170, 150, 120), center_w=30)
        if k < 3:
            text(cv, "›", x + 31, y + 11, 0.8, MUTE)
        sl[k] = (x, y, 30, 30)
    for k in range(20):   # mana pips under the slots
        img(cv, "textures/spellbook/book/pip_full" if k < 4 else "textures/spellbook/book/pip_empty", R + 2 + k * 7, BY + 79, 4, 6)
    text(cv, "Your scrolls and runes", R, BY + 93, 0.6, PURP)
    pill(cv, R + 98, BY + 89, 46, 13, "Take all out", s=0.52)
    bag = {}
    for k in range(15):
        c, r = k % 5, k // 5
        x, y = R + c * 29, BY + 106 + r * 28
        img(cv, "textures/spellbook/book/pocket", x, y, 25, 25, 1 if k < len(BAG) else 0.4)
        if k < len(BAG):
            img(cv, BAG[k][1], x + 3.5, y + 3.5, 18, 18)
        bag[k] = (x, y, 25, 25)
    text(cv, "Press a scroll: it goes in the next slot.", R, BY + 193, 0.56, MUTE)
    text(cv, "Press a filled slot: it comes back out.", R, BY + 202, 0.56, MUTE)
    cursor(cv, *bag[1])
    tooltip(cv, bag[1][0] + 12, bag[1][1] + 27, [("Frost Nova", (255, 190, 60)), ("Mage · 20 mana", (215, 205, 190)), ("Press to add", (255, 255, 255))], 66)
    if show_paths:
        for a, b in (("Use", "Crouch + use"), ("Crouch + use", "Hit a mob"), ("Hit a mob", "Hold use"), ("Hold use", "Seals")):
            ax, ay, aw, ah = trig[a]; bx_, by_, bw, bh = trig[b]
            arrow(cv, ax + 18, ay + ah - 2, ax + 18, by_ + 2, (255, 255, 255, 200))
        ux, uy, uw, uh = trig["Use"]
        arrow(cv, ux + uw + 1, uy + uh / 2, sl[0][0] - 2, sl[0][1] + 15)
        arrow(cv, sl[0][0] + 15, sl[0][1] + 31, bag[0][0] + 12, bag[0][1] - 1)
    save(cv, "2_weapon.png" if not show_paths else "2_weapon_paths.png")


def weapon_circle(show_paths=False):
    """0.15.0 b: the casting circle back (John), slots at the four D-pad directions: 1 up, 2 right, 3 down, 4 left."""
    cv, hb = book("Wand", "textures/items/mcrpg_wand", back=True,
                  extra=[("grimoire", "textures/items/mcrpg_book_apprentice")])
    L = BX + 16
    text(cv, "Pick a trigger", L, BY + 27, 0.6, PURP)
    trig = {}
    for i, (ic, name, badge, n) in enumerate(TRIGGERS):
        x, y, w, h = L, BY + 37 + i * 35, 146, 31
        entry(cv, x, y, w, h)
        img(cv, "textures/spellbook/book/icon_well", x + 4, y + 5, 21, 21)
        img(cv, ic, x + 6.5, y + 7.5, 16, 16)
        if badge:
            img(cv, f"textures/spellbook/ui/{badge}", x + 17, y + 18, 10, 10)
        text(cv, name, x + 31, y + 7.5, 0.7)
        cap = 1 if name == "Seals" else 4
        text(cv, f"{n} of {cap}" if n else "empty", x + 31, y + 17.5, 0.58, MUTE)
        for k in range(cap):
            img(cv, "textures/spellbook/book/socket", x + w - 12 - (cap - 1 - k) * 9, y + 11, 8, 8, 1 if k < n else 0.35)
        trig[name] = (x, y, w, h)
    picked(cv, *trig["Use"])
    R = BX + 180
    text(cv, "Use · left trigger", R, BY + 27, 0.6, PURP)
    text(cv, "22 of 100 mana", R, BY + 27, 0.6, BLUE, right=R + 144)
    cx, cy, rad = R + 72, BY + 79, 33
    img(cv, "textures/spellbook/book/ring", cx - 44, cy - 44, 88, 88)
    img(cv, "textures/spellbook/book/medallion_big", cx - 18, cy - 18, 36, 36)
    img(cv, "textures/items/mcrpg_wand", cx - 9, cy - 9, 18, 18)
    slots = [("textures/spellbook/elem/arcane_bolt", "8"), ("textures/spellbook/elem/firebolt", "14"), (None, ""), (None, "")]
    sl = {}
    for k, (dx, dy) in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
        x, y = cx + dx * rad - 12, cy + dy * rad - 12
        img(cv, "textures/spellbook/book/pocket", x, y, 24, 24)
        ic, cost = slots[k]
        if ic:
            img(cv, ic, x + 3.5, y + 3.5, 17, 17)
        else:
            text(cv, str(k + 1), x, y + 8, 0.7, (170, 150, 120), center_w=24)
        sl[k] = (x, y, 24, 24)
    text(cv, "casts", R, BY + 104, 0.55, MUTE); text(cv, "clockwise", R, BY + 113, 0.55, MUTE)
    for k in range(20):
        img(cv, "textures/spellbook/book/pip_full" if k < 4 else "textures/spellbook/book/pip_empty", R + 2 + k * 7, BY + 127, 4, 6)
    text(cv, "Your scrolls and runes", R, BY + 139, 0.6, PURP)
    pill(cv, R + 98, BY + 135, 46, 13, "Take all out", s=0.52)
    bag = {}
    for k in range(10):
        c, r = k % 5, k // 5
        x, y = R + c * 29, BY + 152 + r * 27
        img(cv, "textures/spellbook/book/pocket", x, y, 24, 24, 1 if k < len(BAG) else 0.4)
        if k < len(BAG):
            img(cv, BAG[k][1], x + 3.5, y + 3.5, 17, 17)
        bag[k] = (x, y, 24, 24)
    if not show_paths:
        cursor(cv, *bag[1])
        tooltip(cv, bag[1][0] + 14, bag[1][1] + 22, [("Frost Nova", (255, 190, 60)), ("Mage · 20 mana", (215, 205, 190)), ("Press to add", (255, 255, 255))], 66)
    else:
        cursor(cv, *sl[1])
        ux, uy, uw, uh = trig["Use"]
        arrow(cv, ux + uw + 1, uy + uh / 2, sl[3][0] - 2, sl[3][1] + 12)
        W = (255, 255, 255, 230)
        arrow(cv, sl[3][0] + 12, sl[3][1] - 1, sl[0][0] - 1, sl[0][1] + 12, W)
        arrow(cv, sl[0][0] + 25, sl[0][1] + 12, sl[1][0] + 12, sl[1][1] - 1, W)
        arrow(cv, sl[1][0] + 12, sl[1][1] + 25, sl[2][0] + 25, sl[2][1] + 12, W)
        arrow(cv, sl[2][0] + 12, sl[2][1] + 25, bag[2][0] + 12, bag[2][1] - 1, W)
    save(cv, "2b_weapon_circle.png" if not show_paths else "2b_weapon_circle_paths.png")


# -------------------------------------------------------------------------------------------- 3. Grimoire
CATS = [("All", "textures/items/mcrpg_book_apprentice", "8 of 63"), ("Scrolls", "textures/spellbook/elem/firebolt", "5 of 54"),
        ("Runes", "textures/items/mcrpg_empower", "2 of 3"), ("Seals", "textures/items/mcrpg_fire_seal", "1 of 6"),
        ("Your gear", "textures/items/mcrpg_wand", "what it casts")]
GRID = ["arcane_bolt", None, "blink", None, None, "firebolt", "frost_nova", None, None, None, None, None, "meteor", None, None]


def grimoire():
    cv, hb = book("Grimoire", "textures/items/mcrpg_book_apprentice", back=True)
    L = BX + 16
    text(cv, "Pages", L, BY + 27, 0.6, PURP)
    cat = {}
    for i, (name, ic, sub) in enumerate(CATS):
        x, y, w, h = L, BY + 37 + i * 35, 146, 31
        entry(cv, x, y, w, h)
        img(cv, "textures/spellbook/book/icon_well", x + 4, y + 5, 21, 21)
        img(cv, ic, x + 6.5, y + 7.5, 16, 16)
        text(cv, name, x + 31, y + 7.5, 0.7)
        text(cv, sub, x + 31, y + 17.5, 0.58, MUTE)
        cat[name] = (x, y, w, h)
    picked(cv, *cat["Scrolls"])
    R = BX + 180
    # what the cursor is on, written up (like CubeCraft's text box over the grid)
    entry(cv, R, BY + 27, 144, 44)
    img(cv, "textures/spellbook/book/icon_well", R + 5, BY + 33, 26, 26)
    img(cv, "textures/spellbook/elem/firebolt", R + 9, BY + 37, 18, 18)
    text(cv, "Firebolt", R + 36, BY + 32, 0.75)
    text(cv, "Mage · 14 mana · fire", R + 36, BY + 42, 0.56, MUTE)
    text(cv, "A bolt that sets mobs on fire.", R + 36, BY + 51, 0.56, INK)
    text(cv, "Wand, sword, axe", R + 36, BY + 60, 0.56, MUTE)
    tiles = {}
    names = sorted(os.listdir(os.path.join(RP, "textures/spellbook/dark")))
    di = 0
    for k, sp in enumerate(GRID):
        c, r = k % 5, k // 5
        x, y = R + c * 29, BY + 78 + r * 29
        img(cv, "textures/spellbook/book/pocket", x, y, 25, 25)
        if sp:
            img(cv, f"textures/spellbook/elem/{sp}", x + 3.5, y + 3.5, 18, 18)
        else:
            img(cv, "textures/spellbook/dark/" + names[(di * 5) % len(names)][:-4], x + 3.5, y + 3.5, 18, 18, 0.8); di += 1
        tiles[k] = (x, y, 25, 25)
    pill(cv, R, BY + 170, 34, 18, "‹", s=0.9, dim=True)
    text(cv, "1 of 4", R + 34, BY + 175, 0.62, MUTE, center_w=76)
    pill(cv, R + 110, BY + 170, 34, 18, "›", s=0.9)
    text(cv, "Dark pages are not found yet.", R, BY + 196, 0.56, MUTE)
    cursor(cv, *tiles[5])
    save(cv, "3_grimoire.png")


def sheet():
    ims = [Image.open(os.path.join(OUT, n)) for n in ("1_class_table.png", "2_weapon.png", "3_grimoire.png", "2_weapon_paths.png")]
    w, h = ims[0].width // 2, ims[0].height // 2
    s = Image.new("RGB", (w * 2, h * 2))
    for i, im in enumerate(ims):
        s.paste(im.resize((w, h), Image.LANCZOS), ((i % 2) * w, (i // 2) * h))
    s.save(os.path.join(OUT, "all_screens.png"))


class_table(); weapon(); weapon(True); weapon_circle(); weapon_circle(True); grimoire(); sheet()
