// Wild crows. On the ground the game moves them (walking, pecking); in the air this script does, because the game's own flying mobs hop from landing to landing.
// What they do: flee, wander, gather round a sleeping Strawjack, remember who feeds them and bring gifts, warn of monsters, steal shiny things, circle over the place where you died.
// Work: one look every 4 ticks for the ones on the ground, every tick only for the ones in the air, nothing while no crow is loaded (but a glance every 2 seconds while somebody's death is remembered).
//
// Who calls what, and when:
//   a crow appears or is loaded        -> add -> land
//   every tick (tick)                  -> fly, for each crow in the air -> findSpot -> spotAt, when it wants to come down -> land -> arrive (steals, gives)
//   every 4 ticks (watch)              -> scaredOf, for each crow on the ground
//   once a second per crow (watch)     -> cats and foxes, Strawjack awake, monsterNear, shinyNear
//   when it is bored (watch)           -> decide: to Strawjack, a gift, to a friend, or just away
//   any of these can end in            -> takeOff
//   a crow is hurt                     -> dropLoot, setTrust false, takeOff       a crow dies -> dropLoot
//   you use seeds on a crow            -> feed -> setTrust, if you are lucky
//   a player dies                      -> the place is remembered; every 2 seconds vigil -> takeOff in a ring
import { EquipmentSlot, GameMode, ItemStack, Player, system, world } from "@minecraft/server";
import { here as scarecrows } from "./strawjack.js";
/** @typedef {import("@minecraft/server").Entity} Entity */
/** @typedef {import("@minecraft/server").Dimension} Dimension */
/** @typedef {import("@minecraft/server").Vector3} Vector3 */
/** @typedef {import("@minecraft/server").VectorXZ} VectorXZ */
/** @typedef {{at:VectorXZ, near:number, then:"visit"|"gift"|"steal"|"sit", who?:Entity}} Goal */
/** @typedef {{phase:"cruise"|"down"|"ring", v:Vector3, yaw:number, left:number, height:number, curve:number, since:number, hurry:number, floor:number, blocked:boolean, tries:number, home:Vector3, blind:number, spot?:Vector3, goal?:Goal, ring?:Death}} Flight */
/** @typedef {{bored:number, warned:number, trust:Record<string, number>, loot:string}} Mind */
/** @typedef {{x:number, y:number, z:number, until:number}} Death */

export const CROW = "mcrpg:crow", DAY = 24000;
// ---- the numbers to play with: blocks, blocks per tick, ticks (20 are one second)
export const FLY = { speed: .42, hurry: .55, far: [12, 20], bored: [7, 14], height: [5, 8], run: 5, walk: 2.5, sneak: .8, friends: 9, wait: [160, 420], longest: 900 };
export const LIFE = { likesYou: 1 / 3, remember: 3 * DAY, hoard: DAY, giftEvery: [12000, 24000], strawjack: 48, flock: 5, sit: [500, 1100], monster: 9, warnEvery: 1200, shiny: 10, lies: 100, graveSafe: 12, ring: 7, ringUp: 13, ringFor: DAY, ringSeen: 64, ringCrows: 3 };
export const SEEDS = new Set(["minecraft:wheat_seeds", "minecraft:beetroot_seeds", "minecraft:melon_seeds", "minecraft:pumpkin_seeds"]);
export const SHINY = new Set(["gold_nugget", "gold_ingot", "raw_gold", "iron_nugget", "diamond", "emerald", "amethyst_shard", "lapis_lazuli", "prismarine_crystals", "copper_nugget"].map((n) => `minecraft:${n}`));
export const GIFTS = [["minecraft:feather", 45], ["minecraft:gold_nugget", 25], ["minecraft:iron_nugget", 14], ["minecraft:amethyst_shard", 10], ["minecraft:emerald", 6], ["mcrpg:parchment", 5]];
const FOES = ["minecraft:cat", "minecraft:ocelot", "minecraft:fox", "minecraft:wolf"];

