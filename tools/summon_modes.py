"""0.43.0: the four modes of summons and risen (engine/orders.js). In each entity file with a mcrpg:bound group:
  mcrpg:bound / mcrpg:posted   only following and staying now; who it fights moved out of them
  mcrpg:o_sight, o_hit, o_defend, and each once more with _peace (never a player: the owner's Party switch is on)
  mcrpg:waiting                standby: no walking, nobody to fight; mcrpg:wake ends it
  mcrpg:life                   a risen's 60 seconds, out of its fighting group
  events mcrpg:orders_<mode>[_peace], mcrpg:guard, mcrpg:follow, mcrpg:orders (the button's own: the script does the work)
and the interact component: an empty hand sends it away, crouching with something in your hand switches the mode.
Run it after make_risen.py, minion_posts.py, risen_champion.py or send_away.py, and summon_fight.py after it. Safe to run again. Usage: python3 -I summon_modes.py <src>"""
import copy, glob, json, sys
SRC = sys.argv[1]
LANG = ("action.interact.mcrpg_orders", "Switch mode")
T = "minecraft:behavior."
other = lambda fam: {"test": "is_family", "subject": "other", "value": fam}
OWN = [other("mcrpg_minion"), other("mcrpg_risen")]
MODES = {"sight": ("owner_hurt_by_target", "owner_hurt_target", "hurt_by_target", "nearest_attackable_target"),
         "hit": ("owner_hurt_target",), "defend": ("owner_hurt_by_target", "hurt_by_target")}
PRIORITY = {"owner_hurt_by_target": 1, "owner_hurt_target": 2, "hurt_by_target": 2}
n = 0
for p in sorted(glob.glob(f"{SRC}/behavior_pack/entities/*.json")):
    j = json.load(open(p, encoding="utf-8")); e = j["minecraft:entity"]; g = e.get("component_groups", {})
    if "mcrpg:bound" not in g or "mcrpg:sky_manta" in e["description"]["identifier"]:   # the manta fights in no mode: its file is its own
        continue
    near = g["mcrpg:bound"].get(T + "nearest_attackable_target") or g["mcrpg:o_sight"][T + "nearest_attackable_target"]
    for k in ("mcrpg:bound", "mcrpg:posted"):
        g[k] = {c: v for c, v in g.get(k, {"minecraft:is_tamed": {}}).items() if not c.endswith("_target")}
    names = []
    for mode, picks in MODES.items():
        for peace in ("", "_peace"):
            out = {}
            for b in picks:
                if b in PRIORITY:
                    out[T + b] = {"priority": PRIORITY[b], "entity_types": [{"filters": {"none_of": OWN + ([other("player")] if peace else [])}}]}
                else:
                    out[T + b] = copy.deepcopy(near)   # monsters only, in both
            g[f"mcrpg:o_{mode}{peace}"] = out; names.append(f"mcrpg:o_{mode}{peace}")
    fly = "minecraft:flying_speed" in g["mcrpg:moving"]
    g["mcrpg:waiting"] = {"minecraft:is_tamed": {}, "minecraft:movement": {"value": 0}, **({"minecraft:flying_speed": {"value": 0}} if fly else {})}
    ev = e["events"]
    for o in names:
        ev[o.replace("mcrpg:o_", "mcrpg:orders_")] = {"sequence": [
            {"remove": {"component_groups": [x for x in names if x != o]}},
            {"add": {"component_groups": [o]}}]}
    ev["mcrpg:orders_standby"] = {"sequence": [
        {"remove": {"component_groups": ["mcrpg:bound", "mcrpg:posted", "mcrpg:fighting", "mcrpg:moving", *names]}},
        {"add": {"component_groups": ["mcrpg:waiting"]}}]}
    # off standby: it may walk and strike again. Not part of the events above, because a summon that is still arriving may do neither
    ev["mcrpg:wake"] = {"sequence": [{"remove": {"component_groups": ["mcrpg:waiting"]}}, {"add": {"component_groups": ["mcrpg:fighting", "mcrpg:moving"]}}]}
    # a risen's 60 seconds were a timer in its fighting group: they have to run on standby too
    if "minecraft:timer" in g["mcrpg:fighting"]:
        g["mcrpg:life"] = {"minecraft:timer": g["mcrpg:fighting"].pop("minecraft:timer")}
        ev["mcrpg:arrived"]["add"]["component_groups"].append("mcrpg:life"); ev["mcrpg:mortal"] = {"add": {"component_groups": ["mcrpg:life"]}}
    swap = lambda a, b: {"remove": {"component_groups": [a]}, "add": {"component_groups": [b]}}
    ev["mcrpg:guard"], ev["mcrpg:follow"] = swap("mcrpg:bound", "mcrpg:posted"), swap("mcrpg:posted", "mcrpg:bound")
    ev["mcrpg:orders"] = {"add": {"component_groups": []}}
    empty = {"test": "all_slots_empty", "subject": "other", "value": "main_hand"}
    owner = {"test": "is_owner", "subject": "other", "value": True}
    full = {"none_of": [empty]}
    press = lambda f, event, text: {"on_interact": {"filters": {"all_of": [owner, *f]}, "event": event, "target": "self"}, "interact_text": text, "swing": True}
    e["components"]["minecraft:interact"] = {"interactions": [
        press([empty], "mcrpg:send_away", "action.interact.mcrpg_send_away"),
        press([{"test": "is_sneaking", "subject": "other", "value": True}, full], "mcrpg:orders", LANG[0])]}
    open(p, "w", encoding="utf-8").write(json.dumps(j, indent=2) + "\n"); n += 1
for lp in glob.glob(f"{SRC}/resource_pack/texts/*.lang"):
    s = open(lp, encoding="utf-8").read()
    if LANG[0] + "=" not in s and "action.interact.mcrpg_send_away=" in s:
        open(lp, "w", encoding="utf-8").write(s.replace("action.interact.mcrpg_send_away=", f"{LANG[0]}={LANG[1]}\naction.interact.mcrpg_send_away=", 1))
print(n, "summons and risen have the four modes")
