"""Finds two mistakes in our ui files, both seen on John's PS5 on Dec 30.   python3 check_conditions.py RESOURCE_PACK
1. A condition that joins three or more parts at one level: "(a and b and c)". The game misreads it (two names of the Arcane Table were always drawn), so pair
   them: "((a and b) and c)".
2. Something shown or hidden by a slot's own #hover_text. The game empties the names of all slots for a moment while the cursor picks something up, and it all
   blinks. Read the kept name: lit(), dark() and said() in food/kitchen_ui.py."""
import json, sys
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
def strings(v, at=""):
    if isinstance(v, str): yield at, v
    for k, x in (v.items() if isinstance(v, dict) else enumerate(v) if isinstance(v, list) else ()): yield from strings(x, f"{at}/{k}")
def bad(rp): return [(f.name, at, s) for f in sorted((Path(rp) / "ui").glob("*.json")) for at, s in strings(json.loads(f.read_text(encoding="utf-8"))) if ("#" in s or "$" in s) and joined(s) > 1]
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
    print(f"{len(found)} conditions with three parts or more at one level, {len(direct)} things that blink"); sys.exit(1 if found or direct else 0)
