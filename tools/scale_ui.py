"""Runebound 0.3.1: makes the custom screens scale with the player's screen.

tools/ui_base/spellbook_form.json is laid out in fixed units for a 340 x 222 book. This writes
resource_pack/ui/spellbook_form.json with the same layout in percentages, inside a box that keeps the book's
shape and fills the screen (less a small margin). On a small screen the book is the size it always was; on a
bigger one every page, slot and button grows with it. Text keeps its font size (the game can't scale fonts).

    python3 scale_ui.py BASE_JSON OUT_JSON
"""
import copy, json, re, sys

BASE, OUT = sys.argv[1:3]
DEZERO_ONLY = "--dezero-only" in sys.argv
UI = json.load(open(BASE))
NS = "spellbook_form"
W0, H0 = 340, 222
MARGIN = "100% - 4px"
out = {"namespace": UI["namespace"]}
made = {}   # (def, w, h) -> specialised def name
warn = []

TERM = re.compile(r"\s*([+-]?)\s*(\d+(?:\.\d+)?)\s*(%(?:cm|sm|c|x|y)?|px)?\s*")


def parse(v):
    """'100% - 4px' -> [(1.0, '%'), (-4.0, 'px')]"""
    if isinstance(v, (int, float)):
        return [(float(v), "px")]
    out, pos = [], 0
    while pos < len(v):
        m = TERM.match(v, pos)
        if not m or m.end() == pos:
            raise ValueError(v)
        sign = -1 if m.group(1) == "-" else 1
        out.append((sign * float(m.group(2)) / (100 if (m.group(3) or "").startswith("%") else 1), m.group(3) or "px"))
        pos = m.end()
    return out


def fmt(x):
    s = f"{x:.4f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def pct(px, parent):
    """px of a parent that is `parent` px long -> '12.5%'"""
    return f"{fmt(px / parent * 100)}%"


def base_len(v, parent, content=0.0):
    tot = 0.0
    for k, u in parse(v):
        tot += k * (parent if u == "%" else content if u in ("%c", "%cm") else 1 if u == "px" else 0)
    return tot


def merged(key, body):
    name, _, tpl = key.partition("@")
    if tpl.startswith(NS + "."):
        b = copy.deepcopy(UI[tpl.split(".", 1)[1]])
        b.update(copy.deepcopy(body))
        return name, tpl.split(".", 1)[1], b
    return name, tpl, copy.deepcopy(body)


def own_size(n, pw, ph):
    t = n.get("type", "panel")
    size = n.get("size", ["default", "default"] if t == "label" else ["100%", "100%"])
    res = []
    for i, (v, p) in enumerate(zip(size, (pw, ph))):
        if v == "default":
            res.append(None)
        elif v == "fill":
            res.append("fill")
        elif isinstance(v, str) and "%c" in v:
            res.append(("c", v))
        else:
            res.append(base_len(v, p))
    return size, res


def content_extent(n, pw, ph, axis):
    """Children's extent along axis (0 x, 1 y), base units."""
    horiz = n.get("type") == "stack_panel" and n.get("orientation") == "horizontal"
    stack_axis = 0 if horiz else 1 if n.get("type") == "stack_panel" else None
    tot = 0.0
    for c in n.get("controls", []):
        (k, b), = c.items()
        _, _, m = merged(k, b)
        _, r = own_size(m, pw, ph)
        v = r[axis] if isinstance(r[axis], float) else 0.0
        tot = tot + v if stack_axis == axis else max(tot, v)
    return tot


