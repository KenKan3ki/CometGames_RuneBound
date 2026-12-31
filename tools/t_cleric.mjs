// Runebound phase 5 checks: the Cleric (sceptre, Faith, heals and shields, holy damage, 5 skills).
// the Class Table's pages. Run: sh run_node.sh t_cleric.mjs
import { ItemStack, system } from "@minecraft/server";
import { mob, world, player, run, log } from "./sim.mjs";
const z = mob("z", 0, 64, 2.5); const cow = mob("cow", 0, 64, 2.5, "minecraft:cow"); cow.isValid = false;
const pet = mob("pet", 0, 64, 2.5, "mcrpg:hawk"); pet.isValid = false; const dim = world([z, cow, pet]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.typeId = "minecraft:player"; p.isSneaking = false; p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 });
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
const health = { currentValue: 20, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : undefined);
const msgs = []; p.onScreenDisplay = { setActionBar: (t) => msgs.push(t), setTitle: (t) => msgs.push(t) };
p.playSound = () => {}; p.addEffect = () => {}; p.getGameMode = () => "survival"; p.isOnGround = true;
dim.getPlayers = () => [p];
// Arrows: the mock world gives back a fake arrow we can "hit" with by hand.
const arrows = [];
dim.spawnEntity = (id, loc) => {
  const a = { id: "a" + arrows.length, typeId: id, location: { ...loc }, isValid: true, tags: [], v: undefined,
    addTag(t) { this.tags.push(t); }, hasTag(t) { return this.tags.includes(t); }, remove() { this.isValid = false; },
    getComponent: (n) => (n === "minecraft:projectile" ? { set owner(o) { a.owner = o; }, shoot(v) { a.v = v; } } : undefined) };
  arrows.push(a); return a;
};
globalThis.__players = [p];
const M = await import("./s/main.js");
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const { castAction } = await import("./s/engine/cast.js");
const { toolOf } = await import("./s/engine/config.js");
const { st } = await import("./s/engine/state.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
for (const d of reg.all()) d.level = 1;
const dmgOn = (id, from) => log.dmg.slice(from).filter((x) => x[0] === id && typeof x[1] === "number").reduce((t, x) => t + x[1], 0);
const tick = (n) => run(n);
const bind = (action, ids) => { inv[0] = new ItemStack("mcrpg:sceptre"); const g = G.gearAt(p, "hand"); g.data.binds[action] = ids; G.saveGear(p, { part: "hand", typeId: "mcrpg:sceptre" }, g.data); };
z.matches = ({ families }) => families?.includes("undead");          // the zombie is undead
cow.matches = () => false;
const effects = []; p.addEffect = (n, t, o) => effects.push([n, t, o?.amplifier]); p.removeEffect = (n) => effects.push(["removed", n]);
const faith = () => C.getRes(p, "cleric");

ok(C.setClass(p, "cleric") && C.classOf(p) === "cleric", "pick Cleric");
ok(faith() === 100 && C.resMax(p) === 100, "Faith starts full, max 100");
ok(C.weaponClassOf("mcrpg:sceptre") === "cleric" && toolOf("mcrpg:sceptre") === "sceptre" && C.isCasterWeapon("mcrpg:sceptre"), "the sceptre is the Cleric's caster weapon");
ok(G.actionsOf("hand", "mcrpg:sceptre").some((a) => a.id === "hold"), "the sceptre has the Hold trigger");
const skills = reg.all().filter((d) => d.cls === "cleric" && d.type === "spell");
ok(skills.length === 32 && skills.every((d) => d.only === "sceptre" && d.tools.sceptre), `32 Cleric skills (${skills.map((d) => d.id).join(", ")})`);
ok(C.CLASS.cleric.basic === "smite" && reg.get("smite").level === 1 && !reg.get("divine_light").hold, "Smite is the first skill, Divine Light isn't tied to Hold");
C.RESOURCES.faith.perSec = 0;   // no regen, so every cast shows in the Faith left

// Smite: a Strike scroll since 0.53.0 (set to go off on every hit here), double on undead, holy hits fill Faith.
reg.get("smite").charge = 1; const swing = (m) => castAction(p, "hit_mob", { event: { mob: m } });
bind("hit_mob", ["smite"]); C.setRes(p, "cleric", 50);
let k0 = log.dmg.length; swing(z); await tick(20);
const onZombie = dmgOn("z", k0);
ok(onZombie >= 9.9, `Smite hits the zombie (undead) for double: ${onZombie}`);
ok(Math.abs(faith() - (50 + onZombie / 2 * 0.8)) < 0.01, `costs no Faith and gives 0.8 per point dealt, not counting the double for undead (${faith().toFixed(2)})`);
z.isValid = false; cow.isValid = true; await tick(25); k0 = log.dmg.length; C.setRes(p, "cleric", 50); swing(cow); await tick(20);
const onCow = dmgOn("cow", k0);
ok(onCow > 4.9 && onCow < 5.1, `a mob that isn't undead takes the normal 5 (${onCow})`);
z.isValid = true; cow.isValid = false;

// Mend: heals you (no one else in sight), fills Faith by what it restored; nothing at full health.
bind("use", ["mend"]); C.setRes(p, "cleric", 50); health.currentValue = 10;
await tick(25); castAction(p, "use"); await tick(2);
ok(health.currentValue === 18, `Mend heals 4 hearts (${health.currentValue})`);
ok(Math.abs(faith() - (50 - 15 + 8)) < 0.01, `costs 15 Faith, +8 for the 8 health restored (${faith()})`);
ok(effects.some((e) => e[0] === "regeneration"), "and gives Regeneration");
const xpNow = () => (C.progressOf(p).cleric?.xp ?? 0) + (st(p).jobBank ?? 0) + (C.progressOf(p).cleric?.lvl ?? 1) * 1000;
await tick(25); let x0 = xpNow(); st(p).lastCombat = system.currentTick; health.currentValue = 14; castAction(p, "use"); await tick(2);
ok(xpNow() - x0 >= 2.9, `a heal that lands in a fight gives class XP (${xpNow() - x0})`);
await tick(25); x0 = xpNow(); st(p).lastCombat = -99999; health.currentValue = 20; C.setRes(p, "cleric", 50); castAction(p, "use"); await tick(2);
ok(faith() === 35 && xpNow() === x0, `healing at full health gives no Faith and no XP (${faith()})`);

// Aegis: absorption on you, counts as a 8-point heal for Faith.
bind("use", ["aegis"]); C.setRes(p, "cleric", 50); effects.length = 0;
await tick(25); castAction(p, "use"); await tick(2);
ok(effects.some((e) => e[0] === "absorption" && e[2] === 1) && effects.some((e) => e[0] === "resistance"), "Aegis gives Absorption II and Resistance");
ok(Math.abs(faith() - (50 - 25 + 8)) < 0.01, `costs 25 Faith, +8 for the shield (${faith()})`);

// Sanctuary: a zone where you aim that hurts mobs, undead double and slowed, and heals you.
bind("use", ["sanctuary"]); C.setRes(p, "cleric", 50); health.currentValue = 10;
p.getViewDirection = () => ({ x: 0, y: -0.64, z: 0.77 });   // look down at the ground in front
await tick(25); k0 = log.dmg.length; castAction(p, "use"); await tick(170);
p.getViewDirection = () => ({ x: 0, y: 0, z: 1 });
const zz = dmgOn("z", k0);
ok(zz >= 15, `Sanctuary hurts the zombie each second, double for undead (${zz} over 8 s)`);
ok(log.dmg.slice(k0).some((x) => x[0] === "z" && x[1] === "slowness"), "and slows undead");
ok(health.currentValue > 10, `and heals you while you stand in it (${health.currentValue})`);

// Divine Light (Hold): big heal for you, holy damage and fire on undead.
bind("hold", ["divine_light"]); C.setRes(p, "cleric", 60); health.currentValue = 4; effects.length = 0;
p.getViewDirection = () => ({ x: 0, y: -0.64, z: 0.77 });
k0 = log.dmg.length; await tick(25); castAction(p, "hold"); await tick(20);
p.getViewDirection = () => ({ x: 0, y: 0, z: 1 });
ok(health.currentValue === 19, `Divine Light heals 5 hearts, held 7.5 (${health.currentValue})`);
ok(dmgOn("z", k0) >= 23.9 && log.dmg.slice(k0).some((x) => x[0] === "z" && x[1] === "fire"), `burns the undead for 8 hearts, held 12 (${dmgOn("z", k0)})`);
ok(effects.some((e) => e[0] === "removed" && e[1] === "poison"), "and clears Poison");

// 0.10.0: sceptre kinds, like the wand's.
const setHeld = (id, action, ids) => { inv[0] = new ItemStack(id); const g = G.gearAt(p, "hand"); g.data.binds[action] = ids; G.saveGear(p, { part: "hand", typeId: id }, g.data); };
const { SCEPTRES } = await import("./s/engine/config.js");
ok(Object.keys(SCEPTRES).every((id) => C.weaponClassOf(id) === "cleric" && toolOf(id) === "sceptre" && C.isCasterWeapon(id)), "every sceptre kind is the Cleric's caster weapon");
setHeld("mcrpg:sceptre_amethyst", "use", ["mend"]); C.setRes(p, "cleric", 50); health.currentValue = 20;
await tick(25); castAction(p, "use"); await tick(2);
ok(faith() === 38, `Amethyst Sceptre: Mend costs 12 Faith, not 15 (${faith()})`);
setHeld("mcrpg:sceptre_golden", "use", ["mend"]); health.currentValue = 4;
await tick(25); castAction(p, "use"); await tick(2);
ok(Math.abs(health.currentValue - 14.4) < 0.01, `Golden Sceptre: Mend heals 30% more (${health.currentValue})`);
setHeld("mcrpg:sceptre_bone", "hit_mob", ["smite"]); C.setRes(p, "cleric", 50);
await tick(25); k0 = log.dmg.length; swing(z); await tick(20);
ok(dmgOn("z", k0) > 14.9, `Bone Sceptre: Smite hurts undead 3 times as much (${dmgOn("z", k0)})`);
const pr = (await import("./s/engine/api.js")).makeCtx(p, "sceptre", { cls: "cleric", wand: SCEPTRES["mcrpg:sceptre_prismarine"] });
ok(Math.abs(pr.area(4) - 5.2) < 0.01, "Prismarine Sceptre: areas reach 30% farther");

// Your own pets are never hit by your skills.
pet.isValid = true; pet.getComponent = (n) => (n === "minecraft:tameable" ? { isTamed: true, tamedToPlayerId: p.id } : undefined);
const area = await import("./s/engine/api.js");
const ctx = area.makeCtx(p, "sceptre", { cls: "cleric" });
ok(!ctx.mobsNear(p.location, 10).includes(pet) && ctx.mobsNear(p.location, 10).includes(z), "a tamed pet of yours is left out of your area skills");

console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
