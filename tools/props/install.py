"""python3 install.py SRC: puts the 0.46.0 objects on mcrpg:fx_model: shapes, textures, the "props" clip, client entity, render controller, entity range.
Run again after any change to models_a.py or anims.py. The order below must match MODELS in scripts/engine/models.js (it is written there too)."""
import json, re, sys; from pathlib import Path
import anims, models_a
S = Path(sys.argv[1]); RP, BP = S / "resource_pack", S / "behavior_pack"
OLD = ["none", "fire_charge", "meteor", "flask", "ice_lance", "dart", "crystal", "void_orb", "thorn", "axe", "blade", "tornado", "vines"]
NEW = ["rally_banner", "stone_bastion", "straw_decoy", "caltrops", "net", "bear_trap", "holy_hammer", "beacon_of_hope", "frozen_tomb", "sword_wall", "boulder", "bone_prison", "bone_wall", "hunt_hound", "hunt_hawk",
    "bolt_wheel", "bolt_shard", "bolt_star", "bolt_quill", "smite_sun", "sour_note", "bone_spear", "throwing_knife", "spirit_head", "iron_hook", "grave_hands", "snare_trap", "fence_arrow"]   # 0.72.0: models_b.py
ID = {n: i for i, n in enumerate(OLD + NEW)}; assert set(NEW) == set(models_a.P)
rd = lambda p: json.loads(p.read_text()); wr = lambda p, d: p.write_text(json.dumps(d, indent=2))
g = RP / "models/entity/spellbook_fx.geo.json"; G = rd(g); keep = [q for q in G["minecraft:geometry"] if q["description"]["identifier"].split(".")[-1] in OLD]; boned = {}
for n in NEW:
    m, img = models_a.P[n](); q = m.geometry()["minecraft:geometry"][0]; q["description"]["identifier"] = f"geometry.spellbook.fx.{n}"; keep.append(q); boned[n] = {b["name"] for b in q["bones"]}
    img.save(RP / f"textures/entity/spellbook/fx/{n}.png")
G["minecraft:geometry"] = keep; g.write_text(json.dumps(G))
missing = set(anims.A) - set().union(*boned.values()); assert not missing, missing
a = RP / "animations/spellbook_fx.animation.json"; A = rd(a); mv = A["animations"]["animation.spellbook.fx.move"]["bones"]
was = lambda *n: "(" + " || ".join(f"variable.m == {ID[x]}" for x in n) + ")"
mv["root"] = {"rotation": [0, "query.property('mcrpg:yaw') - query.body_y_rotation + (variable.m < 13 ? variable.endt * 900 : 0)", 0],
    "position": [0, f"(query.property('mcrpg:mode') == 1 && (variable.m < 13 || variable.m == {ID['beacon_of_hope']}) && query.life_time < 0.15 ? (-24 + query.life_time * 160) : 0) - ({was(*anims.SINK)} ? variable.endt * 170 : 0)", 0],
    "scale": f"query.property('mcrpg:scale') * ({was(*anims.FLY)} && query.property('mcrpg:mode') == 0 ? math.clamp(0.3 + query.life_time * 7.0, 0.3, 1.0) : 1.0) * ({was(*anims.SINK)} ? 1 : variable.fade)"}
away = f"({was(*anims.FLY)} && query.property('mcrpg:mode') == 0 ? math.clamp(1.0 - query.life_time / 0.22, 0.0, 1.0) : 0.0)"; mv["tilt"]["position"] = [f"-5.4 * {away}", f"-4.8 * {away}", 0]
mv["tilt"]["rotation"][0] = f"{was('bear_trap', 'snare_trap')} ? 0 : query.property('mcrpg:pitch')"
x = mv["spin"]["rotation"][0]
old = re.search(r"\(variable\.m == 9 \?.*", x).group(0).rstrip(")"); old += ")" * (old.count("(") - old.count(")"))      # the first models' own turns, kept as they are
mv["spin"]["rotation"][0] = "(" + " : ".join(f"variable.m == {ID[n]} ? query.life_time * {v}" + (" * (1 - query.property('mcrpg:mode'))" if n == "throwing_knife" else "") for n, v in anims.SPIN.items()) + f" : {old})"      # a knife that sticks in the ground is still
z = mv["spin"]["rotation"][2]; old = re.search(r"\(variable\.m == 8 \?.*", z).group(0).rstrip(")"); old += ")" * (old.count("(") - old.count(")")); mv["spin"]["rotation"][2] = "(" + " : ".join(f"variable.m == {ID[n]} ? query.life_time * {v}" for n, v in anims.SPINZ.items()) + f" : {old})"
A["animations"]["animation.spellbook.fx.props"] = {"loop": True, "bones": {b: ({k: v for k, v in c.items()}) for b, c in anims.A.items()}}; wr(a, A)
e = RP / "entity/fx_model.entity.json"; E = rd(e); d = E["minecraft:client_entity"]["description"]
d["materials"]["glass"] = "entity_alphablend"; d["animations"]["props"] = "animation.spellbook.fx.props"
for n in NEW: d["textures"][n] = f"textures/entity/spellbook/fx/{n}"; d["geometry"][n] = f"geometry.spellbook.fx.{n}"
s = d["scripts"]; s["initialize"] = ["variable.endt = 0;", "variable.jaw = 0;"]; j = "variable.jaw = variable.jaw + (query.property('mcrpg:pitch') - variable.jaw) * math.min(1.0, query.delta_time * 28.0);"
s["pre_animation"] = [p for p in s["pre_animation"] if "variable.jaw" not in p] + [j]; s["animate"] = ["move", {"props": "variable.m > 12"}]; wr(e, E)
r = next((RP / "render_controllers").glob("*spellbook_fx*")); C = rd(r); c = C["render_controllers"]["controller.render.spellbook_fx"]
c["arrays"] = {"textures": {"Array.tex": [f"Texture.{n}" for n in ID]}, "geometries": {"Array.geo": [f"Geometry.{n}" for n in ID]}, "materials": {"Array.mat": ["Material.default", "Material.glass"]}}
c["materials"] = [{"*": f"Array.mat[query.property('mcrpg:model') == {ID['frozen_tomb']} ? 1 : 0]"}]; wr(r, C)
b = BP / "entities/fx_model.json"; B = rd(b); D = B["minecraft:entity"]; D["description"]["properties"]["mcrpg:model"]["range"] = [0, len(ID) - 1]; D["description"]["properties"]["mcrpg:life"]["range"] = [0.0, 60.0]; D["components"]["minecraft:timer"]["time"] = 65; wr(b, B)
p = BP / "scripts/engine/models.js"; t = p.read_text(); t = re.sub(r"export const MODELS = \[[^\]]*\];", "export const MODELS = [" + ", ".join(f'"{n}"' for n in OLD) + ",\n  // 0.46.0 (tools/props/install.py writes this list, the shapes, the textures and the clip)\n  " + ", ".join(f'"{n}"' for n in NEW) + "];", t); p.write_text(t)
print(len(ID), "models")
