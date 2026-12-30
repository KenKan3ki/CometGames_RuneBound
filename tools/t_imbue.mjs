// 0.60.0 The imbue seals: every 4th hit bursts, damage grows with the level, kills add time, hits refill, the last burst, the trail. With every class and every way to hit.
// Run: sh run_node.sh t_imbue.mjs        BALANCE=1: also prints the table in notes/0.60.0.md
import { ItemStack, addMob, addPlayer, newWorld, problems, run, seen, system, world } from "./strict.mjs";
await import("./s/main.js");
const { all, get } = await import("./s/engine/registry.js"), G = await import("./s/engine/gear.js"), C = await import("./s/engine/classes.js"), I = await import("./s/engine/imbue.js"), S = await import("./s/engine/summons.js"), P = await import("./s/engine/party.js");
const { castAction } = await import("./s/engine/cast.js"), { st } = await import("./s/engine/state.js"), { rightClick } = await import("./s/events/right_click.js"), { anywhere } = await import("./anywhere.mjs");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const near = (a, b, e = 0.05) => Math.abs(a - b) <= e, r1 = (n) => +n.toFixed(1);
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe", ranger: "minecraft:bow" };
const SEALS = all().filter((d) => d.imbue).map((d) => d.id), FIXED = SEALS.filter((id) => !get(id).mix);   // Prism borrows the hits and bursts of five others: t_seals23.mjs
let nth = 0, p, W;
async function start(cls, seal, { level = 1, binds = {}, on = true, owner } = {}) {
  W = newWorld({ wall: 400 }); p = addPlayer(`i${++nth}`); p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: level, xp: 0 } }); p.dp["mcrpg:started"] = true;
  const s = new ItemStack(WEAPON[cls]), d = G.readGear(s, "hand"); d.seals[0] = seal; if (owner) d.owner = owner;
  for (const [a, l] of Object.entries(binds)) anywhere(l, a).forEach((x, i) => { d.binds[a][i] = x; });
  G.writeGear(s, d); p.inv[0] = s; await run(21); C.setRes(p, cls, 1e6);
  if (seal && on) { I.tryImbue(p); await run(1); }
}
const mob = (x = 0, z = 2.5, o = {}) => addMob(`m${++nth}`, x, z, { max: 4000, ...o });
const swing = async (m, dmg = 6, wait = 12) => { world.__hit({ damagingEntity: p, hitEntity: m }); m.applyDamage(dmg, { cause: "entityAttack", damagingEntity: p }); await run(wait); };
const shoot = async (m, dmg = 6) => { const arrow = { id: `a${++nth}`, typeId: "minecraft:arrow", isValid: true, hasTag: () => false, remove() {} };
  world.__emit("projectileHitEntity", { projectile: arrow, source: p, getEntityHit: () => ({ entity: m }) }); m.applyDamage(dmg, { cause: "projectile", damagingEntity: p, damagingProjectile: arrow }); await run(12); };
const lost = (m) => m.max - m.hp, count = () => st(p).imbue?.n ?? 0;

