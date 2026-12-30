// The wild crow in a small world with hills, a lake and trees. Run: sh tools/mobs/run.sh
import { world, make, ents, dim, fire, terrain, step as move, clear as empty, ItemStack } from "@minecraft/server"; import assert from "assert";
const warn = []; console.warn = (m) => warn.push(m); const ok = (n) => console.log("ok ", n);
const M = await import("./mobs/crow.js"), S = await import("./mobs/strawjack.js"), { ground, air, minds, deaths, mindOf, setTrust } = M.__test;
const H = (x, z) => 64 + Math.round(3 * Math.sin(x / 11) + 2 * Math.cos(z / 9)), lake = (x, y, z) => Math.hypot(x - 60, z) < 14, tree = (x, z) => ((x % 17) + 17) % 17 < 3 && ((z % 19) + 19) % 19 < 3, top = (x, z) => H(Math.floor(x), Math.floor(z));
terrain({ height: H, solid: (x, y, z) => tree(x, z) && y < H(x, z) + 6, liquid: lake });
const ray = dim.getBlockFromRay; dim.getBlockFromRay = (p, v, o) => { if (Math.max(Math.abs(p.x + v.x * 4), Math.abs(p.z + v.z * 4)) > 300) throw Error("not loaded"); return ray(p, v, o); };      // the edge of the loaded world

let bumps = 0, flown = 0; const step = (n = 1) => { for (let i = 0; i < n; i++) { for (const e of ents) if (!air.has(e)) e.clearVelocity(); bumps += move([...air.keys()]); flown += air.size; } };
const until = (f, n = 2500) => { for (let i = 0; i < n; i++) { if (f()) return i; step(); } return -1; };
const clear = () => { empty(); deaths.clear(); world.time = 6000; step(45); };
const crow = (x, z) => dim.spawnEntity(M.CROW, { x, y: top(x, z), z }), man = (x, z, o) => make("minecraft:player", { x, y: top(x, z), z }, o), item = (id, n, x, z) => dim.spawnItem(new ItemStack(`minecraft:${id}`, n), { x, y: top(x, z), z });
const items = () => ents.filter((e) => e.isValid && e.typeId === "minecraft:item"), bored = (e) => { mindOf(e).bored = 0; }, calm = (e) => { mindOf(e).bored = 1e9; }, down = (e) => until(() => ground.has(e)), kept = (e) => e.ev.filter((x) => /stay|wild/.test(x)).at(-1);
const hit = (e, by) => fire("entityHurt", { hurtEntity: e, damageSource: { damagingEntity: by } }, M.CROW);

{ clear(); const e = crow(5, 5), p = man(5, 6.5, { isSneaking: true }); step(40); assert(!air.has(e)); p.isSneaking = false; step(5); assert(air.has(e)); ok("sneak up to it, stand up: only then it leaves"); }
for (const [how, far, o] of [["running", 4.6, { isSprinting: true }], ["walking", 2.2, {}]]) { clear(); const e = crow(5, 5); man(5, 5 + far, o); step(5); assert(air.has(e)); ok(`${how}: leaves when you are ${far} blocks away`); }
{ clear(); const e = crow(5, 5); man(5, 8.5); step(30); assert(!air.has(e)); ok("walking at 3.5 blocks: not yet"); }
{ clear(); const e = crow(5, 5), f = crow(9, 6), g = crow(40, 40), p = man(5, 7.3, { isSneaking: true }); step(9); assert(!air.has(e)); hit(e, p); step(17); assert(air.has(e) && air.has(f) && !air.has(g) && e.location.z < 4); ok("hit: off at once and away from you, its friend follows, a far one stays"); }

{ // 120 flights, measured
  const D = [], T = [], U = []; bumps = flown = 0;
  for (let n = 0; n < 120; n++) {
    clear(); const x = Math.random() * 60 - 30, z = Math.random() * 60 - 30; if (tree(Math.floor(x), Math.floor(z))) continue; const e = crow(x, z); man(x + 2, z); step(8); let t = 0, up = 0;
    while (air.has(e) && t++ < 1000) { step(); up = Math.max(up, e.location.y - top(e.location.x, e.location.z)); }
    const l = e.location; assert(!air.has(e), "never landed"); assert(!lake(Math.floor(l.x), 0, Math.floor(l.z)), "in the water"); assert.equal(e.ev.at(-1).replace("wild", "land"), "mcrpg:land"); D.push(Math.hypot(l.x - x, l.z - z)); T.push(t / 20); U.push(up);
  }
  const m = (a) => { a.sort((x, y) => x - y); return `${a[0].toFixed(0)} to ${a.at(-1).toFixed(0)}, usually ${a[a.length >> 1].toFixed(0)}`; }; console.log(`    ${D.length} flights: ${m(D)} blocks away, ${m(T)} seconds, ${m(U)} blocks up, against something ${(100 * bumps / flown).toFixed(1)}% of the time`);
  assert(D[D.length >> 1] > 15 && D[D.length >> 1] < 35 && bumps / flown < .03); ok("flies far, always lands on dry ground, hardly ever bumps into anything");
}
{ clear(); const e = crow(292, 5); man(290, 5); step(5); assert(down(e) >= 0 && e.location.x < 301); ok("at the edge of the loaded world it turns back"); }
{ clear(); const e = crow(5, 5); const t = until(() => air.has(e), 600); assert(t > 100); clear(); world.time = 16000; const n = crow(5, 5); step(900); assert(!air.has(n)); ok("by day it gets bored and flies, at night it stays"); }

