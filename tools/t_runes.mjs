// Every rune on every skill it fits: does it change something you can see or feel? (John: "make sure the rune works")
// Each pair is played in a few situations with and without the rune, and the two logs of what happened to mobs, players and
// summons are compared. Costs, messages and particles don't count as a change. Usage: sh run_node.sh t_runes.mjs [rune|skill]
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js");
const { needOf } = await import("./s/engine/charge.js"), { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), R = await import("./s/engine/runes.js");
const { boundCap, summon } = await import("./s/engine/summons.js"), { raise } = await import("./s/engine/necro.js");
const only = process.argv[2];
let bad = 0, errors = 0; const warn = console.warn; console.warn = (...a) => { errors++; if (errors < 25) warn("WARN", ...a); };
{ const { START } = await import("./s/engine/growth.js"); for (const k in START) delete START[k]; }   // t_spells.mjs checks what levels do to damage; here a mob has to live to show a rune's part
const LV = Object.fromEntries(reg.all().map((d) => [d.id, d.level]));   // the strongest skills are played with the bigger bar of a high level
for (const d of reg.all()) d.level = 1;
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };

/** The situations. Each sets the scene for class `cls`; `during(t)` runs every tick. */
const SCENES = {
  group: { set(w) { addMob("near", 0, 2.6, { look: { x: 0, y: 0, z: 1 } }); addMob("mid", 0.6, 5, {}); addMob("far", -0.7, 7.5, {}); addMob("side", 2.2, 1.5, {}); addMob("back", 0, -4, {}); } },
  wide: { set(w) { addMob("near", 0, 3); addMob("rim", 4.6, 4.2); addMob("rim2", -3, 4.8); addMob("out", 0, 9.5); addMob("out2", 6.2, 0.5); } },
  far: { wall: 40, set(w) { addMob("near", 3.5, 9); addMob("long", 1.2, 19); addMob("long2", -4, 24); } },
  open: { wall: 6, set(w) { addMob("behind", 0.2, -5); addMob("behind2", 0, -9); } },
  weak: { set(w, p) { addMob("near", 0, 2.6, { hp: 9 }); addMob("mid", 0.4, 4.6, { hp: 9 }); addMob("side", -1, 3, { hp: 12, max: 100 }); addMob("frail", 0.8, 2.4, { hp: 5, max: 6 }); } },
  weak2: { set(w, p) { addMob("near", 0, 2.6, { hp: 55, max: 200 }); addMob("mid", 0.4, 4.6, { hp: 55, max: 200 }); addMob("strong", -1, 3, { hp: 190, max: 200 }); } },
  kill: { set(w, p) { addMob("near", 0, 2.6, { hp: 3 }); addMob("mid", 0.4, 4.6); addMob("side", -1, 3.4); } },
  line: { wall: 70, set(w, p) { for (const [n, z] of [["l1", 13], ["l2", 19], ["l3", 30], ["l4", 45], ["l5", 60]]) addMob(n, 0, z, { max: 200 }); } },
  reach20: { wall: 90, set() { addMob("l1", 0, 19, { max: 200 }); } }, reach30: { wall: 90, set(w, p, cls) { if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 0 }); addMob("l1", 0, 28, { max: 200 }); } }, reach45: { wall: 90, set() { addMob("l1", 0, 45, { max: 200 }); for (let k = 0; k < 12; k++) addMob(`c${k}`, Math.sin(k) * 2.2, 45 + Math.cos(k * 1.7) * 2.2, { max: 200, hp: 50 }); } },
  offside: { wall: 60, straight: true, set() { addMob("l1", 1.8, 12, { max: 200 }); addMob("l2", -2.5, 20, { max: 200 }); } },
  crowdweak: { set() { for (let k = 0; k < 14; k++) addMob(`c${k}`, Math.sin(k) * 2.2, 8 + Math.cos(k * 1.7) * 2.2, { max: 200, hp: 50 }); } },
  helpers: { set(w, p, cls) { addMob("near", 0, 6); const f = addPlayer("friend", 0, -7.5); f.hp = 8; if (cls === "summoner") for (const z of [0, -30]) { const e = summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z }); e.hp = 3; } } },
  hurt: { set(w, p, cls) {   // you're hurt, a friend is near, mobs are sick and chilled, songs play, minions and pets are out
      const a = addMob("near", 0, 2.6, { hp: 38 }), b = addMob("mid", 0.4, 4.4); for (const m of [a, b]) m.fx.poison = { amplifier: 1, until: system.currentTick + 400 };
      p.hp = 6; const f = addPlayer("friend", 2, 1); f.hp = 9;
      const s = st(p); s.taken = [{ at: system.currentTick, n: 8 }];
      if (cls === "barbarian") { s.frenzyUntil = system.currentTick + 150; s.frenzyLen = 160; }
      if (cls === "bard") s.songs = [{ id: "song_of_haste", since: system.currentTick, factor: 1, mod: {} }];
      if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 0 });
      if (cls === "ranger") { const h = addMob("hawk", 1, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }); h.dp["mcrpg:owner"] = "me"; }
      s.pets = true; },
    during(t, w, p) { // pets, minions and risen bite; a mob hits you
      if (t % 25 === 24) for (const e of w.entities) if (e.isValid && !e.dead && (e.owner === "me" || /minion|risen/.test(e.families.join()))) { const m = w.entities.find((x) => x.name === "near" && x.isValid && !x.dead); if (m) { m.guard = -99; m.applyDamage(4, { cause: "entityAttack", damagingEntity: e }); } }
      if (t === 60) { const m = w.entities.find((x) => x.name === "mid" && x.isValid && !x.dead); if (m) { p.guard = -99; p.applyDamage(6, { cause: "entityAttack", damagingEntity: m }); } }
      if (t === 110) { const m = w.entities.filter((x) => x.isValid && !x.dead && x.families.includes("mcrpg_minion")).pop(); if (m) { m.guard = -99; m.applyDamage(500, { cause: "entityAttack" }); } } } },
  full: { set(w, p) { addMob("near", 0, 2.6); addPlayer("friend", 1.5, 1); } },
  crouch: { set(w, p) { addMob("near", 0, 4); }, during(t, w, p) { p.isSneaking = t >= 25 && t < 40; if (t > 5 && t < 60) { const l = p.location, m = w.entities[1]; } } },
  chilled: { set(w, p) { for (const [n, x, z] of [["near", 0, 2.6], ["mid", 0.5, 4.2]]) { const m = addMob(n, x, z); marks(m); } } },
  dead: { set(w, p) { const m = addMob("prey", 0, 3, { hp: 1 }); m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); addMob("near", 0.5, 5, { max: 400 }); addMob("mid", 3, 6, { max: 400 }); }, during: (t, w, p) => SCENES.hurt.during(t, w, p) },
  // 0.26.0: right after a kill, with someone hurt / a death close to weak mobs / minions to trade places with / friends far off
  fed: { set(w, p, cls) { const m = addMob("prey", 0, 3, { hp: 1 }); m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); p.hp = 8; if (cls === "summoner") for (const z of [2, 3]) summon(p, "mcrpg:spirit_wolf", { x: 2, y: 64, z }).hp = 3 + z; } },
  fedfull: { set(w, p, cls) { SCENES.fed.set(w, p, cls); for (const e of w.entities) if (/wolf/.test(e.typeId)) e.hp = e.max - 1; const m = addMob("prey", 0, 3, { hp: 1 }); } },
  deadweak: { then: true, set(w, p) { const m = addMob("prey", 0, 3, { hp: 1 }); m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); addMob("near", 0.2, 3.9, { hp: 400, max: 400 }); addMob("weak", -0.9, 3.4, { hp: 11, max: 40 }); addMob("frail", 0.9, 3.4, { hp: 2 }); } },
  trade20: { wall: 60, set(w, p, cls) { if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 0, y: 64, z: 20 }); if (cls === "necromancer") { raise(p, "mcrpg:risen_zombie", { x: 0, y: 64, z: 20 }, w.dim); addMob("prey2", 1.6, 21); } addMob("near", 0.8, 0.9); }, during(t, w, p) { p.isSneaking = t >= 25 && t < 40; } },
  trade30: { wall: 60, set(w, p, cls) { if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 0, y: 64, z: 30 }); if (cls === "necromancer") { raise(p, "mcrpg:risen_zombie", { x: 0, y: 64, z: 30 }, w.dim); addMob("prey2", 1.8, 31); } } },
  choir: { set(w, p) { p.hp = 5; addPlayer("friend", 0, -10.5).hp = 5; addMob("left", -1.4, 0.2); addMob("right", 1.4, 0.2); } },
  // 0.27.0: a fall and a hit after the skill / a hawk / minions among mobs / frozen mobs / mobs facing away / your own swings
  knocks: { set(w, p, cls) { p.hp = 14; addPlayer("friend", 0, -8).hp = 14; addMob("biter", 0, 3); if (cls === "bard") st(p).songs = [{ id: "song_of_haste", since: system.currentTick, factor: 1, mod: {} }]; if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 0 }).hp = 15; },
    during(t, w, p) { if (t === 25) for (const x of w.players) { x.guard = -99; x.applyDamage(4, { cause: "fall" }); } if (t === 45) { p.guard = -99; p.applyDamage(4, { cause: "entityAttack", damagingEntity: w.entities.find((e) => e.name === "biter") }); } } },
  hawk: { again: true, set(w, p, cls) { if (cls === "ranger") { const h = addMob("hawk", 1, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }); h.dp["mcrpg:owner"] = "me"; } addMob("near", 0, 6, { hp: 50, max: 200 }); } },
  pack: { again: true, set(w, p, cls) { if (cls === "summoner") for (const x of [0, 0.8]) summon(p, "mcrpg:spirit_wolf", { x, y: 64, z: 2.4 }); addMob("near", 0.5, 3.6, { hp: 50, max: 200 }); } },
  frozen: { set() { EL.setMark(addMob("near", 0, 4, { max: 80 }), "frozen", 400); } },
  backs: { set() { addMob("near", 0, 5, { look: { x: 0, y: 0, z: 1 } }); } },
  swings: { set() { addMob("near", 0, 2.4, { max: 400 }); }, during(t, w, p) { if (t % 40 === 39) world.__hit({ damagingEntity: p, hitEntity: w.entities.find((e) => e.name === "near") }); } },
  // 0.28.0: you wound a mob again and again / a mob that doesn't see you / right after a kill, mobs close / heals after the skill / guests that bite, and how much you can lock
  wounds: { set(w, p) { p.hp = 6; addMob("near", 0, 2.4, { max: 4000 }); }, during(t, w, p) { if (t % 20 !== 19) return; const m = w.entities.find((e) => e.name === "near"); if (!m) return; m.guard = -99; m.applyDamage(8, { cause: "entityAttack", damagingEntity: p }); m.guard = -99; m.applyDamage(3, { cause: "projectile", damagingEntity: p }); } },
  blind: { set() { const m = addMob("near", 0, 2.4, { look: { x: 0, y: 0, z: 1 }, hp: 50, max: 200 }); m.fx.poison = { amplifier: 1, until: system.currentTick + 400 }; } },
  deadnear: { then: true, set(w, p) { const m = addMob("prey", 0, 3, { hp: 1 }); m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); addMob("near", 0.2, 2.4, { max: 400 }); } },
  linked: { set() { addPlayer("friend", 2, 1); addMob("near", 0, 2.4, { max: 400 }); }, during(t, w, p) { if (t !== 170 && t !== 250) return; for (const x of w.players) x.hp = 4; if (C.classOf(p) === "cleric") { st(p).lastCast = -999; castSecond(p, "cleric", { id: "mend" }, "mend"); } } },
  flimsy: { set() { addMob("near", 0, 2.4, { hp: 0.9 }); addMob("mid", 0.4, 4.6); } },
  air: { straight: true, wall: 40, set(w, p) { p.isOnGround = false; p.look = { x: 0, y: -0.12, z: 0.99 }; addMob("near", 0, 14); }, during(t, w, p) { if (t === 45) p.isOnGround = true; } },
  guests: { set(w, p, cls) { addMob("near", 0, 2.6, { max: 4000 }); if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 0 }); }, during(t, w, p) { if (t % 25 !== 24) return; for (const e of w.entities) if (e.isValid && !e.dead && /minion|risen/.test(e.families.join())) { const m = w.entities.find((x) => x.name === "near"); m.guard = -99; m.applyDamage(4, { cause: "entityAttack", damagingEntity: e }); } if (C.classOf(p) === "summoner") w.log.push([system.currentTick, "me", "cap", boundCap(p)]); } },
  again: { again: true, set(w, p) { addMob("near", 0, 2.6, { max: 200 }); addMob("mid", 0.6, 4.5, { max: 200 }); } },
  // 0.39.0: mobs that are poisoned and bleed, after a hard hit on you / a friend to give your life to / risen to take back / many mobs, one gets hit / arrows that fly past / a mob that doesn't see you, twice
  sick: { again: true, set(w, p) { p.hp = 19; for (const [n, x, z] of [["near", 0, 2.6], ["mid", 0.6, 4.5], ["rim", 0, 8.4], ["out", 0, 11.6], ["wide", -1, 14]]) addMob(n, x, z, { max: 200 }); SCENES.sick.during(60, w, p); }, during(t, w, p) { if (t !== 60) return; st(p).taken = [{ at: system.currentTick, n: 8 }]; for (const e of w.entities) if (e.isValid && !e.isPlayer) { e.fx.poison = { amplifier: 0, until: system.currentTick + 100 }; MO.startBleed(e, 4, 60); } } },
  sickthen: { then: true, set(w, p) { SCENES.sick.set(w, p); } },
  pairfar: { wall: 60, set() { addMob("near", 0, 15, { max: 400 }); addMob("mid", 1.5, 16.5, { max: 400 }); }, during: (t, w, p) => SCENES.crowdhits.during(t, w, p) },
  giver: { set(w, p) { addPlayer("friend", 2, 1).hp = 2; addPlayer("friend2", 0, -10.5).hp = 2; } },
  takers: { set(w, p, cls) { p.hp = 3; if (cls === "necromancer") raise(p, "mcrpg:risen_zombie", { x: 0, y: 64, z: 4 }, w.dim); } },
  crowdhits: { set() { for (let k = 0; k < 6; k++) addMob(k ? `c${k}` : "near", Math.sin(k) * 1.5 * (k && 1), 4 + k * 0.5, { max: 400 }); }, during(t, w, p) { if (t % 12 !== 11) return; const m = w.entities.find((e) => e.name === "near"); m.guard = -99; m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); } },
  shots: { wall: 40, set() { addMob("near", 5, 14, { max: 400 }); }, during(t, w) { if (t !== 20) return; const e = w.dim.spawnEntity("minecraft:arrow", { x: 5, y: 65.2, z: 9 }), q = e.getComponent("minecraft:projectile"); q.owner = w.entities.find((x) => x.name === "near"); q.shoot({ x: 0, y: 0, z: -0.8 }); } },
  unseen: { again: true, set() { addMob("near", 0, 2.6, { look: { x: 0, y: 0, z: 1 }, max: 400 }); } },
  // 0.44.0: in Frenzy, mobs close and weak, and another skill after it / one mob very far away
  fury: { then: true, set(w, p, cls) { if (cls === "barbarian") { const s = st(p); s.frenzyUntil = system.currentTick + 150; s.frenzyLen = 160; } addMob("near", 0, 2.6, { hp: 50, max: 200 }); addMob("mid", 0.6, 3.6, { hp: 190, max: 200 }); } },
  reach80: { wall: 120, set() { addMob("l1", 0, 80, { max: 200 }); } },
  next: { then: true, set(w, p) { addMob("near", 0, 2.6); addMob("mid", 0.6, 4.5); } },
};
const MO = await import("./s/engine/moments.js");
const EL = (await import("./s/engine/elements.js")).__test;
(await import("./s/engine/helper_hits.js")).__test.rest = true;   // 0.38.0: summons fight on their own in t_helpers.mjs
const marks = (m) => { for (const k of ["wet", "chilled", "burning", "poisoned", "rooted", "holy", "shadow"]) if (k !== marks.not) EL.setMark(m, k, 400); };

