// 0.50.0 checks: John's own five sets (Knight, Castle, Frost Warden, Atlas, Washi), each with the right class, the wrong class, three
// pieces, and a piece taken off mid-fight; and that no two of the add-on's recipes clash. Run: sh run_node.sh t_sets.mjs
import { readdirSync, readFileSync } from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), A = await import("./s/engine/armor_sets.js");
const Taunt = await import("./s/engine/taunt.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { itemLore } = await import("./s/engine/lore.js"), { longStats } = await import("./s/engine/stats.js");
const { RECIPES } = await import("./s/engine/recipes.js");
for (const d of reg.all()) d.level = 1;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const near = (a, b, m = 0.05) => Math.abs(a - b) <= m;
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", ranger: "minecraft:bow", rogue: "mcrpg:dagger", barbarian: "minecraft:iron_axe" };
const SLOT = { Head: "helmet", Chest: "chestplate", Legs: "leggings", Feet: "boots" };
const idOf = (set, piece) => `${set === "atlas" || set === "washi" ? "origami" : "mcrpg"}:${set}_${piece}`;
let w, p, s;
const wear = (set, n = 4) => Object.entries(SLOT).forEach(([slot, piece], i) => { p.eq[slot] = set && i < n ? new ItemStack(idOf(set, piece)) : undefined; });
/** The game's rules for effects: the time left counts down, and a weaker or shorter one never replaces what's there. */
function realEffects(e) {
  const give = e.addEffect.bind(e), left = (n) => (e.fx[n] ? (e.fx[n].until === Infinity ? -1 : Math.max(0, e.fx[n].until - system.currentTick)) : 0);
  e.getEffect = (n) => (left(n) ? { typeId: n, amplifier: e.fx[n].amplifier, duration: left(n) } : undefined);
  e.addEffect = (n, t, o = {}) => { (e.asked ??= []).push(n); const has = e.getEffect(n), a = o.amplifier ?? 0; if (has && (has.amplifier > a || (has.amplifier === a && (has.duration < 0 || has.duration >= t)))) return; give(n, t, o); };
}
async function scene(cls, set, n, bind = {}) {
  w = newWorld({ wall: 40 }); await run(1); p = addPlayer("me"); w.players = [p]; forget("me"); realEffects(p);
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 1, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = new ItemStack(WEAPON[cls]); wear(set, n); s = st(p); s.lastCast = -999; s.lastTech = -999; p.dp["mcrpg:mana"] = 100; C.setRes(p, cls, 1e6); p.look = { x: 0, y: 0, z: 1 };
  if (Object.keys(bind).length) { const g = G.gearAt(p, "hand"); for (const [k, ids] of Object.entries(bind)) g.data.binds[k] = anywhere(ids, k); G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data); }
}
const mobAt = (z = 2.5, o = {}) => { const m = addMob("a", 0, z, { max: 400, look: { x: 0, y: 0, z: -1 }, ...o }); realEffects(m); return m; };
const use = async (ticks = 40) => { s.lastCast = -999; castAction(p, "use"); await run(ticks); };
const lostOf = (m) => +(400 - m.hp).toFixed(2);
const slowest = () => Math.max(0, ...w.log.filter((l) => l[1] === "a" && l[2] === "fx" && l[3] === "slowness" && l[5] < 10).map((l) => l[4]));

// ---- which set is worn
await scene("mage");
for (const [set, b] of Object.entries(A.SET_BONUS)) {
  wear(set); const four = A.wornSet(p) === set && A.piecesOf(p, set) === 4, right = Object.keys(b).filter((k) => !["cls", "text"].includes(k)).every((k) => A.bonusOf(p, b.cls, k, "none") === b[k] && A.bonusOf(p, b.cls === "bard" ? "mage" : "bard", k, "none") === "none");
  wear(set, 3); if (!four || !right || A.wornSet(p) !== undefined || A.piecesOf(p, set) !== 3) ok(false, `${set}: found on the player`);
}
ok(Object.keys(A.SET_BONUS).length === 15, "all 15 sets are found with four pieces and not with three, John's origami ones too");
wear("frost_warden"); p.eq.Feet = new ItemStack("mcrpg:runecaster_boots"); ok(A.wornSet(p) === undefined && A.piecesOf(p, "frost_warden") === 3, "two Mage sets mixed are not a set");
wear("atlas"); p.eq.Head = new ItemStack("origami:washi_helmet"); ok(A.wornSet(p) === undefined, "nor are Atlas and Washi");

