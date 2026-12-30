// Loads main.js in the mock game (every module, every subscription) and runs a few seconds of ticks with a player.
import { system } from "@minecraft/server";
import { world, player, run } from "./sim.mjs";
const dim = world([]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.isSneaking = false; p.getRotation = () => ({ x: 0, y: 0 }); p.isOnGround = true; p.location = { x: 0, y: 64, z: 0 };
p.getComponent = (n) => (n === "minecraft:health" ? { currentValue: 20 } : n === "minecraft:equippable" ? { getEquipment: () => undefined } : n === "minecraft:inventory" ? { container: { size: 0, getItem() {} } } : undefined);
p.getGameMode = () => "survival"; p.onScreenDisplay = { setActionBar() {}, setTitle(t) { p.t = t; } };
globalThis.__players = [p];
await import("./s/main.js");
const C = await import("./s/engine/classes.js");
await run(100);
C.setClass(p, "fighter"); C.setRes(p, "fighter", 1);
await run(130);
console.log(C.getRes(p, "fighter") > 2.9 ? "ok   main loads, ticks run, actions refill" : "FAIL refill " + C.getRes(p, "fighter"), "| HUD:", p.t);
// phase 5: the Rogue's dagger hit (backstab, from Vanish) as main.js answers it
const M = await import("./s/events/melee.js");
const { st: ST } = await import("./s/engine/state.js");
C.setClass(p, "rogue");
const hurt = [];
const mobB = { id: "mb", typeId: "minecraft:zombie", isValid: true, location: { x: 0, y: 64, z: 2 },
  getViewDirection: () => ({ x: 0, y: 0, z: 1 }),   // looking away from the player at z 0: hit from behind
  getComponent: (n) => (n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20 } : undefined),
  applyDamage(a) { hurt.push(a); }, addEffect() {}, applyKnockback() {} };
M.rogueHit(p, mobB);
const backstab = hurt.length === 1 && hurt[0] >= 3;
ST(p).vanishUntil = 1e9; p.removeEffect = () => {}; M.rogueHit(p, mobB);
console.log(backstab && hurt[1] >= 9 && C.comboPoints(p) === 2 && ST(p).vanishUntil === 0
  ? "ok   Rogue dagger hits: combo points, backstab bonus, Vanish bonus that ends it" : `FAIL rogue hits ${JSON.stringify(hurt)} cp ${C.comboPoints(p)}`);
