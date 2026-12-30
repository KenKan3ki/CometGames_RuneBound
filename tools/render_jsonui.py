"""A small JSON UI renderer for the SpellBook screens: lays out resource_pack/ui/spellbook_form.json the way
Bedrock does (sizes, anchors, offsets, stack panels, layers, #visible bindings, collection_index) and fills it
with real form data dumped from the scripts (title, body, buttons). Buttons are drawn in their default state.
Computer font, not a game screenshot.

    python3 render_jsonui.py RESOURCE_PACK FORMS_JSON VANILLA_TEX_DIR OUT_DIR name=index ...
"""
import copy, json, os, re, sys
from PIL import Image, ImageDraw, ImageFont

RP, FORMS, VAN, OUT = sys.argv[1:5]
JOBS = [a.split("=") for a in sys.argv[5:]]
Z = 4
DJ = "/usr/share/fonts/truetype/dejavu/"
UI = json.load(open(os.environ.get("UI_JSON") or os.path.join(RP, "ui", "spellbook_form.json")))
SCREEN = tuple(int(v) for v in os.environ.get("SCREEN", "0x0").split("x"))
FLAGS = {"§s§p§b§k§r": "book_screen", "§s§p§e§d§r": "editor_screen", "§s§p§g§m§r": "grimoire_screen", "§s§p§s§t§r": "stand_screen",
         "§s§p§c§l§r": "class_screen", "§s§p§w§p§r": "weapon_screen", "§s§p§s§c§r": "stats_screen"}
MC = dict(zip("0123456789abcdefg", ["000000", "0000AA", "00AA00", "00AAAA", "AA0000", "AA00AA", "FFAA00", "AAAAAA",
                                     "555555", "5555FF", "55FF55", "55FFFF", "FF5555", "FF55FF", "FFFF55", "FFFFFF", "DDD605"]))
_fonts = {}


def font(px):
    k = round(px * Z)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(DJ + "DejaVuSans.ttf", k)
    return _fonts[k]


_tex = {}
# Minecraft (Mojangles) glyph widths in font pixels; advance is width + 1. Default 5.
MCW = {" ": 3, "!": 1, '"': 3, "'": 1, "(": 4, ")": 4, "*": 4, ",": 1, ".": 1, ":": 1, ";": 1, "<": 4, ">": 4,
       "@": 6, "I": 3, "[": 3, "]": 3, "`": 2, "f": 4, "i": 1, "k": 4, "l": 2, "t": 3, "{": 4, "|": 1, "}": 4,
       "~": 6, "·": 1, "★": 7, "›": 3, "‹": 3, "%": 5}


def mcw(text, scale):
    return sum(MCW.get(ch, 5) + 1 for ch in text) * scale


def draw_mc(canvas, text, x, y, scale, fill):
    """Draw text so it takes exactly the width the game's font would (each glyph in its own advance)."""
    f = font(8.2 * scale)
    d = ImageDraw.Draw(canvas)
    xx = x
    for ch in text:
        adv = (MCW.get(ch, 5) + 1) * scale
        if ch != " ":
            gw = f.getlength(ch) / Z
            sq = min(1.0, (adv - 0.6 * scale) / gw) if gw else 1
            if sq < 0.98:
                g = Image.new("RGBA", (max(1, round(gw * Z)) + 2, round(12 * scale * Z)))
                ImageDraw.Draw(g).text((1, 0), ch, font=f, fill=fill)
                g = g.resize((max(1, round(gw * sq * Z)) + 2, g.height), Image.LANCZOS)
                canvas.alpha_composite(g, (round(xx * Z), round(y * Z)))
            else:
                d.text((round((xx + (adv - 0.6 * scale - gw) / 2) * Z), round(y * Z)), ch, font=f, fill=fill)
        xx += adv


