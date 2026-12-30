// 0.24.1 (John, Dec 24: "Any trigger"): Meteor, Divine Light, Finale, Stone Golem and Army of the Dead go on every trigger of
// their weapon, do and cost there what they do on Hold, and stay where they were put before. Run: sh run_node.sh t_anytrigger.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, world } from "./runesim.mjs";
await import("./s/main.js");
(await import("./s/engine/helper_hits.js")).__test.rest = true;   // 0.38.0: summons fight on their own in t_helpers.mjs
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), { forget } = await import("./s/engine/state.js");
const { castAction } = await import("./s/engine/cast.js"), { rightClick } = await import("./s/events/right_click.js"), B = (await import("./s/engine/book_screen.js")).__test;
const { minionsOf } = await import("./s/engine/summons.js"), { risenOf } = await import("./s/engine/necro.js"), { itemLore } = await import("./s/engine/lore.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const FIVE = { meteor: ["mage", "mcrpg:wand"], divine_light: ["cleric", "mcrpg:sceptre"], finale: ["bard", "mcrpg:guitar"], stone_golem: ["summoner", "mcrpg:summoning_staff"], army_dead: ["necromancer", "mcrpg:scythe"] };
const TRIGGERS = ["hold", "use", "use_sneak", "hit_mob"];
/** Puts the skill (and a rune) on a trigger with the weapon screen, uses the trigger, and tells what happened. */
async function play(id, trigger, { have = 100, rune, times = 1, gap = 20, hp = 20 } = {}) {
  const [cls, item] = FIVE[id], w = newWorld(); await run(1); const p = addPlayer("me"); w.players = [p]; forget("me");
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 10, xp: 0 } }); p.dp["mcrpg:started"] = true; p.hp = hp;
  p.inv[0] = new ItemStack(item); p.inv[1] = new ItemStack(`mcrpg:${id}`); if (rune) p.inv[2] = new ItemStack(`mcrpg:${rune}`);
  G.saveGear(p, { part: "hand", typeId: item }, G.gearAt(p, "hand").data);
  const s = B.newState("table"); s.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: item }; s.view = trigger;
  for (const x of [id, rune].filter(Boolean)) B.renderWeapon(p, G.gearAt(p, "hand"), s).cells.find((c) => c?.key === `b:${x}`)?.on();
  const bound = G.gearAt(p, "hand").data.binds[trigger].filter(Boolean).join(" ");
  const mob = addMob("near", 0, 2, { max: 400 }); C.setRes(p, cls, have); if (cls === "mage") p.dp["mcrpg:mana"] = have; await run(20);
  const res0 = C.getRes(p, cls); let res, health = p.hp;
  for (let k = 0; k < times; k++) {
    if (trigger === "hit_mob") { mob.applyDamage(6, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: mob }); await run(1); }
    else if (trigger === "hold") castAction(p, "hold");
    else rightClick(p, p.inv[0], trigger === "use_sneak");
    res ??= C.getRes(p, cls); await run(gap);
  }
  await run(60);
  return { bound, spent: Math.round(res0 - res), lost: +(400 - mob.hp - (trigger === "hit_mob" ? 6 * times : 0)).toFixed(1), minions: minionsOf(p).length, risen: risenOf(p).length, health: +(health - p.hp).toFixed(1),
    spawned: w.log.filter((l) => l[2] === "spawn").length, msg: p.msgs.map((m) => m.replace(/§./g, "")).join(" / ") };
}
const EFFECT = (r) => [r.lost, r.minions, r.risen].join();
for (const id of Object.keys(FIVE)) {
  const got = {}; for (const t of TRIGGERS) got[t] = await play(id, t);
  ok(TRIGGERS.every((t) => got[t].bound === id), `${id}: the screen puts it on every trigger`);
  // the Finale's own damage fills Inspiration again in the same tick, so on a hit its cost can't be read off the bar: its damage tells it was all spent
  const costs = id === "finale" ? TRIGGERS.slice(0, 3) : TRIGGERS;
  ok(costs.every((t) => got[t].spent === got.hold.spent && got[t].spent > 0), `${id}: same cost everywhere (${costs.map((t) => got[t].spent)})`);
  ok(TRIGGERS.every((t) => EFFECT(got[t]) === EFFECT(got.hold)) && EFFECT(got.hold) !== "0,0,0", `${id}: same damage, minions, risen everywhere (${TRIGGERS.map((t) => EFFECT(got[t])).join(" | ")})`);
  const rune = reg.get("empower"), er = {}; for (const t of TRIGGERS) er[t] = await play(id, t, { rune: "empower" });
  ok(TRIGGERS.every((t) => er[t].bound === `empower ${id}` && (!costs.includes(t) || er[t].spent === er.hold.spent) && EFFECT(er[t]) === EFFECT(er.hold)), `${id} with ${rune.name}: same everywhere (cost ${er.hold.spent}, ${EFFECT(er.hold)})`);
  const lore = itemLore(`mcrpg:${id}`).join(" ").replace(/§./g, ""); ok(!/only|Hold skill/.test(lore), `${id}: its lore no longer says Hold only`);
}
for (const t of TRIGGERS) { const lo = await play("finale", t, { have: 20 }), mid = await play("finale", t, { have: 40 }); ok(lo.spent <= 0 && lo.lost === 0 && mid.spent > 35 && mid.lost > 0, `Finale on ${t}: nothing under 30 Inspiration (20: ${lo.spent}, ${lo.lost}), everything you have above it (40: ${mid.spent}, ${mid.lost})`); }
// 0.25.1 (John: "Stop it"): out of mana, a Mage's swing is only a swing; a press still overcharges
for (const have of [0, 30]) { const r = await play("meteor", "hit_mob", { have, times: 1 }); ok(r.health === 0 && r.lost === 0 && !/vercharged|mana/i.test(r.msg.replace(/max mana/g, "")), `Meteor on Hit a mob with ${have} mana: no hearts, no cast, no message (health -${r.health}, extra damage ${r.lost}) ${r.msg}`); }
const four = await play("meteor", "hit_mob", { times: 4, gap: 14 }); ok(four.health === 0, `four swings from 100 mana cost no hearts (-${four.health})`);
for (const t of ["use", "use_sneak", "hold"]) { const r = await play("meteor", t, { have: 0 }); ok(r.health > 0 && r.lost > 0, `Meteor on ${t} with no mana still overcharges (health -${r.health})`); }
console.log("--- four hits or clicks in a row, half a second apart (what the report says about each)");
for (const id of Object.keys(FIVE)) for (const t of ["use", "hit_mob"]) { const r = await play(id, t, { times: 4, gap: 14 }); console.log(`   ${id} on ${t}: lost ${r.lost}, minions ${r.minions}, risen ${r.risen}, spawned ${r.spawned}, your health -${r.health}  ${r.msg.slice(0, 160)}`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
