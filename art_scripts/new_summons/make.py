"""python3 make.py: writes both summons' files into resource_pack/ (this is their only source, never edit those by hand).  RP_OUT=<folder> writes elsewhere."""
import json, sys; from kit import *; import anims as A, spider, mammoth; sys.path.insert(0, str(HERE.parents[1] / "tools")); from check_smooth_keys import mend
TO = Path(os.environ.get("RP_OUT", RP)); MOBS = {"spindle_spider": (spider, A.t_spider), "frost_mammoth": (mammoth, A.t_mammoth)}
def write(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=1) + "\n")
def build(n):
    mod, make = MOBS[n]; m = make(); geo = mod.M.geometry(); names = {b["name"] for b in geo["minecraft:geometry"][0]["bones"]}; tex = mod.textures(); (TO / "textures/entity").mkdir(parents=True, exist_ok=True)
    for c, v in m["clips"].items(): assert set(v["bones"]) <= names, (n, c, set(v["bones"]) - names)
    for v in m["clips"].values():                                                  # as Minecraft needs them written (0.66.0)
        for ch in v["bones"].values():
            for c, keys in ch.items():
                if isinstance(keys, dict): mend(keys, v.get("animation_length"), c == "scale")
    for b in geo["minecraft:geometry"][0]["bones"]:
        if b["name"] in m["loc"]: b["locators"] = m["loc"][b["name"]]
    for t, im in tex.items(): im.save(TO / f"textures/entity/{t}.png", optimize=True)
    rc = {"arrays": {"textures": {"Array.skin": [f"Texture.t{i}" for i in range(len(tex))]}}, "geometry": "Geometry.default", "materials": [{"*": "Material.default"}], "textures": [f"Array.skin[{m['pick']}]"], "part_visibility": [{"*": True}, *m["hide"]]}
    d = {"identifier": f"mcrpg:{n}", "materials": {"default": "entity_emissive_alpha"}, "textures": {f"t{i}": f"textures/entity/{t}" for i, t in enumerate(tex)}, "geometry": {"default": f"geometry.mcrpg.{n}"},
        "animations": {**{c: f"animation.mcrpg.{n}.{c}" for c in m["clips"]}, **{c.split(".")[-1] + "_controller": c for c in m["ctrl"]}}, "scripts": {"initialize": [f"variable.{v} = 0.0;" for v in m["init"]], "pre_animation": m["pre"], "animate": m["animate"]}, "render_controllers": [f"controller.render.mcrpg.{n}"], "particle_effects": m["fx"], "spawn_egg": {"base_color": m["egg"][0], "overlay_color": m["egg"][1]}}
    write(TO / f"models/entity/{n}.geo.json", geo); write(TO / f"entity/{n}.entity.json", {"format_version": "1.10.0", "minecraft:client_entity": {"description": d}}); write(TO / f"render_controllers/{n}.render_controllers.json", {"format_version": "1.8.0", "render_controllers": {f"controller.render.mcrpg.{n}": rc}})
    write(TO / f"animations/{n}.animation.json", {"format_version": "1.8.0", "animations": {f"animation.mcrpg.{n}.{c}": v for c, v in m["clips"].items()}}); write(TO / f"animation_controllers/{n}.animation_controllers.json", {"format_version": "1.10.0", "animation_controllers": json.loads(json.dumps(m["ctrl"]).replace("query.has_target", A.HUNT))}); print("built", n)
def particles():                                                                   # the crystal shards' file in other colours
    for name, old, col in (("red_lint", "crystal_shards", [.85, .2, .28, 1]), ("ice_shards", "crystal_shards", [.72, .9, 1, 1])):
        j = json.loads((RP / f"particles/{old}.json").read_text()); e = j["particle_effect"]; e["description"]["identifier"] = f"mcrpg:{name}"; assert "minecraft:particle_appearance_tinting" in e["components"]; e["components"]["minecraft:particle_appearance_tinting"]["color"] = col; write(TO / f"particles/{name}.json", j)
if __name__ == "__main__": [build(n) for n in sys.argv[1:] or MOBS]; particles()
