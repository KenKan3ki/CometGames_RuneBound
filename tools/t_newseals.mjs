// The 12 seals of Dec 29: each does what its text says, on every class's weapon it fits, stops when it's off, spares your party, and adds up with the others,
// runes, sets and skills that touch the same numbers. Run: sh run_node.sh t_newseals.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
const DUR = 1000; globalThis.__durable = { "minecraft:iron_sword": DUR, "minecraft:bow": DUR, "minecraft:diamond_chestplate": DUR, "minecraft:diamond_boots": DUR };
const errors = []; const warn = console.warn; console.warn = (t) => errors.push(String(t));
await import("./s/main.js");
const { all, get } = await import("./s/engine/registry.js"), G = await import("./s/engine/gear.js"), C = await import("./s/engine/classes.js"), H = await import("./s/engine/hits.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st } = await import("./s/engine/state.js"), { fitsGear } = await import("./s/engine/gear_edit.js"), P = await import("./s/engine/party.js");
const { marksOf } = await import("./s/engine/elements.js"), { tryImbue } = await import("./s/engine/imbue.js"), S = await import("./s/engine/summons.js");
(await import("./s/engine/helper_hits.js")).__test.rest = true;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe", ranger: "minecraft:bow" };
let nth = 0, p, W;
const SLOT = { chest: "Chest", feet: "Feet", head: "Head" };
const put = (type, part, seals, binds = {}) => { const s = new ItemStack(type), d = G.readGear(s, part); seals.forEach((x, i) => { d.seals[i] = x; }); for (const [a, l] of Object.entries(binds)) anywhere(l, a).forEach((x, i) => { d.binds[a][i] = x; }); G.writeGear(s, d); return s; };
/** A fresh world with one player of a class. weapon / chest / feet: the seals on each. */
async function start(cls = "fighter", { weapon = [], chest, feet, binds } = {}) {
  W = newWorld(); W.dim.spawnItem = (stack, at) => drop(stack, at); W.items = []; p = addPlayer(`p${++nth}`);
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 1, xp: 0 } });
  p.inv[0] = put(WEAPON[cls], "hand", weapon, binds); if (chest) p.eq.Chest = put("minecraft:diamond_chestplate", "chest", chest); if (feet) p.eq.Feet = put("minecraft:diamond_boots", "chest", feet);
  await run(1); return p;
}
/** An item lying in the world, as the game makes one: it says so with an entitySpawn event. */
function drop(stack, at) { const e = { typeId: "minecraft:item", id: `item${++nth}`, isValid: true, location: { ...at }, dimension: W.dim, stack, remove() { this.isValid = false; }, getComponent: (n) => (n === "minecraft:item" ? { itemStack: stack } : undefined) }; W.items.push(e); world.__emit("entitySpawn", { entity: e, cause: "Spawned" }); return e; }
/** One swing: the damage, and the hit and hurt events in either order (the game's isn't documented). */
let hitFirst = true;
async function swing(m, dmg = 6, wait = 12) { if (hitFirst) world.__hit({ damagingEntity: p, hitEntity: m }); m.applyDamage(dmg, { cause: "entityAttack", damagingEntity: p }); if (!hitFirst) world.__hit({ damagingEntity: p, hitEntity: m }); const at = m.hp + dmg; await run(1); const lost = at - m.hp; await run(wait - 1); return lost; }
const shoot = async (m, dmg = 6) => { const at = m.hp; const arrow = { id: `a${++nth}`, typeId: "minecraft:arrow", isValid: true, hasTag: () => false, remove() {} };
  world.__emit("projectileHitEntity", { projectile: arrow, source: p, getEntityHit: () => ({ entity: m }) }); m.applyDamage(dmg, { cause: "projectile", damagingEntity: p, damagingProjectile: arrow }); await run(1); const lost = at - m.hp; await run(11); return lost; };
const mob = (o = {}) => addMob(`z${++nth}`, 0, 2.5, { max: 1000, hp: 900, ...o });
const NEW = ["momentum", "first_blood", "pin", "toll", "huntsman", "venom", "bramble", "soft_landing", "barbed", "evergreen", "everlast", "gleaner"];
ok(NEW.every((id) => get(id)), "all 12 load");

