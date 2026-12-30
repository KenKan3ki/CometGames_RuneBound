// 0.43.0 The four modes of your summons (engine/orders.js, tools/summon_modes.py), for all 13 summons and 13 risen. The events and component groups
// are played from their own entity files, the hits and shots by the add-on's scripts. Whether Minecraft's own mob AI obeys is only seen in the game.
import { readFileSync, readdirSync } from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const S = await import("./s/engine/summons.js"), N = await import("./s/engine/necro.js"), O = await import("./s/engine/orders.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js");
const { st, forget } = await import("./s/engine/state.js"), { setParty } = await import("./s/engine/party.js"), H = await import("./s/engine/helper_hits.js"), { KINDS, PREY, __test: { fights } } = await import("./s/engine/helper_fight.js"), { castAction } = await import("./s/engine/cast.js"), reg = await import("./s/engine/registry.js"), B = (await import("./s/engine/book_screen.js")).__test;
for (const d of reg.all()) d.level = 1;
let fails = 0, good = 0; const ok = (c, m) => { if (c) good++; else { fails++; console.log("FAIL", m); } };
const DIR = process.env.RB_ITEMS + "/../entities", FILES = {};
for (const f of readdirSync(DIR)) { const e = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8").replace(/^\s*\/\/.*$/gm, ""))["minecraft:entity"]; FILES[e.description.identifier] = e; }
const IDS = Object.keys(FILES).filter((id) => FILES[id].component_groups?.["mcrpg:bound"]), RISEN = (id) => /risen_/.test(id);
ok(IDS.length === 26, `26 of them (${IDS.length})`);

/** The entity as its file says: groups come and go with events; a component a later group holds wins. */
function live(e) {
  const F = FILES[e.typeId]; e.groups = []; e.told = [];
  const play = (x) => { for (const s of x.sequence ?? [x]) { for (const g of s.remove?.component_groups ?? []) e.groups = e.groups.filter((y) => y !== g); for (const g of s.add?.component_groups ?? []) { if (!F.component_groups[g]) throw new Error(`no group ${g}`); if (!e.groups.includes(g)) e.groups.push(g); } } };
  e.triggerEvent = (n) => { e.told.push(n); if (!F.events[n]) { if (n === "mcrpg:mortal" && !RISEN(e.typeId)) return; ok(false, `${e.typeId} has no event ${n}`); return; } play(F.events[n]); };
  e.all = () => Object.assign({}, F.components, ...e.groups.map((g) => F.component_groups[g]));
  play(F.events["minecraft:entity_spawned"]);
  const T = e.all()["minecraft:timer"]; system.runTimeout(() => { if (e.isValid) play(F.events[T.time_down_event.event]); }, Math.round(T.time * 20));
}
const fam = (id) => FILES[id].components["minecraft:type_family"].family;
/** Would the game pick this target? why: hit (its player hit it), by (it hurt its player), self (it hurt the summon), near (a mob close by). */
function picks(e, why, other) {
  const b = e.all()[`minecraft:behavior.${{ hit: "owner_hurt_target", by: "owner_hurt_by_target", self: "hurt_by_target", near: "nearest_attackable_target" }[why]}`];
  if (!b) return false;
  const test = (f) => (f.all_of ? f.all_of.every(test) : f.any_of ? f.any_of.some(test) : f.none_of ? !f.none_of.some(test) : f.test === "has_tag" ? false : f.test === "is_family" ? (f.operator === "!=" ? !other.includes(f.value) : other.includes(f.value)) : ok(false, `unknown filter ${f.test}`));
  return b.entity_types ? [b.entity_types].flat().some((t) => test(t.filters)) : true;
}
const MANTA = "mcrpg:sky_manta";   // only carries you: it fights in no mode
// 0.66.0: it only attacks while it has somebody to fight (engine/helper_fight.js: the events mcrpg:engage and mcrpg:cease); the script flies the flying ones
const canFight = (e) => e.typeId !== MANTA && e.groups.includes("mcrpg:fighting"), FLIES = (id) => !!KINDS[id]?.fly, speed = (e) => e.all()["minecraft:flying_speed"]?.value ?? e.all()["minecraft:movement"].value;
let w, p; const spawn = addMob;
async function scene(cls, party = false) {
  w = newWorld({ wall: 60 }); await run(1); p = addPlayer("me"); w.players = [p]; forget("me"); forget("rival"); H.__test.foes.clear(); H.__test.fighters.clear(); fights.clear();
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 12, xp: 0 } }); p.dp["mcrpg:started"] = true; if (party) p.dp["mcrpg:party"] = true; p.inv[0] = new ItemStack(cls === "summoner" ? "mcrpg:summoning_staff" : "mcrpg:scythe"); p.getVelocity = () => ({ x: 0, y: 0, z: 0 });
  p.dp["mcrpg:mana"] = 100; C.setRes(p, cls, 1e6); p.playSound = () => {};
  const dim = w.dim ?? p.dimension, old = Object.getPrototypeOf(dim).spawnEntity ?? dim.spawnEntity; if (!dim.__o) { dim.__o = dim.spawnEntity; dim.spawnEntity = function (id, at, ...a) { const e = dim.__o.call(this, id, at, ...a); if (IDS.includes(id)) { e.families = [...fam(id)]; live(e); } return e; }; }
}
const call = (id, at = { x: 2, y: 64, z: 0 }) => (RISEN(id) ? N.raise(p, id, at) : S.summon(p, id, at)), cls = (id) => (RISEN(id) ? "necromancer" : "summoner");
const tap = (e, item, sneak = true) => { p.isSneaking = sneak; const ev = { player: p, target: e, itemStack: item && new ItemStack(item), cancel: false }; world.__emit("before_playerInteractWithEntity", ev); return ev; };
const MON = ["monster", "zombie"], COW = ["cow"], PLAYER = ["player"], MINE = ["mcrpg_minion"];
/** What each mode picks: [near monster, near cow, near player, monster you hit, cow you hit, player you hit, monster that hurt you, player that hurt you, mob that hurt it, player that hurt it, your own summon you hit] */
const seenBy = (e) => [["near", MON], ["near", COW], ["near", PLAYER], ["hit", MON], ["hit", COW], ["hit", PLAYER], ["by", MON], ["by", PLAYER], ["self", MON], ["self", PLAYER], ["hit", MINE]].map(([a, b]) => +picks(e, a, b)).join("");
const WANT = { sight: ["10011111110", "10011010100"], hit: ["00011100000", "00011000000"], defend: ["00000011110", "00000010100"], standby: ["00000000000", "00000000000"] };

