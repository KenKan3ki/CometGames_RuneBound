// 0.22.1: damage that goes off on a weapon's own hit counts, though the game protects the mob for half a second after it.
// Run: sh run_node.sh t_hits.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
const M = await import("./s/main.js");
import { world } from "@minecraft/server";
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), { st, forget } = await import("./s/engine/state.js");
const { castAction } = await import("./s/engine/cast.js"), { curse } = await import("./s/engine/necro.js");
for (const d of reg.all()) d.level = 1;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
/** Swing `item` once at a mob (weapon damage 6) with `skill` on "Hit a mob"; returns the health it lost. */
async function swing(cls, item, skill, { look, type, families, set, noHit, cursed } = {}) {
  const w = newWorld(); await run(1); const p = addPlayer("me"); w.players = [p]; forget("me");
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 1, xp: 0 } }); p.dp["mcrpg:started"] = true; p.inv[0] = new ItemStack(item);
  C.setRes(p, cls, 1e6); if (cls === "mage") p.dp["mcrpg:mana"] = 100;
  const m = addMob("near", 0, 2, { max: 400, look: look ?? { x: 0, y: 0, z: -1 }, type, families });
  if (skill) { const g = G.gearAt(p, "hand"); g.data.binds.hit_mob[0] = skill; G.saveGear(p, { part: "hand", typeId: item }, g.data); }
  set?.(p, st(p)); await run(20); if (cursed) curse(m, p, 200);
  if (!noHit) m.applyDamage(6, { cause: "entityAttack", damagingEntity: p });
  world.__hit({ damagingEntity: p, hitEntity: m });
  await run(60); const lost = +(400 - m.hp).toFixed(1); await run(260); return lost;   // long skills end before the next swing
}
const base = await swing("fighter", "minecraft:iron_sword");
ok(base === 6, `a plain swing does its 6 (${base})`);
// every damage skill on "Hit a mob": what it adds to the swing, against what it does to the same mob on its own
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const lost = [], table = [];
for (const d of reg.all().filter((x) => x.type === "spell" && WEAPON[x.cls] && (x.does ?? []).includes("damage"))) {
  const set = (_p, s) => { s.cp = 3; s.combo = 5; s.comboAt = system.currentTick + 20; }, plain = await swing(d.cls, WEAPON[d.cls], null, { set }), on = await swing(d.cls, WEAPON[d.cls], d.id, { set }), alone = await swing(d.cls, WEAPON[d.cls], d.id, { set, noHit: true });
  table.push(`${d.name} +${+(on - plain).toFixed(1)} (alone ${alone})`);
  if (on - plain < alone * 0.95 - 0.1) lost.push(`${d.name}: ${+(on - plain).toFixed(1)} of ${alone}`);
}
console.log("   " + table.join(", "));
ok(!lost.length, `every skill adds its whole damage to the hit ${lost.join("; ")}`);
const front = await swing("rogue", "mcrpg:dagger"), back = await swing("rogue", "mcrpg:dagger", null, { look: { x: 0, y: 0, z: 1 } });
ok(front === 6 && back === 9, `a backstab adds its 3 (${front}, ${back})`);
const van = await swing("rogue", "mcrpg:dagger", null, { set: (_p, s) => { s.vanishUntil = system.currentTick + 200; } }); ok(van === 12, `the first hit out of Vanish adds its 6 (${van})`);
const im = await swing("fighter", "minecraft:iron_sword", null, { set: (_p, s) => { s.imbue = { el: "fire", until: system.currentTick + 400, seal: "fire_seal" }; } }); ok(im > 6, `an imbued hit adds its element's damage (${im})`);
// Power Shot's extra damage on its own arrow, and the Curse's half again on a scythe hit
{
  const w = newWorld({ wall: 40 }); await run(1); const p = addPlayer("me"); w.players = [p]; forget("me"); p.dp["mcrpg:class"] = "ranger"; p.dp["mcrpg:prog"] = JSON.stringify({ ranger: { lvl: 1, xp: 0 } });
  p.inv[0] = new ItemStack("minecraft:bow"); C.setRes(p, "ranger", 1e6); addMob("near", 0, 6, { max: 400 }); p.look = { x: 0, y: 0, z: 1 };
  const g = G.gearAt(p, "hand"); g.data.binds.draw[0] = "power_shot"; G.saveGear(p, { part: "hand", typeId: "minecraft:bow" }, g.data); await run(20); castAction(p, "draw"); await run(60);
  const arrow = w.log.filter((l) => l[1] === "near" && l[2] === "dmg").map((l) => l[3]), extra = w.log.filter((l) => l[1] === "near" && l[2] === "sethp").map((l) => -l[3]);
  ok(arrow.length >= 1 && extra.reduce((a, b) => a + b, 0) === 4, `Power Shot: its arrow does ${arrow}, plus the 4 of the skill (${extra})`);
}
const cu = await swing("necromancer", "mcrpg:scythe", null, { cursed: true }); ok(cu === 9, `a scythe hit on a cursed mob does half again (${cu} of 9)`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
