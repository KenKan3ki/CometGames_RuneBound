#!/usr/bin/env python3
"""Runebound 0.14.0: add the four found Summoner scrolls to the chest loot tables (one extra pool per chest, like the
Mana Crystal). Run again safely: it replaces its own pool.   python3 -I add_summon_loot.py .."""
import json, sys
from pathlib import Path
CH = Path(sys.argv[1]) / "behavior_pack/loot_tables/chests"
# chest -> [(scroll id, percent)]
LOOT = {
    "bastion_treasure.json": [("summon_imp", 25)], "ruined_portal.json": [("summon_imp", 8)],
    "shipwrecktreasure.json": [("summon_sprite", 10)], "buriedtreasure.json": [("summon_sprite", 10)], "underwater_ruin_big.json": [("summon_sprite", 8)],
    "jungle_temple.json": [("thorn_guardian", 15)], "woodland_mansion.json": [("thorn_guardian", 15)],
    "simple_dungeon.json": [("thorn_guardian", 6)], "abandoned_mineshaft.json": [("thorn_guardian", 4)],
    "ancient_city.json": [("rune_sentinel", 12)], "stronghold_library.json": [("rune_sentinel", 12)], "end_city_treasure.json": [("rune_sentinel", 10)],
    "trial_chambers/reward_rare.json": [("rune_sentinel", 6)], "trial_chambers/reward_ominous_rare.json": [("rune_sentinel", 12)],
}
IDS = {"mcrpg:summon_imp", "mcrpg:summon_sprite", "mcrpg:thorn_guardian", "mcrpg:rune_sentinel"}
for f, items in LOOT.items():
    p = CH / f; d = json.loads(p.read_text())
    d["pools"] = [pl for pl in d["pools"] if not any(e.get("name") in IDS for e in pl.get("entries", []))]
    for sid, pct in items:
        d["pools"].append({"rolls": 1, "entries": [{"type": "item", "name": f"mcrpg:{sid}", "weight": pct}, {"type": "empty", "weight": 100 - pct}]})
    p.write_text(json.dumps(d, indent=1))
print("summon scrolls added to", len(LOOT), "chest tables")
