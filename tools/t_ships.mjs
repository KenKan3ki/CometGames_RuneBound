// The Rune Plane and the Rune Airship: their files, the soft landing (engine/ships.js), and spells cast from the seat.
// How they steer can only be tried in the game. Run: sh run_node.sh t_ships.mjs
import { existsSync, readFileSync } from "node:fs";
import { addPlayer, newWorld, run } from "./runesim.mjs";
await import("./s/main.js");
const { SHIPS, tickShips, settleShip } = await import("./s/engine/ships.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const BP = process.env.RB_ITEMS + "/..", RP = BP + "/../resource_pack", read = (f) => JSON.parse(readFileSync(f, "utf8"));

for (const id of SHIPS) {
  const n = id.replace("mcrpg:", ""), e = read(`${BP}/entities/${n}.json`)["minecraft:entity"], c = e.components, g = e.component_groups;
  ok(e.description.identifier === id && e.description.is_summonable, `${n}: can be placed`);
  const r = c["minecraft:rideable"], on = e.events[r.on_rider_enter_event], off = e.events[r.on_rider_exit_event].sequence[0], park = e.events["mcrpg:park"];
  ok(on.remove.component_groups[0] === "mcrpg:parked" && on.add.component_groups[0] === "mcrpg:flying", `${n}: getting on makes it fly, as on the Sky Manta`);
  ok(off.filters.test === "rider_count" && off.filters.value === 0 && off.add.component_groups[0] === "mcrpg:parked" && park.add.component_groups[0] === "mcrpg:parked", `${n}: getting off parks it, once nobody is left`);
  ok(Object.values(g).every((x) => !x["minecraft:environment_sensor"]), `${n}: no environment_sensor on the riders (it never took off on John's PS5)`);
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
{ // settleShip: one event each time the riders change, from the script
  const tags = new Set(), sent = []; let riders = [];
  const fake = { getComponent: () => ({ getRiders: () => riders }), hasTag: (t) => tags.has(t), addTag: (t) => tags.add(t), removeTag: (t) => tags.delete(t), triggerEvent: (ev) => sent.push(ev) };
  settleShip(fake); settleShip(fake); ok(sent.join() === "mcrpg:park", "a ship nobody is on gets parked once");
  riders = [p]; settleShip(fake); settleShip(fake); ok(sent.join() === "mcrpg:park,mcrpg:take_off", "somebody gets on: it takes off once");
  riders = [p, q]; settleShip(fake); riders = [q]; settleShip(fake); ok(sent.length === 2, "a passenger coming or going changes nothing");
  riders = []; settleShip(fake); ok(sent.at(-1) === "mcrpg:park" && sent.length === 3, "the last one off: it parks");
}
const anims = read(`${RP}/animations/rune_plane.animation.json`).animations, pg = read(`${RP}/models/entity/rune_plane.geo.json`)["minecraft:geometry"][0].bones;
const legsOk = ["f", "m", "h"].every((p) => ["l", "r"].every((q) => { const k = `${p}_${q}`, up = (n) => pg.find((b) => b.name === n)?.parent;
  return up(`leg_${k}`) === `hip_${k}` && up(`shin_${k}`) === `leg_${k}` && up(`foot_${k}`) === `shin_${k}` && ["stance", "fold", "walk"].every((c) => anims[`animation.mcrpg.rune_plane.${c}`].bones[`shin_${k}`]); }));
const pc = read(`${RP}/entity/rune_plane.entity.json`)["minecraft:client_entity"].description;
ok(legsOk && anims["animation.mcrpg.rune_plane.fold"].anim_time_update === "variable.air" && anims["animation.mcrpg.rune_plane.stance"].anim_time_update.includes("variable.drop")
  && JSON.stringify(pc.scripts.animate).includes('"stance":"variable.g"') && pc.scripts.pre_animation.some((l) => l.includes("query.is_on_ground ? 0.0")),
  "the plane's six legs have hip, knee and foot, stand on solved feet on the ground and fold only in the air");
const api = readFileSync("./s/engine/api.js", "utf8").match(/const NOT_TARGETS = \[[^\]]*\]/)[0]; ok([...SHIPS].every((id) => api.includes(id)), "a spell cast from your seat doesn't hit your own ship");
console.log(bad ? `${bad} FAILED` : "all fine"); process.exit(bad ? 1 : 0);
