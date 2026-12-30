// The mocked game (runesim.mjs) made as strict as Minecraft: every call a skill makes is checked against the real game's own lists
// (gamedata/game.json: damage causes, effects, mobs and sounds, from Mojang's published files) and rules (@minecraft/server 2.4.0's typings).
// problems() = what Minecraft would refuse, or silently not show. Used by t_spells.mjs.
import { readFileSync, readdirSync } from "node:fs";
import * as Sim from "./runesim.mjs";
const RB = process.env.RB_ITEMS + "/..", RP = RB + "/../resource_pack", json = (f) => JSON.parse(readFileSync(f, "utf8").replace(/^\s*\/\/.*$/gm, ""));
const G = JSON.parse(readFileSync(process.env.RB_GAMEDATA, "utf8"));
const EFFECTS = new Set(G.effects), CAUSES = new Set(G.causes), SOUNDS = new Set(G.sounds), MOBS = new Set(G.entities.map((x) => "minecraft:" + x));
try { for (const k of Object.keys(json(RP + "/sounds/sound_definitions.json").sound_definitions)) SOUNDS.add(k); } catch { /* the add-on has no sounds of its own */ }
const EVENTS = {}, PROPS = {}; for (const f of readdirSync(RB + "/entities")) { const e = json(`${RB}/entities/${f}`)["minecraft:entity"]; EVENTS[e.description.identifier] = new Set(Object.keys(e.events ?? {})); PROPS[e.description.identifier] = e.description.properties ?? {}; }
const PARTS = new Set(readdirSync(RP + "/particles").map((f) => json(`${RP}/particles/${f}`).particle_effect.description.identifier));
export const hasSound = (id) => SOUNDS.has(id);
let list = []; export const problems = () => { const l = [...new Set(list)]; list = []; return l; };
const say = (m) => { const at = (new Error().stack.split("\n").find((l) => /\/s\//.test(l)) ?? "").replace(/.*\/s\//, "").replace(/\)$/, ""); list.push(`${m} (${at})`); };
const num = (x) => typeof x === "number" && Number.isFinite(x), vec = (v) => v && num(v.x) && num(v.y) && num(v.z);
export const seen = { particles: 0, sounds: 0 };   // what a player would see and hear
const wrap = (o, name, check) => { const f = o[name]; if (!f || f.strict) return; const g = function (...a) { check.call(this, ...a); return f.apply(this, a); }; g.strict = true; o[name] = g; };
const sound = (id, o) => { seen.sounds++; if (!SOUNDS.has(id)) say(`no sound "${id}"`); if (o && ((o.volume ?? 1) < 0 || (o.pitch ?? 1) < 0.01 || !num(o.volume ?? 1) || !num(o.pitch ?? 1))) say(`sound ${id}: volume ${o.volume}, pitch ${o.pitch}`); };
function entity(P) {
  wrap(P, "addEffect", function (n, t, o = {}) { n = String(n).replace("minecraft:", ""); if (!this.isValid) throw new Error("InvalidEntityError"); if (!EFFECTS.has(n)) say(`no effect "${n}"`); if (!num(t) || t < 1 || t > 2e7 || !Number.isInteger(t)) say(`effect ${n} for ${t} ticks`); const a = o.amplifier ?? 0; if (!Number.isInteger(a) || a < 0 || a > 255) say(`effect ${n} level ${a}`); });
  wrap(P, "applyDamage", function (n, o = {}) { if (!num(n) || n <= 0) say(`damage ${n}`); if (o.cause !== undefined && typeof o.cause !== "function" && !CAUSES.has(o.cause)) say(`no damage cause "${o.cause}"`); });
  wrap(P, "applyKnockback", function (h, up) { if (!this.isValid) throw new Error("InvalidEntityError"); if (!h || !num(h.x) || !num(h.z) || !num(up)) say(`knockback ${JSON.stringify(h)} ${up}`); });
  wrap(P, "teleport", function (l) { if (!this.isValid) throw new Error("InvalidEntityError"); if (!vec(l)) say(`teleport to ${JSON.stringify(l)}`); });
  wrap(P, "setOnFire", function (s) { if (!num(s) || s < 1) say(`fire for ${s} seconds`); });
  wrap(P, "triggerEvent", function (id) { if (EVENTS[this.typeId] && !EVENTS[this.typeId].has(id)) say(`${this.typeId} has no event ${id}`); });
  wrap(P, "setDynamicProperty", function (k, v) { if (v !== undefined && !["string", "number", "boolean"].includes(typeof v) && !vec(v)) say(`property ${k} = ${typeof v}`); if (typeof v === "number" && !num(v)) say(`property ${k} = ${v}`); });
  wrap(P, "setProperty", function (k, v) { if (!this.isValid) throw new Error("InvalidEntityError"); const d = PROPS[this.typeId]?.[k]; if (!d) say(`${this.typeId} has no property ${k}`); else if (d.type === "bool" ? typeof v !== "boolean" : !num(v) || v < d.range[0] || v > d.range[1]) say(`${this.typeId} ${k} = ${v}`); });
  wrap(P, "applyImpulse", function (v) { if (!this.isValid) throw new Error("InvalidEntityError"); if (!vec(v)) say(`impulse ${JSON.stringify(v)}`); });
  wrap(P, "setRotation", function (r) { if (!num(r.x) || !num(r.y)) say(`rotation ${JSON.stringify(r)}`); });
  wrap(P, "playSound", function (id, o) { sound(id, o); });
  wrap(P, "clearVelocity", function () { if (!this.isValid) throw new Error("InvalidEntityError"); });
}
// a mistake in something a skill does later: Minecraft writes it in the log and goes on
const rt = Sim.system.runTimeout.bind(Sim.system), ri = Sim.system.runInterval.bind(Sim.system), safe = (fn) => () => { try { fn(); } catch (e) { list.push(`error: ${e.message} (${(e.stack.split("\n").find((l) => /\/s\//.test(l)) ?? "").replace(/.*\/s\//, "").replace(/\)$/, "")})`); } };
Sim.system.runTimeout = (fn, t) => { if (t !== undefined && (!Number.isInteger(t) || t < 0)) say(`runTimeout ${t}`); return rt(safe(fn), t); }; Sim.system.runInterval = (fn, t) => ri(safe(fn), t); Sim.system.run = (fn) => rt(safe(fn), 1);
let done = false;
export function newWorld(o) {
  const w = Sim.newWorld(o), d = w.dim; w.corpse = 20;   // a dying mob is still there while it falls over
  if (!done) { done = true; const P = Object.getPrototypeOf(Sim.addMob("x", 0, 50)); entity(P); w.entities.length = 0;
    Object.defineProperty(P, "location", { get() { if (this._gone) throw new Error("InvalidEntityError: location"); return this._loc; }, set(v) { this._loc = v; } });
    Object.defineProperty(P, "isValid", { get() { return !this._gone; }, set(v) { this._gone = !v; } }); }
  wrap(d, "spawnParticle", (id, l) => { seen.particles++; if (!PARTS.has(id) && !id.startsWith("minecraft:")) say(`no particle "${id}"`); if (!vec(l)) say(`particle ${id} at ${JSON.stringify(l)}`); });
  wrap(d, "playSound", (id, l, o2) => { sound(id, o2); if (!vec(l)) say(`sound ${id} at ${JSON.stringify(l)}`); });
  wrap(d, "spawnEntity", (id, l) => { const t = String(id).replace(/<.*/, ""); if (!EVENTS[t] && !MOBS.has(t)) say(`no mob "${id}"`); if (!vec(l)) say(`${id} at ${JSON.stringify(l)}`); });
  wrap(d, "getEntities", (q = {}) => { if (q.location && !vec(q.location)) say("getEntities: bad place"); if (q.maxDistance !== undefined && (!num(q.maxDistance) || q.maxDistance < 0)) say(`getEntities within ${q.maxDistance}`); });
  for (const n of ["getEntitiesFromRay", "getBlockFromRay"]) wrap(d, n, (a, b, q = {}) => { if (!vec(a) || !vec(b) || Math.hypot(b.x, b.y, b.z) < 1e-6) say(`${n}: bad ray`); if (q.maxDistance !== undefined && !(q.maxDistance > 0)) say(`${n}: distance ${q.maxDistance}`); });
  return w;
}
const cw = console.warn; console.warn = (...a) => { list.push("warning: " + a.join(" ").slice(0, 200)); if (process.env.LOUD) cw(...a); };
const cl = console.log; console.log = (...a) => { if (a[0] === "HANDLER") list.push("error: " + a.slice(1).join(" ").slice(0, 300)); cl(...a); };
export const { addMob, addPlayer, run, system, world, ItemStack } = Sim;