// ---- Knight: Finisher
const finish = async (set, n) => { await scene("fighter", set, n, { hit_mob: ["finisher"] }); const m = mobAt(); s.combo = 5; s.comboAt = system.currentTick; world.__hit({ damagingEntity: p, hitEntity: m }); await run(30); return lostOf(m); };
const f0 = await finish(), f4 = await finish("knight");
ok(f0 > 0 && near(f4, f0 * 1.25), `Knight: Finisher deals 25% more (${f0} -> ${f4})`);
ok(await finish("knight", 3) === f0 && await finish("castle") === f0, "not with three pieces, or in another class's set");
await scene("fighter", "knight", 4, { use: ["lunge"] }); let m = mobAt(); await use(); const l4 = lostOf(m); await scene("fighter", undefined, 0, { use: ["lunge"] }); m = mobAt(); await use();
ok(l4 > 0 && l4 === lostOf(m), "a Fighter's other techniques deal the same");
await scene("fighter", "knight"); ok(C.resMax(p, "fighter") === 4, "and it doesn't give the Duelist's action");

// ---- Castle: taunts
const taunted = async (set, n, id = "ground_pound", ticks = 20) => { await scene("vanguard", set, n, { use: [].concat(id) }); m = mobAt(); await use(ticks); return m.getEffect("weakness"); };
let e = await taunted("castle"); ok(e?.amplifier === 0 && near(e.duration, 200 - 20, 10) && Taunt.isTaunted(m), `Castle: a taunted mob has Weakness I as long as the taunt (${e?.duration} ticks left)`);
ok(!await taunted() && Taunt.isTaunted(m) && !await taunted("castle", 3) && !await taunted("knight"), "no Weakness without the set, with three pieces, or in another class's set");
await taunted("castle"); p.eq.Feet = undefined; await run(200); await use(20); ok(Taunt.isTaunted(m) && !m.getEffect("weakness"), "a piece off mid-fight: the next taunt gives none");
e = await taunted("castle", 4, "challenge", 20); ok(e?.duration > 260, `Challenge taunts for 15 seconds, so its Weakness lasts that long too (${e?.duration} left)`);
await taunted("castle", 4, "ground_pound", 1); m.addEffect("weakness", 20, { amplifier: 255 }); await run(10); const during = m.getEffect("weakness")?.amplifier; await run(60);
ok(during === 255 && m.getEffect("weakness")?.amplifier === 0, "a stun keeps its stronger Weakness, and Weakness I is back after it");
await scene("vanguard", "castle"); const rival = addPlayer("rival"); w.players.push(rival); const { makeCtx } = await import("./s/engine/api.js");
makeCtx(p, "mace", { cls: "vanguard", trigger: "use" }).taunt(rival); ok(!rival.getEffect("weakness"), "players get none");

