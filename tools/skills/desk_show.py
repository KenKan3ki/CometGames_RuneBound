"""Draws the Scribing Desk's screen from the numbers in desk_ui.py and what the scripts really put in its slots (rec_desk.mjs).
python3 desk_show.py RP VANILLA_UI VANILLA_FLAT slots.json SHOT.png OUT.png. Not a game screenshot: the inventory and the frames are drawn by hand here."""
import json, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../food"), str(HERE / "../hud")]
import desk_ui as D, kitchen_show as S
K, C, VU, VI = S.K, S.C, S.VU, S.VI
S.VAN.update({"beef": "beef_raw", "blue_ice": "blue_ice", "bone_block": "bone_block_side", "bone_meal": "dye_powder_white", "book": "book_normal", "cactus": "cactus_side", "candle": "candle", "clock": "clock_item", "cobblestone": "cobblestone", "compass": "compass_item", "fermented_spider_eye": "spider_eye_fermented", "fire_charge": "fireball", "firework_rocket": "fireworks", "fishing_rod": "fishing_rod_uncast", "glass": "glass", "glass_bottle": "potion_bottle_empty", "glistering_melon_slice": "melon_speckled", "glow_ink_sac": "dye_powder_glow", "gold_block": "gold_block", "golden_carrot": "carrot_golden", "gravel": "gravel", "ice": "ice", "ink_sac": "dye_powder_black", "iron_block": "iron_block", "lapis_lazuli": "dye_powder_blue", "magma_block": "magma", "moss_block": "moss_block", "mossy_cobblestone": "cobblestone_mossy", "note_block": "noteblock", "oak_planks": "planks_oak", "obsidian": "obsidian", "piston": "piston_side", "pointed_dripstone": "pointed_dripstone_down_tip", "poppy": "flower_rose", "porkchop": "porkchop_raw", "redstone": "redstone_dust", "sand": "sand", "shield": "empty_armor_slot_shield", "slime_ball": "slimeball", "soul_sand": "soul_sand", "target": "target_side", "torch": "torch_on", "tripwire_hook": "trip_wire_source", "vine": "vine_carried", "white_wool": "wool_colored_white"})   # the game's pictures whose names aren't the item's id
S.R.F.setdefault("·", [0x08])
clean = S.clean; bare = lambda n: "".join(c for i, c in enumerate(clean(n)) if c != "§" and (i == 0 or clean(n)[i - 1] != "§"))
OVER = Image.new("RGBA", (1, 1), (217, 77, 77, 140)); RED, DIM = Image.new("RGBA", (1, 1), (217, 77, 77, 255)), Image.new("RGBA", (1, 1), (0, 0, 0, 128))
def machine(c, o, st):
    s, it, big = o["cell"], o["item"], o["big"]; sl = st["slots"]; veil = S.load(f"{S.RP}/textures/spell_ui/kitchen/veil.png")
    for k, (x, y) in enumerate(o["in"]):
        c.nine("cell_image", x, y, s, s); g, real = sl[D.GHOST + k], sl[k]
        if K.LACK in g["name"]: c.put(RED, x + 1, y + 1, s - 2, s - 2)
        c.item(g["id"], g["n"], x, y, s, it)
        if K.LACK in g["name"]: c.put(OVER, x + 1, y + 1, s - 2, s - 2)
        c.put(veil, x + 1, y + 1, s - 2, s - 2)
        if real: c.item(real["id"], real["n"], x, y, s, it)
    x, y = o["out"]; c.nine("cell_image", x, y, big, big)
    if sl[D.OUT] and K.HIDDEN not in sl[D.OUT]["name"]: c.item(sl[D.OUT]["id"], sl[D.OUT]["n"], x, y, big, it)
    else: c.item(sl[D.RESULT]["id"], 1, x, y, big, it); c.put(veil, x + 1, y + 1, big - 2, big - 2)
    c.put(S.load(f"{VU}/arrow_large.png"), *o["arrow"], 22, 15)
def words(c, o, st):
    x, y, w = o["text"]
    for k, (t, col) in enumerate(S.lines(clean(st["slots"][D.TEXT]["name"]), w)): c.mid(t, x, w, y + 10 * k, col)
