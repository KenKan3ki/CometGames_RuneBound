// What one player costs the script engine while just standing there, per second: calls to the game, and time.
// Weapon with skills, full class armor, 20 kinds of scroll in the bag. node --jitless comes closest to the game's engine (no JIT).
//   sh replay.sh's folder layout; run with: sh idle_cost.sh <scripts folder>
import { ItemStack, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
import { readFileSync } from "fs"; void readFileSync;
await import("./s/main.js"); const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), REG = await import("./s/engine/registry.js");
const W = newWorld({}), calls = {}; const n = (k) => { calls[k] = (calls[k] ?? 0) + 1; };
for (const k of ["getEntities", "getPlayers", "getBlock"]) { const f = W.dim[k]; W.dim[k] = (...a) => { n(k); return f.apply(W.dim, a); }; }
for (const k of ["getDynamicProperty", "getLore"]) { const f = ItemStack.prototype[k]; ItemStack.prototype[k] = function (...a) { n(k); return f.apply(this, a); }; }
const p = addPlayer("P", 0, 0); p.isOnGround = true;
for (const k of ["getDynamicProperty", "getEffect", "getHeadLocation", "getViewDirection", "getGameMode"]) { const f = p[k]; p[k] = (...a) => { n(k); return f.apply(p, a); }; }
const cont = p.getComponent("minecraft:inventory").container, eq = p.getComponent("minecraft:equippable"), base = p.getComponent;
const c2 = { size: 36, getItem: (i) => { n("getItem"); return cont.getItem(i); }, setItem: cont.setItem, addItem: cont.addItem }, e2 = { getEquipment: (s) => { n("getEquipment"); return eq.getEquipment(s); }, setEquipment: eq.setEquipment };
p.getComponent = (x) => { n("getComponent"); return x === "minecraft:inventory" ? { container: c2 } : x === "minecraft:equippable" ? e2 : base(x); };
p.dp["mcrpg:started"] = true; C.setClass(p, "mage");
const bind = (t, part, f) => { const s = new ItemStack(t), d = G.readGear(s, part); f(d); G.writeGear(s, d); return s; };
p.inv[0] = bind("mcrpg:wand", "hand", (d) => { d.binds.use = ["empower", "firebolt", null, null]; d.binds.hold[0] = "meteor"; d.binds.hit_mob[0] = "arcane_bolt"; if (process.argv[2] === "seal") d.seals[0] = "fire_seal"; });
["Head", "Chest", "Legs", "Feet"].forEach((s, i) => { p.eq[s] = bind(`mcrpg:runecaster_${["helmet", "chestplate", "leggings", "boots"][i]}`, "chest", (d) => { d.binds.hurt[0] = "blink"; }); });
REG.all().slice(0, 20).forEach((d, i) => { p.inv[i + 1] = new ItemStack(`mcrpg:${d.id}`, 3); });
await run(200); for (const k in calls) delete calls[k];
const T = 2000, a = process.hrtime.bigint(); for (let i = 0; i < T; i++) system.tick(); const ms = Number(process.hrtime.bigint() - a) / 1e6, sec = T / 20;
const total = Object.values(calls).reduce((x, y) => x + y, 0); void world;
console.log(`per second: ${(total / sec).toFixed(0)} calls to the game, ${(ms / sec).toFixed(3)} ms |`, Object.entries(calls).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(v / sec).toFixed(1)}`).join(", "));
