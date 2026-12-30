"""0.28.0: lets a risen become a champion (Raise Champion). Adds to each risen's entity file:
  group mcrpg:champion = 1.35 times as big, double the health
  event mcrpg:champion (adds the group)
Safe to run again. Usage: python3 -I risen_champion.py <src>"""
import json, sys, glob
for p in sorted(glob.glob(f"{sys.argv[1]}/behavior_pack/entities/mcrpg_risen_*.json")):
    j = json.load(open(p, encoding="utf-8")); e = j["minecraft:entity"]
    hp = e["components"]["minecraft:health"]["max"] * 2; size = e["components"].get("minecraft:scale", {}).get("value", 1)
    e["component_groups"]["mcrpg:champion"] = {"minecraft:scale": {"value": round(size * 1.35, 3)}, "minecraft:health": {"value": hp, "max": hp}}
    e["events"]["mcrpg:champion"] = {"add": {"component_groups": ["mcrpg:champion"]}}
    open(p, "w", encoding="utf-8").write(json.dumps(j, indent=2) + "\n"); print(p.split("/")[-1], hp, "health")