/** @type {Map<Entity, Mind>} */ const minds = new Map();      // trust: which player it remembers, and when they last fed it
/** @type {Set<Entity>} */ const ground = new Set();
/** @type {Map<Entity, Flight>} */ const air = new Map();
const pick = (/** @type {number[]} */ [a, b]) => a + Math.random() * (b - a);
const away = (/** @type {VectorXZ} */ a, /** @type {VectorXZ} */ b) => Math.hypot(a.x - b.x, a.z - b.z);
const turn = (/** @type {number} */ a) => Math.atan2(Math.sin(a), Math.cos(a));
const hop = (/** @type {number} */ x, /** @type {number} */ to, /** @type {number} */ step) => x + Math.max(-step, Math.min(step, to - x));
const sound = (/** @type {Entity} */ e, /** @type {string} */ id, pitch = 1, volume = 1) => { try { e.dimension.playSound(id, e.location, { pitch, volume }); } catch { /* chunk not loaded */ } };
const isDay = () => { const t = world.getTimeOfDay(); return t < 12800 || t > 23200; };
const SOLID = { includePassableBlocks: false, includeLiquidBlocks: true };

/** What it remembers; kept on the crow itself, so it survives closing the world. @param {Entity} e @returns {Mind} */
function mindOf(e) {
  let m = minds.get(e); if (m) return m;
  /** @type {Record<string, number>} */ let trust = {}; try { trust = JSON.parse(String(e.getDynamicProperty("mcrpg:trust") ?? "{}")); } catch { /* damaged: starts again */ }
  minds.set(e, m = { bored: system.currentTick + pick(FLY.wait), warned: -1e9, trust, loot: String(e.getDynamicProperty("mcrpg:loot") ?? "") }); return m;
}
const likes = (/** @type {Entity} */ e, /** @type {Entity} */ p) => !!mindOf(e).trust[p.id];
/** @param {Entity} e @param {Entity} p @param {boolean} yes */
function setTrust(e, p, yes) {
  const m = mindOf(e); if (yes) m.trust[p.id] = world.getAbsoluteTime(); else delete m.trust[p.id];
  e.setDynamicProperty("mcrpg:trust", JSON.stringify(m.trust)); keep(e);
}
/** What it carries in its bill, "" for nothing. @param {Entity} e @param {string} id */
function setLoot(e, id) { mindOf(e).loot = id; e.setDynamicProperty("mcrpg:loot", id || undefined); e.setDynamicProperty("mcrpg:loot_at", id ? world.getAbsoluteTime() : undefined); e.setProperty("mcrpg:carry", !!id); keep(e); }
/** Despawning: a wild one goes like any animal far from players. One with a name tag stays for good; one that remembers somebody, carries loot or circles over a grave stays for as long as it does. @param {Entity} e */
function keep(e) { const m = mindOf(e); e.triggerEvent(e.nameTag || m.loot || Object.keys(m.trust).length ? "mcrpg:stay" : "mcrpg:wild"); }
/** @param {Entity} e */
function dropLoot(e) { const id = minds.get(e)?.loot; if (!id) return; try { e.dimension.spawnItem(new ItemStack(id), e.location); } catch { /* chunk not loaded */ } mindOf(e).loot = ""; try { setLoot(e, ""); } catch { /* it is dead */ } }

/** The reasons to stay run out: a friend who has not fed it for 3 days is forgotten, loot is dropped after a day. @param {Entity} e */
function forget(e) {
  const m = mindOf(e), now = world.getAbsoluteTime(); let gone = false;
  for (const [id, fedAt] of Object.entries(m.trust)) if (now - fedAt > LIFE.remember) { delete m.trust[id]; gone = true; }
  if (gone) { e.setDynamicProperty("mcrpg:trust", JSON.stringify(m.trust)); keep(e); }
  if (m.loot && now - Number(e.getDynamicProperty("mcrpg:loot_at") ?? now) > LIFE.hoard) dropLoot(e);
}