def texture(path):
    if not path or path.endswith("/blank"):
        return None
    if path not in _tex:
        for p in (os.path.join(RP, path + ".png"), os.path.join(VAN, os.path.basename(path) + ".png")):
            if os.path.exists(p):
                im = Image.open(p).convert("RGBA")
                js = os.path.join(RP, path + ".json")
                n = json.load(open(js)).get("nineslice_size") if os.path.exists(js) else None
                _tex[path] = (im, n[0] if isinstance(n, list) else n)
                break
        else:
            print("missing texture", path)
            _tex[path] = None
    return _tex[path]


def draw_image(canvas, path, x, y, w, h, alpha=1.0):
    t = texture(path)
    if not t or w <= 0 or h <= 0:
        return
    im, n = t
    W, H = max(1, round(w * Z)), max(1, round(h * Z))
    if not n:
        out = im.resize((W, H), Image.NEAREST)
    else:
        out = Image.new("RGBA", (W, H))
        sw, sh = im.size
        k = n * Z
        for a, b, c, d in ((0, n, 0, k), (n, sw - n, k, W - k), (sw - n, sw, W - k, W)):
            for e, f, g, hh in ((0, n, 0, k), (n, sh - n, k, H - k), (sh - n, sh, H - k, H)):
                if d > c and hh > g and b > a and f > e:
                    out.paste(im.crop((a, e, b, f)).resize((d - c, hh - g), Image.NEAREST), (c, g))
    if alpha < 1:
        out.putalpha(out.getchannel("A").point(lambda v: int(v * alpha)))
    canvas.alpha_composite(out, (round(x * Z), round(y * Z)))


def runs(text, base):
    """Split a string with § codes into (text, rgb) runs per line."""
    lines, cur, col, i = [[]], "", base, 0
    while i < len(text):
        ch = text[i]
        if ch == "§" and i + 1 < len(text):
            if cur:
                lines[-1].append((cur, col)); cur = ""
            c = text[i + 1]
            if c in MC:
                col = tuple(int(MC[c][j:j + 2], 16) for j in (0, 2, 4))
            elif c == "r":
                col = base
            i += 2
            continue
        if ch == "\n":
            if cur:
                lines[-1].append((cur, col)); cur = ""
            lines.append([])
        else:
            cur += ch
        i += 1
    if cur:
        lines[-1].append((cur, col))
    return lines


def wrap_runs(lines, scale, width):
    if width is None:
        return lines
    out = []
    for line in lines:
        row, w = [], 0.0
        words = [(wd, col) for txt, col in line for wd in re.split(r"(\s+)", txt) if wd]
        for wd, col in words:
            ww = mcw(wd, scale)
            if w + ww > width and row and not wd.isspace():
                out.append(row); row, w = [], 0.0
            if not row and wd.isspace():
                continue
            row.append((wd, col)); w += ww
        out.append(row)
    return out


def text_block(text, scale, width):
    lines = wrap_runs(runs(text, (0, 0, 0)), scale, width)
    lh = 10 * scale
    w = max([sum(mcw(t, scale) for t, _ in ln) for ln in lines] + [0])
    return None, lines, w, lh * len(lines)


def resolve(key, body):
    """name@ns.template -> merged dict."""
    name, _, tpl = key.partition("@")
    body = copy.deepcopy(body)
    if tpl == "common.button":
        body.setdefault("type", "panel")
        body["controls"] = [c for c in body.get("controls", []) if "default" in c]
        return name, body
    if tpl:
        base_name = tpl.split(".", 1)[1]
        base = copy.deepcopy(UI[base_name])
        base.update(body)
        return name, base
    return name, body


def visible(node, btn, title):
    if node.get("visible") is False:
        return False
    for b in node.get("bindings", []):
        if b.get("target_property_name") != "#visible":
            continue
        expr = b.get("source_property_name", "")
        m = re.search(r"#(form_button_text|title_text) - '(.+?)'", expr)
        if not m:
            print("?? binding", expr); continue
        src = btn if m.group(1) == "form_button_text" else title
        has = m.group(2) in (src or "")
        if expr.startswith("(not") != has:
            return False
    return True


