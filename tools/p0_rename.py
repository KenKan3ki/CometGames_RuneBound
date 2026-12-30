"""Runebound phase 0: rename SpellBook's namespace to mcrpg in a copied source tree.
Usage: python3 -I p0_rename.py <src root>"""
import os, re, sys, uuid, json
root = sys.argv[1]
ID = re.compile(r"\bspell:(?=[a-z_$\"'`])")
FX = re.compile(r"\bspellbook:(?=[a-z_\"'`])")
changed = 0
for dp, _, fs in os.walk(root):
    for f in fs:
        p = os.path.join(dp, f)
        if not f.endswith((".json", ".js", ".lang", ".mjs", ".material")): continue
        s = open(p, encoding="utf-8").read(); o = s
        s = ID.sub("mcrpg:", s); s = FX.sub("mcrpg:", s)
        if f.endswith(".json"):
            s = re.sub(r'"spell_(?!ui)', '"mcrpg_', s)
            s = re.sub(r'/spell_(?!ui)', '/mcrpg_', s)
        else:
            s = re.sub(r'(textures/(?:items|blocks|spellbook/dark)/)spell_', r'\1mcrpg_', s)
        if s != o: open(p, "w", encoding="utf-8").write(s); changed += 1
print("files changed", changed)
n = 0
for sub in ("resource_pack/textures/items", "resource_pack/textures/blocks", "resource_pack/textures/spellbook/dark"):
    d = os.path.join(root, sub)
    for f in os.listdir(d):
        if f.startswith("spell_"): os.rename(os.path.join(d, f), os.path.join(d, "mcrpg_" + f[6:])); n += 1
print("textures renamed", n)