{ clear(); const j = make("mcrpg:strawjack", { x: 20, y: H(20, 0), z: 0 }); S.here.add(j); const es = [...Array(8)].map((_, i) => crow(-8 + i * 3, -14)), near = (e) => ground.has(e) && Math.hypot(e.location.x - 20, e.location.z) < 8; let peak = 0;
  for (let i = 0; i < 2400; i++) { step(); if (i % 60 === 0) es.forEach((e) => { if (ground.has(e) && !near(e)) bored(e); }); peak = Math.max(peak, es.filter(near).length); }
  assert(peak >= 4 && peak <= 7, `peak ${peak}`); const sat = es.filter(near); j.props["mcrpg:state"] = 1; step(30); assert(sat.every((e) => air.has(e))); S.here.delete(j); ok(`up to ${peak} sit with the sleeping Strawjack, and all fly up when he wakes`); }
{ clear(); let n = 0; for (let i = 0; i < 900; i++) { const e = make(M.CROW, { x: 0, y: 64, z: 0 }), p = make("minecraft:player", { x: 1, y: 64, z: 0 }, { hand: new ItemStack("minecraft:wheat_seeds", 60) }); do { M.feed(e, p); n++; } while (!mindOf(e).trust[p.id] && n < 1e5); assert.equal(p.bar.length, 0); e.isValid = p.isValid = false; } assert(n / 900 > 2.6 && n / 900 < 3.4); ok(`feeding: ${(n / 900).toFixed(1)} seeds on average until it likes you, smoke or hearts, no text`); }
{ clear(); const e = crow(5, 5), p = man(5.6, 5, { isSneaking: true }); setTrust(e, p, true); p.isSneaking = false; p.isSprinting = true; step(20); assert(ground.has(e)); p.location = { x: 30, y: top(30, 5), z: 5 }; bored(e);
  assert(until(() => items().some((i) => i.hasTag("mcrpg:gift"))) > 0, "no gift"); for (let k = 0; k < 6; k++) { down(e); bored(e); step(30); } assert.equal(items().filter((i) => i.hasTag("mcrpg:gift")).length, 1); down(e); hit(e, p); assert(!mindOf(e).trust[p.id]); ok("a friend: no fear, one gift that no crow steals back, and one hit ends it"); }
{ clear(); const e = crow(5, 5), f = crow(9, 5); calm(e); calm(f); const zombie = (x, y, z) => make("minecraft:zombie", { x, y, z }, { families: ["monster"] }), z = zombie(5, top(5, 12), 12); step(40); assert(air.has(e) && air.has(f)); down(e); z.location = { ...e.location, x: e.location.x + 3 }; step(40); assert(ground.has(e)); clear(); const c = crow(5, 5); zombie(5, top(5, 5) - 8, 5); step(60); assert(ground.has(c)); ok("a monster in sight: one warning for the flock; one in a cave below does not matter"); }
{ clear(); const e = crow(5, 5); calm(e); item("gold_ingot", 5, 11, 5); const mine = item("diamond", 1, 8, 9); mine.stack.nameTag = "Mine"; step(60); assert(ground.has(e)); assert(until(() => mindOf(e).loot, 1500) > 0, "never stole"); const gold = () => items().filter((i) => i.stack.typeId === "minecraft:gold_ingot").reduce((n, i) => n + i.stack.amount, 0);
  assert(gold() === 4 && mine.isValid && e.props["mcrpg:carry"]); step(30); hit(e); assert(gold() === 5 && !e.props["mcrpg:carry"]); clear(); const c = crow(5, 5); deaths.set("x", { x: 8, y: 64, z: 5, until: 1e12 }); item("diamond", 9, 8, 5); step(500); assert(!mindOf(c).loot); ok("steals one piece of a pile, never named things, nothing where somebody died; a hit gives it back"); }
{ clear(); man(20, 0); deaths.set("y", { x: 0, y: 64, z: 0, until: 1e12 }); let killed = 0; for (let s = 0; s < 60; s++) { step(20); for (const e of ents) if (e.isValid && e.typeId === M.CROW) { killed++; fire("entityDie", { deadEntity: e }, M.CROW); e.remove(); } } assert.equal(killed, 3); ok("crows over a grave are not replaced when they are killed: 3 in a minute, no farm"); }
{ clear(); const p = man(0, 30); fire("entityDie", { deadEntity: p }, "minecraft:player"); p.location = { x: 200, y: 64, z: 200 }; step(100); assert(!air.size); p.location = { x: 30, y: top(30, 30), z: 30 }; step(400); const up = [...air].filter(([, f]) => f.ring); assert.equal(up.length, 3); const d = []; for (let i = 0; i < 60; i++) { step(20); for (const [e] of up) d.push(Math.hypot(e.location.x, e.location.z - 30)); }
  assert(Math.min(...d) > 3 && Math.max(...d) < 13); p.location = { x: 1, y: top(1, 30), z: 30 }; step(60); assert(!deaths.size); assert(until(() => !air.size) >= 0); ok("three circle over your last death until you are back there"); }
{ clear(); const e = crow(5, 5), p = man(8, 5, { hand: new ItemStack("minecraft:wheat_seeds", 9) }), day = (n) => { world.abs += 24000 * n; bored(e); step(8); down(e); }; setTrust(e, p, true); day(2.5); assert.equal(kept(e), "mcrpg:stay"); M.feed(e, p); day(2.5); assert.equal(kept(e), "mcrpg:stay"); day(.8); assert.equal(kept(e), "mcrpg:wild");
  fire("before.playerInteractWithEntity", { player: p, target: e, itemStack: new ItemStack("minecraft:name_tag") }); e.nameTag = "Poe"; step(4); day(9); assert.equal(kept(e), "mcrpg:stay"); ok("despawning: 3 days from the last seeds, then it is wild again; never with a name tag"); }
assert.deepEqual(warn, []);