// Lucky Coin always lands on heads here, so with and without a rune can be compared
const random = Math.random; Math.random = () => (skillNow === "lucky_coin" ? 0.1 : random()); let skillNow;
async function play(skill, runes, scene, { ticks = 170, before, chain } = {}) {
  skillNow = skill.id;
  const sc = SCENES[scene], w = newWorld({ wall: sc.wall }), cls = skill.cls;
  await run(20 - (system.currentTick % 20));   // the same moment of the second each time: songs and refills pulse once a second
  const p = addPlayer("me"); w.players = [p]; forget("me"); forget("friend");
  p.dp["mcrpg:party"] = true;   // party.js: the friends in here are in your party
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: LV[skill.id] > 25 ? 10 : 1, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = new ItemStack(WEAPON[cls]);
  marks.not = { fire: "x", frost: "burning" }[skill.element];
  sc.set(w, p, cls);
  if (sc.set.toString().includes("prey")) await run(3);
  const aim = w.entities.find((e) => !e.isPlayer && e.families.includes("monster") && e.location.z > 1);
  if (aim && !sc.straight) { const d = [aim.location.x, aim.location.y + 0.9 - 65.6, aim.location.z], n = Math.hypot(...d); p.look = { x: d[0] / n, y: d[1] / n, z: d[2] / n }; }
  const s = st(p); s.cp = 3; s.lastCombat = system.currentTick; s.combo = 3; s.comboAt = system.currentTick; s.lastTech = -999; s.lastCast = -999;
  C.setRes(p, cls, 1e6); if (cls === "summoner") C.setRes(p, cls, 80); if (cls === "mage") p.dp["mcrpg:mana"] = 100;
  const third = () => { if (cls === "fighter" && aim) s.same = { id: aim.id, n: 3, at: system.currentTick }; };   // Hamstring
  third();
  before?.(p, s, w);
  const g = G.gearAt(p, "hand"), list = chain ?? [...runes.map((r) => r.id), skill.id];
  g.data.size.slots = 8; const act = cls === "ranger" ? "draw" : "use";
  g.data.binds[act] = [...anywhere(list, act), ...Array(8 - list.length).fill(null)];
  if (skill.id === "symphony") g.data.binds.use_sneak = ["song_of_valor", "song_of_haste"];   // it plays the songs on your instrument
  p.inv[0].setDynamicProperty("x", 1); G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data);
  if (skill.cost == null) { C.setRes(p, cls, { fighter: 3, necromancer: 10 }[cls] ?? 50); if (cls === "mage") p.dp["mcrpg:mana"] = 50; }   // it costs nothing: leave room for what a rune gives
  const from = w.log.length, t0 = system.currentTick, res0 = C.getRes(p, cls);
  castAction(p, act);
  const paid = skill.cost == null ? needOf({ parts: [{ def: { ...skill, charge: 10 }, runes }] }, "hurt", p).n : +(res0 - C.getRes(p, cls)).toFixed(3), hp0 = p.hp;
  const after = []; let early;
  await run(ticks, (t) => { sc.during?.(t, w, p); if (t === 13) early = C.getRes(p, cls); if (sc.again && t === 58) p.location = { x: 0, y: 64, z: 0 }; if (sc.then && t === 14) { const a = C.getRes(p, cls); s.lastCast = -999; castSecond(p, cls, skill); after.push(+(a - C.getRes(p, cls)).toFixed(2)); }
    if (sc.again && t === 60) { third(); s.lastCast = -999; s.combo = 3; s.comboAt = system.currentTick; s.cp = 3; C.setRes(p, cls, cls === "summoner" ? 80 : 1e6); castAction(p, act); } });
  const log = (globalThis.__w = w).log.slice(from).map(([t, ...x]) => [t - t0, ...x]);
  const out = { log, paid, hp0, p, w, s, after, res: (skill.cls === "fighter" ? early : C.getRes(p, cls)), cp: s.cp, combo: s.combo, on: ["surge", "battleFocus", "oath", "bloodOath", "avenge", "endless"].map((k) => (s[k] > t0 ? s[k] - t0 : 0)).concat(s.deathMark ? s.deathMark.until - t0 : 0, s.songFocus?.mult ?? 0, s.during?.mirror?.until > t0 ? s.during.mirror.until - t0 : 0), msgs: p.msgs, errors: w.errors ?? 0 };
  await run((sc.again || sc.then ? 80 : 20) + (skill.twinDelay ?? 0) + Math.max(0, ...Object.values(s.during ?? {}).map((d) => d.until - system.currentTick))); // let leftovers finish outside the log
  return out;
}
const SECOND = { mage: "frost_nova", fighter: "cleave", vanguard: "ground_pound", barbarian: "rend", rogue: "venom_slash", cleric: "smite", bard: "discord", summoner: "spirit_bolt", necromancer: "bone_spear" };
function castSecond(p, cls, skill, own) {
  const id = own ?? (cls === "mage" && skill.element === "frost" ? "firebolt" : SECOND[cls]); if (!id) return;
  const g = G.gearAt(p, "hand"); g.data.binds.use_sneak = [anywhere(id, "use_sneak"), ...Array(7).fill(null)]; G.saveGear(p, { part: "hand", typeId: g.stack.typeId }, g.data);
  castAction(p, "use_sneak");
}
/** What counts as a change: damage, health, effects, knocks, fire, teleports, summons, shots, combo points, what the next skill costs. */
const key = (o) => JSON.stringify([o.log.filter((l) => l[2] !== "removed"), o.cp, o.combo, o.after, o.on]);
const GAIN = new Set(["pact", "siphon", "showstopper", "harvest", "clean_cut", "devotion", "hush"]), GAINS = new Set(["second_verse"]);   // these change your bar: compare it too
const sum = (o, who, what) => o.log.filter((l) => (!who || l[1] === who) && l[2] === what).reduce((t, l) => t + (typeof l[3] === "number" ? l[3] : 1), 0);

