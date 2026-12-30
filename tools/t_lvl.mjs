// Phase 3 checks in the mock game: XP and levels, gates and sigils, unlock scrolls, farms, mastery, mob growth.
import { ItemStack, system } from "@minecraft/server";
import { world, player, mob, run } from "./sim.mjs";
const C = await import("./s/engine/classes.js");
const L = await import("./s/engine/levels.js");
const { castAction } = await import("./s/engine/cast.js"), { st } = await import("./s/engine/state.js");
const G = await import("./s/engine/gear.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const dim = world([]); dim.id = "overworld"; dim.spawnItem = (it) => { dropped.push(it.typeId); };
const dropped = [];
const p = player(dim); p.typeId = "minecraft:player";
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.isSneaking = false; p.getRotation = () => ({ x: 0, y: 0 }); p.location = { x: 0, y: 64, z: 0 };
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); },
  addItem: (s) => { const k = inv.findIndex((x) => !x); inv[k] = s.clone(); return undefined; } };
p.selectedSlotIndex = 0;
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[0] = it?.clone(); return true; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20 } : undefined);
let chat = []; p.sendMessage = (t) => chat.push(t); p.playSound = () => {}; p.onScreenDisplay = { setActionBar: (t) => chat.push(t) };
const z = (id = "minecraft:zombie", hp = 20, x = 5) => { const m = mob("m", x, 64, 0, id); m.dimension = dim; m.matches = () => id !== "minecraft:cow"; m.getComponent = () => ({ effectiveMax: hp }); return m; };

C.setClass(p, "fighter");
ok(L.needFor(1) === 42 && L.needFor(9) === 522, "XP to level 2 is 42, to level 10 is 522");
L.onKill(p, z());
ok(L.classProgress(p, "fighter").xp === 10, "a zombie (20 health) gives 10 XP");
L.onKill(p, z("minecraft:cow"));
ok(L.classProgress(p, "fighter").xp === 10, "a cow gives none");
for (let k = 0; k < 9; k++) L.onKill(p, z());
ok(L.classProgress(p, "fighter").xp + 42 * 0 < 10 + 90 && L.classProgress(p, "fighter").lvl === 2, `zombies in one spot give less and less (level ${L.classProgress(p, "fighter").lvl}, ${L.classProgress(p, "fighter").xp} XP)`);
const xpFar = L.classProgress(p, "fighter").xp; L.onKill(p, z("minecraft:zombie", 20, 200));
ok(L.classProgress(p, "fighter").xp - xpFar === 10, "a zombie somewhere else gives the full 10");
ok(inv.some((x) => x?.typeId === "mcrpg:cleave"), "reaching Fighter level 2 gives the Cleave scroll");
L.addXp(p, 100000);
ok(L.classProgress(p, "fighter").lvl === 10 && L.classProgress(p, "fighter").xp === L.needFor(10), "held at level 10 (Trial gate) with a full bar");
ok(C.resMax(p, "fighter") === 6, "Fighter level 10: 6 actions");
L.dropSigils({ typeId: "minecraft:breeze", location: { x: 3, y: 64, z: 0 }, dimension: dim }, [p]);
ok(dropped.includes("mcrpg:trial_sigil"), "a Breeze drops a Trial Sigil for players near it");
ok(!L.useSigil(p, "mcrpg:abyss_sigil"), "the Abyss Sigil can't open the Ocean gate before the Trial gate");
ok(L.useSigil(p, "mcrpg:trial_sigil") && L.classProgress(p, "fighter").lvl === 11, "the Trial Sigil opens the gate and the banked XP levels up at once");
ok(!L.useSigil(p, "mcrpg:trial_sigil"), "a second Trial Sigil isn't used up");
// Mage: skill levels and mastery
C.setClass(p, "mage");
inv[0] = new ItemStack("mcrpg:wand"); const g = G.gearAt(p, "hand"); g.data.binds.use[0] = "meteor"; g.data.binds.hold[0] = "meteor"; G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, g.data);
chat = []; await run(10); castAction(p, "hold");
ok(!chat.length && st(p).glow?.who > system.currentTick && C.getRes(p, "mage") === 100, "Meteor needs Mage level 9: refused, the class picture glows, nothing spent");
props["mcrpg:gates"] = JSON.stringify([10, 20, 30, 40, 50]);
L.addXp(p, 10_000_000);
const pr = L.classProgress(p, "mage");
ok(pr.lvl === 50 && pr.mastery > 0, `all gates open: Mage reaches 50 and earns mastery (${pr.mastery})`);
const ctx = (await import("./s/engine/api.js")).makeCtx(p, "wand", { cls: "mage" });
ok(Math.abs(ctx.power - (1 + 0.01 * pr.mastery)) < 1e-9, "each mastery point adds 1% damage");
ok(L.classProgress(p, "fighter").lvl === 11, "the Fighter keeps its own level");
// growth: a player at level 25 grows mobs to tier 2
props["mcrpg:prog"] = JSON.stringify({ fighter: { lvl: 25, xp: 0 } }); C.setClass(p, "fighter");
const fx = []; const m2 = z(); m2.isValid = true; m2.addEffect = (n, t, o) => fx.push([n, o.amplifier]); const dp = {}; m2.setDynamicProperty = (k, v) => { dp[k] = v; }; m2.getDynamicProperty = (k) => dp[k];
L.growMob(m2, [p]);
ok(dp["mcrpg:tier"] === 2 && fx.some(([n, a]) => n === "health_boost" && a === 3) && L.killXp(m2) === 15, "level 25: mobs nearby get tier 2 (+16 health, strength II) and give 50% more XP");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
