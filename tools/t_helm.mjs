// 0.74.0 checks: the pilot of a Rune Plane or a Rune Airship can't cast (John: "no casting"). Every button, hits with a weapon and the imbue seal; armor answers by itself, but moves nobody
// out of the seat; passengers and riders of anything else cast. Run: sh run_node.sh t_helm.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, world } from "./runesim.mjs";
await import("./s/main.js");
const C = await import("./s/engine/classes.js"), { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { steers } = await import("./s/engine/helm.js"), { tryImbue } = await import("./s/engine/imbue.js"), { startDraw } = await import("./s/events/bow.js");
let bad = 0, n = 0, p, mate, mob, w, ship, sounds, texts; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const raw = (type, binds) => { const it = new ItemStack(type); it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds, seals: [] })); it.setDynamicProperty("mcrpg:gear_id", `h${++n}`); return it; };
/** seat: 0 the pilot, 1 a passenger, -1 nobody's aboard. */
async function scene(cls, weapon, { hand = {}, armor = {}, seat = 0, on = "mcrpg:rune_airship" } = {}) {
  w = newWorld(); await run(1); p = addPlayer("me"); mate = addPlayer("mate", 0, -1); w.players = [p, mate]; for (const x of ["me", "mate"]) forget(x);
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 50, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = raw(weapon, hand); p.eq.Chest = raw("minecraft:iron_chestplate", armor); mob = addMob("m", 0, 2.2, { max: 1000 }); p.look = { x: 0, y: -0.2, z: 0.98 };
  const crew = seat < 0 ? [] : seat ? [mate, p] : [p, mate]; ship = { typeId: on, isValid: true, getProperty: () => 2, getComponent: () => ({ getRiders: () => crew }) };
  for (const x of crew) { const get = x.getComponent.bind(x); x.getComponent = (c) => (c === "minecraft:riding" ? { entityRidingOn: ship } : get(c)); }
  await run(20); C.setRes(p, cls, 100); p.dp["mcrpg:mana"] = 100; sounds = []; texts = p.msgs.length; p.playSound = (id) => sounds.push(id);
}
const cast = () => 1000 - mob.hp > 0, fire = (name) => world.__emit(name, { source: p, itemStack: p.inv[0].clone() });
const WAND = "mcrpg:wand", bolt = { use: ["arcane_bolt"], use_sneak: ["arcane_bolt"], hold: ["arcane_bolt"] };

await scene("mage", WAND, { hand: bolt }); ok(steers(p) && !steers(mate), "the first one in the seat steers");
for (const a of ["use", "use_sneak", "hold"]) { await scene("mage", WAND, { hand: bolt }); castAction(p, a); await run(30); ok(!cast() && p.dp["mcrpg:mana"] >= 100 && sounds.includes("note.bass") && !p.msgs.slice(texts).some((t) => /can't|cast|steer/i.test(t)), `${a}: nothing goes off, nothing is spent, a dull knock and no text`); }
await scene("mage", WAND, { hand: bolt }); fire("itemUse"); fire("itemStartUse"); await run(50); ok(!cast() && !p.fx.slowness, "a held button: no channel, no slowness"); fire("itemReleaseUse"); await run(10); ok(!cast(), "nor when it's let go");
for (const [seat, on, m] of [[1, "mcrpg:rune_airship", "a passenger casts"], [-1, "", "so does somebody on foot"], [0, "mcrpg:sky_manta", "and somebody on the Sky Manta"], [0, "mcrpg:rune_sling", "and in the Rune Sling"], [0, "mcrpg:rune_raft", "and at the front of the Rune Raft"]]) { await scene("mage", WAND, { hand: bolt, seat, on }); castAction(p, "use"); await run(30); ok(cast(), m); }

const strike = { hand: { hit_mob: ["rend"] } }, swing = async () => { for (let k = 0; k < 20; k++) { castAction(p, "hit_mob", { event: { mob } }); await run(12); } };
await scene("barbarian", "minecraft:iron_axe", { ...strike, seat: 1 }); await swing(); const other = cast();
await scene("barbarian", "minecraft:iron_axe", strike); await swing(); ok(other && !cast() && !sounds.includes("note.bass"), "Strike: hits set nothing off, without a knock at every swing");
await scene("ranger", "minecraft:bow", { hand: { draw: ["power_shot"] } }); startDraw(p); await run(60); ok(!sounds.includes("chime.amethyst_block"), "the bow doesn't say that a skill shot is ready");

const hurt = (hearts) => castAction(p, "hurt", { amount: hearts, event: { by: mob, damage: hearts * 2 } });
await scene("vanguard", "minecraft:mace", { armor: { hurt: ["brace"] } }); hurt(3); await run(3); ok(p.getEffect("resistance"), "Guard: armor still answers a hit by itself");
const stay = async (seat) => { await scene("mage", WAND, { armor: { hurt: ["blink"] }, seat }); w.wall = 60; const at = { ...p.location }; hurt(20); await run(20); return Math.hypot(p.location.x - at.x, p.location.z - at.z) < 0.5; };
ok(!(await stay(-1)) && (await stay(0)), "but Blink on armor doesn't take the pilot out of the seat");
await scene("mage", WAND, { hand: bolt }); tryImbue(p); await run(2); ok(!st(p).imbue && sounds.includes("note.bass"), "nor does the imbue seal go off");
console.log(bad ? `${bad} FAILED` : "all fine"); process.exit(bad ? 1 : 0);
