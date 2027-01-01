// 0.73.0: skills hit harder as you level up, high level scrolls start higher, and the Warden lasts longer. That every skill grows by the right amount is in t_spells.mjs ("grown").
// Run: sh run_node.sh t_growth.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
const errors = []; console.warn = (t) => errors.push(String(t));
await import("./s/main.js");
const { all, get } = await import("./s/engine/registry.js"), G = await import("./s/engine/gear.js"), C = await import("./s/engine/classes.js"), { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js");
const GR = await import("./s/engine/growth.js"), T = await import("./s/engine/growth_text.js"), L = await import("./s/engine/levels.js"), { itemLore } = await import("./s/engine/lore.js"), { anywhere } = await import("./anywhere.mjs");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e, WEAPON = { mage: "mcrpg:wand", barbarian: "minecraft:iron_axe", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", necromancer: "mcrpg:scythe", rogue: "mcrpg:dagger" };
let p, w;
async function start(cls, lvl, id) {
  w = newWorld(); await run(1); p = addPlayer("me"); w.players = [p]; forget("me");
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true; p.dp["mcrpg:gates"] = "[10,20,30,40,50]";
  p.inv[0] = new ItemStack(WEAPON[cls]); const g = G.gearAt(p, "hand"); if (id) g.data.binds.use = anywhere([id], "use"); G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data);
  p.look = { x: 0, y: -0.1, z: 0.99 }; C.setRes(p, cls, 1e6); if (cls === "rogue") { st(p).cp = 5; st(p).lastCombat = system.currentTick; }
}
const lose = async (m, ticks = 60) => { const h = m.hp; castAction(p, "use"); await run(ticks); return h - m.hp; };

// ---- how much
ok([1, 10, 11, 20, 50].map((n) => +GR.grownAt(n).toFixed(2)).join() === "1,1,1.08,1.8,4.2", "8% a level after 10: 4.2 times at 50");
ok(Object.keys(GR.START).every((id) => get(id)?.level >= 30 && GR.START[id] > 1), "only scrolls from level 30 up start higher");
const at = {}; for (const n of [1, 10, 30, 50]) { await start("mage", n, "arcane_bolt"); at[n] = await lose(addMob("a", 0, 5, { max: 1000 })); }
ok(near(at[1], at[10]) && near(at[30] / at[1], 2.6) && near(at[50] / at[1], 4.2), `Arcane Bolt at levels 1, 10, 30, 50: ${Object.values(at).map((x) => (x / 2).toFixed(1))} hearts`);

// ---- what doesn't grow: players, and what damage gives back
{ const hit = async (n) => { await start("mage", n, "arcane_bolt"); const r = addPlayer("rival", 0, 5); r.hp = r.max = 100; w.players = [p, r]; return lose(r); }, a = await hit(1), b = await hit(50); ok(a > 0 && near(a, b), `another player loses as much at level 50 as at 1 (${a}, ${b})`); }
{ const heals = async (n) => { await start("necromancer", n, "soul_siphon"); p.hp = 5; const m = addMob("a", 0, 2.4, { max: 1000 }), g = G.gearAt(p, "hand"); g.data.binds.hit_mob = anywhere(["soul_siphon"], "hit_mob"); G.saveGear(p, { part: "hand", typeId: WEAPON.necromancer }, g.data);
    for (let k = 0; k < 6; k++) { m.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: m }); await run(12); } return p.hp - 5; }, a = await heals(1), b = await heals(50); ok(a > 0 && near(a, b, 0.1), `Soul Siphon heals the same (${a}, ${b})`); }
{ const fills = async (n) => { await start("bard", n, "sour_note"); { const g = G.gearAt(p, "hand"); g.data.binds.use = anywhere(["discord"], "use"); G.saveGear(p, { part: "hand", typeId: WEAPON.bard }, g.data); }; C.setRes(p, "bard", 30); const m = addMob("a", 0, 3, { max: 1000 }); await lose(m, 5); return C.getRes(p, "bard"); }, a = await fills(10), b = await fills(50); ok(a > 10.5 && near(a, b, 0.8), `Inspiration fills as fast (${a.toFixed(1)}, ${b.toFixed(1)})`); }

// ---- Frenzy: free skills, one a second however fast you press
{ await start("barbarian", 50, "reckless_swing"); addMob("a", 0, 3, { max: 1e5 }); st(p).frenzyUntil = system.currentTick + 200; let n = 0; await run(100, (i) => { p.hp = 20; const was = st(p).lastCast; if (i % 4 === 0) castAction(p, "use"); if (st(p).lastCast !== was) n++; }); ok(n === 5, `5 seconds of fast presses in Frenzy: ${n} skills`); }

