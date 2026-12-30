// Plays the same made-up game on any version of the scripts and writes down everything the add-on DOES (saved data, items,
// messages, screens, damage, particles, sounds...), so a cleanup can be proved to change nothing:
//   sh replay.sh <scripts folder> <out file> [seed]     then compare the two out files (diff)
// It also counts what the scripts ask the game for (reads), which is where script time goes: printed at the end.
// Every class plays with every one of its skills, its runes, all seals, armor sets, trinkets, bows, minions, risen, screens
// pressed at random, deaths, respawns and class swaps. Random numbers are seeded, so one extra or missing random call shows.
import { writeFileSync } from "fs";
import { answers } from "@minecraft/server-ui";
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
const [out, seedArg = "1"] = process.argv.slice(2);
let seed = Number(seedArg) * 7919; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // the scenario's own dice
const pick = (a) => a[Math.floor(rnd() * a.length)];
Date.now = () => 1700000000000 + system.currentTick * 50;
const trace = [], reads = {}; let quiet = false;
const show = (v) => { try { return JSON.stringify(v, (k, x) => (x && typeof x === "object" && x.constructor && x.constructor.name === "ItemStack" ? { item: x.typeId, n: x.amount, dp: x.dp, lore: x.lore } : x?.id && x.typeId ? `<${x.id}>` : typeof x === "number" ? Math.round(x * 1e6) / 1e6 : typeof x === "function" ? "fn" : x)); } catch { return "?"; } };
const wrote = (...a) => { if (!quiet) trace.push(`${system.currentTick} ${a.map((x) => (typeof x === "string" ? x : show(x))).join(" ")}`); };
const read = (k) => { if (!quiet) reads[k] = (reads[k] ?? 0) + 1; };
const warn = console.warn; console.warn = (t) => wrote("WARN", String(t));

// ---- event and timer registration, in order
const order = []; const subs = {};
const events = (kind) => new Proxy({}, { get: (_, name) => ({ subscribe: (fn, o) => { order.push(`${kind}.${String(name)} ${show(o) ?? ""}`); (subs[`${kind}.${String(name)}`] ??= []).push([fn, o]); return fn; } }) });
const simAfter = world.afterEvents, simBefore = world.beforeEvents;
const both = (kind, sim) => new Proxy({}, { get: (_, name) => ({ subscribe: (fn, o) => { events(kind)[name].subscribe(fn, o); sim[name].subscribe(fn, o); return fn; } }) });
world.afterEvents = both("after", simAfter); world.beforeEvents = both("before", simBefore);
system.beforeEvents = events("system"); const interval = system.runInterval.bind(system);
system.runInterval = (fn, t) => { if (!started) order.push(`every ${t}`); return interval(fn, t); };
let started = false;
const fire = (name, ev) => { for (const [fn, o] of subs[name] ?? []) { if (o?.entityTypes && !o.entityTypes.includes(ev.entity?.typeId)) continue; try { fn(ev); } catch (e) { wrote("THROWN", name, String(e)); } } return ev; };
await import("./s/main.js"); started = true;
const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), REG = await import("./s/engine/registry.js"), CFG = await import("./s/engine/config.js");
const { RECIPES } = await import("./s/engine/recipes.js"); void RECIPES;
trace.push("ORDER", ...order.sort((a, b) => (a.split(" ")[0] < b.split(" ")[0] ? -1 : a.split(" ")[0] > b.split(" ")[0] ? 1 : 0)));   // grouped by event: only the order within one event matters
const table = []; for (const [fn] of subs["system.startup"] ?? []) fn({ blockComponentRegistry: { registerCustomComponent: (id, c) => table.push([id, c]) }, itemComponentRegistry: { registerCustomComponent: (id) => table.push([id]) } });
trace.push(show(table.map(([id]) => id)));

