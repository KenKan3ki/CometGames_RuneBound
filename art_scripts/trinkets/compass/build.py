"""python3 build.py <src folder>: the turning Star Compass (needs 0.49.0 or later). John's own picture stays the one in the creative menu."""
raise SystemExit("Do not run on 0.69.0 or newer: it would import plainTrinket twice in relics.js, and the scripts would not load.")
import json, sys, re
from pathlib import Path
from needle import frame
HERE = Path(__file__).parent; SRC = Path(sys.argv[1]); BP, RP = SRC / "behavior_pack", SRC / "resource_pack"; N = 16
load = lambda p: json.loads(p.read_text("utf-8")); dump = lambda p, d: p.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", "utf-8")
def edit(path, *pairs):
    t = path.read_text("utf-8")
    for a, b in pairs:
        if b in t: continue
        assert t.count(a) == 1, (path.name, a); t = t.replace(a, b)
    path.write_text(t, "utf-8")
base = BP / "items/star_compass.json"; tex = load(RP / "textures/item_texture.json"); d = load(base)
d["minecraft:item"]["components"]["minecraft:tags"] = {"tags": ["mcrpg:steady"]}; d["minecraft:item"]["components"].pop("minecraft:cooldown", None); dump(base, d)
for k in range(N):
    n = f"star_compass_{k:02}"; frame(k, N).save(RP / f"textures/items/mcrpg_{n}.png"); tex["texture_data"][f"mcrpg_{n}"] = {"textures": f"textures/items/mcrpg_{n}"}
    v = load(base); i = v["minecraft:item"]; i["description"] = {"identifier": f"mcrpg:{n}", "menu_category": {"category": "none", "is_hidden_in_commands": True}}
    i["components"]["minecraft:icon"]["textures"]["default"] = f"mcrpg_{n}"; dump(BP / f"items/{n}.json", v)
dump(RP / "textures/item_texture.json", tex)
S = BP / "scripts"; (S / "engine/compass.js").write_text((HERE / "compass.js").read_text("utf-8"), "utf-8")
edit(S / "engine/relics.js", ('import { makeCtx } from "./api.js";\n', 'import { makeCtx } from "./api.js";\nimport { plainTrinket } from "./compass.js";\n'),
     ("export function useTrinket(player, typeId) {\n", "export function useTrinket(player, typeId) {\n  typeId = plainTrinket(typeId);\n"))
edit(S / "engine/lore.js", ('import { ELEMENT_NAME }', 'import { plainTrinket } from "./compass.js";\nimport { ELEMENT_NAME }'), ("function build(typeId) {\n", "function build(typeId) {\n  typeId = plainTrinket(typeId);\n"))
edit(S / "events/loops.js", ('import { classOf, ', 'import { findCompasses, tickCompass } from "../engine/compass.js";\nimport { classOf, '),
     ("    tickLanding(player);\n", "    tickLanding(player);\n    attempt(\"compass\", () => tickCompass(player));\n"), ("    tickImbue(player);\n", "    tickImbue(player);\n    attempt(\"compass\", () => findCompasses(player));\n"))
# the arm stays still at a swap
p = RP / "animations/player_held_weapons.animation.json"; a = json.loads(p.read_text("utf-8")); arm = a["animations"]["animation.player.first_person.swap_item"]["bones"]["rightarm"]["position"]
if "mcrpg:steady" not in arm[1]:
    arm[1] = f"query.equipped_item_any_tag('slot.weapon.mainhand', 'mcrpg:steady') ? 0.0 : ({arm[1]})"; p.write_text(json.dumps(a, indent=1, ensure_ascii=False), "utf-8")
# Dec 30: John's arm still moved on PS5. A flat item in first person is dipped by the game itself; an item with an attachable hangs on the arm above, which stays still.
# So each needle is a pixel model of its own picture, held like this (first person: the whole dial in view, checked against John's photo of Dec 30 15:25; third: Minecraft's own hold, John's pick of Dec 30 16:00).
M = "mcrpg.held.star_compass"; pose = lambda pos, rot, size: {"loop": True, "bones": {"held": {"position": pos}, "pose": {"rotation": rot, "scale": size}}}
dump(RP / "animations/star_compass.animation.json", {"format_version": "1.8.0", "animations": {f"animation.{M}.hf": pose([-4.97, 22.12, -4.63], [-32.71, -59.96, 157.06], 0.6), f"animation.{M}.ht": pose([0.0, 22.0, -6.0], [0.0, 0.0, 180.0], 0.55)}})
dump(RP / "models/entity/held_star_compass.geo.json", {"format_version": "1.16.0", "minecraft:geometry": [{"description": {"identifier": f"geometry.{M}", "texture_width": 16, "texture_height": 16, "visible_bounds_width": 5, "visible_bounds_height": 5, "visible_bounds_offset": [0, 1, 0]},
    "bones": [{"name": "held", "binding": "q.item_slot_to_bone_name(c.item_slot)", "pivot": [0, 0, 0]}, {"name": "pose", "parent": "held", "pivot": [0, 0, 0], "texture_meshes": [{"local_pivot": [8, 0.5, 8], "use_pixel_depth": False, "texture": "default"}]}]}]})
for n in ["star_compass"] + [f"star_compass_{k:02}" for k in range(N)]:
    dump(RP / f"attachables/{n}.json", {"format_version": "1.10.0", "minecraft:attachable": {"description": {"identifier": f"mcrpg:{n}", "materials": {"default": "entity_alphatest", "enchanted": "entity_alphatest_glint"},
        "textures": {"default": tex["texture_data"][f"mcrpg_{n}"]["textures"], "enchanted": "textures/misc/enchanted_item_glint"}, "geometry": {"default": f"geometry.{M}"}, "animations": {"first": f"animation.{M}.hf", "third": f"animation.{M}.ht"},
        "scripts": {"animate": [{"first": "c.is_first_person"}, {"third": "!c.is_first_person"}]}, "render_controllers": ["controller.render.item_default"]}}})
print("compass in")