// ---- your hits, on every class's weapon
for (const order of [true, false]) {
  hitFirst = order; const say = order ? "" : " (hurt event first)";
  await start("fighter", { weapon: ["momentum"] }); let m = mob(), l = [];
  for (let k = 0; k < 8; k++) l.push(await swing(m, 10));
  ok(near(l[0], 10) && near(l[1], 10.5) && near(l[2], 11) && near(l[5], 12.5) && near(l[7], 12.5), `Momentum: +5% a hit up to 25%: ${l.map((x) => x.toFixed(1))}${say}`);
  const o = mob(); ok(near(await swing(o, 10), 10) && near(await swing(m, 10), 10), `another mob starts it over${say}`);
  await swing(m, 10); await run(110); ok(near(await swing(m, 10), 10), `and so do 5 seconds without a hit${say}`);
  await swing(m, 10); p.inv[0] = put(WEAPON.fighter, "hand", []); await run(1); ok(near(await swing(m, 10), 10), `off the weapon it does nothing${say}`);
  await start("fighter", { weapon: ["first_blood"] }); m = mob({ hp: 1000 });
  const a = await swing(m, 5), b = await swing(m, 5); ok(near(a, 11) && near(b, 5), `First Blood: 5 becomes ${a}, the next hit ${b}${say}`);
  m.hp = 990; ok(near(await swing(m, 5), 5), `not on a hurt mob${say}`); m.hp = 1000; ok(near(await swing(m, 5), 11), `healed to full, it counts again${say}`);
  await start("fighter", { weapon: ["pin"] }); m = mob(); ok(near(await swing(m, 8), 8), `Pin: nothing on a free mob${say}`); m.addEffect("slowness", 200, {}); ok(near(await swing(m, 8), 10), `25% on a slowed one${say}`);
  await start("fighter", { weapon: ["huntsman"] }); m = mob(); let v = mob({ hp: 3 }); ok(near(await swing(m, 8), 8), `Huntsman: nothing without a kill${say}`);
  await swing(v, 8); const h1 = await swing(m, 8), h2 = await swing(m, 8); ok(near(h1, 12) && near(h2, 8), `after a kill ${h1}, then ${h2}${say}`);
  v = mob({ hp: 3 }); await swing(v, 8); await run(100); ok(near(await swing(m, 8), 8), `gone after 5 seconds${say}`);
}
hitFirst = true;
for (const [cls, type] of Object.entries(WEAPON)) {
  await start(cls, { weapon: ["first_blood"] }); let m = mob({ hp: 1000 }); const hit = cls === "ranger" ? shoot : swing, a = await hit(m, 5);
  await start(cls, {}); m = mob({ hp: 1000 }); const b = await hit(m, 5);
  ok(near(a - b, 6), `${cls}: First Blood adds 3 hearts to a ${cls === "ranger" ? "shot" : "swing"} of the ${type.split(":")[1]}`);
}
// ---- skills: every class's first damage skill, with and without
const act = (cls) => (cls === "ranger" ? "draw" : "use");
async function cast(cls, id, seals, o = {}) {
  await start(cls, { weapon: seals, binds: { [act(cls)]: [...(o.runes ?? []), id] } }); p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 50, xp: 0 } }); const m = mob({ hp: o.hp ?? 900 }); if (o.slow) m.addEffect("slowness", 900, {}); p.look = { x: 0, y: -0.2, z: 0.98 };
  C.setRes(p, cls, 1e6); st(p).cp = 3; o.before?.(m); const at = m.hp; castAction(p, act(cls)); await run(80); return at - m.hp;
}
for (const cls of Object.keys(WEAPON)) {
  let id, plain = 0;
  for (const d of all().filter((x) => x.type === "spell" && x.cls === cls && !x.hold && x.does?.includes("damage")).sort((a, b) => (a.level ?? 1) - (b.level ?? 1))) { plain = await cast(cls, d.id, [], { slow: true }); if (plain > 0) { id = d.id; break; } }
  if (!id) { ok(false, `${cls}: no damage skill to try`); continue; }
  const pin = await cast(cls, id, ["pin"], { slow: true }), fb = await cast(cls, id, ["first_blood"], { hp: 1000 }), base = await cast(cls, id, [], { hp: 1000 });
  ok(near(pin / plain, 1.25, 0.03) && near(fb - base, 6, 0.1), `${cls}: ${id} ${plain.toFixed(1)}, with Pin ${pin.toFixed(1)}; on a full mob ${base.toFixed(1)}, with First Blood ${fb.toFixed(1)}`);
}
{ // together, and with Empower and Mark
  const plain = await cast("fighter", "lunge", [], { slow: true, hp: 1000 }), two = await cast("fighter", "lunge", ["pin", "first_blood"], { slow: true, hp: 1000 });
  ok(near(two, plain * 1.25 + 6, 0.05), `Pin and First Blood add up, they don't multiply: ${plain.toFixed(1)} -> ${two.toFixed(1)}`);
  const e = await cast("mage", "firebolt", [], { slow: true, runes: ["empower"] }), ep = await cast("mage", "firebolt", ["pin"], { slow: true, runes: ["empower"] });
  ok(near(ep, e * 1.25, 0.05), `Pin on top of Empower: ${e.toFixed(1)} -> ${ep.toFixed(1)}`);
}
{ // a crowd: Momentum keeps a count for each mob a skill hits, Huntsman's next hit is the whole skill
  await start("fighter", { weapon: ["momentum"], binds: { use: ["cleave"] } }); p.dp["mcrpg:prog"] = JSON.stringify({ fighter: { lvl: 50, xp: 0 } }); const a = addMob("a", -0.6, 2, { max: 1000 }), b = addMob("b", 0.6, 2, { max: 1000 }); const l = [];
  for (let k = 0; k < 3; k++) { C.setRes(p, "fighter", 99); st(p).combo = 0; const x = a.hp, y = b.hp; castAction(p, "use"); await run(14); l.push([x - a.hp, y - b.hp]); }
  ok(l[0][0] > 0 && near(l[2][0] / l[0][0], 1.1, 0.02) && near(l[2][1] / l[0][1], 1.1, 0.02), `Momentum on two mobs at once: ${l.map((x) => x.map((n) => n.toFixed(2)).join("/"))}`);
}
// ---- Toll, Gleaner, minions' kills
await start("fighter", { weapon: ["toll"] }); p.hp = 10; await swing(mob({ hp: 3 }), 8); ok(p.hp === 12, `Toll: a kill heals a heart (${p.hp})`);
p.hp = 19; await swing(mob({ hp: 3 }), 8); ok(p.hp === 20, "never past full health"); p.hp = 10; p.inv[0] = put(WEAPON.fighter, "hand", []); await run(1); await swing(mob({ hp: 3 }), 8); ok(p.hp === 10, "off the weapon it doesn't");
await start("summoner", { weapon: ["toll"] }); C.setRes(p, "summoner", 80);
{ const wolf = S.summon(p, Object.keys(S.MINIONS)[0], { x: 1, y: 64, z: 1 }, {}); await run(2); p.hp = 10; const m = mob({ hp: 3 }); m.applyDamage(8, { cause: "entityAttack", damagingEntity: wolf }); await run(2); ok(p.hp === 12, `a minion's kill counts (${p.hp})`); }
const inBag = () => p.inv.slice(1).filter((s) => s && !get(s.typeId.split(":")[1])).map((s) => `${s.amount} ${s.typeId.split(":")[1]}`).join(", "), ground = () => W.items.filter((e) => e.isValid).map((e) => e.stack.typeId.split(":")[1]).join(", ");
const killWithDrops = async (m, wait = 0) => { const at = { ...m.location }; m.hp = 1; m.applyDamage(8, { cause: "entityAttack", damagingEntity: p }); if (wait) await run(wait); drop(new ItemStack("minecraft:bone", 2), at); drop(new ItemStack("minecraft:arrow", 1), { ...at, x: at.x + 0.3 }); await run(10); };
await start("fighter", { weapon: ["gleaner"] });
drop(new ItemStack("minecraft:diamond", 1), { x: 0, y: 64, z: 2.5 }); await run(20);
await killWithDrops(mob()); ok(inBag() === "2 bone, 1 arrow" && ground() === "diamond", `Gleaner: the drops are in the bag once (${inBag()}), and what was lying there stays (${ground()})`);
await killWithDrops(mob(), 2); ok(inBag() === "2 bone, 1 arrow, 2 bone, 1 arrow", "drops that come two ticks late too");
{ const a = mob({ hp: 1 }), b = mob({ hp: 1 }), n = inBag().split(", ").length; for (const m of [a, b]) { m.applyDamage(8, { cause: "entityAttack", damagingEntity: p }); drop(new ItemStack("minecraft:string", 1), m.location); } await run(10); ok(inBag().split(", ").length === n + 2, "two mobs killed on one spot: each drop once"); }
{ const m = mob(); drop(new ItemStack("mcrpg:warden_sigil", 1), m.location); m.applyDamage(5000, { cause: "entityAttack", damagingEntity: p }); await run(10); ok(/warden_sigil/.test(ground()), "a boss's sigils are for each player, so they stay"); }
for (let i = 1; i < 36; i++) p.inv[i] ??= new ItemStack("minecraft:dirt", 64);
W.items = []; await killWithDrops(mob()); ok(ground() === "bone, arrow" , `with a full bag they lie where it died (${ground()})`);
await start("fighter", {}); await killWithDrops(mob()); ok(!inBag() && ground() === "bone, arrow", "without the seal nothing moves");
await start("fighter", { chest: ["gleaner"], weapon: ["gleaner"] }); await killWithDrops(mob()); ok(inBag() === "2 bone, 1 arrow", "on two pieces, still once");
{ const friend = addPlayer("friend", 0, 2.5); friend.hp = 1; friend.applyDamage(5, { cause: "fall" }); drop(new ItemStack("minecraft:elytra", 1), friend.location); await killWithDrops(mob()); ok(!/elytra/.test(inBag()), "a player who died there keeps their things"); }
// ---- imbue seals
for (const [id, el] of [["venom", "poison"], ["bramble", "nature"]]) {
  await start("fighter", { weapon: [id] }); const m = mob(); await swing(m); ok(!m.fx.poison && !m.fx.slowness, `${id}: nothing before you use it`);
  tryImbue(p); await run(1); ok(st(p).imbue.el === el && p.msgs.some((t) => /poison|thorns/.test(t)), `${id}: look up + right-click starts it`);
  await swing(m); const f = m.fx.poison ?? m.fx.slowness; ok(id === "venom" ? f?.typeId === "poison" && f.amplifier === 0 && f.duration === 60 : f?.typeId === "slowness" && f.duration === 20 && f.amplifier >= 6, `${id}: ${f?.typeId} ${f?.duration} ticks`);
  ok(marksOf(m).has(id === "venom" ? "poisoned" : "rooted"), `${id}: and its mark is on the mob, for the ${id === "venom" ? "Blast" : "Wildfire"}`);
  await run(480); delete m.fx.poison; delete m.fx.slowness; await swing(m); ok(!m.fx.poison && !m.fx.slowness, `${id}: over after 20 seconds`);
}
await run(60);   // the last toxic cloud is over before the next world
{ await start("fighter", { weapon: ["venom"] }); const m = mob(); tryImbue(p); let bites = 0; m.getEffect = function (n) { const f = this.fx[n]; if (!f || f.until <= system.currentTick) return undefined; return { ...f, duration: f.until - system.currentTick }; };
  const tick = () => { const f = m.getEffect("poison"); if (f && f.duration % 25 === 0) bites++; }; for (let k = 0; k < 8; k++) { world.__hit({ damagingEntity: p, hitEntity: m }); m.applyDamage(3, { cause: "entityAttack", damagingEntity: p }); await run(10, tick); } ok(bites >= 3, `Venom: quick hits don't keep the poison from biting (${bites} bites in 4 seconds)`); }
{ await start("fighter", { weapon: ["bramble"], chest: undefined }); const g = G.gearAt(p, "hand"); const E = await import("./s/engine/gear_edit.js"); ok(fitsGear(get("bramble"), { part: "hand", typeId: "minecraft:iron_sword" }) && !fitsGear(get("bramble"), { part: "chest", typeId: "x" }), "imbue seals only go on weapons"); }
for (const id of ["momentum", "first_blood", "pin", "toll", "huntsman"]) ok(!fitsGear(get(id), { part: "feet" }) && fitsGear(get(id), { part: "hand" }), `${id} goes on a weapon only`);
for (const id of ["soft_landing", "barbed", "evergreen"]) ok(fitsGear(get(id), { part: "feet" }) && !fitsGear(get(id), { part: "hand" }), `${id} goes on armor only`);
for (const id of ["everlast", "gleaner"]) ok(fitsGear(get(id), { part: "feet" }) && fitsGear(get(id), { part: "hand" }), `${id} goes on both`);
// ---- armor
await run(60);
await start("fighter", { chest: ["soft_landing"], feet: ["soft_landing"] }); p.applyDamage(8, { cause: "fall" }); await run(6); ok(p.hp === 16, `Soft Landing on two pieces: a fall for 8 takes 4 (${20 - p.hp})`);
p.hp = 20; await run(12); p.applyDamage(8, { cause: "entityAttack", damagingEntity: mob() }); await run(2); ok(p.hp === 12, "a mob's hit still takes 8");
{ p.hp = 20; await run(12); st(p).soft = { until: system.currentTick + 50, ctx: (await import("./s/engine/api.js")).makeCtx(p, "other", {}) }; p.applyDamage(8, { cause: "fall" }); await run(6); ok(p.hp === 20, `with a skill that gives a fall back, never more than it took (${p.hp})`);
  p.hp = 12; await run(12); p.applyDamage(8, { cause: "fall" }); await run(1); (await import("./s/engine/api.js")).makeCtx(p, "other", {}).healFall(); await run(6); ok(p.hp === 12, `also when the skill comes after (${p.hp})`); }
{ // a fall that would kill: the game's absorption hearts take damage first
  const real = p.applyDamage.bind(p); p.applyDamage = (n, o) => { const f = p.getEffect("absorption"), soak = f ? 4 * (f.amplifier + 1) : 0; p.hp += soak; const r = real(n, o); p.hp = Math.min(p.hp, 20); return r; };
  const fall = async (blocks, hp) => { p.hp = hp; p.removeEffect("absorption"); await run(25); p.dead = false; p.isOnGround = false; p.location.y = 64 + blocks; await run(1); for (let y = blocks; y > 0; y -= 2.5) { p.location.y = 64 + y; await run(1); } p.location.y = 64; p.isOnGround = true; p.applyDamage(blocks - 3, { cause: "fall" }); await run(3); return p.dead ? 0 : p.hp; };
  const { everyTick } = await import("./s/events/loops.js"); void everyTick;
  let a = await fall(25, 20); ok(near(a, 9), `a 25 block fall (22 damage) from full health leaves ${a} instead of killing`); ok(!p.getEffect("absorption"), "and the extra hearts are gone");
  a = await fall(15, 20); ok(near(a, 14), `a 15 block fall is just halved (${a})`);
  a = await fall(50, 20); ok(a === 0, "a 50 block fall still kills: half of it is too much");
}
await start("fighter", { chest: ["barbed"], feet: ["barbed"], weapon: ["momentum", "first_blood"] });
{ const m = mob({ hp: 1000 }); p.applyDamage(3, { cause: "entityAttack", damagingEntity: m }); await run(2); ok(near(1000 - m.hp, 2), `Barbed on two pieces: the mob takes ${1000 - m.hp} (2 = a heart, no First Blood)`);
  await run(12); m.hp = 1000; p.applyDamage(3, { cause: "projectile", damagingEntity: m }); await run(12); p.applyDamage(3, { cause: "entityExplosion", damagingEntity: m }); await run(12); ok(m.hp === 1000, "not for arrows or explosions");
  const f = addPlayer("rival", 0, 1); p.hp = 20; P.setParty(p, true); p.applyDamage(3, { cause: "entityAttack", damagingEntity: f }); await run(12); ok(f.hp === 20, "a party member who hits you takes nothing");
  P.setParty(p, false); p.applyDamage(3, { cause: "entityAttack", damagingEntity: f }); await run(12); ok(near(f.hp, 18), `a rival does (${20 - f.hp})`);
  f.dp["mcrpg:class"] = "fighter"; f.eq.Chest = put("minecraft:diamond_chestplate", "chest", ["barbed"]); f.hp = 20; p.hp = 20; p.applyDamage(3, { cause: "entityAttack", damagingEntity: f }); await run(40); ok(near(f.hp, 18) && near(p.hp, 17), "two players with Barbed don't bounce it back and forth"); }
