// Old Strawjack's fight. mcrpg:state: 0 stands still, 1 hunts, 2 is a flock, 3 comes back together, 4 throws, 5 spins, 6 sends crows, 7 slams, 8 hits up close.
// Runs only while a Strawjack is loaded: one look every 5 ticks per Strawjack. Everything he does is a list of steps on a timer that stops when he dies.
import { EntityDamageCause, GameMode, system, world } from "@minecraft/server";
import { refuse } from "../engine/refuse.js";
/** @typedef {import("@minecraft/server").Entity} Entity */
/** @typedef {import("@minecraft/server").Player} Player */
/** @typedef {import("@minecraft/server").Vector3} Vector3 */
/** @typedef {import("@minecraft/server").VectorXZ} VectorXZ */
/** @typedef {[number, () => void]} Step */
/** @typedef {{seen:Set<string>, next:number, hit:number, last:string, busy:boolean, lonely:number, half:boolean, move:number, until:number, foe?:Entity}} Brain */

export const ID = "mcrpg:strawjack", FORK = "mcrpg:strawjack_fork", CROW = "mcrpg:strawjack_crow";
const T = 20;                                                    // ticks in a second
export const TUNE = { wakeRange: 9, seenRange: 20, sight: 28, giveUp: 40, giveUpAfter: 15 * T, pause: [60, 90], pauseOnFire: [32, 50], spin: 5, slam: 8, spinReach: 3.6, slamReach: 3.6, close: 3.1, closeReach: 3.6, closeHit: 6 };
/** @type {Map<string, Brain>} */
const brains = new Map();
/** @returns {Brain} */
const brainOf = (/** @type {Entity} */ e) => { let b = brains.get(e.id); if (!b) brains.set(e.id, b = { seen: new Set(), next: 0, hit: 0, last: "burst", busy: false, lonely: 0, half: false, move: 0, until: 0 }); return b; };
const flat = (/** @type {VectorXZ} */ a, /** @type {VectorXZ} */ b) => Math.hypot(a.x - b.x, a.z - b.z);
const state = (/** @type {Entity} */ e) => Number(e.getProperty("mcrpg:state"));
const health = (/** @type {Entity} */ e) => e.getComponent("minecraft:health");
const alive = (/** @type {Entity} */ e) => e.isValid && (health(e)?.currentValue ?? 0) > 0;
const burning = (/** @type {Entity} */ e) => !!e.getComponent("minecraft:onfire");
const fair = (/** @type {Player} */ p) => p.isValid && ![GameMode.Creative, GameMode.Spectator].includes(p.getGameMode());
const between = (/** @type {number[]} */ [a, b]) => a + Math.random() * (b - a);
export const sound = (/** @type {Entity} */ e, /** @type {string} */ id, pitch = 1, volume = 1, at = e.location) => { try { e.dimension.playSound(id, at, { pitch, volume }); } catch { /* chunk not loaded */ } };
export const puff = (/** @type {Entity} */ e, /** @type {string} */ id, up = 1.6, at = e.location) => { try { e.dimension.spawnParticle(id, { x: at.x, y: at.y + up, z: at.z }); } catch { /* chunk not loaded */ } };
const STRAW = "mcrpg:strawjack_straw", FEATHERS = "mcrpg:strawjack_feathers", DIRT = "mcrpg:strawjack_dirt";

/** Steps [seconds, what]: each runs only while he is alive, still in that state and still in the same move (an old timer must not end a new one). */
/** @param {Entity} e @param {number} wanted @param {Step[]} steps */
function play(e, wanted, steps) {
  const move = brainOf(e).move; brainOf(e).until = system.currentTick + Math.round(Math.max(...steps.map((s) => s[0])) * T) + T;
  for (const [s, fn] of steps) system.runTimeout(() => { if (alive(e) && state(e) === wanted && brains.get(e.id)?.move === move) fn(); }, Math.max(1, Math.round(s * T)));
}
/** @param {Entity} e @param {string} event @param {number} wanted @param {Step[]} steps @param {number} length */
function begin(e, event, wanted, steps, length) {
  const b = brainOf(e); b.busy = true; b.move++; e.triggerEvent(event);
  // the event sets the property at the end of this tick, so the steps start from the next one on
  play(e, wanted, length ? [...steps, [length, () => rest(e)]] : steps);
}
/** @param {Entity} e */
function rest(e) { const b = brainOf(e); b.busy = false; b.hit = system.currentTick + 10; b.next = system.currentTick + between(burning(e) ? TUNE.pauseOnFire : TUNE.pause); e.triggerEvent("mcrpg:hunt"); }