if (process.env.BALANCE) { // damage in 60 seconds, two swings a second (or one: PER=20)
  const minute = async (seal, level, dmg, mobs) => { await start("fighter", seal, { level, on: false }); const m = Array.from({ length: mobs }, (_, k) => mob(k * 0.9 - (mobs > 1 ? 0.9 : 0), 2.5, { max: 100000 })), at = system.currentTick; while (system.currentTick - at < 1200) { if (seal) I.tryImbue(p, true); m.forEach((x, k) => { x.location = { x: k * 0.9 - (mobs > 1 ? 0.9 : 0), y: 64, z: 2.5 }; }); await swing(m[0], dmg, +(process.env.PER ?? 10)); } return m.reduce((n, x) => n + lost(x), 0); };
  for (const [level, dmg, hp] of [[1, 6, 20], [20, 7, 28], [50, 8, 52]]) for (const mobs of [1, 3]) { const plain = await minute(null, level, dmg, mobs), out = []; for (const id of SEALS) out.push(`${id} +${Math.round(await minute(id, level, dmg, mobs) - plain)}`); console.log(`level ${level}, ${mobs} mob(s) of ${hp}: plain ${plain}; ${out.join(", ")}`); }
  process.exit(0);
}
ok(SEALS.length === 12, `twelve imbue seals: ${SEALS.join(", ")}`);
// ---- each seal: three hits, then the burst, at level 1 and 50
for (const id of FIXED) {
  const { hit, burst } = get(id), got = [];
  for (const level of [1, 50]) {
    await start("fighter", id, { level }); const a = mob(), b = mob(1.5, 3), far = mob(0, 14), cow = mob(-1, 2, { type: "minecraft:cow", families: ["cow", "mob"] });
    for (let k = 0; k < 3; k++) await swing(a);
    const three = lost(a) - 18, holy = id === "dawn" ? 2 : 1; ok(near(three, 3 * hit.damage * holy * (level === 1 ? 1 : 1.5)) && lost(b) === 0, `${id} level ${level}: a hit adds ${r1(three / 3)}, nothing next to it yet`);
    p.hp = 10; await swing(a); await run(50);
    got.push(lost(b)); ok(lost(b) >= burst.damage * (level === 1 ? 1 : 2.5) - 0.05 && lost(a) - 18 > three + burst.damage, `${id} level ${level}: the 4th hit's ${burst.name} does ${r1(lost(b))} to the mob beside it`);
    ok(lost(far) === 0 && lost(cow) === 0, `${id}: nothing to a mob far off, or a cow you never hit`);
    if (level === 1) {
      if (id === "frost_seal") ok(b.fx.slowness?.amplifier === 6 && b.fx.weakness, "frozen: it can't move or hit");
      if (id === "wind_seal") ok(W.log.some((l) => l[1] === b.name && l[2] === "kb" && l[5] > 0.9), "launched");
      if (id === "water_seal") ok(p.hp === 12, `the wave heals a heart (${p.hp})`);
      if (id === "bramble") ok(b.fx.slowness?.amplifier === 6 && W.log.some((l) => l[1] === b.name && l[2] === "kb" && l[3] < 0), "dragged in and held");
      if (id === "venom") ok(near(lost(b), 9) && b.fx.poison, `the cloud hurts three times (${lost(b)})`);
    }
  }
  ok(near(got[1] / got[0], 2.5), `${id}: 2.5 times as strong at level 50`);
}
{ await start("fighter", "storm_seal"); const m = Array.from({ length: 8 }, (_, k) => mob(k * 0.6 - 2, 3)); for (let k = 0; k < 4; k++) await swing(m[3]); ok(m.filter((x) => lost(x)).length === 5, "lightning: the mob you hit and 4 more"); }
{ await start("fighter", "frost_seal"); const a = mob(); for (let k = 0; k < 4; k++) await swing(a); a.fx = {}; for (let k = 0; k < 4; k++) await swing(a); ok(!a.fx.weakness, "frozen again only after 4 seconds"); }
// ---- fast presses count once every half second
{ await start("fighter", "fire_seal"); const a = mob(); for (let k = 0; k < 20; k++) await swing(a, 6, 2); ok(count() === 4, `20 presses in 2 seconds count as ${count()} hits`); }
// ---- the party, pets and other players
{ await start("fighter", "fire_seal"); const a = mob(), friend = addPlayer("friend", 1, 3), wolf = mob(1, 2, { type: "minecraft:wolf", families: ["wolf"], owner: p.id }); P.setParty(p, true);
  for (let k = 0; k < 4; k++) await swing(a); ok(friend.hp === 20 && lost(wolf) === 0, "a burst spares your party and your pets");
  st(p).imbue.until = system.currentTick + 1; await run(3); ok(friend.hp === 20 && lost(wolf) === 0 && !st(p).imbue, "and so does the last one"); }
{ await start("fighter", "fire_seal", { level: 50 }); const a = mob(), foe = addPlayer("foe", 1, 3); for (let k = 0; k < 4; k++) await swing(a); await run(12); ok(near(foe.hp, 12), `another player takes the damage of level 1 (${20 - foe.hp})`); }
{ await start("fighter", "wind_seal"); const v = mob(1, 2, { type: "minecraft:villager_v2", families: ["villager", "mob"] }); await run(402); ok(lost(v) === 0, "the last burst leaves a villager alone"); }
// ---- kills, and the most a use can last
{ await start("fighter", "fire_seal"); const from = st(p).imbue.from; mob(0, 2.5, { max: 5 }).applyDamage(9, { cause: "entityAttack", damagingEntity: p }); await run(3); ok(st(p).imbue.until - from === 440, "a kill adds 2 seconds");
  mob(0, 2.5, { max: 5, families: ["cow"] }).applyDamage(9, { cause: "entityAttack", damagingEntity: p }); await run(3); ok(st(p).imbue.until - from === 440, "a cow doesn't");
  for (let k = 0; k < 12; k++) { mob(0, 2.5, { max: 5 }).applyDamage(9, { cause: "entityAttack", damagingEntity: p }); await run(3); } ok(st(p).imbue.until - from === 600, "30 seconds at most");
  ok(I.chargeOf(p, st(p).imbue.gid) === 0, "it doesn't refill while it's on"); }
