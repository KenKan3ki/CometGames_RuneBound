// Runebound phase 5 checks: the Summoner (staff, bound mana, minions, Command, Bolster, Stone Golem).
// Run: sh run_node.sh t_summoner.mjs
import { ItemStack, system, world as W } from "@minecraft/server";
import { mob, world, player, run, log } from "./sim.mjs";
const z = mob("z", 0, 64, 2.5); const dim = world([z]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.typeId = "minecraft:player"; p.isSneaking = false; p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 }); p.id = "P1";
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
const health = { currentValue: 20, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : undefined);
const msgs = []; p.onScreenDisplay = { setActionBar: (t) => msgs.push(t), setTitle: (t) => msgs.push(t) };
p.playSound = () => {}; p.addEffect = () => {}; p.removeEffect = () => {}; p.getGameMode = () => "survival"; p.isOnGround = true;
dim.getPlayers = () => [p];
dim.getBlock = (l) => ({ isAir: l.y >= 64, isLiquid: false });
// Minions: the mock world spawns fake entities that remember their owner, effects and teleports.
const spawned = [];
dim.spawnEntity = (typeId, loc) => {
  const dp = {}, effects = [];
  const hp = { currentValue: 10, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
  const e = { id: "m" + spawned.length, typeId, location: { ...loc }, isValid: true, nameTag: "x", dimension: dim, effects, tpTo: undefined,
    tame: { isTamed: false, tamedToPlayerId: undefined, tame(pl) { this.isTamed = true; this.tamedToPlayerId = pl.id; return true; } },
    getComponent(n) { return n === "minecraft:tameable" ? this.tame : n === "minecraft:health" ? hp : undefined; },
    getDynamicProperty: (k) => dp[k], setDynamicProperty: (k, v) => { dp[k] = v; },
    addEffect(n, t, o) { effects.push([n, t, o?.amplifier]); }, teleport(l) { this.tpTo = l; this.location = { ...l }; },
    remove() { this.isValid = false; }, matches: ({ families }) => families?.includes("mcrpg_minion") };
  spawned.push(e); return e;
};
W.getEntity = (id) => spawned.find((e) => e.id === id && e.isValid);
globalThis.__players = [p];
const M = await import("./s/main.js");
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const { castAction } = await import("./s/engine/cast.js");
const { toolOf, STAVES } = await import("./s/engine/config.js");
const S = await import("./s/engine/summons.js");
const { st } = await import("./s/engine/state.js");
z.matches = ({ families }) => families?.includes("monster");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
for (const d of reg.all()) d.level = 1;
const tick = (n) => run(n);
const hold = (id, action, ids) => { inv[0] = new ItemStack(id); const g = G.gearAt(p, "hand"); g.data.binds[action] = ids; G.saveGear(p, { part: "hand", typeId: id }, g.data); };
const mana = () => C.getRes(p, "summoner"), max = () => C.resMax(p, "summoner");
const alive = () => S.minionsOf(p).map((m) => m.type.split(":")[1]);
const STAFF = "mcrpg:summoning_staff";

ok(C.setClass(p, "summoner") && C.classOf(p) === "summoner", "pick Summoner");
ok(mana() === 100 && max() === 100, "mana starts full, max 100");
ok(Object.keys(STAVES).every((id) => C.weaponClassOf(id) === "summoner" && toolOf(id) === "staff" && C.isCasterWeapon(id)), "the staff is the Summoner's caster weapon");
ok(G.actionsOf("hand", STAFF).some((a) => a.id === "hold"), "the staff has the Hold trigger");
const skills = reg.all().filter((d) => d.cls === "summoner" && d.type === "spell");
const crafted = skills.filter((d) => !d.found), foundOnes = skills.filter((d) => d.found);
ok(crafted.length === 28 && skills.every((d) => d.only === "staff" && d.tools.staff), `28 crafted Summoner skills (${crafted.map((d) => d.id).join(", ")})`);
ok(foundOnes.map((d) => d.id).sort().join() === "rune_sentinel,summon_imp,summon_sprite,thorn_guardian" && foundOnes.every((d) => !d.recipe), "0.14.0: 4 found Summoner scrolls with no recipe");
ok(C.CLASS.summoner.basic === "summon_wolf" && reg.get("summon_wolf").level === 1 && !reg.get("stone_golem").hold, "Summon Spirit Wolf is the first skill, Stone Golem isn't tied to Hold");
C.RESOURCES.bound.perSec = 0;   // no regen, so every cost shows

// Summon Spirit Wolf: costs the 20 mana it locks; the wolf is tamed to you and remembers you.
hold(STAFF, "use", ["summon_wolf"]);
castAction(p, "use"); await tick(2);
const w1 = spawned[0];
ok(w1?.typeId === "mcrpg:spirit_wolf" && w1.tame.tamedToPlayerId === "P1" && w1.getDynamicProperty("mcrpg:owner") === "P1", "a Spirit Wolf appears, tamed to you");
ok(max() === 80 && mana() === 80, `it binds 20 mana: max 80, and the 20 you paid is all that's gone (${mana()} / ${max()})`);
ok(alive().join() === "spirit_wolf", "it's on your minion list");

// Summon Wisp: binds 25 more.
C.setRes(p, "summoner", 80); hold(STAFF, "use", ["summon_wisp"]); await tick(25); castAction(p, "use"); await tick(2);
ok(spawned[1]?.typeId === "mcrpg:wisp" && max() === 55 && mana() === 55, `a Wisp: 45 bound, max 55 (${mana()} / ${max()})`);
// More wolves: two fit (65, 85 bound). A third can't be paid with the 15 left: nothing is spent and nobody leaves.
hold(STAFF, "use", ["summon_wolf"]); C.setRes(p, "summoner", 55);
await tick(25); castAction(p, "use"); await tick(2);
ok(S.boundLocked(p) === 65 && alive().length === 3, `a second wolf: 65 bound (${S.boundLocked(p)})`);
C.setRes(p, "summoner", 35); await tick(25); castAction(p, "use"); await tick(2);
ok(w1.isValid && alive().length === 4 && S.boundLocked(p) === 85, `a third wolf: 85 bound (${alive().join()}, ${S.boundLocked(p)})`);
await tick(25); castAction(p, "use"); await tick(2);
ok(alive().length === 4 && mana() === 15 && !msgs.some((m) => /sent away/.test(m)), `a fourth doesn't fit: nobody leaves, nothing is spent (${mana()})`);

// Stone Golem (Hold): costs the 50 it locks. With 85 locked there are only 15 left: nothing happens and nobody leaves. Send three away and it fits beside the last wolf (20 + 50 = 70).
hold(STAFF, "hold", ["stone_golem"]); C.setRes(p, "summoner", 35);
await tick(25); castAction(p, "hold"); await tick(6);
ok(alive().length === 4 && mana() === 15, `no golem for 50 with 15 free, and it costs nothing (${mana()})`);
for (let k = 0; k < 3; k++) S.release(p, S.minionsOf(p)[0].id);
C.setRes(p, "summoner", 60);
await tick(25); castAction(p, "hold"); await tick(6);
const golem = spawned.find((e) => e.typeId === "mcrpg:stone_golem");
ok(golem?.isValid && alive().join() === "spirit_wolf,stone_golem" && S.boundLocked(p) === 70 && max() === 30, `a Stone Golem: ${alive().join()}, ${S.boundLocked(p)} bound, max ${max()}`);
ok(Math.abs(mana() - 10) < 0.01, `it cost 50 (${mana()})`);

// A minion falls: its mana is free again within a second.
const wolfNow = spawned.find((e) => e.typeId === "mcrpg:spirit_wolf" && e.isValid);
wolfNow.isValid = false; await tick(21);
ok(S.boundLocked(p) === 50 && max() === 50, `a fallen wolf frees its 20 (max ${max()})`);

// Command: the golem rushes the mob you look at (you tap it for 1), and runs faster for 3 seconds.
const aimAt = (t) => { const d = { x: t.x, y: t.y + 0.9 - 65.6, z: t.z }, l = Math.hypot(d.x, d.y, d.z); return { x: d.x / l, y: d.y / l, z: d.z / l }; };
const look = p.getViewDirection; p.getViewDirection = () => aimAt(z.location);   // the mock's mobs are thin: aim at the middle
hold(STAFF, "use", ["command"]); C.setRes(p, "summoner", 50);
let k0 = log.dmg.length; await tick(25); castAction(p, "use"); await tick(2);
ok(log.dmg.slice(k0).some((x) => x[0] === "z" && x[1] === 1 && x[2] === "entityAttack"), "Command taps the mob you look at");
ok(golem.effects.some((e) => e[0] === "speed") && mana() === 45, `the minions speed up, it costs 5 (${mana()})`);
p.isSneaking = true; p.location = { x: 5, y: 64, z: 5 };
await tick(25); castAction(p, "use"); await tick(2);
ok(golem.tpTo && Math.abs(golem.tpTo.x - 5) < 0.01, "crouch + Command calls them back to you");
p.isSneaking = false; p.location = { x: 0, y: 64, z: 0 }; p.getViewDirection = look;

// Bolster: the golem heals and gets Strength, Speed and Resistance.
hold(STAFF, "use", ["bolster"]); C.setRes(p, "summoner", 50); golem.effects.length = 0; golem.location = { x: 2, y: 64, z: 2 };
await tick(25); castAction(p, "use"); await tick(2);
ok(["strength", "speed", "resistance"].every((n) => golem.effects.some((e) => e[0] === n)) && golem.getComponent("minecraft:health").currentValue === 16 && mana() === 25,
  `Bolster: Strength, Speed, Resistance, +3 hearts, costs 25 (${mana()})`);

// With no minions, Command and Bolster don't fire (and cost nothing).
golem.isValid = false; await tick(21);
hold(STAFF, "use", ["command"]); C.setRes(p, "summoner", 40); msgs.length = 0;
castAction(p, "use", true); await tick(2);
ok(mana() === 40 && !msgs.some((m) => !/^spellhud/.test(m)) && st(p).refused?.no !== undefined, "Command with no minions does nothing");

// The Summoner's job: their minions' hits on hostile mobs give XP and count as a fight.
const xpNow = () => (C.progressOf(p).summoner?.xp ?? 0) + (st(p).jobBank ?? 0) + (C.progressOf(p).summoner?.lvl ?? 1) * 1000;
hold(STAFF, "use", ["summon_wolf"]); C.setRes(p, "summoner", 50); await tick(25); castAction(p, "use"); await tick(2);
const w9 = spawned[spawned.length - 1];
let x0 = xpNow(); st(p).lastCombat = -99999;
S.minionHit(w9, z, 4);
ok(xpNow() - x0 >= 1.99 && system.currentTick - st(p).lastCombat < 2, `a minion's hit gives Summoner XP (${(xpNow() - x0).toFixed(2)})`);

// Staff kinds: each casts as a staff; minions keep the bonus of the staff that called them.
ok(Object.keys(STAVES).length === 6 && Object.keys(STAVES).every((id) => C.weaponClassOf(id) === "summoner" && toolOf(id) === "staff"), "6 staves, all the Summoner's");
const last = () => spawned[spawned.length - 1];
hold("mcrpg:staff_amethyst", "use", ["summon_wolf"]); C.setRes(p, "summoner", 60); await tick(25); castAction(p, "use"); await tick(2);
ok(S.boundLocked(p) === 40 && mana() === 44, `Amethyst Staff: the wolf costs 16, not 20, and locks 20 (${mana()})`);
hold("mcrpg:staff_bone", "use", ["summon_wolf"]); C.setRes(p, "summoner", 40); await tick(25); castAction(p, "use"); await tick(2);
ok(S.boundLocked(p) === 56 && mana() === 24, `Bone Staff: the wolf costs and locks 16, not 20 (${S.boundLocked(p)} bound, ${mana()} left)`);
hold("mcrpg:staff_blaze", "use", ["summon_wolf"]); C.setRes(p, "summoner", 20); await tick(25); castAction(p, "use"); await tick(2);
k0 = log.dmg.length; S.minionHit(last(), z, 2);
ok(last().getDynamicProperty("mcrpg:fire") === 3 && log.dmg.slice(k0).some((x) => x[0] === "z" && x[1] === "fire" && x[2] === 3), "Blaze Staff: its wolf's hits set mobs on fire for 3 seconds");
k0 = log.dmg.length; S.minionHit(w9, z, 2);
ok(!log.dmg.slice(k0).some((x) => x[1] === "fire"), "a wolf from the plain staff doesn't");
hold("mcrpg:staff_golden", "use", ["summon_wolf"]); C.setRes(p, "summoner", 20); await tick(25); castAction(p, "use"); await tick(2);
ok(last().effects.some((e) => e[0] === "health_boost" && e[2] === 1) && last().getComponent("minecraft:health").currentValue === 20, "Golden Staff: its wolf gets 4 more hearts, full");

// 0.14.0: John's four new minions. Each binds its mana; the Thorn Guardian's hits root; the Rune Sentinel fades past 32 blocks.
S.dismissAll(p); await tick(2);
for (const [sid, type, bind] of [["summon_imp", "mcrpg:ember_imp", 15], ["summon_sprite", "mcrpg:frost_sprite", 20], ["thorn_guardian", "mcrpg:thorn_guardian", 35]]) {
  hold(STAFF, "use", [sid]); C.setRes(p, "summoner", 100); await tick(25); const b0 = S.boundLocked(p); castAction(p, "use"); await tick(2);
  ok(last().typeId === type && S.boundLocked(p) - b0 === bind, `${reg.get(sid).name}: calls ${type}, binds ${bind} (${S.boundLocked(p) - b0})`);
}
// 0.15.2: the orb row stays 10 orbs and the 70 bound mana shows as padlocked halves at the left end (G..T)
const H = await import("./s/engine/hud.js");
const title = H.buildHud(p)?.title ?? "";
const locked = [..."ABCDEFGHIJKLMNOPQRST"].filter((c) => title.includes(c + "$")).join("");
ok(locked === "GHIJKLMNOPQRST", `HUD: 70 bound mana shows as 14 locked twentieths of the bar (${locked})`);
const tg = last(); z.effects = []; const zAdd = z.addEffect; z.addEffect = (n, t, o) => z.effects.push([n, t, o?.amplifier]);
S.minionHit(tg, z, 6);
ok(z.effects.some((e) => e[0] === "slowness" && e[1] === 40 && e[2] === 4), "Thorn Guardian: its hit roots the mob (Slowness V, 2 s)");
z.addEffect = zAdd;
S.dismissAll(p); await tick(2);
hold(STAFF, "use", ["rune_sentinel"]); C.setRes(p, "summoner", 100); await tick(25); castAction(p, "use"); await tick(2);
const sen = last();
ok(sen.typeId === "mcrpg:rune_sentinel" && S.boundLocked(p) === 30, `Rune Sentinel: called, binds 30 (${S.boundLocked(p)})`);
const pl0 = { ...p.location }; p.location = { x: pl0.x + 40, y: pl0.y, z: pl0.z }; S.tickSummons(p);
ok(!sen.isValid && S.boundLocked(p) === 0, "Rune Sentinel: fades when its Summoner is over 32 blocks away");
p.location = pl0;
const L = await import("./s/engine/summon_loot.js");
const drops = []; const boss = { typeId: "minecraft:wither", location: { x: 0, y: 64, z: 0 }, dimension: { spawnItem: (it) => drops.push(it.typeId) } };
L.dropSummonScroll(boss); boss.typeId = "minecraft:warden"; L.dropSummonScroll(boss); boss.typeId = "minecraft:zombie"; L.dropSummonScroll(boss);
ok(drops.join() === "mcrpg:summon_imp,mcrpg:rune_sentinel", `bosses drop their summon scroll (${drops.join()})`);

// 0.48.1: a summon Minecraft won't place costs nothing, sends nobody away, and says so (the Sky Manta took its mana every time).
hold(STAFF, "use", ["summon_wolf"]); C.setRes(p, "summoner", 100); await tick(25); castAction(p, "use"); await tick(2);
hold(STAFF, "use", ["twin", "summon_dragon"]); C.setRes(p, "summoner", 80); await tick(25);
const spawn = dim.spawnEntity, stay = alive().join(), before = mana(), said = msgs.length; dim.spawnEntity = () => { throw new Error("no such entity"); };
castAction(p, "use"); await tick(60); dim.spawnEntity = spawn;
ok(before === 80 && Math.abs(mana() - before) < 0.01, `a summon that can't be placed gives its mana back, once (${before} -> ${mana()})`);
ok(stay === "spirit_wolf" && alive().join() === stay, `and the summon you had stays (${alive()})`);
ok(!msgs.slice(said).some((m) => /^!:[^lh]/.test(m)) && st(p).refused?.no > 0, "and you hear it, with no text");
S.dismissAll(p); await tick(2); hold(STAFF, "use", ["summon_manta"]); C.setRes(p, "summoner", 100); await tick(25); castAction(p, "use"); await tick(2);
ok(last().typeId === "mcrpg:sky_manta" && alive().join() === "sky_manta" && mana() <= 40, `the Sky Manta comes, and is paid for (${mana()})`);
S.dismissAll(p); hold(STAFF, "use", ["summon_wolf"]); C.setRes(p, "summoner", 100); await tick(25); castAction(p, "use"); await tick(2);

// 0.72.0: one number. Every summon takes from the bar exactly what it locks, on every staff that has no discount, as a sub and with Empower too.
for (const d of skills.filter((x) => x.minion)) for (const [staff, before] of [[STAFF, []], ["mcrpg:staff_bone", []], [STAFF, ["empower"]], ["mcrpg:staff_bone", ["empower"]]]) {
  S.dismissAll(p); C.setRes(p, "summoner", 100); hold(staff, "use", [...before, d.id]); await tick(25); castAction(p, "use"); await tick(2);
  const lock = S.boundLocked(p), paid = 100 - mana(), full = d.cost * (before.length ? 1.5 : 1) * (staff === STAFF ? 1 : 0.8) > 100;   // it never asks for more than a full bar, nor locks more
  ok(alive().length === 1 && max() === 100 - lock && paid === (full ? 100 : lock) && (!full || lock === 100), `${d.id}${before.length ? " + Empower" : ""}, ${staff.split(":")[1]}: pays ${paid}, locks ${lock}`);
}
S.dismissAll(p); C.setRes(p, "summoner", 100); hold(STAFF, "use", ["stone_golem", "summon_wisp"]); await tick(25); castAction(p, "use"); await tick(30);
ok(alive().length === 2 && S.boundLocked(p) === 63 && mana() === 37, `a golem with a Wisp as its sub: 50 + 13, paid and locked (${S.boundLocked(p)}, ${mana()} left)`);
S.dismissAll(p); C.setRes(p, "summoner", 100); hold(STAFF, "use", ["summon_wolf"]); await tick(25); castAction(p, "use"); await tick(2);
hold(STAFF, "use", ["lifebond", "second_life", "summon_dragon"]); C.setRes(p, "summoner", 80); await tick(25); castAction(p, "use"); await tick(2);
ok(alive().join() === "spirit_wolf" && mana() === 80, "a dragon with two runes asks for a full bar: not with a wolf out");
S.dismissAll(p); C.setRes(p, "summoner", 100); await tick(25); castAction(p, "use"); await tick(25);
ok(alive().join() === "spirit_dragon" && S.boundLocked(p) === 80 && mana() === 0, `with nobody out it comes (${alive()}, ${mana()} left)`);
S.dismissAll(p);
{ C.setRes(p, "summoner", 100); hold(STAFF, "use", ["empower", "summon_dragon"]); await tick(25); castAction(p, "use"); await tick(60); ok(alive().join() === "spirit_dragon", "a dragon with Empower stays (it used to lock 120 and be sent away within a second)"); }
S.dismissAll(p); C.setRes(p, "summoner", 100); hold(STAFF, "use", ["summon_wolf"]); await tick(25); castAction(p, "use"); await tick(2);

// Swapping class sends every minion away and frees the mana.
C.setClass(p, "mage"); await tick(21);
ok(!w9.isValid && S.boundLocked(p) === 0, "swapping class sends your minions away");

console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
