"""Draws the Kitchen Counter's screen from the numbers in kitchen_ui.py and what the scripts really put in its slots (rec_counter.mjs).
python3 kitchen_show.py RP VANILLA_UI VANILLA_ITEMS slots.json SHOT.png OUT.png. Not a game screenshot: the inventory and the frames are the game's own and drawn by hand here."""
import json, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../hud")]
import kitchen_ui as K, render_hud as R
RP, VU, VI, ST, SHOT, OUT = sys.argv[1:7]
T = R.Hud(RP, VI); G = (64, 64, 64); COL = {"4": (170, 0, 0), "2": (0, 130, 0), "8": (85, 85, 85), "r": G, "f": (255, 255, 255)}
load = lambda p: Image.open(p).convert("RGBA")
VAN = {"cooked_beef": "beef_cooked", "cooked_chicken": "chicken_cooked", "milk_bucket": "bucket_milk", "pumpkin": "pumpkin_side"}
def icon(i):
    n = i.split(":")[1]
    return None if n == "kitchen_blank" else load(f"{RP}/textures/items/mcrpg_{n}.png" if i.startswith("mcrpg:") else f"{VI}/{VAN.get(n, n)}.png")
def wide(t):
    o = i = 0
    while i < len(t):
        if t[i] == "§": i += 2; continue
        o += len(R.glyph(t[i])) + 1; i += 1
    return o
class C:
    def __init__(s, im, z, x=0, y=0): s.im, s.z, s.x, s.y = im, z, x, y
    def at(s, x, y): return C(s.im, s.z, s.x + x, s.y + y)
    def put(s, im, x, y, w=None, h=None): im = im.resize((round((w or im.width) * s.z), round((h or im.height) * s.z)), 0); s.im.alpha_composite(im, (round((s.x + x) * s.z), round((s.y + y) * s.z)))
    def nine(s, name, x, y, w, h, b=None):
        im = load(f"{VU}/{name}.png"); j = Path(f"{VU}/{name}.json"); m = json.loads(j.read_text()) if j.exists() else {}; b = b or m.get("nineslice_size", 1)
        if "base_size" in m: im = im.resize(tuple(m["base_size"]), 0)
        W, H = im.size; o = Image.new("RGBA", (w, h)); xs, ys = [(0, b, 0, b), (b, W - b, b, w - b), (W - b, W, w - b, w)], [(0, b, 0, b), (b, H - b, b, h - b), (H - b, H, h - b, h)]
        for a, c, x0, x1 in xs:
            for d, e, y0, y1 in ys: o.paste(im.crop((a, d, c, e)).resize((x1 - x0, y1 - y0), 0), (x0, y0))
        s.put(o, x, y)
    def pic(s, name, x, y): s.put(load(f"{VU}/{name}.png"), x, y)
    def text(s, t, x, y, col=G, shadow=False): T.Z = s.z; T.text(s.im, t, s.x + x, s.y + y, col, shadow)
    def mid(s, t, x, w, y, col=G): s.text(t, x + (w - wide(t)) / 2, y, col)
    def item(s, i, n, x, y, cell, size):
        im = icon(i); p = (cell - size) / 2
        if im: s.put(im, x + p, y + p, size, size)
        if im and n > 1: t = str(n); s.text(t, x + cell - 1 - wide(t) + 1, y + cell - 8 - (0 if cell == 18 else 2), (255, 255, 255), True)
def lines(t, w):
    out = []
    for ln in t.split("\n"):
        col = G
        if ln.startswith("§"): col, ln = COL[ln[1]], ln[2:]
        now = ""
        for word in ln.split(" "):
            if now and wide(now + " " + word) > w: out.append((now, col)); now = word
            else: now = (now + " " + word).strip()
        out.append((now, col))
    return out
