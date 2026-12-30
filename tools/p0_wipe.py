"""Runebound phase 0: wipe every SpellBook spell, rune and seal (and the old Adept/Archmage books), keep the systems.
Usage: python3 -I p0_wipe.py <src root>"""
import os, sys, json, uuid
root = sys.argv[1]
BP, RP = os.path.join(root, "behavior_pack"), os.path.join(root, "resource_pack")
C = os.path.join(BP, "scripts/content")
ids = []
for kind in ("spells", "runes", "seals"):
    d = os.path.join(C, kind)
    for f in os.listdir(d):
        if f.endswith(".js"): ids.append(f[:-3]); os.remove(os.path.join(d, f))
ids += ["book_adept", "book_archmage"]
def rm(p):
    if os.path.exists(p): os.remove(p); return 1
    return 0
n = 0
for i in ids:
    n += rm(f"{BP}/items/{i}.json") + rm(f"{BP}/recipes/{i}.json")
    n += rm(f"{RP}/textures/items/mcrpg_{i}.png") + rm(f"{RP}/textures/spellbook/dark/mcrpg_{i}.png") + rm(f"{RP}/textures/spellbook/elem/{i}.png")
it = os.path.join(RP, "textures/item_texture.json"); d = json.load(open(it))
d["resource_pack_name"] = "mcrpg"
for i in ids: d["texture_data"].pop(f"mcrpg_{i}", None)
open(it, "w").write(json.dumps(d, indent=2) + "\n")
print("removed", len(ids), "ids,", n, "files; item_texture keys left:", len(d["texture_data"]))
# Manifests: new name, ids, version 0.1.0
bpm, rpm = os.path.join(BP, "manifest.json"), os.path.join(RP, "manifest.json")
b, r = json.load(open(bpm)), json.load(open(rpm))
V = [0, 1, 0]
b["header"].update(name="CometGames: Runebound", description="A class RPG for Minecraft: pick a class, bind skills to your weapon, level up.", uuid=str(uuid.uuid4()), version=V)
r["header"].update(name="CometGames: Runebound Resources", description="Textures, screens and HUD bars for CometGames: Runebound.", uuid=str(uuid.uuid4()), version=V)
for m in b["modules"] + r["modules"]: m["uuid"] = str(uuid.uuid4()); m["version"] = V
for dep in b["dependencies"]:
    if "uuid" in dep: dep["uuid"] = r["header"]["uuid"]; dep["version"] = V
r["dependencies"] = [{"uuid": b["header"]["uuid"], "version": V}]
json.dump(b, open(bpm, "w"), indent=2); json.dump(r, open(rpm, "w"), indent=2)
