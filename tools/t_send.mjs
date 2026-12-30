// Runebound 0.20.0 checks: what each mob comes back as, the Risen Creeper's blast, and sending summons away by interacting,
// driven through main.js's own event handlers in the mock game. Run: sh run_node.sh t_send.mjs
import { ItemStack, system, world as W } from "@minecraft/server";
import { mob, world, player, run, log } from "./sim.mjs";
const subs = {};
const rec = new Proxy({}, { get: (_, name) => ({ subscribe: (fn, opt) => { (subs[name] ??= []).push([fn, opt]); return fn; }, unsubscribe() {} }) });
W.afterEvents = rec; W.beforeEvents = new Proxy({}, { get: (_, name) => rec["before_" + String(name)] });
const fire = (name, ev) => { for (const [fn, o] of subs[name] ?? []) { if (o?.entityTypes && !o.entityTypes.includes(ev.entity.typeId)) continue; if (o?.eventTypes && !o.eventTypes.includes(ev.eventId)) continue; fn(ev); } return ev; };
const fam = (m, ...f) => { m.fam = f; m.matches = ({ families }) => (families ?? []).every((x) => f.includes(x)); m.getComponent = () => undefined; m.getDynamicProperty = () => undefined; return m; };
const mobs = [], dim = world(mobs);
const inRange = dim.getEntities.bind(dim);
dim.getEntities = (q) => inRange({ location: q.location, maxDistance: q.maxDistance ?? 999 }).concat(spawned.filter((e) => e.isValid)).filter((m) => !(q.excludeFamilies ?? []).some((f) => m.fam?.includes(f)) && (q.families ?? []).every((f) => m.fam?.includes(f)));
dim.id = "minecraft:overworld"; dim.getBlock = (l) => ({ isAir: l.y >= 64, isLiquid: false, typeId: l.y >= 64 ? "minecraft:air" : "minecraft:stone" });
const mk = (id, name) => {
  const p = player(dim), props = {}, inv = Array(36).fill(undefined);
  p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
  Object.assign(p, { id, name, typeId: "minecraft:player", isSneaking: false, isValid: true, selectedSlotIndex: 0, isOnGround: true, bar: [] });
  p.getRotation = () => ({ x: 0, y: 0 }); p.getGameMode = () => "survival"; p.playSound = p.addEffect = p.removeEffect = () => {};
  const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
  const eq = { getEquipment: (s) => (s === "Mainhand" ? inv[0]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[0] = it?.clone(); return true; } };
  p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? eq : n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20, setCurrentValue() {} } : undefined);
  p.onScreenDisplay = { setActionBar: (t) => p.bar.push(t), setTitle() {} }; p.applyDamage = (a) => log.dmg.push([id, a]); p.applyKnockback = () => log.kb.push([id]); p.inv = inv; return p;
};
const p = mk("P1", "John"), q = mk("P2", "Other");
dim.getPlayers = () => [p, q]; globalThis.__players = [p, q];
const spawned = [];
dim.spawnEntity = (typeId, loc) => {
  const dp = {}, risen = typeId.startsWith("mcrpg:risen_");
  const e = fam({ id: "s" + spawned.length, typeId, location: { ...loc }, isValid: true, nameTag: "", dimension: dim, events: [], removed: false,
    addEffect() {}, teleport(l) { this.location = { ...l }; }, remove() { this.isValid = false; this.removed = true; }, triggerEvent(x) { this.events.push(x); },
    applyDamage(a) { log.dmg.push([this.id, a]); }, applyKnockback() { log.kb.push([this.id]); } }, risen ? "mcrpg_risen" : "mcrpg_minion", "mob");
  e.getDynamicProperty = (k) => { if (!e.isValid) throw new Error("InvalidEntity"); return dp[k]; }; e.setDynamicProperty = (k, v) => { dp[k] = v; };
  e.getComponent = (n) => (n === "minecraft:tameable" ? { isTamed: true, tame() { return true; } } : undefined);
  spawned.push(e); return e;
};
W.getEntity = (id) => spawned.find((e) => e.id === id && e.isValid);
await import("./s/main.js");
const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), N = await import("./s/engine/necro.js"), S = await import("./s/engine/summons.js");
const O = await import("./s/engine/orders.js"); const { SCYTHES, STAVES } = await import("./s/engine/config.js"); const { st } = await import("./s/engine/state.js"); const reg = await import("./s/engine/registry.js");
for (const d of reg.all()) d.level = 1;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };

// ---- kinds ----
const WANT = { zombie: "zombie", husk: "husk", drowned: "drowned", zombie_villager_v2: "zombie_villager", villager_v2: "zombie_villager", zombie_pigman: "zombified_piglin", piglin: "zombified_piglin",
  skeleton: "skeleton", stray: "stray", bogged: "bogged", parched: "parched", wither_skeleton: "wither_skeleton", spider: "spider", cave_spider: "cave_spider", creeper: "creeper", cow: "zombie", witch: "zombie", enderman: "zombie" };
