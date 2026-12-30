#!/usr/bin/env python3
"""Put John's Dunelatch (art/dunelatch_v1.2, his own add-on) into Runebound as an enemy mob.
His files as he made them; only the namespace changes from test: to mcrpg: (ids, properties, events, particles, animation names).
Adds sounds.json (merged if one exists) and the English names; the French lang files are left out (Runebound has no French yet).
python3 -I install_dunelatch.py .."""
import json, sys
from pathlib import Path
SRC = Path(sys.argv[1]); ART = Path(__file__).resolve().parents[1] / "art/dunelatch_v1.2"
ren = lambda s: s.replace("test:", "mcrpg:").replace("test_dunelatch", "mcrpg_dunelatch")
n = 0
for side, dst in (("Dunelatch_BP", SRC / "behavior_pack"), ("Dunelatch_RP", SRC / "resource_pack")):
    for f in (ART / side).rglob("*"):
        if f.is_dir() or f.name in ("manifest.json", "pack_icon.png", "sounds.json") or f.parent.name == "texts": continue
        out = dst / f.relative_to(ART / side); out.parent.mkdir(parents=True, exist_ok=True)
        if f.suffix == ".json": out.write_text(ren(f.read_text()))
        else: out.write_bytes(f.read_bytes())
        n += 1
# sounds: merge his entity sounds into the pack's sounds.json
snd = SRC / "resource_pack/sounds.json"; have = json.loads(snd.read_text()) if snd.exists() else {}
his = json.loads(ren((ART / "Dunelatch_RP/sounds.json").read_text()))
have.setdefault("entity_sounds", {}).setdefault("entities", {}).update(his["entity_sounds"]["entities"])
snd.write_text(json.dumps(have, indent=1))
for lang in ("en_US.lang", "en_GB.lang"):
    p = SRC / "resource_pack/texts" / lang; lines = p.read_text().splitlines()
    add = [l for l in ren((ART / "Dunelatch_RP/texts" / lang).read_text()).splitlines() if l.strip() and l not in lines]
    if add: p.write_text("\n".join(lines + add) + "\n")
print(f"installed {n} Dunelatch files into {SRC}")
