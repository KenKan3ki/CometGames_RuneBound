"""Writes scripts/engine/gear_names.js: the names in the game of our own weapons, tools and armor, where they differ from their id ("Archmage Staff", not
"Staff Archmage"). A script can't ask the game for an item's name.   python3 gear_names.py SRC   (run it after adding gear; t_table.mjs notices)"""
import json, re, sys
from pathlib import Path
SRC = Path(sys.argv[1]); lang = dict(l.split("\t")[0].rstrip().split("=", 1) for l in (SRC / "resource_pack/texts/en_US.lang").read_text(encoding="utf-8").splitlines() if "=" in l and not l.startswith("#")); out = {}
for f in sorted((SRC / "behavior_pack/items").rglob("*.json")):
    d = json.loads(f.read_text(encoding="utf-8"))["minecraft:item"]; i, c = d["description"]["identifier"], d["components"]; n = c.get("minecraft:display_name"); n = n.get("value") if isinstance(n, dict) else n
    if c.get("minecraft:max_stack_size") not in (1, {"value": 1}) and not ("minecraft:durability" in c or "minecraft:wearable" in c): continue
    n = lang.get(n) or (n if n and not n.startswith("item.") else None) or lang.get(f"item.{i}.name") or lang.get(f"item.{i}")
    if n and n != " ".join(w.capitalize() for w in i.split(":")[1].split("_")): out[i] = n
p = SRC / "behavior_pack/scripts/engine/gear_names.js"
p.write_text("// Written by tools/arcane/gear_names.py: what our gear is called in the game, where its id says it differently.\nexport const GEAR_NAMES = {\n" + "".join(f"  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in out.items()) + "};\n", encoding="utf-8"); print(len(out), "names")
