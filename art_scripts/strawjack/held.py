"""The pitchfork in the hand: a 32 x 32 pixel picture, one pixel thick like the scythes and staffs, held like Runebound's staffs (same model bones, same hold numbers).   How it is held: twohand.py"""
import sys; from PIL import Image
W = ("#33241a", "#654a33", "#816145", "#9c7b58"); I = ("#4d5257", "#92989d", "#bcc1c4", "#d9dee0"); R = ("#6d2a22", "#8b342b", "#b04e42")
def picture():
    im = Image.new("RGBA", (32, 32)); c = lambda h: tuple(int(h[k:k + 2], 16) for k in (1, 3, 5)) + (255,)
    def put(x, y, h): 0 <= x < 32 and 0 <= y < 32 and im.putpixel((x, y), c(h))
    for n in range(13, 31):                                      # shaft, three wide like the staffs; a red rag from his coat below the head
        k = R if n in (17, 18, 19, 21) else (W[0], W[1] if n % 6 else W[0], W[2] if n % 5 else W[1])
        for q, h in zip((-1, 0, 1), k): put(n + q, n, h)
    # Everything lies evenly on both sides of the shaft's line (x = y), and the light falls on the same side of the wood and the iron: otherwise the head looks shifted.
    for c0, (x, y), m in ((0, (10, 10), 10), (-10, (5, 15), 7), (10, (15, 5), 7)):   # three tines: the middle one as wide as the shaft
        for n in range(m):
            tip = n > m - 3
            for q in ((-1, 0, 1) if c0 == 0 else (0, -1) if c0 < 0 else (0, 1)):
                if n == m - 1 and q or c0 == 0 and n == m - 2 and q < 0: continue      # a point
                put(x - n + q, y - n, I[3] if tip and not q else (I[1], I[2], I[3])[q + 1])
    for k in range(-5, 6): put(10 - k, 10 + k, I[2]); put(11 - k, 11 + k, I[0])      # the bar, square to the shaft
    for k in range(-5, 6): put(10 - k, 11 + k, I[1])
    for n in (11, 12, 13): put(n - 1, n, I[0]); put(n, n, I[2]); put(n + 1, n, I[3])   # socket
    for n in (11, 12): put(n, n + 2, I[0]); put(n + 2, n, I[1])
    odd = [(x, y) for x in range(32) for y in range(32) if x + y < 60 and (im.getpixel((x, y))[3] > 0) != (im.getpixel((y, x))[3] > 0)]; assert not odd, ("not even on both sides of the shaft", odd)
    return im
GRIP = 19.5                                                      # the right hand's place on the shaft, in pixels from the head corner: the scythe's
A = "animation.mcrpg.held_pitchfork."
def files():
    B = lambda n, p=None, **k: {"name": n, **({"parent": p} if p else {}), "pivot": [0, 0, 0], **k}
    return {"models/entity/held_pitchfork.geo.json": {"format_version": "1.16.0", "minecraft:geometry": [{"description": {"identifier": "geometry.mcrpg.held_pitchfork", "texture_width": 32, "texture_height": 32, "visible_bounds_width": 8, "visible_bounds_height": 6, "visible_bounds_offset": [0, 1, 0]},
                "bones": [B("held", binding="q.item_slot_to_bone_name(c.item_slot)"), B("pose", "held"), B("model", "pose", texture_meshes=[{"local_pivot": [0.0, 0.5, 0.0], "rotation": [0.0, -45.0, 90.0], "use_pixel_depth": False, "texture": "default"}])]}]},
            "attachables/strawjack_pitchfork.json": {"format_version": "1.10.0", "minecraft:attachable": {"description": {"identifier": "mcrpg:strawjack_pitchfork", "materials": {"default": "entity_alphatest", "enchanted": "entity_alphatest_glint"}, "textures": {"default": "textures/entity/held/strawjack_pitchfork", "enchanted": "textures/misc/enchanted_item_glint"}, "geometry": {"default": "geometry.mcrpg.held_pitchfork"},
                "animations": {"held": A + "held"}, "scripts": {"animate": ["held"]}, "render_controllers": ["controller.render.item_default"]}}}}
def write(W, RP):
    import twohand; [W(RP / p, d) for p, d in {**files(), **twohand.files()}.items()]; q = RP / "textures/entity/held"; q.mkdir(parents=True, exist_ok=True); picture().save(q / "strawjack_pitchfork.png")
