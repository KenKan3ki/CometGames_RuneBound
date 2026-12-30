"""python3 patch.py <class> < lines : replace lines of pictures/<class>.txt by id (kind may change)."""
import sys
p = f"pictures/{sys.argv[1]}.txt"
new = {l.split()[0]: l.strip() for l in sys.stdin if l.strip()}
old = [l.strip() for l in open(p) if l.strip()]
bad = set(new) - {l.split()[0] for l in old}
assert not bad, bad
open(p, "w").write("\n".join(new.get(l.split()[0], l) for l in old) + "\n")
