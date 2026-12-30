"""Finds "$variables" in our screens that nothing above them sets, the mistake behind "Expected variable not found in ancestor tree" in Minecraft's content log
(John's log, Dec 26: $stack_count_required on the pale pictures of the Kitchen Counter and the Scribing Desk).
  python3 check_vars.py RESOURCE_PACK              every screen, exit 1 when something is missing
  python3 check_vars.py --learn VANILLA_UI_FOLDER  write gamedata/ui_vars.json.gz again from the game's own ui files (Mojang/bedrock-samples, resource_pack/ui)
The rule: the game reads "ignored" before it reads the control's own variables, so a variable in it has to come from a control above, never from the same line. In
the game's own files 962 of 966 do. So write
  {"item": {"$stack_count_required": true, "controls": [{"stack_count_label@common.stack_count_label": {}}]}}     not on the label itself.
Everything else (text, size, color, bindings) may use the control's own variables too.
gamedata/ui_vars.json.gz is only an outline of the game's controls: names, variables and which ones each control reads. Nothing of it goes into the add-on."""
import gzip, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; TABLE = HERE / "gamedata/ui_vars.json.gz"
ENGINE = {"$is_ps4", "$touch"}   # the game itself sets these
VAR = re.compile(r"\$\w+"); SKIP = {"controls", "variables", "modifications", "type"}

def strip(s):
    """JSON with comments and trailing commas, as the game's files have them."""
    s = re.sub(r'("(?:\\.|[^"\\])*")|//[^\n]*|/\*.*?\*/', lambda m: m[1] or "", s, flags=re.S)
    return re.sub(r'("(?:\\.|[^"\\])*")|,(?=\s*[}\]])', lambda m: m[1] or "", s, flags=re.S)
def words(v):
    """The variables a value reads."""
    if isinstance(v, str): return VAR.findall(v)
    if isinstance(v, dict): return [w for k, x in v.items() if not k.startswith("$") for w in words(x)]
    return [w for x in v for w in words(x)] if isinstance(v, list) else []
def outline(c):
    """What matters of one control: its variables, its "ignored", the variables its other lines read, its children and factories."""
    o = {"v": {k: x for k, x in c.items() if k.startswith("$")}}
    if isinstance(c.get("ignored"), str): o["i"] = c["ignored"]
    r = sorted({w for k, x in c.items() if not k.startswith("$") and k not in SKIP and k not in ("ignored", "factory", "control_ids") for w in words(x)})
    if r: o["r"] = r
    if isinstance(c.get("variables"), list): o["m"] = sorted({k.split("|")[0] for x in c["variables"] if isinstance(x, dict) for k in x if k.startswith("$")})
    for m in c.get("modifications", []):
        if m.get("array_name") == "variables": o["m"] = sorted(set(o.get("m", [])) | {k for x in m["value"] for k in x if k.startswith("$")})
    if "controls" in c: o["c"] = [[k, outline(x)] for d in (c["controls"] if isinstance(c["controls"], list) else []) if isinstance(d, dict) for k, x in d.items() if isinstance(x, dict)]
    return o
def read(folder):
    """{namespace: {name: (ref, outline)}} of every ui file."""
    out = {}
    for p in sorted(Path(folder).rglob("*.json")):
        try: d = json.loads(strip(p.read_text(encoding="utf-8-sig")))
        except ValueError as e: print("skipped", p.name, e); continue
        n = d.get("namespace")
        if n: out.setdefault(n, {}).update({k.split("@")[0]: [k.partition("@")[2], outline(c)] for k, c in d.items() if isinstance(c, dict)})
    return out

def truth(text, env):
    """True or False when "ignored" is only about yes/no variables we know, else None."""
    names = set(VAR.findall(text))
    if not names or any(not isinstance(env.get(n), bool) for n in names) or re.search(r"[#='<>+*/%]", text): return None
    try: return bool(eval(VAR.sub(lambda m: str(env[m[0]]), text), {"__builtins__": {}}))
    except Exception: return None