def conv(n, pw, ph, circ=(False, False), in_stack=None):
    """n: a merged control, laid out in a parent of base size pw x ph. Returns (new control, own base w, h).
    circ: the parent's size along x / y comes from its children (percentages of it would loop)."""
    n = copy.deepcopy(n)
    size, r = own_size(n, pw, ph)
    # own base size
    wh = []
    for i in (0, 1):
        v = r[i]
        if isinstance(v, tuple):
            wh.append(base_len(v[1], (pw, ph)[i], content_extent(n, pw, ph, i)))
        elif v == "fill":
            wh.append(None)   # filled in by the stack parent
        else:
            wh.append(v)
    if in_stack is not None and "fill" in r:
        wh[r.index("fill")] = in_stack
    # new size
    if "size" in n:
        new = list(n["size"])
        for i in (0, 1):
            v, p = n["size"][i], (pw, ph)[i]
            if v in ("default", "fill") or isinstance(r[i], tuple):
                continue
            if circ[i]:
                j = 1 - i
                if isinstance(r[j], float) and r[j] and not circ[j]:
                    new[i] = f"{fmt(r[i] / r[j] * 100)}%{'y' if i == 0 else 'x'}"
                else:
                    new[i] = v
                    warn.append(f"kept {v} (looping parent size)")
                continue
            if p == 0:
                warn.append(f"zero parent for {v}")
                continue
            new[i] = pct(r[i], p)
        n["size"] = new
        if n.get("clips_children") and all(v.get("type") == "label" and v.get("size", ["default"])[0] == "default"
                                           for c in n.get("controls", []) for v in c.values()):
            n["size"] = [r[0], r[1]]   # a window onto text: text doesn't grow, so neither does the window
    if "offset" in n:
        o = list(n["offset"])
        for i in (0, 1):
            v, p = o[i], (pw, ph)[i]
            if isinstance(v, str) and "%" in v:
                continue
            px = base_len(v, p)
            if px == 0:
                o[i] = 0
            elif circ[i] or p == 0:
                o[i] = px
            else:
                o[i] = pct(px, p)
        n["offset"] = o
    w, h = (wh[0] if wh[0] is not None else 0.0), (wh[1] if wh[1] is not None else 0.0)
    kids = n.get("controls")
    if kids:
        my_circ = (isinstance(r[0], tuple), isinstance(r[1], tuple))
        stack = n.get("type") == "stack_panel"
        axis = 0 if n.get("orientation") == "horizontal" else 1
        fill_len = None
        if stack:
            used = 0.0
            for c in kids:
                (k, b), = c.items()
                _, _, m = merged(k, b)
                _, rr = own_size(m, w, h)
                if rr[axis] == "fill":
                    continue
                if rr[axis] is None:
                    warn.append(f"default-size child in stack {k}")
                used += rr[axis] if isinstance(rr[axis], float) else content_extent(m, w, h, axis)
            fill_len = max(0.0, (w, h)[axis] - used)
        new_kids = []
        for c in kids:
            (k, b), = c.items()
            new_kids.append({ck: cv for ck, cv in [convert_child(k, b, w, h, my_circ, fill_len if stack else None)]})
        n["controls"] = new_kids
    return n, w, h


def convert_child(key, body, pw, ph, circ, fill_len):
    name, tpl, m = merged(key, body)
    if tpl in UI:
        # one of our defs: specialise it for this instance's size; the instance carries the converted size/offset
        conv_m, w, h = conv(m, pw, ph, circ, fill_len)
        keyd = (tpl, round(w, 3), round(h, 3))
        if keyd not in made:
            nm = f"{tpl}__{len([k for k in made if k[0] == tpl])}"
            made[keyd] = nm
            d = copy.deepcopy(UI[tpl])
            d["size"] = m.get("size", ["100%", "100%"])
            d.pop("offset", None)
            conv_d, _, _ = conv(d, pw, ph, circ, fill_len)
            conv_d.pop("size", None)
            out[nm] = conv_d
        inst = copy.deepcopy(body)
        for k in ("size", "offset"):
            if k in conv_m:
                inst[k] = conv_m[k]
        return f"{name}@{NS}.{made[keyd]}", inst
    conv_m, _, _ = conv(m, pw, ph, circ, fill_len)
    if tpl:   # common.button: keep the instance form, with converted children
        return key, conv_m
    return key, conv_m


def unstack(screen):
    """editor/grimoire screens are vertical stack panels of 0-high slots (all at the top). Make every slot full
    height and pull slot k back up by k screens, so its children can be laid out in percentages."""
    s = copy.deepcopy(screen)
    if s.get("type") != "stack_panel":
        return s
    for k, c in enumerate(s["controls"]):
        (name, slot), = c.items()
        if slot.get("size") != ["100%", 0]:
            raise SystemExit(f"unexpected slot {name} {slot.get('size')}")
        slot["size"] = ["100%", "100%"]
        if k:
            slot["offset"] = [0, f"-{k * 100}%"]
        for cc in slot.get("controls", []):
            (cn, cb), = cc.items()
            _, _, m = merged(cn, cb)
            a = m.get("anchor_from", "center")
            fy = 0 if a.startswith("top") else 1 if a.startswith("bottom") else 0.5
            if fy:
                ox, oy = m.get("offset", [0, 0])
                cb["offset"] = [ox, base_len(oy, 0) - fy * H0]
                cb.setdefault("anchor_from", a)
    return s


