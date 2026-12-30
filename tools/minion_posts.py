"""0.26.0: lets the Summoner's walking and flying minions guard a spot (Guard Spot). Adds to each entity file:
  group mcrpg:posted  = mcrpg:bound without teleport_to_owner and follow_owner
  events mcrpg:guard (bound -> posted) and mcrpg:follow (posted -> bound)
The Rune Sentinel never moves, so it has none. Safe to run again. Usage: python3 -I minion_posts.py <src>"""
import json, sys, copy
for f in ["mcrpg_spirit_wolf", "mcrpg_wisp", "mcrpg_stone_golem", "ember_imp", "frost_sprite", "thorn_guardian"]:
    p = f"{sys.argv[1]}/behavior_pack/entities/{f}.json"; s = open(p, encoding="utf-8").read(); j = json.loads(s); e = j["minecraft:entity"]
    g = copy.deepcopy(e["component_groups"]["mcrpg:bound"])
    for k in ("minecraft:behavior.teleport_to_owner", "minecraft:behavior.follow_owner"): del g[k]
    e["component_groups"]["mcrpg:posted"] = g
    swap = lambda a, b: {"remove": {"component_groups": [a]}, "add": {"component_groups": [b]}}
    e["events"]["mcrpg:guard"] = swap("mcrpg:bound", "mcrpg:posted"); e["events"]["mcrpg:follow"] = swap("mcrpg:posted", "mcrpg:bound")
    open(p, "w", encoding="utf-8").write(json.dumps(j, indent=2) + "\n"); print(f, "ok")