// ---- the end: once, around you, twice as strong, not if you're dead
{ await start("fighter", "fire_seal"); const a = mob(3, 3), gid = st(p).imbue.gid; await run(395); ok(lost(a) === 0, "nothing before the end"); await run(8); ok(near(lost(a), 16), `the last burst does twice as much (${lost(a)})`); await run(60); ok(near(lost(a), 16), "once");
  const c0 = I.chargeOf(p, gid); await swing(a, 1); const c1 = I.chargeOf(p, gid); ok(near(c1 - c0, 100 * 32 / 1200, 0.2), `then a hit saves a second (${r1(c0)}% to ${r1(c1)}% in 12 ticks)`);
  for (let k = 0; k < 10; k++) await swing(a, 1, 1); ok(I.chargeOf(p, gid) - c1 < 4, "mashing doesn't refill it faster");
  await start("fighter", "fire_seal"); const b = mob(3, 3); st(p).imbue.until = system.currentTick + 3; p.hp = 0; await run(6); ok(lost(b) === 0 && !st(p).imbue, "no last burst if you're dead"); }
// ---- every class, every way to hit
for (const cls of Object.keys(WEAPON)) {
  await start(cls, "storm_seal"); let a = mob(), b = mob(1, 3); for (let k = 0; k < 4; k++) await (cls === "ranger" ? shoot : swing)(a); ok(lost(b) >= 7, `${cls}: 4 ${cls === "ranger" ? "plain arrows" : "swings"} set off a burst`);
  const action = cls === "ranger" ? "draw" : "use"; let done;
  for (const d of all().filter((x) => x.type === "spell" && x.cls === cls && !x.hold && !x.minion && x.does?.includes("damage") && (x.kind === "active" || x.kind === "hybrid")).sort((x, y) => (x.level ?? 1) - (y.level ?? 1))) {
    await start(cls, "storm_seal", { level: 50, binds: { [action]: [d.id] } }); if (cls === "summoner") { S.summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 1 }, {}); await run(2); } a = mob(0, 2); p.look = { x: 0, y: -0.25, z: 0.97 }; let casts = 0;
    for (; casts < 9 && !(st(p).imbue?.n >= 4); casts++) { C.setRes(p, cls, 1e6); p.hp = 20; p.location = { x: 0, y: 64, z: 0 }; a.location = { x: 0, y: 64, z: 2 }; st(p).combo = 5; st(p).cp = 3; castAction(p, action); await run(24); }
    if (st(p).imbue?.n >= 4) { done = `${d.name}, ${casts} casts`; break; }
  }
  ok(done, `${cls}: skills set off a burst (${done})`);
}
for (const [cls, make] of [["summoner", () => S.summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 1 }, {})]]) {
  await start(cls, "fire_seal"); const pet = make(), a = mob(), b = mob(1, 3); for (let k = 0; k < 4; k++) { a.applyDamage(6, { cause: "entityAttack", damagingEntity: pet }); await run(20); } ok(count() === 4 && lost(b) >= 8, `${cls}: a summon's hits set off a burst`);
  const a2 = mob(0, 3, { max: 3 }), until = st(p).imbue.until; a2.applyDamage(9, { cause: "entityAttack", damagingEntity: pet }); await run(2); ok(st(p).imbue.until === until + 40, "and its kill adds time"); }
