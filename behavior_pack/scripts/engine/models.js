// 0.20.0: 3D models for spells (resource_pack/models/entity/spellbook_fx.geo.json; since 0.21.0 written by
// tools/v0201/make_models_v2.py, whose ORDER list must match MODELS below).
// One entity, mcrpg:fx_model, wears any of them: the int property mcrpg:model picks which.
// Fly mode: the script moves it each tick and points its nose (-Z) along the flight.
// Prop mode: it rises out of the ground and holds for `life` seconds (props sit on the ground surface: groundAt).
// 0.21.1: nothing just vanishes any more. remove() turns on mcrpg:end: the model pops and shrinks away in
// 0.3s (the animation in tools/v0201/make_models_v2.py), a puff of particles that fits it bursts out (EXIT below),
// and the entity is removed 7 ticks later. The entity can't be damaged or hit (tools/v0211/make_entities_0211.py).
import { system } from "@minecraft/server";
import * as V from "./vec.js";
import * as FX from "./fx.js";

export const MODELS = ["none", "fire_charge", "meteor", "flask", "ice_lance", "dart", "crystal", "void_orb", "thorn", "axe", "blade", "tornado", "vines",
  // 0.46.0 (tools/props/install.py writes this list, the shapes, the textures and the clip)
  "rally_banner", "stone_bastion", "straw_decoy", "caltrops", "net", "bear_trap", "holy_hammer", "beacon_of_hope", "frozen_tomb", "sword_wall", "boulder", "bone_prison", "bone_wall", "hunt_hound", "hunt_hawk", "bolt_wheel", "bolt_shard", "bolt_star", "bolt_quill", "smite_sun", "sour_note", "bone_spear", "throwing_knife", "spirit_head", "iron_hook", "grave_hands", "snare_trap", "fence_arrow"];
const ID = Object.fromEntries(MODELS.map((n, i) => [n, i]));
const DEG = 180 / Math.PI;
let live = 0;
const MAX_LIVE = 64;   // a lot of bolts at once (Fork, Barrage on many players): the rest fly as particles only

