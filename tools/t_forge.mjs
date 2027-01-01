// 0.80.0 (branch rune-machines): the Rune Forge. It takes what you give it, smelts one every 2 seconds on Refined Amethyst, hands it back, melts snow and ice, and packs up.
// Whether the button shows and the fire lights can only be tried in the game. Run: sh run_node.sh t_forge.mjs
import { readFileSync } from "node:fs";
import { ItemStack, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { FORGE, EVERY, stateOf, useForge, melt } = await import("./s/engine/forge.js"), { SMELTS } = await import("./s/engine/smelts.js"), { FULL, USED } = await import("./s/engine/fuel.js"), { forget } = await import("./s/engine/state.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const BP = process.env.RB_ITEMS + "/..", RP = BP + "/../resource_pack", read = (f) => JSON.parse(readFileSync(f, "utf8"));
globalThis.__durable = { [USED]: 1000 };
const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50;

{ const e = read(`${BP}/entities/rune_forge.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_forge.entity.json`)["minecraft:client_entity"].description, rc = read(`${RP}/render_controllers/rune_ship.render_controllers.json`).render_controllers["controller.render.mcrpg.rune_forge"];
  ok(!c["minecraft:rideable"] && !c["minecraft:pushable_by_entity"] && c["minecraft:interact"].interactions[0].interact_text && e.description.properties["mcrpg:lit"] && e.events["mcrpg:used"], "nobody rides or shoves it, the button has a text, and it knows when it's lit");
  ok(d.render_controllers[0] === "controller.render.mcrpg.rune_forge" && rc.textures[0].includes("mcrpg:lit") && Object.keys(d.textures).join() === "cold,lit,lit2,lit3" && rc.arrays.textures["Array.fire"].length === 8, "cold, and lit with a fire that flickers between three textures");
  ok(read(`${BP}/items/rune_forge.json`)["minecraft:item"].components["minecraft:entity_placer"].entity === FORGE && read(`${BP}/recipes/rune_forge.json`)["minecraft:recipe_shaped"], "the item places it and it can be crafted");
  ok(SMELTS["minecraft:raw_iron"] === "minecraft:iron_ingot" && SMELTS["mcrpg:pork_belly"] === "mcrpg:bacon" && SMELTS["minecraft:amethyst_shard"] === FULL, "it smelts what Minecraft's furnace does, and the add-on's own furnace recipes"); }

const w = newWorld({ wall: 1e6 }); forget("smith"); const p = addPlayer("smith"); p.dp["mcrpg:started"] = true; w.players = [p];
const forge = w.dim.spawnEntity(FORGE, { x: 2, y: 64, z: 0 }); forge.families = ["rune_forge"]; forge.props = { "mcrpg:lit": 0 };
world.getDimension = (d) => { if (d !== "overworld") throw new Error("unloaded"); return w.dim; };
const has = (id) => p.inv.reduce((n, x) => n + (x?.typeId === id ? x.amount : 0), 0);
p.inv[0] = new ItemStack("minecraft:raw_iron", 10); useForge(p, forge);
ok(!p.inv[0] && stateOf(forge).in[0][1] === 10, "use it with raw iron: it takes the stack");
await run(100); ok(forge.props["mcrpg:lit"] === 0 && stateOf(forge).out.length === 0, "with no fuel it stays cold and smelts nothing");
p.inv[0] = new ItemStack(FULL, 2); useForge(p, forge); ok(p.inv[0]?.amount === 1 && stateOf(forge).c === 100, "use it with Refined Amethyst: one crystal goes in");
{ const seen = [], was = w.dim.spawnParticle; w.dim.spawnParticle = (id, at, ...r) => { seen.push(id); return was?.call(w.dim, id, at, ...r); }; await run(60); w.dim.spawnParticle = was; ok(forge.props["mcrpg:lit"] === 1 && seen.includes("minecraft:basic_flame_particle") && seen.includes("minecraft:basic_smoke_particle"), "now it's lit, with a flame and smoke at its mouth"); }
await run(20 * EVERY * 10 + 40); const s = stateOf(forge);
ok(s.out[0]?.[0] === "minecraft:iron_ingot" && s.out[0][1] === 10 && !s.in.length && s.c === 90, `ten ingots in about ${EVERY * 10} seconds, for a tenth of the crystal`);
ok(forge.props["mcrpg:lit"] === 0, "nothing left to smelt: it goes cold");
p.inv[0] = undefined; useForge(p, forge); ok(has("minecraft:iron_ingot") === 10 && !stateOf(forge).out.length, "use it with an empty hand: the ingots come out");
p.inv[0] = new ItemStack("minecraft:dirt", 5); useForge(p, forge); ok(p.inv[0]?.amount === 5 && !stateOf(forge).in.length, "it won't take what it can't smelt");
{ const blocks = new Map([["3,64,1", "minecraft:snow_layer"], ["1,63,0", "minecraft:ice"], ["4,65,-2", "minecraft:snow"], ["2,63,2", "minecraft:packed_ice"]]), set = new Map(), get = w.dim.getBlock;
  w.dim.getBlock = (l) => { const k = `${l.x},${l.y},${l.z}`, t = set.get(k) ?? blocks.get(k) ?? "minecraft:air"; return { typeId: t, location: l, setType: (to) => set.set(k, to) }; };
  for (let i = 0; i < 200; i++) melt(forge); w.dim.getBlock = get;
  ok(set.get("3,64,1") === "minecraft:air" && set.get("4,65,-2") === "minecraft:air" && set.get("1,63,0") === "minecraft:water" && !set.has("2,63,2"), "around it snow goes and ice turns to water; packed ice stays"); }
p.inv[0] = new ItemStack("minecraft:raw_gold", 3); useForge(p, forge); p.inv[0] = undefined; p.isSneaking = true; const before = has(FULL) + has(USED); useForge(p, forge);
ok(!forge.isValid && has("minecraft:raw_gold") === 3 && has(FULL) + has(USED) === before + 1 && has(FORGE) === 1, "crouch and use it with an empty hand: everything comes back, its crystal too, and it's packed up");
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x)); ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 4).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