def apf(a, axis):
    a = a or "center"
    if axis == 0:
        return 0 if "left" in a else 1 if "right" in a else 0.5
    return 0 if a.startswith("top") else 1 if a.startswith("bottom") else 0.5


def dezero(n, pw, ph):
    """Panels that are 0 long on an axis (wrappers for the button collection) get 100% of their parent instead,
    with offsets changed so nothing moves. Percentages of a 0 length would all be 0. Works on base units."""
    t = n.get("type", "panel")
    size = n.get("size", ["default", "default"] if t == "label" else ["100%", "100%"])
    w = base_len(size[0], pw) if size[0] not in ("default", "fill") and "%c" not in str(size[0]) else pw
    h = base_len(size[1], ph) if size[1] not in ("default", "fill") and "%c" not in str(size[1]) else ph
    kids = n.get("controls") or []
    stack = t == "stack_panel"
    saxis = 0 if n.get("orientation") == "horizontal" else 1
    shift = 0.0
    for c in kids:
        (k, b), = c.items()
        _, tpl, m = merged(k, b)
        csize = m.get("size", ["default", "default"] if m.get("type") == "label" else ["100%", "100%"])
        off = list(m.get("offset", [0, 0]))
        off = [base_len(off[0], w), base_len(off[1], h)]
        changed = False
        if stack and shift:
            off[saxis] -= shift; changed = True
        newsize = list(csize)
        for a in (0, 1):
            if csize[a] == 0 and not tpl in UI:
                L = (w, h)[a]
                newsize[a] = "100%"
                if stack and a == saxis:
                    shift += L
                elif not stack:
                    off[a] += apf(m.get("anchor_to"), a) * L
                changed = True
                # its children were placed against a 0-long box
                if m.get("type", "panel") != "stack_panel" or (a != (0 if m.get("orientation") == "horizontal" else 1)):
                    for cc in b.get("controls", []):
                        (ck, cb), = cc.items()
                        _, _, cm = merged(ck, cb)
                        if m.get("type") == "stack_panel":
                            continue   # a stack places children on its cross axis by offset only
                        co = list(cm.get("offset", [0, 0]))
                        co = [base_len(co[0], w if a else L), base_len(co[1], L if a else h)]
                        co[a] -= apf(cm.get("anchor_from"), a) * L
                        cb["offset"] = co
            elif csize[a] == 0:
                warn.append(f"zero size on def instance {k}")
        if changed:
            b["size"] = newsize
            b["offset"] = off
        cw = base_len(newsize[0], w) if newsize[0] not in ("default", "fill") and "%c" not in str(newsize[0]) else w
        chh = base_len(newsize[1], h) if newsize[1] not in ("default", "fill") and "%c" not in str(newsize[1]) else h
        if tpl not in UI:
            dezero(b if "type" in b or "controls" in b else m, cw, chh)
    return n


for key, val in UI.items():
    if key == "namespace" or key in out:
        continue
    if not key.endswith("_screen"):
        continue
    root = dezero(unstack(val), W0, H0)
    if DEZERO_ONLY:
        out[key] = root
        continue
    if root.get("size") != [W0, H0]:
        raise SystemExit(f"{key}: expected size {[W0, H0]}")
    content, _, _ = conv({**root, "size": ["100%", "100%"]}, W0, H0)
    content["size"] = ["100%", "100%"]
    out[key] = {
        # 91% wide leaves room for the page tabs that stick out of the book's right edge
        "type": "panel", "size": ["91%", MARGIN], "max_size": [f"{fmt(W0 / H0 * 100)}%y", "100%"],
        "controls": [{"fit": {"type": "panel", "size": ["100%", "100%"], "max_size": ["100%", f"{fmt(H0 / W0 * 100)}%x"],
                              "controls": [{"content": content}]}}],
    }
for key, val in UI.items():   # plain text styles etc. that no screen instanced
    if key not in out and key != "namespace" and not any(k[0] == key for k in made):
        out[key] = val
json.dump(out, open(OUT, "w"), indent=1, ensure_ascii=False)
print(f"screens scaled; {len(made)} cell sizes; warnings: {len(warn)}")
for w in sorted(set(warn)):
    print("  ", w, warn.count(w))
