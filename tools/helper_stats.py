"""0.47.0: puts the health and hits of engine/helper_stats.js into the entity files (and the shots'), so there is one place to change them.
Touches only those numbers in the text of each file. Safe to run again. Usage: python3 -I tools/helper_stats.py <src>
tools/t_helpers.mjs checks that the two agree."""
import json, re, sys, glob, subprocess
src = sys.argv[1]; js = open(f"{src}/behavior_pack/scripts/engine/helper_stats.js", encoding="utf-8").read()
stats = json.loads(subprocess.run(["node", "--input-type=module", "-e", js + "\nconsole.log(JSON.stringify(HELPERS))"], capture_output=True, text=True, check=True).stdout)
load = lambda t: json.loads(re.sub(r"^\s*//.*$", "", t, flags=re.M))["minecraft:entity"]
files = {}
for p in glob.glob(f"{src}/behavior_pack/entities/*.json"):
    t = open(p, encoding="utf-8").read(); files[load(t)["description"]["identifier"]] = p
for id, s in stats.items():
    p = files[id]; t = was = open(p, encoding="utf-8").read(); e = load(t); base = e["components"]["minecraft:health"]["max"]
    def health(m):
        k = 2 if float(re.search(r'"max"\s*:\s*([\d.]+)', m[0])[1]) > base else 1   # a champion's group: double
        if id == "mcrpg:hawk" and k == 1: return m[0]   # a wild hawk keeps its own; the tamed one's group gets the numbers, not doubled
        if id == "mcrpg:hawk": k = 1
        return re.sub(r'("(?:value|max)"\s*:\s*)[\d.]+', lambda x: x[1] + str(s["health"] * k), m[0])
    t = re.sub(r'"minecraft:health"\s*:\s*\{[^}]*\}', health, t)
    if s["hit"] and "file" not in s and not s.get("script"):
        shot = next((g["minecraft:shooter"]["def"] for g in e["component_groups"].values() if "minecraft:shooter" in g), None)
        if shot:
            q = files[shot]; u = open(q, encoding="utf-8").read()
            v = re.sub(r'("impact_damage"\s*:\s*\{\s*"damage"\s*:\s*)[\d.]+', lambda x: x[1] + str(s["hit"]), u); assert v.count(f'"damage": {s["hit"]}') == 1, q
            if v != u: open(q, "w", encoding="utf-8").write(v)
        else: t = re.sub(r'("mcrpg:hawk_tame".*?"minecraft:attack"\s*:\s*\{\s*"damage"\s*:\s*)[\d.]+' if id == "mcrpg:hawk" else r'("minecraft:attack"\s*:\s*\{\s*"damage"\s*:\s*)[\d.]+', lambda x: x[1] + str(s["hit"]), t, flags=re.S)
    if t != was: open(p, "w", encoding="utf-8").write(t); print(p.split("/")[-1], s)