clean = lambda n: n.split("§h§r")[-1]
def machine(c, o, st):
    s, it, big = o["cell"], o["item"], o["big"]; sl = st["slots"]; veil = load(f"{RP}/textures/spell_ui/kitchen/veil.png"); red = Image.new("RGBA", (1, 1), (217, 77, 77, 255))
    for k, (x, y) in enumerate(o["in"]):
        c.nine("cell_image", x, y, s, s); g, x1 = sl[5 + k], sl[k]
        if g and K.LACK in g["name"]: c.put(red, x + 1, y + 1, s - 2, s - 2)
        if g: c.item(g["id"], g["n"], x, y, s, it)
        c.put(veil, x + 1, y + 1, s - 2, s - 2)
        if x1: c.item(x1["id"], x1["n"], x, y, s, it)
    x, y = o["out"]; c.nine("cell_image", x, y, big, big)
    if sl[4] and K.HIDDEN not in sl[4]["name"]: c.item(sl[4]["id"], sl[4]["n"], x, y, big, it)
    elif sl[K.RESULT]: c.item(sl[K.RESULT]["id"], sl[K.RESULT]["n"], x, y, big, it); c.put(veil, x + 1, y + 1, big - 2, big - 2)
    ax, ay = o["arrow"]; c.put(load(f"{VU}/arrow_large.png"), ax, ay, 22, 15)
def words(c, o, st):
    x, y, w = o["text"]
    for k, (t, col) in enumerate(lines(clean(st["slots"][10]["name"]), w)): c.mid(t, x, w, y + 10 * k, col)
