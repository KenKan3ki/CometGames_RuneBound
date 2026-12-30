"""Finds three mistakes in our ui files, all seen on John's PS5 on Dec 30.   python3 check_conditions.py RESOURCE_PACK
1. A condition that joins three or more parts at one level: "(a and b and c)". The game misreads it (two names of the Arcane Table were always drawn), so pair
   them: "((a and b) and c)".
2. Something shown or hidden by a slot's own #hover_text. The game empties the names of all slots for a moment while the cursor picks something up, and it all
   blinks. Read the kept name: lit(), dark() and said() in food/kitchen_ui.py.
3. A test of a name in a shape the game hasn't been seen to understand. "((not A) or (B and (not C)))" gave nothing at all on the Arcane Table of 0.66.0: no gear, no
   triggers, no bar. "(((not A) and D) or (B and ((not C) and E)))" on the same slot was right in the same photo. seen_working() has the shapes that were."""
import json, re, sys
from pathlib import Path

def joined(text):
    """The most "and"/"or" words at one level of brackets, outside quotes."""
    counts, quoted, word, most = [0], False, "", 0
    for ch in text + " ":
        if ch == "'": quoted = not quoted
        if quoted: word = ""; continue
        if ch.isalpha(): word += ch; continue
        if word in ("and", "or"): counts[-1] += 1; most = max(most, counts[-1])
        word = ""
        if ch == "(": counts.append(0)
        elif ch == ")" and len(counts) > 1: counts.pop()
    return most
def seen_working(text):
    """Is this test of a slot's name (or the HUD's text) built like one that worked in the game? p: ((#x - 'T') = #x), n: (not p), b: two of them, or two b's, with "and"."""
    if " - '" not in text: return True
    t = re.sub(r"\(\((#\w+) - '[^']*'\) = \1\)", "p", text).replace("(not p)", "n").replace("(not (#hover_text = #kept))", "n"); was = ""
    while was != t: was = t; t = re.sub(r"\(([pnb]) and ([pnb])\)", "b", t)
    return t in ("p", "n", "(n)", "b", "(b or b)") or "%" in text or bool(re.fullmatch(r"\(not \(#\w+ = #\w+\) and not p\)", t))   # the last one is the HUD's
def strings(v, at=""):
    if isinstance(v, str): yield at, v
    for k, x in (v.items() if isinstance(v, dict) else enumerate(v) if isinstance(v, list) else ()): yield from strings(x, f"{at}/{k}")
def bad(rp): return [(f.name, at, s) for f in sorted((Path(rp) / "ui").glob("*.json")) for at, s in strings(json.loads(f.read_text(encoding="utf-8"))) if ("#" in s or "$" in s) and joined(s) > 1]
def strange(rp): return [(f.name, at, s) for f in sorted((Path(rp) / "ui").glob("*.json")) for at, s in strings(json.loads(f.read_text(encoding="utf-8"))) if at.endswith("source_property_name") and not seen_working(s)]
def blinks(v, at=""):
    """Every control whose own binding tests #hover_text and that isn't the one keeping the name."""
    if isinstance(v, dict) and isinstance(v.get("bindings"), list) and "#kept" not in v.get("property_bag", {}) and any(
        isinstance(b, dict) and "#hover_text" in str(b.get("source_property_name", "")) and "source_control_name" not in b for b in v["bindings"]): yield at
    for k, x in (v.items() if isinstance(v, dict) else enumerate(v) if isinstance(v, list) else ()): yield from blinks(x, f"{at}/{k}")
if __name__ == "__main__":
    assert joined("((a and b) and c)") == 1 and joined("(a and b and c)") == 2 and joined("((#t - ' and and ') = #t)") == 0
    found = bad(sys.argv[1])
    for name, at, s in found[:40]: print(f"{name} {at}: {s}")
    direct = [(f.name, at) for f in sorted((Path(sys.argv[1]) / "ui").glob("*.json")) for at in blinks(json.loads(f.read_text(encoding="utf-8")))]
    for name, at in direct[:40]: print(f"{name} {at}: hangs on the slot's own name")
    odd = strange(sys.argv[1])
    for name, at, s in odd[:40]: print(f"{name} {at}: not a shape seen to work: {s}")
    print(f"{len(found)} conditions with three parts or more at one level, {len(direct)} things that blink, {len(odd)} conditions in a shape never seen to work"); sys.exit(1 if found or direct or odd else 0)