def page(c, o, st, width):
    s, it = o["cell"], o["item"]; gx, gy = o["grid"]; sl = st["slots"]; tv = s == 18
    for i, d in enumerate(sl[D.BOOK:D.BOOK + D.PER]):
        if K.HIDDEN in d["name"]: continue
        x, y = gx + s * (i % D.COLS), gy + s * (i // D.COLS); k = "darkgrey" if K.LOCKED in d["name"] else "red" if K.LACK in d["name"] else "normal"
        c.nine(f"cell_image_{k}", x, y, s, s, 1); c.item(d["id"], 1, x, y, s, it)
        if k == "darkgrey": c.put(DIM, x + 1, y + 1, s - 2, s - 2); c.pic("lock", x + s - 9, y + s - 9)
        if bare(d["name"]).split("\n")[0] == st.get("pick"): c.nine("square_image_border_white", x, y, s, s, 1)
    (title, col), = S.lines(bare(sl[D.FILTER]["name"]), 999); tw = width - 46; c.text(title, 8 + tw - S.wide(title) if tv else 8, o["head"], col); fx, fy = o["filter"]; c.pic("craft_toggle_" + ("on" if D.ON in sl[D.FILTER]["name"] else "off"), width + fx - 27, fy)
    tx, ty, w = o["turn"]; a = 8 if tv else 16
    for slot, x, t in ((D.PREV, tx, "arrowLeft"), (D.NEXT, tx + w - s, "arrowRight")):
        if K.HIDDEN not in sl[slot]["name"]: c.nine("cell_image_normal", x, ty, s, s, 1); c.put(S.load(f"{VU}/{t}.png"), x + (s - a) / 2, ty + (s - a) / 2, a, a)
    c.mid(bare(sl[D.PREV]["name"]), tx, w, ty + (s - 8) // 2)
def tabs(c, st, top, front):
    w, h = (25, 27) if top else (35, 29)
    for i, slot in enumerate(D.TABS):
        name = st["slots"][slot]["name"]; is_front = D.CHOSEN in name; x, y = (w * i, 0) if top else (0, h * i); end = ("LeftMost" if top else "TopMost") if i == 0 else ""
        if is_front != front: continue
        c.nine(f"Tab{'Top' if top else 'Left'}{'Front' if front else 'Back'}{end}", x, y, w, h, 4); ix, iy = x + (w - 16) // 2 - (0 if top else 2), y + (h - 16) // 2; c.put(S.load(f"{S.RP}/{D.ICONS[i]}.png"), ix, iy, 16, 16)
def tv(c, st):
    W, H = K.PAGE; b = c.at(0, 23); tabs(c, st, True, False); b.nine("dialog_background_opaque", 0, 0, W, H); tabs(c, st, True, True)
    page(b, D.TV, st, W); W2 = K.SIZE[0]; m = b.at(W + 4, 0); t = c.at(W + 4 + W2 - 84, 0); t.nine("toolbar_background", 0, 0, 84, 28)
    m.nine("dialog_background_opaque", 0, 0, W2, H); b.nine("recipe_back_panel", W - 4, 3, 12, H - 6)
    for k, (ic, tex) in enumerate((("recipe_book_icon", "recipe_book_button_borderless_lightpressed"), ("inventory_icon", "recipe_book_button_borderless_light"))): t.nine(tex, 8 + 26 * k, 4, 25, 18); t.pic(ic, 11 + 26 * k, 5)
    t.pic("close_button_default_light", 63, 5); m.mid(D.TITLE, 0, W2, 5); machine(m, D.TV, st); words(m, D.TV, st); m.text("Inventory", 7, 76)
    for k in range(36):
        x, y = 7 + 18 * (k % 9), 141 if k < 9 else 85 + 18 * (k // 9 - 1); m.nine("cell_image", x, y, 18, 18)
        if st["bag"][k]: m.item(*st["bag"][k], x, y, 18, 16)
def phone(c, st, W, H, bag=False):
    top, h = 2, H - 38; pg = round((W - 4) - 31 - 4 - ((W - 4) / 2 - 31) - 31); x0 = 2; t = c.at(x0, top); inv = S.load(f"{VU}/inventory_icon.png")
    if not bag: tabs(t, st, False, False); t.nine("TabLeftBackBottomMost", 0, h - 29, 35, 29, 4)
    else: t.nine("TabLeftBackTopMost", 0, 0, 35, 29, 4)
    t.nine("background_panel", 31, 0, pg, h); c.nine("TabRightBackTopMost", W - 2 - 35, top, 35, 29, 4)
    if not bag: tabs(t, st, False, True)
    else: t.nine("TabLeftFrontBottomMost", 0, h - 29, 35, 29, 4); t.put(S.load(f"{S.RP}/{D.ICONS[0]}.png"), 8, 7, 16, 16)
    t.put(inv, 6, h - 21); p = c.at(x0 + 31, top); rx = x0 + 31 + pg + 4; rw = W - 2 - 31 - rx; c.nine("recipe_back_panel", rx - 8, top + 2, 12, h - 4); c.nine("background_panel", rx, top, rw, h); c.pic("close_button_default_light", W - 2 - 23, top + 7)
    if bag:
        p.text("Inventory", 8, 10); gx, gy = D.PHONE["grid"]
        for k in range(27): x, y = gx + 28 * (k % 7), gy + 28 * (k // 7); p.nine("cell_image", x, y, 28, 28); st["bag"][9 + k] and p.item(*st["bag"][9 + k], x, y, 28, 24)
    else: page(p, D.PHONE, st, 206)
    r = c.at(rx, top); r.mid(D.TITLE, 0, rw, 9, (76, 76, 76)); w, hh = D.PHONE["size"]; m = r.at((rw - w) / 2, (h - hh) / 2 + 4); machine(m, D.PHONE, st); words(m, D.PHONE, st); b = c.at((W - 260) / 2, H - 36); b.nine("dialog_background_opaque", 0, 0, 260, 36)
    for k in range(9): b.nine("cell_image", 4 + 28 * k, 4, 28, 28); st["bag"][k] and b.item(*st["bag"][k], 4 + 28 * k, 4, 28, 24)
if __name__ == "__main__":
    A = json.load(open(S.ST)); z = 4; w, h = 326 * z, 189 * z
    for name, part in (("", A[:4]), ("-more", A[4:])):
        o = Image.new("RGBA", (2 * w + 120, 30 + (len(part) + 1) // 2 * (h + 80)), (26, 22, 34, 255))
        for i, s in enumerate(part): x, y = 40 + (w + 40) * (i % 2), 80 + (i // 2) * (h + 80); S.T.Z = 4; S.T.text(o, s["title"], x / 4, (y - 48) / 4, (249, 223, 136), True); tv(C(o, z, x / 4, y / 4), s)
        o.convert("RGB").save(S.OUT.replace(".png", name + ".png"))
    for i, name in ((0, "-phone"), (4, "-phone-runes")):
        shot = Image.open(S.SHOT).convert("RGBA"); shot.alpha_composite(Image.new("RGBA", shot.size, (0, 0, 0, 102))); phone(C(shot, 5), A[i], shot.width // 5, shot.height // 5); shot.convert("RGB").save(S.OUT.replace(".png", name + ".png"))
