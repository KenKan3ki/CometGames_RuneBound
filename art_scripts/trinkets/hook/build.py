"""python3 build.py <src folder>: the Thorn hook (John, Dec 30 16:02) as the Vine Hook's picture and held model. Safe to run twice. Behaviour, charges and id aren't touched."""
import json, sys
from pathlib import Path
from PIL import Image
RP = Path(sys.argv[1]) / "resource_pack"; M = "mcrpg.held.vine_hook"; PIC = "textures/items/mcrpg_vine_hook"
dump = lambda p, d: p.write_text(json.dumps(d, indent=2) + "\n", "utf-8")
PAL = dict(g="#24150c", h="#3b2414", i="#573d22", j="#8a5f34", k="#c29a5c", l="#f0dba4", u="#24501a", v="#357a26", w="#55a036", x="#aee06a")   # wood and vine of the scythes
ART = """
.....wxw........
....wv..u.......
....vu..........
.....wv.........
......wvu.......
......wxwvu.....
l.....wwwvu....l
lk....wwvvu...lk
.kh...vwvu....kh
.kjh..hvug...hjg
.hjjh.jjjhh.hjjg
..hjjjjggjjjjjg.
...ghhg.kkghhg..
........kh......
........lk......
.........l......
""".split()
assert len(ART) == 16 and all(len(r) == 16 for r in ART)
im = Image.new("RGBA", (16, 16))
for y, r in enumerate(ART):
    for x, c in enumerate(r):
        if c != ".": im.putpixel((x, y), tuple(int(PAL[c][i:i+2], 16) for i in (1, 3, 5)) + (255,))
im.save(RP / f"{PIC}.png")
# the hand holds the icon's own picture, one pixel thick, like the dagger; local_pivot = the pixel in the fist. Numbers solved in code/sheet3.py
dump(RP / "models/entity/held_vine_hook.geo.json", {"format_version": "1.16.0", "minecraft:geometry": [{"description": {"identifier": f"geometry.{M}", "texture_width": 16, "texture_height": 16, "visible_bounds_width": 5, "visible_bounds_height": 5, "visible_bounds_offset": [0, 1, 0]},
    "bones": [{"name": "held", "binding": "q.item_slot_to_bone_name(c.item_slot)", "pivot": [0, 0, 0]}, {"name": "pose", "parent": "held", "pivot": [0, 0, 0], "texture_meshes": [{"local_pivot": [7.5, 0.5, 3], "use_pixel_depth": False, "texture": "default"}]}]}]})
pose = lambda pos, rot: {"loop": True, "bones": {"held": {"position": pos}, "pose": {"rotation": rot, "scale": 0.8}}}
dump(RP / "animations/vine_hook.animation.json", {"format_version": "1.8.0", "animations": {f"animation.{M}.hf": pose([0.53, 23.82, -1.57], [-27.22, -147.91, -19.16]), f"animation.{M}.ht": pose([0, 22, -1], [178.78, -5.52, 85.01])}})
dump(RP / "attachables/vine_hook.json", {"format_version": "1.10.0", "minecraft:attachable": {"description": {"identifier": "mcrpg:vine_hook", "materials": {"default": "entity_alphatest", "enchanted": "entity_alphatest_glint"},
    "textures": {"default": PIC, "enchanted": "textures/misc/enchanted_item_glint"}, "geometry": {"default": f"geometry.{M}"}, "animations": {"first": f"animation.{M}.hf", "third": f"animation.{M}.ht"},
    "scripts": {"animate": [{"first": "c.is_first_person"}, {"third": "!c.is_first_person"}]}, "render_controllers": ["controller.render.item_default"]}}})
print("hook in")
