// Runebound 0.13.0 checks: the Necromancer (scythe, souls, risen, Soul Siphon, Raise Dead, Bone Spear, Curse, Army of the Dead).
// Run: sh run_node.sh t_necro.mjs
import { ItemStack, system, world as W } from "@minecraft/server";
import { mob, world, player, run, log } from "./sim.mjs";
const z = mob("z", 0, 64, 2.5); const dim = world([z]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.typeId = "minecraft:player"; p.isSneaking = false; p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 }); p.id = "P1";
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
const health = { currentValue: 10, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : undefined);
const msgs = []; p.onScreenDisplay = { setActionBar: (t) => msgs.push(t), setTitle: (t) => msgs.push(t) };
p.playSound = () => {}; p.addEffect = () => {}; p.removeEffect = () => {}; p.getGameMode = () => "survival"; p.isOnGround = true;
dim.getPlayers = () => [p]; dim.id = "minecraft:overworld";
dim.getBlock = (l) => ({ isAir: l.y >= 64, isLiquid: false });
const spawned = [];
dim.spawnEntity = (typeId, loc) => {
  const dp = {}, effects = [];
  const e = { id: "r" + spawned.length, typeId, location: { ...loc }, isValid: true, nameTag: "x", dimension: dim, effects,
    tame: { isTamed: false, tamedToPlayerId: undefined, tame(pl) { this.isTamed = true; this.tamedToPlayerId = pl.id; return true; } },
    getComponent(n) { return n === "minecraft:tameable" ? this.tame : undefined; },
    getDynamicProperty: (k) => dp[k], setDynamicProperty: (k, v) => { dp[k] = v; },
    addEffect(n, t, o) { effects.push([n, t, o?.amplifier]); }, teleport(l) { this.location = { ...l }; },
    remove() { this.isValid = false; }, kill() { this.isValid = false; }, triggerEvent() {}, matches: ({ families }) => families?.includes("mcrpg_risen") };
  spawned.push(e); return e;
};
W.getEntity = (id) => spawned.find((e) => e.id === id && e.isValid);
globalThis.__players = [p];
await import("./s/main.js");
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js");
const { toolOf, SCYTHES } = await import("./s/engine/config.js");
const N = await import("./s/engine/necro.js");
z.matches = ({ families }) => families?.includes("monster");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
for (const d of reg.all()) d.level = 1;
const tick = (n) => run(n);
const SCY = "mcrpg:scythe";
const hold = (action, ids, id = SCY) => { inv[0] = new ItemStack(id); const g = G.gearAt(p, "hand"); g.data.binds[action] = anywhere(ids, action); G.saveGear(p, { part: "hand", typeId: id }, g.data); };
const souls = () => C.getRes(p, "necromancer");
const aimAt = (t) => { const d = { x: t.x, y: t.y + 0.9 - 65.6, z: t.z }, l = Math.hypot(d.x, d.y, d.z); return { x: d.x / l, y: d.y / l, z: d.z / l }; };
const die = (id, typeId, loc, killer = p) => N.onMobDeath({ id, typeId, location: loc, dimension: dim, isValid: false }, { damagingEntity: killer });

ok(C.setClass(p, "necromancer") && C.classOf(p) === "necromancer", "pick Necromancer");
ok(souls() === 0 && C.resMax(p, "necromancer") === 20, `souls start empty, max 20 (${souls()} / ${C.resMax(p, "necromancer")})`);
ok(Object.keys(SCYTHES).every((id) => C.weaponClassOf(id) === "necromancer" && toolOf(id) === "scythe" && C.isCasterWeapon(id)), "the scythe is the Necromancer's caster weapon");
ok(G.actionsOf("hand", SCY).some((a) => a.id === "hold"), "the scythe has the Hold trigger");
const skills = reg.all().filter((d) => d.cls === "necromancer" && d.type === "spell");
ok(skills.length === 31 && skills.every((d) => d.only === "scythe" && d.tools.scythe), `31 Necromancer skills (${skills.map((d) => d.id).join(", ")})`);
ok(C.CLASS.necromancer.basic === "soul_siphon" && !reg.get("army_dead").hold, "Soul Siphon is the first skill, Army of the Dead isn't tied to Hold");
C.RESOURCES.souls.perSec = 0;   // no trickle, so every cost shows

// A mob dies near you: 2 souls. One far away gives nothing.
die("d1", "minecraft:zombie", { x: 3, y: 64, z: 3 });
ok(souls() === 2, `a mob dying near you gives 2 souls (${souls()})`);
die("d2", "minecraft:zombie", { x: 80, y: 64, z: 80 }, undefined);
ok(souls() === 2, "a far one you didn't kill gives none");

// Soul Siphon: 1 soul, drains the mob you look at and heals you by as much.
p.getViewDirection = () => aimAt(z.location);
hold("use", ["soul_siphon"]); C.setRes(p, "necromancer", 5); let k0 = log.dmg.length; health.currentValue = 10;
await tick(25); castAction(p, "use"); await tick(2);
const hitS = log.dmg.slice(k0).find((x) => x[0] === "z" && typeof x[1] === "number");
ok(hitS && hitS[1] >= 4 && health.currentValue > 10 && souls() === 5, `Soul Siphon hits for ${hitS?.[1]}, heals you to ${health.currentValue}, costs nothing (${souls()})`);