for (const id of IDS) for (const party of [false, true]) {
  const n = id.replace("mcrpg:", ""), calm = id === MANTA, want = (o) => (calm ? WANT.standby[0] : WANT[o][+party]); await scene(cls(id), party); const e = call(id);
  ok(seenBy(e) === want("sight"), `${n}: on sight at first (${seenBy(e)})`); ok(speed(e) === 0 && !canFight(e), `${n}: it's still arriving, it doesn't walk or strike`);
  await run(75); ok(!canFight(e) && speed(e) > 0 === (!FLIES(id) && id !== "mcrpg:rune_sentinel"), `${n}: then it walks, and strikes nobody while there's nobody`); const v = speed(e);
  if (!calm) { e.triggerEvent("mcrpg:engage"); ok(canFight(e), `${n}: with an enemy it may strike`); e.triggerEvent("mcrpg:cease"); ok(!canFight(e) && speed(e) === v, `${n}: without one it may not, and still walks`); }
  for (const o of ["hit", "defend", "standby", "sight", "standby", "defend", "hit", "sight"]) {
    if (!calm) e.triggerEvent("mcrpg:engage"); O.setOrder(p, o, [e]); if (o === "standby") ok(!canFight(e), `${n}: standby stops it in the middle of a fight`); else if (!calm) e.triggerEvent("mcrpg:cease"); const t = seenBy(e), f = !!e.all()["minecraft:behavior.follow_owner"];
    ok(t === want(o), `${n}, ${o}${party ? ", party on" : ""}: fights ${t}, not ${want(o)}`);
    ok(!canFight(e) && speed(e) === (o === "standby" ? 0 : v), `${n}, ${o}: strikes ${canFight(e)}, walks ${speed(e)}`);
    ok(f === (o !== "standby" && id !== "mcrpg:rune_sentinel" && !FLIES(id)), `${n}, ${o}: ${f ? "follows" : "doesn't follow"} you`);
    ok(e.groups.filter((g) => /:o_/.test(g)).length === (o === "standby" ? 0 : 1) && "minecraft:is_tamed" in e.all(), `${n}, ${o}: one mode at a time (${e.groups})`);
    if (RISEN(id)) ok(e.all()["minecraft:timer"]?.time_down_event.event === "mcrpg:crumble", `${n}, ${o}: its 60 seconds go on`);
  }
  const told = () => e.told.filter((x) => !/engage|cease|take_off|land/.test(x)).length, k = told(); await run(100); ok(told() === k, `${n}: told once, not every second`);
}
// an interaction in each file: empty hand = away, crouch with something = mode, nothing else
for (const id of IDS) { const it = FILES[id].components["minecraft:interact"].interactions; ok(it.length === 2 && it[0].on_interact.event === "mcrpg:send_away" && it[1].on_interact.event === "mcrpg:orders" && it.every((x) => FILES[id].events[x.on_interact.event]), `${id}: its two buttons`); }

