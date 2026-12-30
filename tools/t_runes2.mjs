// The rune rules one by one: costs as John agreed them, copies that really hurt twice, runes between skills, and where the weapon
// screen puts a rune. Run: sh run_node.sh t_runes2.mjs
process.env.RUNES_KEEP = "1"; process.argv[2] = "none";
const { play, sum } = await import("./t_runes.mjs");
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
const { get, all } = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), R = await import("./s/engine/runes.js");
const { castAction } = await import("./s/engine/cast.js"), { st } = await import("./s/engine/state.js"), B = (await import("./s/engine/book_screen.js")).__test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const cost = (list, cls) => R.chainPrice(list, { res: C.CLASS[cls].res }).cost, S = (id) => get(id);
// ---- the cost list of Dec 24
for (const [cls, skill, was, now] of [["mage", "firebolt", 14, 21], ["vanguard", "shield_bash", 10, 15], ["barbarian", "headbutt", 10, 15], ["ranger", "volley", 20, 30], ["rogue", "shadow_strike", 20, 30],
  ["cleric", "radiant_beam", 20, 30], ["bard", "discord", 25, 38], ["summoner", "summon_wolf", 10, 15], ["necromancer", "bone_spear", 2, 3], ["fighter", "lunge", 1, 1]])
  ok(cost([skill], cls) === was && cost(["empower", skill], cls) === now, `${cls}: ${skill} costs ${was}, with Empower ${now} (${cost([skill], cls)}, ${cost(["empower", skill], cls)})`);
