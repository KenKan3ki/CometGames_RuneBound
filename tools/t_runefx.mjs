// RunePunk particles: every moment of engine/fx_rune.js spawns files that exist, sets every variable they read, and stays small. Run: sh run_node.sh t_runefx.mjs
import { readdirSync, readFileSync } from "node:fs";
const R = await import("./s/engine/fx_rune.js"), RP = new URL("../../resource_pack", "file://" + process.env.RB_ITEMS + "/x").pathname.replace(/\/behavior_pack\/.*$/, "/resource_pack");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const files = {}; for (const f of readdirSync(RP + "/particles").filter((x) => x.startsWith("runepunk_"))) { const t = readFileSync(`${RP}/particles/${f}`, "utf8"), p = JSON.parse(t).particle_effect; files[p.description.identifier] = { t, p }; }
// these take a number and no formula: with a text Minecraft refuses the particle ("Expected Number", John's PS5 log, Dec 31). Every particle file of the add-on
const NUMBERS = new Set(["frames_per_second", "size_UV", "step_UV", "texture_width", "texture_height", "collision_drag", "coefficient_of_restitution", "collision_radius"]);
const texts = (o, at = "") => (o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => (NUMBERS.has(k) && ![v].flat().every(Number.isFinite) ? [`${at}/${k}`] : texts(v, `${at}/${k}`))) : []);
ok(texts({ uv: { frames_per_second: "variable.speed * 16" } }).length === 1, "the number check misses the mistake of Dec 31");
for (const f of readdirSync(RP + "/particles")) for (const k of texts(JSON.parse(readFileSync(`${RP}/particles/${f}`, "utf8")))) ok(false, `${f}: ${k} takes only a number`);
let got = [], people = [{ id: "a" }]; const dim = { getPlayers: () => people, spawnParticle(id, loc, m) { got.push([id, loc, m]); } }, L = { x: 1, y: 64, z: 2 }, to = { x: 5, y: 65, z: 2 }, X = { x: 1, y: 0, z: 0 }, used = new Set();
const calls = { carve: [L], draw: [L], shine: [L], wake: [L], run: [L], low: [L], goOut: [L], shatter: [L], feed: [L, to], thread: [L, to], fill: [L], full: [L], lift: [L, { mark: true }], push: [L, X], turn: [L], heat: [L, { glow: true }], lamp: [L], hold: [L], call: [L], guard: [L, { face: X }], wrong: [L] };
for (const name of Object.keys(R).filter((k) => typeof R[k] === "function" && k !== "inFront")) ok(calls[name], `${name} isn't tried here`);
const cost = {};
for (const [name, a] of Object.entries(calls)) for (const color of ["amethyst", "fire", [1, 0, 0], undefined]) {
  people = [{ id: `${name}${color}` }]; got = []; const o = typeof a.at(-1) === "object" && !("x" in a.at(-1)) ? a.at(-1) : {}, args = a.filter((x) => "x" in x); R[name](dim, ...args, { ...o, color, sign: "Guard" }); ok(got.length, `${name} shows nothing`); let n = 0;
  for (const [id, loc, m] of got) {
    used.add(id); const f = files[id]; ok(f, `${name}: no file for ${id}`); if (!f) continue; ok([loc.x, loc.y, loc.z].every(Number.isFinite), `${name}: a bad place`);
    for (const v of new Set([...f.t.matchAll(/variable\.([a-z_0-9]+)/g)].map((q) => q[1]))) if (!/^(particle_|emitter_|color$)/.test(v)) ok(Number.isFinite(m.v[`variable.${v}`]), `${name}: ${id} reads variable.${v}, not set`);
    const c = m.v["variable.color"]; ok(c && [c.red, c.green, c.blue].every((q) => q >= 0 && q <= 1), `${name}: a bad color`); n += /num_particles": (1|"variable.count")/.test(f.t) ? m.v["variable.count"] : 0;
  }
  cost[name] = n; ok(n <= 25, `${name} spawns ${n} at once`);
}
// "particles shouldn't always be active, imagine if theres 100s of them near": 100 machines that run, 4 seconds long
const { system } = await import("@minecraft/server"), { run: pass, newWorld } = await import("./runesim.mjs"), loops = ["run", "low", "thread", "lift", "push", "turn", "heat", "lamp", "wrong"], play = (name) => R[name](dim, ...calls[name].filter((x) => "x" in x), {});
for (const name of loops) { people = []; got = []; play(name); ok(!got.length, `${name} shows with nobody near`); }
newWorld(); people = [{ id: "crowd" }]; got = []; const from = system.currentTick; let calls_ = 0;
for (let t = 0; t < 80; t++) { if (t % 4 === 0) for (let k = 0; k < 100; k++) { const n = got.length; play(loops[k % loops.length]); if (got.length > n) calls_++; } await pass(1); }
const sec = (system.currentTick - from) / 20; ok(calls_ > 0 && calls_ <= R.ROOM * (sec + 1), `100 machines show ${calls_} times in ${sec} seconds`);
people = [{ id: "b" }]; got = []; play("run"); ok(got.length, "a second player has room of their own");
got = []; for (let k = 0; k < 30; k++) R.shatter(dim, L); ok(got.length === 120, "a moment that happens once always shows");
// the five that show on what the game has already (the rest wait for rune machines)
{ const { ItemStack } = await import("@minecraft/server"), { addPlayer, addMob } = await import("./runesim.mjs"), F = await import("./s/engine/fuel.js"), C = await import("./s/engine/charges.js"), { TRINKETS } = await import("./s/engine/relics.js"), { makeCtx } = await import("./s/engine/api.js"), I = await import("./s/engine/imbue.js"), { st } = await import("./s/engine/state.js");
  let skew = 0; const T0 = 1.8e12; Date.now = () => T0 + skew;
  const w = newWorld(), p = addPlayer("me"), seen = {}, was = w.dim.spawnParticle; w.players = [p]; w.dim.spawnParticle = (id, l, m) => { seen[id] = (seen[id] ?? 0) + 1; return was.call(w.dim, id, l, m); };
  const got_ = (id) => { const n = seen[`mcrpg:rp_${id}`] ?? 0; for (const k of Object.keys(seen)) delete seen[k]; return n; };
  p.inv[0] = new ItemStack(F.FULL); F.burn(p, 50); F.tickFuel(p); ok(!got_("gather"), "a crystal that got nothing back shows nothing"); skew += 130e3; F.tickFuel(p); ok(got_("gather") === 1, "Refined Amethyst that fills: motes"); F.tickFuel(p); ok(!got_("gather"), "and not all the time");
  const [id, t] = Object.entries(TRINKETS).find(([, q]) => q.charges && !q.quiet && q.mana && !q.kills && q.mana !== "life" && !q.ground); globalThis.__durable = { [id]: 1000 }; p.inv[1] = new ItemStack(id); C.spend(p, TRINKETS, id); C.tickCharges(p, TRINKETS); ok(!got_("full"), "a trinket that isn't full: nothing"); skew += C.ms(t) * 1.1; C.tickCharges(p, TRINKETS); ok(got_("full") === 1, `${t.name} full again: the star`); C.tickCharges(p, TRINKETS); ok(!got_("full"), "once");
  const mob = addMob("z", 2, 2), ctx = makeCtx(p, "other", { cls: "ranger" }).sure();
  ctx.apply(mob, { effects: [["slowness", 80, 6]] }, { x: 0, y: 0, z: 1 }, "nature"); ok(got_("hold") === 1, "held in place: the corners"); ctx.apply(mob, { effects: [["slowness", 80, 2]] }, { x: 0, y: 0, z: 1 }, "nature"); ok(!got_("hold"), "only slowed: no corners");
  st(p).imbue = { seal: "fire_seal", el: "fire", until: system.currentTick }; I.tickEnd(p, () => makeCtx(p, "other", { cls: "fighter" }).sure()); ok(got_("shards") === 1, "a seal that ends breaks"); }
for (const id of Object.keys(files)) ok(used.has(id), `${id} is never used`);
for (const [id, { p }] of Object.entries(files)) { const t = readFileSync(`${RP}/${p.description.basic_render_parameters.texture}.png`), u = p.components["minecraft:particle_appearance_billboard"].uv; ok(t.readUInt32BE(16) === u.texture_width && t.readUInt32BE(20) === u.texture_height, `${id}: its picture is ${t.readUInt32BE(16)}x${t.readUInt32BE(20)}`); }
console.log(fails ? `${fails} FAILED` : `all rune particles fine: ${Object.keys(files).length} files, ${Object.keys(calls).length} moments`); process.exit(fails ? 1 : 0);
