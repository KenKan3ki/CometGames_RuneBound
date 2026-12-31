// Spell visuals and sounds. The particles live in resource_pack/particles (mcrpg:glow, :burst, :ring);
// the script picks their colour, size and speed each time through a MolangVariableMap,
// so one set of particles serves every element.
import { MolangVariableMap } from "@minecraft/server";

/**
 * Elements: how a spell looks and sounds. Spells name one (element: "fire") and the
 * bolts, bursts and rings use its colours. Add an element here to use it in any spell.
 * core = the bright head colour, trail = the colour it leaves behind (0 to 1 each).
 */
export const ELEMENTS = {
  fire:   { core: [1, 0.75, 0.3],  trail: [1, 0.32, 0.04],  cast: "mob.blaze.shoot",       hit: "fire.ignite",           cause: "fire", mote: "flame", spark: "ember" },
  frost:  { core: [0.85, 0.97, 1], trail: [0.35, 0.7, 1],   cast: "random.glass",          hit: "random.glass",          cause: "freezing", mote: "flake", spark: "shard" },
  arcane: { core: [0.95, 0.8, 1],  trail: [0.55, 0.25, 1],  cast: "mob.shulker.shoot",     hit: "mob.shulker.bullet.hit", cause: "magic", mote: "glyph", spark: "twinkle" },
  storm:  { core: [1, 1, 0.8],     trail: [0.6, 0.75, 1],   cast: "mob.shulker.shoot",     hit: "random.explode",        cause: "lightning", mote: "spark", spark: "spark" },
  nature: { core: [0.85, 1, 0.7],  trail: [0.3, 0.85, 0.3], cast: "random.orb",            hit: "random.orb",            cause: "magic", mote: "leaf", spark: "leaf" },
  earth:  { core: [0.9, 0.8, 0.6], trail: [0.55, 0.4, 0.25], cast: "dig.stone",            hit: "dig.stone",             cause: "magic", mote: "chip", spark: "chip" },
  holy:   { core: [1, 0.97, 0.7],  trail: [0.55, 1, 0.45],  cast: "random.orb",            hit: "random.levelup",        cause: "magic", mote: "star", spark: "twinkle" },
  void:   { core: [0.75, 1, 0.97], trail: [0.1, 0.75, 0.7], cast: "mob.endermen.portal",   hit: "mob.endermen.portal",   cause: "magic", mote: "soul", spark: "twinkle" },
  wind:   { core: [1, 1, 1],       trail: [0.7, 0.85, 0.95], cast: "item.trident.riptide_1", hit: "random.explode",      cause: "magic", mote: "wisp", spark: "poof" },
  ender:  { core: [0.95, 0.75, 1], trail: [0.45, 0.2, 0.8], cast: "mob.endermen.portal",   hit: "mob.endermen.portal",   cause: "magic", mote: "twinkle", spark: "twinkle" },
  gold:   { core: [1, 0.97, 0.75], trail: [1, 0.72, 0.15],  cast: "random.orb",            hit: "random.orb",            cause: "magic", mote: "star", spark: "star" },
  poison: { core: [0.85, 1, 0.45], trail: [0.4, 0.75, 0.1], cast: "mob.slime.small",       hit: "mob.slime.small",       cause: "magic", mote: "bubble", spark: "drop" },
  water:  { core: [0.75, 0.92, 1], trail: [0.15, 0.45, 0.95], cast: "bucket.empty_water",  hit: "random.splash",         cause: "drowning", mote: "drop", spark: "bubble" },
  shadow: { core: [0.7, 0.55, 0.85], trail: [0.2, 0.08, 0.3], cast: "mob.wither.shoot",    hit: "mob.wither.hurt",       cause: "wither", mote: "poof", spark: "soul" },
  // Runebound: the Fighter's techniques. No magic, so no element status: just steel.
  steel:  { core: [0.95, 0.96, 1], trail: [0.62, 0.66, 0.76], cast: "game.player.attack.strong", hit: "game.player.attack.strong", cause: "entityAttack", mote: "spark", spark: "spark" },
};