// ---- a player and mobs whose every call is written down or counted
const WRITES = new Set(["setDynamicProperty", "addEffect", "removeEffect", "applyDamage", "applyKnockback", "teleport", "setOnFire", "extinguishFire", "remove", "triggerEvent", "playSound", "sendMessage", "addTag", "setProperty", "startItemCooldown", "runCommand"]);
const COUNTED = new Set(["getDynamicProperty", "getComponent", "getEffect", "getViewDirection", "getHeadLocation", "getRotation", "getGameMode", "matches", "hasTag"]);
function watch(e) {
  for (const k of WRITES) { const f = e[k]; if (typeof f === "function" || k === "startItemCooldown" || k === "setProperty") e[k] = (...a) => { wrote(e.name ?? e.id, k, ...a); return f?.apply(e, a); }; }
  for (const k of COUNTED) { const f = e[k]; if (typeof f === "function") e[k] = (...a) => { read(k); return f.apply(e, a); }; }
  return e;
}
function watchDim(d) {
  for (const k of ["spawnParticle", "playSound", "runCommand", "spawnItem"]) { const f = d[k]; d[k] = (...a) => { wrote("dim", k, ...a.map((x) => (x?.v ? x.v : x))); return f?.apply(d, a); }; }
  for (const k of ["getEntities", "getPlayers", "getBlock", "getBlockFromRay", "getEntitiesFromRay"]) { const f = d[k]; d[k] = (...a) => { read(k); return f.apply(d, a); }; }
  const spawn = d.spawnEntity; d.spawnEntity = (t, at) => { const e = spawn(t, at); wrote("dim", "spawnEntity", t, at); return watch(e); };
}
for (const k of ["getDynamicProperty", "getLore"]) { const f = ItemStack.prototype[k]; ItemStack.prototype[k] = function (...a) { read(`item.${k}`); return f.apply(this, a); }; }
for (const k of ["setDynamicProperty", "setLore"]) { const f = ItemStack.prototype[k]; ItemStack.prototype[k] = function (...a) { wrote("item", this.typeId, k, ...a); return f.apply(this, a); }; }

const clone = ItemStack.prototype.clone; ItemStack.prototype.clone = function () { const c = clone.call(this); c.maxAmount = this.maxAmount; return c; };   // the mock doesn't know every weapon's name
let P;   // the player of this round
function newPlayer(name, x) {
  const p = addPlayer(name, x, 0); watch(p);
  const inv = p.getComponent("minecraft:inventory").container, eq = p.getComponent("minecraft:equippable"), base = p.getComponent;
  const inv2 = { size: 36, getItem: (i) => { read("inv.getItem"); return inv.getItem(i); }, setItem: (i, s) => { wrote(name, "setItem", i, s); inv.setItem(i, s); }, addItem: (s) => { wrote(name, "addItem", s); return inv.addItem(s); } };
  const eq2 = { getEquipment: (s) => { read("getEquipment"); return eq.getEquipment(s); }, setEquipment: (s, i) => { wrote(name, "setEquipment", s, i); return eq.setEquipment(s, i); } };
  p.getComponent = (n) => (n === "minecraft:inventory" ? (read("getComponent"), { container: inv2 }) : n === "minecraft:equippable" ? (read("getComponent"), eq2) : base(n));
  const screen = p.onScreenDisplay; p.onScreenDisplay = { setActionBar: (t) => { wrote(name, "bar", t); screen.setActionBar(t); }, setTitle: (t, o) => wrote(name, "title", t, o) };
  p.getSpawnPoint = () => ({ x: 40, y: 64, z: -20, dimension: p.dimension });
  p.runCommand = (c) => wrote(name, "command", c);
  return p;
}
// Screens: look at the whole form, then press something random (a few presses a visit).
// NO_MENUS=1: every screen is closed at once and not written down, for versions whose screens differ (0.24.1).
let presses = 0;
answers.shift = () => (form) => { if (process.env.NO_MENUS) return null; wrote("FORM", form.t, form.bd, form.b); if (presses-- <= 0) return null; const live = form.b.map((b, i) => [b, i]).filter(([b]) => !b[0].startsWith(CFG.BOOK_UI.empty) && !b[0].includes(CFG.BOOK_UI.still)); return live.length ? pick(live)[1] : null; };

