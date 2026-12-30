"""Draws ui/arcane_table.json itself, control by control, with what the script really puts in the slots (rec_table.mjs). Not a game screenshot: the font, the
items and the hotbar are drawn by hand here.   python3 arcane_show.py RP VANILLA_UI VANILLA_FLAT slots.json SHOT.png OUT_DIR [hidden]
"hidden" draws the moment in which the game empties every slot's name (the cursor picks something up): the pictures must be the same."""
import json, re, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../food"), str(HERE / "../hud"), str(HERE / "..")]
import check_conditions as Q, kitchen_show as S, layout as L
S.R.F.setdefault("·", [0x08])
VU, VI, RP, OUT = S.VU, S.VI, Path(S.RP), Path(S.OUT); UI = json.loads((RP / "ui/arcane_table.json").read_text()); Z = 4
WORNP = re.compile(r"_(helmet|chestplate|leggings|boots)$")
def icon(i):
    n = i.split(":")[1]
    if n == "kitchen_blank": return None
    n = {"bow": "bow_standby", "crossbow": "crossbow_standby"}.get(n, n)
    for p in (RP / f"textures/items/mcrpg_{n}.png", RP / f"textures/items/{n}.png") if i.startswith("mcrpg:") else (Path(VI) / f"{S.VAN.get(n, n)}.png",):
        if p.exists(): return S.load(p)
    raise SystemExit("no picture " + i)
def texture(t):
    for p in (RP / (t + ".png"), Path(VU) / (Path(t).name + ".png"), Path(VI) / (Path(t).name + ".png")):
        if p.exists(): j = p.with_suffix(".json"); return S.load(p), json.loads(j.read_text()) if j.exists() else {}
    raise SystemExit("no texture " + t)
def split(im, m, w, h, z):
    b = m.get("nineslice_size")
    W, H = im.size; o = Image.new("RGBA", (max(1, round(w * z)), max(1, round(h * z))))
    if not b: return im.resize(o.size, 0)
    l, t, r, d = b if isinstance(b, list) else [b] * 4; bw, bh = m.get("base_size", (W, H)); X, Y = o.size; kx, ky = W / bw, H / bh
    for a, c, x0, x1 in ((0, l, 0, l * z), (l, bw - r, l * z, X - r * z), (bw - r, bw, X - r * z, X)):
        for e, g, y0, y1 in ((0, t, 0, t * z), (t, bh - d, t * z, Y - d * z), (bh - d, bh, Y - d * z, Y)):
            x0, x1, y0, y1 = map(round, (x0, x1, y0, y1))
            if x1 > x0 and y1 > y0: o.paste(im.crop((round(a * kx), round(e * ky), round(c * kx), round(g * ky))).resize((x1 - x0, y1 - y0), 0), (x0, y0))
    return o
BLINK = sys.argv[7:] == ["hidden"]
def test(expr, text):
    """The visibility lines arcane_ui.py writes: is a code in the name now (#hover_text) or in the last one (#kept), joined two by two. A shape the game gives nothing for hides the control."""
    if not Q.seen_working(expr): return False
    e = re.sub(r"\(\((#hover_text|#kept) - '([^']*)'\) = \1\)", lambda m: str(m[2] not in ("" if BLINK and m[1] == "#hover_text" else text)), expr); assert "#" not in e, expr; return eval(e)
