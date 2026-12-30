// The fixes from the audit of 0.55.0, each played in the mock game: Soulbound on the death screen, mobs that load again, kills by fire, the pitchfork's
// crow, and Strawjack's flock. (His Worn Scrolls: t_strawjack.mjs. Crows over a grave: mobs/crow.mjs.) Run: sh run_node.sh t_audit.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
const errors = []; console.warn = (t) => errors.push(String(t));
// items with wear, enchantments and a colour, as in the game
const plain = ItemStack.prototype.getComponent, copy = ItemStack.prototype.clone;
ItemStack.prototype.getComponent = function (n) { const s = this;
  if (n === "minecraft:enchantable") return { getEnchantments: () => (s.ench ?? []).map(([id, level]) => ({ type: { id }, level })), addEnchantment: (e) => { (s.ench ??= []).push([e.type.id, e.level]); } };
  if (n === "minecraft:dyeable" && /leather/.test(s.typeId)) return { get color() { return s.dye; }, set color(c) { s.dye = c; } };
  return plain.call(this, n); };
ItemStack.prototype.clone = function () { return Object.assign(copy.call(this), { ench: this.ench?.map((e) => [...e]), dye: this.dye }); };
globalThis.__durable = { "minecraft:leather_chestplate": 80 };
await import("./s/main.js");
const G = await import("./s/engine/gear.js"), H = await import("./s/engine/hits.js"), A = await import("./s/engine/api.js"), P = await import("./s/mobs/pitchfork.js"), S = await import("./s/engine/seals.js"), { killXp } = await import("./s/engine/levels.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
let w, p, made; world.getAbsoluteTime = () => 1e6 + system.currentTick;
async function scene(cls = "mage", lvl = 1) {
  w = newWorld(); await run(1); p = addPlayer(`p${system.currentTick}`); w.players = [p]; made = [];
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:gates"] = "[10,20]"; p.dp["mcrpg:started"] = true;
  w.dim.spawnItem = (s, l) => { const e = { typeId: "minecraft:item", id: `i${made.length}`, isValid: true, location: { ...l }, dimension: w.dim, stack: s.clone(), getComponent: () => ({ itemStack: e.stack.clone() }), remove() { e.isValid = false; } }; made.push(e); return e; };
  const near = w.dim.getEntities; w.dim.getEntities = (o = {}) => (o.type === "minecraft:item" ? made.filter((e) => e.isValid) : near(o));
}
const xp = () => { const r = JSON.parse(p.dp["mcrpg:prog"])[p.dp["mcrpg:class"]]; return r.lvl * 1000 + r.xp; }, on = () => made.filter((e) => e.isValid).map((e) => e.stack.typeId);
const jack = (state = 1, hp = 160) => { const e = addMob("jack", 0, 4, { type: "mcrpg:strawjack", max: 160, hp, families: ["strawjack", "monster", "mob"] }); e.getProperty = () => state; e.getHeadLocation = () => ({ x: 0, y: 66, z: 4 }); return e; };

// ---- Soulbound
const armor = () => { const s = new ItemStack("minecraft:leather_chestplate"), d = G.readGear(s, "chest"); d.seals[0] = "soulbound"; d.binds.hurt[0] = "frost_armor"; G.writeGear(s, d); s.setDynamicProperty(G.HOLDER, p.id); s.nameTag = "Old Faithful"; s.damage = 31; s.ench = [["protection", 4], ["mending", 1]]; s.dye = { red: 1, green: 0, blue: 0.5 }; return s; };
const die = async () => { p.hp = 0; w.dim.spawnItem(armor(), p.location); w.dim.spawnItem(new ItemStack("minecraft:diamond_sword"), p.location); world.__emit("entityDie", { deadEntity: p, damageSource: { cause: "fall" } }); await run(5); };
const bag = () => p.inv.filter(Boolean), whole = (s) => s?.nameTag === "Old Faithful" && s.damage === 31 && JSON.stringify(s.ench) === '[["protection",4],["mending",1]]' && s.dye?.blue === 0.5 && G.readGear(s, "chest").binds.hurt[0] === "frost_armor" && !G.readGear(s, "chest").seals[0];
await scene(); await die(); ok(on().join() === "minecraft:diamond_sword" && !bag().length, "you die: the Soulbound piece is off the ground, the sword isn't");
p.hp = 20; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); ok(bag().length === 1 && whole(bag()[0]), "respawn: it's back, as it was, without the seal");
world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); ok(bag().length === 1, "the next respawn doesn't give it again");
for (const closed of [false, true]) for (const dead of [false, true]) {
  await scene(); await die(); world.__emit("playerLeave", { playerId: p.id }); await run(5); if (closed) S.__test.kept.clear();
  p.hp = dead ? 0 : 20; world.__emit("playerSpawn", { player: p, initialSpawn: true }); await run(70); const early = bag().length; if (dead) { p.hp = 20; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); }
  ok(early === (dead ? 0 : 1) && bag().length === 1 && whole(bag()[0]), `leave on the death screen${closed ? ", the world closes too" : ""}, come back ${dead ? "still dead, then respawn" : "alive"}: it's there, once, with its wear, enchantments, colour and scrolls`);
}
await scene(); { const set = p.setDynamicProperty; p.setDynamicProperty = (k, v) => { if (k === "mcrpg:soulbound" && v) throw new Error("full"); set.call(p, k, v); }; await die(); ok(on().includes("minecraft:leather_chestplate"), "it can't be saved: it stays on the ground"); errors.length = 0; }
await scene(); p.hp = 0; w.dim.spawnItem(armor(), p.location); world.__emit("entityDie", { deadEntity: p, damageSource: { cause: "fall" } }); await run(1); p.isValid = false; await run(5); ok(on().length === 1, "gone within two ticks: it stays on the ground");

