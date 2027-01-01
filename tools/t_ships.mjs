// The Rune Plane and the Rune Airship: their files, the soft landing (engine/ships.js), and spells cast from the seat.
// How they steer can only be tried in the game. Run: sh run_node.sh t_ships.mjs
import { existsSync, readFileSync } from "node:fs";
import { addPlayer, newWorld, run, world } from "./runesim.mjs";
await import("./s/main.js");
const { SHIPS, findShips, tickFleet, tickShips } = await import("./s/engine/ships.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const BP = process.env.RB_ITEMS + "/..", RP = BP + "/../resource_pack", read = (f) => JSON.parse(readFileSync(f, "utf8"));

const manta = read(`${BP}/entities/sky_manta.json`)["minecraft:entity"];
for (const id of SHIPS) {
  const n = id.replace("mcrpg:", ""), e = read(`${BP}/entities/${n}.json`)["minecraft:entity"], c = e.components, g = e.component_groups;
  ok(e.description.identifier === id && e.description.is_summonable, `${n}: can be placed`);
  const same = ["physics", "is_tamed", "movement.fly", "can_fly", "navigation.fly", "jump.static", "behavior.player_ride_tamed", "body_rotation_always_follows_head"], all = { ...manta.components, ...manta.component_groups["mcrpg:bound"] };
  ok(same.every((k) => c[`minecraft:${k}`] && JSON.stringify(c[`minecraft:${k}`]) === JSON.stringify(all[`minecraft:${k}`])) && c["minecraft:free_camera_controlled"] && c["minecraft:vertical_movement_action"], `${n}: built to be flown like the Sky Manta, which flies on John's PS5`);
  ok(c["minecraft:flying_speed"].value > 0 && c["minecraft:movement"].value > 0 && !JSON.stringify(g).includes("physics"), `${n}: no gravity and its full speed from the start, nothing to switch on`);
  const v = "minecraft:vertical_movement_action", s = (x) => JSON.stringify([x["minecraft:movement"], x["minecraft:flying_speed"], x[v]]), ev = e.events;
  ok(s(g["mcrpg:fuelled"]) === s(c) && g["mcrpg:dry"]["minecraft:flying_speed"].value === 0 && g["mcrpg:dry"]["minecraft:movement"].value === 0 && g["mcrpg:dry"][v].vertical_velocity === 0
    && ev["mcrpg:dry"].add.component_groups[0] === "mcrpg:dry" && ev["mcrpg:dry"].remove.component_groups[0] === "mcrpg:fuelled" && ev["mcrpg:fuelled"].add.component_groups[0] === "mcrpg:fuelled" && ev["mcrpg:fuelled"].remove.component_groups[0] === "mcrpg:dry", `${n}: out of fuel it stands still, and gets the same speed back`);
  ok(c["minecraft:rideable"].seat_count === c["minecraft:rideable"].seats.length, `${n}: a place for each of its ${c["minecraft:rideable"].seat_count} seats`);
  const item = read(`${BP}/items/${n}.json`)["minecraft:item"], drops = read(`${BP}/loot_tables/entities/${n}.json`).pools[0].entries[0].name;
  ok(item.components["minecraft:entity_placer"].entity === id && drops === item.description.identifier, `${n}: the item places it, and packing it up gives the item back`);
  {
  const slot = c["minecraft:equippable"].slots, crystals = ["", "_used", "_empty"].map((x) => `mcrpg:refined_amethyst${x}`), box = c["minecraft:inventory"];
  ok(slot.length === 1 && slot[0].slot === 0 && slot[0].accepted_items.join() === crystals.join() && crystals.every((x) => existsSync(`${BP}/items/${x.split(":")[1]}.json`)) && box.container_type === "horse", `${n}: a slot in the horse's screen, for crystals only`);
  ok(n === "rune_airship" ? box.inventory_size === 16 && c["minecraft:is_chested"] : !box.inventory_size && !c["minecraft:is_chested"], `${n}: ${n === "rune_airship" ? "a chest of 15 behind it, as a donkey's" : "and no chest, as a camel's"}`);
  ok(!c["minecraft:interact"] && c["minecraft:rideable"].crouching_skip_interact && !box.private, `${n}: nothing else answers a crouched press, and everything falls out if it's ever destroyed`);
  }
  const d = read(`${RP}/entity/${n}.entity.json`)["minecraft:client_entity"].description, bones = read(`${RP}/models/entity/${n}.geo.json`)["minecraft:geometry"][0].bones.map((b) => b.name), moved = Object.keys(read(`${RP}/animations/${n}.animation.json`).animations[d.animations.fly].bones);
  ok(Object.values(d.textures).every((t) => existsSync(`${RP}/${t}.png`)) && moved.every((b) => bones.includes(b)) && /is_in_ui \? 0\.\d+ : 1/.test(d.scripts.scale), `${n}: its textures are there and every bone that moves exists`);
}

{ // the Rune Sling stands on the ground and steers nothing; what it does is tried in t_hook.mjs
  const e = read(`${BP}/entities/rune_sling.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_sling.entity.json`)["minecraft:client_entity"].description;
  ok(!c["minecraft:can_fly"] && !c["minecraft:free_camera_controlled"] && c["minecraft:rideable"].seats.length === 1 && e.description.properties["mcrpg:throw"] && !JSON.stringify(d).includes("mcrpg:height"), "rune_sling: one seat, stands on the ground, and only asks for what it has");
  ok(Object.values(d.textures).every((t) => existsSync(`${RP}/${t}.png`)) && read(`${BP}/items/rune_sling.json`)["minecraft:item"].components["minecraft:entity_placer"].entity === "mcrpg:rune_sling", "rune_sling: its textures are there and the item places it");
}
{ // the Rune Raft: a deck to stand on. Whether that feels solid can only be tried in the game
  const c = read(`${BP}/entities/rune_raft.json`)["minecraft:entity"].components, box = c["minecraft:collision_box"];
  const bones = read(`${RP}/models/entity/rune_raft.geo.json`)["minecraft:geometry"][0].bones, deck = bones.flatMap((b) => b.cubes ?? []).filter((q) => q.size[0] === 32 && q.size[2] === 16);
  ok(c["minecraft:is_collidable"] && !c["minecraft:pushable_by_entity"] && c["minecraft:rideable"].dismount_mode === "on_top_center", "rune_raft: solid, nobody shoves it by walking on it, and you get off on top");
  ok(deck.length === 8 && deck.every((q) => Math.abs(q.origin[1] + q.size[1] - box.height * 16) < 0.2) && box.width === 4 && Math.min(...deck.map((q) => q.origin[0])) === -32 && Math.max(...deck.map((q) => q.origin[2] + q.size[2])) === 32, "rune_raft: the solid box is the deck you see");
}
{ // the Rune Lift: the raft's solid deck with nothing the game steers; engine/ships.js moves it (t_ship_fuel.mjs)
  const e = read(`${BP}/entities/rune_lift.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_lift.entity.json`)["minecraft:client_entity"].description;
  const bones = read(`${RP}/models/entity/rune_lift.geo.json`)["minecraft:geometry"][0].bones, moved = Object.keys(read(`${RP}/animations/rune_lift.animation.json`).animations[d.animations.fly].bones);
  ok(c["minecraft:is_collidable"] && !c["minecraft:can_fly"] && !c["minecraft:movement"] && !c["minecraft:free_camera_controlled"] && c["minecraft:physics"].has_gravity === false && c["minecraft:type_family"].family.includes("rune_ship") && e.events["mcrpg:dry"] && e.events["mcrpg:fuelled"], "rune_lift: solid, no gravity, nothing the game steers, and it burns fuel like the ships");
  ok(c["minecraft:equippable"].slots[0].accepted_items.length === 3 && c["minecraft:rideable"].seats.length === 4 && read(`${BP}/items/rune_lift.json`)["minecraft:item"].components["minecraft:entity_placer"].entity === "mcrpg:rune_lift"
    && Object.values(d.textures).every((t) => existsSync(`${RP}/${t}.png`)) && moved.every((b) => bones.some((x) => x.name === b)), "rune_lift: a crystal slot, four seats, the item places it, its textures are there and every bone that moves exists");
  const top = Math.max(...bones.flatMap((b) => b.cubes ?? []).filter((q) => q.size[0] === 16 && q.size[2] === 16 && q.size[1] === 2).map((q) => q.origin[1] + q.size[1]));
  ok(Math.abs(top - c["minecraft:collision_box"].height * 16) < 0.2 && c["minecraft:collision_box"].width === 2, "rune_lift: the solid box is the deck you see");
}
{ // the Rune Roadster: John's Grand Roadster, in place of the Rune Rail Cart. Heavy, on the ground, nothing the game steers; engine/ships.js drives it (t_ship_fuel.mjs)
  const e = read(`${BP}/entities/rune_roadster.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_roadster.entity.json`)["minecraft:client_entity"].description;
  const bones = read(`${RP}/models/entity/rune_roadster.geo.json`)["minecraft:geometry"][0].bones, moved = Object.keys(read(`${RP}/animations/rune_roadster.animation.json`).animations[d.animations.fly].bones);
  ok(!c["minecraft:physics"].has_gravity && !c["minecraft:rail_movement"] && !c["minecraft:movement"] && !c["minecraft:pushable_by_entity"] && c["minecraft:type_family"].family.includes("rune_ship") && e.events["mcrpg:dry"] && e.events["mcrpg:fuelled"], "rune_roadster: on its wheels with gravity, no rails, nobody shoves it, and it burns fuel like the ships");
  ok(c["minecraft:rideable"].seats.length === 2 && !read(`${BP}/items/rune_roadster.json`)["minecraft:item"].components["minecraft:entity_placer"].use_on && ["front_l", "front_r", "back"].every((b) => moved.includes(b) && bones.find((x) => x.name === b).cubes.length >= 20)
    && Object.values(d.textures).every((t) => existsSync(`${RP}/${t}.png`)) && !existsSync(`${BP}/entities/rune_rail_cart.json`), "rune_roadster: two seats, placed anywhere, round wheels that turn, and the Rail Cart is gone");
}
{ // the Rune Drill: heavy, on the ground, nothing the game steers; engine/ships.js drives it and digs (t_ship_fuel.mjs)
  const e = read(`${BP}/entities/rune_drill.json`)["minecraft:entity"], c = e.components, d = read(`${RP}/entity/rune_drill.entity.json`)["minecraft:client_entity"].description;
  const bones = read(`${RP}/models/entity/rune_drill.geo.json`)["minecraft:geometry"][0].bones, moved = Object.keys(read(`${RP}/animations/rune_drill.animation.json`).animations[d.animations.fly].bones);
  ok(!c["minecraft:physics"].has_gravity && !c["minecraft:can_fly"] && !c["minecraft:movement"] && !c["minecraft:pushable_by_entity"] && c["minecraft:type_family"].family.includes("rune_ship") && e.events["mcrpg:dry"] && e.events["mcrpg:fuelled"], "rune_drill: on the ground with gravity, nobody shoves it, nothing the game steers, and it burns fuel like the ships");
  ok(c["minecraft:equippable"].slots[0].accepted_items.length === 3 && c["minecraft:rideable"].seats.length === 1 && read(`${BP}/items/rune_drill.json`)["minecraft:item"].components["minecraft:entity_placer"].entity === "mcrpg:rune_drill"
    && Object.values(d.textures).every((t) => existsSync(`${RP}/${t}.png`)) && moved.includes("bit") && moved.every((b) => bones.some((x) => x.name === b)) && !JSON.stringify(d).includes("mcrpg:chest"), "rune_drill: a crystal slot, one seat, the item places it, its textures are there and its bit turns");
}
const w = newWorld(); await run(1); const p = addPlayer("ann"), q = addPlayer("bob"); w.players = [p, q];
const ship = { typeId: "mcrpg:rune_airship", getProperty: () => 2, getComponent: () => ({ getRiders: () => [p, q] }) };
let falls, seated = new Set([p, q]);
for (const x of [p, q]) { const get = x.getComponent.bind(x); x.getComponent = (n) => (n === "minecraft:riding" ? (seated.has(x) ? { entityRidingOn: ship } : undefined) : get(n)); x.addEffect = (id) => { if (id === "slow_falling") falls.push(x.id); }; x.isOnGround = false; x.isInWater = false; }
falls = []; tickShips(p); tickShips(q); ok(falls.length === 2, "aboard: slow falling, for a passenger too");
seated.delete(p); falls = []; tickShips(p); ok(falls.includes(p.id), "off in the air: soft at once");
falls = []; await run(400); ok(falls.filter((i) => i === p.id).length >= 19, "and still 20 seconds later, on a long way down");
p.isOnGround = true; await run(25); falls = []; await run(60); ok(!falls.includes(p.id), "on the ground it ends");
falls = []; tickShips(p); ok(!falls.length, "who isn't aboard is left alone");
{ // tickFleet, over a floor at y 64
  const mk = (y, riders = []) => ({ location: { x: 0, y, z: 0 }, isOnGround: false, prop: 0, down: 0, dimension: { heightRange: { min: -64, max: 320 }, getBlockFromRay: (o, _d, { maxDistance }) => (o.y - 64 <= maxDistance ? { block: { location: { x: 0, y: 63, z: 0 } }, faceLocation: { x: 0.5, y: 1, z: 0.5 } } : undefined) },
    getProperty(k) { return k === "mcrpg:height" ? this.prop : 2; }, setProperty(k, v) { if (k === "mcrpg:height") this.prop = v; }, id: `s${y}${riders.length}`, getComponent: () => ({ getRiders: () => riders }), applyImpulse(v) { this.down += v.y; } });
  const parked = mk(64), left = mk(90), low = mk(66), flown = mk(90, [p]), hover = mk(64.2, [p]), gone = { get location() { throw new Error("InvalidEntityError"); } };
  const get = world.getDimension; world.getDimension = (d) => (d === "overworld" ? { getEntities: () => [gone, parked, left, low, flown, hover] } : { getEntities: () => { throw new Error("unloaded"); } });
  findShips(); tickFleet(); world.getDimension = get;
  ok(parked.prop === 0 && !parked.down && hover.prop === 0, "on the ground: it stands, with or without somebody aboard");
  ok(left.prop === 2 && left.down < 0 && low.prop === 1 && low.down < 0, "left in the air it sinks, and knows when the ground is close");
  ok(flown.prop === 2 && !flown.down && !hover.down, "with somebody aboard nothing pushes it down");
}
{ // a raft without a pilot turns square to the blocks. When it stays up and when it falls: t_ship_fuel.mjs
  const mk = (yaw, riders = []) => ({ typeId: "mcrpg:rune_raft", location: { x: 0, y: 90, z: 0 }, isOnGround: false, prop: 0, down: 0, yaw, dimension: { heightRange: { min: -64, max: 320 }, getBlockFromRay: () => undefined }, getProperty(k) { return k === "mcrpg:height" ? this.prop : 2; }, setProperty(_k, v) { this.prop = v; },
    getComponent: () => ({ getRiders: () => riders }), applyImpulse(v) { this.down += v.y; }, getRotation() { return { x: 0, y: this.yaw }; }, setRotation(r) { this.yaw = r.y; } });
  const left = [130, -47, 178, 2].map((y) => mk(y)), flown = mk(33, [p]), get = world.getDimension; world.getDimension = (d) => ({ getEntities: () => (d === "overworld" ? [...left, flown] : []) });
  findShips(); for (let i = 0; i < 12; i++) tickFleet(); world.getDimension = get; findShips();
  ok(left.every((r) => r.down < 0 && r.prop === 2 && Math.abs(((r.yaw % 90) + 90) % 90) < 0.6) && left[1].yaw === -90, `an empty raft comes down, square to the blocks (${left.map((r) => r.yaw)})`); ok(flown.yaw === 33, "with a pilot nothing turns it");
}
// A turn that grows with time must add up in a variable: query.life_time times something that changes runs through the machine's whole life when somebody gets on (the drill's bit, until 0.83.1).
for (const n of ["drill", "roadster"]) { const d = read(`${RP}/entity/rune_${n}.entity.json`)["minecraft:client_entity"].description, clip = JSON.stringify(Object.values(read(`${RP}/animations/rune_${n}.animation.json`).animations)[0].bones), v = n === "drill" ? "variable.spin" : "variable.roll";
  ok(clip.includes(v) && !/life_time \* [\d.]+ \* variable/.test(clip) && d.scripts.pre_animation.some((l) => l.includes(`${v} = math.mod(${v} + `) && l.includes("query.delta_time")) && d.scripts.initialize.includes(`${v} = 0.0;`), `rune_${n}: what turns adds up how far it turned`); }
{ const t = read(`${RP}/models/entity/rune_roadster.geo.json`)["minecraft:geometry"][0].bones.find((x) => x.name === "back").cubes.filter((c) => c.size[1] === 2 && c.rotation && c.origin[0] > 0).slice(0, 16); ok(t.length === 16 && t.every((c, i) => (c.inflate ?? 0) !== (t[(i + 1) % 16].inflate ?? 0)), "rune_roadster: no two neighbours in a tyre share a surface, so it does not flicker"); }
{ const b = Object.values(read(`${RP}/animations/rune_roadster.animation.json`).animations)[0].bones; ok(["front_l", "front_r", "bar"].every((k) => /variable\.bank \* -/.test(b[k].rotation[1])), "rune_roadster: its front wheels turn into the bend"); }
{ const d = read(`${RP}/entity/rune_drill.entity.json`)["minecraft:client_entity"].description, clip = Object.values(read(`${RP}/animations/rune_drill.animation.json`).animations)[0].bones, rolls = read(`${RP}/models/entity/rune_drill.geo.json`)["minecraft:geometry"][0].bones.filter((b) => b.name.startsWith("roller_"));
  const [, wrap] = d.scripts.pre_animation.find((l) => l.startsWith("variable.roll")).match(/16\.0, ([\d.]+)\)/), turns = rolls.map((b) => Number(clip[b.name].rotation[0].match(/^variable\.roll \* ([\d.]+)$/)[1]) * wrap / 360);
  ok(rolls.length === 4 && turns.every((n) => Math.abs(n - 10) < 0.001) && d.scripts.initialize.includes("variable.roll = 0.0;"), "rune_drill: four rollers that roll forward as far as it crawls, and don't jump when the count starts again"); }
