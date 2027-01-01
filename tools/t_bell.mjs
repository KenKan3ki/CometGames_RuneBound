// 0.83.0 (branch rune-machines): the Call Bell. Fuel in, a ring brings your summons and tamed pets to it, leaves others' and a guard at its post alone, costs fuel only when somebody comes, and packs up.
// Whether the button shows, the bell swings and the ring is heard can only be tried in the game. Run: sh run_node.sh t_bell.mjs
import { readFileSync } from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { BELL, COST, RING, stateOf, useBell } = await import("./s/engine/bell.js"), { FULL, USED } = await import("./s/engine/fuel.js"), { forget } = await import("./s/engine/state.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const BP = process.env.RB_ITEMS + "/..", RP = BP + "/../resource_pack", read = (f) => JSON.parse(readFileSync(f, "utf8"));
globalThis.__durable = { [USED]: 1000 };
const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50;

{ const e = read(`${BP}/entities/rune_bell.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_bell.entity.json`)["minecraft:client_entity"].description, a = read(`${RP}/animations/rune_bell.animation.json`).animations["animation.mcrpg.rune_bell.ring"];
  ok(!c["minecraft:rideable"] && c["minecraft:type_family"].family.includes("rune_bell") && c["minecraft:interact"].interactions[0].interact_text && e.description.properties["mcrpg:lit"] && e.description.properties["mcrpg:ring"], "nobody rides it, the button has a text, and it knows when it's lit and when it rings");
  ok(Object.keys(d.textures).join() === "cold,lit" && d.scripts.animate[0] === "ring" && a.bones.bell.rotation[0].includes("variable.ring"), "cold and lit, and the bell swings while it rings");
  const r = read(`${BP}/recipes/rune_bell.json`)["minecraft:recipe_shaped"];
  ok(read(`${BP}/items/rune_bell.json`)["minecraft:item"].components["minecraft:entity_placer"].entity === BELL && r.key.B.item === "minecraft:bell" && r.key.P.tag === "minecraft:planks", "the item places it, and it's made from a bell"); }

const w = newWorld({ wall: 1e6 }); forget("keeper"); forget("other");
const p = addPlayer("keeper"), q = addPlayer("other", 30, 0); p.dp["mcrpg:started"] = q.dp["mcrpg:started"] = true; w.players = [p, q];
const bell = w.dim.spawnEntity(BELL, { x: 0, y: 64, z: 0 }); bell.families = ["inanimate", "rune_bell"]; bell.props = { "mcrpg:lit": 0, "mcrpg:ring": 0 };
world.getDimension = (d) => { if (d !== "overworld") throw new Error("unloaded"); return w.dim; };
const wolf = addMob("wolf", 200, 40, { type: "minecraft:wolf", families: ["wolf"], owner: p.id });
const cat = addMob("cat", -300, 10, { type: "minecraft:cat", families: ["cat"], owner: q.id });
const golem = addMob("golem", 0, 500, { type: "mcrpg:stone_golem", families: ["mcrpg_minion"] }); golem.dp["mcrpg:owner"] = p.id;
const guard = addMob("guard", 40, -40, { type: "mcrpg:rune_sentinel", families: ["mcrpg_minion"] }); guard.dp["mcrpg:owner"] = p.id; guard.dp["mcrpg:post"] = JSON.stringify({ x: 40, y: 64, z: -40 });
const zombie = addMob("zombie", 20, 20);
const near = (e) => Math.hypot(e.location.x, e.location.z) < 4, has = (who, id) => who.inv.reduce((n, x) => n + (x?.typeId === id ? x.amount : 0), 0);

p.inv[0] = undefined; useBell(p, bell); ok(!near(wolf) && !near(golem) && bell.props["mcrpg:ring"] === 0, "with no fuel it doesn't ring");
p.inv[0] = new ItemStack(FULL, 2); useBell(p, bell); ok(p.inv[0]?.amount === 1 && stateOf(bell).c === 100 && bell.props["mcrpg:lit"] === 1, "use it with Refined Amethyst: one crystal goes in and the Call rune lights");
p.inv[0] = undefined; useBell(p, bell);
ok(near(wolf) && near(golem), "use it with an empty hand: your pet wolf from 200 blocks and your summon from 500 come to it");
ok(!near(cat) && !near(guard) && !near(zombie), "someone else's cat, your guard at its post and a zombie stay where they are");
ok(wolf.location.y === 64 && golem.location.y === 64 && Math.abs(Math.hypot(wolf.location.x, wolf.location.z) - 2.5) < 0.1, "they stand on the ground around it, not inside it");
ok(stateOf(bell).c === 100 - COST && bell.props["mcrpg:ring"] === 1, `the ring took ${COST} of the crystal, and the bell swings`);
wolf.location = { x: 90, y: 64, z: 0 }; useBell(p, bell); ok(!near(wolf) && stateOf(bell).c === 100 - COST, "use it again while it still swings: nothing");
await run(RING + 5); ok(bell.props["mcrpg:ring"] === 0, "then it stops");
const cat0 = cat.location; cat.isValid = false; q.inv[0] = undefined; useBell(q, bell); ok(stateOf(bell).c === 100 - COST, "when nothing of yours is loaded, it rings for nothing and that costs nothing");
cat.isValid = true; cat.location = cat0; await run(RING + 5);
useBell(q, bell); ok(near(cat) && !near(wolf) && stateOf(bell).c === 100 - 2 * COST, "each player's ring calls only their own");
const s = stateOf(bell); s.c = COST - 1; bell.dp["mcrpg:bell"] = JSON.stringify(s); await run(RING + 5); wolf.location = { x: 90, y: 64, z: 0 };
useBell(p, bell); ok(!near(wolf), "with less fuel than a ring it won't ring");
p.isSneaking = true; const before = has(p, FULL) + has(p, USED); useBell(p, bell);
ok(!bell.isValid && has(p, FULL) + has(p, USED) === before + 1 && has(p, BELL) === 1, "crouch and use it with an empty hand: its crystal comes back and it's packed up");
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x)); ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 4).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