/** 0.21.1: the puff each model leaves when it goes: [particle kind, element, options]. */
const DUST = [0.42, 0.4, 0.4];
const EXIT = {
  fire_charge: [["burst", "fire", { count: 8, speed: 2.2, size: 0.13, life: 0.35 }], ["smoke", "fire", { count: 4, color: DUST, speed: 0.8 }]],
  meteor: [["debris", "earth", { count: 10, speed: 3.5 }], ["smoke", "fire", { count: 8, color: [0.3, 0.28, 0.28], speed: 1, size: 0.22 }]],
  flask: [["shard", "poison", { count: 7, speed: 2.5, size: 0.1 }], ["smoke", "poison", { count: 4, which: "trail", speed: 0.7 }]],
  ice_lance: [["shard", "frost", { count: 8, speed: 3, size: 0.1 }], ["glow", "frost", { size: 0.25, life: 0.3 }]],
  dart: [["burst", "arcane", { count: 6, speed: 2, size: 0.1, life: 0.3 }]],
  crystal: [["shard", "arcane", { count: 6, speed: 2.5, size: 0.1 }], ["glow", "arcane", { size: 0.22, life: 0.3 }]],
  void_orb: [["swirl", "shadow", { count: 10, radius: 0.6, size: 0.14, life: 0.5 }], ["smoke", "shadow", { count: 5, color: [0.25, 0.12, 0.35], speed: 0.6 }]],
  thorn: [["debris", "nature", { count: 6, speed: 2.5, size: 0.06 }]],
  axe: [["burst", "storm", { count: 8, speed: 2.5, size: 0.11, life: 0.3 }], ["smoke", "wind", { count: 3, speed: 0.8 }]],
  blade: [["swirl", "arcane", { count: 10, radius: 0.5, size: 0.12, life: 0.45 }], ["glow", "arcane", { size: 0.3, life: 0.3 }]],
  tornado: [["swirl", "wind", { count: 18, radius: 1.4, size: 0.2, life: 0.7 }], ["smoke", "wind", { count: 10, speed: 1.4, size: 0.24, radius: 0.8 }]],
  vines: [["rise", "nature", { count: 14, radius: 1, size: 0.14, life: 0.8 }], ["debris", "earth", { count: 8, speed: 2.5, size: 0.06 }]],
  // 0.46.0
  rally_banner: [["smoke", "earth", { count: 5, color: DUST, speed: 0.8 }]],
  stone_bastion: [["debris", "earth", { count: 40, speed: 4, radius: 2.6 }], ["smoke", "earth", { count: 16, color: DUST, speed: 0.8, radius: 2.6, size: 0.3 }]],
  straw_decoy: [["smoke", "shadow", { count: 10, color: [0.3, 0.24, 0.36], speed: 1.2, size: 0.3, radius: 0.5 }], ["debris", "gold", { count: 12, speed: 3, size: 0.08 }]],
  caltrops: [["smoke", "earth", { count: 4, color: DUST, speed: 0.4, radius: 1.2 }]],
  net: [["smoke", "earth", { count: 8, color: [0.6, 0.48, 0.32], speed: 1, radius: 1 }]],
  bear_trap: [["burst", "steel", { count: 8, speed: 2.5, size: 0.1 }]],
  holy_hammer: [["burst", "gold", { count: 14, speed: 3, size: 0.14, life: 0.4 }]],
  beacon_of_hope: [["rise", "gold", { count: 18, radius: 0.6, size: 0.15, life: 0.9 }]],
  frozen_tomb: [["shard", "frost", { count: 26, speed: 6, size: 0.16 }], ["smoke", "frost", { count: 8, speed: 1.4, size: 0.34, radius: 0.8 }]],
  sword_wall: [["smoke", "earth", { count: 6, color: DUST, speed: 0.6, radius: 2 }]],
  boulder: [["debris", "earth", { count: 24, speed: 6, size: 0.13 }], ["smoke", "earth", { count: 8, color: [0.5, 0.44, 0.36], speed: 1.6, size: 0.34, radius: 0.6 }]],
  bone_prison: [["debris", "earth", { count: 14, speed: 3 }], ["smoke", "shadow", { count: 6, color: [0.5, 0.5, 0.44], speed: 0.8, radius: 1 }]],
  bone_wall: [["debris", "earth", { count: 24, speed: 3, radius: 3 }]],
  hunt_hound: [["smoke", "frost", { count: 10, color: [0.72, 0.95, 0.9], speed: 1.2, size: 0.34, radius: 0.6 }]],
  // 0.72.0
  bolt_wheel: [["debris", "earth", { count: 7, speed: 3, size: 0.07, color: [0.27, 0.24, 0.36] }], ["burst", "arcane", { count: 8, speed: 2.4, size: 0.12, life: 0.35 }]],
  bolt_shard: [["shard", "arcane", { count: 9, speed: 3, size: 0.11 }]],
  bolt_star: [["swirl", "arcane", { count: 8, radius: 0.4, size: 0.13, life: 0.45 }], ["glow", "arcane", { size: 0.34, life: 0.25 }]],
  bolt_quill: [["burst", "arcane", { count: 10, speed: 1.8, size: 0.12, life: 0.5, shape: "leaf" }]],
  smite_sun: [["burst", "gold", { count: 12, speed: 3, size: 0.14, life: 0.4 }]],
  sour_note: [["debris", "shadow", { count: 7, speed: 3, size: 0.07, color: [0.3, 0.16, 0.38] }]],
  bone_spear: [["debris", "earth", { count: 10, speed: 3.5, size: 0.08, color: [0.9, 0.87, 0.75] }]],
  throwing_knife: [["burst", "steel", { count: 5, speed: 2, size: 0.09, life: 0.25 }]],
  spirit_head: [["smoke", "frost", { count: 6, color: [0.31, 0.89, 0.88], speed: 1.4, size: 0.24, radius: 0.3 }]],
  iron_hook: [["burst", "steel", { count: 5, speed: 2, size: 0.1, life: 0.25 }]],
  grave_hands: [["debris", "earth", { count: 8, speed: 2.5, size: 0.07, radius: 0.5 }]],
  snare_trap: [["debris", "nature", { count: 6, speed: 2, size: 0.07 }]],
  fence_arrow: [["burst", "steel", { count: 3, speed: 1.5, size: 0.08, life: 0.25 }]],
  hunt_hawk: [["smoke", "frost", { count: 6, color: [0.72, 0.95, 0.9], speed: 1, size: 0.26, radius: 0.4 }]],
};
function exitPuff(dim, name, at, scale = 1) {
  for (const [kind, el, o] of EXIT[name] ?? []) {
    try { FX[kind](dim, at, FX.elementOf(el), { ...o, radius: (o.radius ?? 0.3) * scale }); } catch { /* unloaded */ }
  }
}

