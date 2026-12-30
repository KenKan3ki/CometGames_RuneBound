"""python3 kinds.py <class> : reads kinds/<class>.txt ("id id? id | why" per line, last lines starting with > are notes), writes kinds_<class>.md.
The kind comes from pictures/<class>.txt, so the table and the pictures can't disagree. '?' after an id = least sure."""
import sys
c = sys.argv[1]
kind = {l.split()[0]: l.split()[1] for l in open(f"pictures/{c}.txt") if l.strip()}
name = {l.split("\t")[0]: l.rstrip("\n").split("\t")[2] for l in open("scrolls.tsv") if l.count("\t") >= 2}
rows, notes, seen = [], [], []
for l in open(f"kinds/{c}.txt"):
    if l.startswith(">"): notes.append(l[1:].strip()); continue
    if not l.strip(): continue
    ids, why = l.split("|"); ids = ids.split()
    ks = {kind[i.rstrip("?")] for i in ids}; assert len(ks) == 1, (ids, ks)
    seen += [i.rstrip("?") for i in ids]
    rows.append((ks.pop(), ", ".join(name[i.rstrip("?")] + (" (?)" if i.endswith("?") else "") for i in ids), why.strip()))
assert sorted(seen) == sorted(kind), set(kind) ^ set(seen)
order = ["Active", "Hybrid", "Strike", "Guard"]
rows.sort(key=lambda r: order.index(r[0]))
n = lambda k: list(kind.values()).count(k)
open(f"kinds_{c}.md", "w").write(f"# {c.capitalize()}: which kind each scroll is (a proposal, read from what each skill does in 0.48.1; John hasn't confirmed it)\n"
  + ", ".join(f"{k} {n(k)}" for k in order) + ". (?) = least sure.\n\n| Scroll | Kind | Why |\n|---|---|---|\n"
  + "".join(f"| {a} | {k} | {w} |\n" for k, a, w in rows) + "\n" + "\n".join(notes) + "\n")
print(c, {k: n(k) for k in order})