const skills = reg.all().filter((d) => d.type === "spell"), runes = reg.all().filter((d) => d.type === "rune" && d.kind === "modifier");
let pairs = 0; const TICKS = { poisoned_blade: 320, metronome: 330, second_verse: 320, bloodlust: 260, lifelink: 330, last_guardian: 330, twin_spirits: 400, overbind: 640, guardians_vow: 330, symphony: 480, twin_shadow: 320, avenging_light: 380, rally_banner: 420, beacon_of_hope: 480 };   // long enough to see it end
const dull = [], per = {}; const baseCache = {};
for (const sk of skills) for (const r of runes) {
  if (!R.runeFits(r, sk) || (only && r.id !== only && sk.id !== only)) continue;
  pairs++; (per[r.id] ??= []).push(sk.id);
  let seen;
  for (const scene of Object.keys(SCENES)) {
    const ticks = sk.shapes.includes("song") ? 320 : r.id === "lasting" ? 1300 : TICKS[sk.id] ?? 170;
    const k = `${sk.id}|${scene}|${ticks}`;
    const a = (baseCache[k] ??= await play(sk, [], scene, { ticks })), b = await play(sk, [r], scene, { ticks });
    if (b.errors) bad++;
    const differs = key(a) !== key(b) || ((GAIN.has(r.id) || GAINS.has(sk.id)) && (r.id === "pact" || (r.id === "clean_cut" && b.paid !== a.paid) ? b.paid !== a.paid : Math.abs((b.res + b.paid) - (a.res + a.paid)) > 0.01));
    if (differs) { seen = { scene, a, b }; break; }
  }
  if (!seen) dull.push(`${r.id} on ${sk.id}`);
  else if (only) { console.log(`${r.id} on ${sk.id}: seen in "${seen.scene}"`); if (process.argv[3]) for (const [n, o] of [["without", seen.a], ["with", seen.b]]) console.log(` ${n}: paid ${o.paid}`, JSON.stringify(o.log).slice(0, 1500), o.msgs.join(" / ").slice(0, 200)); }
}
console.log(`${pairs} pairs of a rune and a skill it fits; ${dull.length} change nothing`);
for (const d of dull) console.log("NOTHING", d);
for (const r of runes) if (!per[r.id] && !only) console.log("NO SKILL FITS", r.id);
bad += dull.length;
export { play, sum, skills, runes, SCENES };
if (errors) { console.log(errors, "warnings"); bad++; }
console.log(bad ? `${bad} FAILED` : "all passed");
if (!process.env.RUNES_KEEP) process.exit(bad ? 1 : 0);
