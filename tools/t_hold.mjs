// 0.1.1: hold to charge, driven through main.js's own event handlers in the mock game.
// Checks: a click casts Right-click; a full hold casts Hold only, even when the game restarts the use while the
// button is still down and the player then lets go (the 0.1.0 bug cast Right-click there).
import { ItemStack, system, world } from "@minecraft/server";
import { player, world as mkWorld, run } from "./sim.mjs";
const subs = {};
const rec = new Proxy({}, { get: (_, name) => ({ subscribe: (fn) => { (subs[name] ??= []).push(fn); return fn; }, unsubscribe() {} }) });
world.afterEvents = rec;
const dim = mkWorld([]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.typeId = "minecraft:player"; p.isValid = true; p.isSneaking = false; p.getRotation = () => ({ x: 0, y: 0 }); p.isOnGround = true; p.location = { x: 0, y: 64, z: 0 };
const wand = new ItemStack("mcrpg:wand");
const eq = { getEquipment: (s) => (s === "Mainhand" ? wand.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") Object.assign(wand, it); return true; } };
p.getComponent = (n) => (n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20 } : n === "minecraft:equippable" ? eq : n === "minecraft:inventory" ? { container: { size: 0, getItem() {} } } : undefined);
p.getGameMode = () => "survival"; p.onScreenDisplay = { setActionBar() {}, setTitle() {} }; p.addEffect = () => {}; p.removeEffect = () => {}; p.playSound = () => {}; p.sendMessage = () => {};
globalThis.__players = [p];
await import("./s/main.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const cast = await import("./s/engine/cast.js");
for (const d of (await import("./s/engine/registry.js")).all()) d.level = 1;   // every skill unlocked here
C.setClass(p, "mage"); C.RESOURCES.mana.perSec = 0;   // no regen, so every cast shows in the mana left
const g = G.gearAt(p, "hand"); g.data.binds.use[0] = "arcane_bolt"; g.data.binds.hold[0] = "meteor";
G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, g.data);
const fire = (name) => { for (const fn of subs[name] ?? []) fn({ source: p, itemStack: wand.clone() }); };
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const mana = () => C.getRes(p, "mage");
await run(5); console.log("subs:", Object.keys(subs).join(","), "| gear:", JSON.stringify(G.gearAt(p, "hand")?.data.binds)); p.onScreenDisplay.setActionBar = (t) => console.log("   bar:", t);
// click: use + start, release 3 ticks later
props["mcrpg:mana"] = 100; fire("itemUse"); fire("itemStartUse"); await run(3); fire("itemReleaseUse"); fire("itemStopUse"); await run(5);
ok(mana() === 93, `a click casts Arcane Bolt (mana ${mana()})`);
// 0.22.1: the game never completes the use any more; the script counts the rounds: 30 ticks of channelling, 12 of rest, again.
await run(20); props["mcrpg:mana"] = 100;
fire("itemUse"); fire("itemStartUse"); await run(29); ok(mana() === 100, `nothing before the channel is full (mana ${mana()})`);
await run(5); fire("itemReleaseUse"); fire("itemStopUse"); await run(10);
ok(mana() === 64, `full hold casts Meteor only, no Arcane Bolt after letting go (mana ${mana()})`);
await run(20); props["mcrpg:mana"] = 100;
fire("itemUse"); fire("itemStartUse"); await run(31); const one = mana(); await run(40); const wait = mana(); await run(3); const two = mana();
ok(one === 64 && wait === 64 && two === 28, `holding on: Meteor again after the rest and a new full channel (mana ${one}, ${wait}, ${two})`);
await run(15); fire("itemReleaseUse"); fire("itemStopUse"); await run(10); ok(mana() === 28, `let go just after it: no click, nothing spent (mana ${mana()})`);
await run(20); props["mcrpg:mana"] = 60; let hurt = 0; p.applyDamage = (n) => { hurt += n; return true; };
fire("itemUse"); fire("itemStartUse"); await run(130); fire("itemReleaseUse"); await run(5);
ok(mana() === 24 && hurt === 0, `holding on without the mana never spends hearts (mana ${mana()}, damage ${hurt})`);
// no Hold skill: right-click again once a round while held
g.data.binds.hold[0] = null; g.data.binds.hold.length = 0; G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, g.data);
await run(20); props["mcrpg:mana"] = 100; fire("itemUse"); fire("itemStartUse"); await run(3); const r1 = mana(); await run(36); const r2 = mana(); await run(6); const r3 = mana(); fire("itemReleaseUse"); await run(60);
ok(r1 === 93 && r2 === 93 && r3 === 86 && mana() === 86, `held without a Hold skill: Arcane Bolt at once, then every 2.1 s (mana ${r1}, ${r2}, ${r3}, ${mana()})`);
g.data.binds.hold = ["meteor"]; G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, g.data);
// a new click a moment later works again
await run(20); props["mcrpg:mana"] = 100; fire("itemUse"); fire("itemStartUse"); await run(3); fire("itemReleaseUse"); await run(5);
ok(mana() === 93, `the next real click casts again (mana ${mana()})`);
// 0.59.0: aiming at a block (the ground in front of you) counts as the same press: a hold casts only Hold, a click still casts Right-click once
const onBlock = () => { for (const fn of subs.playerInteractWithBlock ?? []) fn({ player: p, itemStack: wand.clone(), block: { typeId: "minecraft:stone" }, isFirstEvent: true }); };
await run(40); props["mcrpg:mana"] = 100; onBlock(); fire("itemUse"); fire("itemStartUse"); await run(20); const early = mana(); await run(12); fire("itemReleaseUse"); await run(5);
ok(early === 100 && mana() === 64, `held while aiming at a block: Meteor only (mana ${early}, ${mana()})`);
await run(40); props["mcrpg:mana"] = 100; onBlock(); fire("itemUse"); fire("itemStartUse"); await run(3); fire("itemReleaseUse"); await run(5); ok(mana() === 93, `a click on a block casts once (mana ${mana()})`);
await run(40); props["mcrpg:mana"] = 100; onBlock(); await run(5); ok(mana() === 93, `and also when the game sends nothing else (mana ${mana()})`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
