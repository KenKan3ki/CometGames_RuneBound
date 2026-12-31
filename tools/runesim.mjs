// A closer copy of the game for the rune tests: mobs with health and Minecraft's half second of protection after a hit, real
// flying arrows, walls, deaths, pets and minions, and main.js's own event handlers. One world at a time: newWorld().
import { ItemStack, system, world } from "@minecraft/server";
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const mul = (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s }), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = (a) => Math.hypot(a.x, a.y, a.z);
const handlers = {};
const events = new Proxy({}, { get: (_, name) => ({ subscribe: (fn, filter) => { (handlers[name] ??= []).push([fn, filter]); } }) });
world.afterEvents = events; world.beforeEvents = new Proxy({}, { get: (_, n) => ({ subscribe: (fn) => { (handlers["before_" + n] ??= []).push([fn]); } }) });
world.getAbsoluteTime = () => system.currentTick;
world.__emit = (name, ev) => emit(name, ev);      // t_helpers.mjs: any event
world.__hit = (ev) => emit("entityHitEntity", ev);   // t_hits.mjs: a melee swing
let queue = [];
const emit = (name, ev) => queue.push([name, ev]);
let W;
world.getEntity = (id) => W?.entities.find((e) => e.id === id && e.isValid);
world.getAllPlayers = () => (W ? W.players : []);
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
Math.random = rnd;
let nid = 1;
class Ent {
  constructor(typeId, at, o = {}) {
    this.id = `e${nid++}`; this.name = o.name ?? this.id; this.typeId = typeId; this.location = { ...at }; this.isValid = true; this.dp = {}; this.fx = {}; this.tags = new Set();
    this.max = o.max ?? 40; this.hp = o.hp ?? this.max; this.families = o.families ?? ["monster", "undead", "zombie"]; this.look = o.look ?? { x: 0, y: 0, z: -1 }; this.guard = -99; this.lastDmg = 0;
    this.owner = o.owner; this.dimension = W.dim;
    const self = this;
    this.health = { get currentValue() { return self.hp; }, get effectiveMax() { return self.max + 4 * ((self.fx.health_boost?.amplifier ?? -1) + 1); }, get defaultValue() { return self.max; },
      setCurrentValue(v) { if (!self.isValid) throw new Error("invalid"); W.log.push([system.currentTick, self.name, "sethp", +(v - self.hp).toFixed(2)]); self.hp = Math.min(v, this.effectiveMax); if (self.hp <= 0) self.die(self.last); } };
  }
  getComponent(n) { n = n.replace("minecraft:", "");
    if (n === "health") return this.health;
    if (n === "tameable" && (this.owner || /mcrpg:/.test(this.typeId))) { const s = this; return { get isTamed() { return !!s.owner; }, get tamedToPlayerId() { return s.owner; }, tame(p) { s.owner = p.id; } }; }
    return undefined; }
  applyDamage(n, o = {}) {
    if (!this.isValid) throw new Error("invalid entity");
    const now = system.currentTick, safe = now - this.guard < 10;
    let real = safe ? n - this.lastDmg : n;
    if (real <= 0) return false;
    if (!safe) this.guard = now; this.lastDmg = n;
    const before = this.hp; this.hp = Math.max(0, this.hp - real); this.last = o;
    W.log.push([now, this.name, "dmg", +Math.min(real, before).toFixed(2), o.cause]);
    emit("entityHurt", { hurtEntity: this, damage: real, damageSource: { cause: o.cause, damagingEntity: o.damagingEntity, damagingProjectile: o.damagingProjectile } });
    if (this.hp <= 0) this.die(o);
    return true;
  }
  die(o = {}) { if (this.dead) return; this.dead = true; W.log.push([system.currentTick, this.name, "dies"]); emit("entityDie", { deadEntity: this, damageSource: { ...o } }); system.runTimeout(() => { this.isValid = false; }, W.corpse ?? 1); }
  addEffect(n, t, o = {}) {
    const ev = { entity: this, effectType: n, duration: t, cancel: false }; for (const [fn] of handlers.before_effectAdd ?? []) fn(ev); if (ev.cancel) return; t = ev.duration;   // at once, before it starts
    W.log.push([system.currentTick, this.name, "fx", n, t, o.amplifier ?? 0]); this.fx[n] = { typeId: n, amplifier: o.amplifier ?? 0, duration: t, until: system.currentTick + t }; }
  getEffect(n) { const f = this.fx[n]; return f && f.until > system.currentTick ? f : undefined; }
  removeEffect(n) { delete this.fx[n]; }
  setOnFire(s) { W.log.push([system.currentTick, this.name, "fire", s]); }
  extinguishFire() {}
  applyKnockback(h, up) { W.log.push([system.currentTick, this.name, "kb", +h.x.toFixed(2), +h.z.toFixed(2), +(up ?? 0).toFixed(2)]); if (this.isPlayer) { this.vel = { x: h.x, z: h.z }; } }
  lookAt(l) { const d = { x: l.x - this.location.x, y: l.y - this.location.y - 1, z: l.z - this.location.z }, n = Math.hypot(d.x, d.y, d.z) || 1; this.look = { x: d.x / n, y: d.y / n, z: d.z / n }; }
  playAnimation(id) { (this.played ??= []).push(id); }
  clearVelocity() {} applyImpulse() {} triggerEvent() {} extinguish() {}
  teleport(l, o) { W.log.push([system.currentTick, this.name, "tp", +l.x.toFixed(1), +l.y.toFixed(1), +l.z.toFixed(1)]); this.location = { ...l }; const f = o?.facingLocation; if (f) { const h = this.isPlayer ? 1.6 : 1, d = [f.x - l.x, f.y - l.y - h, f.z - l.z], n = Math.hypot(...d) || 1; this.look = { x: d[0] / n, y: d[1] / n, z: d[2] / n }; }
    const r = o?.rotation; if (r) { this.rot = { ...r }; const p = r.x * Math.PI / 180, y = r.y * Math.PI / 180; this.look = { x: -Math.sin(y) * Math.cos(p), y: -Math.sin(p), z: Math.cos(y) * Math.cos(p) }; } }
  matches({ families }) { return families.every((f) => this.families.includes(f)); }
  getViewDirection() { return this.look; } getHeadLocation() { return add(this.location, { x: 0, y: 1.5, z: 0 }); }
  getDynamicProperty(k) { return this.dp[k]; } setDynamicProperty(k, v) { if (v === undefined) delete this.dp[k]; else this.dp[k] = v; }
  addTag(t) { this.tags.add(t); } hasTag(t) { return this.tags.has(t); } removeTag(t) { return this.tags.delete(t); } remove() { W.log.push([system.currentTick, this.name, "removed"]); this.isValid = false; }
  playSound() {} getVelocity() { return { x: 0, y: 0, z: 0 }; } getRotation() { return this.rot ?? { x: 0, y: 0 }; } setRotation(r) { this.rot = { ...r }; } getProperty(k) { return this.props?.[k]; } setProperty(k, v) { (this.props ??= {})[k] = v; } runCommand() {}
}
class Arrow extends Ent {
  constructor(t, at) { super(t, at, { families: ["arrow"] }); this.v = { x: 0, y: 0, z: 0 }; W.arrows.push(this); W.log.push([system.currentTick, "arrow", "shot"]); }
  getComponent(n) { if (n === "minecraft:projectile") { const s = this; return { set owner(p) { s.own = p; }, get owner() { return s.own; }, shoot(v) { s.v = { ...v }; } }; } return undefined; }
  getVelocity() { return this.v; }
  fly() {
    const d = len(this.v); if (!d) return; const u = mul(this.v, 1 / d);
    for (let s = 0; s < d; s += 0.25) {
      const at = add(this.location, mul(u, 0.25));
      const hit = W.entities.find((e) => e.isValid && !e.dead && !(e instanceof Arrow) && e !== this.own && !/mcrpg:(fx|stone_spike|ice_spike)/.test(e.typeId) && Math.hypot(e.location.x - at.x, e.location.z - at.z) < 0.55 && at.y > e.location.y - 0.1 && at.y < e.location.y + 1.9);
      if (hit) {
        emit("projectileHitEntity", { projectile: this, source: this.own, location: at, getEntityHit: () => ({ entity: hit }) });
        hit.applyDamage(2 * d, { cause: "projectile", damagingEntity: this.own, damagingProjectile: this }); const me = this; system.runTimeout(() => { me.isValid = false; }, 2); this.v = { x: 0, y: 0, z: 0 }; return; }
      const w = solid(at);
      if (w) { const f = faceOf(this.location, at); emit("projectileHitBlock", { projectile: this, location: { ...this.location }, getBlockHit: () => ({ block: { location: { x: Math.floor(at.x), y: Math.floor(at.y), z: Math.floor(at.z) } }, face: f }) }); this.v = { x: 0, y: 0, z: 0 }; return; }
      this.location = at;
    }
  }
}
const solid = (l) => l.y < (W.ground?.(l.x, l.z) ?? 64) || l.z >= W.wall;   // W.ground(x, z): ground that isn't flat (t_spells.mjs)
const faceOf = (a, b) => (b.y < 64 && a.y >= 64 ? "Up" : "North");
export function newWorld({ wall = 14 } = {}) {
  seed = 7; queue = [];
  W = { log: [], entities: [], players: [], arrows: [], wall };
  const dim = W.dim = { id: "overworld", spawnParticle(id, loc) { W.seen = (W.seen ?? 0) + 1; if (!loc || !Number.isFinite(loc.x + loc.y + loc.z)) throw new Error("bad loc"); }, playSound() { W.heard = (W.heard ?? 0) + 1; }, runCommand() {},
    getEntities(o = {}) { return W.entities.filter((e) => e.isValid && !e.dead && (!o.type || e.typeId === o.type) && (!o.location || len(sub(e.location, o.location)) <= (o.maxDistance ?? 1e9))
      && !(o.excludeTypes ?? []).includes(e.typeId) && (o.families ?? []).every((f) => e.families.includes(f)) && !(o.excludeFamilies ?? []).some((f) => e.families.includes(f))); },
    getPlayers(o = {}) { return W.players.filter((p) => !o.location || len(sub(p.location, o.location)) <= (o.maxDistance ?? 1e9)); },
    getEntitiesFromRay(from, dir, { maxDistance, excludeTypes = [] }) { const out = []; for (const m of W.entities) { if (!m.isValid || m.dead || m instanceof Arrow || excludeTypes.includes(m.typeId)) continue;
      for (const h of [0.4, 0.9, 1.5]) { const c = { ...m.location, y: m.location.y + h }, t = dot(sub(c, from), dir); if (t < 0 || t > maxDistance) continue; if (len(sub(add(from, mul(dir, t)), c)) < 0.5) { out.push({ entity: m, distance: t }); break; } } } return out; },
    getBlockFromRay(from, dir, { maxDistance }) { let best, face;
      if (W.ground) { const u = mul(dir, 1 / (len(dir) || 1)); for (let t = 0; t <= maxDistance; t += 0.1) { const q = add(from, mul(u, t)); if (solid(q)) { const b = { x: Math.floor(q.x), y: Math.floor(q.y), z: Math.floor(q.z) }; return { block: { typeId: "minecraft:stone", location: b }, face: from.y > q.y && q.y - b.y > 0.7 ? "Up" : "North", faceLocation: sub(q, b) }; } } return undefined; }
      if (dir.y < -1e-6 && from.y >= 64) { const t = (from.y - 64) / -dir.y; if (t <= maxDistance) { best = t; face = "Up"; } }
      if (dir.z > 1e-6 && from.z < W.wall) { const t = (W.wall - from.z) / dir.z; if (t <= maxDistance && (best === undefined || t < best)) { best = t; face = "North"; } }
      if (best === undefined) return undefined; const p = add(from, mul(dir, best)); const b = { x: Math.floor(p.x), y: face === "Up" ? 63 : Math.floor(p.y), z: face === "North" ? W.wall : Math.floor(p.z) };
      return { block: { typeId: "minecraft:stone", location: b }, face, faceLocation: sub(p, b) }; },
    getBlock(l) { const s = solid({ x: l.x, y: l.y + 0.5, z: l.z + 0.5 }); return { typeId: s ? "minecraft:stone" : "minecraft:air", isAir: !s, isSolid: s, isLiquid: false, location: l }; },
    spawnEntity(t, at) { const e = t === "minecraft:arrow" ? new Arrow(t, at) : new Ent(t, at, { max: 16, families: /risen/.test(t) ? ["mcrpg_risen"] : /fx_model|spike|_bolt|_shard/.test(t) ? ["inanimate"] : ["mcrpg_minion"], name: t.replace("mcrpg:", "") + W.entities.filter((x) => x.typeId === t).length });
      W.entities.push(e); if (!/fx_model|spike|arrow/.test(t)) W.log.push([system.currentTick, e.name, "spawn", +at.x.toFixed(1), +at.z.toFixed(1)]); return e; },
    spawnItem() {} };
  return W;
}
export function addMob(name, x, z, o = {}) { const m = new Ent(o.type ?? "minecraft:zombie", { x, y: 64, z }, { name, ...o }); W.entities.push(m); return m; }
export function addPlayer(name, x = 0, z = 0) {
  const p = new Ent("minecraft:player", { x, y: 64, z }, { name, max: 20, families: ["player"], look: { x: 0, y: 0, z: 1 } });
  p.id = name; p.isPlayer = true; p.isSneaking = false; p.isOnGround = true; p.msgs = [];
  p.getHeadLocation = () => add(p.location, { x: 0, y: 1.6, z: 0 }); p.getGameMode = () => "survival"; p.sendMessage = () => {};
  p.onScreenDisplay = { setActionBar: (t) => { if (p.msgs[p.msgs.length - 1] !== t) p.msgs.push(t); }, setTitle() {} };
  p.inv = Array(36).fill(undefined); p.eq = {}; p.selectedSlotIndex = 0;
  const container = { size: 36, get emptySlotsCount() { let n = 0; for (let i = 0; i < 36; i++) if (!p.inv[i]) n++; return n; }, getItem: (i) => p.inv[i]?.clone(), setItem: (i, s) => { p.inv[i] = s?.clone(); }, addItem(s) { W.log.push([system.currentTick, p.name, "item", s.typeId, s.amount]); const k = p.inv.findIndex((v) => !v); if (k < 0) return s; p.inv[k] = s.clone(); } };
  const equippable = { getEquipment: (s) => (s === "Mainhand" ? p.inv[p.selectedSlotIndex]?.clone() : p.eq[s]?.clone()), setEquipment: (s, it) => { if (s === "Mainhand") p.inv[p.selectedSlotIndex] = it?.clone(); else p.eq[s] = it?.clone(); return true; } };
  const base = p.getComponent.bind(p); p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : base(n));
  W.entities.push(p); W.players.push(p); return p;
}
function flush() { for (let k = 0; k < 20 && queue.length; k++) { const q = queue; queue = []; for (const [name, ev] of q) for (const [fn] of handlers[name] ?? []) { try { fn(ev); } catch (e) { console.log("HANDLER", name, e.stack.split("\n").slice(0, 3).join(" | ")); W.errors = (W.errors ?? 0) + 1; } } } }
export async function run(n, each) {
  for (let i = 0; i < n; i++) {
    system.tick(); await Promise.resolve(); await Promise.resolve();
    for (const p of W.players) if (p.vel) { p.location = add(p.location, { x: p.vel.x * 0.55, y: 0, z: p.vel.z * 0.55 }); p.vel = Math.hypot(p.vel.x, p.vel.z) > 0.15 ? { x: p.vel.x * 0.7, z: p.vel.z * 0.7 } : undefined; }
    for (const a of W.arrows) if (a.isValid) a.fly();
    flush(); await Promise.resolve(); each?.(i);
  }
}
export { ItemStack, system, world };
export const cleanTimers = () => { for (let i = 0; i < 1; i++) queue = []; };