/** The nearest player who can fight. @param {Entity} e @returns {Player | undefined} */
const targetOf = (e) => e.dimension.getPlayers({ location: e.location, maxDistance: TUNE.sight, closest: 6 }).find(fair);
/** @param {Entity} e @param {VectorXZ} at */
function face(e, at) { const l = e.location; if (flat(l, at) > .1) e.setRotation({ x: 0, y: Math.atan2(-(at.x - l.x), at.z - l.z) * 180 / Math.PI }); }
/** Keep turning toward the target for the next `ticks`, then stop: from there on it can be dodged. @param {Entity} e @param {Entity} t @param {number} wanted @param {number} ticks */
function follow(e, t, wanted, ticks) { for (let i = 1; i <= ticks; i += 2) system.runTimeout(() => { if (alive(e) && t.isValid && state(e) === wanted) face(e, t.location); }, i); }
/** A point seen from him: right, up and ahead in blocks. @param {Entity} e @param {number} right @param {number} up @param {number} ahead @returns {Vector3} */
export function from(e, right, up, ahead) { const y = e.getRotation().y * Math.PI / 180, l = e.location, fx = -Math.sin(y), fz = Math.cos(y); return { x: l.x + fx * ahead - fz * right, y: l.y + up, z: l.z + fz * ahead + fx * right }; }
/** @param {Entity} e @param {number} reach @param {number} amount @param {number} push @param {number} up */
function hurtAround(e, reach, amount, push, up) {
  const at = e.location;
  for (const p of e.dimension.getPlayers({ location: at, maxDistance: reach + 1 })) {
    if (!fair(p) || flat(p.location, at) > reach || Math.abs(p.location.y - at.y) > 2.2) continue;
    if (!p.applyDamage(amount, { cause: EntityDamageCause.entityAttack, damagingEntity: e })) continue;
    const d = flat(p.location, at) || 1; try { p.applyKnockback({ x: (p.location.x - at.x) / d * push, z: (p.location.z - at.z) / d * push }, up); } catch { /* cannot be pushed */ }
  }
}
/** From his side (right, up, ahead) at t. Close up it starts nearer to him, or it would begin behind you and miss.
 *  @param {Entity} e @param {string} type @param {number[]} hand @param {Entity} t @param {number} speed */
export function shoot(e, type, [right, up, ahead], t, speed) {
  const start = from(e, right, up, t.isValid ? Math.min(ahead, Math.max(.3, flat(t.location, e.location) - 1)) : ahead);
  const goal = t.isValid ? t.getHeadLocation() : from(e, 0, 1.5, 10), d = { x: goal.x - start.x, y: goal.y - .3 - start.y, z: goal.z - start.z }, n = Math.hypot(d.x, d.y, d.z) || 1;
  const drop = type === FORK ? n / speed * .0125 : 0;           // aims a little higher the further away you are
  try { const s = e.dimension.spawnEntity(type, start), p = s.getComponent("minecraft:projectile"); if (p) { p.owner = e; p.shoot({ x: d.x / n * speed, y: d.y / n * speed + drop, z: d.z / n * speed }); } } catch (x) { console.warn(`[strawjack] ${type}: ${x}`); }
}
/** Where he can stand at x, z: seen from `eye` at head height, ground below it, and room for him (2.95 high, 1 wide). Rays pass through grass and flowers.
 *  @param {import("@minecraft/server").Dimension} dim @param {Vector3} eye @param {number} x @param {number} z @returns {Vector3 | undefined} */