await scene(); p.hp = 0; w.dim.spawnItem(armor(), p.location); world.__emit("entityDie", { deadEntity: p, damageSource: { cause: "fall" } }); p.hp = 20; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(5); ok(!on().length && bag().length === 1 && whole(bag()[0]) && !p.dp["mcrpg:soulbound"], "the game rule for respawning at once: it's there right away, not after the next death");
// two deaths in a row, each with a seal; a full bag; the text of a whole outfit with long names, scrolls everywhere and enchantments
await scene(); await die(); p.hp = 20; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); p.inv.fill(undefined); await die(); p.hp = 20; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); ok(bag().length === 1 && whole(bag()[0]), "a second death with another seal: that one, once");
await scene(); await die(); for (let i = 0; i < p.inv.length; i++) p.inv[i] = new ItemStack("minecraft:dirt", 64); p.hp = 20; made.length = 0; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); ok(on().join() === "minecraft:leather_chestplate" && whole(made[0].stack), "a full bag: it lies at your feet");
await scene(); { const LIMIT = 32767, set = p.setDynamicProperty; let most = 0; p.setDynamicProperty = (k, v) => { if (typeof v === "string") { const n = Buffer.byteLength(v); if (k === "mcrpg:soulbound") most = Math.max(most, n); if (n > LIMIT) throw new Error("too long"); } set.call(p, k, v); };
  const full = (type, part, spell, seal) => { const s = new ItemStack(type), d = G.readGear(s, part); for (const a in d.binds) d.binds[a] = d.binds[a].map(() => spell); d.seals = d.seals.map((_, i) => (i ? seal : "soulbound")); G.writeGear(s, d); s.setDynamicProperty(G.HOLDER, p.id); s.nameTag = "N".repeat(50); s.ench = Array.from({ length: 8 }, (_, i) => [`minecraft:long_enchantment_${i}`, 5]); return s; };
  const drop = (n) => { for (let i = 0; i < n; i++) for (const [t, part, sp] of [["minecraft:netherite_sword", "hand", "cleave"], ["minecraft:netherite_helmet", "head", "frost_armor"], ["minecraft:netherite_chestplate", "chest", "frost_armor"], ["minecraft:netherite_leggings", "legs", "frost_armor"], ["minecraft:netherite_boots", "feet", "frost_armor"]]) w.dim.spawnItem(full(t, part, sp, "everlast"), p.location); };
  const outfit = async (n) => { made.length = 0; most = 0; p.inv.fill(undefined); p.hp = 0; drop(n); world.__emit("entityDie", { deadEntity: p, damageSource: { cause: "fall" } }); await run(5); const left = on().length; p.hp = 20; world.__emit("playerSpawn", { player: p, initialSpawn: false }); await run(3); return [left, bag().length]; };
  const [l1, b1] = await outfit(1); ok(l1 === 0 && b1 === 5, `a whole outfit fits in one property: ${most} of ${LIMIT} bytes`); const [l6, b6] = await outfit(6); ok(l6 > 0 && l6 + b6 === 30, `30 such pieces don't: ${b6} come back, ${l6} stay on the ground, none is lost`); errors.length = 0; }

