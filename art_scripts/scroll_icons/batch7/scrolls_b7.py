#!/usr/bin/env python3
"""The 6 scroll pictures of batch 7: the summons John made the models for. Frame, inks and class colours come from the bedrock-mob skill's scrolls20.py.
python3 scrolls_b7.py OUT   writes OUT/<id>.png. One letter = one ink, '.' = paper, 14 x 14."""
import sys, glob, os
B = glob.glob("/root/.claude/skills/synced/*/bedrock-mob")[0]; sys.path.insert(0, B + "/examples/rpg_items")
import items as T, scrolls20 as S
CLS = {'binder': 'summon_toad summon_raven summon_beetle summon_manta summon_treant summon_dragon'}
ORDER = [n for v in CLS.values() for n in v.split()]
for c, v in CLS.items():
    for n in v.split(): T.OF[n] = c
A = {}
def art(n, rows, mirror=False):
    r = rows.split()
    if mirror: r = [x + x[::-1] for x in r]
    if len(r) != 14 or any(len(x) != 14 for x in r):
        print("SIZE", n, len(r), [(i, len(x)) for i, x in enumerate(r) if len(x) != 14]); r = [(x + "." * 14)[:14] for x in (r + ["." * 14] * 14)[:14]]
    A[n] = " ".join(r)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pictures.py")).read())
if __name__ == "__main__":
    O = sys.argv[1]; os.makedirs(O, exist_ok=True); miss = set(ORDER) ^ set(A)
    if miss: print("MISSING", miss)
    for n, a in A.items(): S.scroll(n, a).save(f"{O}/{n}.png")
    print(len(A), "drawn")
