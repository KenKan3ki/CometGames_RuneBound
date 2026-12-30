// 0.66.0: Fishing (skills/fishing.js): what counts as a catch, its XP, the second fish and the three perks. sh run_node.sh t_fishing.mjs
import { ItemStack, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const S = await import("./s/skills/side.js"), { SIDE_SKILLS } = await import("./s/engine/stats.js");
let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok  " : "FAIL"} ${t}`); if (!c) bad++; };
let roll = 0.999; Math.random = () => roll;
const HOOK = "minecraft:fishing_hook", ROD = "minecraft:fishing_rod", POND = { x: 0, y: 63, z: 8 };
let W, p, n = 0, gave = [];
/** A new angler of this level, a rod in hand. */
function angler(lvl, mode) {
  W = newWorld(); W.wall = 200; gave = []; W.hooks = [];
  p = addPlayer(`p${++n}`); p.inv[0] = new ItemStack(ROD); p.setDynamicProperty("mcrpg:side", JSON.stringify({ fishing: { lvl, xp: 0 } }));
  if (mode) p.getGameMode = () => mode;
  const near = W.dim.getEntities;
  W.dim.getEntities = (o = {}) => (o.type === HOOK ? W.hooks.filter((h) => !h.gone) : near(o));
  W.dim.spawnItem = (s, at) => { const e = item(s, at); gave.push(e); return e; };
}
const item = (stack, at) => ({ id: `i${++n}`, typeId: "minecraft:item", dimension: W.dim, location: { ...at }, isValid: true, getComponent: () => ({ itemStack: stack }), getVelocity: () => ({ x: 0, y: 0.3, z: -0.4 }), clearVelocity() {}, applyImpulse(v) { this.pushed = v; }, remove() { this.isValid = false; } });
/** Cast, wait, reel in. what: the item that shows up then. o: { away: blocks from the bobber, wait: ticks after it, owner } */
async function reel(what, { away = 1, wait = 0, owner = p } = {}) {
  const h = { id: `h${++n}`, typeId: HOOK, dimension: W.dim, getComponent: () => ({ owner }), get location() { if (this.gone) throw new Error("gone"); return POND; } };
  W.hooks.push(h); await run(30);
  world.__emit("before_entityRemove", { removedEntity: { id: h.id, location: POND } });
  const e = what && item(typeof what === "string" ? new ItemStack(what) : what, { ...POND, x: POND.x + away });
  if (!wait && e) world.__emit("entitySpawn", { entity: e, cause: "Spawned" });
  await run(1); h.gone = true;
  if (wait) { await run(wait - 1); if (e) world.__emit("entitySpawn", { entity: e, cause: "Spawned" }); }
  await run(8);
  return e;
}
const xp = () => S.progress(p, "fishing").xp, got = () => gave.map((e) => e.getComponent().itemStack.typeId.replace(/^.*:/, "")).join();

angler(9); await reel("minecraft:cod"); ok(xp() === 25 && !gave.length, "a fish: 25 XP, nothing extra at an unlucky roll");
await reel(); ok(xp() === 25, "an empty line gives nothing"); await reel("minecraft:cod", { away: 4 }); ok(xp() === 25, "an item 4 blocks from the bobber isn't a catch");
S.forgetSide(p.id); ok(xp() === 25, "kept on the player");
angler(9); await reel("minecraft:cod", { wait: 5 }); ok(xp() === 0, "nor one that shows up a quarter of a second later");
world.__emit("entitySpawn", { entity: item(new ItemStack("minecraft:cod"), POND), cause: "Spawned" }); await run(8); ok(xp() === 0, "nor a fish that falls with no line out");
await reel("minecraft:cod", { owner: { id: "someone else" } }); ok(xp() === 0, "somebody else's line is theirs");
await reel("minecraft:bowl"); ok(xp() === 10, "junk: 10 XP"); await reel("minecraft:name_tag"); ok(xp() === 70, "treasure: 60 XP");
{ const rod = new ItemStack(ROD); const plain = rod.getComponent.bind(rod); rod.getComponent = (k) => (k === "minecraft:enchantable" ? { getEnchantments: () => [{}] } : plain(k)); await reel(rod); ok(xp() === 130, "an enchanted rod is treasure"); await reel(ROD); ok(xp() === 140, "a plain rod is junk"); }
angler(9); roll = 0.08; await reel("minecraft:salmon"); ok(got() === "salmon", `a lucky roll brings the same fish again (${got()})`); gave.length = 0; await reel("minecraft:bowl"); ok(!gave.length, "never a second bowl, and no sea finds below level 10");
angler(10); roll = 0.19; await reel("minecraft:cod"); ok(got() === "ink_sac", `Sea Finds at 10: 1 in 5 (${got()})`); gave.length = 0; roll = 0.21; await reel("minecraft:cod"); ok(!gave.length, "not at 21%");
angler(20); roll = 0.039; await reel("minecraft:bowl"); ok(/worn_scroll/.test(got()), `Message in a Bottle at 20: 1 in 25 (${got()})`);
angler(30); roll = 0.999; { const e = await reel("minecraft:bowl"); ok(!e.isValid && got() === "salmon" && gave[0].pushed?.z === -0.4, `Master Angler at 30: a fish flies on in the junk's place (${got()})`); }
angler(5, "Creative"); await reel("minecraft:cod"); ok(xp() === 0, "none in creative");
angler(5); p.inv[0] = new ItemStack("minecraft:stick"); await reel("minecraft:cod"); ok(xp() === 0, "no rod in hand, no line to follow");
ok(SIDE_SKILLS.some((x) => x.id === "fishing"), "Fishing is on the stats screen");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
