"""0.48.0: the six summons with John's models (art/john_beasts_dec26). Copies his resource files as they are and writes the behavior files.
Usage: python3 -I tools/make_beasts.py <src> <his unpacked Runebound_beasts_RP>. Then summon_modes.py is NOT needed: the modes come with the templates.
The walkers start from the Thorn Guardian's file, the flyers from the Wisp's; timings, hitboxes and hit moments are the ones of his clips (ANIMATIONS.md).
The Sky Manta is ridden with the same components as Mojang's Happy Ghast and Nautilus (free_camera_controlled, vertical_movement_action)."""
import copy, json, os, shutil, sys
SRC, ART = sys.argv[1:3]; BP, RP = f"{SRC}/behavior_pack", f"{SRC}/resource_pack"
load = lambda p: json.load(open(p, encoding="utf-8"))
def dump(p, o): open(p, "w", encoding="utf-8").write(json.dumps(o, indent=2) + "\n")
# ---- his files, byte for byte
n = 0
for d, _, fs in os.walk(ART):
    for f in fs:
        r = os.path.relpath(os.path.join(d, f), ART)
        if r == "ANIMATIONS.md": continue
        to = os.path.join(RP, r)
        if os.path.exists(to) and open(to, "rb").read() != open(os.path.join(d, f), "rb").read(): sys.exit(f"{r} is already there and different")
        os.makedirs(os.path.dirname(to), exist_ok=True); shutil.copyfile(os.path.join(d, f), to); n += 1
print(n, "of his files are in")
# ---- the behavior files
B = "minecraft:behavior."
WALK, FLY = load(f"{BP}/entities/thorn_guardian.json"), load(f"{BP}/entities/mcrpg_wisp.json")
def base(kind, name, box, health, arrive, speed):
    j = copy.deepcopy(kind); e = j["minecraft:entity"]; c, g = e["components"], e["component_groups"]
    e["description"]["identifier"] = f"mcrpg:{name}"
    c["minecraft:type_family"]["family"] = ["mcrpg_minion", name, "mob"]
    c["minecraft:collision_box"] = {"width": box[0], "height": box[1]}
    c["minecraft:health"] = {"value": health, "max": health}
    c["minecraft:movement"]["value"] = speed; g["mcrpg:moving"]["minecraft:movement"]["value"] = speed
    g["mcrpg:arriving"]["minecraft:timer"]["time"] = arrive
    return j, c, g, e["events"]
def swing(c, g, damage, seconds, pct, reach, speed=1.0):
    c["minecraft:attack"] = {"damage": damage}
    g["mcrpg:fighting"] = {B + "delayed_attack": {"priority": 4, "speed_multiplier": speed, "track_target": True, "attack_once": False, "require_complete_path": False,
        "random_stop_interval": 0, "reach_multiplier": reach, "attack_duration": seconds, "hit_delay_pct": pct}}
def charge(g, ev, on, off):   # John's clips for the flare and the breath run for as long as this is on
    g["mcrpg:charged"] = {"minecraft:is_charged": {}}
    ev[on] = {"add": {"component_groups": ["mcrpg:charged"]}}; ev[off] = {"remove": {"component_groups": ["mcrpg:charged"]}}
save = lambda j, name: dump(f"{BP}/entities/{name}.json", j)

j, c, g, ev = base(WALK, "bog_toad", (1.3, 1.0), 32, 2.0, 0.26)
swing(c, g, 6, 1.3, 0.35, 2.1); c["minecraft:knockback_resistance"]["value"] = 0.4; c["minecraft:breathable"]["breathes_water"] = True; save(j, "bog_toad")

j, c, g, ev = base(FLY, "storm_raven", (0.8, 0.8), 28, 1.4, 0.35)
swing(c, g, 8, 1.35, 0.46, 2.9, 1.5); c["minecraft:flying_speed"]["value"] = g["mcrpg:moving"]["minecraft:flying_speed"]["value"] = 0.35; save(j, "storm_raven")

j, c, g, ev = base(WALK, "crystal_beetle", (1.2, 1.2), 44, 1.8, 0.23)
swing(c, g, 5, 1.1, 0.45, 2.1); charge(g, ev, "mcrpg:flare_on", "mcrpg:flare_off"); save(j, "crystal_beetle")

