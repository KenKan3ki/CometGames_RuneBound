// Runebound phase 5 checks: the Vanguard (Resolve from hits taken, extra hearts, taunts, its 5 skills). Run: sh run_node.sh t_vang.mjs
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
const tick = async (n) => { for (let i = 0; i < n; i++) { await run(1); if (system.currentTick % 20 === 0) { C.tickResource(p, []); C.tickPassives(p); } } };
const effects = []; p.addEffect = (n, t, o) => { effects.push([n, t, o?.amplifier]); }; let boost; p.getEffect = (n) => (n === "health_boost" ? boost : undefined);
p.removeEffect = (n) => { effects.push(["remove", n]); }; p.getPlayers = undefined;
dim.getPlayers = () => [p];

ok(C.setClass(p, "vanguard") && C.classOf(p) === "vanguard", "pick Vanguard");
ok(C.getRes(p) === 0 && C.resMax(p) === 100, "Resolve starts empty, max 100");
ok(C.weaponClassOf("minecraft:mace") === "vanguard" && C.isClassWeapon("minecraft:mace"), "the mace is the Vanguard's weapon");
ok(G.actionsOf("hand", "minecraft:mace").length === 3, "the mace gets 3 triggers, no hold");
const skills = reg.all().filter((d) => d.cls === "vanguard" && d.type === "spell");
ok(skills.length === 32 && skills.every((d) => d.only === "mace" && d.tools.mace), `32 Vanguard skills, all mace skills (${skills.map((d) => d.id).join(", ")})`);
C.onHurtBy(p, 4);
ok(Math.abs(C.getRes(p) - 30) < 1e-6, "taking 4 damage from a mob gives 30 resolve, 15 a heart");
C.tickPassives(p);
ok(effects.some((e) => e[0] === "health_boost" && e[2] === 1), "a Vanguard gets Health Boost II (4 extra hearts)");
boost = { amplifier: 1, duration: 500 }; effects.length = 0; C.tickPassives(p);
ok(!effects.length, "no reapply while the boost has time left");
C.setClass(p, "fighter"); C.tickPassives(p);
ok(effects.some((e) => e[0] === "remove" && e[1] === "health_boost"), "swapping away from the Vanguard takes the extra hearts away");
C.setClass(p, "vanguard"); boost = undefined;

inv[0] = new ItemStack("minecraft:mace");
const mace = G.gearAt(p, "hand");
mace.data.binds.use[0] = "engage_leap";
G.saveGear(p, { part: "hand", typeId: "minecraft:mace" }, mace.data);
C.setRes(p, "vanguard", 0); msgs = []; await tick(30); castAction(p, "use");
ok(!msgs.length && st(p).glow?.bar > system.currentTick, "no resolve: Engage Leap refused, the bar glows and there is no text");
C.setRes(p, "vanguard", 10); z.location = { x: 0, y: 64, z: 2.5 };
const h0 = log.dmg.length; await tick(30); castAction(p, "use"); await tick(30);
ok(C.getRes(p) < 1e-6 && log.dmg.slice(h0).some((x) => x[0] === "z" && typeof x[1] === "number") && Taunt.isTaunted(z), "Engage Leap spends 10 resolve, hits and taunts the mob");

for (const d of skills.filter((x) => "engage_leap shield_wall ground_pound second_wind challenge".includes(x.id))) {   // the 0.26.0 skills: t_scrolls026.mjs
  C.setRes(p, "vanguard", 60); health.currentValue = 10; effects.length = 0;
  const a = G.gearAt(p, "hand"); a.data.binds.use[0] = anywhere(d.id, "use"); G.saveGear(p, { part: "hand", typeId: "minecraft:mace" }, a.data);
  z.location = { x: 0, y: 64, z: 2.5 }; z.isValid = true;
  const k0 = log.dmg.length; await tick(30); castAction(p, "use"); await tick(40);
  const got = log.dmg.slice(k0).filter((x) => x[0] === "z");
  const landed = { shield_wall: effects.some((e) => e[0] === "absorption" && e[2] === 1), second_wind: health.currentValue > 10,
    challenge: got.some((x) => x[1] === "weakness") && effects.some((e) => e[0] === "resistance") }[d.id] ?? got.some((x) => typeof x[1] === "number");
  ok(C.getRes(p) <= 60 - (d.cost ?? 0) + 1e-6 && landed, `${d.name} (unlocks at level ${LV[d.id] ?? 1}, ${d.cost ?? 0} resolve) casts and lands`);
}
console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
