"""Static checks for the SpellBook UI files. Usage: python3 check_ui.py <resource_pack>
- every file parses; every static texture exists
- every @namespace.name reference resolves (or is a known vanilla control)
- collection_name only on stack_panel / grid; every cell instance sits under a collection index
- the button indices used by each screen match BOOK_UI counts (passed in by the caller below)
"""
import json, os, re, sys
rp = sys.argv[1]
ui = os.path.join(rp, "ui")
files = {f: json.load(open(os.path.join(ui, f), encoding="utf-8")) for f in os.listdir(ui) if f.endswith(".json")}
ns = {d.get("namespace"): d for d in files.values() if isinstance(d, dict) and d.get("namespace")}
VANILLA = {"common.button", "server_form.long_form", "server_form.custom_form", "hud.root_panel"}
problems = []

def defs_of(n):
    d = ns.get(n, {})
    out = {}
    for k, v in d.items():
        out[k.split("@")[0]] = v
    return out
DEFS = {n: defs_of(n) for n in ns}

def walk(node, path, cb, anc):
    if isinstance(node, dict):
        cb(node, path, anc)
        for k, v in node.items():
            if k == "controls" and isinstance(v, list):
                for c in v:
                    for ck, cv in c.items():
                        walk(cv, path + [ck], cb, anc + [(ck, node)])
            elif isinstance(v, dict) and k not in ("property_bag",):
                walk(v, path + [k], cb, anc)

textures = set()
def check(node, path, anc):
    t = node.get("texture")
    if isinstance(t, str) and t.startswith("textures/") and not t.startswith("#"):
        textures.add(t)
    if "collection_name" in node and node.get("type") not in ("stack_panel", "grid", None):
        problems.append(f"collection_name on {node.get('type')} at {'/'.join(path)}")
    key = path[-1] if path else ""
    if "@" in key:
        ref = key.split("@", 1)[1]
        n, name = ref.split(".", 1)
        if ref not in VANILLA and name not in DEFS.get(n, {}):
            problems.append(f"unresolved {ref} at {'/'.join(path)}")
for f, d in files.items():
    if not isinstance(d, dict): continue
    for k, v in d.items():
        if isinstance(v, dict):
            walk(v, [k], check, [])
for t in sorted(textures):
    if not (os.path.exists(os.path.join(rp, t + ".png")) or os.path.exists(os.path.join(rp, t + ".tga"))):
        problems.append(f"missing texture {t}")

# Indices per screen: collect collection_index values under each screen def.
F = ns["spellbook_form"]
def indices(screen):
    found = set()
    def cb(node, path, anc):
        if "collection_index" in node: found.add(node["collection_index"])
    walk(F[screen], [screen], cb, [])
    return found
counts = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
for screen, count in counts.items():
    got = indices(screen)
    over = sorted(i for i in got if i >= count)
    if over: problems.append(f"{screen}: indices {over} >= count {count}")
    print(f"{screen}: {len(got)} indices used, max {max(got)}, count {count}, unused {sorted(set(range(count)) - got)}")

# Cells (defs that bind to the collection) must sit under a collection index.
cells = {k.split("@")[0] for k, v in F.items() if isinstance(v, dict) and "form_buttons" in json.dumps(v.get("bindings", []))}
def cellcheck(node, path, anc):
    key = path[-1]
    if "@spellbook_form." in key and key.split("@spellbook_form.")[1] in cells:
        if "collection_index" not in node and not any("collection_index" in a[1] for a in anc[-2:]):
            problems.append(f"cell without index at {'/'.join(path)}")
for screen in counts:
    walk(F[screen], [screen], cellcheck, [])

# In game (0.10.0 and 0.16.0 logs): collection_index is "Unknown property" unless the
# DIRECT parent is a stack_panel/grid that has a collection_name.
def tmpl_prop(key, node, prop):
    if prop in node: return node[prop]
    if "@spellbook_form." in key:
        base = key.split("@spellbook_form.")[1]
        if base in F: return tmpl_prop(base, F[base], prop)
    return None
def parentcheck(node, path, anc):
    if "collection_index" in node and anc:
        pk, pn = anc[-1]
        if tmpl_prop(pk, pn, "type") not in ("stack_panel", "grid") or not tmpl_prop(pk, pn, "collection_name"):
            problems.append(f"collection_index without collection parent at {'/'.join(path)}")
for k, v in F.items():
    if isinstance(v, dict): walk(v, [k], parentcheck, [])
if "disable_anim_fast_forward" in json.dumps(F):
    problems.append("disable_anim_fast_forward used (unknown property on controls)")
print(f"{len(textures)} textures checked")
print("PROBLEMS:" if problems else "no problems", *problems, sep="\n  ")
sys.exit(1 if problems else 0)
