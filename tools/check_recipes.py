"""Every crafting table recipe must say when it unlocks.   python3 check_recipes.py BEHAVIOR_PACK
Minecraft skips one that doesn't ("1.20+ Recipes require unlock data"): on John's PS5, Dec 30, no class armor in the crafting table, and none of the others like it.
Ours is "unlock": {"context": "AlwaysUnlocked"}, so it's in the list from the start; a list of items works too. Furnace and smithing recipes don't need it."""
import json, sys
from pathlib import Path

if __name__ == "__main__":
    bad, seen = [], 0
    for f in sorted((Path(sys.argv[1]) / "recipes").rglob("*.json")):
        for kind, body in json.loads(f.read_text(encoding="utf-8")).items():
            if kind in ("minecraft:recipe_shaped", "minecraft:recipe_shapeless"):
                seen += 1
                if not body.get("unlock"): bad.append(f.name)
    for name in bad: print("no unlock:", name)
    print(f"{seen} crafting recipes, {len(bad)} without unlock")
    sys.exit(1 if bad or not seen else 0)