export function landing(dim, eye, x, z) {
  /** @param {Vector3} from @param {Vector3} dir @param {number} far */
  const wall = (from, dir, far) => dim.getBlockFromRay(from, dir, { maxDistance: far, includePassableBlocks: false, includeLiquidBlocks: false });
  try {
    const way = { x: x - eye.x, y: 0, z: z - eye.z }, far = Math.hypot(way.x, way.z), at = { x, y: eye.y, z };
    if (far > .1 && wall(eye, { x: way.x / far, y: 0, z: way.z / far }, far + .5)) return undefined;
    const floor = wall(at, { x: 0, y: -1, z: 0 }, 7); if (!floor) return undefined;
    // the top of that block: 1 for a whole one, .5 for a slab. The game may say 0, 1 or .9999 for a whole one, and a hair too low is stuck in the ground
    const top = floor.faceLocation.y - Math.floor(floor.faceLocation.y), y = floor.block.location.y + (top < .06 ? 1 : Math.ceil(top * 16 - .05) / 16);
    if (wall(at, { x: 0, y: 1, z: 0 }, y + 2.97 - eye.y)) return undefined;
    for (const up of [.15, 1.15, 2.15, 2.85]) for (let a = 0; a < 8; a++) if (wall({ x, y: y + up, z }, { x: Math.cos(a * Math.PI / 4), y: 0, z: Math.sin(a * Math.PI / 4) }, a % 2 ? .72 : .52)) return undefined;
    return { x, y: y + .1, z };                                  // a little above it: he drops the rest
  } catch { return undefined; }                                  // chunk not loaded
}
/** @param {Player} t */
const eyeOf = (t) => ({ ...t.location, y: t.location.y + 1.5 });
/** Behind you; if there is no room, beside you. @param {Entity} e @param {Player} t */
function behind(e, t) {
  if (!t.isValid || t.dimension.id !== e.dimension.id || flat(t.location, e.location) > TUNE.giveUp) return;
  const v = t.getViewDirection();
  for (const turn of [0, .7, -.7, 1.5, -1.5]) {
    const a = Math.atan2(-v.z, -v.x) + turn, s = landing(e.dimension, eyeOf(t), t.location.x + Math.cos(a) * 3, t.location.z + Math.sin(a) * 3);
    if (s) return e.teleport(s, { facingLocation: t.location });
  }
}

