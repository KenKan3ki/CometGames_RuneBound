// Runebound phase 5 checks: the Barbarian (Rage from damage dealt, Frenzy, its 5 skills). Run: sh run_node.sh t_barb.mjs
// rules, the class screen and the HUD. Run: sh run_node.sh t_rb.mjs
import { ItemStack, system } from "@minecraft/server";
import { answers, shown } from "@minecraft/server-ui";
import { mob, world, player, run, log } from "./sim.mjs";
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js");
const { BOOK_UI } = await import("./s/engine/config.js");
const { st } = await import("./s/engine/state.js");
const B = await import("./s/engine/book_screen.js");
const CS = await import("./s/engine/class_screen.js");
const HUD = await import("./s/engine/hud.js");
await import("./s/engine/hud_source.js").then((m) => m.useSpellBookHud());
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const LV = Object.fromEntries(reg.all().map((d) => [d.id, d.level]));
for (const d of reg.all()) d.level = 1;

const z = mob("z", 0, 64, 2.5); const dim = world([z]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.isSneaking = false; p.isValid = true; p.name = "John"; let pitch = 0; p.getRotation = () => ({ x: pitch, y: 0 });
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); },
  addItem: (s) => { const j = inv.findIndex((x) => x && x.typeId === s.typeId && x.maxAmount > 1); if (j >= 0) { inv[j].amount += s.amount; return undefined; } const k = inv.findIndex((x) => !x); if (k < 0) return s; inv[k] = s.clone(); return undefined; } };
const eq = { Head: undefined, Chest: undefined, Legs: undefined, Feet: undefined };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : eq[s]?.clone()), setEquipment: (s, it) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = it?.clone(); else eq[s] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
const health = { currentValue: 20, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : undefined);
let msgs = []; p.onScreenDisplay = { setActionBar: (t) => msgs.push(t), setTitle: (t, o) => { p.lastTitle = t; } };
const tick = async (n) => { for (let i = 0; i < n; i++) { await run(1); if (system.currentTick % 20 === 0) C.tickResource(p, []); } };
const hits = (id) => log.dmg.filter((d) => d[0] === id && typeof d[1] === "number").length;

ok(C.setClass(p, "barbarian") && C.classOf(p) === "barbarian", "pick Barbarian");
ok(C.getRes(p) === 0 && C.resMax(p) === 100, "Rage starts empty, max 100");
ok(C.weaponClassOf("minecraft:iron_axe") === "barbarian" && !C.isClassWeapon("minecraft:iron_pickaxe") && C.isClassWeapon("minecraft:golden_axe"), "axes are the Barbarian's weapon (not pickaxes)");
ok(G.actionsOf("hand", "minecraft:iron_axe").length === 3, "axes get 3 triggers, no hold");
const skills = reg.all().filter((d) => d.cls === "barbarian" && d.type === "spell");
ok(skills.length === 31 && skills.every((d) => d.only === "axe" && d.tools.axe), `31 Barbarian skills, all axe skills (${skills.map((d) => d.id).join(", ")})`);

inv[0] = new ItemStack("minecraft:iron_axe");
const axe = G.gearAt(p, "hand");
axe.data.binds.use[0] = "leap_slam"; axe.data.binds.use_sneak[0] = "earthshaker"; axe.data.binds.hit_mob[0] = "rend";
G.saveGear(p, { part: "hand", typeId: "minecraft:iron_axe" }, axe.data);
msgs = []; castAction(p, "use");
ok(msgs.some((m) => m.includes("Not enough rage (0 of 10)")), "no rage: Leap Slam refused, message says rage (no plural)");
ok(Math.abs(C.onDealDamage(p, 6) - 9) < 1e-6 && Math.abs(C.getRes(p) - 9) < 1e-6, "dealing 6 damage gives 9 rage");
C.setRes(p, "barbarian", 10);
const before = hits("z"); await tick(30); castAction(p, "use"); await tick(25);
ok(Math.abs(C.getRes(p)) < 1e-6 && hits("z") > before, "Leap Slam spends 10 rage and hits the mob where you land");
await tick(200);
ok(C.getRes(p) === 0, "rage stays at 0 (fades out of a fight)");

// Frenzy
C.setRes(p, "barbarian", 99); C.onDealDamage(p, 2);
ok(C.inFrenzy(p) && C.getRes(p) >= 99.9, "rage fills: Frenzy starts");
await tick(30); castAction(p, "use_sneak");
ok(C.getRes(p) > 70, `Earthshaker (40 rage) is free in Frenzy (rage ${C.getRes(p).toFixed(0)}, draining)`);
const r0 = C.getRes(p); C.onDealDamage(p, 10);
ok(C.getRes(p) <= r0 + 1e-6, "no rage gain during Frenzy");
await tick(30);
ok(hits("z") > before + 1, "Earthshaker's shockwave hits the mob");
await tick(160);
ok(!C.inFrenzy(p) && C.getRes(p) < 1, `Frenzy ends after 8 seconds with Rage empty (${C.getRes(p).toFixed(1)})`);

// every skill casts and hits
for (const d of skills.filter((x) => "leap_slam rend throwing_axe war_cry earthshaker".includes(x.id))) {   // the 0.26.0 skills: t_scrolls026.mjs
  C.setRes(p, "barbarian", 100); C.setRes(p, "barbarian", 60);
  const a = G.gearAt(p, "hand"); a.data.binds.use[0] = anywhere(d.id, "use"); G.saveGear(p, { part: "hand", typeId: "minecraft:iron_axe" }, a.data);
  z.location = { x: 0, y: 64, z: 2.5 }; z.isValid = true; z.hp = 20;
  const h0 = log.dmg.length; await tick(30); castAction(p, "use"); await tick(40);
  const got = log.dmg.slice(h0).filter((x) => x[0] === "z");
  const want = d.id === "war_cry" ? got.some((x) => x[1] === "weakness") : got.some((x) => typeof x[1] === "number");
  ok(C.getRes(p) <= 60 - (d.cost ?? 0) + 1e-6 && want, `${d.name} (unlocks at level ${LV[d.id] ?? 1}, ${d.cost ?? 0} rage) casts and lands`);
}
console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
