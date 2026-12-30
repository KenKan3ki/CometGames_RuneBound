// 0.63.0: every scroll you press for, with no mob anywhere in front of you (John, Dec 30: "those spells should activate regardless" and "WE NEED TO REMOVE
// ALL OF THEM" about the error texts). It goes off with its sound and particles, or it can't yet (no kill, no minions...): then a sound, nothing paid. Never a text.
// Run: sh run_node.sh t_nomob.mjs [class or scroll]   (with a name it prints every line)
import fs from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
await import("./s/main.js");
(await import("./s/engine/helper_hits.js")).__test.rest = true;   // the helpers beside you would go for the mob beside you: t_helpers.mjs
const { all, get } = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js");
const { raise } = await import("./s/engine/necro.js"), { summon } = await import("./s/engine/summons.js"), { joins } = await import("./s/engine/runes.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const only = process.argv[2], errors = []; let now = ""; console.warn = (...a) => errors.push(`${now}: ${a.join(" ")}`.slice(0, 300));
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
let n = 0;
/** helpers: a minion or a risen beside you. beside: a mob 6 blocks to your left, never in front of you. */
async function play(cls, list, { helpers = true, beside = false, look = { x: 0, y: 0, z: 1 } } = {}) {
  now = list.join("+");
  const w = newWorld({ wall: 40 }); await run(20 - (system.currentTick % 20)); const p = addPlayer("me"); w.players = [p]; forget("me"); p.look = look;
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 50, xp: 0 } }); p.dp["mcrpg:started"] = true;
  const act = cls === "ranger" ? "draw" : "use", it = new ItemStack(WEAPON[cls]);
  it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds: { [act]: list }, seals: [] })); it.setDynamicProperty("mcrpg:gear_id", `g${++n}`); p.inv[0] = it;
  const s = st(p); s.cp = 4; s.lastCast = -999; s.lastTech = -999; s.combo = 1; s.comboAt = s.lastCombat = system.currentTick;
  if (helpers && cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: -1 });
  if (helpers && cls === "necromancer") raise(p, "mcrpg:risen_zombie", { x: 1, y: 64, z: -1 }, w.dim);
  const side = beside ? addMob("side", -6.5, 0, { max: 1000 }) : undefined;
  await run(2); C.setRes(p, cls, 1e6); p.msgs.length = 0; w.seen = w.heard = 0; let own = 0; p.playSound = () => { own++; };
  const had = C.getRes(p, cls), xp = p.dp["mcrpg:prog"], from = w.log.length;
  castAction(p, act); const paid = +(had - C.getRes(p, cls)).toFixed(2), after = C.getRes(p, cls), refused = s.refused && { ...s.refused };
  await run(70);
  return { p, s, w, paid, seen: w.seen + w.log.filter((l) => l[2] === "shot").length, heard: w.heard + own, refused, cp: s.cp, combo: s.combo, xp: p.dp["mcrpg:prog"] !== xp, msgs: p.msgs, side: side && w.log.slice(from).filter((l) => l[1] === "side"), hp: p.hp, log: w.log.slice(from), left: C.getRes(p, cls) - after };
}
/** Pressed with nothing to work on, these don't go off yet (and cost nothing): they feed on a kill, raise the dead, answer a hard hit, or need your hawk, your songs or items on the ground. */
const WAITS = /kill|died|You have no|hurt|hawk|fetch|hit of 3|Frenzy|song|hearts|No combo|souls|pets|mob to copy/;
const buttons = all().filter((d) => d.type === "spell" && d.kind !== "strike" && d.kind !== "guard" && (!only || d.id === only || d.cls === only)), aimed = [], waits = [], mute = [], text = [], gave = [], cheap = [];
const src = (id) => fs.readFileSync(`./s/content/spells/${id}.js`, "utf8");
for (const d of buttons) {
  const r = await play(d.cls, [d.id]), stands = /ctx\.(target|nobody|shadowStep)\(/.test(src(d.id));
  if (only) console.log(d.id.padEnd(20), `paid ${r.paid}`, `particles ${r.seen}`, `sounds ${r.heard}`, `points ${r.cp}`, r.refused ? "REFUSED" : "", r.msgs.join(" / "), JSON.stringify(r.log).slice(0, 300));
  if (r.msgs.some((m) => !/^!:(l|h|$)/.test(m))) text.push(d.id);
  if (r.refused) { waits.push(d.id); if (r.paid || !r.heard) mute.push(`${d.id} paid ${r.paid}`); continue; }
  if (!r.seen || !r.heard) mute.push(`${d.id} ${r.seen} particles, ${r.heard} sounds`);
  if (!stands) continue;
  aimed.push(d.id);
  if (r.cp !== 4 || r.combo > 1 || r.xp || r.hp !== 20 || (r.left > 0 && d.id === "mana_leech")) gave.push(`${d.id} points ${r.cp} combo ${r.combo} hp ${r.hp}`);
  if (d.cost && !r.paid) cheap.push(d.id);
}
if (only) { console.log(errors.join("\n")); process.exit(0); }
ok(!errors.length, `none of the ${buttons.length} throws an error ${errors.slice(0, 5).join(" | ")}`);
ok(!text.length, `no text but news and the word under the crosshair ${text}`);
ok(!mute.length, `each one is seen and heard, or says no with a sound and costs nothing ${mute.join(", ")}`);
ok(aimed.length > 35, `${aimed.length} scrolls that need a mob go off without one`);
ok(!gave.length, `they give no points or XP for it, and take no health ${gave.join(", ")}`);
ok(!cheap.length, `and cost what they always cost ${cheap}`);
console.log("     not yet:", waits.length, waits.join(" "));
const odd = waits.filter((id) => !WAITS.test(get(id).canCast?.toString() ?? "")); ok(!odd.length, `the ${waits.length} that say no wait for something you can bring about ${odd}`);
// a mob beside you, out of your sight, isn't touched by a scroll that hits nobody
{ await run(400); const hit = []; for (const id of aimed) { const r = await play(get(id).cls, [id], { beside: true }); if (r.side.length) hit.push(`${id} ${JSON.stringify(r.side[0])}`); } ok(!hit.length, `none of the ${aimed.length} touches a mob beside you ${hit.join(", ")}`); }
// at the sky and at your feet, and as a sub
{ const m = []; for (const id of aimed) for (const look of [{ x: 0, y: 0.95, z: 0.31 }, { x: 0, y: -0.95, z: 0.31 }]) { const r = await play(get(id).cls, [id], { look }); if (!r.seen || !r.heard || r.refused) m.push(id); } ok(!m.length && !errors.length, `the same at the sky and at the ground ${m} ${errors.slice(0, 3)}`); }
{ const m = [], MAIN = { mage: "firebolt", fighter: "crescent_wave", vanguard: "ground_pound", barbarian: "throwing_axe", ranger: "piercing_shot", rogue: "throwing_knife", cleric: "radiant_beam", bard: "discord", summoner: "spirit_bolt", necromancer: "bone_spear" };
  for (const id of aimed.filter((x) => joins(get(x)))) { const r = await play(get(id).cls, [MAIN[get(id).cls], id]); if (r.refused || r.cp !== 4) m.push(`${id} ${r.cp}`); } ok(!m.length && !errors.length, `behind a main scroll that hits nobody ${m} ${errors.slice(0, 3)}`); }
// with none of your minions or risen there, theirs say no and cost nothing
for (const [cls, id] of [["summoner", "command"], ["summoner", "swap_places"], ["summoner", "guard_spot"], ["necromancer", "soul_swap"]]) { const r = await play(cls, [id], { helpers: false }); ok(r.refused?.no !== undefined && !r.paid && !r.msgs.length, `${id} with nobody to do it: a sound, nothing paid, no text`); }
// a Strike whose mob died of the hit itself, and a Guard set off by nobody
{ const m = [], left = all().filter((d) => d.type === "spell" && (d.kind === "strike" || d.kind === "guard")); let went = 0;
  for (const d of left) { const act = d.kind === "guard" ? "hurt" : d.cls === "ranger" ? "arrow_hit" : "hit_mob", cls = d.cls ?? "fighter"; now = d.id; const r = await play(cls, []); const { p, w } = r;
    const data = JSON.stringify({ v: 1, binds: { [act]: [d.id] }, seals: [] }); if (d.kind === "guard") { p.eq.Chest = new ItemStack("minecraft:netherite_chestplate"); p.eq.Chest.setDynamicProperty("mcrpg:gear", data); } else p.inv[0].setDynamicProperty("mcrpg:gear", data);
    p.hp = 6; w.seen = w.heard = 0; p.msgs.length = 0; castAction(p, act, { amount: 99, event: d.kind === "guard" ? { damage: 8 } : { mob: { isValid: false } } }); await run(50); if (w.seen && w.heard) went++; if (p.msgs.some((x) => !/^!:(l|h|$)/.test(x)) || st(p).refused) m.push(d.id); }
  ok(!m.length && !errors.length && went > left.length * 0.6, `Strikes and Guards with nobody there: ${went} of ${left.length} go off, the others wait, none says no ${m} ${errors.slice(0, 3)}`); }
// no class yet: the first press opens the screen to pick one
{ const w = newWorld({}), p = addPlayer("new"); w.players = [p]; forget("new"); const it = new ItemStack("mcrpg:wand"); it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds: { use: ["firebolt"] }, seals: [] })); p.inv[0] = it; castAction(p, "use"); ok(st(p).picking && !p.msgs.length, "no class yet: the class screen opens, no text"); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