// ---- Frost Warden: frost skills
const cast = async (set, n, id = "frost_nova", cls = "mage", ticks = 60) => { await scene(cls, set, n, { use: [].concat(id) }); m = mobAt(); await use(ticks); return [lostOf(m), slowest()]; };
const n0 = await cast(), n4 = await cast("frost_warden");
ok(near(n4[0], n0[0] * 1.2) && n0[1] === 80 && n4[1] === 120, `Frost Warden: Frost Nova ${n0} -> ${n4} (damage, ticks slowed)`);
ok(`${await cast("frost_warden", 3)}` === `${n0}` && `${await cast("runecaster")}` === `${n0}`, "not with three pieces, or in the Runecaster set");
{ const tomb = async (set) => { await scene("mage", set, 4, { use: ["frozen_tomb"] }); m = mobAt(); await use(20); const h = m.hp; m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(20); return h - m.hp - 5; }, a = await tomb(), b = await tomb("frost_warden"); ok(a > 0 && near(b, a * 1.2), `the ice of a Frozen Tomb bursts for ${a} -> ${b}`); }
for (const id of ["ice_lance", "comet_shower"]) { const a = await cast(undefined, 0, id, "mage", 160), b = await cast("frost_warden", 4, id, "mage", 160); ok(near(b[0], a[0] * 1.2, 0.2) && (a[1] ? b[1] === a[1] + 40 : !b[1]), `${id}: ${a} -> ${b}`); }
{ const a = await cast(undefined, 0, "blizzard", "mage", 200), b = await cast("frost_warden", 4, "blizzard", "mage", 200); ok(near(b[0], a[0] * 1.2, 0.2) && b[1] === a[1] + 40, `blizzard: ${a} -> ${b}`);
  await scene("mage", "frost_warden", 4, { use: ["blizzard"] }); m = mobAt(); s.lastCast = -999; castAction(p, "use"); await run(60); p.eq.Head = undefined; await run(140); ok(lostOf(m) > a[0] && lostOf(m) < b[0], `a piece off in the middle of it: the rest does the usual (${lostOf(m)})`); }
for (const id of ["firebolt", "arcane_bolt", "earth_spike"]) { const a = await cast(undefined, 0, id), b = await cast("frost_warden", 4, id); ok(a[0] > 0 && `${a}` === `${b}`, `${id} is the same (${a})`); }
{ const seal = async (set) => { await scene("mage", set); m = mobAt(); s.imbue = { el: "frost", until: system.currentTick + 400, seal: "frost_seal" }; world.__hit({ damagingEntity: p, hitEntity: m }); await run(5); return `${lostOf(m)} ${slowest()}`; }; ok(await seal() === await seal("frost_warden") && lostOf(m) > 0, "the Frost Seal isn't a frost skill: the same"); }

// ---- Atlas: Speed out of a fight
const speed = () => p.getEffect("speed"), given = () => (p.asked ?? []).filter((n) => n === "speed").length;   // asked for at all: we don't lean on the game to refuse
await scene("ranger", "atlas"); s.lastCombat = system.currentTick; await run(180); const early = !!speed(); await run(60); ok(!early && speed()?.amplifier === 0, "Atlas: Speed I once 10 seconds have passed since the last fight");
let gap = 0; for (let i = 0; i < 100; i++) { await run(1); if (!speed()) gap++; } ok(!gap, "and it doesn't stop and start");
s.lastCombat = system.currentTick; await run(51); ok(!speed(), "a fight ends it in about 2 seconds"); await run(100); ok(!speed(), "and it stays away in the fight");
s.lastCombat = -99999; await run(40); p.eq.Legs = undefined; await run(51); ok(!speed(), "a piece off ends it too");
for (const [cls, set, n, why] of [["ranger", "atlas", 3, "three pieces"], ["mage", "atlas", 4, "the wrong class"], ["ranger", "falconer", 4, "another Ranger set"]]) { await scene(cls, set, n); await run(300); ok(!given(), `no Speed with ${why}`); }
await scene("ranger", "atlas"); await run(40); p.addEffect("speed", 100, { amplifier: 1 }); let c0 = given(); await run(80); ok(speed()?.amplifier === 1 && given() === c0, "a stronger Speed is left alone to its end"); await run(60); ok(speed()?.amplifier === 0, "then the set's comes back");
p.addEffect("speed", 3600, { amplifier: 0 }); c0 = given(); await run(400); ok(speed().duration > 3100 && given() === c0, "a longer Speed I keeps its time");
p.fx.speed = { amplifier: 0, until: Infinity }; await run(100); ok(speed().duration === -1 && given() === c0, "so does one that never ends");