// ---- switching: crouch and tap, one mode for all, new ones join in it, saved
const NEXT = ["hit", "defend", "standby", "sight"];
await scene("summoner"); { const a = call("mcrpg:spirit_wolf"), b = call("mcrpg:ember_imp"); await run(75);
  for (const o of NEXT) { tap(a, "mcrpg:summoning_staff"); await run(12); ok(O.orderOf(p) === o && [a, b].every((e) => seenBy(e) === WANT[o][0]), `crouch + tap one: both on ${o}`); ok(p.msgs.some((m) => m.includes(O.ORDERS[o].name)), `it says "${O.ORDERS[o].name}"`); }
  let ev = tap(a, "mcrpg:summoning_staff", false); await run(12); ok(!ev.cancel && O.orderOf(p) === "sight" && a.isValid, "without crouching the click stays yours: it casts");
  ev = tap(a, "minecraft:bread", false); await run(12); ok(!ev.cancel && a.isValid, "food without crouching: nothing");
  O.setOrder(p, "standby", [a, b]); const c = call("mcrpg:frost_sprite"); ok(seenBy(c) === WANT.standby[0], "a new one joins in the mode"); await run(80); ok(speed(c) === 0 && !canFight(c), "and still stands once it has arrived");
  forget("me"); ok(O.orderOf(p) === "standby", "saved"); O.__test.given.clear(); await run(25); ok([a, b, c].every((e) => seenBy(e) === WANT.standby[0] && speed(e) === 0), "after a restart they're told again");
  tap(a, undefined, false); await run(3); ok(!a.isValid && b.isValid, "an empty hand sends that one away, no other");
  // far away
  p.location = { x: 45, y: 64, z: 0 }; await run(25); ok(Math.hypot(b.location.x - 45, b.location.z) < 1, "on standby and more than 40 blocks off: it comes along");
  p.location = { x: 45, y: 64, z: 30 }; await run(25); ok(b.location.z === 0, "nearer than that: it stays"); }

// ---- the Grimoire's button
{ const gs = B.newState(); let r = B.renderGrimoire(p, gs), b = r.cells.find((c) => c.key === "orders"); ok(b?.text === "Summons: standby", "the Grimoire shows the mode"); b.on(); r = B.renderGrimoire(p, gs); ok(O.orderOf(p) === "sight" && r.cells.some((c) => c.text === "Summons: on sight") && r.cells.some((c) => /any monster/.test(c.text ?? "")), "and switches it from anywhere");
  await scene("mage"); ok(!B.renderGrimoire(p, B.newState()).cells.some((c) => c.key === "orders"), "a class without summons has no such button"); }

// ---- the party switch reaches them
await scene("summoner"); { const a = call("mcrpg:spirit_wolf"); await run(75); setParty(p, true); await run(25); ok(seenBy(a) === WANT.sight[1], "Party on: they leave players alone"); setParty(p, false); await run(25); ok(seenBy(a) === WANT.sight[0], "Party off: rivals you fight are fair game again"); }

// ---- Command, in every mode; and back
for (const [id, spell, item] of [["mcrpg:spirit_wolf", "command", "mcrpg:summoning_staff"], ["mcrpg:risen_husk", "dark_command", "mcrpg:scythe"]]) for (const o of Object.keys(O.ORDERS)) for (const who of ["mob", "rival"]) {
  await scene(cls(id)); const a = call(id); await run(75); O.setOrder(p, o, [a]); const g = G.gearAt(p, "hand"); g.data.binds.use = [spell]; G.saveGear(p, { part: "hand", typeId: item }, g.data);
  const m = who === "mob" ? spawn("m", 0, 8, { max: 100, families: MON }) : addPlayer("rival", 0, 8); if (who === "rival") { m.hp = m.max = 100; w.players = [p, m]; } p.isSneaking = false; const d = { x: 0, y: -0.05, z: 1 }; p.look = d; st(p).lastCast = -999; C.setRes(p, cls(id), 1e6);
  castAction(p, "use"); await run(8); ok(m.hp < 100 && picks(a, "hit", who === "mob" ? MON : PLAYER) && canFight(a) && speed(a) > 0, `${spell} on ${o}: it goes for the ${who}`); ok(H.wants(a, m), `${spell} on ${o}: its hits on the ${who} count`);
  if (who === "mob") m.applyDamage(500, {}); await run(who === "mob" ? 45 : 230); ok(seenBy(a) === WANT[o][0], `${spell}: back to ${o} afterwards`); }

