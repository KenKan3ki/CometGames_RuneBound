// The Star Compass's needle (engine/compass.js). Run: sh run_node.sh t_compass.mjs
import { ItemStack, addPlayer, newWorld, problems, run, world } from "./strict.mjs";
await import("./s/main.js"); const { forget } = await import("./s/engine/state.js"), { itemLore } = await import("./s/engine/lore.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
let w; const who = (name, x, z, bed) => { forget(name); const p = addPlayer(name, x, z); p.dp["mcrpg:started"] = true; p.yaw = 0; p.getRotation = () => ({ x: 0, y: p.yaw }); p.getSpawnPoint = () => bed; p.inv[2] = new ItemStack("mcrpg:star_compass"); p.selectedSlotIndex = 2; return p; };
const step = (p, i = 2) => Number(p.inv[i].typeId.slice(-2)), OW = { id: "overworld" }, bed = (x, z) => ({ x: x - 0.5, y: 64, z: z - 0.5, dimension: OW });
w = newWorld({ wall: 500 }); let p = who("me", 0, 0, bed(0, 50)); await run(25);
ok(step(p) === 0, "bed straight ahead (you look south, +z): needle up");
for (const [yaw, want, say] of [[90, 12, "you turn right: the bed is on your left"], [-90, 4, "you turn left: it's on your right"], [180, 8, "it's behind you"], [45, 14, "an eighth to the right"]]) { p.yaw = yaw; await run(4); ok(step(p) === want, `${say} (${step(p)})`); }
p.yaw = 0; p.location = { x: 50, y: 64, z: 50 }; await run(4); ok(step(p) === 4, "you walk so that the bed is to the west, looking south: right, a quarter turn");
p.yaw = 11.25; await run(4); { let n = 0, last = step(p); for (let k = 0; k < 40; k++) { p.yaw = 11.25 + (k % 2 ? 0.8 : -0.8); await run(2); if (step(p) !== last) { n++; last = step(p); } } ok(n === 0, "right between two steps it doesn't flicker"); }
p.inv[2].nameTag = "Home"; p.yaw = 120; await run(20); ok(p.inv[2].nameTag === "Home" && p.inv[2].getLore().join() === itemLore("mcrpg:star_compass").join() && itemLore("mcrpg:star_compass").length > 2, "a name from the anvil and the lore stay");
{ p.msgs.length = 0; world.__emit("itemUse", { source: p, itemStack: p.inv[2].clone() }); await run(5); ok(p.msgs.some((m) => /Home: /.test(m.replace(/§./g, ""))), "right-click still tells how far your bed is"); }
{ const q = who("a", 0, 0, bed(0, -50)); p.yaw = 0; p.location = { x: 0, y: 64, z: 0 }; p.getSpawnPoint = () => bed(0, 50); await run(30); ok(step(p) === 0 && step(q) === 8, "two players, two beds: each has its own needle"); }
p.getSpawnPoint = () => undefined; await run(25); { const seen = new Set(); for (let k = 0; k < 70; k++) { await run(1); seen.add(step(p)); } ok(seen.size === 16, "no bed: it spins in your hand"); p.selectedSlotIndex = 0; await run(5); const a = step(p); await run(40); ok(step(p) === a, "and rests when you put it away"); }
p.getSpawnPoint = () => ({ ...bed(0, 50), dimension: { id: "minecraft:nether" } }); p.selectedSlotIndex = 2; await run(25); { const a = step(p); await run(8); ok(step(p) !== a, "a respawn anchor in another dimension: it spins too"); }
{ const before = p.inv.filter(Boolean).length; p.getSpawnPoint = () => bed(0, 50); p.inv[20] = p.inv[2]; p.inv[2] = new ItemStack("minecraft:dirt"); await run(30); ok(p.inv[2].typeId === "minecraft:dirt" && step(p, 20) === 0 && p.inv.filter(Boolean).length === before + 1, "moved in the bag: nothing lost or doubled, and it turns there"); }
{ const { existsSync, readFileSync } = await import("node:fs"), I = process.env.RB_ITEMS, RP = `${I}/../../resource_pack`, J = (f) => JSON.parse(readFileSync(f, "utf8"));   // the arm: John saw it move at each swap (Dec 30)
  const all = ["", ...Array.from({ length: 16 }, (_, k) => `_${String(k).padStart(2, "0")}`)].map((k) => `star_compass${k}`);
  ok(all.every((n) => existsSync(`${RP}/attachables/${n}.json`) && J(`${I}/${n}.json`)["minecraft:item"].components["minecraft:tags"]?.tags.includes("mcrpg:steady")), "every needle hangs on the arm (attachable) and has the tag that keeps the arm still");
  ok(/^query.equipped_item_any_tag\('slot.weapon.mainhand', 'mcrpg:steady'\) \? 0.0 : /.test(J(`${RP}/animations/player_held_weapons.animation.json`).animations["animation.player.first_person.swap_item"].bones.rightarm.position[1]), "and that tag switches off the dip"); }
const P = [...problems()]; ok(!P.length, `nothing Minecraft would refuse ${P.slice(0, 3).join(" | ")}`); console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