ok(cost(["empower", "homing", "firebolt"], "mage") === Math.ceil(14 * 1.9), "shares are added, then rounded up once (Empower + Homing on Firebolt: 27)");
ok(cost(["quicken", "firebolt"], "mage") === 7 && cost(["quicken", "grave_chill"], "necromancer") === 0.5, "Quicken halves the cost, down to half a soul");
ok(cost(["homing", "summon_wolf"], "summoner") === 10 && cost(["empower", "blink"], "mage") === 18, "a rune that does nothing on a skill costs nothing there");
ok(cost(["harvest", "bone_spear"], "necromancer") === 3 && cost(["grave_gift", "bone_spear"], "necromancer") === 4, "Necromancer runes cost whole souls");
ok(!R.runeFits(S("homing"), S("summon_wolf")) && !R.runeFits(S("ignite"), S("cleave")) && R.runeFits(S("ignite"), S("smite")) && !R.runeFits(S("tempo"), S("rend")), "Homing not on a summon, element runes only for casters, class runes only for their class");
// ---- Fighter: never an action, but time
async function refill(runes) {
  const w = newWorld(), p = addPlayer("me"); p.dp["mcrpg:class"] = "fighter"; p.dp["mcrpg:prog"] = JSON.stringify({ fighter: { lvl: 1, xp: 0 } });
  st(p).slow = 0; const r = R.chainPrice([...runes, "lunge"], { res: "actions" }).parts[0]; C.setRes(p, "fighter", 3); st(p).slow = r.cost * (r.factor - 1);
  let s = 0; while (C.getRes(p, "fighter") < 4 - 1e-6 && s < 30) { C.tickResource(p, []); s++; } return s;
}
ok(await refill([]) === 3, "Lunge alone: its action is back in 3 s");
const e = await refill(["empower"]); ok(e === 5, `Lunge with Empower: back in 4.5 s (the bar moves once a second: full at ${e})`);
const q = await refill(["quicken"]); ok(q === 2, `Lunge with Quicken: twice as fast, 1.5 s (full at ${q})`);
const lunge = await play(S("lunge"), [S("empower"), S("force")], "group"); ok(lunge.paid === 1, "in play: Lunge with two runes still takes 1 action");
// ---- copies hurt twice (John's bug): every damage skill with Twin deals about double
const plain = {}, twin = {}; const dmg = (o) => o.log.filter((l) => !/^(me|friend)$/.test(l[1])).reduce((t, l) => t + (l[2] === "dmg" ? l[3] : l[2] === "sethp" ? -l[3] : 0), 0);
const weakTwin = [],tough = (p, _s, w) => { for (const e of w.entities) if (!e.isPlayer) e.max = e.hp = 400; };
for (const d of all().filter((x) => x.type === "spell" && R.runeFits(get("twin"), x))) {
  const a = dmg(await play(d, [], "wide", { ticks: 200, before: tough })), b = dmg(await play(d, [get("twin")], "wide", { ticks: 200, before: tough }));
  plain[d.id] = +a.toFixed(1); twin[d.id] = +b.toFixed(1);
  if (!(b >= a * 1.35)) weakTwin.push(`${d.id} ${a.toFixed(1)} -> ${b.toFixed(1)}`);
}
console.log("   damage, then with Twin:", Object.keys(plain).map((k) => `${k} ${plain[k]}/${twin[k]}`).join(", "));
ok(!weakTwin.length, `Twin's second cast hurts on every skill it fits ${weakTwin.join("; ")}`);
const t2 = await play(S("firebolt"), [S("twin")], "group"), hits = t2.log.filter((l) => l[1] === "near" && l[2] === "dmg").map((l) => l[0]);
ok(hits.length === 2 && hits[1] - hits[0] >= 11, `Twin on Firebolt: two hits, ${hits[1] - hits[0]} ticks apart (a mob is protected for 10)`);
const s0 = await play(S("firebolt"), [], "group"), s3 = await play(S("firebolt"), [S("split")], "full", { before: (p) => { p.location = { x: 0, y: 64, z: 1.2 }; } });
ok(dmg(s3) >= 10.5, `Split at arm's length: all three shots count (${dmg(s3).toFixed(1)} of ${(6 * 0.6 * 3).toFixed(1)})`);
const fr0 = dmg(await play(S("rend"), [], "hurt", { ticks: 130 })), fr1 = dmg(await play(S("rend"), [S("frenzied")], "hurt", { ticks: 130 })), fr2 = dmg(await play(S("rend"), [S("frenzied")], "group", { ticks: 130 })), fr3 = dmg(await play(S("rend"), [], "group", { ticks: 130 }));
ok(fr1 > fr0 * 1.3 && fr2 === fr3, "Frenzied: twice in Frenzy, once outside it");
// ---- songs and summons
const v = await play(S("song_of_valor"), [], "group", { ticks: 200 }), vw = await play(S("song_of_valor"), [S("widen")], "group", { ticks: 200 }), vh = await play(S("song_of_valor"), [S("hush")], "group", { ticks: 200 });
ok(vw.paid === 8 && vh.paid === 3 && v.paid === 5, `Song of Valor starts for 5, with Widen 8, with Hush 3 (${v.paid}, ${vw.paid}, ${vh.paid})`);
const per = (o) => +((100 - o.paid - o.res) / 10).toFixed(2); console.log("   Inspiration a second (its own refill of 0.5 taken off):", per(v), per(vw), per(vh));
ok(per(vw) - per(v) > 0.8 && per(v) - per(vh) > 0.8, "Widen: 3 a second, plain 2, Hush 1");
const lock = async (r) => { const o = await play(S("summon_wolf"), r.map(S), "group", { ticks: 10 }); return st(o.p).boundLocked; };
const [l0, l1, l2] = [await lock([]), await lock(["empower"]), await lock(["pack"])];
ok(l0 === 20 && l1 === 30 && l2 === 20, `Spirit Wolf locks 20, with Empower 30, two with Pack still 20 (${l0}, ${l1}, ${l2})`);
const fin = await play(S("finale"), [S("widen")], "group"); ok(fin.paid === 100, "Finale with a rune still takes the whole bar");
// ---- runes between skills
const chain = async (list, scene, cls) => { const o = await play(S(list[0]), [], scene, { chain: list }); return o; };
const oh = await chain(["firebolt", "on_hit", "frost_nova"], "line"), om = await chain(["firebolt", "on_hit", "frost_nova"], "open");
ok(oh.log.some((l) => l[1] === "l1" && l[3] === "slowness") && !om.log.some((l) => l[3] === "slowness"), "On Hit: Frost Nova goes off where Firebolt hit, 13 blocks away, and not at all on a miss");
const ok1 = await chain(["firebolt", "on_kill", "frost_nova"], "kill"), ok2 = await chain(["firebolt", "on_kill", "frost_nova"], "group");
ok(ok1.log.some((l) => l[3] === "slowness") && !ok2.log.some((l) => l[3] === "slowness"), "On Kill: Frost Nova only after a kill");
// ---- a few class runes by the numbers
const tp = await play(S("lunge"), [S("tempo")], "next"); ok(tp.after[0] === 0, `Tempo: the Cleave right after is free (${tp.after[0]})`);
const bp = await play(S("leap_slam"), [S("blood_price")], "group"); ok(bp.paid === 0 && bp.hp0 === 18, `Blood Price: no Rage, 1 heart (${bp.paid}, ${bp.hp0})`);
const at = await play(S("firebolt"), [S("attune")], "next"), a0 = await play(S("firebolt"), [], "next"); ok(at.after[0] < a0.after[0], `Attune: Frost Nova right after costs ${at.after[0]}, not ${a0.after[0]}`);
const ex = await play(S("smite"), [S("exorcism")], "weak2"), gr = await play(S("bone_spear"), [S("grave_gift")], "kill", { ticks: 60 });
ok(gr.log.some((l) => /^risen/.test(l[1]) && l[2] === "spawn"), "Grave Gift: the mob it kills gets up as a risen");
// ---- the weapon screen puts a rune in front of the skill it works on
{
  const w = newWorld(), p = addPlayer("me"); p.dp["mcrpg:class"] = "mage"; p.dp["mcrpg:prog"] = "{}"; p.inv[0] = new ItemStack("mcrpg:wand");
  for (const id of ["firebolt", "blink", "homing", "empower", "twin", "far_reach"]) p.inv.splice(p.inv.findIndex((x) => !x), 1, new ItemStack(`mcrpg:${id}`, 3));
  const g = G.gearAt(p, "hand"); G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, g.data);
  const s = B.newState("table"); s.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:wand" }; s.view = "use";
  const press = (id) => { const f = B.renderWeapon(p, G.gearAt(p, "hand"), s); const c = f.cells.find((x) => x?.key === `b:${id}`); s.msg = ""; c.on(); return G.gearAt(p, "hand").data.binds.use.filter(Boolean).join(" "); };
  press("firebolt"); const a = press("homing"); ok(a === "homing firebolt", `Firebolt, then Homing: the rune goes in front (${a}) "${s.msg}"`);
  G.gearAt(p, "hand"); const before = G.gearAt(p, "hand").data.binds.use.join();
  const slots = G.gearAt(p, "hand").data.size.slots; console.log("   slots on a wand:", slots);
  const b = press("blink"); ok(b === "homing firebolt blink", `then Blink goes last (${b})`);
  const c = press("far_reach"); ok(c === "homing firebolt far_reach blink", `Far Reach goes in front of the last skill it works on (${c}) "${s.msg}"`);
  const f = B.renderWeapon(p, G.gearAt(p, "hand"), s); console.log("   cost line:", f.cells.map((x) => x?.text).find((x) => /§8 of /.test(x ?? "")));
}
{
  const w = newWorld(), p = addPlayer("me"); p.dp["mcrpg:class"] = "summoner"; p.dp["mcrpg:prog"] = "{}"; p.inv[0] = new ItemStack("mcrpg:summoning_staff");
  p.inv[1] = new ItemStack("mcrpg:summon_wolf", 2); p.inv[2] = new ItemStack("mcrpg:homing", 2);
  G.saveGear(p, { part: "hand", typeId: "mcrpg:summoning_staff" }, G.gearAt(p, "hand").data);
  const s = B.newState("table"); s.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:summoning_staff" }; s.view = "use";
  for (const id of ["summon_wolf", "homing"]) { const f = B.renderWeapon(p, G.gearAt(p, "hand"), s); f.cells.find((x) => x?.key === `b:${id}`).on(); }
  ok(G.gearAt(p, "hand").data.binds.use.filter(Boolean).join() === "summon_wolf" && /does nothing on Summon Spirit Wolf/.test(s.msg), `Homing on a summon is refused: "${s.msg}"`);
  console.log(B.describe(get("homing")).join("\n")); console.log(B.describe(get("tempo")).join("\n"));
}
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
