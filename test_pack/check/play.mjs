// Plays every test of the test book the way John would, in the mock game: the good way, and the ways things can go wrong.
import { readFileSync, readdirSync } from "node:fs";
import { ItemStack, system, world } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import * as Sim from "./runesim.mjs";

// ---- the game around the book
const V = JSON.parse(readFileSync("vanilla.json", "utf8")), OWN = new Set(readdirSync(process.env.RB_ITEMS).map((f) => JSON.parse(readFileSync(`${process.env.RB_ITEMS}/${f}`, "utf8"))["minecraft:item"].description.identifier));
const itemsOk = new Set([...V.items, ...V.blocks]), blocksOk = new Set(V.blocks), unknown = new Set();
let bundle = { dropsOnUse: true, cancelWorks: true };   // how the unknown parts of the real bundle behave. keepsNumbers: false = dynamic properties inside are lost, scripts: false = a script can't fill it
const isPouch = (s) => /^(rbtest:(bag_[a-f]|pouch_\w+)|minecraft:bundle)$/.test(s?.typeId ?? ""), isBag = (s) => isPouch(s) || s?.typeId === "rbtest:bag_g";
const MAX = Object.fromEntries(readdirSync(process.env.RB_ITEMS).map((f) => JSON.parse(readFileSync(`${process.env.RB_ITEMS}/${f}`, "utf8"))["minecraft:item"]).filter((x) => x.components["minecraft:durability"]).map((x) => [x.description.identifier, x.components["minecraft:durability"].max_durability]));
const proto = ItemStack.prototype, clone0 = proto.clone;
proto.clone = function () { if (!itemsOk.has(this.typeId) && !OWN.has(this.typeId) && !/^(mcrpg|minecraft:(air|item))/.test(this.typeId)) unknown.add(this.typeId); const c = clone0.call(this); if (this.box) c.box = this.box.map((x) => x?.clone()); if (this.wear) c.wear = this.wear; return c; };
proto.getComponent = function (n) {
  n = n.replace("minecraft:", "");
  if (n === "inventory" && isPouch(this)) {
    this.box ??= [undefined, undefined, undefined];
    const box = this.box;
    return { container: { size: box.length, weight: 0, containerRules: {}, getItem: (i) => box[i]?.clone(), setItem(i, s) { if (s && bundle.scripts === false) throw Object.assign(new Error("rules"), { reason: "OverWeightLimit" }); box[i] = s?.clone(); if (box[i] && bundle.keepsNumbers === false) box[i].dp = {}; }, addItem(s) { const k = box.findIndex((x) => !x); if (k < 0) return s; this.setItem(k, s); return undefined; } } };
  }
  if (n === "enchantable") return { addEnchantments() {}, getEnchantments: () => [], getEnchantment() {} };
  if (n === "durability") { const s = this; return { maxDurability: MAX[s.typeId] ?? 250, get damage() { return s.wear ?? 0; }, set damage(v) { s.wear = v; } }; }
  return undefined;
};
const T0 = Date.now(); Date.now = () => T0 + system.currentTick * 50;   // the charges go by the clock
const wp = {}; let day = 0;
Object.assign(world, { getDynamicProperty: (k) => wp[k], setDynamicProperty: (k, v) => { wp[k] = v; }, gameRules: {}, setDifficulty(d) { world.diff = d; }, getDifficulty: () => world.diff ?? "Normal", setTimeOfDay(t) { day = t; }, getTimeOfDay: () => day });
// forms: what's on the screen, and a way to press a button by its words
let screen; const pages = [];
ActionFormData.prototype.show = function () { return new Promise((ok) => { screen = { form: this, ok }; pages.push(this); }); };
const buttons = () => screen?.form.b.map(([t]) => t.replace(/§./g, "").split("\n")[0]) ?? [];
let bad = 0; const ok = (v, what) => { if (!v) { bad++; console.log("BAD ", what); } else if (process.env.V) console.log("ok  ", what); };
let turning; const isCompass = (x) => /^mcrpg:star_compass/.test(x?.typeId ?? "");   // a compass of his own that turns in the bag while another test runs
const step = async (n = 1, each) => { for (let i = 0; i < n; i++) { if (turning) { p.yaw = ((p.yaw ?? 0) + 17) % 360; const c = p.inv.filter(isCompass).length; if (c !== 1) turning.wrong = c; else turning.seen.add(p.inv.find(isCompass).typeId); } await Sim.run(1, each); for (let k = 0; k < 6; k++) await Promise.resolve(); } };
async function press(re) {
  for (let k = 0; k < 100 && !screen; k++) await step();
  const i = buttons().findIndex((t) => re.test(t));
  if (i < 0) { ok(false, `no button ${re} on "${screen?.form.t}": ${buttons().join(" | ")}`); return; }
  const s = screen; screen = undefined; s.ok({ canceled: false, selection: i }); await step(2);
}
const closeForm = async () => { const s = screen; screen = undefined; s?.ok({ canceled: true, cancelationReason: "UserClosed" }); await step(2); };

const W = Sim.newWorld({ wall: 1e9 }), dim = W.dim; W.corpse = 20;
await import("./s/test_main.js");
const B = await import("./s/tests/index.js"), S = await import("./s/engine/summons.js"), O = await import("./s/engine/orders.js"), AT = await import("./s/engine/arcane_table.js"), KC = await import("./s/food/counter.js"), SD = await import("./s/skills/scribing_desk.js"), G = await import("./s/engine/gear.js"), D = await import("./s/tests/detect.js");
const warns = []; const cw = console.warn; console.warn = (...a) => { warns.push(a.join(" ")); if (process.env.LOUD) cw(...a); };

// blocks that were put down, with slots where they have them
const blocks = new Map(), at = (l) => `${Math.floor(l.x)} ${Math.floor(l.y)} ${Math.floor(l.z)}`, base = dim.getBlock, SLOTS = { "mcrpg:arcane_table": 52, "mcrpg:kitchen_counter": 54, "mcrpg:scribing_desk": 54 };
dim.getBlock = (l) => {
  const k = at(l), b = blocks.get(k), loc = { x: Math.floor(l.x), y: Math.floor(l.y), z: Math.floor(l.z) }, typeId = b?.typeId ?? base(loc).typeId;
  return { typeId, isAir: typeId === "minecraft:air", isLiquid: false, isValid: true, location: loc, dimension: dim, box: b?.box, above: () => dim.getBlock({ ...loc, y: loc.y + 1 }), permutation: {},
    setPermutation: (p) => place(loc, p.id), getComponent: (n) => (n === "minecraft:inventory" && b?.box ? { container: { size: b.box.length, getItem: (i) => b.box[i]?.clone(), setItem: (i, s) => { b.box[i] = s?.clone(); } } } : undefined) };
};
const place = (l, id) => { if (!blocksOk.has(id) && !SLOTS[id]) unknown.add(id); blocks.set(at(l), { typeId: id, box: SLOTS[id] ? Array(SLOTS[id]).fill(undefined) : undefined }); };
dim.setBlockType = (l, id) => place(l, id);
dim.fillBlocks = (v, id) => { dim.filled = [v, id]; };