// ---- fear
/** Whoever scares it at this place; a friend never does. @param {Entity} e @param {Vector3} at @param {number} [extra] @returns {Entity | undefined} */
function scaredOf(e, at, extra = 0) {
  for (const p of e.dimension.getPlayers({ location: at, maxDistance: FLY.run + extra })) {
    if (p.getGameMode() !== GameMode.Spectator && !likes(e, p) && away(p.location, at) < (p.isSneaking ? FLY.sneak : p.isSprinting ? FLY.run : FLY.walk) + extra) return p;
  }
  return undefined;
}
/** A monster on the surface that it can see. @param {Entity} e */
function monsterNear(e) {
  const l = { ...e.location, y: e.location.y + .5 };
  return e.dimension.getEntities({ location: l, maxDistance: LIFE.monster, families: ["monster"], excludeTypes: ["mcrpg:strawjack"] }).find((m) => {
    const d = { x: m.location.x - l.x, y: m.location.y + 1 - l.y, z: m.location.z - l.z }, n = Math.hypot(d.x, d.y, d.z);
    return Math.abs(d.y) < 5 && (n < 1 || !e.dimension.getBlockFromRay(l, { x: d.x / n, y: d.y / n, z: d.z / n }, { ...SOLID, maxDistance: Math.max(.5, n - .6) }));
  });
}

