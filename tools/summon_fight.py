"""0.66.0: the entity and client files for engine/helper_fight.js and engine/helper_bolts.js (why: at the top of those two).
Every summon, risen and the hawk: it can only attack between the events mcrpg:engage and mcrpg:cease, and goes for the mob with the tag mcrpg_prey first.
Summons and the hawk: the game only walks them there; the flying ones it doesn't move at all (engine/helper_fly.js). Their pictures follow the
properties mcrpg:hunt and mcrpg:strike. The four shots are pictures without a projectile.
Run it after summon_modes.py. Safe to run again. Usage: python3 -I tools/summon_fight.py <src>"""
import glob, json, re, sys
SRC = sys.argv[1]
B = "minecraft:behavior."; NEAR = B + "nearest_attackable_target"; PREY = "mcrpg_prey"
FLY = {"mcrpg:storm_raven", "mcrpg:wisp", "mcrpg:frost_sprite", "mcrpg:spirit_dragon", "mcrpg:hawk"}; MANTA = "mcrpg:sky_manta"
FLOATS = {"mcrpg:wisp", "mcrpg:frost_sprite"}   # these come down too, but the script holds them just above the floor: no gravity
LANDS = {"mcrpg:storm_raven", "mcrpg:spirit_dragon"}   # 0.72.0: comes down, walks and takes off (helper_fly.js perch); its clips: art_scripts/flying
WALK = {"mcrpg:spirit_wolf", "mcrpg:stone_golem", "mcrpg:thorn_guardian", "mcrpg:spindle_spider", "mcrpg:crystal_beetle", "mcrpg:frost_mammoth"}
BOLTS = {"mcrpg:wisp_bolt", "mcrpg:ember_bolt", "mcrpg:frost_shard", "mcrpg:rune_bolt"}
STILL = {"minecraft:movement": {"value": 0}}
LEGS = {"minecraft:movement.basic": {}, "minecraft:navigation.walk": {"avoid_damage_blocks": True, "can_path_over_water": True}}   # what the crow has: nothing uses them
WINGS = ["minecraft:flying_speed", "minecraft:movement.fly", "minecraft:navigation.fly"]                 # the game's own flying: none of it is left, as with the crow
LOOKS = [B + "random_hover", B + "follow_owner", B + "teleport_to_owner", B + "look_at_player", B + "random_look_around"]   # and nothing else that turns or moves them
flag = {"type": "bool", "default": False, "client_sync": True}
POSE = {"type": "int", "range": [0, 3], "default": 0, "client_sync": True}   # helper_fly.js
load = lambda p: json.loads(re.sub(r"^\s*//.*$", "", open(p, encoding="utf-8").read(), flags=re.M))
def save(p, j): open(p, "w", encoding="utf-8").write(json.dumps(j, indent=2, ensure_ascii=False) + "\n")
swap = lambda out, into: {"sequence": [*([{"remove": {"component_groups": out}}] if out else []), *([{"add": {"component_groups": into}}] if into else [])]}
def walk_up(speed):   # Old Strawjack's: it walks right up to its target and never gets to strike
    return {"priority": 4, "attack_duration": 30, "hit_delay_pct": 0.99, "reach_multiplier": 0.1, "speed_multiplier": speed, "track_target": True,
            "attack_once": False, "require_complete_path": False, "random_stop_interval": 0}