const defs = REG.all(), runes = defs.filter((d) => d.type === "rune"), seals = defs.filter((d) => d.type === "seal");
const WEAPON = { mage: Object.keys(CFG.WANDS), fighter: ["minecraft:iron_sword", "minecraft:diamond_sword", ...Object.keys(CFG.RELICS).filter((k) => CFG.RELICS[k].tool === "sword")], vanguard: ["minecraft:mace"], barbarian: ["minecraft:iron_axe", "minecraft:netherite_axe"],
  ranger: ["minecraft:bow", "minecraft:crossbow"], rogue: ["mcrpg:dagger", "mcrpg:netherite_dagger", "mcrpg:umbral_chakram"], cleric: Object.keys(CFG.SCEPTRES), bard: Object.keys(CFG.INSTRUMENTS), summoner: Object.keys(CFG.STAVES), necromancer: Object.keys(CFG.SCYTHES) };
const SETS = { fighter: "duelist", vanguard: "bulwark", barbarian: "berserker", rogue: "nightblade", ranger: "falconer", mage: "runecaster", cleric: "lightbearer", bard: "minstrel", summoner: "binder", necromancer: "gravecaller" };
const PIECES = [["Head", "helmet"], ["Chest", "chestplate"], ["Legs", "leggings"], ["Feet", "boots"]];
const TRINKETS = ["blood_chalice", "ember_lantern", "evoker_signet", "frostheart", "raven_feather", "star_compass", "storm_jar", "jack_bomb", "plague_vial", "tide_pearl", "magpie_hook", "echo_bell", "vine_hook", "ender_anchor", "saints_knucklebone"].map((x) => `mcrpg:${x}`);
/** A block, always at the same place. The Arcane Table is a chest with 52 slots. */
const box = Array(52).fill(undefined), container = { size: 52, getItem: (i) => box[i]?.clone(), setItem: (i, s) => { box[i] = s?.clone(); } };
const blockOf = (typeId) => ({ typeId, isValid: true, dimension: W.dim, location: { x: 2, y: 64, z: 2 }, isAir: false, isLiquid: false, permutation: { type: { id: typeId }, getState() {} }, getComponent: (n) => (typeId === "mcrpg:arcane_table" && n === "minecraft:inventory" ? { container } : undefined), center: () => ({ x: 2.5, y: 64.5, z: 2.5 }) });
const fires = (type, extra) => fire(`after.${type}`, extra);