// ---- flying
/** Up and away. from: what it flees; alarm: it calls, and its friends go too; goal: where it wants to go. @param {Entity} e @param {{from?:VectorXZ, alarm?:boolean, goal?:Goal, ring?:Death}} [why] */
export function takeOff(e, { from, alarm, goal, ring } = {}) {
  if (!e.isValid || air.has(e)) return;
  const l = e.location, to = goal?.at ?? ring, yaw = (from ? Math.atan2(l.z - from.z, l.x - from.x) : to ? Math.atan2(to.z - l.z, to.x - l.x) : Math.random() * 6.283) + (to ? 0 : (Math.random() - .5) * 1.1);
  ground.delete(e); mindOf(e);
  air.set(e, { phase: ring ? "ring" : "cruise", v: { x: Math.cos(yaw) * .12, y: .3, z: Math.sin(yaw) * .12 }, yaw, left: pick(from ? FLY.far : FLY.bored), height: goal && away(l, goal.at) < 16 ? 4 : pick(FLY.height), curve: (Math.random() - .5) * .03, since: system.currentTick, hurry: from ? 40 : 0, floor: l.y, blocked: false, tries: 0, home: { ...l }, blind: 0, goal, ring });
  e.triggerEvent("mcrpg:take_off"); start(); sound(e, "mob.parrot.fly", .7, .8); if (!alarm) return;
  sound(e, "mcrpg.crow.caw");
  for (const f of e.dimension.getEntities({ type: CROW, location: l, maxDistance: FLY.friends })) if (f.id !== e.id) system.runTimeout(() => takeOff(f, { from }), 2 + Math.floor(Math.random() * 12));
}
/** @param {Entity} e */
function land(e) {
  const goal = air.get(e)?.goal; air.delete(e); if (!e.isValid) return;
  forget(e); keep(e);
  ground.add(e); mindOf(e).bored = system.currentTick + pick(goal?.then === "sit" ? LIFE.sit : FLY.wait); e.triggerEvent("mcrpg:land"); start(); if (goal) arrive(e, goal);
}
/** Can it come down there? Firm, dry, nothing in the way, and nobody it is afraid of. @param {Entity} e @param {number} x @param {number} z @param {number} shy @returns {Vector3 | undefined} */
function spotAt(e, x, z, shy) {
  const l = e.location, hit = e.dimension.getBlockFromRay({ x, y: l.y + 2, z }, { x: 0, y: -1, z: 0 }, { ...SOLID, maxDistance: 40 }); if (!hit || hit.block.isLiquid) return undefined;
  const top = hit.faceLocation.y - Math.floor(hit.faceLocation.y), spot = { x, y: hit.block.location.y + (top < .06 ? 1 : top) + .1, z }, d = { x: x - l.x, y: spot.y + .4 - l.y, z: z - l.z }, n = Math.hypot(d.x, d.y, d.z);
  if (scaredOf(e, spot, shy) || n > 1 && e.dimension.getBlockFromRay(l, { x: d.x / n, y: d.y / n, z: d.z / n }, { ...SOLID, maxDistance: Math.max(.2, n - .8) })) return undefined;
  return spot;
}
/** @param {Entity} e @param {Flight} f */
function findSpot(e, f) {
  if (f.goal) { for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, r = f.goal.near ? pick([f.goal.near, f.goal.near + 2.5]) : 0, s = spotAt(e, f.goal.at.x + Math.cos(a) * r, f.goal.at.z + Math.sin(a) * r, 0); if (s) return s; } return undefined; }
  const l = e.location, far = Math.max(9, (l.y - f.floor) * 1.5);
  for (const a of [0, .5, -.5, 1, -1]) { const s = spotAt(e, l.x + Math.cos(f.yaw + a) * far, l.z + Math.sin(f.yaw + a) * far, 3); if (s) return s; }
  return undefined;
}
/** One tick of flight. @param {Entity} e @param {Flight} f */
export function fly(e, f) {
  const now = system.currentTick, l = e.location, age = now - f.since, open = now > f.blind; let want;
  if (age > FLY.longest && !f.ring) return land(e);
  if (age > 6 && age % 4 === 0 && open) {                        // looks down and ahead
    const down = e.dimension.getBlockFromRay(l, { x: 0, y: -1, z: 0 }, { ...SOLID, maxDistance: 40 }), sp = Math.hypot(f.v.x, f.v.z) || 1;
    f.floor = down ? down.block.location.y + 1 : l.y - 20; f.blocked = !!e.dimension.getBlockFromRay(l, { x: f.v.x / sp, y: 0, z: f.v.z / sp }, { ...SOLID, maxDistance: 6 });
  }
  if (f.phase === "down" && f.spot) {
    const d = { x: f.spot.x - l.x, y: f.spot.y - l.y, z: f.spot.z - l.z }, n = Math.hypot(d.x, d.y, d.z);
    if (n < .55 || e.isOnGround && age > 20) return land(e);
    if (n > 3 && age % 5 === 0 && scaredOf(e, f.spot, 1) || f.tries++ > 140) { f.phase = "cruise"; f.goal = undefined; f.left = 14; f.hurry = 20; f.tries = 0; return; }
    const s = Math.max(.13, Math.min(FLY.speed * .9, n * .055)); want = { x: d.x / n * s, y: d.y / n * s, z: d.z / n * s };
    f.yaw += turn(Math.atan2(d.z, d.x) - f.yaw) * .2;
  } else {
    let height = f.height, base = f.floor, s = f.hurry-- > 0 ? FLY.hurry : FLY.speed;
    if (f.ring) {                                                // round and round: along the circle, and gently back onto it
      const d = away(l, f.ring), a = Math.atan2(l.z - f.ring.z, l.x - f.ring.x), to = d > LIFE.ring * 2.5 ? a + Math.PI : a + Math.PI / 2 + Math.max(-.9, Math.min(.9, (d - LIFE.ring) * .25));
      f.yaw = turn(f.yaw + hop(0, turn(to - f.yaw), .09)); height = LIFE.ringUp; base = Math.max(f.floor, f.ring.y); s = d > LIFE.ring * 2.5 ? s : FLY.speed * .7;
    } else if (f.goal && age > 8) f.yaw = turn(f.yaw + hop(0, turn(Math.atan2(f.goal.at.z - l.z, f.goal.at.x - l.x) - f.yaw), .1));
    else f.yaw = turn(f.yaw + f.curve);
    if (f.blocked) f.yaw = turn(f.yaw + (f.curve < 0 ? -.13 : .13)); f.left -= Math.hypot(f.v.x, f.v.z);
    want = { x: Math.cos(f.yaw) * s, y: f.blocked ? .3 : Math.max(-.12, Math.min(.27, (height - (l.y - base)) * .07)), z: Math.sin(f.yaw) * s };
    if (!f.ring && open && age > 12 && age % 6 === 0 && (f.goal ? away(l, f.goal.at) < Math.max(7, (l.y - f.floor) * 1.5) : f.left <= 0)) { const spot = findSpot(e, f); if (spot) { f.spot = spot; f.phase = "down"; f.tries = 0; } }
    if (f.goal && age > 500) f.goal = undefined;                 // cannot get there
  }
  f.v = { x: hop(f.v.x, want.x, .045), y: hop(f.v.y, want.y, .035), z: hop(f.v.z, want.z, .045) };      // never a sudden change
  const v = e.getVelocity(); e.applyImpulse({ x: f.v.x - v.x, y: f.v.y - v.y, z: f.v.z - v.z });
  e.setRotation({ x: 0, y: Math.atan2(-f.v.x, f.v.z) * 180 / Math.PI });
}