n = 0
for p in sorted(glob.glob(f"{SRC}/behavior_pack/entities/*.json")):
    j = load(p); e = j["minecraft:entity"]; d = e["description"]; id = d["identifier"]; c = e["components"]; g = e.get("component_groups", {}); ev = e.get("events", {})
    if id in BOLTS:
        d["properties"] = {"mcrpg:pitch": {"type": "float", "range": [-90.0, 90.0], "default": 0.0, "client_sync": True}, "mcrpg:yaw": {"type": "float", "range": [-360.0, 360.0], "default": 0.0, "client_sync": True}}
        m = load(f"{SRC}/behavior_pack/entities/fx_model.json")["minecraft:entity"]   # a spell's model, which works in the game: nothing touches it
        e["components"] = {**m["components"], "minecraft:timer": {"looping": False, "time": 3, "time_down_event": {"event": "mcrpg:despawn"}}}
        e["component_groups"], e["events"] = m["component_groups"], m["events"]
    elif id == "mcrpg:hawk":
        d["properties"] = {"mcrpg:hunt": flag, "mcrpg:strike": flag, "mcrpg:sits": flag, "mcrpg:dive": flag, "mcrpg:pose": POSE}
        wild, tame = g["mcrpg:hawk_wild"], g["mcrpg:hawk_tame"]   # a wild one still flies and fights the game's way
        if B + "delayed_attack" in c:
            for k in [B + "delayed_attack", "minecraft:movement", *WINGS, *LOOKS]:
                if k in c: wild[k] = c.pop(k)
            c.update(STILL); wild["minecraft:physics"] = c.pop("minecraft:physics")   # gravity comes and goes with a group, as with the crow
            for k in LOOKS: tame.pop(k, None)
            for b in LOOKS[3:]: g.setdefault("mcrpg:hawk_down", {"minecraft:physics": {}})[b] = wild[b]
        # does it sit? The script can't ask the game, so the hawk tells it (a sensor and not sittable's own events: this way one that sat before 0.66.0 tells it too)
        sense = lambda yes, event: {"filters": {"all_of": [{"test": "is_sitting", "subject": "self", "value": yes}, {"test": "bool_property", "subject": "self", "domain": "mcrpg:sits", "value": not yes}]}, "event": event, "target": "self"}
        g["mcrpg:hawk_tame"]["minecraft:environment_sensor"] = {"triggers": [sense(True, "mcrpg:sat"), sense(False, "mcrpg:stood")]}
        tame.update(LEGS); g["mcrpg:hawk_up"] = {"minecraft:physics": {"has_gravity": False}}
        ev["mcrpg:sat"], ev["mcrpg:stood"] = ({"set_property": {"mcrpg:sits": x}} for x in (True, False))
        ev["mcrpg:take_off"], ev["mcrpg:land"] = swap(["mcrpg:hawk_down"], ["mcrpg:hawk_up"]), swap(["mcrpg:hawk_up"], ["mcrpg:hawk_down"])
    elif id == MANTA:   # with a rider the game flies it, as before; without one the script does
        for k in LOOKS: c.pop(k, None); g["mcrpg:bound"].pop(k, None)
        g["mcrpg:moving"] = {**STILL, "minecraft:flying_speed": {"value": 0}}; d.setdefault("properties", {})["mcrpg:pose"] = POSE
    elif "mcrpg:bound" in g:
        mine, fly, f = "mcrpg:risen_" not in id, id in FLY, g["mcrpg:fighting"]
        for o in [k for k in g if k.startswith("mcrpg:o_")]:
            peace = [{"test": "is_family", "subject": "other", "value": "player"}] if o.endswith("_peace") else []
            near = g[o].setdefault(NEAR, {"priority": 0, "must_see": False, "reselect_targets": True, "entity_types": []})
            other = [t for t in ([near["entity_types"]] if isinstance(near["entity_types"], dict) else near["entity_types"]) if PREY not in json.dumps(t)]
            own = [{"test": "is_family", "subject": "other", "value": x} for x in ("mcrpg_minion", "mcrpg_risen")]
            near["entity_types"] = [{"filters": {"all_of": [{"test": "has_tag", "subject": "other", "value": PREY}, {"none_of": own + peace}]}, "max_dist": 24, "must_see": False}, *other]
        if mine:
            d["properties"] = {"mcrpg:hunt": flag, "mcrpg:strike": flag}
            if "minecraft:knockback_resistance" in f: c["minecraft:knockback_resistance"] = f["minecraft:knockback_resistance"]   # not only while it fights
            if "minecraft:attack" in c: c["minecraft:attack"] = {"damage": 0}   # the hits: helper_stats.js, landed by the script
            old = next((v.get("speed_multiplier", 1) for k, v in f.items() if k.startswith(B)), 1)
            if id in WALK: f = {B + "delayed_attack": walk_up(old)}
            elif id == "mcrpg:ember_imp": f = {B + "ranged_attack": {"priority": 4, "attack_interval_min": 100000, "attack_interval_max": 100000, "attack_radius": 8, "speed_multiplier": 1.0}, "minecraft:shooter": {"def": "minecraft:snowball"}}   # keeps its distance, never shoots
            else: f = {}   # the flying ones (the script moves them) and the Rune Sentinel, which stands
            g["mcrpg:fighting"] = f
        if fly:
            for k in WINGS + LOOKS: c.pop(k, None); g["mcrpg:bound"].pop(k, None); g["mcrpg:arriving"].pop(k, None); g["mcrpg:waiting"].pop(k, None)
            c.update({**STILL, **LEGS}); g["mcrpg:moving"] = STILL
        if id in FLOATS: d["properties"]["mcrpg:pose"] = POSE
        if id in LANDS:   # gravity comes and goes with a group, as with the hawk
            d["properties"]["mcrpg:pose"] = POSE
            c.pop("minecraft:physics", None); g["mcrpg:up"], g["mcrpg:down"] = {"minecraft:physics": {"has_gravity": False}}, {"minecraft:physics": {}}
            ev["minecraft:entity_spawned"] = {"add": {"component_groups": ["mcrpg:arriving", "mcrpg:up"]}}
            ev["mcrpg:take_off"], ev["mcrpg:land"] = swap(["mcrpg:down"], ["mcrpg:up"]), swap(["mcrpg:up"], ["mcrpg:down"])
        ev["mcrpg:engage"], ev["mcrpg:cease"] = swap([], ["mcrpg:fighting"]), swap(["mcrpg:fighting"], [])
        into = ev["mcrpg:arrived"]["add"]["component_groups"]; into[:] = [x for x in into if x != "mcrpg:fighting"]
        ev["mcrpg:wake"] = swap(["mcrpg:waiting"], ["mcrpg:moving"])
    else: continue
    save(p, j); n += 1