TERM = re.compile(r"\s*([+-]?)\s*(\d+(?:\.\d+)?)\s*(%(?:cm|sm|c|x|y)?|px)?\s*")


def sz(v, parent, content=None, default=None, own=(None, None)):
    """own: this control's (width, height) so far, for %x / %y."""
    if isinstance(v, (int, float)):
        return float(v)
    if v in (None, "default"):
        return default if default is not None else parent
    if v == "fill":
        return parent
    tot, pos = 0.0, 0
    while pos < len(v):
        m = TERM.match(v, pos)
        if not m or m.end() == pos:
            raise ValueError(v)
        k = float(m.group(2)) * (-1 if m.group(1) == "-" else 1)
        u = m.group(3) or "px"
        if u == "px":
            tot += k
        else:
            k /= 100
            basev = {"%": parent, "%c": content or 0, "%cm": content or 0, "%x": own[0], "%y": own[1]}[u]
            if basev is None:
                raise ValueError("own size needed: " + v)
            tot += k * basev
        pos = m.end()
    return tot


def sz2(size, pw, ph, content=(0, 0), dflt=(None, None)):
    """Both axes, doing %x / %y after the other axis."""
    w = h = None
    if not (isinstance(size[0], str) and "%y" in size[0]):
        w = sz(size[0], pw, content[0], dflt[0])
    h = sz(size[1], ph, content[1], dflt[1], (w, None))
    if w is None:
        w = sz(size[0], pw, content[0], dflt[0], (None, h))
    return w, h


def apt(anchor, w, h):
    a = anchor or "center"
    x = 0 if "left" in a else w if "right" in a else w / 2
    y = 0 if a.startswith("top") else h if a.startswith("bottom") else h / 2
    return x, y


