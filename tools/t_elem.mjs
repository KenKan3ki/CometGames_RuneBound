// Phase 4 checks in the mock game: element marks and reactions, imbue seals (charge, use, refill, one per item).
import { ItemStack, system } from "@minecraft/server";
import { world, player, mob, run, log } from "./sim.mjs";
const E = await import("./s/engine/elements.js");
const { makeCtx } = await import("./s/engine/api.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const I = await import("./s/engine/imbue.js");
const { st } = await import("./s/engine/state.js");
const B = (await import("./s/engine/book_screen.js")).__test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const a = mob("a", 0, 64, 3), b = mob("b", 2, 64, 3), c = mob("c", 0, 64, 12);
for (const m of [a, b, c]) { m.getComponent = () => ({ currentValue: m.hp, effectiveMax: 20 }); m.matches = () => true; m.extinguishFire = () => { log.dmg.push([m.id, "out"]); }; }
const dim = world([a, b, c]);
const p = player(dim); p.typeId = "minecraft:player";
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.isSneaking = false; p.getRotation = () => ({ x: 0, y: 0 }); p.location = { x: 0, y: 64, z: 0 };
let bar = []; p.onScreenDisplay = { setActionBar: (t) => bar.push(t) }; p.playSound = () => {};
const inv = [new ItemStack("minecraft:iron_sword")];
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[0] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
p.getComponent = (n) => (n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20 } : n === "minecraft:inventory" ? { container: { size: 2, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s; } } } : undefined);
C.setClass(p, "mage");
const ctx = () => makeCtx(p, "wand", { cls: "mage" });
const effects = (id) => log.dmg.filter((d) => d[0] === id);

// Wet + Storm: Shocked jumps to the other wet mob
ctx().apply(a, { damage: 2 }, undefined, "water"); ctx().apply(b, { damage: 2 }, undefined, "water");
ok(E.marksOf(a).has("wet") && E.marksOf(b).has("wet"), "water hits leave Wet");
log.dmg.length = 0; await run(12);
ctx().apply(a, { damage: 4 }, undefined, "storm");
ok(effects("b").some((d) => d[2] === "lightning") && effects("a").some((d) => d[1] === "slowness" && d[3] === 255), "Wet + Storm: Shocked jumps to the other wet mob and stuns");
ok(!E.marksOf(a).has("wet"), "the Wet mark is used up");
// Wet + Frost: Frozen, then a Fighter hit shatters it
await run(12); ctx().apply(c, { damage: 1 }, undefined, "water"); await run(12);
ctx().apply(c, { damage: 1 }, undefined, "frost");
ok(E.marksOf(c).has("frozen"), "Wet + Frost: Frozen");
await run(12); log.dmg.length = 0;
C.setClass(p, "fighter");
makeCtx(p, "sword", { cls: "fighter" }).apply(c, { damage: 2 }, undefined, "steel");
ok(!E.marksOf(c).has("frozen") && effects("c").filter((d) => typeof d[1] === "number").length >= 2, "a Fighter hit shatters Frozen for bonus damage");
C.setClass(p, "mage");
// Chilled + Fire: Melt
await run(12); ctx().apply(b, { damage: 2 }, undefined, "frost"); await run(12); log.dmg.length = 0;
ctx().apply(b, { damage: 4 }, undefined, "fire");
ok(effects("b").filter((d) => d[2] === "fire").length >= 2 && !E.marksOf(b).has("chilled"), "Chilled + Fire: Melt adds a big hit and clears the chill");
// Burning + Water: Steam
await run(12); log.dmg.length = 0;
ctx().apply(b, { damage: 1 }, undefined, "water");
ok(effects("b").some((d) => d[1] === "out") && effects("a").some((d) => d[1] === "blindness"), "Burning + Water: Steam puts the fire out and blinds mobs nearby");

// Imbue seals
const g = G.gearAt(p, "hand"); g.data.seals[0] = "fire_seal"; G.saveGear(p, { part: "hand", typeId: "minecraft:iron_sword" }, g.data);
C.setClass(p, "fighter");
ok(I.tryImbue(p) && I.imbuedElement(p) === "fire", "a full Fire Seal: look up + right-click imbues fire");
ok(I.chargeOf(p, G.gearAt(p, "hand").id) < 1, "the seal is empty after use");
await run(390);
ok(I.imbuedElement(p) === "fire" && I.chargeOf(p, G.gearAt(p, "hand").id) < 1, "it lasts, and doesn't refill yet");
await run(12);
ok(!I.imbuedElement(p), "the imbue ends after 20 seconds");
bar = []; I.tryImbue(p);
ok(!bar.length && !I.imbuedElement(p), "an empty seal does nothing, and shows no text");
await run(1180);
ok(I.chargeOf(p, G.gearAt(p, "hand").id) < 100, "not full yet after 59 seconds");
await run(20);
ok(I.chargeOf(p, G.gearAt(p, "hand").id) >= 100, "it refills in 60 seconds once it's over");
// 0.60.0, two small bugs of the audit: a clock set back, and the list of reactions
{ const id = G.gearAt(p, "hand").id, was = props["mcrpg:imbue"]; props["mcrpg:imbue"] = JSON.stringify({ [id]: { c: 0, t: system.currentTick + 90000 } }); ok(I.chargeOf(p, id) === 100, "a world clock set back: the seal is full, not stuck"); props["mcrpg:imbue"] = was; }
{ const { cooldown } = E.__test; for (let k = 0; k < 400; k++) cooldown.set(`old${k}`, system.currentTick - 50); ctx().apply(a, { damage: 1 }, undefined, "water"); await run(12); ctx().apply(a, { damage: 1 }, undefined, "storm"); ok(cooldown.size < 5, `mobs that reacted long ago are forgotten (${cooldown.size} left)`); }
// One imbue seal per item, only on the hand item
const s0 = B.newState("table"); s0.ref = { part: "hand", typeId: "minecraft:diamond_sword" };
inv[0] = new ItemStack("minecraft:diamond_sword");
const d2 = G.gearAt(p, "hand").data; d2.seals[0] = "fire_seal";
s0.sel = { from: "item", id: "frost_seal" };
const fits = (await import("./s/engine/book_screen.js"));
// fits() is internal: go through the editor render and check the socket states
G.saveGear(p, { part: "hand", typeId: "minecraft:diamond_sword" }, d2);
s0.view = "seals"; s0.sel = null; s0.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "minecraft:diamond_sword" };
inv[1] = new ItemStack("mcrpg:frost_seal", 1);
B.addItem(p, s0, "frost_seal");
const sealsNow = G.gearAt(p, "hand").data.seals;
ok(!sealsNow.includes("frost_seal") && /One imbue seal/.test(s0.msg), `a second imbue seal doesn't go on until the Fire Seal comes off (${s0.msg})`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
