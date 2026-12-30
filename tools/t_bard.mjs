// Runebound phase 5 checks: the Bard (instruments, Inspiration, songs, Discord, Finale).
// the Class Table's pages. Run: sh run_node.sh t_bard.mjs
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
const SG = await import("./s/engine/songs.js");
const { st } = await import("./s/engine/state.js");
z.matches = ({ families }) => families?.includes("monster") || families?.includes("undead");
const { INSTRUMENTS } = await import("./s/engine/config.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
for (const d of reg.all()) d.level = 1;
const dmgOn = (id, from) => log.dmg.slice(from).filter((x) => x[0] === id && typeof x[1] === "number").reduce((t, x) => t + x[1], 0);
const tick = (n) => run(n);
const hold = (id, action, ids) => { inv[0] = new ItemStack(id); const g = G.gearAt(p, "hand"); g.data.binds[action] = ids; G.saveGear(p, { part: "hand", typeId: id }, g.data); };
const effects = []; p.addEffect = (n, t, o) => effects.push([n, t, o?.amplifier]); p.removeEffect = () => {};
const insp = () => C.getRes(p, "bard");

ok(C.setClass(p, "bard") && C.classOf(p) === "bard", "pick Bard");
ok(insp() === 100 && C.resMax(p) === 100, "Inspiration starts full, max 100");
ok(Object.keys(INSTRUMENTS).length === 6 && Object.keys(INSTRUMENTS).every((id) => C.weaponClassOf(id) === "bard" && toolOf(id) === "instrument" && C.isCasterWeapon(id)), "6 instruments, all the Bard's caster weapons");
ok(G.actionsOf("hand", "mcrpg:guitar").some((a) => a.id === "hold"), "instruments have the Hold trigger");
const skills = reg.all().filter((d) => d.cls === "bard" && d.type === "spell");
ok(skills.length === 32 && skills.every((d) => d.only === "instrument" && d.tools.instrument), `32 Bard skills (${skills.map((d) => d.id).join(", ")})`);
ok(C.CLASS.bard.basic === "song_of_valor" && reg.get("song_of_valor").level === 1 && !reg.get("finale").hold, "Song of Valor is the first skill, the Finale isn't tied to Hold");
C.RESOURCES.inspiration.perSec = 0;   // no regen, so every drain shows

// Song of Valor: starts for 5, keeps playing, drains 2 a second, buffs you, weakens mobs when alone; cast again stops it.
hold("mcrpg:guitar", "use", ["song_of_valor"]); C.setRes(p, "bard", 50);
castAction(p, "use"); await tick(2);
ok(SG.isPlaying(p, "song_of_valor") && Math.abs(insp() - 45) < 0.01, `Song of Valor starts for 5 Inspiration (${insp()})`);
let k0 = log.dmg.length; effects.length = 0; await tick(60);
ok(effects.some((e) => e[0] === "strength"), "it gives you Strength while it plays");
ok(log.dmg.slice(k0).some((x) => x[0] === "z" && x[1] === "weakness"), "alone, it weakens the mob near you");
ok(insp() < 45 && insp() >= 45 - 2 * 3 - 0.01, `and drains 2 a second (${insp()})`);
await tick(25); castAction(p, "use"); await tick(2);
ok(!SG.isPlaying(p, "song_of_valor"), "casting it again stops it");

// Two songs at most: a third replaces the oldest.
C.setRes(p, "bard", 100);
for (const id of ["song_of_valor", "song_of_haste", "song_of_mending"]) { hold("mcrpg:guitar", "use", [id]); await tick(25); castAction(p, "use"); await tick(1); }
ok(SG.songsOf(p).map((s) => s.id).join() === "song_of_haste,song_of_mending", `two songs at most (${SG.songsOf(p).map((s) => s.id).join(", ")})`);
// Songs stop when Inspiration runs out.
C.setRes(p, "bard", 4); await tick(45);
ok(SG.songsOf(p).length === 0, "songs stop when Inspiration runs out");

// Inspiration fills from damage dealt near a Bard (yours included).
C.setRes(p, "bard", 10); SG.onNearbyDamage(p, 6);
ok(Math.abs(insp() - 16) < 0.01, `6 damage dealt nearby gives 6 Inspiration (${insp()})`);

// Song of Mending heals you; the Harp heals 50% more.
hold("mcrpg:guitar", "use", ["song_of_mending"]); C.setRes(p, "bard", 100); health.currentValue = 10;
await tick(25); castAction(p, "use"); await tick(41);
const guitarHeal = health.currentValue - 10;
await tick(25); castAction(p, "use"); await tick(2);   // stop it
hold("mcrpg:harp", "use", ["song_of_mending"]); health.currentValue = 10;
await tick(25); castAction(p, "use"); await tick(41);
const harpHeal = health.currentValue - 10;
await tick(25); castAction(p, "use"); await tick(2);
ok(guitarHeal >= 2 && Math.abs(harpHeal - guitarHeal * 1.5) < 0.01, `Song of Mending heals each second; the Harp 50% more (${guitarHeal} vs ${harpHeal})`);

// The War Drum drains 30% less; the Flute reaches 40% farther.
hold("mcrpg:drum", "use", ["song_of_valor"]); C.setRes(p, "bard", 50);
await tick(25); castAction(p, "use"); await tick(1); let i0 = insp(); await tick(20); const drumDrain = i0 - insp();
await tick(5); castAction(p, "use"); await tick(2);
ok(Math.abs(drumDrain - 1.4) < 0.01, `War Drum: songs drain 1.4 a second, not 2 (${drumDrain.toFixed(2)})`);
const A = await import("./s/engine/api.js");
ok(Math.abs(A.makeCtx(p, "instrument", { cls: "bard", wand: INSTRUMENTS["mcrpg:flute"] }).area(8) - 11.2) < 0.01, "Flute: songs reach 40% farther");

// Discord: 25 Inspiration, hits the mob in front.
hold("mcrpg:guitar", "use", ["discord"]); C.setRes(p, "bard", 50);
await tick(25); k0 = log.dmg.length; castAction(p, "use"); await tick(5);
ok(dmgOn("z", k0) >= 5.9 && Math.abs(insp() - 25) < 0.01, `Discord costs 25 and hits the mob in front for 3 hearts (${dmgOn("z", k0)})`);

// Finale (Hold): needs 30, spends it all, more Inspiration means a bigger hit; the War Horn hits 30% harder.
hold("mcrpg:guitar", "hold", ["finale"]); C.setRes(p, "bard", 20);
await tick(25); k0 = log.dmg.length; castAction(p, "hold"); await tick(3);
ok(insp() === 20 && dmgOn("z", k0) === 0, "the Finale does nothing under 30 Inspiration");
C.setRes(p, "bard", 80); await tick(25); k0 = log.dmg.length; castAction(p, "hold"); await tick(3);
ok(insp() === 0 && Math.abs(dmgOn("z", k0) - 24) < 0.01, `with 80 it spends all and hits for 16, and half as much again because it was held (24: ${dmgOn("z", k0)})`);
hold("mcrpg:horn", "hold", ["finale"]); C.setRes(p, "bard", 80); await tick(25); k0 = log.dmg.length; castAction(p, "hold"); await tick(3);
ok(Math.abs(dmgOn("z", k0) - 31.2) < 0.01, `War Horn: the same Finale hits for 20.8 x 1.5 (${dmgOn("z", k0)})`);

// The Bard's job: songs that help allies (you included) during a fight give XP.
const xpNow = () => (C.progressOf(p).bard?.xp ?? 0) + (st(p).jobBank ?? 0) + (C.progressOf(p).bard?.lvl ?? 1) * 1000;
hold("mcrpg:guitar", "use", ["song_of_valor"]); C.setRes(p, "bard", 100);
let x0 = xpNow(); st(p).lastCombat = system.currentTick; await tick(25); castAction(p, "use"); await tick(41);
ok(xpNow() - x0 >= 0.7, `songs in a fight give Bard XP (${(xpNow() - x0).toFixed(2)})`);
C.setClass(p, "mage"); await tick(21);
ok(SG.songsOf(p).length === 0, "swapping class stops your songs");

console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