class R:
    def __init__(self, form):
        self.form = form
        self.items = []
        self.seq = 0

    def btn(self, idx):
        if idx is None or idx >= len(self.form["b"]):
            return None, None
        return self.form["b"][idx]

    def bind_text(self, node, idx):
        t = node.get("text")
        if t == "#form_button_text":
            return self.btn(idx)[0] or ""
        if t == "#title_text":
            return self.form["t"] or ""
        if t == "#form_text":
            return self.form["bd"] or ""
        return t or ""

    def bind_tex(self, node, idx):
        for b in node.get("bindings", []):
            if b.get("binding_name") == "#form_button_texture":
                return self.btn(idx)[1]
        return node.get("texture")

    def measure(self, node, idx, pw, ph):
        """Own size, given the parent's size."""
        t = node.get("type", "panel")
        size = node.get("size", ["default", "default"] if t == "label" else ["100%", "100%"])
        dw = dh = None
        content = (0, 0)
        if t == "label":
            width = sz(size[0], pw) if size[0] not in ("default",) else None
            _, _, tw, th = text_block(self.bind_text(node, idx), node.get("font_scale_factor", 1), width)
            dw, dh = tw, th
        elif t == "image" and "default" in size:
            tx = texture(self.bind_tex(node, idx))
            if tx:
                dw, dh = tx[0].size
        if any(isinstance(s, str) and "%c" in s for s in size):
            # children see this control's own length on any axis that isn't sized from them
            ow = pw if isinstance(size[0], str) and "%c" in size[0] else sz(size[0], pw, None, pw)
            oh = ph if isinstance(size[1], str) and "%c" in size[1] else sz(size[1], ph, None, ph)
            content = self.children_extent(node, idx, ow, oh)
        w, h = sz2(size, pw, ph, content, (dw, dh))
        mx = node.get("max_size")
        if mx:
            w = min(w, sz(mx[0], pw, None, None, (w, h)))
            h = min(h, sz(mx[1], ph, None, None, (w, h)))
        return w, h

    def children_extent(self, node, idx, pw, ph):
        horiz = node.get("type") == "stack_panel" and node.get("orientation") == "horizontal"
        tw = th = 0
        for c in node.get("controls", []):
            (key, body), = c.items()
            _, n = resolve(key, body)
            cidx = n.get("collection_index", idx)
            if not visible(n, self.btn(cidx)[0], self.form["t"]):
                continue
            w, h = self.measure(n, cidx, pw, ph)
            ox, oy = n.get("offset", [0, 0])
            if horiz:
                tw += w; th = max(th, h)
            else:
                th += h; tw = max(tw, w)
        return tw, th

    def walk(self, node, idx, x, y, w, h, layer, clip=None, focus=False):
        if not visible(node, self.btn(idx)[0], self.form["t"]):
            return
        t = node.get("type", "panel")
        a = node.get("alpha", 1.0)
        if t == "image":
            self.items.append((layer, self.seq, "img", (self.bind_tex(node, idx), x, y, w, h, a), clip)); self.seq += 1
        elif t == "label":
            width = w if node.get("size", ["default"])[0] != "default" else None
            col = tuple(round(v * 255) for v in node.get("color", [1, 1, 1]))
            self.items.append((layer, self.seq, "txt", (self.bind_text(node, idx), x, y, width if width is not None else (w if node.get("text_alignment") else None), node.get("font_scale_factor", 1), col, node.get("shadow", False), node.get("text_alignment", "left"), width is not None), clip)); self.seq += 1
        if node.get("clips_children"):
            c0 = (x, y, x + w, y + h)
            clip = c0 if clip is None else (max(clip[0], c0[0]), max(clip[1], c0[1]), min(clip[2], c0[2]), min(clip[3], c0[3]))
        stack = t == "stack_panel"
        horiz = node.get("orientation", "vertical") == "horizontal"
        cur = 0.0
        for c in node.get("controls", []):
            (key, body), = c.items()
            _, n = resolve(key, body)
            cidx = n.get("collection_index", idx)
            if not visible(n, self.btn(cidx)[0], self.form["t"]):
                continue
            cw, ch = self.measure(n, cidx, w, h)
            ox, oy = n.get("offset", [0, 0])
            ox, oy = sz(ox, w), sz(oy, h)
            if stack:
                # 0.15.0: the game ignores a stack panel child's offset (seen on John's TV: the gear page's and the
                # editor's slots fell off the page), so the preview does too
                cx = x + (cur if horiz else 0)
                cy = y + (0 if horiz else cur)
                cur += cw if horiz else ch
            else:
                fx, fy = apt(n.get("anchor_from"), w, h)
                tx, ty = apt(n.get("anchor_to"), cw, ch)
                cx, cy = x + fx - tx + ox, y + fy - ty + oy
            # 0.15.0: the twin drawn for the button the controller cursor starts on (tools/nav015.py: slotNf)
            if focus and "@spellbook_form." in key:
                self.items.append((900, self.seq, "cursor", (cx, cy, cw, ch))); self.seq += 1
            self.walk(n, cidx, cx, cy, cw, ch, layer + n.get("layer", 0), clip, bool(re.match(r"^slot\d+f$", key)))

    def paint(self, canvas):
        for item in sorted(self.items, key=lambda i: (i[0], i[1])):
            kind, a = item[2], item[3]
            clip = item[4] if len(item) > 4 else None
            target = Image.new("RGBA", canvas.size) if clip else canvas
            if kind == "cursor":
                x0, y0, cw, ch = a
                d = ImageDraw.Draw(target)
                for k in range(3):
                    d.rectangle([round((x0 - 1.2) * Z) - k, round((y0 - 1.2) * Z) - k, round((x0 + cw + 1.2) * Z) + k, round((y0 + ch + 1.2) * Z) + k],
                                outline=(255, 255, 255, 255) if k < 2 else (40, 30, 20, 200))
            elif kind == "img":
                draw_image(target, *a)
            else:
                text, x, y, width, scale, col, shadow = a[:7]
                align = a[7] if len(a) > 7 else "left"
                wrap = a[8] if len(a) > 8 else width is not None
                _, lines, _, _ = text_block(text, scale, width if wrap else None)
                lh = 10 * scale
                for k, ln in enumerate(lines):
                    lw = sum(mcw(s_, scale) for s_, _ in ln)
                    xx = x + ((width - lw) if align == "right" and width else (width - lw) / 2 if align == "center" and width else 0)
                    for s_, c in ln:
                        c = col if c == (0, 0, 0) and col else c
                        yy = y + 0.5 + k * lh
                        if shadow:
                            draw_mc(target, s_, xx + scale, yy + scale, scale, tuple(v // 4 for v in c))
                        draw_mc(target, s_, xx, yy, scale, c)
                        xx += mcw(s_, scale)
            if clip:
                box = tuple(round(v * Z) for v in clip)
                if box[2] > box[0] and box[3] > box[1]:
                    canvas.alpha_composite(target.crop(box), (box[0], box[1]))


def render_custom(form, screen):
    root = copy.deepcopy(UI[screen])
    r = R(form)
    if SCREEN[0]:
        sw, sh = SCREEN
        w, h = r.measure(root, None, sw, sh)
        canvas = Image.new("RGBA", (round(sw * Z), round(sh * Z)), (28, 30, 36, 255))
        r.walk(root, None, (sw - w) / 2, (sh - h) / 2, w, h, root.get("layer", 0))
    else:
        w, h = root["size"]
        pad = 26
        canvas = Image.new("RGBA", (round((w + 2 * pad) * Z), round((h + 2 * pad) * Z)), (28, 30, 36, 255))
        r.walk(root, None, pad, pad, w, h, root.get("layer", 0))
    r.paint(canvas)
    return canvas


def render_vanilla(form):
    """A plain Bedrock action form (the game's own look, roughly)."""
    W = 220
    body_f, body_lines, _, bh = text_block(form["bd"] or "", 0.9, W - 20)
    rows = len(form["b"])
    H = 24 + bh + 10 + rows * 32 + 8
    pad = 10
    c = Image.new("RGBA", (round((W + 2 * pad) * Z), round((H + 2 * pad) * Z)), (28, 30, 36, 255))
    d = ImageDraw.Draw(c)
    box = lambda x, y, w, h, fill, edge: d.rectangle([round(x * Z), round(y * Z), round((x + w) * Z) - 1, round((y + h) * Z) - 1], fill=fill, outline=edge, width=Z)
    box(pad, pad, W, H, (198, 198, 198), (30, 30, 30))
    box(pad, pad, W, 20, (88, 88, 88), (30, 30, 30))
    tf = font(9)
    d.text((round((pad + W / 2) * Z), round((pad + 10) * Z)), form["t"], font=tf, fill=(255, 255, 255), anchor="mm")
    y = pad + 26
    r = R(form)
    r.items.append((0, 0, "txt", (form["bd"], pad + 10, y, W - 20, 0.9, (40, 40, 40), False), None))
    r.paint(c)
    y += bh + 8
    for t, ic in form["b"]:
        box(pad + 10, y, W - 20, 28, (226, 226, 226), (60, 60, 60))
        draw_image(c, ic, pad + 16, y + 6, 16, 16)
        rr = R(form)
        rr.items.append((0, 0, "txt", (t, pad + 40, y + 4, None, 0.85, (30, 30, 30), False), None))
        rr.paint(c)
        y += 32
    return c


forms = json.load(open(FORMS))
os.makedirs(OUT, exist_ok=True)
for name, i in JOBS:
    f = forms[int(i)]
    flag = next((k for k in FLAGS if (f["t"] or "").startswith(k)), None)
    img = render_custom(f, FLAGS[flag]) if flag else render_vanilla(f)
    img = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    img.save(os.path.join(OUT, name + ".png"))
    print(name, img.size)