/** Blocks a model can stand in (plants, snow layers, torches...), like air. */
const PASSABLE = /^(?:mcrpg:.*_crop|minecraft:(?!chorus_flower$)(air|short_grass|tall_grass|fern|large_fern|.*_flower|dandelion|poppy|.*_tulip|blue_orchid|allium|azure_bluet|oxeye_daisy|cornflower|lily_of_the_valley|wither_rose|sunflower|lilac|rose_bush|peony|torchflower|pitcher_plant|.*_sapling|dead_bush|deadbush|bush|firefly_bush|short_dry_grass|tall_dry_grass|.*_eyeblossom|tallgrass|double_plant|sweet_berry_bush|.*_mushroom|crimson_roots|crimson_fungus|warped_fungus|nether_wart|warped_roots|nether_sprouts|seagrass|kelp|snow_layer|.*torch|vine|.*_vines|cave_vines.*|glow_lichen|sculk_vein|.*carpet|rail|.*_rail|lever|.*_button|.*pressure_plate|tripwire|trip_wire|redstone_wire|.*_sign|.*_banner|cobweb|web|wheat|carrots|potatoes|beetroot|melon_stem|pumpkin_stem|torchflower_crop|pitcher_crop|mangrove_propagule|small_dripleaf_block|reeds|sugar_cane|pink_petals|wildflowers|leaf_litter|hanging_roots|pale_hanging_moss|spore_blossom|light_block.*|structure_void))$/;
/** Blocks lower than a full block: a model may stand inside their block space. */
const LOW = /slab|stairs|farmland|grass_path|dirt_path|daylight_detector|_bed$|chest|enchanting_table|lectern|stonecutter|cake|candle|composter|scaffolding|campfire/;
/** Nothing solid here: air, grass, flowers, torches... Water isn't open, but what grows in it is. */
export const open = (b) => b.isAir || PASSABLE.test(b.typeId ?? "");
/** 0.59.0: may you be put here? Open, out of the water, and no deep snow. (Blink used to stop at the first blade of grass.) */
export function roomIn(b) {
  if (!b || !open(b) || b.isWaterlogged || /seagrass|kelp|web$/.test(b.typeId ?? "")) return false;   // a cobweb would hold you
  return b.typeId !== "minecraft:snow_layer" || (b.permutation?.getState("height") ?? 0) < 3;
}
/** Low enough to walk up: a bottom slab, or snow up to your knees. */
export function isStep(b) {
  if (b?.typeId === "minecraft:snow_layer") return (b.permutation?.getState("height") ?? 0) <= 4;
  return /_slab$/.test(b?.typeId ?? "") && !/double/.test(b.typeId) && b.permutation?.getState("minecraft:vertical_half") !== "top";
}

/**
 * 0.21.1: where a model or spike should stand so it neither floats nor starts buried (tornados used to clip
 * into the ground). If `at` is inside a solid block it climbs up to `up` blocks to the first open one; if it is
 * in the open it drops up to `down` blocks to the ground. Water counts as ground. Unknown blocks (unloaded):
 * `at` as it is.
 */
