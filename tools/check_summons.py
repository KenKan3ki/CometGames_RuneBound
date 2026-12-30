"""Checks every summon (the Summoner's minions and the Necromancer's risen) in the source:
- it can move again once its arriving group is gone (the bug the wolf and the risen had);
- it can be sent away (interact component, event and group), and every event and group it names exists;
- its client entity only names things that exist, in this pack or in vanilla (pass a bedrock-samples checkout to check those).
Usage: python3 -I check_summons.py <src root> [bedrock-samples folder]"""
import json, re, sys
from pathlib import Path
SRC = Path(sys.argv[1]); VAN = Path(sys.argv[2]) / "resource_pack" if len(sys.argv) > 2 else None
def load(p): return json.loads(re.sub(r'(^|[^:"\w/])//[^\n]*', r"\1", p.read_text(encoding="utf-8-sig")))
bad = []
def ok(c, m):
    if not c: bad.append(m); print("FAIL", m)
def names(folder, key):
    out = set()
    for root in filter(None, (SRC / "resource_pack", VAN)):
        for p in (root / folder).rglob("*.json"):
            try: j = load(p)
            except ValueError: continue
            if key == "geometry":
                out |= {g["description"]["identifier"] for g in j.get("minecraft:geometry", [])} | {k.split(":")[0] for k in j if k.startswith("geometry.")}
            else: out |= set(j.get(key, {}))
    return out
ANIM, CTRL, RC, GEO = names("animations", "animations"), names("animation_controllers", "animation_controllers"), names("render_controllers", "render_controllers"), names("models", "geometry")
lang = dict(l.split("=", 1) for l in (SRC / "resource_pack/texts/en_US.lang").read_text().splitlines() if "=" in l)
clients = {}
for p in (SRC / "resource_pack/entity").glob("*.json"):
    d = load(p)["minecraft:client_entity"]["description"]; clients[d["identifier"]] = d
n = 0
for p in sorted((SRC / "behavior_pack/entities").glob("*.json")):
    e = load(p)["minecraft:entity"]; mid = e["description"]["identifier"]; fam = e["components"].get("minecraft:type_family", {}).get("family", [])
    if not {"mcrpg_risen", "mcrpg_minion"} & set(fam): continue
    n += 1; groups, events = e["component_groups"], e["events"]
    on = set()
    def fire(name):
        if name not in events: ok(False, f"{mid}: no event {name}"); return
        ev = events[name]
        for g in ev.get("remove", {}).get("component_groups", []):
            ok(g in groups, f"{mid}: {name} removes unknown group {g}"); on.discard(g)
        for g in ev.get("add", {}).get("component_groups", []):
            ok(g in groups, f"{mid}: {name} adds unknown group {g}"); on.add(g)
    fire("minecraft:entity_spawned"); fire("mcrpg:bound"); fire("mcrpg:arrived")
    speed = next((groups[g]["minecraft:movement"]["value"] for g in on if "minecraft:movement" in groups[g]), None)
    ok(speed is not None and (speed > 0 or "rune_sentinel" in fam), f"{mid}: speed after arriving is {speed}")
    for o in re.findall(r'"event": "([^"]+)"', json.dumps(e)): ok(o in events, f"{mid}: unknown event {o}")
    on_i = e["components"].get("minecraft:interact", {}).get("interactions", [{}])[0]
    ok(on_i.get("on_interact", {}).get("event") == "mcrpg:send_away" and on_i.get("interact_text") in lang, f"{mid}: can't be sent away")
    fire("mcrpg:send_away"); ok(any("minecraft:instant_despawn" in groups[g] for g in on), f"{mid}: send_away doesn't remove it")
    table = e["components"].get("minecraft:equipment", {}).get("table")
    ok(not table or (SRC / "behavior_pack" / table).exists(), f"{mid}: no {table}")
    ok(f"entity.{mid}.name" in lang, f"{mid}: no name")
    d = clients.get(mid); ok(d, f"{mid}: no client entity")
    if not d: continue
    for t in d["textures"].values():
        ok(any((r / (t + x)).exists() for r in filter(None, (SRC / "resource_pack", VAN)) for x in (".png", ".tga")) or not VAN and "/mcrpg" not in t, f"{mid}: no texture {t}")
    if VAN:
        for g in d["geometry"].values(): ok(g in GEO, f"{mid}: no geometry {g}")
        for a in d["animations"].values(): ok(a in ANIM | CTRL, f"{mid}: no animation {a}")
        for c in d.get("animation_controllers", []): ok(next(iter(c.values())) in CTRL, f"{mid}: no controller {c}")
    for r in d["render_controllers"]: ok((r if isinstance(r, str) else next(iter(r))) in RC, f"{mid}: no render controller {r}")
print(f"{n} summons checked, {len(bad)} problems"); sys.exit(bool(bad))
