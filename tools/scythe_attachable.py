"""Runebound Necromancer (0.13.0): the scythe held big. John: "The scythe looks small, make it like a big scythe".
The item keeps its 16x16 sprite in the inventory; in the hand an attachable draws the same sprite as a 1 pixel thick
3D model (one cube per pixel, like the game's own held items) about 2.4 times bigger, so it stands taller than
the player. Untested in game: the hold positions may need tuning once John tries it.
Usage: python3 -I scythe_attachable.py <resource_pack>"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import necro_art, john_art

# 0.16.0: cut from John's own 16x16 scythe (all seven of his tiers share one outline). 16 texels x 2.4 = the same height
# as the 22x22 at 1.745. His snath leans about 12 degrees more than the 22x22 one, so both poses tilt 12 degrees further.
SCALE = 2.4
GRIP = (4, 12)          # the sprite pixel the hand holds: low on the snath, so the blade rises over the head
# 0.14.1: cube origins are in the player's model space even when the bone is bound to the hand, so the grip has to
# sit on the hand's item point (the player's rightItem pivot). At [0, 0, 0] the scythe floated by the feet and swung
# far from the hand (John: "the scythe is badly positioned compared to the player").
HAND = (-6, 15, 1)
def geometry():
    im = john_art.icon("mcrpg_scythe") or necro_art.scythe(); px = im.load(); cubes = []; n = im.size[0]
    gx, gy = GRIP
    for y in range(n):
        for x in range(n):
            if px[x, y][3] == 0: continue
            face = {"uv": [x, y], "uv_size": [1, 1]}
            # the sprite stands in the y-z plane: up is up, and the sprite is turned so the blade reaches forward
            # (John: "Make it face the other way?"): the sprite's left (the blade's tip) goes forward
            cubes.append({"origin": [HAND[0] - 0.5, HAND[1] + (gy - y) - 0.5, HAND[2] + (x - gx) - 0.5], "size": [1, 1, 1],
                          "uv": {f: dict(face) for f in ("north", "south", "east", "west", "up", "down")}})
    return {"format_version": "1.16.0", "minecraft:geometry": [{
        "description": {"identifier": "geometry.mcrpg.scythe_held", "texture_width": n, "texture_height": n,
                        "visible_bounds_width": 4, "visible_bounds_height": 4, "visible_bounds_offset": [0, 1, 0]},
        "bones": [{"name": "scythe", "pivot": list(HAND), "binding": "q.item_slot_to_bone_name(c.item_slot)", "cubes": cubes}]}]}

ANIM = {"format_version": "1.8.0", "animations": {
    # held in the right hand on screen: upright, tilted toward the middle, the blade over the top of the view
    "animation.mcrpg.scythe_held.first_person": {"loop": True, "bones": {"scythe": {
        "rotation": [2, -45, 10], "position": [0, 0, 0], "scale": SCALE * 0.6}}},
    # seen by others: gripped low on the snath, the snath upright, the blade over the head reaching forward
    # (the pose checked in renders/0.13.0/scythe22_on_player.png; untested in game)
    "animation.mcrpg.scythe_held.third_person": {"loop": True, "bones": {"scythe": {
        "rotation": [52, 0, 0], "position": [0, 0, 0], "scale": SCALE}}},
}}
ATTACH = {"format_version": "1.10.0", "minecraft:attachable": {"description": {
    "identifier": "mcrpg:scythe",
    "materials": {"default": "entity_alphatest", "enchanted": "entity_alphatest_glint"},
    "textures": {"default": "textures/items/mcrpg_scythe", "enchanted": "textures/misc/enchanted_item_glint"},
    "geometry": {"default": "geometry.mcrpg.scythe_held"},
    "animations": {"first": "animation.mcrpg.scythe_held.first_person", "third": "animation.mcrpg.scythe_held.third_person"},
    "scripts": {"animate": [{"first": "c.is_first_person"}, {"third": "!c.is_first_person"}]},
    "render_controllers": ["controller.render.item_default"]}}}

def attach(item_id):
    """The attachable for one scythe kind (they share the shape, so one geometry and one set of animations)."""
    a = json.loads(json.dumps(ATTACH)); d = a["minecraft:attachable"]["description"]
    d["identifier"] = f"mcrpg:{item_id}"; d["textures"]["default"] = f"textures/items/mcrpg_{item_id}"
    return a
def write(rp, item_ids=("scythe",)):
    files = [("models/entity", "mcrpg_scythe_held.geo.json", geometry()), ("animations", "mcrpg_scythe_held.animation.json", ANIM)]
    files += [("attachables", f"mcrpg_{i}.attachable.json", attach(i)) for i in item_ids]
    for sub, name, obj in files:
        os.makedirs(os.path.join(rp, sub), exist_ok=True)
        open(os.path.join(rp, sub, name), "w").write(json.dumps(obj, indent=1) + "\n")
if __name__ == "__main__":
    write(sys.argv[1]); print("scythe attachable written")

def remove(rp, item_ids=("scythe",)):
    """0.16.1: John: "make the scythe normal sized". The scythe is held like any vanilla tool again (hand_equipped item, no attachable),
    so this takes the big held model, its animations and the attachables out of the resource pack."""
    files = [os.path.join(rp, "models/entity", "mcrpg_scythe_held.geo.json"), os.path.join(rp, "animations", "mcrpg_scythe_held.animation.json")]
    files += [os.path.join(rp, "attachables", f"mcrpg_{i}.attachable.json") for i in item_ids]
    for f in files:
        if os.path.exists(f): os.remove(f)