// ---- Washi: the first hit out of Vanish
const stab = async (set, n, hidden = true) => { await scene("rogue", set, n); m = mobAt(); if (hidden) s.vanishUntil = system.currentTick + 100; world.__hit({ damagingEntity: p, hitEntity: m }); await run(5); return C.comboPoints(p); };
ok(await stab() === 1 && await stab("washi") === 3, "Washi: the first hit out of Vanish gives 3 combo points, not 1");
world.__hit({ damagingEntity: p, hitEntity: m }); await run(5); ok(C.comboPoints(p) === 4, "the second hit gives the usual 1");
ok(await stab("washi", 3) === 1 && await stab("nightblade") === 1 && await stab("washi", 4, false) === 1, "not with three pieces, in the Nightblade set, or without Vanish");
await scene("rogue", "washi"); m = mobAt(); s.vanishUntil = system.currentTick + 100; p.eq.Chest = undefined; world.__hit({ damagingEntity: p, hitEntity: m }); await run(2); ok(C.comboPoints(p) === 1, "a piece off before the hit: the usual 1");
await scene("rogue", "washi"); m = mobAt(); C.addCombo(p, 4); s.vanishUntil = system.currentTick + 100; world.__hit({ damagingEntity: p, hitEntity: m }); await run(2); ok(C.comboPoints(p) === 5, "5 points stay the most");

// ---- what the game says about them
ok(Object.keys(A.SET_BONUS).every((k) => A.setBonusText(k).length <= 36), "every bonus fits on one line of the stats screen");
const plain = (id) => itemLore(id).join(" ").replace(/§./g, "");
for (const set of ["knight", "castle", "frost_warden", "atlas", "washi"]) { const t = plain(idOf(set, "helmet")), cls = C.CLASS[A.SET_BONUS[set].cls].name; ok(t.includes(`${cls} armor · ${A.setName(set)} set`) && t.includes(A.setBonusText(set)) && t.includes(`Only while you're a ${cls}`), t); }
await scene("mage", "frost_warden", 3); const rows = longStats(p, "mage"); ok(rows.length === 3 && rows[1].name === "Frost Warden set: 3 of 4" && rows[2].name === "Runecaster set: 0 of 4", `the stats screen shows both, the one you wear first: ${rows.slice(1).map((r) => `${r.name}, ${r.value}`).join(" / ")}`);
ok(longStats(p, "bard").length === 2, "a class with one set shows one");

// ---- recipes
const dir = `${process.env.RB_ITEMS}/../recipes`, all = readdirSync(dir).map((f) => { const r = JSON.parse(readFileSync(`${dir}/${f}`, "utf8")); return { f, kind: Object.keys(r).find((k) => k.startsWith("minecraft:recipe")), ...r[Object.keys(r).find((k) => k.startsWith("minecraft:recipe"))] }; });
const items = (r) => (r.ingredients ?? r.pattern.join("").replace(/ /g, "").split("").map((c) => r.key[c])).flatMap((x) => Array(x.count ?? 1).fill(x.item ?? `#${x.tag}`)).sort().join();
const seen = {}; for (const r of all) if (r.tags?.includes("crafting_table") && (r.ingredients || r.pattern)) (seen[items(r)] ??= []).push(r);
const same = Object.values(seen).filter((l) => l.length > 1 && l.some((r) => r.ingredients)).map((l) => l.map((r) => r.f)); ok(!same.length, `no two recipes take the same items ${same.join(" / ")}`);
ok(new Set(all.map((r) => r.description.identifier)).size === all.length, "every recipe has its own name");
for (const [set, item, words] of [["atlas", "minecraft:emptymap", "2 empty maps"], ["washi", "minecraft:paper", "2 paper"]]) for (const piece of Object.values(SLOT)) {
  const r = all.find((x) => x.f === `${set}_${piece}.json`); if (r?.result.item !== idOf(set, piece) || items(r) !== [`minecraft:iron_${piece}`, item, item].sort().join() || RECIPES[`${set}_${piece}`] !== `iron ${piece} + ${words}`) ok(false, `${set} ${piece} recipe`);
}
ok(true, "Atlas: the iron piece + 2 empty maps; Washi: the iron piece + 2 paper");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