// ---- what it wants
/** It has arrived. @param {Entity} e @param {Goal} g */
function arrive(e, g) {
  const m = mindOf(e);
  if (g.then === "steal" && g.who?.isValid && !m.loot && away(g.who.location, e.location) < 2) {
    const s = g.who.getComponent("minecraft:item")?.itemStack; if (!s || !SHINY.has(s.typeId)) return;
    const at = g.who.location, dim = e.dimension; g.who.remove(); if (s.amount > 1) { s.amount--; dim.spawnItem(s, at); }      // one piece only, the rest stays
    setLoot(e, s.typeId); sound(e, "random.pop", 1.3); system.runTimeout(() => takeOff(e, { from: { x: at.x + Math.random() - .5, z: at.z + Math.random() - .5 } }), 12);
  } else if (g.then === "gift" && g.who?.isValid && away(g.who.location, e.location) < 9) {
    let r = Math.random() * GIFTS.reduce((n, q) => n + Number(q[1]), 0), id = m.loot; if (!id) for (const [k, w] of GIFTS) if ((r -= Number(w)) < 0) { id = String(k); break; }
    const l = e.location, p = g.who.location, n = away(p, l) || 1, item = e.dimension.spawnItem(new ItemStack(id || "minecraft:feather"), { x: l.x, y: l.y + .5, z: l.z }); item.applyImpulse({ x: (p.x - l.x) / n * .12, y: .12, z: (p.z - l.z) / n * .12 }); item.addTag("mcrpg:gift");      // so that no crow steals it back
    if (m.loot) setLoot(e, ""); e.setDynamicProperty("mcrpg:gift", world.getAbsoluteTime() + pick(LIFE.giftEvery)); sound(e, "mcrpg.crow.caw", 1.15); puffs(e);
  }
}
/** As when taming: hearts for yes, smoke for no. */
const puffs = (/** @type {Entity} */ e, yes = true) => { for (let i = 0; i < 7; i++) try { const l = e.location; e.dimension.spawnParticle(yes ? "minecraft:heart_particle" : "minecraft:basic_smoke_particle", { x: l.x + Math.random() - .5, y: l.y + .6 + Math.random() * .4, z: l.z + Math.random() - .5 }); } catch { /* chunk not loaded */ } };
/** Bored: what now? @param {Entity} e @param {Mind} m */
function decide(e, m) {
  forget(e);
  const l = e.location, day = isDay();
  const jack = [...scarecrows].find((s) => s.isValid && s.dimension.id === e.dimension.id && s.getProperty("mcrpg:state") === 0 && away(s.location, l) < LIFE.strawjack);      // they sit with him at night as well: a sign that he is near
  if (jack && away(jack.location, l) > 7 && Math.random() < .75 && e.dimension.getEntities({ type: CROW, location: jack.location, maxDistance: 8 }).length + [...air.values()].filter((f) => f.goal?.then === "sit").length < LIFE.flock) return takeOff(e, { goal: { at: { ...jack.location }, near: 2, then: "sit" } });
  if (jack && away(jack.location, l) <= 7 && Math.random() < .6) { m.bored = system.currentTick + pick(LIFE.sit); return; }
  if (!day || !e.isOnGround) { m.bored = system.currentTick + pick(FLY.wait); return; }
  const friend = e.dimension.getPlayers({ location: l, maxDistance: 48 }).find((p) => likes(e, p));
  if (friend && (m.loot || world.getAbsoluteTime() >= Number(e.getDynamicProperty("mcrpg:gift") ?? 0))) return takeOff(e, { goal: { at: { ...friend.location }, near: 1.5, then: "gift", who: friend } });
  if (friend && away(friend.location, l) > 12 && Math.random() < .5) return takeOff(e, { goal: { at: { ...friend.location }, near: 3, then: "visit" } });
  takeOff(e);
}
/** Something shiny on the ground, long enough to be forgotten, and not where somebody died. @param {Entity} e */
function shinyNear(e) {
  return e.dimension.getEntities({ type: "minecraft:item", location: e.location, maxDistance: LIFE.shiny, excludeTags: ["mcrpg:gift"] }).find((i) => {
    const seen = lying.get(i.id); if (seen === undefined) { lying.set(i.id, system.currentTick); return false; }
    if (system.currentTick - seen < LIFE.lies) return false;
    const s = i.getComponent("minecraft:item")?.itemStack; return !!s && SHINY.has(s.typeId) && !s.nameTag && !s.getLore().length && ![...deaths.values()].some((d) => away(d, i.location) < LIFE.graveSafe);
  });
}
/** @type {Map<string, number>} when an item was first seen */ const lying = new Map();