def check(ours, game, always, roots):
    """Follows every screen from its root down, the way the game builds it, and lists what's missing."""
    bad = {}
    def find(ns, name): return ((ours.get(ns) or {}).get(name) and (ours[ns][name], True)) or ((game.get(ns) or {}).get(name) and (game[ns][name], False)) or None
    def build(key, node, ns, mine, env, path, depth):
        name, _, ref = key.partition("@"); path = path + [name]; chain = [(node, ns, mine)]; near = dict(env)
        for k, v in node["v"].items(): near.setdefault(k.partition("|")[0], v) if "|" in k else near.__setitem__(k, v)
        for _ in range(20):   # the controls it's made from
            if ref.startswith("$"): ref = near.get(ref); ref = ref if isinstance(ref, str) else ""
            if not ref: break
            n, _, base = ref.rpartition("."); n = n or chain[-1][1]; got = find(n, base)
            if not got: break
            (ref, body), own = got; chain.append((body, n, own))
            for k, v in body["v"].items(): near.setdefault(k.partition("|")[0], v)
        ours_here = any(m for _, _, m in chain)
        for body, _, m in chain:
            if "i" in body:
                lost = [w for w in VAR.findall(body["i"]) if w not in env and w not in always]
                for w in lost: bad.setdefault(("ignored", w, " > ".join(path)), w in near)
                if truth(body["i"], env): return
                break
        env = {**env, **near}
        for body, _, _ in chain: env |= {w: None for w in body.get("m", ()) if w not in env}
        for body, _, m in chain:
            for w in body.get("r", ()):
                if m and w not in env and w not in always: bad.setdefault(("line", w, " > ".join(path)), False)
        kids = next(((b["c"], n, m) for b, n, m in chain if "c" in b), ([], ns, mine))
        if depth < 60:
            for k, c in kids[0]: build(k, c, kids[1], kids[2], env, path, depth + 1)
    for ns, name in roots:
        ref, node = ours[ns][name]; build(name + ("@" + ref if ref else ""), node, ns, True, {}, [], 0)
    return bad
def screens(ours):
    """What our screens start from: every control of ours that no other control of ours uses."""
    used = set()
    def walk(ns, key, node):
        ref = key.partition("@")[2]
        if ref and not ref.startswith("$"): n, _, b = ref.rpartition("."); used.add((n or ns, b))
        for v in node["v"].values():
            if isinstance(v, str) and "." in v: used.add(tuple(v.rsplit(".", 1)))
        for k, c in node.get("c", ()): walk(ns, k, c)
    for ns, d in ours.items():
        for name, (ref, node) in d.items(): walk(ns, name + "@" + ref, node)
    return [(ns, n) for ns, d in ours.items() for n in d if (ns, n) not in used]

if __name__ == "__main__":
    if sys.argv[1] == "--learn":
        V = Path(sys.argv[2]); game = read(V); glob = [k for p in V.rglob("*_global_variables.json") for k in json.loads(strip(p.read_text(encoding="utf-8-sig")))]
        TABLE.write_bytes(gzip.compress(json.dumps({"always": sorted(glob), "game": game}, separators=(",", ":")).encode(), mtime=0)); print(TABLE.stat().st_size, len(glob)); sys.exit()
    T = json.loads(gzip.decompress(TABLE.read_bytes())); ours = read(Path(sys.argv[1]) / "ui"); roots = screens(ours)
    bad = check(ours, T["game"], set(T["always"]) | ENGINE, roots)
    for (kind, w, path), same in bad.items(): print(f"{w} ({'it is only on the control itself, but ' if same else ''}{'ignored' if kind == 'ignored' else 'a line'} needs it from above): {path}")
    print(f"{len(roots)} screens and templates checked, {len(bad)} variables missing"); sys.exit(1 if bad else 0)
