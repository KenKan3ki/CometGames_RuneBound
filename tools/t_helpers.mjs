// 0.38.0 Do the summons hit what they attack? The 8 summons, the hawk and the 13 risen, each against mobs that stand still, walk across,
// strafe, run away and fly; small, big and huge; alone and while the player hits the same mob; near and far.
// 0.66.0: the summons and the hawk fight by script (engine/helper_fight.js); the game only walks them, and only between mcrpg:engage and mcrpg:cease.
// The rest of what's here about the game's own attacks and shots is about the risen.
// Everything about a summon and its shot is read from its own entity file. How the game itself plays them is modelled here: it aims
// a shot once at where the target is, both straight and lifted by a fifth of the distance (we don't know which one Minecraft does, so a
// summon has to pass both), it checks a melee hit when the blow lands, and it protects a mob for 10 ticks after a hit.
// Run: sh run_node.sh t_helpers.mjs [-v]
import { readFileSync, readdirSync } from "node:fs";
import { addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { summon } = await import("./s/engine/summons.js"), { raise } = await import("./s/engine/necro.js"), { HELPERS } = await import("./s/engine/helper_stats.js"), { growMob } = await import("./s/engine/levels.js"), { forget } = await import("./s/engine/state.js"), C = await import("./s/engine/classes.js");
const { KINDS, PREY, __test: { fights } } = await import("./s/engine/helper_fight.js"), { BOLTS, __test: { bolts } } = await import("./s/engine/helper_bolts.js");
const REST = (await import("./s/engine/helper_hits.js")).__test;
const V = process.argv.includes("-v"), DIR = process.env.RB_ITEMS + "/../entities";
let bad = 0, good = 0; const ok = (c, m) => { if (c) { good++; if (V) console.log("ok  ", m); } else { bad++; console.log("FAIL", m); } };
// ---- the entity files ----
const FILES = {}; for (const f of readdirSync(DIR)) { const e = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8").replace(/^\s*\/\/.*$/gm, ""))["minecraft:entity"]; FILES[e.description.identifier] = e; }
// ---- 0.46.1: what can't hurt them (John: "The flying summons take fall damage, the hawk too"). Every one of them said deals_damage "no", but in a file whose
// format_version is older than 1.21.40 Minecraft only knows true and false there, and passed over the rest: they fell, and your own swings hurt them.
const RAW = {}; for (const f of readdirSync(DIR)) { const r = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8").replace(/^\s*\/\/.*$/gm, "")); RAW[r["minecraft:entity"].description.identifier] = r; }
const words = (r) => { const [a, b, c] = r.format_version.split(".").map(Number); return a * 1e6 + b * 1e3 + c >= 1021040; };   // may this file say "yes" and "no"?
/** Every damage_sensor it can wear: its own, and one a component group puts in its place. Each has to hold up alone. */
const sensors = (r) => [r["minecraft:entity"].components, ...Object.values(r["minecraft:entity"].component_groups ?? {})].map((c) => c["minecraft:damage_sensor"]).filter(Boolean).map((s) => [s.triggers].flat());
/** Does the game take this trigger as "no damage"? */
const stops = (r, t) => (words(r) ? t.deals_damage === "no" : t.deals_damage === false);
const safeFrom = (r, cause) => { const own = r["minecraft:entity"].components["minecraft:damage_sensor"]; return !!own && sensors(r).every((l) => l.some((t) => [cause, "all"].includes(t.cause) && !t.on_damage?.filters && stops(r, t))); };
const famOf = (e) => e.components["minecraft:type_family"]?.family ?? [], flies = (e) => [e.components, ...Object.values(e.component_groups ?? {})].some((c) => c["minecraft:can_fly"] || c["minecraft:navigation.fly"] || c["minecraft:navigation.hover"] || c["minecraft:movement.fly"] || c["minecraft:movement.hover"] || c["minecraft:movement.glide"]);
let helpers = 0;
for (const [id, r] of Object.entries(RAW)) {
  const e = r["minecraft:entity"], mine = famOf(e).some((f) => /^mcrpg_(minion|risen)$/.test(f)), bad = sensors(r).flat().filter((t) => "deals_damage" in t && (words(r) ? !["yes", "no", "no_but_side_effects_apply", "no_but_entity_effects_apply"].includes(t.deals_damage) : typeof t.deals_damage !== "boolean"));
  ok(!bad.length, `${id}: format ${r.format_version} doesn't know deals_damage ${bad.map((t) => JSON.stringify(t.deals_damage)).join(", ")}`);
  if (mine || flies(e)) { helpers++; ok(safeFrom(r, "fall"), `${id} takes no fall damage`); }
  if (mine) ok(sensors(r).every((l) => l.some((t) => stops(r, t) && JSON.stringify(t.on_damage ?? "").includes('"is_owner"'))), `${id} isn't hurt by its owner's own swings`);
  if (famOf(e).includes("spellbook_fx") || id === "mcrpg:fx_model") ok(safeFrom(r, "all"), `${id}: a spell's model can't be hurt`);
}
// ---- 0.48.1: what newer formats write another way. The Sky Manta (1.26.30) still had both old forms: Minecraft refuses such a file, so it never spawned.
const since = (r, v) => { const [a, b, c] = r.format_version.split(".").map(Number); return a * 1e6 + b * 1e3 + c >= v; };
for (const [id, r] of Object.entries(RAW)) for (const c of [r["minecraft:entity"].components, ...Object.values(r["minecraft:entity"].component_groups ?? {})]) {
  if (since(r, 1026010)) ok(!c["minecraft:pushable"], `${id}: format ${r.format_version} has pushable_by_entity and pushable_by_block, not pushable`);
  const h = c["minecraft:behavior.random_hover"]?.hover_height;
  if (h) ok(Array.isArray(h) !== since(r, 1026020), `${id}: format ${r.format_version} wants hover_height as ${since(r, 1026020) ? "{ min, max }" : "[min, max]"}`);
}
ok(helpers >= 21, `the 7 summons, the 13 risen and the hawk were all looked at (${helpers})`);
for (const id of ["mcrpg:spirit_wolf", "mcrpg:ember_imp"]) for (const c of ["fire", "fire_tick", "lava"]) ok(safeFrom(RAW[id], c), `${id} takes no damage from ${c}`);
FILES["minecraft:arrow"] = { components: { "minecraft:projectile": { power: 1.6, gravity: 0.05, inertia: 0.99, uncertainty_base: 16, uncertainty_multiplier: 4, on_hit: { impact_damage: { damage: 3 } } } }, component_groups: {} };
const all = (id) => Object.assign({}, FILES[id].components, ...Object.entries(FILES[id].component_groups ?? {}).filter(([k]) => /bound|fighting|hawk_tame|moving/.test(k)).map(([, v]) => v));
const box = (id) => { const c = FILES[id].components, b = c["minecraft:collision_box"], s = c["minecraft:scale"]?.value ?? 1; return { w: b.width * s, h: b.height * s }; };
// ---- bodies ----
const body = (e) => ({ center: { x: e.location.x, y: e.location.y + e.box.h / 2, z: e.location.z }, extent: { x: e.box.w / 2, y: e.box.h / 2, z: e.box.w / 2 } });
function dress(e, b, id) {
  e.box = b; e.mv = { x: 0, y: 0, z: 0 }; e.isOnGround = true;
  e.getAABB = () => body(e); e.getVelocity = () => ({ ...e.mv, y: e.isOnGround ? -0.078 : e.mv.y });
  const old = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:is_tamed" ? (e.owner ? {} : undefined) : old(n));
  return e;
}
/** A helper that fights by script: when it may attack, and for one that flies the push that script gives it. */
function live(e, id) {
  const old = e.triggerEvent.bind(e); e.on = false; e.triggerEvent = (n) => { if (n === "mcrpg:engage") e.on = true; if (n === "mcrpg:cease" || n === "mcrpg:orders_standby") e.on = false; old(n); };
  if (KINDS[id].fly) { e.getVelocity = () => ({ ...e.mv }); e.applyImpulse = (v) => { e.mv = { x: e.mv.x + v.x, y: e.mv.y + v.y, z: e.mv.z + v.z }; }; }
  return e;
}
/** What the game does with it: walks it right up to the mob with the tag (the imp to 8 blocks), or lets the push of a flying one run out. */
function carried(e, id, target) {
  const c = all(id), a = c["minecraft:behavior.delayed_attack"] ?? c["minecraft:behavior.ranged_attack"];
  return () => {
    if (!e.isValid || e.dead) return;
    if (KINDS[id].fly) { { e.location = { x: e.location.x + e.mv.x, y: Math.max(64, e.location.y + e.mv.y), z: e.location.z + e.mv.z }; e.mv = { x: e.mv.x * 0.91, y: e.mv.y * 0.91, z: e.mv.z * 0.91 }; } return; }
    if (!e.on || !a || !target.isValid || target.dead || !target.hasTag(PREY)) return;
    const to = sub(target.location, e.location), d = flat(to) || 1, stop = a.attack_radius ?? (box(id).w + target.box.w) / 2 + 0.05;
    if (d > stop) { const s = Math.min(c["minecraft:movement"].value * WALK * (a.speed_multiplier ?? 1), d - stop); e.location = { ...e.location, x: e.location.x + to.x / d * s, z: e.location.z + to.z / d * s }; }
  };
}
let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), len = (a) => Math.hypot(a.x, a.y, a.z), flat = (a) => Math.hypot(a.x, a.z);
const meets = (p, b, m) => Math.abs(p.x - b.center.x) <= b.extent.x + m && Math.abs(p.y - b.center.y) <= b.extent.y + m && Math.abs(p.z - b.center.z) <= b.extent.z + m;
// ---- a shot in the air, as the game flies it ----
let W, shots = [], stat;
function shoot(owner, id, target, arc) {
  const P = FILES[id].components["minecraft:projectile"], from = { x: owner.location.x, y: owner.location.y + owner.box.h * 0.85 - 0.1, z: owner.location.z };
  const to = sub({ x: target.location.x, y: target.location.y + target.box.h * (arc ? 1 / 3 : 0.85), z: target.location.z }, from); if (arc) to.y += flat(to) * 0.2;
  const l = len(to), un = 0.0075 * Math.max(0, P.uncertainty_base - 2 * P.uncertainty_multiplier), v = { x: (to.x / l + gauss() * un) * P.power, y: (to.y / l + gauss() * un) * P.power, z: (to.z / l + gauss() * un) * P.power };
  const s = launch(id, from); s.v = v; s.own = owner; stat.shots++; return s;
}
function launch(id, from) {
  const s = addMob("shot" + shots.length, from.x, from.z, { type: id, families: [] }); s.location = { ...from }; s.v = { x: 0, y: 0, z: 0 }; s.P = FILES[id].components["minecraft:projectile"]; s.age = 0; s.isShot = true;
  s.getComponent = (n) => (n === "minecraft:projectile" ? { get owner() { return s.own; }, set owner(o) { s.own = o; }, shoot(nv) { if (![nv.x, nv.y, nv.z].every(Number.isFinite)) throw new Error("bad velocity"); s.v = { ...nv }; } } : undefined);
  s.getVelocity = () => ({ ...s.v }); s.teleport = (at) => { s.location = { ...at }; }; s.getAABB = () => ({ center: s.location, extent: { x: 0.125, y: 0.125, z: 0.125 } });
  shots.push(s); world.__emit("entitySpawn", { entity: s, cause: "Spawned" }); return s;
}
function fly(s) {
  if (!s.isValid) return; s.age++;
  const d = len(s.v), n = Math.max(1, Math.ceil(d / 0.1));
  for (let k = 0; k < n; k++) {
    s.location = { x: s.location.x + s.v.x / n, y: s.location.y + s.v.y / n, z: s.location.z + s.v.z / n };
    const hit = W.entities.find((e) => e.isValid && !e.dead && e.box && e !== s.own && !e.isShot && meets(s.location, body(e), 0.2));
    if (hit) {
      const D = s.P.on_hit.impact_damage, at = { ...s.location }; s.isValid = false; (stat.hits[hit.name] ??= 0); stat.hits[hit.name]++; if (hit === stat.target) stat.last = system.currentTick;
      world.__emit("projectileHitEntity", { projectile: s, source: s.own, location: at, hitVector: { ...s.v }, getEntityHit: () => ({ entity: hit }) });
      hit.applyDamage(D.damage, { cause: "projectile", damagingEntity: s.own, damagingProjectile: s }); return;
    }
    if (s.location.y < 64) { const at = { ...s.location }; s.isValid = false; world.__emit("projectileHitBlock", { projectile: s, location: at, getBlockHit: () => ({ block: { location: at }, face: "Up" }) }); return; }
  }
  s.v = { x: s.v.x * s.P.inertia, y: s.v.y * s.P.inertia - s.P.gravity, z: s.v.z * s.P.inertia };
}
// ---- how the game makes a summon fight ----
const WALK = 0.43;   // blocks a tick for a movement value of 1
function brain(e, id, target, arc, hit) {
  if (KINDS[id]) return carried(e, id, target);
  const c = all(id), ranged = c["minecraft:behavior.ranged_attack"], boxy = c["minecraft:behavior.melee_box_attack"], slow = c["minecraft:behavior.delayed_attack"], plain = c["minecraft:behavior.melee_attack"], m = boxy ?? slow ?? plain;
  let next = 5, land;
  const gap = () => { const a = body(e), b = body(target); return { side: Math.max(0, Math.abs(a.center.x - b.center.x) - a.extent.x - b.extent.x, Math.abs(a.center.z - b.center.z) - a.extent.z - b.extent.z), up: Math.max(0, Math.abs(a.center.y - b.center.y) - a.extent.y - b.extent.y), d: flat(sub(a.center, b.center)) }; };
  const reaches = () => { const g = gap(); return boxy ? g.side <= (boxy.horizontal_reach ?? 0.8) && g.up <= 0 : g.d * g.d <= (box(id).w * (m.reach_multiplier ?? (slow ? 1.5 : 2))) ** 2 + target.box.w && g.up <= 1; };
  return () => {
    const now = system.currentTick; if (!target.isValid || target.dead) return;
    if (ranged) {
      if (next-- > 0 || len(sub(target.location, e.location)) > ranged.attack_radius + 0.5) return;
      if (!(ranged.speed_multiplier > 0)) return;   // the file must hold a value the game takes
      next = Math.round((ranged.attack_interval_min + ranged.attack_interval_max) * 10); shoot(e, c["minecraft:shooter"].def, target, arc); return;
    }
    // walk (or fly) up to it
    const to = sub(target.location, e.location), g = gap(), fly = !!c["minecraft:navigation.fly"], v = (fly ? c["minecraft:flying_speed"].value : c["minecraft:movement"].value) * WALK * (m.speed_multiplier ?? 1);
    if (g.side > 0.05) { const d = flat(to) || 1, s = Math.min(v, g.side); e.location = { ...e.location, x: e.location.x + to.x / d * s, z: e.location.z + to.z / d * s }; }
    if (fly && Math.abs(to.y) > 0.1) e.location = { ...e.location, y: e.location.y + Math.sign(to.y) * Math.min(v, Math.abs(to.y)) };
    const dmg = hit ?? c["minecraft:attack"].damage, strike = () => { if (reaches()) { world.__hit({ damagingEntity: e, hitEntity: target }); target.applyDamage(dmg, { cause: "entityAttack", damagingEntity: e }); } };
    if (land !== undefined && now >= land) { land = undefined; strike(); }
    if (next > 0) { next--; return; }
    if (!reaches()) return;
    if (slow) { next = Math.round(slow.attack_duration * 20); land = now + Math.round(slow.attack_duration * slow.hit_delay_pct * 20); } else { next = 20; strike(); }
  };
}
// ---- mobs and how they move ----
const MOBS = { zombie: [0.6, 1.9], silverfish: [0.4, 0.3], "baby zombie": [0.3, 0.95], ravager: [1.95, 2.2], "big slime": [2.04, 2.04], phantom: [0.9, 0.5, 4], ghast: [4, 4, 6], vex: [0.4, 0.8, 2.5] };
const zero = { x: 0, y: 0, z: 0 };
const MOVES = {
  still: () => zero,
  "walking across": (t) => ({ x: Math.floor(t / 80) % 2 ? -0.1 : 0.1, y: 0, z: 0 }),
  strafing: (t) => ({ x: 0.13 * Math.sign(Math.sin(t / 9)), y: 0, z: 0.05 * Math.sin(t / 31) }),
  "coming closer": (t, e, me) => { const d = sub(me.location, e.location), l = flat(d); return l < 1.2 + e.box.w / 2 ? zero : { x: d.x / l * 0.1, y: 0, z: d.z / l * 0.1 }; },
  "running round": (t) => ({ x: 0.2 * Math.cos(t / 14), y: 0, z: 0.2 * Math.sin(t / 14) }),
  "flying about": (t) => ({ x: 0.2 * Math.cos(t / 12), y: 0.07 * Math.sin(t / 7), z: 0.2 * Math.sin(t / 12) }),
};
const RISEN = Object.keys(FILES).filter((k) => /^mcrpg:risen_/.test(k)), CLASS = (id) => (id === "mcrpg:hawk" ? "ranger" : /risen/.test(id) ? "necromancer" : "summoner");
/** One fight of `ticks`. Returns what happened. */
async function fight(id, { mob = "zombie", move = "still", far = 8, arc = false, sword = 0, ticks = 400, friend, cow, wall } = {}) {
  W = newWorld({ wall: wall ?? 1e6 }); shots = []; await run(1);
  const p = addPlayer("me", -3, -3), cls = CLASS(id); W.players = [p]; forget("me"); dress(p, { w: 0.6, h: 1.8 });
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 5, xp: 0 } }); p.dp["mcrpg:started"] = true; C.setRes(p, cls, 1e6);
  const spawn = W.dim.spawnEntity; W.dim.spawnEntity = (type, l) => { if (BOLTS[type]) stat.shots++; return FILES[type]?.components["minecraft:projectile"] ? launch(type, l) : spawn(type, l); };
  let e; const at = { x: 0, y: 64, z: 0 };
  if (cls === "summoner") e = summon(p, id, at); else if (cls === "necromancer") e = raise(p, id, at); else { e = p.dimension.spawnEntity(id, at); e.owner = "me"; e.dp["mcrpg:owner"] = "me"; }
  dress(e, box(id)); if (KINDS[id]) live(e, id); if (e.getDynamicProperty("mcrpg:owner") !== "me") throw new Error("not mine");
  const flies = !!KINDS[id]?.fly; if (flies) e.location = { ...e.location, y: 65 };
  const [w, h, y = 0] = MOBS[mob], t = dress(addMob("target", 0, far, { max: 1e6, type: cow ? "minecraft:cow" : "minecraft:" + mob.replace(/.* /, ""), families: cow ? ["cow"] : ["monster"] }), { w, h });
  if (y) { t.location = { ...t.location, y: 64 + (all(id)["minecraft:behavior.ranged_attack"] || KINDS[id]?.bolt || flies ? y : 0) }; t.isOnGround = false; }
  let f; if (friend) { f = dress(friend === "player" ? p : addMob("friend", 0, Math.min(2, far / 2), { type: "mcrpg:stone_golem", families: ["mcrpg_minion"], owner: "me", max: 1e6 }), friend === "player" ? { w: 0.6, h: 1.8 } : { w: 1.6, h: 2.2 }); if (friend === "player") p.location = { x: 0, y: 64, z: Math.min(2, far / 2) }; }
  stat = { shots: 0, hits: {}, target: t };
  if (KINDS[id]) { const was = t.applyDamage.bind(t); t.applyDamage = (n, o) => { const r = was(n, o); if (r && o?.damagingEntity === e) stat.hits.target = (stat.hits.target ?? 0) + 1; return r; }; }
  const think = brain(e, id, t, arc), idle = cow || wall; const start = t.location; let hp0, byMe = 0, t0;
  await run(80); hp0 = t.hp; t0 = system.currentTick;   // it has arrived
  await run(ticks, (i) => {
    const mv = MOVES[move](i, t, e); t.mv = mv; t.location = { x: t.location.x + mv.x, y: Math.max(64, t.location.y + mv.y), z: t.location.z + mv.z };
    if (sword) p.location = { x: t.location.x - 3, y: 64, z: t.location.z - 3 };   // you go after the one you hit
    if (sword && i % sword === 0) { const was = t.hp; t.applyDamage(7, { cause: "entityAttack", damagingEntity: p }); byMe += was - t.hp; if (!all(id)["minecraft:behavior.ranged_attack"] && !KINDS[id]?.bolt) { const d = sub(t.location, e.location), l = flat(d) || 1, kb = mob === "ravager" ? 0.25 : 0.9; t.location = { ...t.location, x: t.location.x + d.x / l * kb, z: t.location.z + d.z / l * kb }; } }
    if (!idle) think(); for (const s of shots) fly(s);
  });
  REST.rest = true; for (let i = 0; i < 30; i++) await run(1, () => { for (const s of shots) fly(s); }); REST.rest = false;   // the shots in the air still land
  const left = shots.filter((s) => s.isValid).length + bolts.size, friendLost = f ? f.max - f.hp : 0;
  W.players = []; for (const x of W.entities) if (x !== t) x.isValid = false;
  const lost = hp0 - t.hp, mine = lost - byMe;   // what the summon took from it
  return { shots: stat.shots, hits: stat.hits.target ?? 0, friendHits: friendLost, took: mine, left, away: len(sub(t.location, start)) };
}
// ---- 0.47.0: one summon against one zombie (John: "a summon cant even beat a zombie in a 1v1"), at the start and each time the enemies grow (levels.js growMob) ----
// The zombie is Mojang's: 20 health, 3 damage a second, reach 0.8, speed 0.23, 8% less from every hit for its armor. It grows by the real growMob.
FILES["minecraft:zombie"] = { components: { "minecraft:collision_box": { width: 0.6, height: 1.9 }, "minecraft:movement": { value: 0.23 }, "minecraft:attack": { damage: 3 }, "minecraft:behavior.melee_box_attack": { speed_multiplier: 1, horizontal_reach: 0.8 } }, component_groups: {} };
const strength = (n, k) => { for (; k > 0; k--) n = n * 1.3 + 1; return n; };   // what Strength does to a hit in Bedrock
/** Returns the share of its health the summon has left (0: it lost), and how long it took. `up`: the player reaches this level when the summon already stands. */
async function duel(id, { lvl = 1, up, far = 8, make, hard = 1 } = {}) {
  W = newWorld({ wall: 1e6 }); shots = []; await run(1);
  const p = addPlayer("me", -3, -3), cls = CLASS(id), level = (n) => { p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: n, xp: 0 } }); }; W.players = [p]; forget("me"); dress(p, { w: 0.6, h: 1.8 });
  p.dp["mcrpg:class"] = cls; level(lvl); p.dp["mcrpg:started"] = true; C.setRes(p, cls, 1e6);
  const spawn = W.dim.spawnEntity; W.dim.spawnEntity = (type, l) => { if (FILES[type]?.components["minecraft:projectile"]) return launch(type, l); const e = spawn(type, l), h = FILES[type] && all(type)["minecraft:health"]?.max; if (h) { e.max = h; e.hp = h; } return e; };
  const at = { x: 0, y: 64, z: 0 }; let e;
  if (make) e = make(p, at); else if (cls === "summoner") e = summon(p, id, at); else if (cls === "necromancer") e = raise(p, id, at); else { e = p.dimension.spawnEntity(id, at); e.owner = "me"; e.dp["mcrpg:owner"] = "me"; }
  dress(e, box(id)); if (KINDS[id]) live(e, id); if (KINDS[id]?.fly) e.location = { ...e.location, y: 65 };
  if (up) { await run(5); level(up); await run(45); }
  const t = dress(addMob("target", 0, far, { max: 20, type: "minecraft:zombie", families: ["monster", "undead", "zombie"] }), MOBS.zombie.slice(0, 2).reduce((w, h) => ({ w, h })));
  const hurt = t.applyDamage.bind(t); t.applyDamage = (n, o) => hurt(n * 0.92, o);
  growMob(t, [p]); await run(80); t.hp = t.health.effectiveMax;
  stat = { shots: 0, hits: {}, target: t };
  const hit = strength(3, (t.fx.strength?.amplifier ?? -1) + 1) * hard, start = e.health.effectiveMax, full = e.hp, mine = brain(e, id, t, false), its = brain(t, "minecraft:zombie", e, false, hit);
  // the Ember Imp's fire: half a heart a second
  let burns = 0; t.setOnFire = (s) => { burns = Math.max(burns, s * 20); };
  let n = 0; const loud = all(id)["minecraft:behavior.melee_attack"]?.reach_multiplier === 0; let lit = false;
  for (; n < 1200 && !t.dead && !e.dead && e.isValid; n++) await run(1, () => {
    if (loud && (!e.isValid || t.dead)) return; if (loud) { const d = sub(t.location, e.location), l = flat(d); if (l > 1.2) e.location = { ...e.location, x: e.location.x + d.x / l * 0.13, z: e.location.z + d.z / l * 0.13 }; else if (!lit) { lit = true; world.__emit("dataDrivenEntityTrigger", { entity: e, eventId: "mcrpg:lit" }); } } else mine();
    if (e.isValid && !e.dead) its(); for (const s of shots) fly(s);
    if (burns > 0 && --burns % 20 === 0 && !t.dead) { t.hp = Math.max(0, t.hp - 1); if (!t.hp) t.die({ cause: "fireTick" }); } });
  await run(15);
  const r = { left: t.dead && !e.dead ? Math.max(0, e.hp) / start : 0, won: !!t.dead, max: start, full, time: n / 20, foe: t.health.effectiveMax, hit };
  W.players = []; for (const x of W.entities) x.isValid = false;
  return r;
}
const pct = (a, b) => Math.round(100 * a / Math.max(1, b));
const SHOOT = ["mcrpg:wisp", "mcrpg:ember_imp", "mcrpg:frost_sprite", "mcrpg:rune_sentinel", ...RISEN.filter((r) => all(r)["minecraft:behavior.ranged_attack"])];
const FIGHT = ["mcrpg:spirit_wolf", "mcrpg:stone_golem", "mcrpg:thorn_guardian", "mcrpg:spindle_spider", "mcrpg:storm_raven", "mcrpg:crystal_beetle", "mcrpg:frost_mammoth", "mcrpg:hawk", ...RISEN.filter((r) => !all(r)["minecraft:behavior.ranged_attack"] && r !== "mcrpg:risen_creeper")];
const short = (id) => id.replace("mcrpg:", "").replace(/_/g, " "), score = {};
const only = process.argv.slice(2).find((a) => a !== "-v");
for (const id of SHOOT.filter((x) => !only || x.includes(only))) {
  const c = all(id), dmg = HELPERS[id].hit, R = KINDS[id]?.sees ?? c["minecraft:behavior.ranged_attack"].attack_radius;
  let S = 0, H = 0;
  const cases = [];
  for (const mob of Object.keys(MOBS)) for (const move of MOBS[mob][2] ? ["flying about", "still"] : ["still", "walking across", "strafing", "coming closer", "running round"]) for (const far of [3, Math.round(R * 0.8)]) for (const arc of KINDS[id] ? [false] : [false, true]) cases.push({ mob, move, far, arc, ticks: 200 });
  for (const k of cases) { const r = await fight(id, k); S += r.shots; H += r.hits; ok(r.shots >= 2 && pct(r.hits, r.shots) >= 85, `${short(id)} on a ${k.mob} ${k.move}, ${k.far} blocks${k.arc ? ", lifted" : ""}: ${r.hits} of ${r.shots} shots hit`); ok(r.left === 0, `${short(id)}: no shot flies on for good (${r.left})`); }
  for (const friend of ["golem", "player"]) { const r = await fight(id, { far: 8, friend, ticks: 200 }); ok(r.friendHits === 0 && pct(r.hits, r.shots) >= 85, `${short(id)} shoots past a ${friend} in the way: ${r.hits} of ${r.shots} hit, ${r.friendHits} of the friend's health gone`); }
  // (0.75 for the summons: here the add-on hears of your hit a tick late, so a shot that lands on that very tick is lost. In the game it hears at once)
  const s = await fight(id, { far: 6, sword: 12 }); ok(s.took >= s.shots * dmg * (KINDS[id] ? 0.75 : 0.85), `${short(id)}: its shots count while you hit the same mob (${s.took} of ${s.shots * dmg})`); ok(s.took <= s.shots * dmg * 1.05, `${short(id)}: no shot counts twice (${s.took} of ${s.shots * dmg})`);
  score[short(id)] = `${pct(H, S)}% of its shots hit`;
}
for (const id of FIGHT.filter((x) => !only || x.includes(only))) {
  const c = all(id), dmg = HELPERS[id].hit, every = KINDS[id]?.every ?? 20; let sum = 0, n = 0;
  const one = async (k, least) => { const r = await fight(id, { far: 3, ...k }), most = 400 / every * dmg; sum += r.took / most; n++; ok(r.took >= most * least, `${short(id)} on a ${k.mob ?? "zombie"} ${k.move ?? "still"}${k.sword ? " that you hit too" : ""}: ${pct(r.took, most)}% of its hits land`); ok(r.took <= Math.max(most * (id === "mcrpg:spindle_spider" ? 1.4 : 1.12), most + dmg), `${short(id)} ${k.mob ?? "zombie"} ${k.move ?? "still"}: no more than its page says (${pct(r.took, most)}%)`); };
  for (const mob of Object.keys(MOBS)) for (const move of MOBS[mob][2] ? ["still", ...(id === "mcrpg:hawk" ? ["flying about"] : [])] : ["still", "walking across", "strafing", "coming closer"]) await one({ mob, move, sword: id === "mcrpg:hawk" ? 150 : 0 }, 0.75);
  await one({ sword: 12 }, 0.7); await one({ sword: 12, mob: "ravager", move: "strafing" }, 0.7); await one({ sword: 25, move: "walking across" }, 0.7);
  const cow = await fight(id, { cow: true, far: 1.5 }); ok(cow.took === 0, `${short(id)} leaves a cow alone (${cow.took})`);
  score[short(id)] = `${Math.round(100 * sum / n)}% of its hits land`;
}
if (!only || "wall".includes(only)) { const r = await fight("mcrpg:stone_golem", { wall: 1, far: 2.2 }); ok(r.took === 0, `the golem doesn't hit through a wall (${r.took})`); }
// the Risen Creeper blows up instead: what its bang takes from the mob it lit its fuse for
if (!only || "creeper".includes(only)) for (const mob of Object.keys(MOBS)) for (const move of ["still", "walking across", "coming closer"]) {   // a mob that keeps walking away for its 1.4 s fuse gets out, as with any creeper
  W = newWorld({ wall: 1e6 }); await run(1); const p = addPlayer("me", -8, -8); W.players = [p]; forget("me"); dress(p, { w: 0.6, h: 1.8 });
  p.dp["mcrpg:class"] = "necromancer"; p.dp["mcrpg:prog"] = JSON.stringify({ necromancer: { lvl: 5, xp: 0 } }); p.dp["mcrpg:started"] = true;
  const e = dress(raise(p, "mcrpg:risen_creeper", { x: 0, y: 64, z: 0 }), box("mcrpg:risen_creeper")), [w, h] = MOBS[mob], t = dress(addMob("target", 0, 2 + w / 2, { max: 100 }), { w, h });
  await run(2); world.__emit("dataDrivenEntityTrigger", { entity: e, eventId: "mcrpg:lit" });
  await run(45, (i) => { const mv = MOVES[move](i, t, e); t.location = { x: t.location.x + mv.x, y: 64, z: t.location.z + mv.z }; });
  ok(100 - t.hp >= 6, `risen creeper's bang on a ${mob} ${move}: ${100 - t.hp} health`);
}
// ---- 0.47.0: strong enough, and growing ----
if (!only || "growth".includes(only) || HELPERS[`mcrpg:${only}`]) {
  const G = await import("./s/engine/helper_growth.js"), H = await import("./s/engine/hits.js"), LV = [1, 11, 21, 31, 41], ALL = Object.keys(HELPERS), MANTA = "mcrpg:sky_manta", pc = (x) => `${Math.round(x * 100)}%`;
  ok(ALL.length === 27 && Object.entries(RAW).filter(([, r]) => famOf(r["minecraft:entity"]).some((f) => /^mcrpg_(minion|risen)$/.test(f))).every(([id]) => HELPERS[id]), `every summon, risen and the hawk has its numbers (${ALL.length})`);
  for (const id of ALL) {
    const h = HELPERS[id], c = all(id), sh = c["minecraft:shooter"]?.def, file = h.script ? 0 : sh ? FILES[sh].components["minecraft:projectile"].on_hit.impact_damage.damage : c["minecraft:attack"]?.damage ?? 0, big = FILES[id].component_groups["mcrpg:champion"]?.["minecraft:health"].max;
    ok(c["minecraft:health"].max === h.health && c["minecraft:health"].value === h.health && (h.script || file === (h.file ?? h.hit)), `${short(id)}: helper_stats.js says what its file says (${h.health}, ${h.hit})`);
    if (/risen/.test(id)) ok(big === 2 * h.health, `${short(id)}: a champion has double (${big})`);
    if (id === MANTA) continue;   // it doesn't fight
    const tank = /spindle|golem|guardian|mammoth|beetle|dragon/.test(id) || (KINDS[id]?.bolt && KINDS[id].fly), line = [];
    for (const lvl of LV) {
      const r = await duel(id, { lvl }), near = await duel(id, { lvl, far: 3 }), hard = await duel(id, { lvl, hard: 1.5 });
      line.push(pc(r.left));
      ok(r.won && r.left >= 0.35 && (tank || r.left <= 0.85), `${short(id)} at level ${lvl} beats a zombie of ${r.foe} health with about half its health left (${pc(r.left)} of ${r.max})`);
      ok(near.won && near.left >= 0.1, `${short(id)} at level ${lvl}, a zombie 3 blocks away: it still wins (${pc(near.left)})`);
      ok(hard.won && hard.left > 0, `${short(id)} at level ${lvl} against a zombie on Hard: it still wins (${pc(hard.left)})`);
      if (lvl > 1) { const up = await duel(id, { lvl: 1, up: lvl }); ok(up.max === r.max && up.full === r.full && up.won && (h.script || id === "mcrpg:spindle_spider" || Math.abs(up.left - r.left) < 0.02), `${short(id)} that stands when you reach level ${lvl} is as strong as a new one (${up.full} of ${up.max}, ${pc(up.left)})`); }
    }
    console.log(`   1v1 ${short(id)}: ${line.join(", ")} left at levels ${LV.join(", ")}`);
  }
  // runes, staffs and champions on top of it
  const one = async (lvl, make, wait = 5) => { W = newWorld({ wall: 1e6 }); await run(1); const p = addPlayer("me", -3, -3); W.players = [p]; forget("me"); const cls = make.cls; p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true; C.setRes(p, cls, 1e6);
    const spawn = W.dim.spawnEntity; W.dim.spawnEntity = (type, l) => { const e = spawn(type, l), h = HELPERS[type]?.health; if (h) { e.max = e.hp = h; e.triggerEvent = (n) => { if (n === "mcrpg:champion") e.max = e.hp = 2 * h; }; } return e; };
    const e = make.f(p); await run(wait); return { p, e, level: (n) => { p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: n, xp: 0 } }); } }; };
  const at = { x: 0, y: 64, z: 0 }, wolf = (staff, runes) => ({ cls: "summoner", f: (p) => summon(p, "mcrpg:spirit_wolf", at, staff, runes) }), risen = (runes, type = "mcrpg:risen_zombie") => ({ cls: "necromancer", f: (p) => raise(p, type, at, p.dimension, runes) }), mob = { id: "none" };
  const near = (a, b) => Math.abs(a - b) < 0.01;
  { const { e } = await one(1, wolf({ hearts: 4 })); ok(e.health.effectiveMax === 32 && e.hp === 32, `Golden Staff at level 1: 4 more hearts (${e.hp})`); }
  { const { e } = await one(21, wolf({ hearts: 4 })); ok(e.health.effectiveMax === 56 && e.hp === 56, `Golden Staff at level 21: still 4 more (${e.hp} of 56)`); }
  { const { e } = await one(21, wolf({}, { hp: 0.6, dmg: 0.6 })); ok(near(e.hp, 48 * 0.6) && near(H.helperMult(e, mob, "me") * 6, G.stronger(6, 2) * 0.6), `Pack at level 21: each starts with 60% health and hits for 60% (${e.hp})`); }
  { const { e } = await one(21, wolf({}, { more: 0.5 })); ok(e.health.effectiveMax === 72, `Lasting at level 21: half as much health again (${e.health.effectiveMax})`); }
  { const { e } = await one(21, risen({ champion: true })); ok(e.health.effectiveMax === 112 && e.hp === 112 && near(H.helperMult(e, mob, "me") * 5, 2 * G.stronger(5, 2)), `a champion at level 21: double of a Risen Zombie's 56 health and hits (${e.hp})`); }
  { const { e, level } = await one(1, wolf()); e.hp = 10; level(11); await run(45); ok(e.health.effectiveMax === 36 && e.hp === 22, `a hurt wolf gets the 6 hearts it grew by, not a full heal (${e.hp} of ${e.health.effectiveMax})`); level(1); await run(45); ok(e.health.effectiveMax === 24, `and follows your level down too (${e.health.effectiveMax})`); }
  { const { p, e } = await one(41, wolf()); const before = JSON.stringify(e.fx.strength ?? null); e.addEffect("strength", 200, { amplifier: 1 }); ok(before === "null", "growth isn't the Strength effect, so Bolster's still counts"); ok(p.isValid && near(H.helperMult(e, mob, "me") * 6, G.stronger(6, 4)), "level 41: 4 levels of Strength on its bite"); }
  // one from before 0.47.0, with the Golden Staff's hearts
  { const { e } = await one(21, { cls: "summoner", f: (p) => { const e = summon(p, "mcrpg:spirit_wolf", at, { hearts: 4 }); return e; } }); delete e.dp["mcrpg:stage"]; delete e.dp["mcrpg:health"]; e.fx.health_boost.amplifier = 1; e.hp = 20; await run(45); ok(e.health.effectiveMax === 56 && e.hp > 50, `a wolf called in 0.46.1 grows too (${e.hp} of ${e.health.effectiveMax})`); }
  ok(near(H.helperMult({ typeId: "minecraft:wolf", getDynamicProperty: () => undefined }, mob, "me"), 1), "a vanilla pet hits as always");
  // 0.52.0 the hawk: tamed at level 21, one your world already had, and a wild one
  { const HK = await import("./s/engine/hawk.js"), own = HELPERS["mcrpg:hawk"], wild = FILES["mcrpg:hawk"].component_groups["mcrpg:hawk_wild"];
    ok(wild["minecraft:health"].max === 10 && wild["minecraft:attack"].damage === 3 && FILES["mcrpg:hawk"].components["minecraft:health"].max === 10, "a wild hawk is as weak as before");
    const hawk = (max, tame, hp = max) => ({ cls: "ranger", f: (p) => { const e = p.dimension.spawnEntity("mcrpg:hawk", at); e.triggerEvent = () => {}; e.max = max; e.hp = hp; if (tame) { e.owner = "me"; e.dp["mcrpg:owner"] = "me"; } return dress(e, box("mcrpg:hawk")); } });
    { const { p, e } = await one(21, hawk(10)), { ItemStack } = await import("./strict.mjs"); HK.onFeedHawk({ player: p, target: e, itemStack: new ItemStack("minecraft:rabbit") }); e.owner = "me"; e.max = e.hp = own.health; await run(30);
      ok(e.dp["mcrpg:owner"] === "me" && e.health.effectiveMax === 2 * own.health && e.hp === 2 * own.health && near(H.helperMult(e, mob, "me") * own.hit, G.stronger(own.hit, 2)), `a hawk tamed at level 21 is grown at once (${e.hp} of ${e.health.effectiveMax})`); }
    for (const max of [16, own.health]) { const { e, level } = await one(21, hawk(max, true, 5)); await run(45); ok(e.health.effectiveMax === 2 * own.health && e.hp === 2 * own.health, `a hawk from before 0.52.0 that kept ${max} health grows too (${e.hp} of ${e.health.effectiveMax})`);
      e.hp = 10; level(31); await run(45); ok(e.health.effectiveMax === 2.5 * own.health + 2 && e.hp === 26, `and at level 31 it gets what it grew by (${e.hp} of ${e.health.effectiveMax})`); }
    { const { e } = await one(41, hawk(10)); await run(45); ok(e.health.effectiveMax === 10 && H.helperMult(e, mob, "me") === 1, "a wild hawk near a Ranger doesn't grow"); } }
  // the Grimoire says how strong it is now
  { const T = await import("./s/engine/page_text.js"), R = await import("./s/engine/registry.js"), { p, level } = await one(1, wolf()); const say = (id) => T.helperLine(p, R.get(id));
    ok(say("summon_wolf") === "§5At your level:§r 12 hearts, 3 hearts a hit. Grows again at level 11, like the enemies.", `the wolf's page at level 1: ${say("summon_wolf")}`);
    level(45); ok(say("summon_wolf").includes("36 hearts") && say("summon_wolf").includes("Fully grown"), `and at level 45: ${say("summon_wolf")}`); ok(say("call_hawk").startsWith("§5At your level:§r your hawk has 14 hearts, 2.5 hearts a hit."), `the hawk's: ${say("call_hawk")}`); ok(say("command") === undefined, "other skills say nothing of it"); }
  W.players = [];
}
// ---- 0.48.0: what John's six do beside hitting (engine/beasts.js) ----
if (!only || "beasts".includes(only)) {
  const BE = await import("./s/engine/beasts.js"), { minionsOf, release, summon: callIt } = await import("./s/engine/summons.js"), { setParty } = await import("./s/engine/party.js"), O = await import("./s/engine/orders.js"), EL = await import("./s/engine/elements.js");
  let p; const world1 = async (o = {}) => { for (const x of W?.entities ?? []) x.isValid = false; W = newWorld({ wall: o.wall ?? 1e6 }); shots = []; await run(1); p = addPlayer("me", 0, -20); W.players = [p]; forget("me"); dress(p, { w: 0.6, h: 1.8 }); p.dp["mcrpg:class"] = "summoner"; p.dp["mcrpg:prog"] = JSON.stringify({ summoner: { lvl: o.lvl ?? 1, xp: 0 } }); p.dp["mcrpg:started"] = true; p.playSound = () => {}; C.setRes(p, "summoner", 1e6);
    const spawn = W.dim.spawnEntity; W.dim.spawnEntity = (type, l) => { const e = spawn(type, l), h = HELPERS[type]?.health; if (h) { e.max = e.hp = h; dress(e, box(type)); e.told = []; e.triggerEvent = (n) => { ok(!!FILES[type].events[n] || n === "mcrpg:mortal", `${short(type)} knows the event ${n}`); e.told.push(n); }; } return e; }; };
  const call = (n, at = { x: 0, y: 64, z: 0 }) => callIt(p, "mcrpg:" + n, at), zomb = (n, x, z, o = {}) => dress(addMob(n, x, z, { max: 1000, type: "minecraft:zombie", families: ["monster", "undead", "zombie"], ...o }), { w: o.w ?? 0.6, h: o.h ?? 1.9 });
  const pushes = (n) => W.log.filter((l) => l[1] === n && l[2] === "kb"), fxOf = (n, id) => W.log.some((l) => l[1] === n && l[2] === "fx" && l[3] === id);
  // Spindle Spider
  await world1(); { const e = call("spindle_spider"), z = zomb("z", 0, 7), c = zomb("cow", 1, 6, { type: "minecraft:cow", families: ["cow"] }); await run(110);
    ok(z.max - z.hp === 6 && pushes("z").length >= 2 && pushes("z").every((l) => l[4] < -0.5), `the spider's thread takes 3 hearts and pulls it in (${(z.max - z.hp) / 2}, ${pushes("z").map((l) => l[4])})`); ok(e.played?.includes("animation.mcrpg.spindle_spider.attack"), "with its own clip"); ok(c.hp === c.max && !pushes("cow").length, "not the cow");
    const n = pushes("z").length; await run(80); ok(pushes("z").length > n, "and again 4 seconds later"); O.setOrder(p, "standby", [e]); const m = pushes("z").length; await run(120); ok(pushes("z").length === m, "not on standby"); }
  await world1(); { call("spindle_spider"); const z = zomb("z", 0, 12), b = zomb("b", 0, 6, { type: "minecraft:warden", families: ["monster", "warden"] }); await run(160); ok(z.hp === z.max && !pushes("b").length, "nothing 12 blocks away, and no pulling a Warden"); }
  await world1({ wall: 3 }); { call("spindle_spider"); const z = zomb("z", 0, 6); await run(160); ok(z.hp === z.max, "not through a wall"); }
  // against players
  for (const [party, want] of [[false, true], [true, false]]) { await world1(); setParty(p, party); const r = dress(addPlayer("rival", 0, 6), { w: 0.6, h: 1.8 }); W.players = [p, r]; const e = call("spindle_spider"); await run(70); const L0 = W.log.length; p.applyDamage(1, { cause: "entityAttack", damagingEntity: r }); await run(60); const got = W.log.slice(L0).some((l) => l[1] === "rival" && l[2] === "dmg"); ok(got === want, `the spider on a player who hit you, ${party ? "in" : "outside"} your party: ${got ? "goes for them" : "leaves them"}`); }
  // Crystal Beetle
  await world1(); { const e = call("crystal_beetle"), zs = [zomb("a", 0, 6), zomb("b", 5, 0), zomb("c", -4, -4)], cow = zomb("cow", 2, 2, { type: "minecraft:cow", families: ["cow"] }), far = zomb("far", 0, 12); await run(120);
    ok(zs.every((z) => z.max - z.hp === 1 && z.last?.damagingEntity === e), `the beetle's flare touches every monster within 8 blocks, so they turn on it (${zs.map((z) => z.max - z.hp)})`); ok(cow.hp === cow.max && far.hp === far.max, "not the cow, and not one 12 blocks away"); ok(e.told.includes("mcrpg:flare_on") && e.told.includes("mcrpg:flare_off"), "its shell opens and closes");
    const a = zs[0], h = a.hp; await run(20); e.applyDamage(3, { cause: "entityAttack", damagingEntity: a }); await run(3); ok(h - a.hp === 2, `what hits it loses a heart (${(h - a.hp) / 2})`); const q = zomb("q", 0, 9), hq = q.hp; e.applyDamage(3, { cause: "projectile", damagingEntity: q }); await run(3); ok(q.hp === hq, "an arrow from afar doesn't get hurt back"); }
  // Frost Mammoth
  await world1({ lvl: 41 }); { const e = call("frost_mammoth"), z = zomb("z", 0, 2), near = zomb("near", 3, 0), far = zomb("far", 0, 7), cow = zomb("cow", -2, 1, { type: "minecraft:cow", families: ["cow"] }), wolf = dress(addMob("mine", 1, 2, { type: "mcrpg:spirit_wolf", families: ["mcrpg_minion"], owner: "me", max: 100 }), { w: 0.6, h: 0.9 }); await run(70); z.applyDamage(10, { cause: "entityAttack", damagingEntity: e }); await run(4);
    ok(near.hp < near.max && Math.abs((near.max - near.hp) - (z.max - z.hp)) < 0.1, `the mammoth's stomp hits everything within 4 blocks as hard as its target (${(z.max - z.hp).toFixed(1)}, ${(near.max - near.hp).toFixed(1)})`); ok(fxOf("z", "slowness") && fxOf("near", "slowness"), "and holds them"); ok(far.hp === far.max && cow.hp === cow.max && wolf.hp === wolf.max, "not one 7 blocks away, no cow, no summon of yours"); }
  // Storm Raven
  await world1(); { const e = call("storm_raven"), z = zomb("z", 0, 1.5), y = zomb("y", 2, 2); z.isInWater = true; y.isInWater = true; await run(70); const h = y.hp; z.applyDamage(8, { cause: "entityAttack", damagingEntity: e }); await run(3); ok(z.max - z.hp >= 8 && y.hp < h, `the raven Shocks a wet mob and the bolt jumps to another wet one (${h - y.hp})`); }
  // Spirit Dragon
  await world1({ lvl: 1 }); { const e = call("spirit_dragon"), a = zomb("a", 0, 5), b = zomb("b", 0.3, 7.5), side = zomb("side", 5, 3), back = zomb("back", 0, -6), cow = zomb("cow", 0, 6.2, { type: "minecraft:cow", families: ["cow"] }); await run(60);
    let t0 = 0; await run(100, (i) => { if (!t0 && a.hp < a.max) t0 = i; }); const lost = a.max - a.hp; ok(lost >= 20 && lost <= 28 && b.max - b.hp >= 20, `the dragon's breath: 3 seconds, 4 hearts a second, for all in its line (${lost / 2}, ${(b.max - b.hp) / 2} hearts)`); ok(side.hp === side.max && back.hp === back.max && cow.hp === cow.max, "not beside it, not behind it, no cow"); ok(e.told.filter((x) => /breathe/.test(x)).slice(0, 2).join() === "mcrpg:breathe_on,mcrpg:breathe_off", `John's breath clip goes on and off (${e.told.filter((x) => /breathe/.test(x))})`);
    O.setOrder(p, "standby", [e]); await run(20); const h = a.hp; await run(150); ok(a.hp === h, "on standby it holds its breath"); }
  // Sky Manta
  const seat = (e) => { const riders = []; const old = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:rideable" ? { getRiders: () => riders, ejectRider: (r) => { riders.splice(riders.indexOf(r), 1); } } : old(n)); return riders; };
  const falls = (n) => W.log.filter((l) => l[1] === n && l[2] === "fx" && l[3] === "slow_falling").length;
  await world1(); { const e = call("sky_manta"), z = zomb("z", 0, 2), riders = seat(e); p.isOnGround = false; await run(100); ok(z.hp === z.max, "the manta fights nobody"); riders.push(p); await run(6000); ok(e.isValid && minionsOf(p).length === 1, "after five minutes it still carries you (0.70.0)"); release(p, e.id); await run(2); ok(!e.isValid && !minionsOf(p).length, "sent away, it leaves");
    const n = falls("me"); await run(2000); ok(falls("me") >= n + 98, `and you float down for as long as you fall (${falls("me") - n} refills in 100 seconds)`); p.isOnGround = true; await run(25); const m = falls("me"); await run(200); ok(falls("me") === m, "until you land"); p.isOnGround = false; }
  await world1(); { const e = call("sky_manta"), riders = seat(e); await run(40); p.isOnGround = false; riders.push(p); await run(40); ok(falls("me") >= 1, "riding: the first second after you get off is soft too"); riders.length = 0; const n = falls("me"); await run(65); ok(falls("me") >= n + 3, "getting off in the air: you float down"); riders.push(p); await run(40); const n2 = falls("me"); release(p, e.id); await run(65); ok(!e.isValid && falls("me") >= n2 + 3, "sent away under you: you float down"); }
  await world1(); { const e = call("sky_manta"), riders = seat(e), r = addPlayer("rival", 2, 2); W.players = [p, r]; await run(30); riders.push(r); await run(25); ok(!riders.length, "a player outside your party doesn't fly off on it"); setParty(p, true); riders.push(r); await run(25); ok(riders.length === 1, "one in your party may"); }
  await world1(); { const e = call("sky_manta"), { ItemStack } = await import("./strict.mjs"); const tap = async (item, sneak) => { p.isSneaking = sneak; const ev = { player: p, target: e, itemStack: item && new ItemStack(item), cancel: false }; world.__emit("before_playerInteractWithEntity", ev); await run(12); return ev.cancel; };
    ok(!(await tap(undefined, false)) && e.isValid, "a tap with an empty hand gets you on, it doesn't send it away"); ok(!(await tap("mcrpg:summoning_staff", false)) && e.isValid, "with the staff too"); ok(await tap("mcrpg:summoning_staff", true) && O.orderOf(p) === "hit", "crouch and tap with something: the mode"); ok(await tap(undefined, true) && !e.isValid, "crouch and tap with an empty hand: away"); }
  { const c = FILES["mcrpg:sky_manta"].components, g = FILES["mcrpg:sky_manta"].component_groups, R = c["minecraft:rideable"], ev = FILES["mcrpg:sky_manta"].events; ok(R.seats.position[1] === 0.6 && R.crouching_skip_interact && ev[R.on_rider_enter_event] && ev[R.on_rider_exit_event] && c["minecraft:free_camera_controlled"] && c["minecraft:vertical_movement_action"] && c["minecraft:behavior.player_ride_tamed"] && c["minecraft:physics"].has_gravity === false && c["minecraft:can_fly"] && RAW["mcrpg:sky_manta"].format_version === "1.26.30", "the manta is ridden the way Mojang's Happy Ghast is"); ok(g["mcrpg:ridden"]["minecraft:flying_speed"].value > 0.016, "and faster"); }
  W.players = []; for (const x of W.entities) x.isValid = false;
}
{ const l = problems(); ok(!l.length, `nothing here that Minecraft would refuse ${l.join("; ")}`); }
console.log("   " + Object.entries(score).map(([k, v]) => `${k}: ${v}`).join("\n   "));
console.log(`${good} checks passed, ${bad} FAILED`); process.exit(bad ? 1 : 0);