// ---- mobs that load again
await scene("mage", 25); { const z = addMob("z", 0, 6, { hp: 20, max: 20 }); z.health.resetToMaxValue = () => { z.hp = z.health.effectiveMax; };
  world.__emit("entitySpawn", { entity: z, cause: "Spawned" }); await run(3); ok(z.hp === 36, `it grows when it spawns (${z.hp})`); z.hp = 5; world.__emit("entitySpawn", { entity: z, cause: "Loaded" }); await run(3); ok(z.hp === 5, "loaded again: still as hurt as it was");
  const far = addMob("far", 0, 6, { hp: 9, max: 20 }), born = addMob("born", 0, 6, { hp: 20, max: 20 }); for (const e of [far, born]) { e.health.resetToMaxValue = () => { e.hp = e.health.effectiveMax; }; world.__emit("entitySpawn", { entity: e, cause: "Loaded" }); } await run(3);
  ok(far.hp === 9 && born.hp === 36, `"Loaded" for one that never grew: hurt, it stays as it is (${far.hp}); whole, like a structure's first mobs, it grows (${born.hp})`); }

// ---- kills by fire
const burn = async (e, n) => { for (let i = 0; i < n; i++) { await run(20); if (!e.dead) e.applyDamage(1, { cause: "fireTick" }); } await run(3); };
for (const [name, lit, secs, want] of [["a hit, then 9 seconds of fire", (e) => { e.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); }, 9, true], ["a skill that only sets it on fire", (e) => A.makeCtx(p, "wand", { cls: "mage" }).burn(e, 9), 9, true], ["nobody", () => {}, 9, false],
  ["a skeleton, after your hit", (e) => { e.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); }, 9, true]]) {
  await scene(); const e = jack(1, 9 + (/hit/.test(name) ? 1 : 0)), was = xp(); lit(e); if (/skeleton/.test(name)) { await run(12); e.hp += 1; e.applyDamage(1, { cause: "projectile", damagingEntity: addMob("s", 9, 9) }); } await burn(e, secs);
  ok(e.dead && (xp() - was > 0) === want && on().includes("mcrpg:worn_scroll") === want, `burned to death by ${name}: ${want ? "your kill, XP and Worn Scroll" : "nothing"}`);
}
await scene(); { const { st } = await import("./s/engine/state.js"), z = addMob("z", 0, 4, { hp: 3, max: 20 }), now = system.currentTick; st(p).imbue = { el: "fire", seal: "fire_seal", gid: "x", from: now, until: now + 400, n: 0, struck: new Set() }; const until = now + 400;
  z.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); await burn(z, 3); ok(z.dead && st(p).imbue.until === until + 40, `a kill by fire keeps an imbue seal on for 2 seconds more, once (${st(p).imbue.until - until} ticks)`); }