// ---- circling over the place where you died (overworld; your last death only, for a day or until you are back)
/** @type {Map<string, Death>} */ const deaths = new Map();
const saveDeaths = () => world.setDynamicProperty("mcrpg:crow_deaths", JSON.stringify([...deaths].slice(-20)));
world.afterEvents.entityDie.subscribe(({ deadEntity: e }) => {
  if (e?.typeId === CROW) return dropLoot(e);
  if (!(e instanceof Player) || e.dimension.id !== "minecraft:overworld") return;
  const l = e.location, top = e.dimension.getTopmostBlock(l); deaths.set(e.id, { x: l.x, y: (top?.location.y ?? l.y) + 1, z: l.z, until: world.getAbsoluteTime() + LIFE.ringFor }); saveDeaths();
});
/** Every 2 seconds, and only while somebody's death is remembered. */
function vigil() {
  const now = world.getAbsoluteTime(), dim = world.getDimension("overworld");
  for (const [id, d] of deaths) {
    const near = dim.getPlayers({ location: { x: d.x, y: d.y, z: d.z }, maxDistance: LIFE.ringSeen + 40 }).filter((p) => away(p.location, d) < LIFE.ringSeen), me = near.find((p) => p.id === id);
    if (now > d.until || me && (me.getComponent("minecraft:health")?.currentValue ?? 0) > 0 && away(me.location, d) < 4 && now > d.until - LIFE.ringFor + 200) { deaths.delete(id); saveDeaths(); for (const [, f] of air) if (f.ring === d) { f.ring = undefined; f.phase = "cruise"; f.left = 25; f.since = system.currentTick - 20; } continue; }
    if (!near.length || [...air.values()].some((f) => f.ring === d)) continue;
    try {
      const mine = dim.getEntities({ type: CROW, location: { x: d.x, y: d.y, z: d.z }, maxDistance: 60 }).filter((e) => !air.get(e)?.ring).slice(0, LIFE.ringCrows);
      while (!d.called && mine.length < LIFE.ringCrows) { const a = mine.length * 2.1; mine.push(dim.spawnEntity(CROW, { x: d.x + Math.cos(a) * 20, y: d.y + LIFE.ringUp + 6, z: d.z + Math.sin(a) * 20 })); }
      if (!d.called) { d.called = true; saveDeaths(); }           // once for each death: killed ones are not replaced
      for (const e of mine) system.runTimeout(() => { if (!e.isValid) return; const f = air.get(e); e.triggerEvent("mcrpg:stay"); if (f) { f.ring = d; f.goal = undefined; f.phase = "ring"; } else takeOff(e, { ring: d }); }, 2);
    } catch { /* not loaded yet: again later */ }
  }
}

