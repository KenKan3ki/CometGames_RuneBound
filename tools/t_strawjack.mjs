// 0.55.0 checks: Old Strawjack, the wild crow and the pitchfork are part of Runebound: XP, triggers, the Worn Scroll, seal slots, and the files they need.
// The fight and the crows' lives are played in tools/mobs/ (sh mobs/run.sh). Run: sh run_node.sh t_strawjack.mjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { system, world as W } from "@minecraft/server";
const subs = {}, rec = (pre) => new Proxy({}, { get: (_, name) => ({ subscribe: (fn, opt) => { (subs[pre + String(name)] ??= []).push([fn, opt]); return fn; }, unsubscribe() {} }) });
W.afterEvents = rec(""); W.beforeEvents = rec("before_");
const fire = (name, ev, type) => { for (const [fn, o] of subs[name] ?? []) if (!o?.entityTypes || o.entityTypes.includes(type)) fn(ev); };
await import("./s/main.js");
const C = await import("./s/engine/config.js"), L = await import("./s/engine/levels.js"), CL = await import("./s/engine/classes.js"), { itemLore } = await import("./s/engine/lore.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const J = "mcrpg:strawjack", K = "mcrpg:crow", F = "mcrpg:strawjack_pitchfork";

ok(!C.isHelper(J) && !C.isHelper(K), "both are real mobs: triggers, souls and seals count them");
ok(["mcrpg:strawjack_fork", "mcrpg:strawjack_crow", "mcrpg:strawjack_crow_helper"].every(C.isHelper), "what they throw isn't");
ok(L.killXp({ typeId: J, matches: () => true }) === 150 && L.killXp({ typeId: K, matches: () => false }) === 0, "Strawjack gives 150 XP, a crow none");

const made = []; const dead = (typeId) => ({ typeId, id: "x" + made.length, isValid: true, location: { x: 0, y: 64, z: 0 }, dimension: { id: "minecraft:overworld", spawnItem: (s) => { made.push(s.typeId); return {}; }, playSound() {}, spawnParticle() {}, getEntities: () => [], getPlayers: () => [] }, matches: () => false, getComponent: () => undefined, getDynamicProperty: () => undefined, setDynamicProperty() {}, setProperty() {}, triggerEvent() {} });
const me = { typeId: "minecraft:player", id: "me", isValid: true }, scrolls = () => made.filter((t) => t === "mcrpg:worn_scroll").length, worn = (subs.entityDie ?? []).map(([fn]) => fn).filter((fn) => /BOSSES|boss/.test(String(fn)));
for (const fn of worn) for (let i = 0; i < 20; i++) fn({ deadEntity: dead(J), damageSource: { damagingEntity: me } }); ok(scrolls() === 20, `killed by a player he always drops a Worn Scroll (${scrolls()} of 20)`);
made.length = 0; for (const fn of worn) for (let i = 0; i < 20; i++) fn({ deadEntity: dead(J), damageSource: { damagingEntity: { typeId: "minecraft:iron_golem" } } }); ok(scrolls() === 0, "killed by a golem he doesn't: no farm");

const size = C.gearSize(F); ok(size.slots === 6 && size.seals === 2 && C.RELICS[F].tool === "sword", "the pitchfork is a Fighter's weapon with 6 slots and 2 seals");
ok(JSON.stringify(itemLore?.(F) ?? "").includes("crow"), "its text says what it does");

const R = process.env.RB_ITEMS.replace(/behavior_pack.*/, ""), read = (p) => JSON.parse(readFileSync(R + p, "utf8")), I = read("behavior_pack/items/strawjack_pitchfork.json")["minecraft:item"];
ok(readFileSync(R + "behavior_pack/item_catalog/crafting_item_catalog.json", "utf8").includes(`"${F}"`) && read("resource_pack/textures/item_texture.json").texture_data[I.components["minecraft:icon"].textures.default], "it has its place in the creative menu and its icon");
const pools = read("behavior_pack/loot_tables/entities/strawjack.json").pools.at(-1); ok(pools.entries[0].name === F && pools.conditions.some((c) => c.chance === 0.25), "it drops one time in four");
const anims = new Set(readdirSync(R + "resource_pack/animations").flatMap((f) => Object.keys(read(`resource_pack/animations/${f}`).animations))), ctrls = new Set(readdirSync(R + "resource_pack/animation_controllers").flatMap((f) => Object.keys(read(`resource_pack/animation_controllers/${f}`).animation_controllers)));
const missing = []; for (const n of ["strawjack", "crow", "strawjack_fork", "strawjack_crow", "strawjack_crow_helper"]) { const d = read(`resource_pack/entity/${n}.entity.json`)["minecraft:client_entity"].description; for (const a of Object.values(d.animations)) if (!anims.has(a) && !ctrls.has(a)) missing.push(a); for (const t of Object.values(d.textures)) if (!existsSync(`${R}resource_pack/${t}.png`)) missing.push(t); }
const lang = readFileSync(R + "resource_pack/texts/en_US.lang", "utf8"); for (const n of [J, K]) for (const k of [`entity.${n}.name=`, `item.spawn_egg.entity.${n}.name=`]) if (!lang.includes(k)) missing.push(k);
ok(!missing.length, `every animation, texture and name exists ${missing}`);
const seen = {}; for (const f of readdirSync(R + "resource_pack/animations")) for (const a of Object.keys(read(`resource_pack/animations/${f}`).animations)) (seen[a] ??= []).push(f); const twice = Object.entries(seen).filter(([, f]) => f.length > 1); ok(!twice.length, `no animation is in two files ${twice}`);
const arms = read("resource_pack/render_controllers/player_held_weapons.render_controllers.json").render_controllers["controller.render.player.first_person"].part_visibility, both = arms.filter((v) => !("*" in v)).map((v) => Object.values(v)[0]);
ok(both.length === 4 && both.every((x) => x.includes("mcrpg:pitchfork") && x.includes("mcrpg:two_handed")) && readdirSync(R + "resource_pack/render_controllers").filter((f) => readFileSync(`${R}resource_pack/render_controllers/${f}`, "utf8").includes("controller.render.player.first_person")).length === 1, "first person: both arms for the pitchfork and still for the scythes, from one file");
console.log(fails ? `${fails} FAILED` : "all good"); process.exit(fails ? 1 : 0);