j, c, g, ev = base(WALK, "ancient_treant", (1.4, 3.5), 90, 2.7, 0.2)
swing(c, g, 10, 1.7, 0.54, 2.1); save(j, "ancient_treant")

j, c, g, ev = base(FLY, "spirit_dragon", (1.6, 1.6), 120, 2.4, 0.3)
# it flies to 7 blocks from its enemy and faces it; the breath itself is made in engine/beasts.js. The bolt it would shoot by itself comes never (once in 27 hours)
g["mcrpg:fighting"] = {B + "ranged_attack": {"priority": 4, "attack_interval_min": 100000, "attack_interval_max": 100000, "attack_radius": 7, "speed_multiplier": 1.0},
    "minecraft:shooter": {"def": "mcrpg:wisp_bolt"}}
c[B + "random_hover"]["hover_height"] = [2, 4]; c["minecraft:knockback_resistance"] = {"value": 1.0}; charge(g, ev, "mcrpg:breathe_on", "mcrpg:breathe_off"); save(j, "spirit_dragon")

j, c, g, ev = base(FLY, "sky_manta", (1.6, 0.7), 40, 2.0, 0.3)
j["format_version"] = "1.26.30"; c.pop("minecraft:pushable"); c["minecraft:pushable_by_entity"] = {}; c["minecraft:pushable_by_block"] = {}; c[B + "random_hover"]["hover_height"] = {"min": 1, "max": 3}   # the Happy Ghast's: older files don't know its riding components. From 1.21.40 on, damage_sensor wants words
for t in c["minecraft:damage_sensor"]["triggers"]: t["deals_damage"] = "no"
g["mcrpg:fighting"] = {}          # it doesn't fight, whatever the mode
for k in list(g):
    if k.startswith("mcrpg:o_"): g[k] = {}
g["mcrpg:ridden"] = {"minecraft:movement": {"value": 0.036}, "minecraft:flying_speed": {"value": 0.036}}   # a rider's speed counts another way (Happy Ghast 0.016): about 8 blocks a second
ev["mcrpg:mount"] = {"remove": {"component_groups": ["mcrpg:moving"]}, "add": {"component_groups": ["mcrpg:ridden"]}}
ev["mcrpg:dismount"] = {"remove": {"component_groups": ["mcrpg:ridden"]}, "add": {"component_groups": ["mcrpg:moving"]}}
c["minecraft:rideable"] = {"seat_count": 1, "crouching_skip_interact": True, "family_types": ["player"], "interact_text": "action.interact.ride.horse",
    "on_rider_enter_event": "mcrpg:mount", "on_rider_exit_event": "mcrpg:dismount", "seats": {"position": [0.0, 0.6, 0.0], "third_person_camera_radius": 7.0}}
c["minecraft:free_camera_controlled"] = {"strafe_speed_modifier": 0.7, "backwards_movement_modifier": 0.5}
c["minecraft:vertical_movement_action"] = {"vertical_velocity": 0.4}
c[B + "player_ride_tamed"] = {"priority": 0}; c["minecraft:body_rotation_always_follows_head"] = {}
c["minecraft:knockback_resistance"] = {"value": 1.0}
sneak = {"test": "is_sneaking", "subject": "other", "value": True}
for i in c["minecraft:interact"]["interactions"]:   # a tap rides it, so sending it away takes crouching too
    f = i["on_interact"]["filters"]["all_of"]
    if sneak not in f: f.append(sneak)
save(j, "sky_manta")
# ---- names
NAMES = {"bog_toad": "Bog Toad", "storm_raven": "Storm Raven", "crystal_beetle": "Crystal Beetle", "sky_manta": "Sky Manta", "ancient_treant": "Ancient Treant", "spirit_dragon": "Spirit Dragon"}
for l in ("en_US", "en_GB"):
    p = f"{RP}/texts/{l}.lang"; t = open(p, encoding="utf-8").read(); end = "\r\n" if "\r\n" in t else "\n"
    add = [f"entity.mcrpg:{k}.name={v}{end}item.spawn_egg.entity.mcrpg:{k}.name={v} Spawn Egg{end}" for k, v in NAMES.items() if f"entity.mcrpg:{k}.name=" not in t]
    if add: open(p, "w", encoding="utf-8", newline="").write(t + ("" if t.endswith("\n") else end) + "".join(add))