dim.getEntities = ((get) => (o = {}) => get.call(dim, o).filter((e) => (o.tags ?? []).every((t) => e.tags.has(t))))(dim.getEntities);
dim.spawnItem = (stack, l) => { const e = dim.spawnEntity("minecraft:item", l); const old = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:item" ? { itemStack: stack.clone() } : old(n)); e.stack = stack; world.__emit("entitySpawn", { entity: e, cause: "Spawned" }); return e; };
const spawn0 = dim.spawnEntity.bind(dim);
let noManta = false;
dim.spawnEntity = (id, l) => {
  if (noManta && id === "mcrpg:sky_manta") throw new Error("not a valid entity");
  const e = spawn0(id, l); e.dimension = dim; e.setProperty ??= () => {}; e.getProperty ??= () => 0; e.getVelocity ??= () => ({ x: 0, y: 0, z: 0 });
  if (id === "rbtest:dummy") { e.max = e.hp = 10000; e.families = ["monster"]; } else if (/husk|sheep|pillager/.test(id)) { e.max = e.hp = 20; e.families = /husk|pillager/.test(id) ? ["monster"] : ["mob"]; }
  e.health.resetToMaxValue ??= () => { e.hp = e.max; };
  if (id === "mcrpg:hawk") { e.max = e.hp = 10; const g = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:is_tamed" ? (e.owner ? {} : undefined) : n === "minecraft:tameable" ? { tame(o) { e.owner = o.id; e.max = e.hp = 28; }, tamedToPlayerId: e.owner } : g(n)); }
  if (id === "mcrpg:sky_manta") { const g = e.getComponent.bind(e); e.riders = []; e.getComponent = (n) => (n === "minecraft:rideable" ? { getRiders: () => e.riders, ejectRider() { e.riders = []; } } : g(n)); }
  world.__emit("entitySpawn", { entity: e, cause: "Spawned" }); return e;
};
function join(id) {
  const p = Sim.addPlayer(id), props = {};
  Object.assign(p, { said: [], isInWater: false, clientSystemInfo: { platformType: "Mobile" }, inputInfo: { lastInputModeUsed: "Touch" }, setGameMode() {}, getVelocity: () => ({ x: 0, y: p.vy ?? 0, z: 0 }), startItemCooldown() {}, isJumping: false, getRotation: () => ({ x: p.pitch ?? 0, y: p.yaw ?? 0 }), camera: { setCamera(c) { p.cam = c; }, clear() { p.cam = undefined; } } });
  p.sendMessage = (t) => p.said.push(String(t).replace(/§./g, ""));
  p.dp = props;
  const changed = (i) => { if (p.inv[i]) world.__emit("playerInventoryItemChange", { player: p, itemStack: p.inv[i].clone(), slot: i }); };
  const like = (a, b) => a.typeId === b.typeId && a.nameTag === b.nameTag && a.maxAmount > 1 && a.lore.join() === b.lore.join();
  const bag = { size: 36, get emptySlotsCount() { return p.inv.filter((x) => !x).length; }, getItem: (i) => p.inv[i]?.clone(), setItem: (i, s) => { p.inv[i] = s?.clone(); changed(i); },
    addItem(s) { s = s.clone(); for (let i = 0; i < 36 && s.amount; i++) if (p.inv[i] && like(p.inv[i], s) && p.inv[i].amount < p.inv[i].maxAmount) { const n = Math.min(s.amount, p.inv[i].maxAmount - p.inv[i].amount); p.inv[i].amount += n; s.amount -= n; changed(i); } const k = s.amount ? p.inv.findIndex((x) => !x) : -1; if (!s.amount) return undefined; if (k < 0) return s; p.inv[k] = s; changed(k); return undefined; } };
  const old = p.getComponent.bind(p); p.getComponent = (n) => (n === "minecraft:inventory" ? { container: bag } : old(n));
  p.health.resetToMaxValue = () => { p.hp = p.max; };
  p.bag = bag; p.getSpawnPoint = () => p.bed; p.setSpawnPoint = (b) => { p.bed = b; };
  return p;
}
const p = join("John");
const say = () => p.said.slice(-3).join(" / "), held = () => p.inv[p.selectedSlotIndex], find = (id) => p.inv.findIndex((x) => x?.typeId === id), pick = (id) => { const i = find(id); ok(i >= 0, `${id} is in the bag`); if (i >= 0) p.selectedSlotIndex = i; };
/** The use button, the way the game tells it. ticks: how long it's held (for an item with use_modifiers). */
async function use(ticks = 0) {
  const it = held()?.clone();
  if (!it) return;
  if (isBag(it)) {
    const ev = { source: p, itemStack: it, cancel: false }; world.__emit("before_itemUse", ev); await step(1);
    if (ev.cancel && bundle.cancelWorks) return;
    world.__emit("itemUse", { source: p, itemStack: it }); if (isPouch(it) && bundle.dropsOnUse && !p.isSneaking) letGo(); await step(2); return;
  }
  world.__emit("before_itemUse", { source: p, itemStack: it }); world.__emit("itemUse", { source: p, itemStack: it });
  if (ticks) { world.__emit("itemStartUse", { source: p, itemStack: it, useDuration: 72000 }); await step(ticks); world.__emit("itemReleaseUse", { source: p, itemStack: it, useDuration: 72000 }); world.__emit("itemStopUse", { source: p, itemStack: it, useDuration: 72000 }); }
  await step(2);
}
function letGo() { const s = held(), k = s.box?.findIndex(Boolean) ?? -1; if (k >= 0) { dim.spawnItem(s.box[k], p.location); s.box[k] = undefined; } }
const swing = async (mob, dmg = 5) => { world.__emit("entityHitEntity", { damagingEntity: p, hitEntity: mob }); mob.applyDamage(dmg, { cause: "entityAttack", damagingEntity: p }); await step(12); };
const by = (id) => W.entities.filter((e) => e.isValid && !e.dead && e.typeId === id), res = (id) => B.resultsOf(p)[id] ?? {}, test = (id) => B.ALL.find((x) => x.id === id), COUNT = B.TESTS.length;
const book = async () => { const s = p.selectedSlotIndex; pick("rbtest:book"); await use(); p.selectedSlotIndex = s; };
const clean = (id) => { ok(!p.inv.some((x) => x && x.typeId !== "rbtest:book" && !(turning && isCompass(x))), `${id}: the bag is empty again (${p.inv.filter(Boolean).map((x) => x.typeId).join(", ")})`); ok(!W.entities.some((e) => e.isValid && !e.dead && e.tags?.has("rbtest")), `${id}: nothing of it is left standing`); };
async function start(id) { screen = undefined; B.begin(p, test(id)); await step(2); ok(B.current(p)?.test.id === id, `${id} starts (${say()})`); return B.current(p); }
async function over(id, v) { for (let k = 0; k < 60 && !screen; k++) await step(); ok(!B.current(p), `${id} is over`); ok(res(id).v === v, `${id}: ${v} expected, ${res(id).v}: ${res(id).n}`); console.log(`${id.padEnd(9)} ${res(id).v.padEnd(4)} ${res(id).n}`); clean(id); screen = undefined; }

// ---- joining, and the first page
world.__emit("playerSpawn", { player: p, initialSpawn: true }); await step(130);
ok(p.inv[8]?.typeId === "rbtest:book", "the book is in the last place of the hotbar");
ok(!screen, `no class question (${screen?.form.t})`);
await book(); ok(/new world/.test(screen?.form.bd), "it asks about the world"); await press(/^Yes/);
ok(world.gameRules.doMobSpawning === false && day === 6000, "the world is ready");
ok(buttons().length === COUNT + 2 && buttons()[0] === `Next: 1. ${B.TESTS[0].name}`, `the menu (${buttons().join(" | ")})`); await closeForm();

// ---- 1. fishing
async function fishing() {
  const t = await start("fishing");
  await book(); await press(/pond/); ok(dim.filled?.[1] === "minecraft:water", "a pond"); await book(); ok(/Step 1 of 4/.test(screen.form.bd), "the page says the step"); await closeForm();
  /** One cast: what comes up, or nothing. */
  async function cast(id, { animal, wait = 40, miss } = {}) {
    const hook = dim.spawnEntity("minecraft:fishing_hook", { x: 5, y: 63.5, z: 5 }); hook.getVelocity = () => ({ x: 0, y: hook.vy ?? 0, z: 0 }); hook.isInWater = !animal; hook.isInvulnerable = true;
    const g = hook.getComponent.bind(hook); hook.getComponent = (n) => (n === "minecraft:projectile" ? { owner: p } : g(n));
    await step(wait); if (id) hook.vy = -0.2; await step(3);
    world.__emit("before_entityRemove", { removedEntity: hook }); hook.isValid = false;
    if (id) { if (miss) p.bag.addItem(new ItemStack(id)); else { const e = dim.spawnItem(new ItemStack(id), hook.location); await step(15); e.remove(); p.bag.addItem(new ItemStack(id)); } }
    await step(60);
  }
  await cast(undefined, { wait: 10 }); ok(t.d.missed === 0, `nothing bit, so nothing is missed (${t.d.missed})`);   // a compass that turned meanwhile isn't a catch
  for (let i = 0; i < 20; i++) await cast(["minecraft:cod", "minecraft:salmon", "minecraft:leather", "minecraft:name_tag"][i % 4]);
  ok(t.d.step === 1 && t.d.seen === 20, `20 catches (${t.d.seen}, step ${t.d.step})`);
  for (let i = 0; i < 5; i++) await cast(undefined, { wait: 10 });
  ok(by("minecraft:sheep").length === 1, "a sheep"); for (let i = 0; i < 5; i++) await cast(undefined, { animal: true });
  for (let i = 0; i < 5; i++) await cast(undefined, { wait: 60 });
  for (const e of W.entities) if (/cod|salmon|leather|name_tag/.test(e.stack?.typeId)) e.isValid = false;
  p.inv = p.inv.map((x) => (/cod|salmon|leather|name_tag/.test(x?.typeId) ? undefined : x));   // what he caught is his
  // sticks by the bobber look like a catch to the script: that must show as wrong, not as works
  await over("fishing", res("fishing").v === "ok" ? "ok" : "bad");
}
await fishing();
// ---- 2. seven bags: which ones take a charm by hand
async function bags(want, takes, { loose = [], bar = /^The same/ } = {}) {
  p.inputInfo.lastInputModeUsed = "Gamepad"; const t = await start("bags"), put = async (bag, id) => { const s = p.inv[find(bag)], i = find(id); s.box ??= [undefined, undefined, undefined]; s.box[s.box.findIndex((x) => !x)] = p.inv[i]; p.inv[i] = undefined; await step(5); };
  ok(p.inv.filter((x) => x?.typeId === "rbtest:charm_red").length === 7 && [0, 1, 2, 3, 4, 5, 6].every((i) => isPouch(p.inv[i])), "seven bags in the hotbar, seven charms"); await book(); await press(bar);
  for (const k of takes) await put(k === "1" ? "minecraft:bundle" : `rbtest:bag_${k.toLowerCase()}`, "rbtest:charm_red");
  if (takes.length < 7) { await book(); ok(!takes.length || /It went into/.test(screen.form.bd), "the page says which"); await press(/others don't/); }
  if (!/[1A]/.test(takes)) { ok(t.d.step === "plain", "even Minecraft's own doesn't: other things to try"); for (const id of loose) await put("minecraft:bundle", id); if (loose.length < 3) { await book(); await press(/all that went in/); } }
  p.inputInfo.lastInputModeUsed = "Touch"; await over("bags", want);
}
await bags("ok", "1ABCDEF"); await bags("bad", "1ACDE", { bar: /Not/ }); ok(/takes 1ACDE refuses BF \| same bar 0 \| script all/.test(res("bags").n), "which ones"); await bags("bad", "", { loose: ["minecraft:dirt"] }); ok(/in 1: dirt/.test(res("bags").n), "only dirt"); bundle.scripts = false; await bags("bad", "", { loose: ["rbtest:charm_plain", "rbtest:charm_stack", "minecraft:dirt"] }); ok(/script 1 Over/.test(res("bags").n), "the script's reason");
p.inv[20] = new ItemStack("minecraft:bundle"); B.begin(p, test("bags")); await step(2); ok(!B.current(p) && find("minecraft:bundle") === 20, "his own bundle isn't touched"); p.inv[20] = undefined; screen = undefined;
// ---- 2b. the pouch that a button fills, with a bundle that behaves in different ways
async function pouch(how, want, { deaf } = {}) {
  bundle = { dropsOnUse: true, cancelWorks: true, ...how };
  const t = await start("pouch"), bagIds = { A: "rbtest:bag_a", G: "rbtest:bag_g" };
  for (let k = 0; k < 40 && B.current(p) && t.d.step !== "G rejoin"; k++) {
    const [b, what] = t.d.step.split(" "), was = t.d.step;
    if (deaf) { await book(); await press(/doesn't work/); await step(3); continue; }
    if (what === "drop") { const i = find(bagIds[b]), s = p.inv[i]; p.inv[i] = undefined; await step(30); if (how.loses && s.box) s.box = [undefined, undefined, undefined]; p.inv[i] = s; await step(6); } else {
      pick(bagIds[b]); p.isSneaking = what !== "use"; for (let n = 0; n < 3 && t.d.step === was && !t.waits; n++) { await use(); await step(14); } p.isSneaking = false;
      if (what === "in") ok(p.inv.filter((x) => /^rbtest:charm/.test(x?.typeId)).length === (t.d[b].in === false && how.scripts === false && b === "A" ? 3 : 0), `${was}: never doubled, never lost`);
    }
    for (let n = 0; n < 60 && t.d.step === was && B.current(p); n++) await step();
    ok(t.d.step !== was || !B.current(p), `pouch: past ${was}`);
  }
  if (!deaf) { ok(t.d.step === "G rejoin", `pouch: rejoin (${t.d.step})`); world.__emit("playerLeave", { playerId: p.id }); await step(3); ok(!B.current(p), "pouch: he left"); world.__emit("playerSpawn", { player: p, initialSpawn: true }); await step(140); }
  return over("pouch", want);
}
await pouch({ dropsOnUse: false }, "ok"); await pouch({}, "bad"); ok(/A in 1 use 0 cancel 1 out 1 drop 1 rejoin 1 \| G in 1 out 1 drop 1 rejoin 1/.test(res("pouch").n), "a plain press empties it, the rest works"); await pouch({ cancelWorks: false }, "bad"); await pouch({ keepsNumbers: false }, "bad"); await pouch({ scripts: false }, "bad"); ok(/A in 0 use \? .* G in 1 out 1 drop 1 rejoin 1 \| OverWeight/.test(res("pouch").n), "a step on an empty pouch says ?"); await pouch({ loses: true }, "bad"); await pouch({}, "bad", { deaf: true });

// ---- 2c. the pouch he fills by hand. fits: how many the screen and the scripts let in, for each kind
async function byhand(want, fits = {}, how = {}) {
  bundle = { dropsOnUse: true, cancelWorks: true, ...how };
  const t = await start("byhand"), POUCH = "rbtest:pouch_48", box = (id) => (p.inv[find(id)].box ??= [undefined, undefined, undefined]);
  for (let k = 0; k < 12 && B.current(p); k++) {
    const was = t.d.step;
    if (was === "out") {
      if (how.stuck) { await book(); await press(/charm doesn't/); continue; }
      const b = box(POUCH), i = b.findIndex(Boolean), x = b[i].clone(); x.amount = 1; if (b[i].amount > 1) b[i].amount--; else b[i] = undefined; p.bag.addItem(x); await step(5); ok(t.d.out, "seen: one came out");
      if (how.dirt) { b[b.findIndex((y) => !y)] = p.inv[find("minecraft:dirt")]; p.inv[find("minecraft:dirt")] = undefined; await step(40); } else { await book(); await press(/dirt doesn't/); }
    } else if (was === "press") {
      pick(POUCH); p.isSneaking = true; await use(); await step(14); ok(t.d.crouch === undefined, "crouch before the plain press does nothing"); p.isSneaking = false; await use(); await step(16); p.isSneaking = true; await use(); await step(50); p.isSneaking = false;
      if (B.current(p) && t.d.step === was) { await book(); await press(/doesn't work/); }
    } else {
      const bag = { free: "rbtest:pouch_free", small: "rbtest:pouch_3", moj: "minecraft:bundle" }[was] ?? POUCH, charm = /^rbtest:(four_|big_|small_|charm_plain)/, b = box(bag), n = fits[was] ?? (was === "moj" ? 4 : 3);
      ok(p.inv.filter((x) => charm.test(x?.typeId)).reduce((a, x) => a + x.amount, 0) === 4 && !b.some(Boolean) && p.inv.filter(isPouch).length === 1, `${was}: one empty pouch, four charms`);
      for (let j = 0; j < n; j++) { const i = p.inv.findIndex((x) => charm.test(x?.typeId)), x = p.inv[i], one = x.clone(); one.amount = 1; const on = b.find((y) => y?.typeId === x.typeId && y.maxAmount > y.amount); if (on) on.amount++; else if (b.includes(undefined)) b[b.indexOf(undefined)] = one; else b.push(one); if (x.amount > 1) x.amount--; else p.inv[i] = undefined; await step(5); }
      ok(t.d[was] === n, `${was}: ${n} seen (${t.d[was]})`); await book(); await press(/takes no more/);
    }
    ok(!B.current(p) || t.d.step !== was, `byhand: past ${was}`);
  }
  return over("byhand", want);
}
await byhand("ok"); ok(/^four 3 out 1 dirt 0 L2 1 crouch 1 \| same 3 in 1 \| bar 3 kept 1 \| small 3 \| moj 4 \| script four 3, same 3/.test(res("byhand").n), "every number"); ok(res("byhand").n.length < 180, "short enough for the page");
await byhand("bad", { bar: 1 }); ok(/bar 1 kept 1 nobar 3 free 3/.test(res("byhand").n), "without the bar only when it failed"); await byhand("part", { four: 0 }); await byhand("bad", { four: 4 }, { dirt: true, cancelWorks: false }); await byhand("bad", {}, { scripts: false }); ok(/L2 1 crouch 0 .* OverWeight/.test(res("byhand").n), "a script can't fill it"); await byhand("part", {}, { stuck: true });
for (const id of ["minecraft:bundle", "minecraft:dirt"]) { p.inv[20] = new ItemStack(id); B.begin(p, test("byhand")); await step(2); ok(!B.current(p) && find(id) === 20, `his own ${id} isn't touched`); p.inv[20] = undefined; screen = undefined; }
bundle = { dropsOnUse: true, cancelWorks: true };
// ---- 3. hold, 4. hammer
{
  const t = await start("hold"); const dummy = by("rbtest:dummy")[0];
  await use(5); ok(t.d.n.hold === 0, "a short press isn't a hold"); for (let i = 0; i < 3; i++) await use(24);
  for (let i = 0; i < 3; i++) await use(4); for (let i = 0; i < 3; i++) await swing(dummy); for (let i = 0; i < 2; i++) { await swing(dummy); await use(20); }
  await over("hold", "ok");
  await start("hold"); await book(); await press(/doesn't work/); await book(); await press(/Stop here/); await over("hold", "bad");
  let y = 0; p.applyKnockback = (h, up) => { y = up; };
  const h = await start("hammer"), d2 = by("rbtest:dummy")[0]; void h;
  for (let i = 0; i < 3; i++) await swing(d2);
  for (let i = 0; i < 5; i++) { await use(); ok(y === 1.1, "thrown up"); y = 0; p.isOnGround = false; for (const k of [1, 3, 5, 6, 5, 3.5, 2]) { p.location.y = 64 + k; await step(1); } const hit = swing(d2); await step(2); p.location.y = 64; p.isOnGround = true; await hit; }
  await over("hammer", "ok");
  ok(/damage 5,5,5,11,11,11,11,11 /.test(res("hammer").n), `a fall of 4 is 6 more (${res("hammer").n})`);
}
// ---- 5. the manta
const manta = () => by("mcrpg:sky_manta")[0];
{
  const t = await start("manta"); await use(3); await step(10); ok(t.d.step === "ride", `the manta came (${t.d.step}) ${say()}`);
  const e = manta(); e.riders = [p]; await step(20); p.isOnGround = false; for (let i = 0; i < 40; i++) { p.location.y += 0.5; p.location.x += 1; await step(5); }
  for (let i = 0; i < 400 && e.isValid; i++) await step(5); ok(!e.isValid, "the test sends it away after 40 seconds"); p.vy = -0.15; await step(20); p.vy = 0; p.location.y = 64; p.isOnGround = true; await step(60);
  ok(t.d.step === "again", `again (${t.d.step})`); await use(3); await step(20); const m = manta(); ok(!!m && t.d.step === "away", `the second one (${t.d.step})`);
  p.isSneaking = true; p.selectedSlotIndex = 5; world.__emit("before_playerInteractWithEntity", { player: p, target: m, itemStack: undefined, cancel: false }); await step(30); p.isSneaking = false;
  await press(/^Yes/); await over("manta", "ok");
  noManta = true; const u = await start("manta"); await use(3); await step(70); ok(/No manta/.test(say()) || p.msgs.some((x) => /No manta/.test(x)), "it says that none came"); void u; await book(); await press(/Nothing appears/); await press(/^No/); await over("manta", "bad"); noManta = false;
}
// ---- 6. modes: summons that obey, and summons that go on
async function modes(obey) {
  const t = await start("modes"), [a, b] = by("rbtest:dummy"), mine = () => S.minionsOf(p).map((m) => m.entity); ok(mine().length === 2 && !!b, "two summons, two dummies");
  const fight = async (n, may) => { for (let i = 0; i < n; i++) { const o = O.orderOf(p); mine().forEach((e, k) => { const mob = k ? a : b; if (may(o, mob)) mob.applyDamage(3, { cause: "entityAttack", damagingEntity: e }); }); await step(11); } };
  const will = (o, mob) => !obey || o === "sight" || (o === "hit" && t.chosen === mob.id), tap = async () => { p.isSneaking = true; world.__emit("before_playerInteractWithEntity", { player: p, target: mine()[0], itemStack: held(), cancel: false }); await step(12); p.isSneaking = false; };
  await fight(6, will); ok(t.d.step === "toHit", `switch (${t.d.step})`); await tap(); await fight(18, will); ok(t.d.step === "hit", `hit one (${t.d.step})`);
  await swing(a); await fight(24, will); ok(t.d.step === "toStand", `standby (${t.d.step})`); await tap(); await tap(); await fight(18, will);
  await over("modes", obey ? "ok" : "bad");
}
await modes(true); await modes(false);
// ---- 7. all summons, and the hawk
async function watch(want, { wins = true, keeps = true, grows = true, picks } = {}) {
  await step(7); const t = await start("watch"); let falls = 0;   // 7: so that Runebound's look every second doesn't fall right on the taming
  for (let i = 0; i < 900 && t.d.step !== "hawk"; i++) { await step(5); if (i % 4) continue; const foe = by("minecraft:husk")[0]; for (const m of S.minionsOf(p)) { if (foe) { foe.hp = 20; foe.applyDamage(1, { cause: "entityAttack", damagingEntity: m.entity }); } if (picks && m.type === "mcrpg:storm_raven" && !falls++) m.entity.applyDamage(3, { cause: "fall" }); } }
  ok(Object.keys(t.d.hits).length === 12, `12 summons (${Object.keys(t.d.hits)})`);
  const e = by("mcrpg:hawk").at(-1), add = e.addEffect; if (!grows) e.addEffect = () => {}; await step(62); e.addEffect = add;
  ok(t.d.hawk.first === 28 && t.d.hawk.grown === (grows ? 84 : 28), `an old hawk grows (${JSON.stringify(t.d.hawk)})`);
  const foe = by("minecraft:husk").at(-1); await swing(foe, 1);
  if (wins) while (!foe.dead) { foe.applyDamage(10, { cause: "entityAttack", damagingEntity: e }); e.applyDamage(3, { cause: "entityAttack", damagingEntity: foe }); await step(12); } else { e.applyDamage(500, { cause: "entityAttack", damagingEntity: foe }); await step(12); }
  await step(40); if (picks) { await press(/Some/); await press(/^Spindle Spider/); await press(/That's all/); } else await press(/all looked right/);
  if (wins) {
    ok(t.d.step === "rejoin", `leave (${t.d.step})`); world.__emit("playerLeave", { playerId: p.id }); await step(3); ok(!B.current(p), "he left"); if (!keeps) { delete e.fx.health_boost; e.dp["mcrpg:stage"] = 4; }
    world.__emit("playerSpawn", { player: p, initialSpawn: true }); await step(240);
  }
  await over("watch", want);
}
await watch("ok"); await watch("bad", { wins: false }); await watch("bad", { keeps: false }); await watch("bad", { grows: false }); await watch("bad", { picks: true });
ok(/fall hurt Storm Raven/.test(res("watch").n) && /looked wrong Spindle Spider/.test(res("watch").n), "both are noted");
// ---- 7b. the short ones: do they hit, and the new flying
{
  await start("strikes"); for (let i = 0; i < 900 && !screen; i++) { await step(5); const foe = by("minecraft:husk")[0]; if (foe && !(i % 4)) for (const m of S.minionsOf(p)) { foe.hp = 20; foe.applyDamage(1, { cause: "entityAttack", damagingEntity: m.entity }); } }
  ok(!buttons().some((x) => /hawk/.test(x)), "no hawk in it"); await press(/all looked right/); await over("strikes", "ok"); ok(!/hawk/.test(res("strikes").n), "nor in its line");
}
/** Flyers that come to him (or not), and a hawk that lands, takes off, sits and dives. */
async function fly(want, { comes = true, lands = true, fires = true, sits = true, stays = true, says = /^Yes/ } = {}) {
  p.location = { x: 0, y: 64, z: 0 }; const t = await start("fly");
  for (let i = 0; i < 1500 && t.d.step === "come"; i++) { await step(); for (const m of S.minionsOf(p)) { const e = m.entity; if (comes && Math.hypot(e.location.x, e.location.z) > 3) e.location = { ...e.location, x: e.location.x * 0.97, z: e.location.z * 0.97 }; } }
  ok(t.d.step === "land" && Object.keys(t.d.come).length === 5, `five flyers came (${JSON.stringify(t.d.come)})`); const e = t.hawk; e.isOnGround = lands; for (let i = 0; i < 520 && t.d.step === "land"; i++) await step();
  ok(t.d.step === "off", `take off (${t.d.step})`); p.location = { x: 25, y: 64, z: 0 }; e.isOnGround = !lands; for (let i = 0; i < 200 && t.d.step === "off"; i++) await step(); ok(t.d.step === "sit", `sit (${t.d.step})`);
  if (sits && fires) { e.getProperty = (k) => k === "mcrpg:sits"; await step(3); } else { await book(); await press(sits ? /but this page/ : /doesn't sit/); await step(3); }
  if (sits) { ok(t.d.step === "stay", `stay (${t.d.step})`); p.location = { x: 50, y: 64, z: 0 }; for (let i = 0; i < 80 && t.d.step === "stay"; i++) { if (!stays) e.location = { ...e.location, x: e.location.x + 0.5 }; await step(); } }
  ok(t.d.step === "dive", `dive (${t.d.step})`); await step(3); const foe = t.foe; await swing(foe, 1); while (!foe.dead) { foe.applyDamage(8, { cause: "entityAttack", damagingEntity: e }); await step(12); } await press(says); await over("fly", want); p.location = { x: 0, y: 64, z: 0 };
}
await fly("ok"); await fly("bad", { comes: false }); await fly("bad", { lands: false }); await fly("bad", { fires: false }); ok(/sits unseen/.test(res("fly").n), "sat, but no event"); await fly("bad", { sits: false }); await fly("bad", { stays: false }); await fly("bad", { says: /^No/ });
// ---- 8. the Arcane Table, 9. the kitchen and the desk: the presses go through the real scripts
const isGhost = KC.isGhost, near = (id) => [...blocks].map(([k, b]) => { const [x, y, z] = k.split(" ").map(Number); return b.typeId === id ? dim.getBlock({ x, y, z }) : undefined; }).find(Boolean);
const quick = async (b, i) => { const s = b.box[i]; if (!s) { ok(false, `nothing in slot ${i}`); return; } b.box[i] = undefined; p.bag.addItem(s); await tick(b, 3); };
const tick = async (b, n) => { for (let k = 0; k < n; k++) { await step(2); if (b.typeId === "mcrpg:kitchen_counter") KC.tickCounter(b); if (b.typeId === "mcrpg:scribing_desk") SD.tickDesk(b); } };
const openBlock = async (b) => { world.__emit("before_playerInteractWithBlock", { player: p, block: b, itemStack: held(), isFirstEvent: true, cancel: false }); await tick(b, 4); };
const slotOf = (b, f) => b.box.findIndex((s) => s && f(s, (s.nameTag ?? "").replace(/§./g, "")));
{
  const t = await start("table"), b = near("mcrpg:arcane_table"); ok(!!b, "a table"); await openBlock(b); ok(t.d.ok.includes("open"), "open seen");
  await quick(b, slotOf(b, (s) => AT.T && s.nameTag.includes(AT.__test.tok(AT.T.row + 1)))); ok(t.d.ok.includes("row"), "row seen");
  const i = find("mcrpg:twin_cut"), free = AT.SLOT.scrolls + 8; b.box[free] = p.inv[i]; p.inv[i] = undefined; await tick(b, 4); ok(t.d.ok.includes("put"), "put seen");
  await quick(b, slotOf(b, (s) => s.typeId === "mcrpg:twin_cut")); await tick(b, 3); ok(t.d.ok.includes("take"), "take seen");
  const was = p.selectedSlotIndex; p.selectedSlotIndex = find("minecraft:iron_helmet"); await openBlock(b); await tick(b, 3); ok(AT.__test.sessionOf(p)?.ref?.typeId === "minecraft:iron_helmet" && !t.d.ok.includes("helmet"), "opened with the helmet in hand: no press");
  p.selectedSlotIndex = was; await openBlock(b); await tick(b, 3); ok(AT.__test.sessionOf(p)?.ref?.typeId === "minecraft:iron_sword" && !t.d.ok.includes("helmet"), "back to the sword");
  await quick(b, slotOf(b, (s) => s.typeId === "minecraft:iron_helmet")); await press(/^Yes/); await press(/looked right/); await over("table", "ok"); ok(!near("mcrpg:arcane_table"), "the table is gone");
}
{
  const t = await start("crafting"), k = near("mcrpg:kitchen_counter"), d = near("mcrpg:scribing_desk"); ok(!!k && !!d && k.location.x > d.location.x, "counter left, desk right"); await openBlock(k);
  await quick(k, slotOf(k, (s) => s.typeId === "mcrpg:cheese_sandwich")); ok(t.d.ok.includes("dish"), `dish seen (${t.d.ok})`); await quick(k, KC.SLOT.out); ok(t.d.ok.includes("meal"), `meal seen (${t.d.ok})`); await quick(k, slotOf(k, (x) => /berry|pie|cookie|cake|sweet|jam|pancake/.test(x.typeId))); ok(t.d.ok.includes("sweet"), `a sweet seen (${t.d.ok})`);
  await openBlock(d); const list = () => SD.__test.stateOf(d).list.skills; await quick(d, slotOf(d, (x) => x.typeId === "mcrpg:cleave")); ok(t.d.ok.includes("recipe"), `recipe seen (${t.d.ok})`); await quick(d, SD.SLOT.out); ok(t.d.ok.includes("scroll"), `scroll seen (${t.d.ok})`);
  await openBlock(d); ok(list().length > 14 && !t.d.ok.includes("last"), `a list to scroll (${list().length})`); await quick(d, SD.SLOT.book[list().length - 1]); ok(t.d.ok.includes("last"), "the last one seen"); await quick(d, SD.SLOT.lines[1]); ok(t.d.ok.includes("line"), `a line seen (${t.d.ok})`);
  await press(/^Yes/); await press(/Something/); p.inv = p.inv.map((x) => (isGhost(x) ? undefined : x)); await over("crafting", "bad"); ok(/tabs 1 looks 0/.test(res("crafting").n) && !/not:/.test(res("crafting").n), "all presses seen, the look is what's wrong");
}
// ---- 10. the models
{
  const t = await start("models"); for (let i = 0; i < 700 && !screen; i++) { await step(5); for (const h of by("minecraft:husk")) h.hp = 20; }
  ok(!t.d.none.length, `every scroll makes its model (${t.d.none})`); await press(/all looked right/); await step(200); await over("models", "ok");
}
// ---- 11 to 13
{
  p.eq.Head = new ItemStack("minecraft:iron_helmet"); await start("fathom"); ok(p.eq.Chest?.typeId === "test:fathom_chestplate" && p.cam === "minecraft:third_person_front", "worn, camera in front"); await step(330); await press(/^Yes/); for (let k = 0; k < 60 && B.current(p); k++) await step(); ok(res("fathom").v === "ok", "fathom works"); console.log("fathom    " + res("fathom").n); ok(find("minecraft:iron_helmet") >= 0 && !p.eq.Head && !p.eq.Chest && !p.cam, "his own armor is in the bag"); p.inv[find("minecraft:iron_helmet")] = undefined;
  for (let a = 0; a < 6.3; a += 0.21) { p.look = { x: Math.sin(a), y: -0.2, z: Math.cos(a) }; const q = await start("tools"); ok(new Set((q?.blocks ?? []).map(at)).size === 4, `four places for four blocks, looking ${a.toFixed(2)}`); q?.done("part"); } p.look = { x: 0, y: 0, z: 1 };
  const u = await start("tools"); [["minecraft:air"], ["minecraft:stripped_oak_log"], ["minecraft:grass_path"], ["minecraft:farmland"]].forEach(([id], i) => place(u.blocks[i], id)); for (const s of p.inv) if (/^test:/.test(s?.typeId)) s.wear = 1; await step(10); await press(/^Yes/); await over("tools", "ok");
}
// ---- 14. the trinkets: the real scripts, with a tower to be pulled onto and a tank
async function trinkets(want, { breathe = true, says = [/^Yes/, /^Yes/, /^No/, /^Yes/], fails } = {}) {
  p.location = { x: 0.5, y: 64, z: 0.5 }; p.look = { x: 0, y: 0, z: 1 };
  const t = await start("trinkets"), b = t.base, ray = dim.getBlockFromRay, marks = [];
  p.spawnParticle = (id, l) => marks.push(l);
  // the tower stops a look
  dim.getBlockFromRay = (from, dir, o) => { const d = (b.z - 1.5 - from.z) / dir.z; const l = { x: from.x + dir.x * d, y: from.y + dir.y * d, z: b.z - 1.5 }; return dir.z > 0 && d > 0 && d <= o.maxDistance && l.y < b.y + 6 && Math.abs(l.x - b.x) < 1.5 ? { block: { typeId: "minecraft:stone_bricks", location: { x: Math.floor(l.x), y: Math.floor(l.y), z: Math.floor(l.z) } }, face: "North", faceLocation: { x: l.x % 1, y: l.y % 1, z: 0 } } : ray(from, dir, o); };
  ok(near("minecraft:stone_bricks") && !!near("minecraft:water"), "a tower, and a tank for the pearl");
  if (fails) for (const _ of [1, 2]) { await book(); await press(/doesn't work/); await step(3); }
  else {
    ok(held()?.typeId === "mcrpg:echo_bell", "he holds the bell"); await use(); await step(150); ok(marks.length > 20 && marks.filter((l) => l.z < b.z - 1.5).length > 20, `the star is on his side of the tower (${marks.length})`); ok(held().getComponent("durability").damage === 500, "the bar is half full");
    await press(says[0]); await press(says[1]);
    ok(held()?.typeId === "mcrpg:tide_pearl" && Math.abs(p.location.z - t.tank.z) < 1, "in the tank with the pearl"); p.isInWater = true; await use(); ok(!!p.getEffect("conduit_power"), "the pearl works");
    let n = 0; for (; n < 600 && !screen; n++) await step(); ok(n > 100 && n < 330, `the charge is back in ${n / 20} s`); await press(says[2]); if (!breathe) p.applyDamage(2, { cause: "drowning" });
    ok(!screen, "not 20 seconds yet"); for (let i = 0; i < 400 && !screen; i++) await step(); await press(says[3]); p.isInWater = false;
  }
  await over("trinkets", want); dim.getBlockFromRay = ray; delete p.spawnParticle; ok(!near("minecraft:water") && !near("minecraft:glass") && !near("minecraft:stone_bricks"), "nothing is left standing");
  p.location = { x: 0, y: 64, z: 0 }; p.look = { x: 0, y: 0, z: 1 };
}
const V3 = (v) => { const n = Math.hypot(v.x, v.y, v.z); return { x: v.x / n, y: v.y / n, z: v.z / n }; };
await trinkets("bad", { fails: true }); await trinkets("bad", { breathe: false }); await trinkets("bad", { says: [/^No/, /^No/, /^Yes/, /^No/] }); await trinkets("ok");
// ---- the Vine Hook: the real one, with Minecraft's own movement (as in tools/t_hook.mjs): pushes a tick late, gravity, air, collisions
async function grapple(want, { says = [/^Yes/, /^Yes/, /^Yes/, /^No/], skip } = {}) {
  p.location = { x: 0.5, y: 64, z: 0.5 }; p.look = { x: 0, y: 0, z: 1 }; const kept = { applyKnockback: p.applyKnockback, applyImpulse: p.applyImpulse, removeEffect: p.removeEffect }, ray = dim.getBlockFromRay, F = Math.floor, late = [], sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }); let v = { x: 0, y: 0, z: 0 }, jump = false, move = 0, hurt = 0;
  const isIn = (l) => l.y < 64 || !dim.getBlock(l).isAir;
  p.applyKnockback = (h, up) => late.push([system.currentTick, true, { x: h.x, y: up, z: h.z }]); p.applyImpulse = (i) => late.push([system.currentTick, false, i]); Object.assign(p.inputInfo, { getButtonState: () => (jump ? "Pressed" : "Released"), getMovementVector: () => ({ x: 0, y: move }) });
  dim.getBlockFromRay = (from, dir, { maxDistance }) => { let last = { x: F(from.x), y: F(from.y), z: F(from.z) }; for (let k = 0; k <= maxDistance; k += 0.03) { const q = { x: from.x + dir.x * k, y: from.y + dir.y * k, z: from.z + dir.z * k }, b = { x: F(q.x), y: F(q.y), z: F(q.z) }; if (isIn(q)) return { block: { typeId: "minecraft:stone", location: b }, face: last.y > b.y ? "Up" : last.y < b.y ? "Down" : last.x > b.x ? "East" : last.x < b.x ? "West" : last.z > b.z ? "South" : "North", faceLocation: sub(q, b) }; last = b; } return undefined; };
  const hit = (l) => { for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) for (const y of [0, 0.9, 1.79]) if (isIn({ x: l.x + x, y: l.y + y, z: l.z + z })) return true; return false; };
  const fly = async (n = 1, stop) => { for (let i = 0; i < n && !stop?.(); i++) { const was = p.location; await step(); if (p.location !== was) v = { x: 0, y: 0, z: 0 }; for (const m of late.filter((x) => x[0] < system.currentTick)) { late.splice(late.indexOf(m), 1); v = m[1] ? { ...m[2] } : { x: v.x + m[2].x, y: v.y + m[2].y, z: v.z + m[2].z }; }
    let l = p.location; for (const a of ["y", "x", "z"]) { const parts = Math.ceil(Math.abs(v[a]) / 0.2) || 1; for (let k = 0; k < parts; k++) { const to = { ...l, [a]: l[a] + v[a] / parts }; if (hit(to)) { if (a === "y" && v.y < -1.1 && !p.getEffect("slow_falling")) hurt++; if (a === "y" && v.y < 0) l = { ...l, y: F(l.y + 0.001) }; v[a] = 0; break; } l = to; } }
    p.location = l; p.isOnGround = hit({ ...l, y: l.y - 0.01 }); const slow = p.getEffect("slow_falling"), drag = p.isOnGround ? 0.546 : 0.91; v = { x: v.x * drag, y: slow ? Math.max(v.y - 0.01, -0.12) : (v.y - 0.08) * 0.98, z: v.z * drag }; } };
  const t = await start("grapple"), aim = (l) => { p.look = V3({ x: l.x - p.location.x, y: l.y - p.location.y - 1.6, z: l.z - p.location.z }); }, shoot = async () => { world.__emit("before_itemUse", { source: p, itemStack: held() }); world.__emit("itemUse", { source: p, itemStack: held() }); await fly(2); };
  ok(p.location.y === 71 && held()?.typeId === "mcrpg:vine_hook", "on the start platform with the real hook"); await fly(25);
  if (skip) for (let k = 0; k < 3; k++) { await book(); await press(skip); }
  else {
    aim({ x: 0.5, y: 79, z: 11.5 }); await shoot(); ok(t.h?.mode === "swing", "on the rope"); p.look = { x: 0, y: 0, z: 1 }; await fly(30); move = 1; await fly(25); move = 0; await fly(4); move = -1; await fly(25); move = 0; ok(t.d.swing === true, `climbed ${t.d.up.toFixed(1)} up, ${t.d.down.toFixed(1)} down`); await fly(4); ok(t.d.step === "wall", "step 2");
    jump = true; await fly(3); jump = false; await fly(120, () => p.isOnGround); p.location = { x: t.tower.x, y: 64, z: t.tower.z - 7 }; await fly(3);   // the gold block is 9 away
     aim({ x: t.tower.x, y: t.tower.y - 0.5, z: t.tower.z - 1.5 }); await shoot(); p.look = V3({ x: 0, y: 0.3, z: 1 }); await fly(50); move = 1; await fly(160, () => t.d.wall); move = 0; ok(t.d.wall === true, `up the tower (${p.location.y.toFixed(1)})`); await fly(35); ok(t.d.step === "pull", "step 3");
    p.location = { x: t.tower.x, y: t.tower.y, z: t.tower.z - 1.4 }; await fly(3); aim({ x: t.gold.x, y: t.gold.y + 1, z: t.gold.z }); await shoot(); await fly(90, () => t.d.pull); ok(t.d.pull === true && !hurt, `down at the gold block, unhurt (${p.location.y.toFixed(1)}, ${hurt})`); await fly(40, () => screen);
  }
  for (const s of says) await press(s);
  await over("grapple", want); ok(!near("minecraft:moss_block") && !near("minecraft:stone_bricks") && !near("minecraft:gold_block"), "everything it built is gone"); Object.assign(p, kept, { isOnGround: true, location: { x: 0, y: 64, z: 0 }, look: { x: 0, y: 0, z: 1 } }); dim.getBlockFromRay = ray; p.removeEffect("slow_falling"); S0.st(p).hook = undefined;
}
const S0 = await import("./s/engine/state.js");
await grapple("bad", { skip: /doesn't work/ }); await grapple("part", { skip: /Skip this/ }); await grapple("bad", { says: [/^No/, /^Yes/, /^Yes/, /^Yes/] }); await grapple("ok");
// ---- taunt: each monster hits whoever hurt it last, as in the game. turns: false = a script's hit doesn't count
async function taunt(want, { turns = true, says = [/^Yes/, /^Yes/], stuck } = {}) {
  p.location = { x: 0.5, y: 64, z: 0.5 }; p.look = { x: 0, y: 0, z: 1 }; const t = await start("taunt"), g = t.golem, hp = p.max;
  const fight = async (n) => { for (let i = 0; i < n; i++) { t.foes.forEach((e, k) => { if (i % 3 === k) { e.applyDamage(8, { cause: "entityAttack", damagingEntity: g }); } if (!turns) e.last = { damagingEntity: g }; if (i % 3 === k) return; const foe = e.last?.damagingEntity ?? g; foe.applyDamage(2, { cause: "entityAttack", damagingEntity: e }); if (foe === p) e.location = { x: 0.5, y: 64, z: 2 }; }); p.hp = hp; await step(12); } };
  ok(t.foes.length === 3 && held()?.typeId === "mcrpg:iron_hammer", "a golem, three monsters, a hammer"); await fight(15); ok(t.d.step === "call" && t.d.golem0 > 3 && !t.d.me0, `they fight the golem (${t.d.step}, ${t.d.golem0})`);
  if (stuck) { await book(); await press(/doesn't work/); return over("taunt", want); }
  await use(); await step(10); ok(t.d.step === "after", `the taunt is seen (${t.d.step})`); await fight(18); for (const s of says) await press(s);
  return over("taunt", want);
}
await taunt("bad", { turns: false, says: [/^No/, /^Yes/] }); await taunt("bad", { stuck: true }); await taunt("bad", { says: [/^Yes/, /^No/] }); await taunt("ok");
// ---- the Rune Plane and the Rune Airship: a ship that goes where he looks at one speed, and the ways it can fail
async function ship(id, want, { says = [/^Yes/, /^Yes/, /^Yes/], moves = true, rises = true, throws, sinks = true, low, noItem, sideways } = {}) {
  p.location = { x: 0.5, y: 64, z: 0.5 }; p.look = { x: 0, y: 0, z: 1 }; const t = await start(id), type = `mcrpg:rune_${id}`, kept = { gc: p.getComponent, input: p.inputInfo.getMovementVector, button: p.inputInfo.getButtonState }; let on = false, m = { x: 0, y: 0 }, jump = false, e;
  p.getComponent = (n) => (n === "minecraft:riding" ? (on ? { entityRidingOn: e } : undefined) : kept.gc(n)); Object.assign(p.inputInfo, { getMovementVector: () => m, getButtonState: () => (jump ? "Pressed" : "Released") });
  ok(held()?.typeId === type, `${id}: in his hand (${held()?.typeId})`); if (noItem) { await book(); await press(/can't put/); } else { p.inv[p.selectedSlotIndex] = undefined; dim.spawnEntity(type, { x: 0.5, y: 64, z: 6.5 }); await step(6); }
  e = by(type)[0]; ok(!!e && t.d.step === "ride", `${id}: it's there (${t.d.step})`); e.families = ["inanimate", "rune_ship"]; world.getDimension = (d) => { if (d !== "overworld") throw new Error("unloaded"); return dim; }; let pr = 0; e.getProperty = () => pr; e.setProperty = (_k, v) => { pr = v; }; e.applyImpulse = () => { if (sinks) e.location = { ...e.location, y: Math.max(64, e.location.y - 0.2) }; }; const g0 = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:rideable" ? { getRiders: () => (on ? [p] : []) } : g0(n));
  const fly = async (n, stop) => { for (let i = 0; i < n && !stop?.(); i++) { const l = e.location, s = moves ? 0.35 : 0, side = sideways ? { x: -p.look.z, z: p.look.x } : p.look; if (on) { e.location = { x: l.x + side.x * m.y * s, y: Math.max(64, l.y + (rises && jump ? 0.25 : 0) + (m.y ? p.look.y * s : 0)), z: l.z + side.z * m.y * s }; p.location = { ...e.location, y: e.location.y + 0.3 }; } else if (p.location.y > 64) p.location = { ...p.location, y: Math.max(64, p.location.y - 0.3) }; e.isOnGround = e.location.y <= 64; p.isOnGround = !on && p.location.y <= 64; await step(); } };
  on = true; await fly(6); ok(t.d.step === "fly", `${id}: on it (${t.d.step})`); jump = true; m = { x: 0, y: 1 }; await fly(110, () => t.d.step === "end"); jump = false;
  if (throws) for (let k = 0; k < 2; k++) { on = false; await fly(60); ok(t.d.step === "ride", "thrown off: get on again"); on = true; await fly(8); }
  await fly(100, () => t.d.step === "end"); p.look = { x: 0, y: 0, z: -1 }; await fly(40, () => t.d.step === "end");
  if (["land", "off"].includes(t.d.step)) { p.look = V3({ x: 0, y: -1, z: -1 }); await fly(300, () => t.d.step === "off"); m = { x: 0, y: 0 }; p.look = { x: 0, y: 0, z: 1 }; if (low) { on = false; await fly(8); ok(t.d.step === "ride", `too low (${t.d.step})`); on = true; await fly(8); ok(t.d.step === "off", "and once more"); } jump = true; await fly(60); jump = false; on = false; await fly(700, () => t.d.step === "end"); }
  m = { x: 0, y: 0 }; for (const s of says) if (screen || t.question) await press(s); await over(id, want); ok(!by(type).length, `${id}: it's gone`); p.getComponent = kept.gc; Object.assign(p.inputInfo, { getMovementVector: kept.input, getButtonState: kept.button }); Object.assign(p, { isOnGround: true, location: { x: 0, y: 64, z: 0 } });
}
if (OWN.has("mcrpg:rune_plane")) {
  await ship("plane", "bad", { moves: false, rises: false }); ok(/FAILED move/.test(res("plane").n), "it says that it doesn't move"); await ship("plane", "bad", { rises: false }); ok(/FAILED rise/.test(res("plane").n), "or doesn't go up");
  await ship("plane", "bad", { throws: true }); ok(/FAILED thrown .*thrown 2/.test(res("plane").n), "or throws him off"); await ship("airship", "bad", { sinks: false }); ok(/FAILED sink .*sank no/.test(res("airship").n), "or stays in the air"); await ship("airship", "bad", { noItem: true });
  await ship("plane", "bad", { says: [/^No/, /^Yes/, /^Yes/] }); await ship("plane", "bad", { sideways: true }); ok(/FAILED steer .*off-look 90/.test(res("plane").n), "the line shows a ship that goes sideways"); await ship("plane", "ok", { low: true }); ok(/off-look [0-3] .*landed 1 hurt 0/.test(res("plane").n), "all measured"); await ship("airship", "ok");
}
// ---- 15. the Star Compass
async function compass(want, { says = [/^Yes/, /^Yes/, /^No/, /^Yes/], leave, twice, only } = {}) {
  p.location = { x: 0.5, y: 64, z: 0.5 }; p.yaw = 0; const mine = p.bed = { x: 7, y: 70, z: -9, dimension: dim }, t = await start(only ? "arm" : "compass");
  const turn = async (n = 60) => { for (let i = 0; i < n; i++) { p.yaw = (p.yaw + 7) % 360; await step(); } }, home = () => ok(p.bed?.x === mine.x && p.bed?.z === mine.z, "his own bed is back");
  ok(near("minecraft:red_wool") && p.bed.z === Math.floor(t.pillar.z), "a pillar, and his bed is there");
  await step(25); ok(held()?.typeId === "mcrpg:star_compass_00", `it points ahead (${held()?.typeId})`);
  if (!only) await turn(); ok(t.d.step === "walk" && (only || t.d.turn >= 12), `turned (${t.d.step}, ${t.d.turn})`);
  if (leave) { world.__emit("playerLeave", { playerId: p.id }); await step(3); ok(p.inv.filter(isCompass).length === 1, "he left with it"); world.__emit("playerSpawn", { player: p, initialSpawn: true }); await step(140); home(); ok(!near("minecraft:red_wool"), "the pillar went when he came back"); return over("compass", want); }
  for (let a = 0; a < 6.4; a += 0.05) { p.location = { x: t.pillar.x + 4 * Math.sin(a), y: 64, z: t.pillar.z + 4 * Math.cos(a) }; await step(); }
  for (const s of says.slice(0, 3)) await press(s);
  if (only) { home(); await over("arm", want); p.location = { x: 0, y: 64, z: 0 }; p.bed = undefined; p.yaw = 0; return undefined; }
  const slot = p.selectedSlotIndex; p.selectedSlotIndex = slot + 1; await turn(); ok(t.d.step === "use", `in the hotbar (${t.d.step})`); p.selectedSlotIndex = slot; await use(); await step(45);
  ok(t.d.step === "spin" && !p.bed, `no bed (${t.d.step})`); if (twice) p.inv[20] = new ItemStack("mcrpg:star_compass"); await step(110); await press(says[3]); p.inv[20] = twice ? undefined : p.inv[20]; await step(2);
  if (twice) p.inv = p.inv.map((x) => (isCompass(x) ? undefined : x)); home(); await over("compass", want); ok(!near("minecraft:red_wool"), "the pillar is gone"); p.location = { x: 0, y: 64, z: 0 }; p.bed = undefined; p.yaw = 0;
}
await compass("part", { leave: true }); await compass("bad", { twice: true }); await compass("bad", { says: [/^No/, /^No/, /^Yes/, /^No/] });
// the same fishing and pouch tests with a compass of his own turning in the bag: nothing may change, and there's always one of it
for (const [name, play] of [["fishing", fishing], ["pouch", () => pouch({ dropsOnUse: false }, "ok")], ["trinkets", () => trinkets("ok")]]) {
  await play(); const was = res(name).n; p.bed = { x: 40, y: 64, z: 40, dimension: dim }; p.inv[20] = new ItemStack("mcrpg:star_compass"); turning = { seen: new Set() };
  await play(); ok(!turning.wrong && turning.wrong !== 0 && turning.seen.size >= 12, `${name}: one compass at every moment (${turning.wrong}), and it turns (${turning.seen.size})`);
  ok(name === "fishing" ? res(name).v === "ok" && / wrong 0,.* nobag 0/.test(res(name).n) && was.split(" by ")[0] === res(name).n.split(" by ")[0] : res(name).n === was, `${name}: the same with a compass (${was} // ${res(name).n})`);
  turning = undefined; p.inv = p.inv.map((x) => (isCompass(x) ? undefined : x)); p.bed = undefined; p.yaw = 0;
}
await compass("ok"); await compass("ok", { only: true, says: [/^Yes/, /^Yes/, /^Yes/] }); await compass("bad", { only: true, says: [/^Yes/, /^No/, /^Yes/] });
// ---- 16. armor
async function armor(want, { craft = true, gaps, weaker = true, says = [/^Yes/, /^Yes/] } = {}) {
  p.eq.Head = new ItemStack("minecraft:iron_helmet");
  const t = await start("armor"), clear = (id) => { const i = find(id); if (i >= 0) p.inv[i] = undefined; }; ok(near("minecraft:crafting_table") && find("minecraft:paper") >= 0, "a table and paper");
  if (craft) { clear("minecraft:paper"); p.bag.addItem(new ItemStack("minecraft:empty_map", 2)); await step(3); clear("minecraft:empty_map"); clear("minecraft:iron_helmet"); p.bag.addItem(new ItemStack("origami:atlas_helmet")); await step(50); }
  else { await book(); await press(/doesn't work/); await step(3); }
  ok(t.d.step === "speed" && p.eq.Feet?.typeId === "origami:atlas_boots" && find("minecraft:iron_helmet") >= 0, `in Atlas armor, his helmet in the bag (${t.d.step})`);
  const get0 = p.getEffect; p.getEffect = (n) => (gaps && n === "speed" && system.currentTick % 40 < 3 ? undefined : get0.call(p, n));   // the game itself: the time left goes down
  const d = by("rbtest:dummy").at(-1); await swing(d, 1); await step(170); ok(!t.d.on, "not faster yet"); await step(60); ok(t.d.on > 9 && t.d.on < 12.5, `faster after ${t.d.on} s`); await step(130); await swing(d, 1); await step(70); await press(says[0]); p.getEffect = get0;
  ok(t.d.step === "weak" && p.eq.Head?.typeId === "mcrpg:castle_helmet", `in Castle armor (${t.d.step})`); await step(3); const h = by("minecraft:husk").at(-1); h.location = { x: p.location.x, y: 64, z: p.location.z + 2 };
  const bite = async (n) => { p.applyDamage(n, { cause: "entityAttack", damagingEntity: h }); await step(12); };
  await bite(5); await bite(5); await use(); await step(30); ok(t.d.weak, `Castle's Weakness (${JSON.stringify(h.fx.weakness)})`); await bite(weaker ? 3 : 5); await bite(weaker ? 3 : 5); await step(5); await press(says[1]);
  await step(3); clear("minecraft:iron_helmet"); await over("armor", want); ok(!Object.values(p.eq).some(Boolean), "nothing of it is worn any more");
}
await armor("bad", { craft: false }); await armor("bad", { gaps: true }); await armor("bad", { weaker: false }); await armor("bad", { says: [/^No/, /^No/] }); await armor("ok");
// ---- the short second tries: the recipes, the trap, the hook, the arm
async function recipes(want, { fails = [], cursor, list = /^Yes/ } = {}) {
  const t = await start("recipes"), clear = (id) => { const i = find(id); if (i >= 0) p.inv[i] = undefined; }, get = p.getComponent; let hand; p.getComponent = (n) => (n === "minecraft:cursor_inventory" ? { item: hand } : get(n));
  for (const [k, id, from] of [["knight", "mcrpg:knight_helmet", ["iron_helmet", "white_wool"]], ["atlas", "origami:atlas_helmet", ["iron_helmet", "empty_map"]], ["map", "minecraft:empty_map", ["paper"]]]) {
    await step(20); ok(t.d.step === k && !t.d[k] && from.every((x) => find(`minecraft:${x}`) >= 0), `${k}: what it takes, and nothing made yet (${t.d.step})`);
    if (fails.includes(k)) { await book(); await press(/doesn't work/); continue; }
    for (const x of from) clear(`minecraft:${x}`); if (cursor) hand = new ItemStack(id); else p.bag.addItem(new ItemStack(id)); await step(45); if (cursor) { p.bag.addItem(hand); hand = undefined; }
  }
  await press(list); p.getComponent = get; await over("recipes", want);
}
await recipes("ok"); await recipes("ok", { cursor: true }); await recipes("bad", { fails: ["atlas"] }); ok(/knight 1 atlas \? map 1 no: atlas/.test(res("recipes").n), res("recipes").n); await recipes("bad", { fails: ["map"] }); await recipes("bad", { list: /^No/ });
{
  p.look = { x: 0, y: -0.3, z: 1 }; const t = await start("bear"); for (let i = 0; i < 230; i++) await step(); p.look = { x: 0, y: 0.95, z: 0.3 }; for (let i = 0; i < 300 && !screen; i++) await step(); p.look = { x: 0, y: 0, z: 1 };
  ok(t.d.ground > 0 && t.d.sky > 0, `a trap both times (${t.d.ground}, ${t.d.sky})`); await press(/^Yes/); await step(150); await over("bear", "ok");
}
// ---- 17. seals
async function seals(want, { late = 1, kills, holds = true, flat, says = [/^Yes/, /^Yes/, /^No/] } = {}) {
  p.location = { x: 0.5, y: 64, z: 0.5 }; p.look = { x: 0, y: 0, z: 1 }; world.gameRules.keepInventory = false; const real = p.applyDamage;
  const t = await start("seals"); ok(world.gameRules.keepInventory === true, "he keeps his things"); await step(62); ok(p.location.y > 88, `up in the air (${p.location.y})`);
  p.isOnGround = false; for (let y = 25; y > 0; y -= 2.5) { p.location = { ...p.location, y: 64 + y }; await step(); }
  p.location = { ...p.location, y: 64 }; p.isOnGround = true;
  if (kills) { p.applyDamage(500, { cause: "fall" }); await step(30); p.dead = false; p.isValid = true; p.hp = 20; } else { const f = p.getEffect("absorption"), soak = f ? 4 * (f.amplifier + 1) : 0; ok(soak > 0, "extra hearts hold it off"); p.hp += soak; p.applyDamage(22, { cause: "fall" }); p.hp = Math.min(p.hp, 20); }
  await step(50); ok(t.d.step === "barbed" && (kills ? t.d.died : t.d.fall > 5 && t.d.fall < 13), `after the fall ${t.d.fall}`);
  const h = by("minecraft:husk").at(-1); h.location = { x: 0.5, y: 64, z: 2.5 };
  for (let i = 0; i < 3; i++) { await step(12); real.call(p, 3, { cause: "entityAttack", damagingEntity: h }); await step(2); } ok(t.d.pricks === 3, `Barbed three times (${t.d.pricks})`); await press(says[0]);
  ok(t.d.step === "bramble", "bramble"); p.pitch = -85; await use(); await step(3); p.pitch = 0;
  for (let i = 0; i < 3; i++) { await swing(h, 3); if (i) ok(h.fx.slowness?.amplifier >= 6, "held"); for (let k = 0; k < 20; k++) { if (!holds) h.location = { ...h.location, z: h.location.z - 0.1 }; await step(); } } await press(says[1]); ok(holds ? t.d.moved.every((x) => x < 0.05) : t.d.moved.every((x) => x > 0.5), `moved ${t.d.moved}`);
  ok(t.d.step === "gleaner", "gleaner"); const LOOT = { "minecraft:cow": ["beef", "leather"], "minecraft:sheep": ["mutton", "white_wool"], "minecraft:pig": ["porkchop"], "minecraft:chicken": ["chicken", "feather"] }, seen = new Set(W.entities.filter((e) => e.dead)); dim.spawnItem(new ItemStack("minecraft:diamond"), { x: 0.5, y: 64, z: 4 });
  for (let i = 0; i < 500 && t.d.step === "gleaner"; i++) { await step(); for (const e of W.entities) if (e.dead && LOOT[e.typeId] && !seen.has(e)) { seen.add(e); const l = { ...e.location }; if (!flat) system.runTimeout(() => LOOT[e.typeId].forEach((x) => dim.spawnItem(new ItemStack(`minecraft:${x}`, 1), l)), late); } }
  ok(t.d.kills === 6 && t.d.step === "everlast", `six animals (${t.d.kills})`); ok(!p.inv.some((x) => x && !/iron_sword|book/.test(x.typeId)) || t.d.drops > 0, "counted");
  await step(25); for (let i = 0; i < 12; i++) { const s = p.inv[p.selectedSlotIndex]; s.wear = (s.wear ?? 0) + 1; await swing(by("rbtest:dummy").at(-1), 1); } await step(100); ok(t.d.back >= 5 && t.d.lost >= 11, `Everlast gave ${t.d.back} of ${t.d.lost} back`); await press(says[2]); await over("seals", want); ok(W.entities.some((e) => e.isValid && e.stack?.typeId === "minecraft:diamond"), "his diamond on the ground stays"); W.entities.forEach((e) => { if (e.stack) e.isValid = false; });
  ok(world.gameRules.keepInventory === false, "the rule is back"); ok(!Object.values(p.eq).some(Boolean), "nothing worn"); p.location = { x: 0, y: 64, z: 0 };
}
await seals("bad", { kills: true }); await seals("bad", { late: 12 }); await seals("bad", { holds: false, says: [/^Yes/, /^No/, /^No/] }); await seals("bad", { flat: true }); await seals("bad", { says: [/^No/, /^Yes/, /^Yes/] }); await seals("ok");
await start("seals"); for (let i = 0; i < 5; i++) { await book(); await press(/doesn't work/); await step(3); } await over("seals", "bad"); await seals("ok");
// ---- the pages around the tests
await book(); ok(/All done/.test(screen.form.bd), `all done (${screen.form.bd})`); await press(/^Results/);
ok(screen.form.t.startsWith("§r§b§t§r"), "the wide page"); const text = screen.form.bd.replace(/§./g, "").split("\n"); ok(text.length === COUNT, `${COUNT} lines`); console.log("\n" + text.join("\n")); ok(warns.some((w) => w.includes("RESULTS on phone")), "and in the content log"); await press(/chat/); ok(p.said.at(-1).startsWith(`${COUNT}. ${B.TESTS.at(-1).name}`), "in the chat too");
p.clientSystemInfo.platformType = "Console"; p.inputInfo.lastInputModeUsed = "Gamepad"; await book(); if (COUNT > 15) ok(/^7 of 18/.test(screen.form.bd), `the PS5 has the seven that need both (${screen.form.bd})`); await closeForm();
p.isSneaking = true; await book(); p.isSneaking = false; ok(/PS5/.test(screen.form.t), "crouch: the results at once"); await closeForm();
// skipping, stopping, starting twice, no room, a full bag, a test that breaks
if (COUNT > 1) { await book(); await press(/^2\. /); await press(/Skip/); ok(res(B.TESTS[1].id).v === "skip", "skipped"); await closeForm(); }
await start("hammer"); await start("fathom"); ok(res("hammer").v === "part", "starting another one stops the first"); await book(); await press(/again/); ok(B.current(p)?.test.id === "fathom", "again"); await book(); await press(/Stop here/); await over("fathom", "part");
const roof = dim.getBlock; dim.getBlock = (l) => ({ ...roof(l), typeId: "minecraft:stone", isAir: false }); screen = undefined; B.begin(p, test("table")); await step(3); ok(!B.current(p) && /open, flat ground/.test(say()), `no room is said (${say()})`); dim.getBlock = roof; clean("no room");
p.inv = p.inv.map((x, i) => x ?? (i < 32 ? new ItemStack("minecraft:cobblestone", 64) : undefined)); B.begin(p, test("hold")); ok(!B.current(p) && /too full/.test(say()), "a full bag is said"); p.inv = p.inv.map((x) => (x?.typeId === "minecraft:cobblestone" ? undefined : x));
{ const bad = pages.map((f) => f.t).filter((t) => /^[\d.+-]/.test(t.replace(/§./g, ""))); ok(!bad.length, `no page title starts with a number (${[...new Set(bad)].join(", ")})`); }
const w = warns.filter((x) => !/^\[test\] (RESULTS|phone|PS5|PC|(rbtest|minecraft):\w+: rules)/.test(x) && !/no room for|not a valid entity/.test(x)); ok(!w.length, `nothing else in the log: ${[...new Set(w)].slice(0, 6).join(" || ")}`);
ok(!W.errors, `${W.errors} errors in event handlers`); ok(!unknown.size, `ids the game doesn't have: ${[...unknown]}`);
console.log(bad ? `\n${bad} BAD` : "\nall good"); process.exit(bad ? 1 : 0);
