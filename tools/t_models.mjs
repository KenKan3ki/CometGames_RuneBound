// 0.72.0: the 3D models that skills send out: each skill wears its own, none stays behind, and the resource pack has all of them in the same order. sh run_node.sh t_models.mjs
import fs from "fs"; import path from "path";
import { addMob, addPlayer, newWorld, run } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), { MODELS } = await import("./s/engine/models.js"), { makeCtx } = await import("./s/engine/api.js"), C = await import("./s/engine/classes.js"), { forget } = await import("./s/engine/state.js"), L = await import("./s/engine/looks.js"), FX = await import("./s/engine/fx.js");
let bad = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) bad++; };
const cw = console.warn; let warns = 0; console.warn = (...a) => { warns++; cw("WARN", ...a); };
const WEARS = { arcane_bolt: "bolt_shard", magic_missile: "bolt_shard", arcane_barrage: "bolt_star", smite: "smite_sun", sour_note: "sour_note", spirit_bolt: "spirit_head", throwing_knife: "throwing_knife", fan_of_knives: "throwing_knife", knife_rain: "throwing_knife",
  bone_spear: "bone_spear", grave_hands: "grave_hands", snare_trap: "snare_trap", arrow_fence: "fence_arrow", ground_rip: "boulder", hook_chain: "iron_hook", chain_hook: "iron_hook", grapple_bolt: "iron_hook" };
let w, p, m; const boxes = () => w.entities.filter((e) => e.typeId === "mcrpg:fx_model"), left = () => boxes().filter((e) => e.isValid).length;
const worn = (e) => MODELS[e.getProperty("mcrpg:model")];
async function go(id, { mob = true, z = 6, before } = {}) {
  const d = reg.get(id), tool = Object.keys(d.tools)[0]; w = newWorld({ wall: 12 }); await run(1); p = addPlayer("me"); forget("me"); p.dp["mcrpg:class"] = d.cls; C.setRes(p, d.cls, 1000);
  m = mob ? addMob("z", 0, z, { max: 200 }) : undefined; before?.(); d.tools[tool].cast(makeCtx(p, tool, { cls: d.cls }));
}
for (const [id, name] of Object.entries(WEARS)) {
  await go(id, { z: /grave|fan/.test(id) ? 2 : 6, mob: id !== "knife_rain" }); await run(60); const names = new Set(boxes().map(worn)), n = boxes().length;
  ok(names.size === 1 && names.has(name), `${id} wears ${[...names]} (${n})`);
  await run(640); ok(left() === 0, `${id}: nothing left after half a minute`);
  await go(id); await run(3); p.isValid = false; await run(760); ok(left() === 0, `${id}: you leave the world, and nothing stays`);
}
// The mob dies or there is none: the hook goes too
for (const id of ["hook_chain", "chain_hook"]) { await go(id); await run(3); m.isValid = false; await run(12); ok(left() === 0, `${id}: the mob is gone, so is the hook`); await go(id, { mob: false }); await run(50); ok(left() === 0 && boxes().length === 1, `${id} at nobody: the hook flies and goes`); }
// The Snare Trap shuts when it catches something, and the fourth one takes the first away
const down = () => { p.look = { x: 0, y: -0.5, z: 0.87 }; };
await go("snare_trap", { mob: false, before: down }); await run(40); { const box = boxes()[0], at = box.location; ok(box.isValid && box.getProperty("mcrpg:pitch") !== 76, "Snare Trap lies open"); addMob("a", at.x, at.z, { max: 50 }); await run(8); ok(box.isValid && box.getProperty("mcrpg:pitch") === 76, "a mob steps in: it shuts"); await run(100); ok(!box.isValid, "and goes after 4 seconds"); }
await go("snare_trap", { mob: false }); await run(40); for (let k = 0; k < 3; k++) { p.look = { x: 0.3 * k, y: -0.4, z: 0.8 }; reg.get("snare_trap").tools.bow.cast(makeCtx(p, "bow", { cls: "ranger" })); await run(45); } ok(left() === 3, `four snares: ${left()} lie there`); await run(700);
// "wake": no mote in the first two blocks, none ahead of the bolt or on it
{ const seen = [], dim = { spawnParticle: (_, l) => seen.push(l.z) }, b = { dim, el: FX.elementOf("arcane"), style: "wake", size: 0.3, travel: 0, age: 0, o: {} }; let far = Infinity;
  for (let k = 0; k < 8; k++) { b.age++; seen.length = 0; L.drawBolt(b, { x: 0, y: 0, z: k * 1.7 }, { x: 0, y: 0, z: 1 }, 1.7, { x: 0, y: 0, z: (k + 1) * 1.7 }); b.travel += 1.7; for (const z of seen) { far = Math.min(far, (k + 1) * 1.7 - z); if (z < 2.2) far = -1; } } ok(far > 1.7, `the trail stays ${far.toFixed(1)} blocks behind`); }
// The resource pack: every model has its shape, texture and place, in the order of MODELS
{ const RP = path.join(process.env.RB_ITEMS, "../../resource_pack"), J = (f) => JSON.parse(fs.readFileSync(path.join(RP, f), "utf8")), ent = J("entity/fx_model.entity.json")["minecraft:client_entity"].description, rc = J("render_controllers/spellbook_fx.render_controllers.json").render_controllers["controller.render.spellbook_fx"].arrays;
  const geo = new Map(J("models/entity/spellbook_fx.geo.json")["minecraft:geometry"].map((g) => [g.description.identifier, g])), be = JSON.parse(fs.readFileSync(path.join(RP, "../behavior_pack/entities/fx_model.json"), "utf8"))["minecraft:entity"].description.properties["mcrpg:model"].range;
  const wrong = MODELS.filter((n, i) => rc.textures["Array.tex"][i] !== `Texture.${n}` || rc.geometries["Array.geo"][i] !== `Geometry.${n}` || !geo.has(ent.geometry[n]) || !fs.existsSync(path.join(RP, `${ent.textures[n]}.png`)));
  ok(!wrong.length && be[1] === MODELS.length - 1 && rc.textures["Array.tex"].length === MODELS.length, `${MODELS.length} models, all in the pack${wrong.length ? `, but not ${wrong}` : ""}`);
  const bones = new Set([...geo.values()].flatMap((g) => g.bones.map((b) => b.name))), clips = J("animations/spellbook_fx.animation.json").animations, lost = Object.values(clips).flatMap((c) => Object.keys(c.bones)).filter((b) => !bones.has(b)); ok(!lost.length, `every moving bone exists ${lost}`);
  const png = fs.readFileSync(path.join(RP, "textures/particle/chain.png")); ok(png.readUInt32BE(16) === 16 && png.readUInt32BE(20) === 8 && J("particles/chain.json").particle_effect.description.identifier === "mcrpg:chain", "the chain's particle and its picture"); }
ok(!warns && !w.errors, `no warnings (${warns})`);
console.log(bad ? `${bad} FAILED` : "all ok"); process.exit(bad ? 1 : 0);
