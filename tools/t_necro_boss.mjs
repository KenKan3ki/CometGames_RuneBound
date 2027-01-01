// The Necromancer in a boss fight, and what a risen's kill counts for. Run: sh run_node.sh t_necro_boss.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), N = await import("./s/engine/necro.js"), reg = await import("./s/engine/registry.js");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { classProgress } = await import("./s/engine/levels.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
C.RESOURCES.souls.perSec = 0;
for (const d of reg.all()) d.level = 1;
let w, p;
const souls = () => C.getRes(p, "necromancer");
async function scene(binds = {}, lvl = 1) {
  if (w) w.dim.getEntities = () => [];
  w = newWorld(); await run(1); p = addPlayer("me"); w.players = [p]; forget("me"); N._deaths.length = 0;
  p.dp["mcrpg:class"] = "necromancer"; p.dp["mcrpg:prog"] = JSON.stringify({ necromancer: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = new ItemStack("mcrpg:scythe"); p.getVelocity = () => ({ x: 0, y: 0, z: 0 });
  const g = G.gearAt(p, "hand"); g.data.size ??= {}; Object.assign(g.data.binds, binds); G.saveGear(p, { part: "hand", typeId: "mcrpg:scythe" }, g.data);
  C.setRes(p, "necromancer", 0); await run(21);
}
const by = (e, cause = "entityAttack") => ({ cause, damagingEntity: e });

// ---- souls from a boss
await scene();
const boss = addMob("boss", 0, 4, { type: "minecraft:warden", max: 500, families: ["monster", "warden"] });
boss.applyDamage(5, by(p)); await run(2);
ok(souls() === 1, `a hit on a boss gives a soul (${souls()})`);
boss.guard = -99; boss.applyDamage(5, by(p, "magic")); await run(2);
ok(souls() === 1, "a second one in the same second gives none");
const z = N.raise(p, "mcrpg:risen_zombie", { x: 1, y: 64, z: 3 });
await run(20); const before = souls(); boss.guard = -99; boss.applyDamage(5, by(z)); await run(2);
ok(souls() === before + 1, `your risen's hit gives one too (${before} -> ${souls()})`);
await scene();
const cow = addMob("zombie", 0, 4, { type: "minecraft:zombie", max: 100 }); cow.applyDamage(5, by(p)); await run(2);
ok(souls() === 0, "a plain mob gives none until it dies");

// ---- Raise Dead with no body
await scene({ use: ["raise_dead"] }); C.setRes(p, "necromancer", 20);
for (let k = 0; k < 4; k++) { castAction(p, "use"); await run(25); }
ok(N.risenOf(p).length === 3 && N.risenOf(p).every((r) => r.type === "mcrpg:risen_skeleton"), `no body: a skeleton each time, up to your 3 places (${N.risenOf(p).map((r) => r.type)})`);
ok(souls() === 11, `3 souls each, and the 4th press costs nothing (${souls()})`);

// ---- a risen's kill is yours
await scene({ use: ["raise_dead"] });
const risen = N.raise(p, "mcrpg:risen_zombie", { x: 1, y: 64, z: 3 });
const prey = addMob("prey", 0, 6, { type: "minecraft:husk", max: 20 });
prey.applyDamage(999, by(risen)); await run(3);
ok(st(p).freshKill?.typeId === "minecraft:husk" && system.currentTick - st(p).lastKill <= 4, "it's a fresh kill of yours (Feast, Kill a mob)");
ok(classProgress(p).xp > 0 && souls() === 2, `it gives you its XP and 2 souls (${classProgress(p).xp}, ${souls()})`);
C.setRes(p, "necromancer", 10); castAction(p, "use"); await run(3);
ok(N.risenOf(p).some((r) => r.type === "mcrpg:risen_husk"), "and you can raise it, as what it was");
const other = addPlayer("other"); w.players = [p, other];
const late = addMob("late", 0, 6, { type: "minecraft:husk", max: 20 }); st(p).freshKill = undefined; p.hp = 0;
late.applyDamage(999, by(risen)); await run(3);
ok(!st(p).freshKill && !st(other).freshKill, "nothing goes off for you while you're dead, or for somebody else");
console.log(bad ? `${bad} FAILED` : "all ok"); process.exit(bad ? 1 : 0);
