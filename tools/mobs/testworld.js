// A small stand-in for "@minecraft/server": enough to play a mob's script tick by tick and measure what it does. Run by run.sh.
// It knows only what is written here. A script that needs more gets it added here, but ONLY after script_tool.py check has shown that the real game has it:
// an invented property in this file once made a broken boss pass every test.
//   import { tick, make, dim, ents, world, fire, log, terrain, step } from "@minecraft/server";
//   const p = make("minecraft:player", {x: 0, y: 64, z: 6}), e = dim.spawnEntity("ns:mob", {x: 0, y: 64, z: 0}); tick(20);
// Health, groups, properties and events of your own mobs are read from the behaviour pack, so a misspelt event fails the test.
import { readFileSync, readdirSync, existsSync } from "fs";
const DEFS = {}, dir = process.env.BP + "/entities"; if (existsSync(dir)) for (const f of readdirSync(dir, { recursive: true })) if (f.endsWith(".json")) { const d = JSON.parse(readFileSync(`${dir}/${f}`, "utf8").replace(/^\s*\/\/.*$/gm, ""))["minecraft:entity"]; DEFS[d.description.identifier] = d; }
const H = {}; let id = 0, timers = []; const sig = (k) => ({ subscribe: (f, o) => { (H[k] ??= []).push([f, o]); } });
/** What happened: ["event", name, tick], ["sound", id], ["particle", id], ["effect", id] */ export const log = [];
/** Let the game report something: fire("entityHurt", {hurtEntity, damageSource}, typeId); fire("before.playerInteractWithEntity", {...}) */
export const fire = (k, e, type) => { for (const [f, o] of H[k] ?? []) if (!o?.entityTypes || o.entityTypes.includes(type)) f(e); };
const add = (f, n, every) => { timers.push({ at: system.currentTick + Math.max(1, n), f, n: every ? n : 0, id: ++id }); return id; }, pending = [];
export const system = { currentTick: 0, run: (f) => add(f, 1), runTimeout: (f, n = 1) => add(f, n), runInterval: (f, n = 1) => add(f, n, true), clearRun: (i) => { timers = timers.filter((t) => t.id !== i); } };
export function tick(n = 1) { for (let i = 0; i < n; i++) { system.currentTick++; for (const t of [...timers]) if (t.at <= system.currentTick && timers.includes(t)) { if (t.n) t.at += t.n; else timers.splice(timers.indexOf(t), 1); t.f(); } for (const p of pending.splice(0)) p(); } }
export const intervals = () => timers.filter((t) => t.n).length;
const events = (pre) => new Proxy({}, { get: (t, k) => t[k] ??= sig(pre + k) });
export const world = { time: 14000, abs: 1e5, dyn: {}, getTimeOfDay: () => world.time, getAbsoluteTime: () => world.abs + system.currentTick, getDynamicProperty: (k) => world.dyn[k], setDynamicProperty: (k, v) => { world.dyn[k] = v; }, getDimension: () => dim, getAllPlayers: () => dim.getPlayers(), getPlayers: () => dim.getPlayers(), beforeEvents: events("before."), afterEvents: events("") };
export class ItemStack { constructor(t, n = 1) { this.typeId = t; this.amount = n; this.maxAmount = 64; } getLore() { return this.lore ?? []; } clone() { return Object.assign(new ItemStack(this.typeId, this.amount), this); } }
export class Player { static [Symbol.hasInstance](o) { return o?.typeId === "minecraft:player"; } }
const names = (...n) => Object.fromEntries(n.map((k) => [k[0].toUpperCase() + k.slice(1), k[0].toUpperCase() + k.slice(1)])), same = (...n) => Object.fromEntries(n.map((k) => [k, k]));
export const GameMode = names("survival", "creative", "spectator", "adventure"), EquipmentSlot = names("mainhand", "offhand", "head", "chest", "legs", "feet"), EntityDamageCause = same("entityAttack", "entityExplosion", "projectile", "magic", "thorns", "fall", "fire", "fireTick", "lava", "drowning", "suffocation", "void", "none", "override");