await scene(); { const e = jack(1, 5), was = xp(); e.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); await run(110); e.applyDamage(9, { cause: "fall" }); await run(3); ok(e.dead && xp() === was, "your hit was more than 5 seconds ago: not your kill"); }

// ---- the pitchfork's crow
const crow = async (type, o) => { await scene("fighter"); const e = addMob("x", 0, 3, { type, max: 30, ...o }); await run(12); world.__emit("projectileHitEntity", { projectile: { typeId: P.HELPER }, source: p, getEntityHit: () => ({ entity: e }) }); await run(3); return e.hp; };
for (const [type, o] of [["mcrpg:spirit_wolf", {}], ["minecraft:villager_v2", {}], ["minecraft:wandering_trader", {}]]) ok(await crow(type, o) === 30, `the crow leaves ${type} alone`);
await scene(); ok(await crow("minecraft:wolf", { owner: "x" }) === 30 && await crow("minecraft:zombie_villager_v2", {}) === 27 && await crow("minecraft:zombie", {}) === 27, "and a tame wolf, but not a zombie or a zombie villager");
await scene("fighter"); { p.inv[0] = new ItemStack(P.PITCHFORK); let sent = 0; const spawn = w.dim.spawnEntity; w.dim.spawnEntity = (t, at) => { if (t !== P.HELPER) return spawn(t, at); sent++; return { getComponent: () => undefined, typeId: t }; };
  const ctx = A.makeCtx(p, "sword", { cls: "fighter" }).sure(), z = addMob("z", 0, 3, { max: 1e6, hp: 1e6 }); z.getHeadLocation = () => ({ x: 0, y: 65.6, z: 3 });
  for (let i = 0; i < 300; i++) { ctx.hurt(z, 4, "entityAttack", "steel"); await run(12); } const skills = sent; for (let i = 0; i < 300; i++) { z.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(12); }
  ok(skills === 0 && sent > 50 && sent < 100, `300 hits of a skill send no crow, 300 swings send ${sent}`); }

await scene("fighter"); { p.inv[0] = new ItemStack(P.PITCHFORK); let sent = 0; w.dim.spawnEntity = (t) => { sent += t === P.HELPER ? 1 : 0; return { getComponent: () => undefined, typeId: t }; }; const z = addMob("z", 0, 3, { max: 1e6, hp: 1e6 }); z.getHeadLocation = () => ({ x: 0, y: 65.6, z: 3 });
  for (let i = 0; i < 200; i++) { z.applyDamage(5, { cause: "somethingNew", damagingEntity: p }); await run(12); } const odd = sent; const EL = (await import("./s/engine/fx.js")).ELEMENTS ?? {}; const causes = [...new Set(Object.values(EL).map((x) => x.cause).filter(Boolean))];
  ok(odd > 25 && causes.length > 3 && causes.every((c) => !P.oddJab(c)) && ["projectile", "fireTick", "thorns", "entityExplosion", "sonicBoom"].every((c) => !P.oddJab(c)), `if Minecraft names a jab some other way it still sends them (${odd} of 200), and none of the ${causes.length} causes skills use does`); }

// ---- Strawjack as a flock
for (const [state, hurt] of [[2, false], [1, true]]) { await scene(); const e = jack(state); if (state === 2) e.applyDamage = () => false; const ctx = A.makeCtx(p, "wand", { cls: "mage" }).sure(); for (let i = 0; i < 8; i++) { ctx.hurt(e, 6, "magic", "arcane"); await run(4); } ok((e.hp < 160) === hurt, `quick skills on him ${hurt ? "standing: they hurt" : "as a flock: nothing"} (${e.hp})`); }
ok(!errors.length, `no errors ${[...new Set(errors)].slice(0, 3)}`);
console.log(bad ? `${bad} FAILED` : "all good"); process.exit(bad ? 1 : 0);
