// 0.82.0 (branch rune-machines): the Rune Ballista. Its gunner turns it and attacks to shoot; left alone with fuel it shoots the nearest monster it can see, never a summon; each bolt burns fuel.
// How it aims in the game, and whether an attack from the seat reaches the script, can only be tried there. Run: sh run_node.sh t_ballista.mjs
import { readFileSync } from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { BALLISTA, RELOAD, COST, tend, muzzle } = await import("./s/engine/ballista.js"), { FULL, USED, fuelIn } = await import("./s/engine/fuel.js"), { forget } = await import("./s/engine/state.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const BP = process.env.RB_ITEMS + "/..", RP = BP + "/../resource_pack", read = (f) => JSON.parse(readFileSync(f, "utf8"));
globalThis.__durable = { [USED]: 1000 };
const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50;

{ const e = read(`${BP}/entities/rune_ballista.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_ballista.entity.json`)["minecraft:client_entity"].description;
  ok(c["minecraft:rideable"].seats.length === 1 && c["minecraft:equippable"] && c["minecraft:inventory"].container_type === "horse" && !c["minecraft:type_family"].family.includes("rune_ship") && !c["minecraft:pushable_by_entity"], "one seat, a crystal slot, nobody shoves it, and it isn't in the ships' fuel loop");
  ok(d.render_controllers[0] === "controller.render.mcrpg.rune_ballista" && Object.keys(d.textures).join() === "cold,lit" && read(`${RP}/animations/rune_ballista.animation.json`).animations["animation.mcrpg.rune_ballista.fly"].bones.bolt, "lit while it has fuel, and the bolt goes when it shoots"); }

const w = newWorld({ wall: 1e6 }); forget("gun"); const p = addPlayer("gun", 0, 20); p.dp["mcrpg:started"] = true; w.players = [p];
const b = w.dim.spawnEntity(BALLISTA, { x: 0, y: 64, z: 0 }); b.families = ["rune_ballista"]; b.props = { "mcrpg:fuel": 2, "mcrpg:height": 0 };
const slots = [undefined], riders = [];
b.getComponent = (n) => (n === "minecraft:rideable" ? { getRiders: () => riders } : n === "minecraft:inventory" ? { container: { size: 1, getItem: (i) => slots[i]?.clone(), setItem: (i, x) => { slots[i] = x?.clone(); } } } : undefined);
world.getDimension = (d) => { if (d !== "overworld") throw new Error("unloaded"); return w.dim; };
const shots = () => w.arrows.length;
const zombie = addMob("z", 0, -12, { families: ["monster", "zombie"], max: 20 });
await run(60); ok(!shots() && b.props["mcrpg:fuel"] === 0, "with no fuel it's cold and shoots nothing");
slots[0] = new ItemStack(FULL, 1); await run(RELOAD + 4);
ok(shots() >= 1 && b.props["mcrpg:fuel"] === 2, "with fuel and nobody in it, it shoots at a monster in front");
const a = w.arrows[0]; ok(zombie.hp < 20 && !a.own, `the bolt hits the monster (${20 - zombie.hp} damage) and belongs to nobody`);
await run(RELOAD * 3); ok(shots() >= 3 && fuelIn(slots[0]) <= 100 - 3 * COST, `it keeps shooting, once every ${RELOAD / 20} seconds, and each bolt burns fuel`);
zombie.isValid = false; zombie.dead = true; const minion = addMob("m", 8, 0, { families: ["monster", "mcrpg_minion"], max: 20 }); const n1 = shots(); await run(RELOAD * 2);
ok(shots() === n1, "it never shoots a summon");
minion.isValid = false; const side = addMob("s", 10, 2, { families: ["monster"], max: 20 }); const n2 = shots(); await run(RELOAD + 4);
const yaw = b.getRotation().y, m = muzzle(b); ok(shots() > n2 && m.x > 1.5 && Math.abs(m.z) < 1.5, `it turns to the nearest one it can see, and shoots it (turned to ${yaw.toFixed(0)} degrees)`);
side.isValid = false; side.dead = true;
riders.push(p); p.rot = { x: 0, y: 180 }; p.look = { x: 0, y: 0, z: -1 }; { const was = p.getComponent.bind(p); p.getComponent = (n) => (n === "minecraft:riding" ? { entityRidingOn: b } : was(n)); }
const swing = (swingSource) => world.__emit("playerSwingStart", { player: p, swingSource });
const n3 = shots(); await run(RELOAD + 4); ok(shots() === n3 && Math.abs(((b.getRotation().y % 360) + 360) % 360 - 180) < 1, "a gunner in the seat turns it with their look, and it waits for them");
p.isJumping = true; swing("Interact"); await run(6); p.isJumping = false; ok(shots() === n3, "a jump or using something doesn't shoot: a jump gets you off");
swing("Attack"); await run(3); ok(shots() === n3 + 1 && w.arrows.at(-1).own === p && w.arrows.at(-1).v.z < -2, "they attack: one bolt where they look, and it's theirs");
swing("Attack"); await run(5); ok(shots() === n3 + 1, "attacking again doesn't shoot before it has reloaded");
{ const ev = { player: p, block: {}, cancel: false }; world.__emit("before_playerBreakBlock", ev); await run(1); ok(ev.cancel, "shooting breaks no block"); }
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x)); ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 4).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