const anims = read(`${RP}/animations/rune_plane.animation.json`).animations, pg = read(`${RP}/models/entity/rune_plane.geo.json`)["minecraft:geometry"][0].bones;
const legsOk = ["f", "m", "h"].every((p) => ["l", "r"].every((q) => { const k = `${p}_${q}`, up = (n) => pg.find((b) => b.name === n)?.parent;
  return up(`leg_${k}`) === `hip_${k}` && up(`shin_${k}`) === `leg_${k}` && up(`foot_${k}`) === `shin_${k}` && ["stance", "fold", "walk"].every((c) => anims[`animation.mcrpg.rune_plane.${c}`].bones[`shin_${k}`]); }));
const pc = read(`${RP}/entity/rune_plane.entity.json`)["minecraft:client_entity"].description;
ok(legsOk && anims["animation.mcrpg.rune_plane.fold"].anim_time_update === "variable.air" && anims["animation.mcrpg.rune_plane.stance"].anim_time_update.includes("variable.drop")
  && JSON.stringify(pc.scripts.animate).includes('"stance":"variable.g"') && pc.scripts.pre_animation.some((l) => l.includes("mcrpg:height")),
  "the plane's six legs have hip, knee and foot, stand on solved feet on the ground and fold only in the air");
{ // the wings stay out of the pilot's view: seen from the seat (eyes about 1.75 blocks above the seat's own height) no wing tip rises to eye level, whatever the ship does
  const js = (e) => new Function("v", "t", `const S=(d)=>Math.sin(d*Math.PI/180),C=(d)=>Math.cos(d*Math.PI/180);return ${String(e).replace(/math\.sin/g, "S").replace(/math\.cos/g, "C").replace(/variable\./g, "v.").replace(/query\.life_time/g, "t")}`);
  const top = (n, bone, low, high, rest) => { const f = js(read(`${RP}/animations/${n}.animation.json`).animations[`animation.mcrpg.${n}.fly`].bones[bone].rotation[2]); let m = -Infinity;   // degrees above level
    for (let beat = 0; beat < 720; beat += 10) for (const bank of [-14, 0, 14]) for (const x of [low, high]) m = Math.max(m, rest - (bone.endsWith("_r") ? -1 : 1) * f({ ride: 1, go: 0, bank, beat, ...x }, beat / 90)); return m; };
  for (const [n, bones, low, high, rest] of [["rune_plane", ["fore_l", "fore_r", "hind_l", "hind_r"], { air: 0 }, { air: 1 }, 0], ["rune_airship", ["sail_l", "sail_r"], { row: 0 }, { row: 32 }, 50]]) {
    const seat = read(`${BP}/entities/${n}.json`)["minecraft:entity"].components["minecraft:rideable"].seats[0].position, g = read(`${RP}/models/entity/${n}.geo.json`)["minecraft:geometry"][0].bones, long = n === "rune_plane" ? 43 : 62;
    ok(bones.every((b) => g.find((x) => x.name === b).pivot[1] + long * Math.sin(top(n, b, low, high, rest) * Math.PI / 180) < seat[1] * 16 + 24), `${n}: its wings never rise into the pilot's view`);
  }
}
const api = readFileSync("./s/engine/api.js", "utf8").match(/const NOT_TARGETS = \[[^\]]*\]/)[0]; ok([...SHIPS, "mcrpg:rune_lift", "mcrpg:rune_roadster", "mcrpg:rune_drill"].every((id) => api.includes(id)), "a spell cast from your seat doesn't hit your own ship");
console.log(bad ? `${bad} FAILED` : "all fine"); process.exit(bad ? 1 : 0);