/** 0.19.0: the pixel shapes in textures/particle/spellbook_px.png, by row. Each element has a `mote`
 * (glows, rising and circling motes) and a `spark` (bursts and rings); `o.shape` picks one by name. */
export const SHAPES = ["twinkle", "poof", "arrow", "shard", "flame", "soul", "ember", "leaf",
  "drop", "flake", "spark", "bubble", "glyph", "chip", "wisp", "star"];
const row = (name) => Math.max(0, SHAPES.indexOf(name));

/** An element by name (an element object passes straight through); unknown names fall back to arcane. */
export const elementOf = (name) => (typeof name === "object" && name ? name : ELEMENTS[name] ?? ELEMENTS.arcane);
/** The element's name ("fire"...) from its object or name. */
export const elementName = (el) => (typeof el === "string" ? el : Object.keys(ELEMENTS).find((k) => ELEMENTS[k] === el) ?? "arcane");

const rgb = ([r, g, b]) => ({ red: r, green: g, blue: b });

/** Build the variables a spellbook particle reads. */
function vars(color, o) {
  const m = new MolangVariableMap();
  m.setColorRGB("variable.color", rgb(color));
  m.setFloat("variable.size", o.size ?? 0.15);
  m.setFloat("variable.life", o.life ?? 0.3);
  m.setFloat("variable.count", o.count ?? 8);
  m.setFloat("variable.speed", o.speed ?? 3);
  m.setFloat("variable.radius", o.radius ?? 1);
  m.setFloat("variable.gravity", o.gravity ?? 0);
  m.setFloat("variable.shape", row(o.shape));
  return m;
}

/** Spawn one of our particles with its colour and options packed into Molang variables. */
function spawn(dim, id, loc, color, o) {
  try { dim.spawnParticle(id, loc, vars(color, o)); } catch { /* unloaded chunk or particle missing */ }
}

/** One glowing dot. `which` = "core" or "trail". */
export function glow(dim, loc, el, o = {}) { spawn(dim, "mcrpg:glow", loc, o.color ?? el[o.which ?? "core"], { shape: el.mote, ...o }); }
/** Sparks flying out of a point. */
export function burst(dim, loc, el, o = {}) { spawn(dim, "mcrpg:burst", loc, o.color ?? el[o.which ?? "trail"], { shape: el.spark, ...o }); }
/** A flat ring of sparks spreading along the ground. */
export function ring(dim, loc, el, o = {}) { spawn(dim, "mcrpg:ring", loc, o.color ?? el[o.which ?? "trail"], { shape: el.spark, ...o }); }

/** Motes drifting upward from a disc of `radius`. */
export function rise(dim, loc, el, o = {}) { spawn(dim, "mcrpg:rise", loc, o.color ?? el[o.which ?? "trail"], { speed: 1.5, life: 0.8, shape: el.mote, ...o }); }
/** Motes circling a point at `radius`, `speed` turns a second, climbing `gravity` blocks a second. */
export function swirl(dim, loc, el, o = {}) { spawn(dim, "mcrpg:swirl", loc, o.color ?? el[o.which ?? "trail"], { speed: 1.5, life: 0.6, gravity: 1, shape: el.mote, ...o }); }
/** Solid chunks thrown up that fall and bounce. */
export function debris(dim, loc, el, o = {}) { spawn(dim, "mcrpg:debris", loc, o.color ?? el[o.which ?? "trail"], { count: 10, speed: 5, size: 0.08, life: 1.2, radius: 0.3, ...o }); }

