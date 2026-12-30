// The Trinket Pouch: what each press does, what the bar beside the hotbar shows (read the way ui/hud_screen.json cuts it), and that nothing inside
// is ever lost or doubled. sh run_node.sh t_pouch.mjs   (with a file name behind it: writes the texts for tools/hud/pouch_show.py)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { ItemStack, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
const file = (id) => JSON.parse(readFileSync(`${process.env.RB_ITEMS}/${id.split(":")[1]}.json`, "utf8"))["minecraft:item"].components;
await import("./s/main.js");
const { TRINKETS } = await import("./s/engine/relics.js"), CH = await import("./s/engine/charges.js"), P = await import("./s/engine/pouch.js"), H = await import("./s/engine/hud.js"), I = await import("./s/engine/hud_icons.js");
const { st } = await import("./s/engine/state.js"), C = await import("./s/engine/classes.js"), { lowTrinkets } = await import("./s/engine/relics.js"), { itemLore } = await import("./s/engine/lore.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
globalThis.__durable = Object.fromEntries(Object.entries(TRINKETS).filter(([, t]) => t.charges).map(([id]) => [id, 1000]));
let skew = 0; const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50 + skew;
// a bundle the way John's tests of Dec 30 showed it: three go in, a new one takes addItem only, and what addItem answers says nothing
let refuse = false; const A = ItemStack.prototype, clone = A.clone, get = A.getComponent;
A.clone = function () { const c = clone.call(this); if (this.box) c.box = this.box.map((x) => x.clone()); return c; };
A.getComponent = function (n) {
  if (n !== "minecraft:inventory" || this.typeId !== P.POUCH) return get.call(this, n);
  const box = (this.box ??= []);
  return { container: { get size() { return box.length; }, getItem: (i) => box[i]?.clone(), setItem() { throw new Error("no such slot"); }, addItem(s) { if (refuse) throw new Error("rules"); if (box.length > 2) return s; box.push(s.clone()); return s; } } };
};
const w = newWorld({ wall: 60 }), p = addPlayer("me"); w.players = [p]; p.dp["mcrpg:started"] = true; p.isInWater = false; p.onScreenDisplay = { setTitle() {}, setActionBar() {} };
const pouch = (...ids) => { const s = new ItemStack(P.POUCH); for (const id of ids) s.getComponent("minecraft:inventory").container.addItem(new ItemStack(`mcrpg:${id}`)); p.inv = []; p.inv[0] = s; p.selectedSlotIndex = 0; delete p.dp["mcrpg:pouch_pick"]; };
const names = () => P.inside(p.inv[0]).map((x) => x.typeId.slice(6)).join(), left = (id) => Math.floor(CH.chargesOf(p, TRINKETS, `mcrpg:${id}`) + 1e-6);
p.getSpawnPoint = () => undefined;
let cancelled; const press = async (sneak = false, wait = 12) => { p.isSneaking = sneak; const ev = { source: p, itemStack: p.inv[0].clone(), cancel: false }; world.__emit("before_itemUse", ev); await run(1); cancelled = ev.cancel; if (!ev.cancel) world.__emit("itemUse", ev); await run(wait - 1 || 1); p.isSneaking = false; };
// the bar, through the screen file's own cuts
const RP = process.env.RB_ITEMS + "/../../resource_pack/", ui = JSON.parse(readFileSync(RP + "ui/hud_screen.json", "utf8")), out = [];
const cuts = Object.fromEntries(ui.rb_spells.controls.find((c) => c.row).row.controls.map((c) => Object.entries(c)[0]).filter(([k]) => /^[bio]\d\d$/.test(k)).map(([k, v]) => { const m = v.bindings[0].source_property_name.match(/'([^']+)' \+ \(\('%\.(\d+)s'.*'%\.(\d+)s'/); return [k, (s) => m[1] + s.slice(+m[3], +m[2])]; }));
const TR = Object.fromEntries(Object.entries(I.TRINKET_CODE).map(([k, v]) => [v, k.slice(6)]));
/** "[vine_hook 2] echo_bell 1 star_compass ~ _" : [picked], a free place is _, red has an exclamation mark, ~ never runs out. */
function bar(name) {
  const h = H.buildHud(p), t = {}; if (name) out.push({ name, title: h.title, sub: h.subtitle });
  if (!h.title.includes("#")) return "none";
  for (const [k, cut] of Object.entries(cuts)) { const f = cut(h.subtitle); if (!existsSync(RP + f + ".png")) return `no picture ${f}`; t[k] = f; }
  return [0, 1, 2, 3].map((c) => {
    const cell = t[`o${c}0`].at(-1), id = t[`i${c}0`].slice(-2), tab = t[`b${c}1`].at(-1), num = t[`i${c}1`].slice(-2), on = I.CHARGE_CODE[0].indexOf(num), off = I.CHARGE_CODE[1].indexOf(num);
    if (cell === "Q") return ""; if (id === "aa") return "_";
    if ((tab === "U") !== on >= 0 || (tab === "V") !== off >= 0 || (tab === "U") !== "ST".includes(cell)) return "tab and cell disagree";
    const n = Math.max(on, off), s = `${TR[id]} ${n === 7 ? "~" : n}${cell === "T" ? "!" : ""}`; return tab === "U" ? `[${s}]` : s;
  }).filter(Boolean).join(" ");
}
// ---- the files say the same as the code
const reusable = Object.keys(TRINKETS).filter((id) => !TRINKETS[id].one), needles = Array.from({ length: 16 }, (_, k) => `mcrpg:star_compass_${String(k).padStart(2, "0")}`), item = file(P.POUCH);
ok([...item["minecraft:storage_item"].allowed_items].sort().join() === [...reusable, ...needles].sort().join(), `${reusable.length} trinkets and the compass's 16 needles may go in; Jack Bomb and Plague Vial may not`);
const fits = [...reusable, ...needles].every((id) => { const c = file(id); return c["minecraft:storage_item"]?.max_slots === 1 && c["minecraft:storage_weight_modifier"].weight_in_storage_item * 3 === item["minecraft:storage_weight_limit"].max_weight_limit && !c["minecraft:bundle_interaction"]; });
ok(fits, "each weighs a third of the pouch, as the charms that worked on John's PS5");
ok(reusable.every((id) => I.TRINKET_CODE[id]) && Math.max(...reusable.map((id) => TRINKETS[id].charges ?? 0)) <= 6 && I.CHARGE_CODE[0].length === 8, "each has a picture and enough numbers for the bar");
ok(itemLore(P.POUCH).length > 2 && item["minecraft:max_stack_size"] === 1, "it says how to use it");
// ---- found in chests (John, Dec 30), never crafted
{
  const chest = (f) => JSON.parse(readFileSync(`${process.env.RB_ITEMS}/../loot_tables/chests/${f}.json`, "utf8")).pools.filter((q) => q.entries.some((e) => e.name === P.POUCH)).map(({ rolls, entries: [a, b, c] }) => rolls === 1 && !c && b.type === "empty" && a.weight + b.weight === 100 && a.weight).join();
  ok(chest("end_city_treasure") === "20" && chest("woodland_mansion") === "25" && !["simple_dungeon", "shipwrecktreasure", "abandoned_mineshaft"].some(chest) && !existsSync(`${process.env.RB_ITEMS}/../recipes/trinket_pouch.json`), "in an End city 20%, a woodland mansion 25% of the chests, and it has no recipe");
}
// ---- the bar
await run(25); pouch(); ok(bar("empty") === "_ _ _", `an empty pouch: three free places, even with no class (${bar()})`);
C.setClass(p, "mage"); await run(5);
pouch("echo_bell", "star_compass", "raven_feather"); await run(25); ok(bar("three") === "[echo_bell 2] star_compass ~ raven_feather 4", `three trinkets with their charges (${bar()})`);
p.selectedSlotIndex = 1; ok(bar() === "none", "another slot in hand: the bar is gone"); p.selectedSlotIndex = 0;
// ---- crouch: the next one
await press(true); ok(cancelled && bar("next") === "echo_bell 2 [star_compass ~] raven_feather 4" && names() === "echo_bell,star_compass,raven_feather", `crouch + right-click: the frame moves over (${bar()})`);
await press(true); ok(/\[raven/.test(bar()), "and again"); await press(true); ok(/\[echo/.test(bar()), "then from the start");
for (let k = 0; k < 10; k++) await press(true, 4); ok(/\[star/.test(bar()), "the button held down is one step"); await run(12);
await press(true);
// ---- right-click: use it
await press(); ok(cancelled && p.fx.slow_falling && left("raven_feather") === 3 && bar() === "echo_bell 2 star_compass ~ [raven_feather 3]" && names() === "echo_bell,star_compass,raven_feather", `right-click uses the picked one and takes its charge, inside the pouch (${bar()})`);
for (let k = 0; k < 3; k++) await press(); ok(bar("dry") === "echo_bell 2 star_compass ~ [raven_feather 0!]", `no charge left: red (${bar()})`);
p.fx = {}; await press(); ok(!p.fx.slow_falling && left("raven_feather") === 0, "and it does nothing");
skew += 81000; await run(40); ok(left("raven_feather") === 1 && bar() === "echo_bell 2 star_compass ~ [raven_feather 1]", `a charge comes back in the pouch (${bar()})`);
// ---- taken out by hand: its charges come along, and the next one is picked
const f = p.inv[0].box.pop(); p.inv[5] = f; ok(bar("two") === "[echo_bell 2] star_compass ~ _" && left("raven_feather") === 1, `the picked one taken out: another is picked (${bar()})`);
// ---- one that works by itself
pouch("saints_knucklebone", "echo_bell"); await run(25); ok(bar() === "saints_knucklebone 3 [echo_bell 2] _", `the Knucklebone is never the picked one (${bar()})`); await press(true); ok(/\[echo/.test(bar()), "crouch doesn't pick it either");
p.hp = 3; lowTrinkets(p); ok(left("saints_knucklebone") === 2 && /knucklebone 2/.test(bar()), "it guards you from inside the pouch"); p.hp = 20;
pouch("saints_knucklebone"); await press(); ok(left("saints_knucklebone") === 3 && bar() === "saints_knucklebone 3 _ _", "alone in there, right-click does nothing");
// ---- odd ones
pouch("vine_hook", "vine_hook", "tide_pearl"); ok(bar() === "[vine_hook 6] tide_pearl 2", `two of a kind share a place in the bar and their charges (${bar()})`);
// the Vine Hook's charges only come back on the ground (charges.js write's `wait`), from inside the pouch too
w.wall = 12; p.isOnGround = false; await press(); ok(left("vine_hook") === 5 && P.inside(p.inv[0]).length === 3, `the Vine Hook works from the pouch (${bar()})`);
skew += 9000; await run(40); ok(left("vine_hook") === 5, "none comes back in the air"); st(p).hook = undefined; w.wall = 60; p.isOnGround = true; await run(25); skew += 9000; await run(40); ok(left("vine_hook") === 6 && names() === "vine_hook,vine_hook,tide_pearl", `on the ground it does (${bar()})`);
pouch("star_compass_07", "tide_pearl"); ok(bar() === "[star_compass ~] tide_pearl 2 _", "a compass goes in with its needle"); await press(); ok(names() === "star_compass_07,tide_pearl", "and can be used");
pouch("raven_feather", "tide_pearl"); refuse = true; await press(); ok(names() === "raven_feather,tide_pearl" && problems().join().includes("couldn't write"), "a bundle that refuses: nothing inside is lost, and the log says it"); refuse = false;
// ---- 400 random moves: always the same trinkets, in the pouch or in the bag
pouch("raven_feather", "tide_pearl", "ember_lantern"); let seed = 7, bad = 0; const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n, count = () => [...P.inside(p.inv[0]), ...p.inv.slice(1).filter(Boolean)].map((x) => x.typeId).sort().join(), all = count();
for (let k = 0; k < 400; k++) {
  const m = rnd(5), box = p.inv[0].box ??= [];
  if (m < 2) await press(m === 1, 1 + rnd(10)); else if (m === 2 && box.length) p.inv[10 + k % 5] === undefined && (p.inv[10 + k % 5] = box.splice(rnd(box.length), 1)[0]); else if (m === 3) { const i = p.inv.findIndex((x, j) => j && x); if (i > 0 && box.length < 3) { box.push(p.inv[i]); p.inv[i] = undefined; } } else { skew += rnd(60000); await run(1 + rnd(30)); }
  if (count() !== all || /no picture|disagree/.test(bar())) bad++;
}
ok(!bad, `400 random moves: nothing lost, nothing doubled (${bad})`);
p.msgs.length = 0; pouch(); await press(); await press(true); ok(!p.msgs.length && st(p).refused.no > 0, "an empty pouch only knocks, with no text");
const pr = problems(); ok(!pr.length, `nothing Minecraft would refuse ${pr.slice(0, 3)}`);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(fails ? `${fails} FAILED` : "all good"); process.exit(fails ? 1 : 0);
