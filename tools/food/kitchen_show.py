"""What screen_show.py and arcane/arcane_show.py share: pictures of items, the font, how wide a text is.   ... RP VANILLA_UI VANILLA_FLAT slots.json SHOT.png OUT"""
import json, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE / "../hud")]
import kitchen_ui as K, render_hud as R
RP, VU, VI, ST, SHOT, OUT = sys.argv[1:7]
T = R.Hud(RP, VI); G = (64, 64, 64); COL = {"4": (170, 0, 0), "2": (0, 130, 0), "8": (85, 85, 85), "r": G, "f": (255, 255, 255)}
load = lambda p: Image.open(p).convert("RGBA")
VAN = {"cooked_beef": "beef_cooked", "cooked_chicken": "chicken_cooked", "milk_bucket": "bucket_milk", "pumpkin": "pumpkin_side", "beef": "beef_raw", "blue_ice": "blue_ice", "bone_block": "bone_block_side", "bone_meal": "dye_powder_white", "book": "book_normal", "cactus": "cactus_side", "candle": "candle", "clock": "clock_item", "cobblestone": "cobblestone", "compass": "compass_item", "fermented_spider_eye": "spider_eye_fermented", "fire_charge": "fireball", "firework_rocket": "fireworks", "fishing_rod": "fishing_rod_uncast", "glass": "glass", "glass_bottle": "potion_bottle_empty", "glistering_melon_slice": "melon_speckled", "glow_ink_sac": "dye_powder_glow", "gold_block": "gold_block", "golden_carrot": "carrot_golden", "gravel": "gravel", "ice": "ice", "ink_sac": "dye_powder_black", "iron_block": "iron_block", "lapis_lazuli": "dye_powder_blue", "magma_block": "magma", "moss_block": "moss_block", "mossy_cobblestone": "cobblestone_mossy", "note_block": "noteblock", "oak_planks": "planks_oak", "obsidian": "obsidian", "piston": "piston_side", "pointed_dripstone": "pointed_dripstone_down_tip", "poppy": "flower_rose", "porkchop": "porkchop_raw", "redstone": "redstone_dust", "sand": "sand", "shield": "empty_armor_slot_shield", "slime_ball": "slimeball", "soul_sand": "soul_sand", "target": "target_side", "torch": "torch_on", "tripwire_hook": "trip_wire_source", "vine": "vine_carried", "white_wool": "wool_colored_white"}
def icon(i):
    n = i.split(":")[1]
    return None if n == "kitchen_blank" else load(f"{RP}/textures/items/mcrpg_{n}.png" if i.startswith("mcrpg:") else f"{VI}/{VAN.get(n, n)}.png")
def wide(t):
    o = i = 0
    while i < len(t):
        if t[i] == "§": i += 2; continue
        o += len(R.glyph(t[i])) + 1; i += 1
    return o