// ---- his moves
/** @type {Record<string, (e: Entity, t: Player) => void>} */
export const MOVES = {
  throw: (e, t) => { follow(e, t, 4, 14); begin(e, "mcrpg:throw", 4, [[.1, () => sound(e, "mob.creaking.twitch", .7)], [.8, () => { shoot(e, FORK, [.9, 2.7, 1.7], t, 1.35); sound(e, "item.trident.throw", .75, 1.2); }], [1.3, () => sound(e, "mob.parrot.fly", .6)], [1.92, () => sound(e, "item.trident.return", .8)]], 2.4); },
  burst: (e, t) => {
    begin(e, "mcrpg:burst", 2, [[.05, () => { sound(e, "mob.parrot.hurt", .5, 1.4); sound(e, "mob.bat.takeoff", .6); puff(e, STRAW); puff(e, FEATHERS, 2); }], [.9, () => sound(e, "mob.parrot.idle", .45, 1.2)], [1.3, () => behind(e, t)], [2, () => {
      const v = t.isValid ? t.getViewDirection() : undefined;    // you turned round to look for him: he goes behind you again
      if (v && (e.location.x - t.location.x) * v.x + (e.location.z - t.location.z) * v.z > 0) behind(e, t);
      e.triggerEvent("mcrpg:gather"); if (t.isValid) face(e, t.location); sound(e, "mob.phantom.swoop", .7); puff(e, FEATHERS, 2); follow(e, t, 3, 20); play(e, 3, [[.8, () => { sound(e, "mob.armor_stand.hit", .7); puff(e, STRAW, 2.6); }], [1.2, () => { rest(e); brainOf(e).next = system.currentTick + 34; }]]);
    }]], 0);
  },
  spin: (e, t) => {
    const hit = () => { hurtAround(e, TUNE.spinReach, TUNE.spin, 1.3, .35); sound(e, "mob.breeze.whirl", .8, .8); puff(e, STRAW, .8); };
    follow(e, t, 5, 8); begin(e, "mcrpg:spin", 5, [[.05, () => sound(e, "mob.creaking.activate", .8)], [.5, hit], [.785, hit], [1.07, hit], [1.355, hit], [1.6, () => sound(e, "mob.creaking.twitch", 1.2)]], 2);
  },
  crows: (e, t) => {
    /** @param {number} s @param {number} side @returns {Step} */
    const send = (s, side) => [s, () => { shoot(e, CROW, [side, 2, 1.1], t, .95); sound(e, "mob.parrot.hurt", .6 + side * .2, 1.3); puff(e, FEATHERS, 2); }];
    follow(e, t, 6, 26); begin(e, "mcrpg:crows", 6, [[.1, () => sound(e, "mob.parrot.idle", .5, 1.3)], send(.6, 0), send(.95, -.3), send(1.3, .3)], 2.2);
  },
  slam: (e, t) => {
    /** @type {Vector3 | undefined} */ let goal; let start = { ...e.location }; follow(e, t, 7, 12);
    /** @type {Step[]} */ const fly = []; for (let i = 0; i <= 9; i++) fly.push([.45 + i * .05, () => {                               // he looks where you are when he jumps; from then on the place is fixed
      if (!goal) { start = { ...e.location }; if (!t.isValid) goal = start; }
      if (goal === undefined) { const d = flat(t.location, start), k = Math.min(1, 9 / (d || 1), Math.max(0, d - .6) / (d || 1)); goal = landing(e.dimension, eyeOf(t), start.x + (t.location.x - start.x) * k, start.z + (t.location.z - start.z) * k) ?? start; }
      const u = i / 9; e.teleport({ x: start.x + (goal.x - start.x) * u, y: start.y + (goal.y - start.y) * u, z: start.z + (goal.z - start.z) * u });
    }]);
    begin(e, "mcrpg:slam", 7, [[.1, () => sound(e, "mob.creaking.activate", .6)], [.36, () => { sound(e, "mob.phantom.swoop", .6, 1.3); puff(e, DIRT, .3); }], ...fly, [.97, () => { hurtAround(e, TUNE.slamReach, TUNE.slam, 1.6, .5); sound(e, "mace.heavy_smash_ground", .9, 1.2); for (let a = 0; a < 6; a++) { const l = e.location; puff(e, DIRT, .2, { x: l.x + Math.cos(a) * 2, y: l.y, z: l.z + Math.sin(a) * 2 }); } puff(e, STRAW, .8); }], [1.5, () => sound(e, "dig.grass", .7)]], 1.9);
  },
};
/** His close hit: he turns with you until he strikes, and tries again for a moment if the game still protects you from the last hit. @param {Entity} e @param {Entity} t */
export function stab(e, t) {
  let done = false; follow(e, t, 8, 8);
  const strike = () => {
    if (done || !t.isValid || t.dimension.id !== e.dimension.id) return;
    const l = e.location, p = t.location, d = flat(l, p), y = e.getRotation().y * Math.PI / 180, ahead = (-Math.sin(y) * (p.x - l.x) + Math.cos(y) * (p.z - l.z)) / (d || 1);
    if (d > TUNE.closeReach || Math.abs(p.y - l.y) > 2.6 || d > 1.2 && ahead < .3) return;
    done = t.applyDamage(TUNE.closeHit, { cause: EntityDamageCause.entityAttack, damagingEntity: e }); if (!done) return;
    sound(e, "item.trident.hit", .9); try { t.applyKnockback({ x: (p.x - l.x) / (d || 1) * .7, z: (p.z - l.z) / (d || 1) * .7 }, .3); } catch { /* cannot be pushed */ }
  };
  begin(e, "mcrpg:stab", 8, [[.1, () => sound(e, "mob.creaking.twitch", 1.1, .7)], [.4, () => sound(e, "item.trident.throw", 1.2, .6)], ...[.45, .5, .55, .6, .65, .7].map((s) => /** @type {Step} */ ([s, strike])), [1.1, () => { const b = brainOf(e); b.busy = false; b.hit = system.currentTick + 8; e.triggerEvent("mcrpg:hunt"); }]], 0);
}
/** Which move fits. Below half health he knows three more. Never the same twice in a row; the first one is always the throw. @param {number} distance @param {boolean} half @param {string} last */
export function choose(distance, half, last, roll = Math.random()) {
  /** @type {Record<string, number>} */
  const w = distance > 5.5 ? { throw: 4, burst: 2, ...(half ? { crows: 3, slam: distance < 11 ? 3 : 1 } : {}) } : { throw: half ? 2 : 3, burst: 2, ...(half ? { spin: 4, slam: 2, crows: 1 } : {}) };
  const list = Object.entries(w).filter(([k]) => k !== last);
  let r = roll * list.reduce((n, [, v]) => n + v, 0); for (const [k, v] of list) if ((r -= v) < 0) return k; return list[list.length - 1][0];
}