// Raise Dead: the risen is tamed to you, a skeleton comes back as an archer. With no body and no place left it does nothing (one that's dug up: t_necro_boss.mjs).
hold("use", ["raise_dead"]); C.setRes(p, "necromancer", 10); N._deaths.length = 0; msgs.length = 0;
const full = [1, 2, 3].map((x) => N.raise(p, "mcrpg:risen_zombie", { x, y: 64, z: 1 })); await tick(25); castAction(p, "use", true); await tick(2);
ok(spawned.length === 3 && full.every((e) => e.isValid) && souls() === 10, "Raise Dead with no fresh kill and no place left does nothing and costs nothing"); N.crumbleAll(p); spawned.length = 0;
die("d3", "minecraft:skeleton", { x: 2, y: 64, z: 2 }); C.setRes(p, "necromancer", 10);
await tick(25); castAction(p, "use"); await tick(2);
const r1 = spawned[0];
ok(r1?.typeId === "mcrpg:risen_skeleton" && r1.tame.tamedToPlayerId === "P1" && souls() === 7, `a skeleton rises as a Risen Skeleton, tamed to you, for 3 souls (${souls()})`);
ok(N.risenOf(p).length === 1 && N.ownerOfRisen(r1)?.id === "P1", "it's on your risen list");
ok(!N.lastKillOf(p), "the same kill can't be raised twice");

// The cap: 3 risen; the 4th makes the oldest crumble.
for (let i = 0; i < 3; i++) { die("dz" + i, "minecraft:zombie", { x: 1 + i, y: 64, z: 1 }); C.setRes(p, "necromancer", 10); await tick(25); castAction(p, "use"); await tick(2); }
ok(!r1.isValid && N.risenOf(p).length === 3 && spawned.length === 4, `a 4th risen sends the oldest back to dust (${N.risenOf(p).length} left)`);

// Curse: the mob takes 50% more from you, and pays 3 souls if it dies cursed.
hold("use", ["curse"]); C.setRes(p, "necromancer", 10);
await tick(25); castAction(p, "use"); await tick(2);
ok(N.cursedBy(z) === "P1" && souls() === 7, `Curse marks the mob for you, costs 3 (${souls()})`);
hold("use", ["soul_siphon"]); k0 = log.dmg.length; await tick(25); castAction(p, "use"); await tick(2);
const hitC = log.dmg.slice(k0).find((x) => x[0] === "z" && typeof x[1] === "number");
ok(hitC && Math.abs(hitC[1] - hitS[1] * 1.5) < 0.05, `a cursed mob takes 50% more (${hitS[1]} -> ${hitC?.[1]})`);
const s0 = souls(); z.dimension = dim; N.onMobDeath(z, { damagingEntity: p });
ok(souls() - s0 === 5, `it dies cursed: 2 + 3 souls (${souls() - s0})`);

// Bone Spear: goes through every mob in a line.
z.isValid = true; z.location = { x: 0, y: 64.6, z: 2.5 }; const z2 = mob("z2", 0, 64.6, 5); z2.matches = z.matches; dim.getEntities = ({ location, maxDistance }) => [z, z2].filter((m) => m.isValid && Math.hypot(m.location.x - location.x, m.location.y - location.y, m.location.z - location.z) <= maxDistance);
p.getViewDirection = () => ({ x: 0, y: 0, z: 1 });
hold("use", ["bone_spear"]); C.setRes(p, "necromancer", 10); k0 = log.dmg.length;
await tick(25); castAction(p, "use"); await tick(2);
const speared = new Set(log.dmg.slice(k0).filter((x) => typeof x[1] === "number").map((x) => x[0]));
ok(speared.has("z") && speared.has("z2") && souls() === 8, `Bone Spear goes through both mobs in its path (${[...speared].join(", ")}), costs 2`);

// Army of the Dead (Hold): with no deaths near, 2 risen zombies claw out around you.
N._deaths.length = 0; N.crumbleAll(p); const before = spawned.length;
hold("hold", ["army_dead"]); C.setRes(p, "necromancer", 10);
await tick(25); castAction(p, "hold"); await tick(20);
const army = spawned.slice(before);
ok(army.length === 2 && army.every((e) => e.typeId === "mcrpg:risen_zombie" && e.tame.tamedToPlayerId === "P1") && souls() === 2, `Army of the Dead: 2 risen zombies with no fresh dead, costs 8 (${army.length}, ${souls()})`);

// Scythe tiers (John: "Make it material tiers"): seven, like the daggers, all the Necromancer's and all cast the same.
const TIERS = ["wooden", "stone", "copper", "", "golden", "diamond", "netherite"].map((t) => `mcrpg:${t ? t + "_" : ""}scythe`);
ok(TIERS.every((id) => SCYTHES[id] && C.weaponClassOf(id) === "necromancer" && toolOf(id) === "scythe" && C.isCasterWeapon(id)), "7 scythe tiers (and John's relic scythes, checked above), all the Necromancer's");
p.getViewDirection = () => aimAt(z.location); hold("use", ["soul_siphon"], "mcrpg:netherite_scythe"); C.setRes(p, "necromancer", 10);
await tick(25); k0 = log.dmg.length; castAction(p, "use"); await tick(2);
ok(log.dmg.slice(k0).some((x) => x[0] === "z" && typeof x[1] === "number") && souls() === 10, "a Netherite Scythe casts Soul Siphon like the iron one");

// Swapping class sends your risen back to dust.
C.setClass(p, "mage"); await tick(21);
ok(army.every((e) => !e.isValid) && N.risenOf(p).length === 0, "swapping class crumbles your risen");

console.log(bad ? `${bad} FAIL` : "all ok"); process.exit(bad ? 1 : 0);
