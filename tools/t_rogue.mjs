// Runebound phase 5 checks: the Rogue (dagger, Energy, combo points, Vanish, taunt bonus, its 5 skills). Run: sh run_node.sh t_rogue.mjs
// rules, the class screen and the HUD. Run: sh run_node.sh t_rb.mjs
import { ItemStack, system } from "@minecraft/server";
import { answers, shown } from "@minecraft/server-ui";
import { mob, world, player, run, log } from "./sim.mjs";
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const Taunt = await import("./s/engine/taunt.js");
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
const effects = []; p.addEffect = (n, t, o) => { effects.push([n, t, o?.amplifier]); };
dim.getPlayers = () => [p];
const { toolOf } = await import("./s/engine/config.js");
const dmgOn = (id, from) => log.dmg.slice(from).filter((x) => x[0] === id && typeof x[1] === "number").reduce((t, x) => t + x[1], 0);

ok(C.setClass(p, "rogue") && C.classOf(p) === "rogue", "pick Rogue");
ok(C.getRes(p) === 60 && C.resMax(p) === 60, "Energy starts full, max 60");
ok(C.weaponClassOf("mcrpg:dagger") === "rogue" && toolOf("mcrpg:dagger") === "dagger" && C.isClassWeapon("mcrpg:dagger"), "the dagger is the Rogue's weapon");
ok(G.actionsOf("hand", "mcrpg:dagger").map((a) => a.id).join() === "use,use_sneak,hit_mob,hold", "the dagger gets 4 triggers, Hold too (0.55.0)");
const skills = reg.all().filter((d) => d.cls === "rogue" && d.type === "spell");
ok(skills.length === 31 && skills.every((d) => d.only === "dagger" && d.tools.dagger), `31 Rogue skills, all dagger skills (${skills.map((d) => d.id).join(", ")})`);
C.setRes(p, "rogue", 0); await tick(40);
ok(Math.abs(C.getRes(p) - 20) < 1e-6, "Energy refills 10 a second");
ok(C.addCombo(p) === 1 && C.addCombo(p, 9) === 5 && C.comboPoints(p) === 5, "combo points add up to 5 at most");
await tick(220);
ok(C.comboPoints(p) === 0, "combo points fade after 10 s out of a fight");

inv[0] = new ItemStack("mcrpg:dagger");
const dg = G.gearAt(p, "hand");
dg.data.binds.use[0] = "eviscerate";
G.saveGear(p, { part: "hand", typeId: "mcrpg:dagger" }, dg.data);
const at = (n) => { z.location = { x: 0, y: 64, z: 2.5 }; z.isValid = true; C.setRes(p, "rogue", 60); st(p).lastCombat = system.currentTick; st(p).cp = n; };
at(0); let k0 = log.dmg.length; await tick(30); castAction(p, "use"); await tick(30);
const d0 = dmgOn("z", k0);
at(5); k0 = log.dmg.length; await tick(30); castAction(p, "use"); await tick(30);
const d5 = dmgOn("z", k0); await tick(120);   // let the bleed finish
ok(d5 > d0 * 4 && C.comboPoints(p) === 0, `Eviscerate spends 5 combo points for much more damage (${d0} vs ${d5.toFixed(1)}, with bleed)`);
at(0); Taunt.taunt(z, 200); k0 = log.dmg.length; await tick(30); castAction(p, "use"); await tick(30);
ok(Math.abs(dmgOn("z", k0) - d0 * 1.3) < 0.01, "a taunted mob takes 30% more from Rogue skills");

for (const d of skills.filter((x) => "shadow_strike venom_slash vanish eviscerate fan_of_knives".includes(x.id))) {   // the 0.26.0 skills: t_scrolls026.mjs
  at(2); effects.length = 0;
  const a = G.gearAt(p, "hand"); a.data.binds.use[0] = anywhere(d.id, "use"); G.saveGear(p, { part: "hand", typeId: "mcrpg:dagger" }, a.data);
  await tick(30); C.setRes(p, "rogue", 60); const j0 = log.dmg.length; castAction(p, "use"); const paid = 60 - C.getRes(p); await tick(40);
  const got = log.dmg.slice(j0).filter((x) => x[0] === "z");
  const landed = { vanish: effects.some((e) => e[0] === "invisibility") && st(p).vanishUntil > system.currentTick - 80 }[d.id] ?? got.some((x) => typeof x[1] === "number");
  ok(Math.abs(paid - (d.cost ?? 0)) < 1e-6 && landed, `${d.name} (unlocks at level ${LV[d.id] ?? 1}, ${d.cost ?? 0} energy) casts and lands`);
}
console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