/** @param {Entity} e @param {Entity} [t] */
export function wake(e, t) {
  const b = brainOf(e); if (state(e) !== 0 || b.busy) return;
  b.busy = true; b.move++; e.triggerEvent("mcrpg:wake"); sound(e, "mob.creaking.activate", .6, 1.3);
  play(e, 1, [[.36, () => sound(e, "mob.armor_stand.break", .7)], [.6, () => sound(e, "mob.parrot.idle", .5, 1.3)], [.8, () => sound(e, "dig.grass", .6, 1.3)], [1.0, () => { sound(e, "block.scaffolding.break", .6, 1.4); puff(e, DIRT, .3); }], [1.18, () => { sound(e, "dig.wood", .6, 1.5); puff(e, DIRT, .2); }], [1.5, () => { rest(e); if (t?.isValid) face(e, t.location); }]]);
}
/** One look around, every 5 ticks. @param {Entity} e */
export function think(e) {
  const b = brainOf(e), s = state(e), now = system.currentTick;
  if (s === 0) {
    for (const p of e.dimension.getPlayers({ location: e.location, maxDistance: TUNE.seenRange })) {
      if (!fair(p)) continue;
      const v = p.getViewDirection(), dx = e.location.x - p.location.x, dz = e.location.z - p.location.z, d = Math.hypot(dx, dz) || 1, looks = (v.x * dx + v.z * dz) / d / (Math.hypot(v.x, v.z) || 1);
      if (looks > .6) b.seen.add(p.id);                          // you saw a scarecrow
      else if (looks < -.1 && b.seen.has(p.id) && d < TUNE.wakeRange) return wake(e, p);      // and turned your back on it
    }
    return;
  }
  if (b.busy) { if (now > b.until) rest(e); return; }          // never stuck in a move
  if (s !== 1) return rest(e);                                   // the world was closed in the middle of a move
  const t = targetOf(e), foe = t ?? b.foe;
  if (foe?.isValid && now >= b.hit && (!t || now < b.next) && foe.dimension.id === e.dimension.id && flat(foe.location, e.location) < TUNE.close && Math.abs(foe.location.y - e.location.y) < 2.6 && (health(foe)?.currentValue ?? 0) > 0) return stab(e, foe);
  if (!t) { if ((b.lonely += 5) >= TUNE.giveUpAfter) { brains.delete(e.id); e.triggerEvent("mcrpg:still"); health(e)?.resetToMaxValue(); } return; }
  b.lonely = 0; const h = health(e);
  if (h && !b.half && h.currentValue <= h.effectiveMax / 2) { b.half = true; b.next = Math.min(b.next, now + 5); sound(e, "mob.parrot.death", .4, 1.6); puff(e, FEATHERS, 2.2); puff(e, STRAW); }
  if (burning(e)) try { e.addEffect("speed", 15, { amplifier: 1, showParticles: false }); } catch { /* immune */ }
  if (now < b.next) return;
  const move = choose(flat(t.location, e.location), b.half, b.last);
  b.last = move; MOVES[move](e, t);
}

