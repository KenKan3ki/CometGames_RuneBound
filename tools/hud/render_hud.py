"""Draws a hud_screen.json the way Bedrock lays it out: anchors, offsets, % sizes, stack panels, layers, uv, nine-slice and the real
#visible tests against a title, subtitle and action bar text. Vanilla parts (hotbar, hearts, hunger...) are drawn from the game's own
sprites at the places the game's hud_screen.json (1.26.70) gives them. Preview only: the font is a look-alike."""
import json, os, re
from functools import lru_cache
from PIL import Image

HOTBAR = 20      # the hotbar's layer: 1 + 2 + 3 + 7 + 7, panel in panel in the game's hud_screen.json
class Hud:
    layout = "tv"          # or "touch", "pocket": the game's other two
    def __init__(self, rp, van, W=640, H=360, Z=3):
        self.ui, self.rp, self.van, self.W, self.H, self.Z = json.load(open(os.path.join(rp, "ui/hud_screen.json"))), rp, van, W, H, Z
        self._t = {}
        for k in ("heart_renderer", "armor_renderer"): self.ui.setdefault(k, {"type": "custom", "size": [1, 1], "renderer": k, "layer": 1, "bindings": [{"binding_name": "#show_survival_ui", "binding_name_override": "#visible"}]})
    # ---- textures ----
    def tex(self, p):
        if p in self._t: return self._t[p]
        b = os.path.basename(p); c = [os.path.join(self.rp, p), os.path.join(self.van, b)]
        if "/spell_ui/" in p: c = c[:1]
        if p.endswith("ui/none") : self._t[p] = None; return None
        for q in c:
            if os.path.exists(q + ".png"):
                n = json.load(open(q + ".json")).get("nineslice_size") if os.path.exists(q + ".json") else None
                self._t[p] = (Image.open(q + ".png").convert("RGBA"), n); break
        else: raise SystemExit("missing texture " + p)
        return self._t[p]
    def blit(self, cv, im, x, y, w, h, a=1.0, nine=None):
        Z = self.Z; Wp, Hp = round(w * Z), round(h * Z)
        if Wp <= 0 or Hp <= 0: return
        if nine:
            l, t, r, b = nine if isinstance(nine, list) else [nine] * 4; sw, sh = im.size; out = Image.new("RGBA", (Wp, Hp))
            for a0, a1, c0, c1 in ((0, l, 0, l * Z), (l, sw - r, l * Z, Wp - r * Z), (sw - r, sw, Wp - r * Z, Wp)):
                for e0, e1, g0, g1 in ((0, t, 0, t * Z), (t, sh - b, t * Z, Hp - b * Z), (sh - b, sh, Hp - b * Z, Hp)):
                    if a1 > a0 and e1 > e0 and c1 > c0 and g1 > g0: out.paste(im.crop((a0, e0, a1, e1)).resize((c1 - c0, g1 - g0), 0), (c0, g0))
        else: out = im.resize((Wp, Hp), 0)
        if a < 1: out.putalpha(out.getchannel("A").point(lambda v: int(v * a)))
        self.comp(cv, out, round(x * Z), round(y * Z))
    @staticmethod
    def comp(cv, im, x, y):
        x0, y0 = max(0, -x), max(0, -y); x1, y1 = min(im.width, cv.width - x), min(im.height, cv.height - y)
        if x1 > x0 and y1 > y0: cv.alpha_composite(im.crop((x0, y0, x1, y1)), (x + x0, y + y0))
    # ---- text ----
    def text(self, cv, s, x, y, col, shadow=True):
        for ln, line in enumerate(s.split("\n")):
            xx, c = x, col; i = 0
            while i < len(line):
                if line[i] == "§": c = MC.get(line[i + 1], c if line[i + 1] != "r" else col); i += 2; continue
                g = glyph(line[i])
                for dx, dy, k in (((1, 1, 4), (0, 0, 1)) if shadow else ((0, 0, 1),)):
                    for gx, colbits in enumerate(g):
                        for gy in range(8):
                            if colbits >> gy & 1: self.rect(cv, xx + gx + dx, y + ln * 10 + gy + dy, 1, 1, tuple(v // k for v in c) + (255,))
                xx += len(g) + 1; i += 1
    def rect(self, cv, x, y, w, h, c):
        Z = self.Z; cv.paste(c, (round(x * Z), round(y * Z), round((x + w) * Z), round((y + h) * Z)))
    # ---- expressions ----
    def ev(self, expr, props):
        toks = re.findall(r"'[^']*'|[()=\-+*]|\bnot\b|\band\b|\bor\b|[#$][A-Za-z_]+", expr); pos = [0]
        def peek(): return toks[pos[0]] if pos[0] < len(toks) else None
        def nxt(): pos[0] += 1; return toks[pos[0] - 1]
        def atom():
            t = nxt()
            if t == "(": v = orx(); assert nxt() == ")", expr; return v
            if t == "not": return not atom()
            if t[0] == "'": return t[1:-1]
            return props[t]
        def mul():
            v = atom()
            while peek() == "*": nxt(); v = v % atom()      # '%.5s' * text = its first five letters
            return v
        def sub():
            v = mul()
            while peek() in ("-", "+"): v = v.replace(mul(), "") if nxt() == "-" else v + mul()
            return v
        def eq():
            v = sub()
            while peek() == "=": nxt(); v = v == sub()
            return v
        def andx():
            v = eq()
            while peek() == "and": nxt(); w = eq(); v = v and w
            return v
        def orx():
            v = andx()
            while peek() == "or": nxt(); w = andx(); v = v or w
            return v
        r = orx(); assert pos[0] == len(toks), expr; return r
    # ---- layout ----
    def res(self, key, body):
        name, _, tpl = key.partition("@")
        if tpl:
            base = dict(self.ui[tpl.split(".")[-1]]); base.update(body); body = base
            if "bindings" in body:      # $tok in a template's test is the text its user gives
                v = {k: x for k, x in body.items() if k.startswith("$") and "|" not in k}
                put = lambda e: re.sub(r"\$[a-z]+", lambda m: "'" + v[m[0]] + "'" if m[0] in v else m[0], e)
                body = {**body, "bindings": [{**b, "source_property_name": put(b["source_property_name"])} if "source_property_name" in b else b for b in body["bindings"]]}
        for k in ("offset", "size"):       # as the real game does it (John's photo, Dec 25): a variable inside [ ] and the whole list counts for nothing
            if isinstance(body.get(k), list) and any(isinstance(x, str) and "$" in x for x in body[k]): body = {**body, k: [0, 0]}
        return name, body
    def vis(self, n, P):
        v = n.get("visible", True)
        if isinstance(v, str): v = self.ev(v, P)
        if not v or n.get("ignored"): return False
        for b in n.get("bindings", []):
            if b.get("target_property_name", b.get("binding_name_override")) == "#visible": self.count += 1; v = v and (self.ev(b["source_property_name"], P) if "source_property_name" in b else P[b["binding_name"]])
        return v
    def label(self, n, P):
        s = n["text"]
        for b in n.get("bindings", []):
            if b.get("target_property_name") == "#text": return self.ev(b["source_property_name"], P)
        return self.ev(s, P) if s.startswith("(") else P.get(s, s)
    def dim(self, v, par, con):
        if isinstance(v, (int, float)): return v
        if v == "default": return con
        tot = 0
        for sg, k, u in re.findall(r"([+-]?)\s*([\d.]+)\s*(%cm|%c|%|px)", v): tot += (-1 if sg == "-" else 1) * float(k) * ({"%": par, "%c": con, "%cm": con}[u] / 100 if u != "px" else 1)
        return tot
    def size(self, n, P, pw, ph):
        if "factory" in n: return pw, ph
        cw = ch = 0
        if n["type"] == "label":
            s = self.label(n, P); ls = [re.sub("§.", "", l) for l in s.split("\n")]; cw, ch = max(sum(len(glyph(c)) + 1 for c in l) for l in ls), 10 * len(ls) - 1
        elif any(isinstance(v, str) and "%c" in v for v in n["size"]):
            hz = n["type"] == "stack_panel"
            for c in n.get("controls", []):
                (k, b), = c.items(); _, m = self.res(k, b)
                if not self.vis(m, P): continue
                w, h = self.size(m, P, pw, ph); cw = cw + w if hz else max(cw, w); ch = max(ch, h)
        s = n.get("size", ["default", "default"]); return self.dim(s[0], pw, cw), self.dim(s[1], ph, ch)
    def walk(self, n, P, x, y, w, h, layer, out, alpha=1.0):
        if not self.vis(n, P): return
        t = n["type"]
        if "factory" in n:          # the game makes one of these for each action bar text
            if P["$actionbar_text"]:
                _, m = self.res("x@" + n["factory"]["control_ids"]["hud_actionbar_text"].split("@")[1], {})
                if self.vis(m, P): self.place(m, P, x, y, w, h, *self.size(m, P, w, h), layer, out)
            return
        if t == "image":
            p = n["texture"]
            for b in n.get("bindings", []):
                if b.get("target_property_name") == "#texture": p = self.ev(b["source_property_name"], {**P, "#preserved_text": P["sub"]})
            tx = self.tex(p)
            if tx:
                im, nine = tx
                if "uv" in n: u, vv = n["uv"]; im = im.crop((u, vv, u + n["uv_size"][0], vv + n["uv_size"][1]))
                a = n.get("alpha", 1); out.append((layer, len(out), "i", (im, x, y, w, h, .75 if isinstance(a, str) else a, nine)))
        elif t == "custom": out.append((layer, len(out), n["renderer"], (x, y)))
        elif t == "label": out.append((layer, len(out), "t", (self.label(n, P), x, y, tuple(round(255 * c) for c in (n["color"] if isinstance(n["color"], list) else [1, 1, 1])), n.get("shadow", False))))
        cur = 0
        for c in n.get("controls", []):
            (k, b), = c.items(); _, m = self.res(k, b)
            if not self.vis(m, P): continue
            cw, ch = self.size(m, P, w, h)
            if t == "stack_panel": cx, cy = x + cur, y; cur += cw
            else: self.place(m, P, x, y, w, h, cw, ch, layer, out); continue
            self.walk(m, P, cx, cy, cw, ch, layer + m.get("layer", 0), out)
    def place(self, m, P, x, y, w, h, cw, ch, layer, out):
        ox, oy = m.get("offset", [0, 0]); ox, oy = self.dim(ox, w, 0), self.dim(oy, h, 0)
        f = lambda a, W, H: (0 if "left" in a else W if "right" in a else W / 2, 0 if a.startswith("top") else H if a.startswith("bottom") else H / 2)
        (fx, fy), (tx, ty) = f(m.get("anchor_from", "center"), w, h), f(m.get("anchor_to", "center"), cw, ch)
        self.walk(m, P, x + fx - tx + ox, y + fy - ty + oy, cw, ch, layer + m.get("layer", 0), out)
    # ---- vanilla parts ----
    def vanilla(self, cv, v):
        W, H = self.W, self.H; L = W / 2 - 90; V = lambda n: self.tex("van/" + n)[0]
        if v.get("photo"): return
        if self.layout != "tv": return self.vanilla_touch(cv, v, V)
        ig = lambda n: self.ui.get("centered_gui_elements_at_bottom_middle/" + n, {})
        n = v.get("hotbar", []); y = H - 23.5 + 1.5
        self.blit(cv, V("hotbar_start_cap"), L - 1, y, 1, 22)
        for i in range(9): self.blit(cv, V("hotbar_%d" % (i if i in (0, 1, 2, 3, 8) else 1 + i % 3)), L + i * 20, y, 20, 22)
        self.blit(cv, V("hotbar_end_cap"), L + 180, y, 1, 22)
        self.blit(cv, V("selected_hotbar_slot"), L + v.get("sel", 0) * 20 - 2, y - 1, 24, 24)
        for i, it in enumerate(n):
            if it: self.blit(cv, self.tex(it[0])[0], L + i * 20 + 2, y + 3, 16, 16)
            if it and it[1] > 1: s = str(it[1]); self.text(cv, s, L + i * 20 + 19 - 6 * len(s), y + 12, (255, 255, 255))
        for nm, f in (("experiencebarempty", 1), ("experiencebarfull", v.get("xp", .4))):
            im, nine = self.tex("van/" + nm); o = Image.new("RGBA", (180 * self.Z, 5 * self.Z)); self.blit(o, im, 0, 0, 180, 5, nine=nine); o = o.crop((0, 0, int(o.width * f), o.height)); self.comp(cv, o, round(L * self.Z), round((H - 29.5) * self.Z))
        s = str(v["level"]); self.text(cv, s, W / 2 - 3 * len(s), H - 38.5, (128, 255, 32))
        for i in range(10):
            x = L + 172 - i * 8; self.blit(cv, V("hunger_background"), x, H - 40, 9, 9)
            if v["food"] >= 2 * i + 2: self.blit(cv, V("hunger_full"), x, H - 40, 9, 9)
            elif v["food"] == 2 * i + 1: self.blit(cv, V("hunger_half"), x, H - 40, 9, 9)
        for i in range(v.get("air", 0)): self.blit(cv, V("bubble"), L + 172 - i * 8, H - 50 + (ig("bubbles_rend_0").get("offset", [0, -50])[1] + 50), 9, 9)
        cx, cy = W / 2, H / 2; Z = self.Z
        for x, y, w, h in ((cx - 4.5, cy - .5, 9, 1), (cx - .5, cy - 4.5, 1, 9)):     # crosshair: the game inverts what is behind it
            box = tuple(round(k * Z) for k in (x, y, x + w, y + h)); cv.paste(Image.eval(cv.crop(box).convert("RGB"), lambda p: 255 - p if not 90 < p < 165 else 255), box[:2])
        for i, e in enumerate(v.get("effects", [])): self.blit(cv, V("hud_mob_effect_background"), W - 27 - i * 26, 28 - 24, 24, 24); self.blit(cv, V(e), W - 24 - i * 26, 7, 18, 18)
        chat = v.get("chat")
        if chat:
            y = 4 + (62 if "root_panel/chat_stack" in self.ui else 0)
            for ln in chat: w = sum(len(glyph(c)) + 1 for c in ln) + 8; o = Image.new("RGBA", (w * Z, 11 * Z), (0, 0, 0, 120)); self.comp(cv, o, 4 * Z, round(y * Z)); self.text(cv, ln, 8, y + 2, (255, 255, 255)); y += 11
    def hearts(self, cv, v, x0, y0):
        V = lambda n: self.tex("van/" + n)[0]; up = 1 if self.layout == "pocket" else -1
        for i in range(-(-int(v["hpmax"]) // 2)):
            x, y = x0 + (i % 10) * 8, y0 + (i // 10) * 10 * up; self.blit(cv, V("heart_background"), x, y, 9, 9)
            if v["hp"] >= 2 * i + 1: self.blit(cv, V("heart" if v["hp"] >= 2 * i + 2 else "heart_half"), x, y, 9, 9)
    def armor(self, cv, v, x0, y0):
        """One row from where it stands, as the game seems to draw it (above the hearts, or below them in "pocket")."""
        V = lambda n: self.tex("van/" + n)[0]; y0 += 10 if self.layout == "pocket" else -10
        for i in range(10 if v.get("armor") else 0): self.blit(cv, V("armor_full" if v["armor"] >= 2 * i + 2 else "armor_half" if v["armor"] == 2 * i + 1 else "armor_empty"), x0 + i * 8, y0, 9, 9)
    def vanilla_touch(self, cv, v, V):
        """Only what our parts could touch: hotbar, hearts, armor, hunger (places from the game's hud_screen.json)."""
        W, H = self.W, self.H; top = self.layout == "pocket"; n = 9; L = W / 2 - 90
        for i in range(9): self.blit(cv, V("hotbar_%d" % i), L + i * 20, H - 22, 20, 22)
        for i in range(10):
            x, y = (W - 11 - i * 8, 2) if top else (W / 2 + 90 - i * 8, H - 40); self.blit(cv, V("hunger_background"), x, y, 9, 9); self.blit(cv, V("hunger_full"), x, y, 9, 9)
    def draw(self, bg, title, subtitle, actionbar, v):
        cv = bg.convert("RGBA").copy(); self.count = 0;  back, out = [], []
        P = {"#preserved_text": title, "sub": subtitle, "$actionbar_text": actionbar or "", "$atext": actionbar or "", "#hud_visible_centered": self.layout == "tv", "#hud_visible_centered_touch": self.layout == "touch", "#hud_visible_not_centered": self.layout == "pocket", "#show_survival_ui": v.get("survival", True), "#hud_title_text_string": title, "#hud_subtitle_text_string": subtitle}
        D = self.ui
        inner = {"tv": ("centered_gui_elements_at_bottom_middle", (self.W / 2 - 90, self.H - 50, 180, 50), 0), "touch": ("centered_gui_elements_at_bottom_middle_touch", (self.W / 2 - 100, self.H - 50, 200, 50), 0),
                 "pocket": ("not_centered_gui_elements", (0, 0, self.W, self.H), 0)}[self.layout]
        for key, box, lay in (inner, ("root_panel", (0, 0, self.W, self.H), 0)):
            for m in D[key]["modifications"]:
                self.walk({"type": "panel", "size": list(box[2:]), "controls": m["value"]}, P, *box, lay, out)
        if actionbar and self.vis(D["hud_actionbar_text"], P):      # the game's own look, for text that isn't ours
            m = {"type": "image", "texture": "textures/ui/hud_tip_text_background", "size": ["100%c + 12px", "100%c + 5px"], "offset": [0, "50%-68px"], "controls": [{"t": {"type": "label", "text": "$actionbar_text", "color": [1, 1, 1], "shadow": True, "layer": 31}}]}
            self.place(m, P, 0, 0, self.W, self.H, *self.size(m, P, self.W, self.H), 0, out)
        def paint(ls):
            for _, _, k, a in sorted(ls, key=lambda i: (i[0], i[1])):
                if k == "i": self.blit(cv, a[0], *a[1:])
                elif k == "heart_renderer": self.hearts(cv, v, *a)
                elif k == "armor_renderer": self.armor(cv, v, *a)
                else: self.text(cv, *a)
        paint([o for o in out if o[0] <= HOTBAR]); self.vanilla(cv, v); paint([o for o in out if o[0] > HOTBAR]); return cv.convert("RGB")

MC = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in dict(zip("0123456789abcdef", ["000000", "0000AA", "00AA00", "00AAAA", "AA0000", "AA00AA", "FFAA00", "AAAAAA", "555555", "5555FF", "55FF55", "55FFFF", "FF5555", "FF55FF", "FFFF55", "FFFFFF"])).items()}
F = """! 5F|% 23 13 08 64 62|= 14 14 14 14 14|" 03 00 03|% 23 13 08 64 62|' 03|( 1C 22 41|) 41 22 1C|+ 08 08 3E 08 08|, C0|- 08 08 08 08 08|. 40|/ 60 18 06 01|: 24|? 02 01 51 09 06|0 3E 51 49 45 3E|1 42 7F 40|2 62 51 49 49 46|3 22 41 49 49 36|4 18 14 12 7F 10|5 27 45 45 45 39|6 3C 4A 49 49 30|7 03 01 71 09 07|8 36 49 49 49 36|9 06 49 49 29 1E|A 7E 09 09 09 7E|B 7F 49 49 49 36|C 3E 41 41 41 22|D 7F 41 41 41 3E|E 7F 49 49 41 41|F 7F 09 09 01 01|G 3E 41 41 49 79|H 7F 08 08 08 7F|I 41 7F 41|J 20 40 40 40 3F|K 7F 08 14 22 41|L 7F 40 40 40 40|M 7F 02 0C 02 7F|N 7F 04 08 10 7F|O 3E 41 41 41 3E|P 7F 09 09 09 06|Q 3E 41 41 21 5E|R 7F 09 09 09 76|S 26 49 49 49 32|T 01 01 7F 01 01|U 3F 40 40 40 3F|V 1F 20 40 20 1F|W 7F 20 18 20 7F|X 63 14 08 14 63|Y 07 08 70 08 07|Z 61 51 49 45 43|a 20 54 54 54 78|b 7F 48 44 44 38|c 38 44 44 44 28|d 38 44 44 48 7F|e 38 54 54 54 58|f 04 7E 05 05|g 18 A4 A4 A4 7C|h 7F 08 04 04 78|i 7D|j 40 80 80 80 7D|k 7F 10 28 44|l 3F 40|m 7C 04 18 04 78|n 7C 04 04 04 78|o 38 44 44 44 38|p FC 28 24 24 18|q 18 24 24 28 FC|r 7C 08 04 04 08|s 48 54 54 54 24|t 04 3F 44|u 3C 40 40 40 7C|v 1C 20 40 20 1C|w 3C 40 70 40 7C|x 44 28 10 28 44|y 1C A0 A0 A0 7C|z 44 64 54 4C 44"""
F = {p[0]: [int(b, 16) for b in p[2:].split()] for p in F.split("|")}; F[" "] = [0, 0, 0]
F["\u25c6"] = [8, 28, 62, 28, 8]; F["\u25c7"] = [8, 20, 34, 20, 8]; F["\u266a"] = [0x60, 0x60, 0x3f, 2, 4]
def glyph(c): return F[c]
