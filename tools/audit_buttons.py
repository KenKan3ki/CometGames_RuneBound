"""Lists cells that are drawn as buttons but have nothing to do when pressed (from rec_forms.mjs output)."""
import json, sys
d = json.load(open(sys.argv[1])); forms = json.load(open(sys.argv[2]))
BTN = {k for k, v in d.items() if isinstance(v, dict) and "common.button" in json.dumps(v)}
FL = {"§s§p§b§k§r": "book_screen", "§s§p§e§d§r": "editor_screen", "§s§p§g§m§r": "grimoire_screen", "§s§p§s§t§r": "stand_screen", "§s§p§c§l§r": "class_screen", "§s§p§w§p§r": "weapon_screen", "§s§p§s§c§r": "stats_screen"}
def idx_map(scr):
    m = {}
    def walk(n, ci):
        if isinstance(n, dict):
            ci = n.get("collection_index", ci)
            for c in n.get("controls", []) or []:
                for k, v in c.items():
                    cj = v.get("collection_index", ci)
                    if "@spellbook_form." in k and cj is not None:
                        m.setdefault(cj, set()).add(k.split(".")[-1].split("__")[0])
                    walk(v, cj)
    walk(d[scr], None); return m
bad = 0
for f in forms:
    scr = next(v for k, v in FL.items() if f["t"].startswith(k)); m = idx_map(scr)
    dead = [(i, sorted(m.get(i, [])), f["b"][i][0][:40]) for i in f["on"] if m.get(i, set()) & BTN and "\u00a7w" not in f["b"][i][0]]
    bad += len(dead)
    print(f["t"][10:30], dead)
sys.exit(1 if bad else 0)
