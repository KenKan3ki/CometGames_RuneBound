"""0.18.0: John's Origami Armory (Washi and Atlas: 4 armour pieces and 6 tools each, origami: ids), sent Dec 24 and kept unchanged
in ../art/john_origami_dec24. Copies his items, models, attachables, textures and names into Runebound, merges item_texture.json
and the .lang files, and copies his tool script (tilling, paths, stripping, wear) to scripts/engine/origami_tools.js.
His spears use vanilla's spear components, which need Minecraft 1.21.130, so both manifests ask for that.
No recipes: he didn't ask for any. Safe to rerun. Usage: python3 -I install_origami.py <src root>"""
import json, os, shutil, sys
root = sys.argv[1]; BP, RP = os.path.join(root, "behavior_pack"), os.path.join(root, "resource_pack")
HERE = os.path.dirname(os.path.abspath(__file__))
O = os.path.join(os.path.dirname(HERE), "art", "john_origami_dec24"); OBP, ORP = os.path.join(O, "OrigamiArmory_BP"), os.path.join(O, "OrigamiArmory_RP")
def tree(src, dst):
    for d, _, fs in os.walk(src):
        for f in fs:
            out = os.path.join(dst, os.path.relpath(os.path.join(d, f), src)); os.makedirs(os.path.dirname(out), exist_ok=True)
            shutil.copyfile(os.path.join(d, f), out)
tree(os.path.join(OBP, "items"), os.path.join(BP, "items"))
for sub in ("attachables", "models", "textures/items", "textures/models", "textures/entity"):
    tree(os.path.join(ORP, sub), os.path.join(RP, sub))
it_path = os.path.join(RP, "textures/item_texture.json"); it = json.load(open(it_path))
it["texture_data"].update(json.load(open(os.path.join(ORP, "textures/item_texture.json")))["texture_data"])
open(it_path, "w").write(json.dumps(it, indent=2) + "\n")
names = [l.strip() for l in open(os.path.join(ORP, "texts/en_US.lang"), encoding="utf-8") if l.strip() and "=" in l]
for lang in ("en_US.lang", "en_GB.lang"):
    lp = os.path.join(RP, "texts", lang); lines = [l for l in open(lp, encoding="utf-8").read().splitlines() if not l.startswith("item.origami:")]
    open(lp, "w", encoding="utf-8").write("\n".join(lines + names) + "\n")
js = open(os.path.join(OBP, "scripts/main.js"), encoding="utf-8").read()
open(os.path.join(BP, "scripts/engine/origami_tools.js"), "w", encoding="utf-8").write(
    "// John's Origami Armory tool script, copied unchanged by tools/install_origami.py (0.18.0). main.js imports it.\n" + js)
for m in (os.path.join(BP, "manifest.json"), os.path.join(RP, "manifest.json")):
    j = json.load(open(m)); j["header"]["min_engine_version"] = [1, 21, 130]; open(m, "w").write(json.dumps(j, indent=2) + "\n")
print(len(os.listdir(os.path.join(OBP, "items"))), "origami items installed")
