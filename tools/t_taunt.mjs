// 0.72.0: a taunt really turns monsters round (engine/taunt.js), for every skill that says so. In this mock a mob "goes for" whoever hurt it last, as Mojang's
// behavior.hurt_by_target does; that a script's hit sets it off too only shows in Minecraft. Usage: sh run_node.sh t_taunt.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), T = await import("./s/engine/taunt.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { makeCtx } = await import("./s/engine/api.js");
let bad = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) bad++; };
const cw = console.warn; let warns = 0; console.warn = (...a) => { warns++; cw("WARN", ...a); };
for (const d of reg.all()) d.level = 1;
let w, p, f;
/** You (a Vanguard with a mace), a friend 9 blocks away, and the skill on R2. It waits first: a skill of the scene before may still be running. */
async function scene(id, runes = []) {
  if (w) await run(320); w = newWorld({ wall: 40 }); await run(1); p = addPlayer("me"); f = addPlayer("friend", 9, 0); forget("me"); forget("friend");
  p.dp["mcrpg:party"] = true; p.dp["mcrpg:class"] = "vanguard"; p.dp["mcrpg:prog"] = JSON.stringify({ vanguard: { lvl: 1, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = new ItemStack("minecraft:mace");
  if (id) { const g = G.gearAt(p, "hand"); g.data.binds.use = [...runes, anywhere(id, "use")]; G.saveGear(p, { part: "hand", typeId: "minecraft:mace" }, g.data); }
  const s = st(p); s.lastCast = -999; s.lastTech = -999; C.setRes(p, "vanguard", 1000);
}
const hit = (mob, by, n = 2) => mob.applyDamage(n, { cause: "entityAttack", damagingEntity: by });
const near = (a, b) => Math.abs(a - b) < 0.01;
const goesFor = (mob) => mob.last?.damagingEntity?.id;
const zombie = (x = 0, z = 2.5, o = {}) => addMob("z", x, z, { max: 60, ...o });
const mark = (mob, ticks = 200) => makeCtx(p, "mace", { cls: "vanguard" }).taunt(mob, ticks);

// ---- every skill and rune that says it taunts
const says = reg.all().filter((d) => /taunt/i.test(JSON.stringify([d.description, d.tools?.mace?.text]))).map((d) => d.id).sort();
ok(says.join() === "challenge,earthbind,engage_leap,ground_pound,guardians_vow,hook_chain,interpose,provoke,rally_banner", `these say they taunt: ${says.join(", ")}`);
const HURTS = /engage_leap|ground_pound|provoke/;
for (const id of says) {
  await scene(...(id === "provoke" ? ["shield_bash", ["provoke"]] : [id]));
  const z = zombie(); hit(z, f); await run(15); const hp = z.hp; castAction(p, "use"); await run(50);
  ok(T.isTaunted(z) && goesFor(z) === "me" && (HURTS.test(id) || z.hp === hp), `${id}: a zombie that was after your friend goes for you${HURTS.test(id) ? "" : ", and it costs it no health"}`);
}

// ---- it stays on you, and only for as long as it lasts
await scene(); let z = zombie(0, 2.5, { max: 400 }); mark(z, 200); let on = 0, n = 0, pokes = 0;
await run(200, (i) => { if (i % 25 === 12) hit(z, f, 6); if (i > 24 && i < 190 && i % 25 === 24) { n++; if (goesFor(z) === "me") on++; } });
ok(on === n, `your friend hits it every 1.2 seconds: it's back on you each time (${on} of ${n})`);
await run(12); hit(z, f); await run(60); ok(!T.isTaunted(z) && goesFor(z) === "friend", "when the taunt is over it's anyone's again");
await scene(); z = zombie(0, 2.5, { max: 900 }); mark(z, 200); on = 0; await run(200, (i) => { if (i % 12 === 0) hit(z, f, 6); if (i > 20 && goesFor(z) === "me") on++; });
ok(on > 140 && near(z.max - z.hp, 17 * 6), `a Rogue's daggers never stop (every 0.6 seconds): it is on you ${on} of 180 ticks, and the daggers do their damage (${z.max - z.hp})`);
const nudges = (mob) => w.log.filter((l) => l[1] === mob.name && l[2] === "dmg" && l[3] === 1).length;
await scene(); z = zombie(); mark(z, 300); await run(300); pokes = nudges(z); ok(pokes >= 3 && pokes <= 4 && z.hp === z.max, `left alone it gets ${pokes} nudges in 15 seconds and loses nothing`);
await scene(); z = zombie(); for (let k = 0; k < 10; k++) { mark(z, 60); await run(20); } ok(nudges(z) <= 3, `Guardian's Vow taunts every second, but doesn't nudge every second (${nudges(z)} in 10 seconds)`);
await scene(); z = zombie(); mark(z, 200); await run(40); f.applyDamage(3, { cause: "entityAttack", damagingEntity: z }); z.last = { damagingEntity: f }; await run(25); ok(goesFor(z) === "me", "it hurt your friend: called back");

// ---- who isn't
await scene(); const cow = zombie(0, 3, { type: "minecraft:cow", families: ["cow"] }), pig = zombie(2, 3, { type: "minecraft:zombie_pigman" }), end = zombie(-2, 3, { type: "minecraft:enderman", families: ["enderman", "monster"] });
for (const m of [cow, pig, end]) mark(m); await run(60); ok([cow, pig, end].every((m) => !m.last && T.isTaunted(m)), "a cow, a calm zombified piglin and a calm enderman aren't made angry");
hit(end, f); hit(cow, f); await run(40); ok(goesFor(end) === "me" && goesFor(cow) === "friend", "an enderman your friend is fighting comes to you, a cow never does");
await scene(); f.dp["mcrpg:party"] = true; mark(f); await run(40); ok(f.hp === f.max, "a player is never nudged");

// ---- a nudge is no hit
await scene(); z = zombie(0, 2.5, { hp: 1 }); const low = zombie(1, 2.5, { hp: 0.4 }); mark(z); mark(low); await run(200); ok(!z.dead && z.hp === 1 && !low.dead && low.hp === 0.4, "it never kills, not even a mob with half a heart left");
await scene(); p.dp["mcrpg:class"] = "barbarian"; forget("me"); C.setRes(p, "barbarian", 0); z = zombie(0, 7); mark(z); await run(30); ok(goesFor(z) === "me" && C.getRes(p, "barbarian") === 0, "it fills no bar");
await scene(); z = zombie(0, 2.5); const v = []; z.getVelocity = () => ({ x: 0, y: 0.1, z: -0.5 }); z.clearVelocity = () => v.push("stop"); z.applyImpulse = (i) => v.push(i.z); mark(z); await run(14); ok(v.join() === "stop,-0.5", "it doesn't push the mob away: a pull goes on");
await scene(); z = zombie(0, 2.5); mark(z); p.location = { x: 0, y: 64, z: -60 }; await run(60); ok(!z.last, "you're too far away: left alone");
await scene(); z = zombie(0, 2.5); mark(z); z.isValid = false; await run(30); ok(!T.isTaunted(z) && !warns, "a mob that's gone is forgotten, and nothing went wrong");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