class Draw:
    def __init__(s, im, z, st): s.im, s.z, s.st, s.todo = im, z, st, []
    def num(s, v, whole): return v if isinstance(v, (int, float)) else (m := re.fullmatch(r"([\d.]+)%(?: ([+-]) ([\d.]+)px)?", v)) and whole * float(m[1]) / 100 + (float(m[3]) * (1 if m[2] == "+" else -1) if m[2] else 0)
    def text(s, ctx): coll, i = ctx; e = s.st["slots"][i] if coll == "container_items" and i is not None else None; return e["name"] if e else ""
    def stack(s, ctx):
        coll, i = ctx
        if coll == "container_items": e = s.st["slots"][i]; return e and (e["id"], e["n"])
        return s.st["bag"][i + (9 if coll == "inventory_items" else 0)]
    def go(s, key, c, x, y, w, h, ctx, layer, src=None):
        name, _, ref = key.partition("@"); ns, _, base = ref.rpartition("."); body = c
        if name.startswith("mcrpg_at"): return   # only keeps a name
        if ns.startswith("mcrpg"): src = UI if ns == "mcrpg_arcane" else S.K.build(); full = next(k for k in src if k.split("@")[0] == base); body = {**src[full], **c}; ref = full.partition("@")[2] or ""; ns, _, base = ref.rpartition(".")
        if base in ("gamepad_cursor_button", "inventory_take_progress_icon_button", "inventory_selected_icon_button", "container_gamepad_helpers", "container_gamepad_helpers_pocket", "selected_item_details_factory", "item_lock_notification_factory", "flying_item_renderer", "hover_text"): return
        sz = body.get("size", ["100%", "100%"]); W, H = s.num(sz[0], w), s.num(sz[1], h); fr, to = body.get("anchor_from", "center"), body.get("anchor_to", "center"); ax = lambda a: 0 if "left" in a else 1 if "right" in a else .5; ay = lambda a: 0 if "top" in a else 1 if "bottom" in a else .5; ox, oy = body.get("offset", [0, 0])
        x, y = x + w * ax(fr) - W * ax(to) + ox, y + h * ay(fr) - H * ay(to) + oy; layer += body.get("layer", 0); coll = body.get("collection_name", ctx[0]); ctx = (coll, body.get("collection_index", ctx[1]))
        src = body.get("$from", src); kept = lambda b: s.text(("container_items", int((src if b["source_control_name"] == "$from" else b["source_control_name"]).removeprefix("mcrpg_at"))))
        for b in body.get("bindings", []):
            if isinstance(b, dict) and b.get("target_property_name") == "#visible" and not test(b["source_property_name"], kept(b)): return
        t = body.get("type"); put = lambda im, a=1: s.todo.append((layer, len(s.todo), im, x, y, W, H, a))
        if t == "image": put(texture(body["texture"]), body.get("alpha", 1))
        elif t == "label":
            text = body["text"]; text = ("" if BLINK else s.text(ctx)) if text == "#hover_text" else kept(body["bindings"][0]) if text == "#text" else text; text = re.sub(r"^(?:§[0-9]§[a-js])+", "", text.replace("§r§g§h§r", "", 1)); lines = [text]
            if S.wide(text) > W + 1: s.st.setdefault("long", []).append((text, S.wide(text), W))
            s.todo.append((layer, len(s.todo), "text", x, y, W, H, (lines, tuple(round(255 * v) for v in body["color"]), body.get("text_alignment", "left"), body.get("shadow", False))))
        elif base == "item_renderer": s.todo.append((layer, len(s.todo), "item", x, y, W, H, (s.stack(ctx), W)))
        elif base in ("container_item", "pocket_ui_container_item"):
            it = body.get("$item_renderer_size", [16, 16])[0]; ctx = (body.get("$item_collection_name", ctx[0]), ctx[1])
            if body["$background_images"].endswith("well"): s.go("bg@" + body["$background_images"], {}, x, y, W, H, ctx, layer + 1)
            s.todo.append((layer + 7, len(s.todo), "item", x + (W - it) / 2, y + (H - it) / 2, it, it, (s.stack(ctx), W, True))); return
        elif base == "light_close_button": s.go(*next((k, v) for k, v in body["controls"][0].items()), x, y, W, H, ctx, layer); return
        elif base == "close_button_panel": put(texture(body["$close_button_texture"]))
        if t == "grid":
            cols, rows = body["grid_dimensions"]; tpl = body["grid_item_template"]
            for i in range(cols * rows): s.go("cell@" + tpl, {"anchor_from": "top_left", "anchor_to": "top_left", "offset": [W / cols * (i % cols), H / rows * (i // cols)]}, x, y, W, H, (coll, i), layer)
        if t == "button": kids = [k for k in body["controls"] if "default" in k]
        else: kids = body.get("controls", [])
        for k in kids:
            for a, b in k.items(): s.go(a, b, x, y, W, H, ctx, layer, src)
    def paint(s):
        for _, _, what, x, y, w, h, a in sorted(s.todo, key=lambda t: t[:2]):
            z = s.z
            if what == "text":
                lines, col, al, shade = a; S.T.Z = z
                for t in lines: S.T.text(s.im, t.replace("§r", "§~"), x + (0 if al == "left" else (w - S.wide(t)) / (2 if al == "center" else 1)), y, col, shade)
            elif what == "item":
                st, cell, *slot = a
                if not st or not icon(st[0]): continue
                im = icon(st[0]).resize((round(w * z), round(h * z)), 0 if w >= 16 else 1); s.im.alpha_composite(im, (round(x * z), round(y * z)))
                if slot and st[1] > 1: t = str(st[1]); S.T.Z = z; S.T.text(s.im, t, x + w + (cell - w) / 2 - S.wide(t), y + h + (cell - h) / 2 - 8, (255, 255, 255), True)
            else:
                im = split(*what, w, h, z)
                if a < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
                s.im.alpha_composite(im, (max(0, round(x * z)), max(0, round(y * z))))
def shot(st, base, z, W, H):
    d = Draw(base, z, st); d.go("root", UI["tv" if st["kind"] == "tv" else "phone"], 0, 0, W, H, (None, None), 0); d.paint()
    for l in st.get("long", []): print("too long:", st["title"], l)
    return base.convert("RGB")
if __name__ == "__main__":
    for i, st in enumerate(json.load(open(S.ST))):
        if st["kind"] == "tv": im = shot(st, Image.new("RGBA", (1920, 1080), (52, 60, 52, 255)), 4, 480, 270)
        else: b = Image.open(S.SHOT).convert("RGBA"); b.alpha_composite(Image.new("RGBA", b.size, (0, 0, 0, 102))); im = shot(st, b, 5, 511, 235)
        im.save(OUT / f"table-{i}.png"); print(i, st["title"], im.size)
