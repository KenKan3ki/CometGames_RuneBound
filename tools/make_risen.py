"""Runebound Necromancer: the risen, the undead a Necromancer raises (engine/necro.js spawns and tames them).
They look like the vanilla mobs they were (vanilla models, textures, animations and sounds, so they feel at home) with a
soul-blue tint so you can tell yours from wild ones. They follow you, fight monsters, never hurt you, your minions or
each other, drop nothing, and crumble after 60 seconds (necro.js also crumbles the oldest when you have too many).
0.20.0: they get their walking speed back when they have clawed out of the ground (mcrpg:moving; before, removing the
arriving group left them with none, so they stood still), 11 more kinds, and mcrpg:send_away (interact, see send_away.py).
Numbers follow the vanilla mob of the same name (bedrock-samples 1.21.130); differences are noted beside them.
Usage: python3 -I make_risen.py <src root>"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from send_away import INTERACT, EVENT, EVENT_NAME, LANG
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
BP, RP = ROOT / "behavior_pack", ROOT / "resource_pack"
def dump(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=2) + "\n")
LIFE = 60          # seconds; matches RISEN_LIFE in engine/necro.js
ARRIVE = 0.8       # they claw out of the ground: a short pause before they fight
FUSE = 1.5         # the creeper's fuse, as in vanilla; necro.js FUSE_TICKS deals the damage just before it ends

WALK = {"can_path_over_water": True, "avoid_damage_blocks": True, "can_open_doors": True}
def risen(mid, health, speed, combat, extra=None, drop=(), groups=None, box=(0.6, 1.9), families=("undead",), events=None, fmt="1.21.0"):
    short = mid.split(":")[1]
    comps = {
        "minecraft:type_family": {"family": ["mcrpg_risen", short, *families, "mob"]},
        "minecraft:health": {"value": health, "max": health},
        "minecraft:collision_box": {"width": box[0], "height": box[1]},
        "minecraft:movement": {"value": speed},
        "minecraft:movement.basic": {}, "minecraft:navigation.walk": WALK,
        "minecraft:jump.static": {}, "minecraft:physics": {}, "minecraft:can_climb": {},
        "minecraft:pushable": {"is_pushable": True, "is_pushable_by_piston": True},
        "minecraft:breathable": {"total_supply": 15, "suffocate_time": 0, "breathes_water": True},
        "minecraft:nameable": {}, "minecraft:conditional_bandwidth_optimization": {},
        "minecraft:damage_sensor": {"triggers": [
            {"cause": "fall", "deals_damage": "no"},
            # never hurt by their Necromancer, by other risen, or by a Summoner's minions
            {"on_damage": {"filters": {"any_of": [{"test": "is_family", "subject": "other", "value": "mcrpg_risen"},
                                                  {"test": "is_family", "subject": "other", "value": "mcrpg_minion"},
                                                  {"test": "is_owner", "subject": "other", "value": True}]}}, "deals_damage": "no"}]},
        "minecraft:tameable": {"probability": 0, "tame_event": {"event": "mcrpg:bound", "target": "self"}},
        "minecraft:interact": INTERACT,
        "minecraft:behavior.float": {"priority": 0},
        "minecraft:behavior.random_stroll": {"priority": 8, "speed_multiplier": 0.8},
        "minecraft:behavior.look_at_player": {"priority": 9, "look_distance": 8},
        "minecraft:behavior.random_look_around": {"priority": 10},
    }
    for k in drop: comps.pop(k)
    if extra: comps.update(extra)
    bound = {
        "minecraft:is_tamed": {},
        "minecraft:behavior.owner_hurt_by_target": {"priority": 1},
        "minecraft:behavior.owner_hurt_target": {"priority": 2},
        "minecraft:behavior.hurt_by_target": {"priority": 2, "entity_types": {"filters": {"none_of": [
            {"test": "is_family", "subject": "other", "value": "player"}]}}},
        "minecraft:behavior.nearest_attackable_target": {"priority": 3, "must_see": True, "reselect_targets": True, "within_radius": 16,
            "entity_types": [{"filters": {"all_of": [{"test": "is_family", "subject": "other", "value": "monster"},
                                                     {"test": "is_family", "subject": "other", "operator": "!=", "value": "mcrpg_risen"}]},
                              "max_dist": 16}]},
        "minecraft:behavior.teleport_to_owner": {"priority": 1, "filters": {"any_of": [{"test": "owner_distance", "operator": ">", "value": 24}]}},
        "minecraft:behavior.follow_owner": {"priority": 6, "speed_multiplier": 1.2, "start_distance": 8, "stop_distance": 3}}
    arriving = {"minecraft:movement": {"value": 0},
                "minecraft:timer": {"looping": False, "time": ARRIVE, "time_down_event": {"event": "mcrpg:arrived", "target": "self"}}}
    # the game doesn't fall back to the base speed when a group that set it is removed, so arriving hands over to this one
    moving = {"minecraft:movement": {"value": speed}}
    # they crumble a minute after rising (the timer starts once they've clawed out of the ground)
    life = {"minecraft:timer": {"looping": False, "time": LIFE - ARRIVE, "time_down_event": {"event": "mcrpg:crumble", "target": "self"}}}
    return {"format_version": fmt, "minecraft:entity": {
        "description": {"identifier": mid, "is_spawnable": False, "is_summonable": True},
        "component_groups": {"mcrpg:bound": bound, "mcrpg:fighting": {**combat, **life}, "mcrpg:arriving": arriving, "mcrpg:moving": moving,
                             **(groups or {}), "mcrpg:crumbling": {"minecraft:instant_despawn": {}}},
        "components": comps,
        "events": {"minecraft:entity_spawned": {"add": {"component_groups": ["mcrpg:arriving"]}},
                   "mcrpg:arrived": {"remove": {"component_groups": ["mcrpg:arriving"]}, "add": {"component_groups": ["mcrpg:fighting", "mcrpg:moving"]}},
                   "mcrpg:bound": {"add": {"component_groups": ["mcrpg:bound"]}},
                   **(events or {}),
                   "mcrpg:crumble": {"add": {"component_groups": ["mcrpg:crumbling"]}},
                   EVENT_NAME: EVENT}}}

def melee(damage, speed=1.2, effect=None, secs=0):
    a = {"damage": damage}
    if effect: a.update(effect_name=effect, effect_duration=secs)
    return {"minecraft:attack": a, "minecraft:behavior.melee_attack": {"priority": 4, "speed_multiplier": speed, "track_target": True}}
def archer(aux=None):   # vanilla bow and arrows, a little slower to shoot than a wild one; aux: the tipped arrow vanilla gives the mob
    shot = {"def": "minecraft:arrow"}
    if aux: shot["aux_val"] = aux
    return {"minecraft:behavior.ranged_attack": {"priority": 4, "attack_interval_min": 1.5, "attack_interval_max": 2.5, "attack_radius": 15,
                                                 "speed_multiplier": 1.0}, "minecraft:shooter": shot}
GEAR = "loot_tables/mcrpg/risen_skeleton_gear.json"
def gear(name): return f"loot_tables/mcrpg/risen_{name}_gear.json"
GEARS = {GEAR: "minecraft:bow", gear("wither"): "minecraft:stone_sword", gear("piglin"): "minecraft:golden_sword"}
BOW = {"minecraft:equipment": {"table": GEAR}}
Z = ("zombie_attack_bare_hand", "animation.zombie.attack_bare_hand", "controller.animation.zombie.attack_bare_hand")
S = ("skeleton_attack", "animation.skeleton.attack", "controller.animation.skeleton.attack")
T = "textures/entity/"
def look(material, texture, geometry, attack=Z, **kw): return dict(material=material, texture=T + texture, geometry=geometry, attack=attack, **kw)
SPIDER = dict(drop=("minecraft:navigation.walk",), families=("arthropod",))
def spider_moves(damage, effect=None, secs=0):
    return {**melee(damage, 1.2, effect, secs), "minecraft:behavior.leap_at_target": {"priority": 5, "yd": 0.4, "must_be_on_ground": False}}
CLIMB = {"minecraft:navigation.climb": {"can_path_over_water": True}, "minecraft:block_movement_slowdown_immunity": {"blocks": ["minecraft:web"]}}

MOBS = {
    # ---- zombies ----
    "risen_zombie": dict(name="Risen Zombie", sound="zombie", entity=risen("mcrpg:risen_zombie", 20, 0.25, melee(3)),
        client=look("zombie", "zombie/zombie", "geometry.zombie.v1.8")),
    # vanilla husks give Hunger, which does nothing to a mob: yours sap its strength instead
    "risen_husk": dict(name="Risen Husk", sound="husk", entity=risen("mcrpg:risen_husk", 20, 0.25, melee(3, 1.2, "weakness", 5)),
        client=look("husk", "zombie/husk", "geometry.zombie.husk.v1.8")),
    # swims after its prey instead of floating
    "risen_drowned": dict(name="Risen Drowned", sound="drowned", entity=risen("mcrpg:risen_drowned", 20, 0.25, melee(3),
            drop=("minecraft:navigation.walk", "minecraft:movement.basic", "minecraft:behavior.float"),
            extra={"minecraft:movement.generic": {}, "minecraft:underwater_movement": {"value": 0.12},
                   "minecraft:navigation.generic": {"is_amphibious": True, "can_path_over_water": False, "can_swim": True, "can_walk": True,
                                                    "can_open_doors": True, "avoid_sun": False}}),
        client=look("drowned", "zombie/drowned", "geometry.zombie.drowned.v1.16")),
    "risen_zombie_villager": dict(name="Risen Zombie Villager", sound="zombie_villager", entity=risen("mcrpg:risen_zombie_villager", 20, 0.25, melee(3)),
        client=look("zombie_villager_v2", "zombie_villager2/zombie-villager", "geometry.zombie.villager_v2", base_pose=True,
                    masked=("zombie_villager_v2_masked", T + "zombie_villager2/biomes/biome-plains-zombie", T + "zombie_villager2/professions/unskilled"))),
    "risen_zombified_piglin": dict(name="Risen Zombified Piglin", sound="zombie_pigman",
        entity=risen("mcrpg:risen_zombified_piglin", 20, 0.25, melee(5), extra={"minecraft:equipment": {"table": gear("piglin")}, "minecraft:fire_immune": {}}),
        client=look("zombie", "piglin/zombie_piglin", "geometry.piglin", base_pose=True)),
    # ---- skeletons ----
    "risen_skeleton": dict(name="Risen Skeleton", sound="skeleton", entity=risen("mcrpg:risen_skeleton", 16, 0.25, archer(), extra=BOW),
        client=look("skeleton", "skeleton/skeleton", "geometry.skeleton.v1.8", S)),
    "risen_stray": dict(name="Risen Stray", sound="stray", entity=risen("mcrpg:risen_stray", 16, 0.25, archer(19), extra=BOW),   # Slowness arrows
        client=look("stray", "skeleton/stray", "geometry.skeleton.stray.v1.8", S, overlay=("stray_clothes", T + "skeleton/stray_overlay", "geometry.stray.armor.v1.8"))),
    "risen_bogged": dict(name="Risen Bogged", sound="bogged", entity=risen("mcrpg:risen_bogged", 16, 0.25, archer(26), extra=BOW),   # Poison arrows
        client=look("bogged", "skeleton/bogged", "geometry.skeleton.bogged", S, overlay=("bogged_clothes", T + "skeleton/bogged_clothes", "geometry.bogged.armor"))),
    "risen_parched": dict(name="Risen Parched", sound="parched", entity=risen("mcrpg:risen_parched", 16, 0.25, archer(35), extra=BOW),   # Weakness arrows
        client=look("entity_alphatest", "parched/parched", "geometry.parched", S)),
    "risen_wither_skeleton": dict(name="Risen Wither Skeleton", sound="wither_skeleton",
        entity=risen("mcrpg:risen_wither_skeleton", 20, 0.25, melee(4, 1.25, "wither", 10), box=(0.72, 2.01),
                     extra={"minecraft:equipment": {"table": gear("wither")}, "minecraft:fire_immune": {}, "minecraft:scale": {"value": 1.2}}),
        client=look("skeleton", "skeleton/wither_skeleton", "geometry.skeleton.wither.v1.8", S)),
    # ---- spiders: fast, leap at their prey, climb walls ----
    "risen_spider": dict(name="Risen Spider", sound="spider", entity=risen("mcrpg:risen_spider", 16, 0.3, spider_moves(3), box=(1.4, 0.9), extra=CLIMB, **SPIDER),
        client=dict(kind="spider", texture=T + "spider/spider")),   # 3 damage, like the zombie (vanilla 2)
    "risen_cave_spider": dict(name="Risen Cave Spider", sound="cave_spider",
        entity=risen("mcrpg:risen_cave_spider", 12, 0.3, spider_moves(2, "poison", 7), box=(0.7, 0.5), extra=CLIMB, **SPIDER),
        client=dict(kind="spider", texture=T + "spider/cave_spider", scale="0.7")),
    # ---- the creeper: runs up, hisses, blows up. The JSON explosion is only the look and the bang (no blocks, no damage, no
    # push, no fire); necro.js blast() hurts the monsters, so it can never hurt you, your risen, pets or villagers. ----
    "risen_creeper": dict(name="Risen Creeper", sound="creeper", entity=risen("mcrpg:risen_creeper", 20, 0.25,
            {"minecraft:attack": {"damage": 0},
             "minecraft:behavior.swell": {"start_distance": 2.5, "stop_distance": 6, "priority": 2},
             "minecraft:behavior.melee_attack": {"priority": 4, "speed_multiplier": 1.25, "track_target": True, "reach_multiplier": 0},
             "minecraft:target_nearby_sensor": {"inside_range": 2.5, "outside_range": 6, "must_see": True,
                                                "on_inside_range": {"event": "mcrpg:lit", "target": "self"}}},
            box=(0.6, 1.8), families=("undead",), fmt="1.21.40",   # damage_scaling and knockback_scaling need 1.21.40
            groups={"mcrpg:lit": {"minecraft:explode": {"fuse_length": FUSE, "fuse_lit": True, "power": 3, "breaks_blocks": False, "causes_fire": False,
                                                        "destroy_affected_by_griefing": True, "damage_scaling": 0, "knockback_scaling": 0},
                                  "minecraft:target_nearby_sensor": {}}},   # once lit it goes off
            events={"mcrpg:lit": {"add": {"component_groups": ["mcrpg:lit"]}}}),
        client=dict(kind="creeper", texture=T + "creeper/creeper")),
}

# the soul tint: a pale blue wash over the vanilla texture, so your risen stand out from wild undead
SOUL = {"r": "0.35", "g": "0.85", "b": "0.85", "a": "0.32"}
def rc(geometry="Geometry.default", material="Material.default", textures=("Texture.default",), tint=SOUL, **kw):
    return {"geometry": geometry, "materials": [{"*": material}], "textures": list(textures), "overlay_color": tint, **kw}
FLASH = "(variable.flash == 0.0 || query.swelling_dir < 0.0)"
RENDER = {"format_version": "1.8.0", "render_controllers": {
    "controller.render.mcrpg.risen": rc(),
    # the clothes a stray or bogged wears over its bones; the villager's robe is a second skin on the same model
    "controller.render.mcrpg.risen_clothes": rc("Geometry.overlay", "Material.overlay", ("Texture.overlay",), rebuild_animation_matrices=True),
    "controller.render.mcrpg.risen_robe": rc("Geometry.default", "Material.masked", ("Texture.biome", "Texture.job")),
    # the creeper flashes white while its fuse burns, like the vanilla one; otherwise the soul tint
    "controller.render.mcrpg.risen_creeper": rc(tint={"r": f"{FLASH} ? 0.35 : 1.0", "g": f"{FLASH} ? 0.85 : 1.0", "b": f"{FLASH} ? 0.85 : 1.0",
                                                      "a": f"{FLASH} ? 0.32 : 0.5"})}}
HUMANOID = {
    "look_at_target_default": "animation.humanoid.look_at_target.default",
    "look_at_target_gliding": "animation.humanoid.look_at_target.gliding",
    "look_at_target_swimming": "animation.humanoid.look_at_target.swimming",
    "move": "animation.humanoid.move", "riding.arms": "animation.humanoid.riding.arms", "riding.legs": "animation.humanoid.riding.legs",
    "holding": "animation.humanoid.holding", "brandish_spear": "animation.humanoid.brandish_spear", "charging": "animation.humanoid.charging",
    "attack.rotations": "animation.humanoid.attack.rotations", "sneaking": "animation.humanoid.sneaking", "bob": "animation.humanoid.bob",
    "damage_nearby_mobs": "animation.humanoid.damage_nearby_mobs", "bow_and_arrow": "animation.humanoid.bow_and_arrow",
    "swimming": "animation.zombie.swimming", "use_item_progress": "animation.humanoid.use_item_progress",
    "riding.body": "animation.humanoid.riding.body"}
CONTROLLERS = ["look_at_target", "move", "riding", "holding", "brandish_spear", "charging", "attack", "sneaking", "bob",
               "damage_nearby_mobs", "bow_and_arrow", "swimming", "use_item_progress"]
CTRL_ID = {c: f"controller.animation.humanoid.{c}" for c in CONTROLLERS}
CTRL_ID["swimming"] = "controller.animation.zombie.swimming"

def client(sid, m):
    c = m["client"]; kind = c.get("kind", "humanoid")
    d = {"identifier": f"mcrpg:{sid}", "min_engine_version": "1.8.0"}
    if kind == "spider":
        d.update(materials={"default": "spider"}, textures={"default": c["texture"]}, geometry={"default": "geometry.spider.v1.8"})
        if "scale" in c: d["scripts"] = {"scale": c["scale"]}
        d.update(animations={"default_leg_pose": "animation.spider.default_leg_pose", "look_at_target": "animation.spider.look_at_target",
                             "walk": "animation.spider.walk"},
                 animation_controllers=[{"move": "controller.animation.spider.move"}], render_controllers=["controller.render.mcrpg.risen"])
    elif kind == "creeper":   # the vanilla creeper's own scripts: it swells and flashes with its fuse
        d.update(materials={"default": "creeper"}, textures={"default": c["texture"]}, geometry={"default": "geometry.creeper.v1.8"},
                 scripts={"pre_animation": [
                     "variable.wobble = Math.sin(query.swell_amount * 5730) * query.swell_amount * 0.01 + 1.0;",
                     "variable.swelling_scale1 = (Math.pow(Math.clamp(query.swell_amount, 0.0, 1.0), 4.0) * 0.4 + 1.0) * variable.wobble;",
                     "variable.swelling_scale2 = (Math.pow(Math.clamp(query.swell_amount, 0.0, 1.0), 4.0) * 0.1 + 1.0) / variable.wobble;",
                     "variable.leg_rot = Math.cos(query.modified_distance_moved * 38.17326) * 80.22 * query.modified_move_speed;",
                     "variable.flash = Math.mod(Math.Round(query.swell_amount * 10.0), 2.0);"]},
                 animations={"creeper_head": "animation.common.look_at_target", "creeper_legs": "animation.creeper.legs", "creeper_swelling": "animation.creeper.swelling"},
                 animation_controllers=[{"creeper_head": "controller.animation.creeper.head"}, {"creeper_legs": "controller.animation.creeper.legs"},
                                        {"creeper_swelling": "controller.animation.creeper.swelling"}],
                 render_controllers=["controller.render.mcrpg.risen_creeper"])
    else:
        an, anim, ctrl = c["attack"]
        mats, texs, geos, rcs = {"default": c["material"]}, {"default": c["texture"]}, {"default": c["geometry"]}, ["controller.render.mcrpg.risen"]
        if "overlay" in c:   # clothes first, as vanilla draws them
            mats["overlay"], texs["overlay"], geos["overlay"] = c["overlay"]; rcs.insert(0, "controller.render.mcrpg.risen_clothes")
        if "masked" in c:
            mats["masked"], texs["biome"], texs["job"] = c["masked"]; rcs.append("controller.render.mcrpg.risen_robe")
        anims, ctrls = {**HUMANOID, an: anim}, [{k: CTRL_ID[k]} for k in CONTROLLERS] + [{an: ctrl}]
        if c.get("base_pose"):
            anims["humanoid_base_pose"] = "animation.humanoid.base_pose"; ctrls.insert(0, {"humanoid_base_pose": "controller.animation.humanoid.base_pose"})
        d.update(materials=mats, textures=texs, geometry=geos,
                 scripts={"pre_animation": ["variable.tcos0 = (Math.cos(query.modified_distance_moved * 38.17) * query.modified_move_speed / variable.gliding_speed_value) * 57.3;"]},
                 animations=anims, animation_controllers=ctrls, render_controllers=rcs, enable_attachables=True)
    return {"format_version": "1.8.0", "minecraft:client_entity": {"description": d}}

# vanilla sounds, a little lower, as if from the grave (custom mobs are silent without an entry)
def snd(name, step=None, vol=0.45, amb="say", hurt="hurt", death="death"):
    ev = {"ambient": f"{name}.{amb}", "hurt": f"{name}.{hurt}", "death": f"{name}.{death}"}
    if step: ev["step"] = {"sound": step, "volume": vol, "pitch": 1.0}
    return ev
SOUNDS = {
    "zombie": snd("mob.zombie", "mob.zombie.step"), "husk": snd("mob.husk", "mob.husk.step", 0.35, amb="ambient"),
    "drowned": snd("mob.drowned", "mob.drowned.step"), "zombie_villager": snd("mob.zombie_villager", "mob.zombie.step"),
    "zombie_pigman": {"ambient": "mob.zombiepig.zpig", "hurt": "mob.zombiepig.zpighurt", "death": "mob.zombiepig.zpigdeath"},
    "skeleton": snd("mob.skeleton", "mob.skeleton.step"), "stray": snd("mob.stray", "mob.stray.step", amb="ambient"),
    "bogged": snd("mob.bogged", "mob.bogged.step", amb="ambient"), "parched": snd("mob.parched", "mob.parched.step", amb="ambient"),
    "wither_skeleton": snd("entity.wither_skeleton", "entity.wither_skeleton.step", amb="ambient"),
    "spider": snd("mob.spider", "mob.spider.step", 0.35, hurt="say"), "cave_spider": snd("mob.spider", "mob.spider.step", 0.35, hurt="say"),
    "creeper": {"hurt": "mob.creeper.say", "death": "mob.creeper.death", "fuse": {"sound": "random.fuse", "volume": 1.0, "pitch": 0.5}},
}

if __name__ == "__main__":
    lang = dict([LANG])
    for sid, m in MOBS.items():
        dump(BP / f"entities/mcrpg_{sid}.json", m["entity"])
        dump(RP / f"entity/mcrpg_{sid}.entity.json", client(sid, m))
        lang[f"entity.mcrpg:{sid}.name"] = m["name"]
    dump(RP / "render_controllers/mcrpg_risen.render_controllers.json", RENDER)
    for path, item in GEARS.items():
        dump(BP / path, {"pools": [{"rolls": 1, "entries": [{"type": "item", "name": item, "weight": 1}]}]})
    # sounds.json is shared with John's own mobs: only the risen entries are touched, and his one-space indent is kept
    sp = RP / "sounds.json"; sounds = json.loads(sp.read_text())
    for sid, m in MOBS.items():
        sounds["entity_sounds"]["entities"][f"mcrpg:{sid}"] = {"volume": 0.8, "pitch": [0.7, 0.9], "events": SOUNDS[m["sound"]]}
    sp.write_text(json.dumps(sounds, indent=1) + "\n")
    # add the names to the lang files (keep everything else in them)
    for lg in ("en_US", "en_GB"):
        lp = RP / "texts" / f"{lg}.lang"; lines = lp.read_text().splitlines() if lp.exists() else []
        have = {l.split("=", 1)[0] for l in lines}
        lines = [f"{k}={lang[k]}" if (k := l.split("=", 1)[0]) in lang else l for l in lines] + [f"{k}={v}" for k, v in lang.items() if k not in have]
        lp.write_text("\n".join(lines) + "\n")
    print(f"{len(MOBS)} risen done")