function arm(p, cls, round) {
  const type = WEAPON[cls][(Math.floor(round / classes.length) + Number(seedArg)) % WEAPON[cls].length], stack = Object.assign(new ItemStack(type), { maxAmount: 1 }), data = G.readGear(stack, "hand");
  const mine = defs.filter((d) => d.type === "spell" && d.cls === cls);
  for (const list of Object.values(data.binds)) for (let i = 0; i < list.length; i += 2) { if (rnd() < 0.3) continue; list[i] = rnd() < 0.6 ? pick(runes).id : null; if (i + 1 < list.length) list[i + 1] = pick(mine).id; }
  for (let i = 0; i < data.seals.length; i++) data.seals[i] = i === 0 ? pick(seals.filter((s) => s.imbue)).id : "soulbound";
  G.writeGear(stack, data); p.inv[0] = stack;
  const full = round % 3 !== 1;
  PIECES.forEach(([slot, piece], k) => { if (!full && k === 2) { p.eq[slot] = undefined; return; }
    const a = new ItemStack(round % 3 === 2 ? `minecraft:diamond_${piece}` : `mcrpg:${SETS[cls]}_${piece}`), d = G.readGear(a, "chest");
    for (const list of Object.values(d.binds)) if (rnd() < 0.5) list[0] = pick(mine).id;
    if (d.seals.length && rnd() < 0.5) d.seals[0] = "soulbound";
    if (rnd() < 0.8) G.writeGear(a, d); p.eq[slot] = a; });
  for (let i = 1; i < 9; i++) p.inv[i] = new ItemStack(pick([...defs.map((d) => `mcrpg:${d.id}`), ...TRINKETS, "minecraft:dirt", "mcrpg:book_apprentice", "mcrpg:mana_crystal", "mcrpg:trial_sigil"]), 1 + Math.floor(rnd() * 3) * 0 + 1);
  for (let i = 9; i < 20; i++) p.inv[i] = rnd() < 0.7 ? new ItemStack(`mcrpg:${pick(defs).id}`, 1 + Math.floor(rnd() * 5)) : undefined;
}
const mobNear = () => W.entities.find((e) => e.isValid && !e.dead && !e.isPlayer && e.families.includes("monster"));
let W;
const did = {};
const use = (p, slot = 0) => { p.selectedSlotIndex = slot; const s = p.inv[slot]?.clone(); if (s) fires("itemUse", { source: p, itemStack: s }); };
const ACT = {
  use: (p) => use(p), sneakUse: (p) => { p.isSneaking = true; use(p); p.isSneaking = false; },
  up: (p) => { const r = p.getRotation; p.getRotation = () => ({ x: -80, y: 0 }); use(p); p.getRotation = r; },
  start: (p) => { p.selectedSlotIndex = 0; p.isSneaking = rnd() < 0.3; fires("itemStartUse", { source: p, itemStack: p.inv[0]?.clone() }); },
  release: (p) => { fires("itemReleaseUse", { source: p }); p.isSneaking = false; }, stop: (p) => fires("itemStopUse", { source: p }), complete: (p) => fires("itemCompleteUse", { source: p }),
  item: (p) => { use(p, 1 + Math.floor(rnd() * 8)); }, book: (p) => { p.inv[8] = new ItemStack("mcrpg:book_apprentice"); presses = 4; p.isSneaking = rnd() < 0.4; use(p, 8); p.isSneaking = false; },
  arcane: (p) => { p.selectedSlotIndex = 0; const ev = { player: p, block: blockOf("mcrpg:arcane_table"), isFirstEvent: true, itemStack: p.inv[0]?.clone() }; fire("before.playerInteractWithBlock", ev); if (!ev.cancel) fires("playerInteractWithBlock", ev); },
  classes: (p) => { presses = 2; fires("playerInteractWithBlock", { player: p, block: blockOf("mcrpg:class_table"), isFirstEvent: true, itemStack: p.inv[0]?.clone() }); },
  block: (p) => { p.selectedSlotIndex = 0; const ev = { player: p, block: blockOf(pick(["minecraft:chest", "minecraft:stone", "minecraft:grass_block"])), isFirstEvent: rnd() < 0.8, itemStack: p.inv[0]?.clone() }; fire("before.playerInteractWithBlock", ev); fires("playerInteractWithBlock", ev); },
  hit: (p) => { const m = mobNear(); if (m) { p.selectedSlotIndex = 0; world.__hit({ damagingEntity: p, hitEntity: m }); m.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); } },
  arrow: (p) => { const m = mobNear(); if (m) { world.afterEvents; fires("projectileHitEntity", { projectile: { id: `v${system.currentTick}`, typeId: "minecraft:arrow", hasTag: () => false, isValid: true }, source: p, location: m.location, getEntityHit: () => ({ entity: m }) }); } },
  hurt: (p) => { const m = mobNear(); p.applyDamage(1 + Math.floor(rnd() * 6), { cause: "entityAttack", damagingEntity: m }); }, burn: (p) => p.applyDamage(1, { cause: "fire" }),
  heal: (p) => { p.hp = p.max; }, jump: (p) => { p.isOnGround = false; p.location = { ...p.location, y: 70 }; }, landOn: (p) => { p.location = { ...p.location, y: 64 }; p.isOnGround = true; },
  mob: () => { watch(addMob(`m${W.entities.length}`, rnd() * 6 - 3, rnd() * 8 - 2, { type: pick(["minecraft:zombie", "minecraft:creeper", "minecraft:witch", "minecraft:breeze", "minecraft:husk"]), hp: 6 + Math.floor(rnd() * 30) })); const e = W.entities[W.entities.length - 1]; fires("entitySpawn", { entity: e }); },
  send: (p) => { const e = W.entities.find((x) => x.isValid && /risen_|spirit_wolf|wisp|golem|imp|sprite|guardian|sentinel/.test(x.typeId)); if (e) fire("before.playerInteractWithEntity", { player: p, target: e, itemStack: undefined }); },
  hawk: (p) => fire("before.playerInteractWithEntity", { player: p, target: { typeId: "mcrpg:hawk", id: "h", getComponent: () => undefined }, itemStack: new ItemStack("minecraft:rabbit") }),
  geode: () => { for (let k = 0; k < 10; k++) fires("playerBreakBlock", { block: { location: { x: 1, y: 64, z: 1 }, dimension: W.dim }, brokenBlockPermutation: { type: { id: "minecraft:amethyst_cluster" } } }); },
  amethyst: () => { crystal = !crystal; },
  // a full bar, so the dear skills get cast; every class has its own property
  fill: (p) => { p.dp["mcrpg:mana"] = 100; for (const c of classes) p.dp[`mcrpg:res_${c}`] = c === "summoner" || c === "bard" ? 100 : 60; if (rnd() < 0.3) p.dp["mcrpg:res_barbarian"] = 99.9; },
  draw: async (p) => { ACT.start(p); await run(pick([15, 45, 50])); p.isSneaking = rnd() < 0.4; ACT.release(p); p.isSneaking = false; },
  load: async (p) => { p.isSneaking = rnd() < 0.8; p.selectedSlotIndex = 0; fires("itemStartUse", { source: p, itemStack: p.inv[0]?.clone() }); await run(25); fires("itemCompleteUse", { source: p }); await run(3); use(p); p.isSneaking = false; },
  hold: async (p) => { ACT.start(p); await run(pick([4, 20, 40, 90])); ACT.release(p); p.isSneaking = false; },
  helper: () => { const h = W.entities.filter((x) => x.isValid && !x.dead && (x.families.includes("mcrpg_risen") || x.families.includes("mcrpg_minion"))), m = mobNear(); if (h.length && m) m.applyDamage(4, { cause: "entityAttack", damagingEntity: pick(h) }); },
  hurtHelper: () => { const h = W.entities.filter((x) => x.isValid && !x.dead && (x.families.includes("mcrpg_risen") || x.families.includes("mcrpg_minion"))); if (h.length) pick(h).applyDamage(30, { cause: "entityAttack", damagingEntity: mobNear() }); },
  lit: () => { const c = W.entities.find((x) => x.isValid && x.typeId === "mcrpg:risen_creeper"); if (c) { fires("dataDrivenEntityTrigger", { entity: c, eventId: "mcrpg:lit" }); if (rnd() < 0.5) fire("before.explosion", { source: c, dimension: W.dim, setImpactedBlocks: (b) => wrote("blocks", b) }); } },
  hawkHit: (p) => { const m = mobNear(); if (m) m.applyDamage(3, { cause: "entityAttack", damagingEntity: { typeId: "mcrpg:hawk", id: "hk", getDynamicProperty: () => p.id, getComponent: () => undefined } }); },
  kill: (p) => { const m = mobNear(); if (m) m.applyDamage(500, { cause: "entityAttack", damagingEntity: p }); }, creeper: (p) => { watch(addMob(`c${W.entities.length}`, 1, 3, { type: "minecraft:creeper", hp: 1 })); ACT.kill(p); },
  crystal: (p) => { p.inv[7] = new ItemStack("mcrpg:mana_crystal", 2); use(p, 7); }, trinket: (p) => { p.inv[7] = new ItemStack(pick(TRINKETS), 2); use(p, 7); }, sigil: (p) => { p.inv[7] = new ItemStack(pick(["mcrpg:trial_sigil", "mcrpg:abyss_sigil"])); use(p, 7); },
  tableBlock: (p) => { const c = table.find(([id]) => id === pick(["mcrpg:arcane_table", "mcrpg:class_table"])); presses = 3; c?.[1]?.onPlayerInteract?.({ player: p }); },
  swap: (p) => C.setClass(p, pick(classes)), swapBack: (p) => C.setClass(p, now0),
};
let crystal = false, now0 = "mage";
const classes = C.READY.map((c) => c.id);
for (const d of defs) if (d.level > 1 && Number(seedArg) % 2) d.level = 1;   // odd seeds: every skill can be cast; even seeds: level limits count
let ms = 0;
for (let round = 0; round < classes.length * 3; round++) {
  const cls = classes[round % classes.length]; crystal = false; now0 = cls;
  W = newWorld({}); watchDim(W.dim); const gb = W.dim.getBlock; W.dim.getBlock = (l) => { const b = gb(l); return crystal && l.x === 2 && l.y === 64 ? { ...b, typeId: "minecraft:amethyst_block" } : b; };
  P = newPlayer(`P${round}`, 0); const Q = newPlayer(`Q${round}`, 3); globalThis.__players = W.players;
  for (const p of [P, Q]) { if (round % 7) p.dp["mcrpg:started"] = true; p.dp["mcrpg:prog"] = JSON.stringify(Object.fromEntries(classes.map((c) => [c, { lvl: 1 + Math.floor(rnd() * 20), xp: 3 }]))); }
  if (round % 7) { C.setClass(P, cls); C.setClass(Q, "bard"); }
  arm(P, cls, round); arm(Q, "bard", round);
  for (let k = 0; k < 4; k++) ACT.mob(P);
  presses = 1; fires("playerSpawn", { player: P, initialSpawn: true });
  const t0 = process.hrtime.bigint();
  for (let turn = 0; turn < 160; turn++) {
    const a = pick(["use", "use", "use", "sneakUse", "up", "start", "start", "release", "release", "stop", "complete", "item", "book", "arcane", "classes", "block", "hit", "hit", "hit", "arrow", "hurt", "hurt", "burn", "heal", "jump", "landOn", "landOn", "mob", "mob", "send", "hawk", "geode", "amethyst", "fill", "fill", "fill", "draw", "draw", "load", "load", "hold", "hold", "helper", "helper", "hurtHelper", "lit", "lit", "hawkHit", "kill", "kill", "creeper", "creeper", "crystal", "trinket", "trinket", "sigil", "tableBlock", "swap", "swapBack", "swapBack", "swapBack"]);
    if (a === "classes" && rnd() < 0.8) continue;
    did[a] = (did[a] ?? 0) + 1; wrote("==", a);
    try { await ACT[a](P); } catch (e) { wrote("ACT", a, String(e)); }
    await run(1 + Math.floor(rnd() * 14));
    if (P.dead) { P.dead = false; P.hp = 20; fires("playerSpawn", { player: P, initialSpawn: false }); await run(3); P.isValid = true; }
  }
  // death with a Soulbound item on the ground, and back
  const drop = p0drop(); if (drop) { W.entities.push(drop); fires("entityDie", { deadEntity: P, damageSource: {} }); await run(4); fires("playerSpawn", { player: P, initialSpawn: false }); }
  await run(120); ms += Number(process.hrtime.bigint() - t0) / 1e6;
  fires("playerLeave", { playerId: P.id }); fires("playerLeave", { playerId: Q.id });
  trace.push(`round ${round} ${cls} errors ${W.errors ?? 0}`, ...W.log.map((l) => show(l)));
}
function p0drop() {
  const s = P.inv[0]; if (!s) return undefined; const it = s.clone(); if (it.maxAmount !== 1) return undefined;
  return { id: `drop${system.currentTick}`, typeId: "minecraft:item", isValid: true, families: [], location: P.location, getComponent: (n) => (n === "minecraft:item" ? { itemStack: it } : undefined), remove() { wrote("drop removed"); this.isValid = false; }, applyDamage() {}, isInWater: false };
}
writeFileSync(out, trace.join("\n"));
const total = Object.values(reads).reduce((a, b) => a + b, 0);
console.log(`${trace.length} lines, ${system.currentTick} ticks, ${Math.round(ms)} ms; reads ${total}`, JSON.stringify(reads)); console.log(JSON.stringify(did));
