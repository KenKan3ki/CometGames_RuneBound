#!/usr/bin/env python3
"""Runebound 0.15.2: the Summoner's bound mana shows as padlocked orbs at the left end of the orb row (John: "idk how much
mana is locked from my other summons"). Adds an r_lock / l_lock image to every orb of ui/hud_screen.json, shown when
hud.js sends the half's letter + "$", and copies the two textures. Safe to run again.   python3 -I add_lock_orbs.py .."""
import json, shutil, sys
from pathlib import Path
RP = Path(sys.argv[1]) / "resource_pack"; ART = Path(__file__).resolve().parents[1] / "art/hud_lock"
p = RP / "ui/hud_screen.json"; d = json.loads(p.read_text())
for i in range(10):
    body = [c for c in d[f"spellui_orb_{i}"]["controls"] if "body" in c][0]["body"]
    body["controls"] = [c for c in body["controls"] if list(c)[0] not in ("r_lock", "l_lock")]
    for side, letter in (("r", "ABCDEFGHIJKLMNOPQRST"[2 * i]), ("l", "ABCDEFGHIJKLMNOPQRST"[2 * i + 1])):
        body["controls"].append({f"{side}_lock": {"type": "image", "texture": f"textures/spell_ui/hud/orb_lock_{side}", "size": [9, 9], "layer": 4,
            "bindings": [{"binding_type": "view", "source_control_name": "data",
                          "source_property_name": f"(not ((#preserved_text - '{letter}$') = #preserved_text))",
                          "target_property_name": "#visible", "resolve_sibling_scope": True}]}})
p.write_text(json.dumps(d, indent=1))
for s in ("l", "r"): shutil.copy(ART / f"orb_lock_{s}.png", RP / f"textures/spell_ui/hud/orb_lock_{s}.png")
print("lock orbs added")