// ---- only while there is one
/** @type {Set<Entity>} */ export const here = new Set(); 
/** @type {number | undefined} */
let loop;
function add(/** @type {Entity} */ e) { if (e?.typeId !== ID) return; here.add(e); loop ??= system.runInterval(tick, 5); }
function tick() {
  for (const e of here) { if (!e.isValid) { here.delete(e); continue; } try { if (alive(e)) think(e); } catch (x) { console.warn(`[strawjack] ${x}`); } }
  if (!here.size && loop !== undefined) { system.clearRun(loop); loop = undefined; }
}
world.afterEvents.entitySpawn.subscribe(({ entity }) => add(entity));
world.afterEvents.entityLoad.subscribe(({ entity }) => add(entity));
world.afterEvents.worldLoad.subscribe(() => { for (const d of ["overworld", "nether", "the_end"]) for (const e of world.getDimension(d).getEntities({ type: ID })) add(e); });
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => { brains.delete(removedEntityId); });
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource }) => { if (hurtEntity?.typeId !== ID) return; const p = damageSource.damagingEntity; const b = brainOf(hurtEntity); b.lonely = 0; if (p?.isValid && p.typeId !== "minecraft:player" && p.id !== hurtEntity.id) b.foe = p; if (state(hurtEntity) === 0) wake(hurtEntity, p); puff(hurtEntity, STRAW, 1.8); });
world.afterEvents.entityDie.subscribe(({ deadEntity: e }) => { if (e?.typeId !== ID) return; sound(e, "mob.parrot.death", .5, 1.6); sound(e, "mob.armor_stand.break", .6, 1.4); puff(e, FEATHERS, 2); puff(e, STRAW); });

// ---- calling him: a pumpkin on a hay bale, at night, with room above it
const PUMPKINS = new Set(["minecraft:pumpkin", "minecraft:carved_pumpkin", "minecraft:lit_pumpkin"]);
/** Nothing comes: the hay only rustles. @param {Player} player @param {import("@minecraft/server").Block} block */
function sleepy(player, block) { const at = block.center(); try { block.dimension.playSound("dig.grass", at, { pitch: .6 }); block.dimension.spawnParticle(STRAW, at); } catch { /* chunk not loaded */ } refuse(player, "no", at); }
export const isNight = (/** @type {number} */ time) => time >= 13000 && time <= 23000;
world.afterEvents.playerPlaceBlock.subscribe(({ block, dimension, player }) => {
  if (!PUMPKINS.has(block.typeId) || block.below()?.typeId !== "minecraft:hay_block" || dimension.id !== "minecraft:overworld") return;
  if (!isNight(world.getTimeOfDay())) return sleepy(player, block);
  const [there] = dimension.getEntities({ type: ID, location: block.location, maxDistance: 64 }); if (there) { sleepy(player, block); return sound(there, "mob.parrot.idle", .4, 1.5); }   // he caws where he is
  const under = block.below(), at = under?.bottomCenter(); if (!under || !at) return;
  const over = [2, 3, 4].find((k) => !under.above(k)?.isAir); if (over) return refuse(player, "no", under.above(over)?.center());   // a puff at what is in his way
  block.setType("minecraft:air"); under.setType("minecraft:air");
  const e = dimension.spawnEntity(ID, at); face(e, player.location); puff(e, STRAW); puff(e, DIRT, .3); sound(e, "mob.parrot.idle", .4, 1.5);
  system.runTimeout(() => { if (alive(e)) wake(e, player); }, 30);
});
export const __test = { brains };
