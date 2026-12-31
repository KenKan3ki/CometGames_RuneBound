// 0.72.0 checks: Refined Amethyst. A machine draws from it, it shows what's left, goes dull, fills again (faster near amethyst) and goes back on the stack.
// Run: sh run_node.sh t_fuel.mjs
import { existsSync, readFileSync } from "node:fs";
import { ItemStack, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { EMPTY, FUEL, FULL, USED, burn } = await import("./s/engine/fuel.js"), { FASTER } = await import("./s/engine/charges.js"), { itemLore } = await import("./s/engine/lore.js"), { forget } = await import("./s/engine/state.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const bp = `${process.env.RB_ITEMS}/..`, json = (f) => JSON.parse(readFileSync(`${bp}/${f}`, "utf8")), file = (id) => json(`items/${id.split(":")[1]}.json`)["minecraft:item"];
globalThis.__durable = { [USED]: 1000, [EMPTY]: 1000 };
let skew = 0; const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50 + skew;
let w, p, crystal;
function scene(...items) {
  forget("me"); crystal = false; w = newWorld({ wall: 60 });
  const was = w.dim.getBlock; w.dim.getBlock = (l) => (crystal && l.x === -3 && l.y === 65 && l.z === 0 ? { typeId: "minecraft:amethyst_block", isAir: false, location: l } : was(l));
  p = addPlayer("me"); w.players = [p]; p.dp["mcrpg:started"] = true; p.selectedSlotIndex = 8;
  // Minecraft's own addItem puts it on a stack of the same kind with the same lore first
  const box = p.getComponent("minecraft:inventory").container, plain = box.addItem.bind(box);
  box.addItem = (it) => { const i = p.inv.findIndex((x) => x?.typeId === it.typeId && it.maxAmount > 1 && x.amount + it.amount <= 16 && x.lore.join() === it.lore.join() && x.nameTag === it.nameTag); if (i < 0) return plain(it); p.inv[i].amount += it.amount; };
  items.forEach((it, i) => { p.inv[i] = it && new ItemStack(...it); });
}
const pass = async (s) => { for (let left = s; left > 0; left -= 60) { skew += Math.max(0, Math.min(60, left) - 1) * 1000; await run(20); } };   // a minute at a time: the game runs one second of it
const bag = () => p.inv.flatMap((s) => (s ? [`${s.typeId.replace("mcrpg:refined_amethyst", "full").replace("full_", "")} ${s.typeId === FULL ? s.amount : `${Math.round((1 - (s.damage ?? 0) / 1000) * 100)}%`}`] : [])).join(", ");

// ---- the files
{ const f = file(FULL).components, u = file(USED).components, e = file(EMPTY).components;
  ok(f["minecraft:max_stack_size"] === 16 && !f["minecraft:durability"], "a full one stacks to 16 and has no bar");
  ok([u, e].every((c) => c["minecraft:max_stack_size"] === 1 && c["minecraft:durability"].max_durability === 1000 && c["minecraft:durability"].damage_chance.max === 0) && [USED, EMPTY].every((id) => file(id).description.menu_category.category === "none"), "a used and an empty one have a bar, stand alone, and aren't in the creative menu");
  const icons = json("../resource_pack/textures/item_texture.json").texture_data; ok([f, u, e].every((c) => existsSync(`${bp}/../resource_pack/${icons[c["minecraft:icon"].textures.default].textures}.png`)) && e["minecraft:icon"].textures.default !== f["minecraft:icon"].textures.default, "each has its picture, and the empty one its own");
  const r = json("recipes/refined_amethyst.json")["minecraft:recipe_furnace"]; ok(r.input === "minecraft:amethyst_shard" && r.output === FULL && r.tags.includes("furnace"), "a furnace makes it from an amethyst shard");
  ok([FULL, USED, EMPTY].every((id) => /near amethyst/.test(itemLore(id).join(" ").replace(/§./g, ""))), "its lore says how it fills"); }

// ---- a machine draws from it
scene([FULL, 3]); await run(25);
ok(burn(p, 1) && bag() === "full 2, used 99%", `the first draw opens one of the three (${bag()})`);
for (let k = 0; k < 9; k++) burn(p, 1); ok(bag() === "full 2, used 90%", `it stays with that one (${bag()})`);
burn(p, 89); ok(bag() === "full 2, used 2%", `nearly gone (${bag()})`);
burn(p, 1); ok(bag() === "full 2, empty 2%", `nothing left: the dull one, and a sliver of a bar, so it can't break (${bag()})`);
ok(burn(p, 30) && bag() === "full 1, empty 2%, used 70%", `then the next one (${bag()})`);
ok(burn(p, 80) && bag() === "used 20%, empty 2%, used 70%" , `too much for the used one: another is opened, and the last of a stack stays in its place (${bag()})`);
ok(burn(p, 10) && bag() === "used 10%, empty 2%, used 70%", `the one with the least goes first (${bag()})`);
{ const was = bag(); ok(!burn(p, 71) && !burn(p, 101) && bag() === was, "not enough in any: false, and nothing is taken"); }
scene(); ok(!burn(p, 1), "none with you: false");
scene([FULL, 1]); p.inv[0].nameTag = "Spark"; burn(p, 5); ok(p.inv[0].nameTag === "Spark", "a name you gave it stays on it");
scene(...Array(36).fill(["minecraft:dirt", 64])); p.inv[4] = new ItemStack(FULL, 2); { const n = w.entities.length + (w.log?.length ?? 0); ok(burn(p, 1) && p.inv[4].amount === 1 && w.entities.length + (w.log?.length ?? 0) > n, "a full bag: the opened one lies at your feet, not gone"); }

// ---- it fills
const all = FUEL.charges * FUEL.refill;
scene([FULL, 1]); burn(p, 100); await pass(all * FASTER * 0.5); ok(/^used (4[5-9]|50)%$/.test(bag()), `half full after ${all * FASTER / 120} minutes anywhere (${bag()})`);
await pass(all * FASTER * 0.5 + 5); ok(bag() === "full 1", `full after ${all * FASTER / 60} (${bag()})`);
scene([FULL, 1]); burn(p, 100); crystal = true; let secs = 0; while (bag() !== "full 1" && secs < 2000) { await run(200); secs += 10; }
ok(Math.abs(secs - all) <= 20, `near amethyst it takes ${all / 60} minutes (${secs} s)`);
scene([FULL, 6]); await run(25); burn(p, 60); burn(p, 60); await run(25); const two = bag(); await pass(all * FASTER * 0.6 + 60); ok(/used/.test(two) && bag() === "full 6", `each fills by itself, and full ones go back on the stack (${two}, then ${bag()})`);
{ scene([FULL, 1]); burn(p, 50); await run(25); let n = 0; const set = p.inv; const before = JSON.stringify(set[0].dp); await run(20 * 60); ok(JSON.stringify(p.inv[0].dp) === before, "it isn't written while nothing shows, so it doesn't bob in your hand"); }
{ scene([FULL, 1]); burn(p, 100); const box = p.inv[0]; p.inv[0] = undefined; await pass(all * FASTER * 0.4); p.inv[0] = box; await run(25); ok(/^used (39|40)%$/.test(bag()), `it fills in a chest too (${bag()})`); }
{ scene([FULL, 1]); burn(p, 50); await run(25); skew -= 9e6; await run(45); await pass(all * FASTER * 0.3); ok(/^used (7[5-9]|80)%$/.test(bag()), `a device clock set back doesn't stop it (${bag()})`); }
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x)); ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 3).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
