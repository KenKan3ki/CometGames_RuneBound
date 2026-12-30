"""Draws the Kitchen Counter's or the Scribing Desk's screen from its ui file, control by control, with what the scripts really put in the slots (rec_counter.mjs,
rec_desk.mjs). Not a game screenshot: the font, the items and the game's own parts are drawn by hand here.
  python3 screen_show.py RP VANILLA_UI VANILLA_FLAT slots.json SHOT.png OUT.png kitchen|scribing_desk [hidden]
A scene can say {"toggles": [names that are on], "scroll": how far down, "phone": true}. "hidden" draws the moment in which the game empties every slot's name."""
import json, re, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../hud"), str(HERE / "..")]
import check_conditions as Q, kitchen_show as S
VU, VI, RP = Path(S.VU), Path(S.VI), Path(S.RP); BLINK = "hidden" in sys.argv[8:]
FILES = {json.loads(p.read_text())["namespace"]: json.loads(p.read_text()) for p in (RP / "ui/kitchen.json", RP / "ui/scribing_desk.json")}
SKIP = {"container_gamepad_helpers", "container_gamepad_helpers_pocket", "selected_item_details_factory", "item_lock_notification_factory", "flying_item_renderer", "gamepad_cursor_button", "inventory_take_progress_icon_button", "inventory_selected_icon_button", "keep", "hover_text"}
BLACK = (76, 76, 76)
def texture(t):
    for p in (RP / (t + ".png"), VU / (Path(t).name + ".png"), VI / (Path(t).name + ".png")):
        if p.exists(): j = p.with_suffix(".json"); return S.load(p), json.loads(j.read_text()) if j.exists() else {}
    raise SystemExit("no texture " + t)