// ---- Guard Spot
await scene("summoner"); { const a = call("mcrpg:spirit_wolf"); await run(75); O.setOrder(p, "hit", [a]); S.sendToPost({ entity: a, type: a.typeId }, { x: 6, y: 64, z: 6 }); ok(seenBy(a) === WANT.sight[0] && !a.all()["minecraft:behavior.follow_owner"], "on guard it fights what comes near, whatever the mode");
  O.setOrder(p, "standby", [a]); ok(seenBy(a) === WANT.standby[0], "standby holds a guard too"); O.setOrder(p, "defend", [a]); ok(seenBy(a) === WANT.sight[0], "and off standby it guards again"); S.unpost({ entity: a, type: a.typeId }); ok(seenBy(a) === WANT.defend[0] && a.all()["minecraft:behavior.follow_owner"], "called back: the mode again, and it follows"); }

// ---- called for one fight: standby doesn't hold them, unless you say so after
await scene("summoner"); { O.setOrder(p, "standby", []); const a = S.summonGuest(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 1 }, 400, {}, {}); await run(75); ok(seenBy(a) === WANT.sight[0] && H.modeOf(a) === "sight", "Twin Spirits fight on standby"); O.setOrder(p, "standby", [a]); ok(seenBy(a) === WANT.standby[0], "until you switch to it"); }

// ---- the hits the scripts land and the shots they aim obey too
const near = async (id, o, why) => { await scene(cls(id)); const a = call(id, { x: 0, y: 64, z: 3 }); await run(75); O.setOrder(p, o, [a]); a.location = { x: 0, y: 64, z: 3 };
  const m = spawn("m", 0, 4.4, { max: 400, families: MON }); if (why === "hit") m.applyDamage(2, { cause: "entityAttack", damagingEntity: p }); if (why === "by") p.applyDamage(1, { cause: "entityAttack", damagingEntity: m }); if (why === "self") a.applyDamage(1, { cause: "entityAttack", damagingEntity: m });
  const hp = m.hp; await run(120, () => { a.location = { x: 0, y: 64, z: 3 }; m.location = { x: 0, y: 64, z: 4.4 }; p.hp = 20; a.hp = a.max; }); return m.hp < hp; };
for (const id of ["mcrpg:spirit_wolf", "mcrpg:stone_golem", "mcrpg:thorn_guardian", "mcrpg:risen_husk"]) for (const [o, want] of [["sight", "1111"], ["hit", "0100"], ["defend", "0011"], ["standby", "0000"]]) {
  let got = ""; for (const why of ["near", "hit", "by", "self"]) got += +(await near(id, o, why)); ok(got === want, `${id} on ${o} lands hits on: near, hit, hurt you, hurt it = ${got}, not ${want}`); }
await scene("summoner"); { const a = call("mcrpg:wisp", { x: 0, y: 64, z: 0 }); await run(75); const far = spawn("far", 0, 9, { max: 50, families: MON }), close = spawn("close", 0.6, 5, { max: 50, families: MON }), aim = () => fights.get(a.id)?.foe?.name; await run(8);
  ok(aim() === "close", `on sight its shot is for the nearest (${aim()})`); O.setOrder(p, "hit", [a]); far.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); await run(8); ok(aim() === "far", `on "what I hit" it's for what you hit, past a nearer one (${aim()})`);
  const r = addPlayer("rival", 0, 7); w.players = [p, r]; H.__test.foes.clear(); r.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); await run(8); ok(aim() === "rival", `and that can be a rival (${aim()})`); setParty(p, true); await run(8); ok(aim() !== "rival", "not one in your party"); }

// ---- 0.66.0: they let go on the very tick you switch (John, Dec 30: "they only stop when the thing is dead"), and only go for it again if the new mode says so
for (const id of IDS.filter((x) => x !== MANTA)) for (const o of ["hit", "defend", "standby"]) { await scene(cls(id)); const a = call(id, { x: 0, y: 64, z: 3 }); await run(75); const m = spawn("m", 0, 4.6, { max: 4000, families: MON }); m.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); await run(60, () => { a.hp = a.max; });
  const n = id.replace("mcrpg:", ""); ok(canFight(a) && m.hasTag(PREY), `${n} fights`); O.setOrder(p, o, [a]); ok(!canFight(a) && !m.hasTag(PREY) && !fights.get(a.id)?.foe, `${n}: it lets go at once on ${o}`); const hp = m.hp; await run(120, () => { a.hp = a.max; }); ok(m.hp === hp && !canFight(a), `${n}, ${o}: not one hit after that (${hp - m.hp})`);
  O.setOrder(p, "sight", [a]); await run(8); ok(canFight(a), `${n}: on sight again it goes for it`); }

const PROBS = [...(typeof problems === "function" ? problems() : problems)]; ok(!PROBS.length, `Minecraft would refuse: ${PROBS.slice(0, 3).join(" | ")}`);
console.log(`${good} checks passed, ${fails} FAILED`); process.exit(fails ? 1 : 0);