// ---- the ground. solid(x, y, z) and liquid(x, y, z) can be replaced: terrain({height: (x, z) => 64, solid: ..., liquid: ...}); dim.wall adds blocks to it
export const ents = []; let land = { height: () => 64, solid: () => false, liquid: () => false }; export const terrain = (t) => { land = { ...land, ...t }; };
export const solid = (x, y, z) => { const s = dim.set[`${x},${y},${z}`]; return s ? s !== "minecraft:air" : y < land.height(x, z) || land.solid(x, y, z) || !!dim.wall?.(x, y, z); };
const block = (x, y, z) => ({ location: { x, y, z }, typeId: dim.set[`${x},${y},${z}`] ?? (solid(x, y, z) ? "minecraft:grass_block" : "minecraft:air"), get isAir() { return this.typeId === "minecraft:air"; }, isLiquid: land.liquid(x, y, z), above: (n = 1) => block(x, y + n, z), below: (n = 1) => block(x, y - n, z), bottomCenter: () => ({ x: x + .5, y, z: z + .5 }), center: () => ({ x: x + .5, y: y + .5, z: z + .5 }), setType(t) { dim.set[`${x},${y},${z}`] = t; } });
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), fits = (e, o) => e.isValid && (!o.type || e.typeId === o.type) && (!o.location || d3(e.location, o.location) <= (o.maxDistance ?? 1e9)) && (!o.families || o.families.every((f) => e.families.includes(f))) && !o.excludeTypes?.includes(e.typeId) && !o.excludeTags?.some((t) => e.tags.has(t)) && (!o.tags || o.tags.every((t) => e.tags.has(t)));
export const dim = {
  id: "minecraft:overworld", set: {}, top: () => 1,               // top(block): the height of its upper face as the game may report it; try 1, .99999, 0 and .5
  getBlock: ({ x, y, z }) => block(Math.floor(x), Math.floor(y), Math.floor(z)), getTopmostBlock({ x, z }) { for (let y = 200; y > 0; y--) if (solid(Math.floor(x), y, Math.floor(z))) return block(Math.floor(x), y, Math.floor(z)); },
  getBlockFromRay(p, v, o = {}) { for (let s = 0; s <= (o.maxDistance ?? 99); s += .04) { const x = p.x + v.x * s, y = p.y + v.y * s, z = p.z + v.z * s, b = block(Math.floor(x), Math.floor(y), Math.floor(z)); if (!b.isAir) return { block: b, face: "Up", faceLocation: { x: x - Math.floor(x), y: v.y < 0 ? dim.top(b) : y - Math.floor(y), z: z - Math.floor(z) } }; } },
  playSound: (s) => log.push(["sound", s]), spawnParticle: (p) => log.push(["particle", p]),
  getEntities: (o = {}) => { const l = ents.filter((e) => fits(e, o)); if (o.location) l.sort((a, b) => d3(a.location, o.location) - d3(b.location, o.location)); return o.closest ? l.slice(0, o.closest) : l; }, getPlayers: (o = {}) => dim.getEntities({ ...o, type: "minecraft:player" }),
  spawnEntity(t, l) { const e = make(t, l); fire("entitySpawn", { entity: e }); return e; }, spawnItem(s, l) { const e = make("minecraft:item", l, { stack: s }); fire("entitySpawn", { entity: e }); return e; },
};
/** An entity. Read what was done to it: e.dmg [[amount, tick]], e.bar (action bar texts), e.ev (its events), e.shot (velocity of a projectile), e.groups, e.props. Set e.hp, e.fire, e.view, e.mode, e.hand (item id or ItemStack), e.isSneaking. */
export function make(typeId, location, over = {}) {
  const def = DEFS[typeId], C = def?.components ?? {}, health = C["minecraft:health"]?.max ?? 20; const e = {
    id: `e${++id}`, typeId, isValid: true, dimension: dim, location: { ...location }, hp: health, max: health, yaw: 0, view: { x: 0, y: 0, z: 1 }, mode: "Survival", fire: false, dmg: [], bar: [], ev: [], dyn: {}, tags: new Set(), families: C["minecraft:type_family"]?.family ?? [], vel: { x: 0, y: 0, z: 0 }, isOnGround: true, isSneaking: false, isSprinting: false,
    props: Object.fromEntries(Object.entries(def?.description.properties ?? {}).map(([k, v]) => [k, v.default])), groups: new Set((def?.events?.["minecraft:entity_spawned"]?.add?.component_groups) ?? []),
    getProperty: (k) => e.props[k], setProperty: (k, v) => { if (def && !(k in e.props)) throw Error(`${typeId} has no property ${k}`); e.props[k] = v; }, getDynamicProperty: (k) => e.dyn[k], setDynamicProperty: (k, v) => { e.dyn[k] = v; }, addTag: (t) => !!e.tags.add(t), removeTag: (t) => e.tags.delete(t), hasTag: (t) => e.tags.has(t),
    triggerEvent(n) {                                            // like the game: groups and properties change at the end of the tick
      const v = def?.events?.[n]; if (!v) throw Error(`${typeId} has no event ${n}`); e.ev.push(n);
      const go = (q) => { for (const g of q.remove?.component_groups ?? []) e.groups.delete(g); for (const g of q.add?.component_groups ?? []) { if (!def.component_groups[g]) throw Error(`${typeId} has no group ${g}`); e.groups.add(g); } Object.assign(e.props, q.set_property ?? {}); q.sequence?.forEach(go); }; pending.push(() => { go(v); log.push(["event", n, system.currentTick]); });
    },
    getComponent: (k) => ({ health: { get currentValue() { return e.hp; }, effectiveMax: e.max, setCurrentValue(v) { e.hp = v; }, resetToMaxValue() { e.hp = e.max; } }, onfire: e.fire ? {} : undefined, item: e.stack ? { itemStack: e.stack } : undefined, projectile: C["minecraft:projectile"] ? { set owner(v) { e.owner = v; }, shoot(v) { e.shot = v; } } : undefined,
      equippable: { getEquipment: () => typeof e.hand === "string" ? new ItemStack(e.hand) : e.hand, setEquipment(s, i) { e.hand = i; return true; } } })[k.replace("minecraft:", "")],
    getGameMode: () => e.mode, getViewDirection: () => e.view, getHeadLocation: () => ({ ...e.location, y: e.location.y + 1.6 }), getRotation: () => ({ x: 0, y: e.yaw }), setRotation: (r) => { e.yaw = r.y; }, getVelocity: () => ({ ...e.vel }), applyImpulse(v) { for (const k in v) e.vel[k] += v[k]; }, clearVelocity() { e.vel = { x: 0, y: 0, z: 0 }; }, applyKnockback() {}, addEffect(n) { log.push(["effect", n]); },
    teleport(l, o) { e.location = { ...l }; const f = o?.facingLocation; if (f) e.yaw = Math.atan2(-(f.x - l.x), f.z - l.z) * 180 / Math.PI; }, applyDamage(n) { if (e.hp <= 0) return false; e.hp -= n; e.dmg.push([n, system.currentTick]); return true; }, remove() { e.isValid = false; }, onScreenDisplay: { setActionBar: (t) => e.bar.push(t) }, ...over,
  }; ents.push(e); return e;
}
/** One tick with motion: whoever has a velocity moves, blocks stop it (no gravity: for flyers). Returns how many bumped into something. */
export function step(who = ents) {
  tick(); let bumps = 0;
  for (const e of who) if (e.isValid && (e.vel.x || e.vel.y || e.vel.z)) { const l = e.location; for (const k of ["x", "y", "z"]) { const q = { ...l, [k]: l[k] + e.vel[k] }; if (solid(Math.floor(q.x), Math.floor(q.y), Math.floor(q.z))) { if (!(k === "y" && e.vel.y < 0)) bumps++; e.vel[k] = 0; } else l[k] = q[k]; } e.isOnGround = solid(Math.floor(l.x), Math.floor(l.y - .12), Math.floor(l.z)); for (const k in e.vel) e.vel[k] *= .91; }
  return bumps;
}
/** Everybody gone. */ export const clear = () => { for (const e of ents) e.isValid = false; ents.length = 0; dim.set = {}; dim.wall = undefined; };
export class MolangVariableMap {}
export const ButtonState = { Pressed: "Pressed", Released: "Released" }, InputButton = { Jump: "Jump", Sneak: "Sneak" };
