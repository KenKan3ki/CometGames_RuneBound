// 0.71.0 The Rune Plane and the Rune Airship: their files, the soft landing (engine/ships.js), and spells cast from the seat.
// How they steer can only be tried in the game. Run: sh run_node.sh t_ships.mjs
import { existsSync, readFileSync } from "node:fs";
import { addPlayer, newWorld, run } from "./runesim.mjs";
await import("./s/main.js");
const { SHIPS, tickShips } = await import("./s/engine/ships.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const BP = process.env.RB_ITEMS + "/..", RP = BP + "/../resource_pack", read = (f) => JSON.parse(readFileSync(f, "utf8"));

for (const id of SHIPS) {
  const n = id.replace("mcrpg:", ""), e = read(`${BP}/entities/${n}.json`)["minecraft:entity"], c = e.components, g = e.component_groups;
  ok(e.description.identifier === id && e.description.is_summonable, `${n}: can be placed`);
  const after = (from, riders) => { const [t] = g[from]["minecraft:environment_sensor"].triggers, f = t.filters; if (!(f.operator === ">" ? riders > f.value : riders === f.value)) return from; const ev = e.events[t.event]; return ev.remove.component_groups[0] === from ? ev.add.component_groups[0] : "stuck"; };
  ok(after("mcrpg:parked", 0) === "mcrpg:parked" && after("mcrpg:parked", 1) === "mcrpg:flying" && after("mcrpg:flying", 1) === "mcrpg:flying" && after("mcrpg:flying", 0) === "mcrpg:parked", `${n}: flies while somebody is aboard, comes down when nobody is`);
  ok(!g["mcrpg:flying"]["minecraft:physics"].has_gravity && g["mcrpg:parked"]["minecraft:physics"].has_gravity && g["mcrpg:flying"]["minecraft:flying_speed"].value > 0, `${n}: gravity only when parked`);
  ok(c["minecraft:rideable"].seat_count === c["minecraft:rideable"].seats.length, `${n}: a place for each of its ${c["minecraft:rideable"].seat_count} seats`);
  const item = read(`${BP}/items/${n}.json`)["minecraft:item"], table = c["minecraft:interact"].interactions[0].spawn_items.table, drops = read(`${BP}/${table}`).pools[0].entries[0].name;
  ok(item.components["minecraft:entity_placer"].entity === id && drops === item.description.identifier, `${n}: the item places it, and packing it up gives the item back`);
  ok(c["minecraft:interact"].interactions[0].on_interact.filters.all_of.some((f) => f.test === "rider_count" && f.value === 0), `${n}: nobody packs it up under somebody`);
  const d = read(`${RP}/entity/${n}.entity.json`)["minecraft:client_entity"].description, bones = read(`${RP}/models/entity/${n}.geo.json`)["minecraft:geometry"][0].bones.map((b) => b.name), moved = Object.keys(read(`${RP}/animations/${n}.animation.json`).animations[d.animations.fly].bones);
  ok(Object.values(d.textures).every((t) => existsSync(`${RP}/${t}.png`)) && moved.every((b) => bones.includes(b)), `${n}: its textures are there and every bone that moves exists`);
}

const w = newWorld(); await run(1); const p = addPlayer("ann"), q = addPlayer("bob"); w.players = [p, q];
const ship = { typeId: "mcrpg:rune_airship", getComponent: () => ({ getRiders: () => [p, q] }) };
let falls, seated = new Set([p, q]);
for (const x of [p, q]) { const get = x.getComponent.bind(x); x.getComponent = (n) => (n === "minecraft:riding" ? (seated.has(x) ? { entityRidingOn: ship } : undefined) : get(n)); x.addEffect = (id) => { if (id === "slow_falling") falls.push(x.id); }; x.isOnGround = false; x.isInWater = false; }
falls = []; tickShips(p); tickShips(q); ok(falls.length === 2, "aboard: slow falling, for a passenger too");
seated.delete(p); falls = []; tickShips(p); ok(falls.includes(p.id), "off in the air: soft at once");
falls = []; await run(400); ok(falls.filter((i) => i === p.id).length >= 19, "and still 20 seconds later, on a long way down");
p.isOnGround = true; await run(25); falls = []; await run(60); ok(!falls.includes(p.id), "on the ground it ends");
falls = []; tickShips(p); ok(!falls.length, "who isn't aboard is left alone");
const api = readFileSync("./s/engine/api.js", "utf8").match(/const NOT_TARGETS = \[[^\]]*\]/)[0]; ok([...SHIPS].every((id) => api.includes(id)), "a spell cast from your seat doesn't hit your own ship");
console.log(bad ? `${bad} FAILED` : "all fine"); process.exit(bad ? 1 : 0);