// ---- the clock
/** The ones on the ground. */
function watch() {
  const now = system.currentTick; let i = 0;
  for (const e of ground) {
    if (!e.isValid) { ground.delete(e); minds.delete(e); continue; }
    const m = mindOf(e), l = e.location, slow = (now / 4 + i++) % 5 < 1;                       // the dearer looks: once a second, each crow in its turn
    const p = scaredOf(e, l) ?? (slow ? e.dimension.getEntities({ location: l, maxDistance: 5 }).find((q) => FOES.includes(q.typeId)) : undefined); if (p) { takeOff(e, { from: p.location, alarm: true }); continue; }
    if (slow) {
      const jack = [...scarecrows].find((s) => s.isValid && s.dimension.id === e.dimension.id && s.getProperty("mcrpg:state") !== 0 && away(s.location, l) < 14); if (jack) { takeOff(e, { from: jack.location, alarm: true }); continue; }
      const foe = now - m.warned > LIFE.warnEvery ? monsterNear(e) : undefined; if (foe) { for (const f of e.dimension.getEntities({ type: CROW, location: l, maxDistance: FLY.friends * 3 })) mindOf(f).warned = now; for (const k of [0, 9, 18]) system.runTimeout(() => { if (e.isValid) sound(e, "mcrpg.crow.caw", 1.1, 1.6); }, k); takeOff(e, { from: foe.location, alarm: true }); continue; }
      const it = !m.loot && isDay() ? shinyNear(e) : undefined; if (it) { takeOff(e, { goal: { at: { ...it.location }, near: 0, then: "steal", who: it } }); continue; }
    }
    if (now > m.bored) decide(e, m);
  }
}
/** @type {number | undefined} */
let loop;
function start() { loop ??= system.runInterval(tick, 1); }
function tick() {
  if (system.currentTick % 4 === 0) try { watch(); } catch (x) { console.warn(`[crow] ${x}`); }
  if (system.currentTick % 1200 === 0) lying.clear();
  for (const [e, f] of air) {
    if (!e.isValid) { air.delete(e); minds.delete(e); continue; }
    try { fly(e, f); } catch { f.yaw = Math.atan2(f.home.z - e.location.z, f.home.x - e.location.x); if (!f.ring) f.phase = "cruise"; f.goal = undefined; f.left = 20; f.blocked = false; f.blind = system.currentTick + 20; }      // the edge of the loaded world: back to where it came from
  }
  if (!ground.size && !air.size && loop !== undefined) { system.clearRun(loop); loop = undefined; }
}
system.runInterval(() => { if (deaths.size) try { vigil(); } catch (x) { console.warn(`[crow] ${x}`); } }, 40);
/** @param {Entity} e */
function add(e) { if (e?.typeId === CROW && !air.has(e) && !ground.has(e)) land(e); }          // also one that was saved in the middle of a flight
world.afterEvents.entitySpawn.subscribe(({ entity }) => add(entity));
world.afterEvents.entityLoad.subscribe(({ entity }) => add(entity));
world.afterEvents.worldLoad.subscribe(() => {
  try { for (const [id, d] of JSON.parse(String(world.getDynamicProperty("mcrpg:crow_deaths") ?? "[]"))) deaths.set(id, d); } catch { /* damaged: forgotten */ }
  for (const d of ["overworld", "nether", "the_end"]) for (const e of world.getDimension(d).getEntities({ type: CROW })) add(e);
});
world.afterEvents.entityHurt.subscribe(({ hurtEntity: e, damageSource }) => {
  if (e?.typeId !== CROW) return; const by = damageSource?.damagingEntity;
  if (by?.isValid && by instanceof Player) setTrust(e, by, false);   // it does not forget that
  dropLoot(e); const f = air.get(e);
  if (f) { f.hurry = 50; f.phase = "cruise"; f.ring = f.goal = undefined; f.left = Math.max(f.left, 25); } else takeOff(e, { from: by?.isValid ? by.location : e.location, alarm: true });
});

// ---- feeding: use seeds on the crow (sneak up to it first). Each one is a new chance that it likes you. It stays wild: no owner, no orders, it only stops fearing you and brings gifts
/** @param {Entity} e @param {Player} p */
export function feed(e, p) {
  if (!e.isValid || !p.isValid) return; const hand = p.getComponent("minecraft:equippable"), s = hand?.getEquipment(EquipmentSlot.Mainhand); if (!hand || !s || !SEEDS.has(s.typeId)) return;
  if (p.getGameMode() !== GameMode.Creative) { if (s.amount > 1) { s.amount--; hand.setEquipment(EquipmentSlot.Mainhand, s); } else hand.setEquipment(EquipmentSlot.Mainhand); }
  const m = mindOf(e), yes = likes(e, p) || Math.random() < LIFE.likesYou; m.bored = Math.max(m.bored, system.currentTick + 200);
  if (yes) setTrust(e, p, true);      // feeding it again starts the 3 days anew
  sound(e, "random.eat", 1.4, .6); puffs(e, yes);
}
/** @type {Map<string, number>} */ const fed = new Map();
world.beforeEvents.playerInteractWithEntity.subscribe(({ player, target, itemStack }) => {
  if (target.typeId === CROW && itemStack?.typeId === "minecraft:name_tag") return void system.runTimeout(() => { if (target.isValid) keep(target); }, 2);      // it has its name by then
  if (target.typeId !== CROW || !itemStack || !SEEDS.has(itemStack.typeId) || system.currentTick - (fed.get(player.id) ?? -99) < 8) return;
  fed.set(player.id, system.currentTick); system.run(() => feed(target, player));
});
export const __test = { ground, air, minds, deaths, mindOf, setTrust };