// ---- the sigil bosses (engine/tough.js)
const OWN = { warden: 500, wither: 600, ender_dragon: 200, elder_guardian: 80 };
const boss = (type, o = {}) => { const m = addMob(`${type}${system.currentTick}`, 0, 4, { type: `minecraft:${type}`, max: OWN[type], families: ["monster", type], ...o }); world.__emit("entitySpawn", { entity: m, cause: "Spawned" }); return m; };
/** How much it takes, in hits of `n`. */
async function takes(m, n = 30) { let sum = 0; while (!m.dead && m.hp > 0 && sum < 9000) { m.applyDamage(n, { cause: "entityAttack", damagingEntity: p }); sum += n; await run(11); } return sum; }
for (const [type, lvl, want] of [["warden", 1, 500], ["warden", 10, 500], ["warden", 11, 1000], ["warden", 25, 1500], ["warden", 35, 2000], ["warden", 41, 2500], ["warden", 50, 2500],
  ["elder_guardian", 1, 80], ["elder_guardian", 20, 400], ["elder_guardian", 50, 1000], ["ender_dragon", 1, 200], ["ender_dragon", 30, 750], ["ender_dragon", 50, 1250], ["wither", 1, 600], ["wither", 40, 2000], ["wither", 50, 2500]]) {
  await start("mage", lvl); const m = boss(type); await run(25); const n = await takes(m); ok(n <= want + 30 && n >= want - 90, `level ${lvl}: ${type} takes ${n} damage (${want})`); if (lvl === 50 && type === "warden") ok(L.killXp(m) === 4000, "and still gives 4000 XP");
}
{ await start("mage", 50); for (const [type, want] of [["warden", 2500], ["wither", 2500]]) { const m = boss(type); await run(25); const n = await takes(m, 200); ok(n >= want - 400, `big hits of 200: ${type} takes ${n} of ${want}`); } }
{ await start("mage", 50); const m = boss("wither"); await run(25); ok(m.hp === 600 && !m.fx.health_boost && !m.fx.strength, "the Wither's bar and its hits stay the game's"); const seen = []; for (let k = 0; k < 20; k++) { m.applyDamage(100, {}); await run(11); seen.push(m.hp); } ok(seen.every((x, i) => !i || x < seen[i - 1]) && seen[9] > 300 && seen[19] < 300, `its bar goes down with every hit, to half after about 60% (${Math.round(seen[9])}, ${Math.round(seen[19])})`); }
{ await start("mage", 50); const m = boss("warden"); await run(25); for (let k = 0; k < 10; k++) { m.applyDamage(100, {}); await run(11); } const bar = m.hp;   // 1500 left: the chunk is left and comes back
  m.isValid = false; await run(12); m.isValid = true; world.__emit("entityLoad", { entity: m }); await run(25); const n = await takes(m); ok(near(m.hp, 0, 30) && n >= 1400 && n <= 1560, `it keeps what it had left after a reload (${bar.toFixed(1)}, then ${n})`); }
{ await start("mage", 5); const m = boss("elder_guardian"); await run(25); const low = m.health.effectiveMax; p.dp["mcrpg:prog"] = JSON.stringify({ mage: { lvl: 41, xp: 0 } }); await run(25); ok(low === 80 && m.hp === 1000, `one that stood there since level 5 is ready for a level 41 player (${low}, ${m.hp})`);
  m.applyDamage(100, {}); await run(3); p.dp["mcrpg:prog"] = JSON.stringify({ mage: { lvl: 20, xp: 0 } }); await run(45); ok(m.hp === 900 && m.health.effectiveMax === 1000, "and doesn't change in the middle of a fight"); }
{ await start("mage", 30); p.location = { x: 400, y: 64, z: 0 }; const m = boss("ender_dragon"); await run(25); p.location = { x: 100, y: 64, z: 0 }; m.applyDamage(50, { cause: "projectile", damagingEntity: p }); await run(3); ok(near(m.hp, 200 * Math.sqrt(700 / 750), 1), `a dragon hit before it was ready gets its health at that hit (${m.hp.toFixed(1)})`);
  for (let k = 0; k < 7; k++) { await run(11); m.applyDamage(50, {}); } await run(3); const before = m.hp; m.hp += 1; await run(3); const left = (b) => 750 * (b / 200) ** 2; ok(near(left(m.hp) - left(before), 750 / 200, 0.1), `an end crystal gives the same share back as in the game (${(left(m.hp) - left(before)).toFixed(2)} for 1 of 200)`); }
{ await start("mage", 50); const m = boss("breeze", { max: 30 }); L.growMob(m, [p]); await run(25); ok(m.health.effectiveMax === 62, "the Breeze grows like any other mob"); }

// ---- what the pages and scrolls say
const bolt = get("arcane_bolt"), text = (d, n) => Object.values(T.atLevel(d, n).tools)[0].text;
ok(/2\.5 hearts/.test(text(bolt, 10)) && /11 hearts/.test(text(bolt, 50)) && T.atLevel(bolt, 50).stats[0].value === "11 hearts", `Arcane Bolt's page at 50: ${text(bolt, 50)}`);
ok(T.grownText("Deals 2 hearts and heals you for 2 hearts. You lose half a heart, or it takes half a heart.", 4) === "Deals 8 hearts and heals you for 2 hearts. You lose half a heart, or it takes 2 hearts.", "only what mobs take grows");
ok(T.grownText("Needs a hit on you of 3 hearts or more.", 4).includes("3 hearts"), "what a skill waits for stays");
ok(all().filter((d) => d.minion).every((d) => T.atLevel(d, 50) === d), "a summon's page keeps its own numbers");
const lore = (id) => itemLore(`mcrpg:${id}`).join(" ").replace(/§./g, "");
ok(/Damage: 119 hearts/.test(lore("one_shot")), `One Shot's scroll says what it does at its own level: ${lore("one_shot").slice(0, 130)}`);
ok(/Damage at level 1\b/.test(lore("arcane_bolt")), "and which level that is");
ok(!errors.length, `no errors ${errors.slice(0, 3)}`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