/** 0.18.0: grey puffs that swell, drift and thin out (dashes, explosions, shadow). Colour defaults to smoke grey. */
export function smoke(dim, loc, el, o = {}) { spawn(dim, "mcrpg:smoke", loc, o.color ?? (o.which ? el[o.which] : [0.72, 0.72, 0.75]), { count: 6, speed: 1.2, size: 0.18, life: 0.9, radius: 0.2, gravity: 0.6, ...o }); }
/** 0.18.0: small arrows that shoot straight up (the charged jump, trial spawner style). */
export function arrow(dim, loc, el, o = {}) { spawn(dim, "mcrpg:arrow", loc, o.color ?? el[o.which ?? "core"], { count: 3, speed: 2.5, size: 0.14, life: 0.6, radius: 0.5, gravity: 0, ...o }); }
/** 0.18.0: glinting splinters thrown out that fall (ice, crystal, glass). */
export function shard(dim, loc, el, o = {}) { spawn(dim, "mcrpg:shard", loc, o.color ?? el[o.which ?? "core"], { count: 8, speed: 4, size: 0.12, life: 0.7, radius: 0.2, gravity: -9, ...o }); }

/** 0.69.0: the Vine Hook's rope from `from` to the hook at `to`, for a tenth of a second. moves: blocks a second of the near end, so that the rope swings along
 *  between two drawings. It gets thicker far away, to show on a TV. */
export function rope(dim, from, to, moves) {
  const way = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z }, far = Math.hypot(way.x, way.y, way.z) || 1, n = Math.ceil(far / 1.5), draw = (id, k, size) => {
    const m = new MolangVariableMap(), by = 1 - k, speed = Math.hypot(moves.x, moves.y, moves.z);
    for (const [name, v] of Object.entries({ dx: way.x / far, dy: way.y / far, dz: way.z / far, vx: moves.x, vy: moves.y, vz: moves.z, speed: speed * by, len: far / n * 0.52, ...size })) m.setFloat(`variable.${name}`, v);
    try { dim.spawnParticle(id, { x: from.x + way.x * k, y: from.y + way.y * k, z: from.z + way.z * k }, m); } catch { /* unloaded */ }
  };
  for (let i = 0; i < n; i++) draw("mcrpg:vine_rope", (i + 0.5) / n, { size: 0.13 + 0.02 * far * (i + 0.5) / n, leaf: i % 2 });
  draw("mcrpg:vine_rope_hook", Math.max(0, 1 - 0.35 / far), { size: 0.4 + far * 0.015 });
}

/** 0.72.0: an iron chain from `from` to `to`, for a tenth of a second (Hook Chain, Chain Hook, Grapple Bolt, the Grapple). moves: as in rope(). Links get bigger far
 *  away, like the rope, and longer with it. */
export function chain(dim, from, to, moves = { x: 0, y: 0, z: 0 }) {
  const way = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z }, far = Math.hypot(way.x, way.y, way.z);
  if (far < 0.3) return;
  const thick = (k) => 0.11 + 0.016 * far * k, n = Math.max(1, Math.round(far / (4 * thick(0.5)))), speed = Math.hypot(moves.x, moves.y, moves.z);
  for (let i = 0; i < n; i++) {
    const m = new MolangVariableMap(), k = (i + 0.5) / n;
    for (const [name, v] of Object.entries({ dx: way.x / far, dy: way.y / far, dz: way.z / far, vx: moves.x, vy: moves.y, vz: moves.z, speed: speed * (1 - k), len: far / n * 0.5, size: thick(k) })) m.setFloat(`variable.${name}`, v);
    try { dim.spawnParticle("mcrpg:chain", { x: from.x + way.x * k, y: from.y + way.y * k, z: from.z + way.z * k }, m); } catch { /* unloaded */ }
  }
}

/** Play a sound with a little random pitch, so repeated casts don't sound identical. */
export function sound(dim, id, loc, o = {}) {
  if (!id) return;
  try { dim.playSound(id, loc, { pitch: (o.pitch ?? 1) * (0.9 + Math.random() * 0.2), volume: o.volume ?? 1 }); }
  catch { /* bad id */ }
}

/** Shake one player's camera a little (big hits). */
export function shake(player, intensity = 0.15, seconds = 0.15) {
  try { player.runCommand(`camerashake add @s ${intensity} ${seconds} positional`); } catch { /* not allowed */ }
}