export function groundAt(dim, at, up = 3, down = 4) {
  const x = Math.floor(at.x), z = Math.floor(at.z);
  const block = (y) => { try { return dim.getBlock({ x, y, z }); } catch { return undefined; } };
  let y = Math.floor(at.y), b = block(y);
  if (!b) return at;
  if (!open(b) && !b.isLiquid) {
    if (LOW.test(b.typeId ?? "") && at.y > y) return at;   // standing on a slab or a path: fine as it is
    for (let k = 0; k < up; k++) { y++; const c = block(y); if (!c) return at; if (open(c)) return { x: at.x, y, z: at.z }; }
    return at;
  }
  if (b.isLiquid) return at;
  for (let k = 0; k < down; k++) {
    const below = block(y - 1);
    if (!below) return at;
    if (!open(below)) return { x: at.x, y: LOW.test(below.typeId ?? "") ? y - 0.5 : y, z: at.z };
    y--;
  }
  return at;   // a drop of more than `down` blocks: leave it where it was asked
}

/** Minecraft's pitch (down is +) and yaw (0 = south, 90 = west) for a direction. */
export function rotOf(dir) {
  const d = V.norm(dir);
  return { pitch: Math.max(-90, Math.min(90, -Math.asin(Math.max(-1, Math.min(1, d.y))) * DEG)), yaw: Math.atan2(-d.x, d.z) * DEG };
}

/**
 * Spawn a model. o: { dir, yaw, scale, life (seconds: prop mode, goes after), ground (stand on the ground; on by default
 * for props) }
 * Returns { move(pos, dir?), face(dir), remove() } or undefined (unknown model, unloaded chunk, too many).
 * remove() plays the exit (shrink + puff) and removes the entity 7 ticks later.
 */
export function spawnModel(dim, name, at, o = {}) {
  const id = ID[name];
  if (!id || live >= MAX_LIVE) return undefined;
  if (o.ground ?? !!o.life) at = groundAt(dim, at);
  let e;
  try { e = dim.spawnEntity("mcrpg:fx_model", at); } catch { return undefined; }
  if (!e) return undefined;
  live++;
  let gone = false;
  const set = (k, v) => { try { e.setProperty(`mcrpg:${k}`, v); } catch { /* removed */ } };
  set("model", id);
  if (o.scale) set("scale", Math.max(0.1, Math.min(4, o.scale)));
  const h = {
    entity: e,
    move(pos, dir) {
      if (gone) return;
      try { if (e.isValid) e.teleport(pos); } catch { /* unloaded */ }
      if (dir) h.face(dir);
    },
    /** 0.46.0: how far the Bear Trap is shut, 0 to 76. 0.72.0: the Snare Trap too. */
    jaw(n) { set("pitch", n); },
    face(dir) { const r = rotOf(dir); set("pitch", r.pitch); set("yaw", r.yaw); },
    remove() {
      if (gone) return;
      gone = true;
      let where;
      try { if (e.isValid) where = e.location; } catch { /* unloaded */ }
      if (!where) { live--; try { e.remove(); } catch { /* already gone */ } return; }
      set("end", true);
      const sc = o.scale ?? 1, mid = /^(straw_decoy|frozen_tomb|beacon_of_hope|bone_prison)$/.test(name) || name === "tornado" || name === "vines" ? V.up(where, 0.8 * sc) : where;
      exitPuff(dim, name, mid, sc);
      system.runTimeout(() => { live--; try { if (e.isValid) e.remove(); } catch { /* already gone */ } }, 7);
    },
  };
  if (o.dir) h.face(o.dir); else if (o.yaw != null) set("yaw", ((o.yaw % 360) + 360) % 360);
  if (o.life) { set("mode", 1); set("life", Math.min(60, o.life)); system.runTimeout(() => h.remove(), Math.round(o.life * 20)); }
  return h;
}