def page(c, o, st, width):
    s, it = o["cell"], o["item"]; gx, gy = o["grid"]; sl = st["slots"]; title = clean(sl[K.HEAD]["name"])
    for i, d in enumerate(sl[K.BOOK:K.BOOK + K.PER_PAGE]):
        if K.HIDDEN in d["name"]: continue
        x, y = gx + s * (i % K.COLS), gy + s * (i // K.COLS); k = "darkgrey" if K.LOCKED in d["name"] else "red" if K.LACK in d["name"] else "normal"
        c.nine(f"cell_image_{k}", x, y, s, s, 1); c.item(d["id"], 1, x, y, s, it)
        if k == "darkgrey": c.put(Image.new("RGBA", (1, 1), (0, 0, 0, 128)), x + 1, y + 1, s - 2, s - 2); c.pic("lock", x + s - 9, y + s - 9)
        if d["id"] == st["dish"]: c.nine("square_image_border_white", x, y, s, s, 1)
    tx, ty, tw = o["turn"]; k = 16 if s == 28 else 8
    for n, x, im in ((K.PREV, tx, "arrowLeft"), (K.NEXT, tx + tw - s, "arrowRight")):
        if K.HIDDEN not in sl[n]["name"]: c.nine("cell_image_normal", x, ty, s, s, 1); c.put(load(f"{VU}/{im}.png"), x + (s - k) / 2, ty + (s - k) / 2, k, k)
    c.mid(clean(sl[K.PAGE_NO]["name"]), tx, tw, ty + (s - 8) // 2)
    fx, fy = o["filter"]; tw = width - 46
    c.text(title, 8 + tw - wide(title) if s == 18 else 8, o["head"]); c.put(load(f"{VU}/craft_toggle_" + ("on" if "{on}" in sl[K.FILTER]["name"] else "off") + ".png"), width + fx - 27, fy, 27, 15)
def open_tab(st): return next(n for (n, *_), i in zip(K.TABS, K.TAB_SLOTS) if K.CHOSEN in st["slots"][i]["name"])
def tabicon(c, t, x, y):
    im = load(f"{VU}/{Path(t).name}.png") if "textures/ui" in t else load(f"{RP}/{t}.png"); c.put(im, x - im.width / 2, y - im.height / 2)
def tv(c, st):
    """The whole thing: 326 wide, 166 high, with 23 above it for the tabs."""
    W, H = K.PAGE; b = c.at(0, 23); tab = open_tab(st)
    for front in (0, 1):
        for i, (n, _, t) in enumerate(K.TABS):
            if (n == tab) != bool(front): continue
            c.nine(f"TabTop{'Front' if front else 'Back'}{'LeftMost' if not i else ''}", 25 * i, 0, 25, 27, 4) if front else c.nine(f"TabTopBack{'LeftMost' if not i else ''}", 25 * i, 0, 25, 27, 4); tabicon(c, t, 25 * i + 12.5, 13)
        if not front: b.nine("dialog_background_opaque", 0, 0, W, H)
    i = [t[0] for t in K.TABS].index(tab); c.nine(f"TabTopFront{'LeftMost' if not i else ''}", 25 * i, 0, 25, 27, 4); tabicon(c, K.TABS[i][2], 25 * i + 12.5, 13)
    page(b, K.TV, st, W)
    m = b.at(W + 4, 0); W2 = K.SIZE[0]; t = c.at(W + 4 + W2 - 84, 0); t.nine("toolbar_background", 0, 0, 84, 28)
    m.nine("dialog_background_opaque", 0, 0, W2, H); b.nine("recipe_back_panel", W - 4, 3, 12, H - 6)
    for k, (ic, tex) in enumerate((("recipe_book_icon", "recipe_book_button_borderless_lightpressed"), ("inventory_icon", "recipe_book_button_borderless_light"))): t.nine(tex, 8 + 26 * k, 4, 25, 18); t.pic(ic, 11 + 26 * k, 5)
    t.pic("close_button_default_light", 63, 5)
    m.mid("Kitchen Counter", 0, W2, 5); machine(m, K.TV, st); words(m, K.TV, st); m.text("Inventory", 7, 76)
    for k in range(36):
        x, y = 7 + 18 * (k % 9), 141 if k < 9 else 85 + 18 * (k // 9 - 1); m.nine("cell_image", x, y, 18, 18)
        if st["bag"][k]: m.item(*st["bag"][k], x, y, 18, 16)
def phone(c, st, W, H, bag=False):
    top, h = 2, H - 38; pg = round((W - 4) - 31 - 4 - ((W - 4) / 2 - 31) - 31); x0 = 2; tab = open_tab(st); y = lambda i: top + (29 * i if i < 5 else h - 29)
    tabs = [(0, "TopMost", K.TABS[0][2], False)] if bag else [(i, "" if i else "TopMost", t, n == tab) for i, (n, _, t) in enumerate(K.TABS)]
    tabs.append((5, "BottomMost", "textures/ui/inventory_icon", bag))
    for i, end, _, front in tabs:
        if not front: c.nine(f"TabLeftBack{end}", x0, y(i), 35, 29, 4)
    c.nine("background_panel", x0 + 31, top, pg, h); c.nine("TabRightBackTopMost", W - 2 - 35, top, 35, 29, 4)
    for i, end, t, front in tabs:
        if front: c.nine(f"TabLeftFront{end}", x0, y(i), 35, 29, 4)
        tabicon(c, t, x0 + 16, y(i) + 14.5)
    p = c.at(x0 + 31, top); rx = x0 + 31 + pg + 4; rw = W - 2 - 31 - rx; c.nine("recipe_back_panel", rx - 8, top + 2, 12, h - 4); c.nine("background_panel", rx, top, rw, h); c.pic("close_button_default_light", W - 2 - 23, top + 7)
    if bag:
        p.text("Inventory", 8, 10); gx, gy = K.PHONE["grid"]
        for k in range(27):
            x, y = gx + 28 * (k % 7), gy + 28 * (k // 7); p.nine("cell_image", x, y, 28, 28); it = st["bag"][9 + k]
            if it: p.item(*it, x, y, 28, 24)
    else: page(p, K.PHONE, st, 206)
    r = c.at(rx, top); r.mid("Kitchen Counter", 0, rw, 9, (76, 76, 76)); w, hh = K.PHONE["size"]; m = r.at((rw - w) / 2, (h - hh) / 2 + 4); machine(m, K.PHONE, st); words(m, K.PHONE, st)
    b = c.at((W - 260) / 2, H - 36); b.nine("dialog_background_opaque", 0, 0, 260, 36)
    for k in range(9):
        b.nine("cell_image", 4 + 28 * k, 4, 28, 28)
        if st["bag"][k]: b.item(*st["bag"][k], 4 + 28 * k, 4, 28, 24)
if __name__ == "__main__":
    S = json.load(open(ST)); z = 4; w, h = 326 * z, 189 * z; o = Image.new("RGBA", (w + 80, 30 + (h + 80) * len(S)), (26, 22, 34, 255))
    for i, s in enumerate(S): y = 80 + i * (h + 80); T.Z = 4; T.text(o, s["title"], 10, (y - 48) / 4, (249, 223, 136), True); tv(C(o, z, 10, y / 4), s)
    o.convert("RGB").save(OUT)
    for k, s in enumerate(S):
        shot = Image.open(SHOT).convert("RGBA"); shot.alpha_composite(Image.new("RGBA", shot.size, (0, 0, 0, 102))); W, H = shot.width // 5, shot.height // 5; phone(C(shot, 5), s, W, H, s.get("bagtab", False)); shot.convert("RGB").save(OUT.replace(".png", f"-phone{k or ''}.png"))
    print(o.size, shot.size, (W, H))