await start("cleric", { chest: ["evergreen"], feet: ["evergreen"] }); p.hp = 10; C.setRes(p, "cleric", 0); await run(102); ok(p.hp === 11, `Evergreen on two pieces: half a heart in 5 seconds (${p.hp - 10})`); const faith = C.getRes(p, "cleric"); await run(200); ok(p.hp === 13, `10 seconds more: ${p.hp}`);
await run(12); p.applyDamage(1, { cause: "entityAttack", damagingEntity: mob() }); await run(1); { const at = p.hp; await run(190); ok(p.hp === at, "nothing in a fight or just after"); await run(130); ok(p.hp > at, "then it goes on"); } p.eq = {}; C.setRes(p, "cleric", 0); st(p).lastCombat = -999; await run(102); ok(near(C.getRes(p, "cleric"), faith), `and no Faith for it (${faith} with and ${C.getRes(p, "cleric")} without)`); { const at = p.hp; await run(220); ok(p.hp === at, "off the armor it stops"); }
// ---- Everlast
const wear = (s, n) => { if (s) s.damage = (s.damage ?? 0) + n; };
await start("fighter", { weapon: ["everlast"], chest: ["everlast"], feet: [] }); await run(25);
for (let k = 0; k < 20; k++) { wear(p.inv[0], 3); wear(p.eq.Chest, 1); wear(p.eq.Feet, 1); await run(20); } await run(20);
ok(p.inv[0].damage === 30 && p.eq.Chest.damage === 10 && p.eq.Feet.damage === 20, `Everlast: 60, 20 and 20 wear became ${p.inv[0].damage}, ${p.eq.Chest.damage} and (no seal) ${p.eq.Feet.damage}`);
p.inv[0].damage = 5; await run(20); ok(p.inv[0].damage === 5, "a repair stays a repair"); wear(p.inv[0], 4); await run(20); ok(p.inv[0].damage === 7, "and it goes on from there");
{ const s = p.inv[0]; p.inv[0] = undefined; p.inv[5] = s; await run(40); ok(p.inv[5] && !p.inv[0] && p.inv[5].damage === 7, "put away, it isn't copied or touched"); p.inv[0] = p.inv[5]; p.inv[5] = undefined; await run(40); ok(p.inv.filter(Boolean).length === 1 && p.inv[0].damage === 7, "and back in the hand there's still one"); }
{ st(p).draw = { start: system.currentTick, id: 1 }; wear(p.inv[0], 10); await run(40); ok(p.inv[0].damage === 17, "not while a bow is drawn"); st(p).draw = null; await run(20); ok(p.inv[0].damage === 12, "after it, all at once"); }
{ const at = p.inv[0].damage; st(p).lastCombat = system.currentTick + 30; wear(p.inv[0], 4); await run(20); ok(p.inv[0].damage === at + 4, "in a fight the held item isn't touched for 2 points"); wear(p.inv[0], 6); await run(20); ok(p.inv[0].damage === at + 5, "but it is for 5"); st(p).lastCombat = -999; }
{ const used = p.inv[0].dp["mcrpg:gear"]; ok(/everlast/.test(used) && G.readGear(p.inv[0], "hand").seals.includes("everlast"), "what's on the item stays on it"); wear(p.inv[0], 1); await run(1); p.inv[0] = undefined; await run(40); ok(!p.inv.some(Boolean), "an item that broke doesn't come back"); }
ok(!W.errors && !errors.length, `no errors (${errors.slice(0, 3)})`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