const wrong = Object.entries(WANT).filter(([a, b]) => N.formOf("minecraft:" + a) !== "mcrpg:risen_" + b);
ok(!wrong.length && N.formOf("mcrpg:dunelatch") === "mcrpg:risen_spider", `each mob comes back as its own kind ${JSON.stringify(wrong)}`);
ok(Object.values(WANT).every((k) => N.RISEN["mcrpg:risen_" + k]) && Object.keys(N.RISEN).length === 13, "13 kinds of risen, all known to the list");

// ---- the creeper ----
C.setClass(p, "necromancer"); C.RESOURCES.souls.perSec = 0;
const boom = async (missed) => {
  const c = N.raise(p, "mcrpg:risen_creeper", { x: 20, y: 64, z: 20 });
  const zNear = fam(mob("near" + c.id, 21, 64, 20), "monster", "zombie", "mob"), zEdge = fam(mob("edge" + c.id, 23.9, 64, 20), "monster", "mob"), zFar = fam(mob("far" + c.id, 27, 64, 20), "monster", "mob");
  const cow = fam(mob("cow" + c.id, 20, 64, 21, "minecraft:cow"), "cow", "mob"), vil = fam(mob("vil" + c.id, 19, 64, 20, "minecraft:villager_v2"), "villager", "mob");
  const friend = N.raise(p, "mcrpg:risen_husk", { x: 20, y: 64, z: 19 });
  p.location = { x: 20.5, y: 64, z: 20.5 }; mobs.push(p, zNear, zEdge, zFar, cow, vil);
  const k = log.dmg.length; let blocks;
  if (!missed) { fire("dataDrivenEntityTrigger", { entity: c, eventId: "mcrpg:lit" }); await run(N.FUSE_TICKS - 1); ok(log.dmg.length === k, "nothing is hurt while the fuse burns"); await run(2); }
  fire("before_explosion", { source: c, dimension: dim, setImpactedBlocks: (b) => { blocks = b; } }); c.isValid = false; await run(3);
  const hits = Object.fromEntries(log.dmg.slice(k).map(([id, a]) => [id, a])); mobs.length = 0; p.location = { x: 0, y: 64, z: 0 };
  return { c, hits, n: log.dmg.length - k, blocks, zNear, zEdge, zFar, friend, cow };
};
let b = await boom(false);
ok(b.hits[b.zNear.id] >= 14 && b.hits[b.zEdge.id] >= 6 && b.hits[b.zEdge.id] < b.hits[b.zNear.id] && !(b.zFar.id in b.hits), `the blast hits monsters, harder up close (${b.hits[b.zNear.id]} next to it, ${b.hits[b.zEdge.id]} at the edge)`);
ok(b.n === 2 && b.friend.isValid, "not you, your other risen, a cow or a villager, and each monster only once");
ok(Array.isArray(b.blocks) && b.blocks.length === 0, "the explosion's list of blocks is emptied");
ok(N.risenOf(p).every((r) => r.id !== b.c.id), "the creeper is off your list after the bang");
N._deaths.length = 0; C.setRes(p, "necromancer", 0);
fire("entityDie", { deadEntity: Object.assign(b.zNear, { dimension: dim, location: { x: 60, y: 64, z: 0 } }), damageSource: { damagingEntity: b.c, cause: "entityExplosion" } });
ok(N._deaths[0]?.killer === "P1" && C.getRes(p, "necromancer") === 1, `a kill by a creeper that is already gone still counts as yours (killer ${N._deaths[0]?.killer}, ${C.getRes(p, "necromancer")} soul)`);
b = await boom(true);
ok(b.n === 2 && b.hits[b.zNear.id] >= 14, "if the fuse event is missed, the bang itself deals the blast, once");
fire("entityHurt", { hurtEntity: Object.assign(fam(mob("pc", 5, 64, 5, "minecraft:cow"), "cow", "mob"), {}), damage: 4, damageSource: { damagingEntity: p, cause: "entityAttack" } });
{ const c = N.raise(p, "mcrpg:risen_creeper", { x: 5, y: 64, z: 6 }); const cow = fam(mob("pc", 5, 64, 5, "minecraft:cow"), "cow", "mob"); mobs.push(cow); const k = log.dmg.length; N.blast(c); mobs.length = 0;
  ok(log.dmg.slice(k).some(([id]) => id === "pc"), "a mob you hit yourself is fair game for your creeper, monster or not"); }
N.crumbleAll(p); await run(30);