// ---- 0.62.0: a button of four scrolls is one press: its hits count once every half second like any others, so it can't burst more than once
{ const chains = { mage: ["firebolt", "arcane_bolt", "firebolt", "frost_nova"], fighter: ["cleave", "crescent_wave", "low_sweep", "flurry"], rogue: ["throwing_knife", "fan_of_knives", "throwing_knife", "fan_of_knives"], cleric: ["radiant_beam", "turn_undead", "radiant_beam", "turn_undead"], necromancer: ["bone_spear", "plague_wind", "reapers_due", "bone_spear"] };
  for (const [cls, list] of Object.entries(chains)) { await start(cls, "fire_seal", { level: 50, binds: { use: list } }); const a = mob(0, 3), b = mob(1, 3); C.setRes(p, cls, 1e6); p.look = { x: 0, y: -0.2, z: 0.98 }; castAction(p, "use"); await run(120); ok(count() >= 1 && count() <= 4, `${cls}: one press of four scrolls counts as ${count()} hits`); } }
// ---- how it's used: looking up, a bow, an empty seal, somebody else's weapon
{ const up = { x: -70, y: 0 };
  await start("ranger", "fire_seal", { on: false }); p.getRotation = () => up; world.__emit("itemStartUse", { source: p, itemStack: p.inv[0] }); await run(1); ok(I.imbuedElement(p) === "fire", "a Ranger looks up and draws the bow: the seal is on (it never worked on a bow before)");
  await start("fighter", "fire_seal", { on: false }); p.getRotation = () => up; rightClick(p, p.inv[0]); ok(I.imbuedElement(p) === "fire", "look up + right-click"); await run(420); const heard = seen.sounds, msgs = p.msgs.length; st(p).lastUse = -99; rightClick(p, p.inv[0]); ok(!I.imbuedElement(p) && seen.sounds === heard + 1 && p.msgs.length === msgs, "not full: a fizz and no text");
  await start("fighter", "fire_seal", { on: false, owner: "someone" }); I.tryImbue(p); ok(!I.imbuedElement(p), "a weapon bound to someone else: nothing");
  await start("fighter", "", { on: false }); I.tryImbue(p); ok(!I.imbuedElement(p) && I.tryImbue(p), "a weapon without a seal: nothing"); }
// ---- the trail
{ await start("fighter", "fire_seal"); const swingAir = async (src = "Attack") => { const n = seen.particles; world.__emit("playerSwingStart", { player: p, swingSource: src }); for (let k = 0; k < 4; k++) await run(1); return seen.particles - n; };
  await run(20); const t = await swingAir(), none = await swingAir("Build"); ok(t - none >= 14 && t - none <= 30, `a swing at nothing leaves a trail of ${t - none} motes`);
  await start("fighter", "fire_seal", { on: false }); ok(await swingAir() === 0, "none without the seal on"); }
await run(120); const wrong = problems().filter((x) => !/setRes/.test(x)); ok(!wrong.length, `nothing Minecraft would refuse ${wrong.slice(0, 6).join("; ")}`);

console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