def pic(t, **k): return {"type": "image", "texture": "textures/ui/" + t, **k}
TL = {"anchor_from": "top_left", "anchor_to": "top_left"}
def panel(w, h, *c, **k): return {"type": "panel", "size": [w, h], "controls": list(c), **k}
def cells(coll, n, s, item, first=0): return [{f"c{i}": panel(s, s, {"bg": pic("cell_image", size=[s, s], layer=1)}, {"item_renderer@common.item_renderer": {"size": [item, item], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}, collection_name=coll, collection_index=first + i, offset=[s * (i % n), s * (i // n)], **TL)} for i in range(n if n == 9 and coll == "hotbar" else 27)]
# the game's own parts, as far as a picture needs them
GAME = {"common_panel": panel("100%", "100%", {"bg": pic("dialog_background_opaque", size=["100%", "100%"])}), "root_panel": {"type": "panel"}, "center_fold": panel(4, 166, {"bg": pic("recipe_back_panel", size=[12, "100% - 6px"], layer=4)}),
    "inventory_panel_bottom_half_with_label": panel("100%", "50%", {"t": {"type": "label", "text": "Inventory", "offset": [7, -7], **TL, "color": [.3, .3, .3], "layer": 2}}, {"g": panel(162, 54, *cells("inventory", 9, 18, 16), offset=[7, 2], **TL)}, anchor_from="bottom_left", anchor_to="bottom_left"),
    "hotbar_grid_template": panel(162, 18, *cells("hotbar", 9, 18, 16), offset=[0, -7], anchor_from="bottom_middle", anchor_to="bottom_middle"), "toolbar_background_image": pic("toolbar_background"),
    "recipe_book_layout_toggle": panel(25, 18, {"bg": pic("recipe_book_button_borderless_lightpressed", size=["100%", "100%"])}, {"i": pic("recipe_book_icon", size=[19, 13], layer=1)}), "survival_layout_toggle": panel(25, 18, {"bg": pic("recipe_book_button_borderless_light", size=["100%", "100%"])}, {"i": pic("inventory_icon", size=[19, 13], layer=1)}),
    "light_close_button": panel(15, 15, {"x": pic("close_button_default_light", size=[15, 15])}), "drop_item_panel": {"type": "panel"}, "pocket_hotbar_panel": panel(260, 36, {"bg": pic("dialog_background_opaque", size=["100%", "100%"])}, {"g": panel(252, 28, *cells("hotbar", 9, 28, 24), layer=1)}),
    "pocket_ui_container_item": panel(28, 28, {"bg": pic("cell_image", size=["100%", "100%"], layer=1)}, {"item_renderer@common.item_renderer": {"size": [24, 24], "layer": 5}}, {"stack_count_label@common.stack_count_label": {"layer": 9}}), "cell_image_selected": panel(0, 0)}
def split(im, m, w, h, z):
    b = m.get("nineslice_size"); W, H = im.size; o = Image.new("RGBA", (max(1, round(w * z)), max(1, round(h * z))))
    if not b: return im.resize(o.size, 0)
    l, t, r, d = b if isinstance(b, list) else [b] * 4; bw, bh = m.get("base_size", (W, H)); X, Y = o.size; kx, ky = W / bw, H / bh
    if l + r >= bw or t + d >= bh: return im.resize(o.size, 0)
    for a, c, x0, x1 in ((0, l, 0, l * z), (l, bw - r, l * z, X - r * z), (bw - r, bw, X - r * z, X)):
        for e, g, y0, y1 in ((0, t, 0, t * z), (t, bh - d, t * z, Y - d * z), (bh - d, bh, Y - d * z, Y)):
            x0, x1, y0, y1 = map(round, (x0, x1, y0, y1))
            if x1 > x0 and y1 > y0: o.paste(im.crop((round(a * kx), round(e * ky), round(c * kx), round(g * ky))).resize((x1 - x0, y1 - y0), 0), (x0, y0))
    return o
class Draw:
    def __init__(s, im, z, st): s.im, s.z, s.st, s.todo, s.clip = im, z, st, [], None
    # ---- what a control is
    def full(s, key, c, ns):
        """(name, the control with everything it's made from, whose namespace its parts are in)"""
        name, _, ref = key.partition("@"); body = dict(c)
        while ref:
            n, _, base = ref.rpartition("."); n = n or ns
            if n in FILES: k = next(k for k in FILES[n] if k.split("@")[0] == base); body = {**FILES[n][k], **body}; ns, ref = n, k.partition("@")[2]
            else: return name, {**GAME.get(base, {}), **body, "base": base}, ns
        return name, body, ns
    def name(s, i, now=True): e = s.st["slots"][i]; return "" if not e or (now and BLINK) else e["name"]
    def test(s, expr, props):
        """The lines kitchen_ui.py writes: codes in a slot's name, and toggles. A shape the game gives nothing for hides the control."""
        if not Q.seen_working(expr): return False
        e = re.sub(r"\(\((#\w+) - '([^']*)'\) = \1\)", lambda m: str(m[2] not in props[m[1]]), expr); e = re.sub(r"\((#\w+) = (#\w+)\)", lambda m: str(props[m[1]] == props[m[2]]), e); e = re.sub(r"#\w+", lambda m: str(bool(props[m[0]])), e); return eval(e)
    def of(s, control, src):
        control = src if control == "$from" else control
        if control.startswith("mcrpg_at"): i = int(control[8:]); return {"#hover_text": s.name(i), "#kept": s.name(i, False)}
        return {"#toggle_state": control in s.st["toggles"]}
    def shows(s, b, src):
        props = dict(b.get("property_bag", {}))
        for x in b.get("bindings", []):
            if x.get("binding_type") == "view" and x["target_property_name"] != "#text": props[x["target_property_name"]] = s.test(x["source_property_name"], s.of(x["source_control_name"], src) if "source_control_name" in x else props)
        return props.get("#visible", b.get("visible", True))
    # ---- how big it is, and where
    def kids(s, b, ns, src):
        out = []
        for d in ([{"default": x["default"]} for x in b["controls"] if "default" in x] if b.get("type") == "button" else b.get("controls", [])):
            for k, c in d.items():
                n, body, kns = s.full(k, c, ns); mine = body.get("$from", src)
                if body.get("base") in SKIP or n.startswith("mcrpg_at") or not s.shows(body, mine): continue
                out.append((n, body, kns, mine))
        return out
    def size(s, b, ns, src, w, h, left=None):
        """[width, height]; `left` is what "fill" gets."""
        out = []
        for axis, v in enumerate(b.get("size", ["100%", "100%"])):
            whole = (w, h)[axis]
            if isinstance(v, (int, float)): out.append(v); continue
            if v == "fill": out.append(left if left is not None else whole); continue
            m = re.fullmatch(r"(?:([\d.]+)%(c|cm|sm)?)?(?: ?([+-])? ?([\d.]+)px)?", v); px = float(m[4] or 0) * (-1 if m[3] == "-" else 1)
            if m[2]:
                each = [s.size(k, n, f, w, h)[axis] for _, k, n, f in s.kids(b, ns, src)]; add = b.get("type") == "stack_panel" and (b.get("orientation", "vertical") == "horizontal") == (axis == 0); whole = (sum(each) if add and m[2] == "c" else max(each, default=0))
            out.append(whole * float(m[1] or 0) / 100 + px)
        return out
    def go(s, name, b, ns, src, x, y, W, H, ctx, layer):
        """A control whose place and size are known."""
        ctx = (b.get("collection_name", b.get("$item_collection_name", ctx[0]) if b.get("base") == "pocket_ui_container_item" else ctx[0]), b.get("collection_index", ctx[1])); layer += b.get("layer", 0); t = b.get("type"); base = b.get("base"); put = lambda *a: s.todo.append((layer, len(s.todo), s.clip, *a))
        if t == "image": put(texture(b["texture"]), x, y, W, H, b.get("alpha", 1))
        elif t == "label":
            v = b["text"]
            if v == "#hover_text": v = "" if BLINK else s.name(ctx[1])
            elif v == "#text": v = s.of(b["bindings"][0]["source_control_name"], src)["#kept"]
            elif v == "#inventory_stack_count": n = s.stack(ctx); v = str(n[1]) if n and n[1] > 1 else ""
            v = {"container.inventory": "Inventory"}.get(v, v).replace("§r§g§h§r", ""); v = re.sub(r"(?:§[0-9a-js]§[0-9a-js])+", "", v) if "§4S" not in v and "§4C" not in v else v[v.index("§4"):]; w = S.wide(v)
            if "size" not in b: ax = lambda a: 0 if "left" in a else 1 if "right" in a else .5; put("text", x - w * 0 + (0 if ax(b.get("anchor_to", "center")) == 0 else -w * ax(b.get("anchor_to", "center"))), y - (0 if "top" in b.get("anchor_to", "center") else 8 if "bottom" in b.get("anchor_to", "center") else 4), w, 8, (v, b.get("color"), "left", b.get("shadow")))
            else:
                if w > W + 1: print("too long:", v, w, W)
                put("text", x, y, W, H, (v, b.get("color"), b.get("text_alignment", "left"), b.get("shadow")))
        elif base == "item_renderer": put("item", x, y, W, H, s.stack(ctx)); return
        elif base == "stack_count_label":
            n = s.stack(ctx)
            if n and n[1] > 1: put("text", x + W - S.wide(str(n[1])), y + H - 8, 0, 8, (str(n[1]), [1, 1, 1], "left", True))
            return
        elif base in ("container_item",) or (base == "pocket_ui_container_item" and ctx[0] == "container_items"):
            it = 24 if base[0] == "p" else 16; n = s.stack(ctx); layer += 7; put("item", x + (W - it) / 2, y + (H - it) / 2, it, it, n); layer += 2
            if n and n[1] > 1: put("text", x + W - 1 - S.wide(str(n[1])) + 1, y + H - 8, 0, 8, (str(n[1]), [1, 1, 1], "left", True))
            return
        elif base == "switch_toggle": put(texture(b["$pressed_no_hover_texture" if b["$toggle_view_binding_name"] in s.st["toggles"] else "$default_texture"].replace("_hover", "")), x, y, W, H, 1); return
        elif base == "toggle": return   # nothing to see: its hover edge
        elif base in ("pocket_left_tab_v2",):
            front = b["$tab_view_binding_name"] in s.st["toggles"]; end = "TopMost" if b.get("$is_top_most_tab") else "BottomMost" if b.get("$is_bottom_most_tab") else ""; layer = layer + 4 if front else -1; put(texture(f"textures/ui/TabLeft{'Front' if front else 'Back'}{end}"), x, y, W, H, 1); layer = 20
            n, k, kns = s.full("i@" + b["$tab_icon"], {}, ns); put(texture(k["texture"]), x + (W - k["size"][0]) / 2 - 2, y + (H - k["size"][1]) / 2, *k["size"], 1); return
        elif base == "container_scroll_panel":
            touch = s.st.get("phone"); bar = b["$scroll_size"][0]; w = b["$scroll_view_port_size_touch"][0] if touch else W - bar - b["$scroll_bar_left_padding_size"][0]
            n, k, kns = s.full("list@" + b["$scrolling_content"], {}, ns); kw, kh = s.size(k, kns, src, w, H); down = max(0, min(s.st.get("scroll", 0), kh - H)); s.clip = (x, y, w, H); s.go(n, k, kns, src, x, y - down, kw, kh, ctx, layer + 1); s.clip = None; s.st["content"] = (kh, H)
            if kh > H:
                bh = max(12, H * H / kh); by = y + (H - bh) * down / (kh - H)
                if touch: put(texture("textures/ui/newTouchScrollBox"), x + W - bar + 2, by, 4, bh, 1)
                else: put(texture("textures/ui/ScrollRail"), x + W - bar + 1, y, 3, H, 1); put(texture("textures/ui/ScrollBox"), x + W - bar, by, bar, bh, 1)
            return
        if t == "grid":
            cols, rows = b["grid_dimensions"]
            for i in range(b["maximum_grid_items"]): n, k, kns = s.full("c@" + b["grid_item_template"], {}, ns); s.go(n, k, kns, src, x + W / cols * (i % cols), y + H / rows * (i // cols), W / cols, H / rows, (ctx[0], i), layer)
        kids = s.kids(b, ns, src)
        if t == "stack_panel":
            across = b.get("orientation", "vertical") == "horizontal"; axis = 0 if across else 1; fixed = [s.size(k, n, f, W, H) for _, k, n, f in kids]; fills = [k.get("size", ["100%", "100%"])[axis] == "fill" for _, k, _, _ in kids]
            left = (W, H)[axis] - sum(z[axis] for z, f in zip(fixed, fills) if not f); at = 0
            for (n, k, kns, f), z, fl in zip(kids, fixed, fills):
                if fl: z[axis] = left / sum(fills)
                if k.get("inherit_max_sibling_height"): z[1] = H
                ox, oy = s.num(k.get("offset", [0, 0]), W, H); s.go(n, k, kns, f, x + (at if across else 0) + ox, y + (0 if across else at) + oy, *z, ctx, layer); at += z[axis]
            return
        for n, k, kns, f in kids:
            if k.get("base") == "stack_count_label" or (k.get("type") == "label" and "size" not in k): w = h = 0
            else: w, h = s.size(k, kns, f, W, H)
            if k.get("base") == "stack_count_label": s.go(n, k, kns, f, x, y, W, H, ctx, layer); continue
            fx, fy = s.anchor(k.get("anchor_from", "center")); tx, ty = s.anchor(k.get("anchor_to", "center")); ox, oy = s.num(k.get("offset", [0, 0]), W, H); s.go(n, k, kns, f, x + W * fx - w * tx + ox, y + H * fy - h * ty + oy, w, h, ctx, layer)
    def anchor(s, a): return 0 if "left" in a else 1 if "right" in a else .5, 0 if "top" in a else 1 if "bottom" in a else .5
    def num(s, v, W, H): return [x if isinstance(x, (int, float)) else float(x[:-2]) for x in v]
    def stack(s, ctx):
        coll, i = ctx
        if coll == "container_items": e = s.st["slots"][i]; return e and (e["id"], e["n"])
        return s.st["bag"][i + (9 if coll.startswith("inventory") else 0)]
    def paint(s):
        z = s.z
        for _, _, clip, what, x, y, w, h, a in sorted(s.todo, key=lambda t: t[:2]):
            im = s.im if not clip else Image.new("RGBA", s.im.size)
            if what == "text":
                v, col, al, shade = a; col = BLACK if not isinstance(col, list) else tuple(round(255 * c) for c in col)
                if v.startswith("§4"): col, v = (170, 0, 0), v[2:]
                S.T.Z = z; S.T.text(im, v, x + (0 if al == "left" else (w - S.wide(v)) / (2 if al == "center" else 1)), y, col, bool(shade))
            elif what == "item":
                p = a and S.icon(a[0])
                if p: im.alpha_composite(p.resize((round(w * z), round(h * z)), 0), (max(0, round(x * z)), max(0, round(y * z))) if y >= 0 else (round(x * z), 0))
            else:
                p = split(*what, w, h, z)
                if a < 1: p.putalpha(p.getchannel("A").point(lambda v: int(v * a)))
                if y * z > -p.height: im.alpha_composite(p, (max(0, round(x * z)), max(0, round(y * z))), (0, max(0, -round(y * z))))
            if clip: box = [round(v * z) for v in (clip[0], clip[1], clip[0] + clip[2], clip[1] + clip[3])]; s.im.alpha_composite(im.crop(box), box[:2])
def shot(st, base, z, W, H, ns):
    d = Draw(base, z, st); root = FILES[ns]["phone" if st.get("phone") else "tv"]; d.go("root", root, ns, None, 0, 0, W, H, (None, None), 0); d.paint(); return base
if __name__ == "__main__":
    ns = {"kitchen": "mcrpg_kitchen", "scribing_desk": "mcrpg_desk"}[sys.argv[7]]; scenes = json.load(open(S.ST)); z = 4; tv = [s for s in scenes if not s.get("phone")]; W, H = 336, 200; two = 2; o = Image.new("RGBA", (40 + two * (W * z + 40), 20 + -(-len(tv) // two) * (H * z + 90)), (26, 22, 34, 255))
    for i, st in enumerate(tv): x, y = 40 + (i % two) * (W * z + 40), 20 + (i // two) * (H * z + 90); S.T.Z = 4; S.T.text(o, st["title"], x / 4, y / 4, (249, 223, 136), True); o.alpha_composite(shot(st, Image.new("RGBA", (W * z, H * z + 46)), z, W, H + 11, ns), (x, y + 44)); print(i, st["title"], st.get("content"))
    o.convert("RGB").save(S.OUT)
    for k, st in enumerate(s for s in scenes if s.get("phone")):
        b = Image.open(S.SHOT).convert("RGBA"); b.alpha_composite(Image.new("RGBA", b.size, (0, 0, 0, 102))); shot(st, b, 5, b.width / 5, b.height / 5, ns).convert("RGB").save(S.OUT.replace(".png", f"-phone{k or ''}.png")); print("phone", st["title"], st.get("content"))
