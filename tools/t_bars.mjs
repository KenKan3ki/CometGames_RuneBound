// 0.76.0: every class bar grows with level, the Summoner can lock all of it, and the max level can go up. Run: sh run_node.sh t_bars.mjs
import fs from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
await import("./s/main.js");
const C = await import("./s/engine/classes.js"), S = await import("./s/engine/summons.js"), G = await import("./s/engine/gear.js"), L = await import("./s/engine/levels.js"), { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { startMeal, endMeals } = await import("./s/food/meal_effect.js");
let p, mob;
async function start(cls, lvl, item, binds = {}) {
  const w = newWorld(); await run(1); p = addPlayer("me"); w.players = [p]; forget("me"); endMeals(p);
  Object.assign(p.dp, { "mcrpg:class": cls, "mcrpg:prog": JSON.stringify({ [cls]: { lvl, xp: 0 } }), "mcrpg:started": true, "mcrpg:gates": "[10,20,30,40,50]" });
  if (item) { p.inv[0] = new ItemStack(item); const g = G.gearAt(p, "hand"); for (const [a, id] of Object.entries(binds)) g.data.binds[a] = [id]; G.saveGear(p, { part: "hand", typeId: item }, g.data); }
  mob = addMob("z", 0, 2.4, { type: "minecraft:zombie", max: 1e6 }); C.setRes(p, cls, 1e6); await run(21); return w;
}
const res = () => C.getRes(p), press = async (act) => { st(p).lastCast = -999; castAction(p, act); await run(15); };

// ---- how big each bar is
const WANT = { mage: [100, 345, 445], fighter: [4, 8, 10], vanguard: [100, 200, 300], barbarian: [100, 200, 300], ranger: [80, 160, 240], rogue: [60, 120, 180], cleric: [100, 200, 300], bard: [100, 200, 300], summoner: [100, 200, 300], necromancer: [20, 40, 60] };
for (const [cls, want] of Object.entries(WANT)) {
  const got = []; for (const lvl of [1, 50, 100]) { await start(cls, lvl); got.push(C.resMax(p)); }
  const size = C.resOf(cls).size, step = Array.from({ length: 99 }, (_, k) => size(k + 2) - size(k + 1));
  ok(got.join() === want.join() && step.every((n) => n >= 0 && n <= Math.ceil(want[0] / 49) + (cls === "mage" ? 2 : 0)), `${cls}: ${got.join(", ")} at levels 1, 50 and 100, a little each level (${Math.max(...step)} at most)`);
}
await start("rogue", 50); C.setRes(p, "rogue", 0); C.tickResource(p, []); ok(Math.abs(res() - 10) < 1e-6, `a bigger bar refills as fast as a small one (Energy: ${res()} a second)`);

// ---- the Summoner locks the whole bar. John: "i cant summon a dragon and a fire imp which comes to 95 total mana"
const STAFF = "mcrpg:summoning_staff", out = () => S.minionsOf(p).map((m) => m.type.slice(6)).join();
await start("summoner", 1, STAFF); for (const type of ["spirit_dragon", "ember_imp"]) S.summon(p, `mcrpg:${type}`, { x: 1, y: 64, z: 0 }); await run(61);
ok(out() === "spirit_dragon,ember_imp" && S.boundLocked(p) === 95 && C.resMax(p) === 5, `a dragon and an imp stay together on a bar of 100 (${out()}, ${S.boundLocked(p)} locked)`);
await start("summoner", 50, STAFF, { use: "summon_dragon", use_sneak: "summon_mammoth", hold: "stone_golem" });
for (const a of ["use", "use_sneak", "hold"]) await press(a);
ok(out() === "spirit_dragon,frost_mammoth,stone_golem" && S.boundLocked(p) === 200 && C.resMax(p) === 0 && res() === 0, `level 50: a dragon, a mammoth and a golem, called with the buttons (${out()}, ${S.boundLocked(p)} of 200)`);
await run(61); await press("hold"); ok(S.minionsOf(p).length === 3 && (st(p).glow?.bar ?? 0) > 0, "with everything locked a button does nothing, and nobody leaves");
S.release(p, S.minionsOf(p)[2].id); await run(60); ok(C.resMax(p) === 50 && res() >= 8, `send one away and its mana comes back little by little (${res().toFixed(0)} of ${C.resMax(p)})`);
// the bar gets smaller: what no longer fits leaves, the newest first
await start("summoner", 1, STAFF); startMeal(p, "bowl", 100); S.summon(p, "mcrpg:spirit_dragon", { x: 1, y: 64, z: 0 }); S.summon(p, "mcrpg:wisp", { x: 1, y: 64, z: 0 });
await run(41); const both = out(); endMeals(p); await run(41); ok(both === "wisp" || both === "spirit_dragon,wisp", `before the meal ends: ${both}`); ok(S.boundLocked(p) <= 100, `after it: ${out()}`);
await start("summoner", 1, STAFF); startMeal(p, "bowl", 100); for (const t of ["spirit_dragon", "frost_sprite"]) S.summon(p, `mcrpg:${t}`, { x: 1, y: 64, z: 0 }); S.summon(p, "mcrpg:ember_imp", { x: 1, y: 64, z: 0 }, {}, { bound: 10 });
await run(41); ok(S.boundLocked(p) === 110 && S.minionsOf(p).length === 3, "a bowl meal: 110 can be locked"); endMeals(p); await run(41); ok(out() === "spirit_dragon,frost_sprite", `it ends: the newest leaves (${out()})`);

// ---- Frenzy: each 100 Rage you gain, whatever the bar holds
const hit = (n) => C.onDealDamage(p, n / 1.5), AXE = "minecraft:iron_axe";
await start("barbarian", 1, AXE); C.setRes(p, "barbarian", 99); hit(1); ok(C.inFrenzy(p), "level 1: Frenzy at 100, as always"); hit(80); await run(165); C.tickResource(p, []); ok(!C.inFrenzy(p) && res() < 13, `and the bar is empty after it (${res().toFixed(0)})`);
await start("barbarian", 50, AXE); C.setRes(p, "barbarian", 0); hit(99); ok(!C.inFrenzy(p), "level 50, 99 of 200: not yet"); hit(1); ok(C.inFrenzy(p), "100 of 200: Frenzy, no later than at level 1");
await run(20); hit(70); hit(60); await run(20); ok(res() > 100 && res() < 180, `hits in Frenzy fill the rest of the bar (${res().toFixed(0)})`); await run(125); ok(!C.inFrenzy(p) && res() >= 95, `and you keep it (${res().toFixed(0)})`);
const kept = res(); hit(60); ok(!C.inFrenzy(p), "60 more: no Frenzy, it takes 100 new Rage"); C.setRes(p, "barbarian", res() - 100); hit(101 - 60); ok(!C.inFrenzy(p), "Rage you spent from those 100 has to come back first"); hit(60); ok(C.inFrenzy(p), `then it starts (kept ${kept.toFixed(0)})`);
await start("barbarian", 50, AXE); C.setRes(p, "barbarian", 30); C.gainRes(p, 100); C.startFrenzy(p); await run(165); ok(res() >= 29 && res() < 45, `Undying Rage at 30 Rage: you still have those 30 after it (${res().toFixed(0)})`);

// ---- the max level goes up: 60 soon, 100 in the end, with mastery always at the max (a copy of the scripts with one more gate)
fs.cpSync("s", "s60", { recursive: true });
const at = "s60/engine/levels.js", src = fs.readFileSync(at, "utf8"), line = src.split("\n").find((l) => l.includes("lvl: 50,")); fs.writeFileSync(at, src.replace(line, `${line}\n${line.replace("lvl: 50", "lvl: 60").replace("warden_sigil", "next_sigil")}`));
ok(L.MAX_LEVEL === 50, "the max level is the last gate's: 50");
const L60 = await import("./s60/engine/levels.js"); ok(L60.MAX_LEVEL === 60, "one more line in GATES makes it 60");
await start("fighter", 50, "minecraft:iron_sword"); const set = (lvl, xp, mastery) => { p.dp["mcrpg:prog"] = JSON.stringify({ fighter: { lvl, xp, mastery } }); }, prog = () => L60.classProgress(p, "fighter");
set(50, 8000, 12); ok(/^Mastery 12/.test(L.xpLine(p)) && /^Level 50 · 8000/.test(L60.xpLine(p)), `with 12 mastery points: "${L.xpLine(p)}", then "${L60.xpLine(p)}"`);
L60.addXp(p, 1); ok(prog().lvl === 51 && prog().mastery === 12 && L60.masteryOf(p, "fighter") === 12, `you level on, and the points and the XP you had still count (level ${prog().lvl}, mastery ${prog().mastery})`);
L60.addXp(p, 1e7); ok(prog().lvl === 60 && prog().mastery === 12, "held at 60 until its boss falls, with no new points");
p.dp["mcrpg:gates"] = "[10,20,30,40,50,60]"; L60.addXp(p, 1e5); ok(prog().lvl === 60 && prog().mastery > 12, `then mastery goes on from 12 (${prog().mastery})`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
