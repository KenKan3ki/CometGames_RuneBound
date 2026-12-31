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

// ---- the Warden
const warden = (hp = 500) => addMob(`w${system.currentTick}`, 0, 4, { type: "minecraft:warden", max: 500, hp, families: ["monster", "warden"] });
/** How many hits of 30 it takes, half a second apart and more. */
async function hits(m) { let n = 0; while (!m.dead && m.hp > 0 && n < 200) { m.applyDamage(30, { cause: "entityAttack", damagingEntity: p }); n++; await run(11); } return n; }
for (const [lvl, want] of [[1, 500], [10, 500], [11, 1000], [25, 1500], [35, 2000], [41, 2500], [50, 2500]]) {
  await start("mage", lvl); const m = warden(); L.growMob(m, [p]); await run(2); const n = await hits(m) * 30; ok(n <= want + 30 && n >= want - 150, `level ${lvl}: a Warden takes ${n} damage (${want})`); if (lvl === 50) ok(L.killXp(m) === 4000, "and still gives 4000 XP");
}
{ await start("mage", 50); const m = warden(); ok(m.hp === 500 && !m.fx?.health_boost && !m.fx?.strength, "its health bar and its hits stay the game's"); const boss = addMob("b", 0, 6, { type: "minecraft:wither", max: 600, families: ["monster", "wither"] }); L.growMob(boss, [p]); boss.applyDamage(100, { cause: "entityAttack", damagingEntity: p }); await run(3); ok(boss.hp === 500, "the Wither doesn't change"); }
{ await start("mage", 50); const m = warden(); L.growMob(m, [p]); await run(2); m.applyDamage(100, {}); await run(3); ok(near(m.hp, 480), `100 damage takes 20 of its 500 (${m.hp})`);
  // the chunk is left and comes back
  m.isValid = false; await run(12); m.isValid = true; m.applyDamage(100, {}); await run(12); const without = m.hp; world.__emit("entityLoad", { entity: m }); await run(1); m.applyDamage(100, {}); await run(3); ok(near(without, 380) && near(m.hp, 360), `it's as tough after a reload (${m.hp})`); }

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