// ---- sending summons away: the Necromancer ----
const hold = (pl, id, action, ids) => { pl.inv[0] = id ? new ItemStack(id) : undefined; if (!action) return; const g = G.gearAt(pl, "hand"); g.data.binds[action] = ids; G.saveGear(pl, { part: "hand", typeId: id }, g.data); };
const click = (pl, target) => fire("before_playerInteractWithEntity", { player: pl, target, itemStack: pl.inv[0]?.clone(), cancel: false });
const three = () => [0, 1, 2].map((i) => N.raise(p, ["mcrpg:risen_husk", "mcrpg:risen_spider", "mcrpg:risen_creeper"][i], { x: i, y: 64, z: 2 }));
let [r1, r2, r3] = three(); ok(N.risenOf(p).length === 3, "three risen of three kinds");
hold(p, undefined); p.bar.length = 0; let ev = click(p, r1); await run(2);
ok(ev.cancel && r1.removed && N.risenOf(p).length === 2, `an empty hand sends the husk back ("${p.bar.find((t) => /sent/.test(t))}")`);
ok(p.bar.some((t) => /Risen Husk sent back/.test(t) && /2 of 3/.test(t)), "and says how many are left");
await run(20); hold(p, "minecraft:bread"); ev = click(p, r2); await run(2);
ok(!ev.cancel && r2.isValid, "with something in your hand and not crouching, nothing happens (you can still eat or build)");
ev = click(q, r2); q.isSneaking = true; ev = click(q, r2); await run(2);
ok(!ev.cancel && r2.isValid, "another player can't send yours away, crouching or not");
hold(p, "mcrpg:scythe", "use_sneak", ["soul_siphon"]); p.isSneaking = false; ev = click(p, r2); await run(2);
ok(!ev.cancel && r2.isValid, "a plain click with the scythe leaves it be, so you can cast past it");
C.setRes(p, "necromancer", 10); p.isSneaking = true; await run(25);
ev = click(p, r2); fire("itemUse", { source: p, itemStack: p.inv[0].clone() }); fire("itemStartUse", { source: p, itemStack: p.inv[0].clone() }); await run(2);
fire("itemReleaseUse", { source: p }); await run(3);
ok(ev.cancel && r2.isValid && C.getRes(p, "necromancer") === 10 && O.orderOf(p) === "hit", "0.43.0: crouch + interact with the scythe switches the mode, sends nobody back and doesn't also cast");
click(p, r3); await run(2); ok(O.orderOf(p) === "hit", "still the same press (or a held button): it stays");
p.isSneaking = false; hold(p, undefined); await run(20); click(p, r2); await run(2); ok(r2.removed, "an empty hand sends it back"); click(p, r3); await run(2); ok(r3.isValid, "still the same press: the next one stays");
await run(20); ev = click(p, r3); await run(2); ok(r3.removed && N.risenOf(p).length === 0, "a new press sends the next one, a creeper without a bang");
hold(p, "mcrpg:scythe", "hold", ["army_dead"]); [r1] = three(); p.isSneaking = true; O.setOrder(p, "sight", []); C.setRes(p, "necromancer", 20); await run(25);
click(p, r1); fire("itemUse", { source: p, itemStack: p.inv[0].clone() }); fire("itemStartUse", { source: p, itemStack: p.inv[0].clone() }); await run(31); fire("itemCompleteUse", { source: p }); await run(3);
ok(r1.isValid && O.orderOf(p) === "hit" && C.getRes(p, "necromancer") === 20, "with a Hold skill on the scythe, holding on after it doesn't set that off either");
C.setClass(p, "mage"); await run(25); p.isSneaking = false;

// ---- the Summoner ----
C.setClass(p, "summoner"); C.RESOURCES.bound.perSec = 0; hold(p, "mcrpg:summoning_staff");
const at = { x: 1, y: 64, z: 2 }, wolf = S.summon(p, "mcrpg:spirit_wolf", at), sent = S.summon(p, "mcrpg:rune_sentinel", at, { boundMult: 0.8 });
ok(S.boundLocked(p) === 44, `a wolf and a sentinel lock 20 + 24 mana (${S.boundLocked(p)})`);
await run(25); ev = click(p, wolf); await run(2); ok(!ev.cancel && wolf.isValid, "a plain click with the staff leaves the wolf be");
hold(p, undefined); p.bar.length = 0; ev = click(p, wolf); await run(2);
ok(wolf.removed && S.boundLocked(p) === 24 && p.bar.some((t) => /Spirit Wolf sent away.*20 mana/.test(t)), `an empty hand sends it away and frees its 20 mana ("${p.bar.find((t) => /sent/.test(t))}")`);
await run(25); ok(!p.bar.some((t) => /A minion is gone/.test(t)), "the once-a-second check doesn't report it a second time");
p.isSneaking = false; hold(p, undefined); click(p, sent); await run(2);
ok(sent.removed && S.boundLocked(p) === 0 && S.minionsOf(p).length === 0, "an empty hand sends the sentinel away; no mana is locked any more");

console.log(bad ? `${bad} FAIL` : "all ok"); process.exit(bad ? 1 : 0);
