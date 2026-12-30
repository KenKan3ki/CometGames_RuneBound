// "Hit a mob": every Strike skill, set off by a real weapon hit (6 damage) on the same tick, against the same skill cast alone.
// Fails if the first mob loses less than the weapon's hit plus the skill's damage, or clearly more. Run: sh run_node.sh t_hitmob.mjs
process.env.RUNES_KEEP = "1"; process.argv[2] = "none";
const { play } = await import("./t_runes.mjs");
const { all, get } = await import("./s/engine/registry.js"), R = await import("./s/engine/runes.js"), G = await import("./s/engine/gear.js"), { anywhere } = await import("./anywhere.mjs"), C = await import("./s/engine/classes.js");
const { castAction } = await import("./s/engine/cast.js"), H = await import("./s/engine/hits.js"), { st } = await import("./s/engine/state.js");
(await import("./s/engine/helper_hits.js")).__test.rest = true;   // 0.38.0: summons fight on their own in t_helpers.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
let bad = 0, n = 0; const rows = [];
async function lost(d, runes, how) {
  const w = newWorld(); await run(1); const p = addPlayer("p" + ++n); w.players = [p];
  p.dp["mcrpg:class"] = d.cls; p.dp["mcrpg:prog"] = JSON.stringify({ [d.cls]: { lvl: 50, xp: 0 } }); p.inv[0] = new ItemStack(WEAPON[d.cls]); p.look = { x: 0, y: -0.2, z: 0.98 };
  const m = addMob("near", 0, 2.6, { max: 1000 }), s = st(p); s.cp = 3; s.combo = 3; s.comboAt = system.currentTick; s.lastCast = -999; s.lastCombat = system.currentTick;
  C.setRes(p, d.cls, 1e6); if (d.cls === "summoner") C.setRes(p, d.cls, 80); if (d.cls === "mage") p.dp["mcrpg:mana"] = 350;   // the full bar of level 50
  const act = how === "alone" ? "use" : "hit_mob", g = G.gearAt(p, "hand"), list = [...runes, d.id]; g.data.size.slots = 8; g.data.binds[act] = [...anywhere(list, act), ...Array(8 - list.length).fill(null)];
  G.saveGear(p, { part: "hand", typeId: WEAPON[d.cls] }, g.data);
  await run(12);
  s.combo = 3; s.comboAt = system.currentTick; s.cp = 3;
  if (how !== "alone") { m.applyDamage(6, { cause: "entityAttack", damagingEntity: p }); H.noteHit(m); }
  castAction(p, act); await run(200); const lost = 1000 - m.hp;
  await run(Math.max(0, ...Object.values(s.during ?? {}).map((x) => x.until - system.currentTick)) + 5); return lost;   // what still runs must not reach the next mob
}
get("twin").costShare = 0;   // so that one hit is still enough with it
for (const d of all().filter((x) => x.kind === "strike" && WEAPON[x.cls])) for (const r of [[], ["twin"]]) {
  if (r.length && !R.runeFits(get("twin"), d)) continue;
  const alone = await lost(d, r, "alone"); if (!(alone > 0)) continue;
  const on = await lost(d, r, "hit") - 6, fine = Math.abs(on - alone) < Math.max(0.6, alone * 0.1, /^(song_frost|thunder_orb)$/.test(d.id) ? 2.1 : 0)   // those two hurt at set moments, so one more or one less fits in
   ;
  rows.push(`${fine ? "ok  " : "FAIL"} ${d.cls} ${[...r, d.id].join(" + ")}: alone ${alone.toFixed(1)}, on top of the weapon's hit ${on.toFixed(1)}`); if (!fine) bad++;
}
console.log(rows.join("\n")); console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