# the pictures. No change where it was already made: none of the old words is left then
STRIKE, HUNT = "query.property('mcrpg:strike')", "query.property('mcrpg:hunt')"
names = sorted(x.split(":")[1] for x in FLY | WALK | {"mcrpg:ember_imp", "mcrpg:rune_sentinel"})
for name in names:
    for p in (f"{SRC}/resource_pack/entity/{name}.entity.json", f"{SRC}/resource_pack/animation_controllers/{name}.animation_controllers.json"):
        s = was = open(p, encoding="utf-8").read()
        if name == "hawk":   # a wild one still goes by the game's own
            if STRIKE not in s:
                s = s.replace("(variable.attack_time > 0.0 || query.is_delayed_attacking)", "variable.attack_time > 0.0 || query.is_delayed_attacking").replace("variable.attack_time > 0.0 || query.is_delayed_attacking", f"(variable.attack_time > 0.0 || query.is_delayed_attacking || {STRIKE})")
                s = s.replace("query.has_target && variable.strike <= 0.0 && variable.fold < 0.2 && query.vertical_speed < 0.5", "(query.property('mcrpg:dive') || (query.has_target && !query.is_tamed && query.vertical_speed < -1.0)) && variable.strike <= 0.0 && variable.fold < 0.2")   # the dive's picture only while it goes down
                s = s.replace("query.has_target", f"({HUNT} || (query.has_target && !query.is_tamed))")
        else:
            s = s.replace("query.has_target", HUNT).replace("query.is_delayed_attacking", STRIKE)
            if name == "spirit_wolf": s = s.replace("variable.attack_time > 0.0", STRIKE)
            if name in ("wisp", "ember_imp", "frost_sprite", "rune_sentinel"): s = s.replace("query.is_charged", STRIKE)
        if s != was: open(p, "w", encoding="utf-8").write(s)
for name in ("ember_bolt", "frost_shard", "rune_bolt"):
    p = f"{SRC}/resource_pack/animations/{name}.animation.json"; s = open(p, encoding="utf-8").read()
    s = s.replace('"-query.target_x_rotation"', '"query.property(\'mcrpg:pitch\')"').replace('"-query.target_y_rotation"', '"query.property(\'mcrpg:yaw\') - query.body_y_rotation"')
    open(p, "w", encoding="utf-8").write(s)
print(n, "summons, risen, shots and the hawk changed")
