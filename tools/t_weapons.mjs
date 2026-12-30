// 0.55.0: hammers, sabres and great axes: whose they are, the Hold trigger, the charged cast, the hammer's falls. Run: sh run_node.sh t_weapons.mjs
process.env.RUNES_KEEP = "1"; process.argv[2] = "none";
await import("./t_runes.mjs");
import fs from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
const CF = await import("./s/engine/config.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), { castAction } = await import("./s/engine/cast.js"), { st } = await import("./s/engine/state.js"), { get } = await import("./s/engine/registry.js"), L = await import("./s/engine/lore.js"), { hammerHit } = await import("./s/events/melee.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const TIERS = ["wooden", "stone", "copper", "iron", "golden", "diamond", "netherite"], OF = { hammer: ["vanguard", "mace"], sabre: ["fighter", "sword"], great_axe: ["barbarian", "axe"] };
for (const [k, [cls, tool]] of Object.entries(OF)) ok(TIERS.every((m) => { const t = `mcrpg:${m}_${k}`; return C.weaponClassOf(t) === cls && CF.toolOf(t) === tool && G.actionsOf("hand", t).some((a) => a.id === "hold"); }), `every ${k} takes ${cls} skills and has Hold`);
ok(["minecraft:iron_sword", "minecraft:diamond_axe", "minecraft:mace"].every((t) => C.weaponClassOf(t) && !G.actionsOf("hand", t).some((a) => a.id === "hold")), "Minecraft's sword, axe and mace take scrolls but have no Hold");
ok(!C.weaponClassOf("mcrpg:holy_hammer") && CF.toolOf("mcrpg:holy_hammer") === "other", "the Holy Hammer scroll isn't a hammer");
ok(CF.gearSize("mcrpg:netherite_hammer").slots === 8 && CF.gearSize("mcrpg:iron_sabre").slots === 6 && CF.gearSize("mcrpg:wooden_great_axe").slots === 4, "slots by material: 4, 6, 8");
ok(L.itemLore("mcrpg:iron_hammer").join(" ").includes("Falls add damage"), "the hammer says what a fall adds");
// the item files: what can be held has a use time, and the axe and hammer wait as long as they swing
const item = (i) => JSON.parse(fs.readFileSync(`${process.env.RB_ITEMS}/${i}.json`))["minecraft:item"].components;
for (const k of Object.keys(OF)) for (const m of TIERS) { const c = item(`${m}_${k}`); if (!c["minecraft:use_modifiers"] || (k !== "sabre" && c["minecraft:cooldown"].duration !== c["minecraft:swing_duration"].value)) ok(false, `${m}_${k}'s file`); }
ok(["dagger", "wooden_dagger", "netherite_dagger", "umbral_chakram"].every((i) => item(i)["minecraft:use_modifiers"]), "daggers can be held");
// 0.58.0: no swing on keyframes, they looked like 2 frames a second in the game (John, Dec 30). Formulas of v.attack_time only, as the game's own swing
const RP = `${process.env.RB_ITEMS}/../../resource_pack`, keyed = ["player_held_weapons", "new_weapons", "held_weapons", "scythe"].filter((f) => fs.readFileSync(`${RP}/animations/${f}.animation.json`, "utf8").includes("anim_time_update"));
const still = fs.readdirSync(`${RP}/attachables`).filter((f) => /swinging|swing_(first|third)/.test(fs.readFileSync(`${RP}/attachables/${f}`, "utf8")));
ok(!keyed.length && !still.length, `no swing runs on keyframes ${[...keyed, ...still].slice(0, 4)}`);
// 0.57.0: the relics too, but not the pitchfork, whose spear jab must stay the game's own
const relics = Object.keys(CF.RELICS), held = relics.filter((t) => G.actionsOf("hand", t).some((a) => a.id === "hold"));
ok(held.length === 9 && relics.filter((t) => !held.includes(t)).join() === "mcrpg:strawjack_pitchfork", `every relic melee weapon but the pitchfork has Hold (${held.length})`);
ok(relics.every((t) => { const c = item(t.split(":")[1]), on = held.includes(t); return !!c["minecraft:use_modifiers"] === on && !!c["minecraft:tags"]?.tags.includes("mcrpg:cast_blade") === on && L.itemLore(t).join(" ").includes("Hold right-click") === on; }), "its file and its lore say the same");
// a held cast does half as much again for the same price
async function cast(cls, weapon, id, act) {
  const w = newWorld(); await run(1); const p = addPlayer("p" + system.currentTick); w.players = [p];
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 50, xp: 0 } }); p.inv[0] = new ItemStack(weapon); p.look = { x: 0, y: -0.2, z: 0.98 };
  const m = addMob("near", 0, 2.6, { max: 1000 }), g = G.gearAt(p, "hand"); st(p).lastCast = -999; st(p).cp = 3; st(p).comboAt = system.currentTick; st(p).lastCombat = system.currentTick; g.data.binds[act] = [id]; G.saveGear(p, { part: "hand", typeId: weapon }, g.data);
  C.setRes(p, cls, C.resMax(p, cls)); const had = C.getRes(p, cls); await run(12); const before = C.getRes(p, cls); castAction(p, act); const paid = before - C.getRes(p, cls); await run(60); return { hurt: 1000 - m.hp, paid, had };
}
for (const [cls, weapon, id] of [["fighter", "mcrpg:iron_sabre", "lunge"], ["vanguard", "mcrpg:iron_hammer", "shield_bash"], ["barbarian", "mcrpg:iron_great_axe", "hew"], ["rogue", "mcrpg:dagger", "shadow_strike"], ["fighter", "mcrpg:amethyst_sword", "lunge"], ["barbarian", "mcrpg:quartz_axe", "hew"], ["vanguard", "mcrpg:dawnhammer", "shield_bash"], ["mage", "mcrpg:wand", "arcane_bolt"]]) {
  const a = await cast(cls, weapon, id, "use"), b = await cast(cls, weapon, id, "hold");
  ok(a.hurt > 0 && Math.abs(b.hurt - a.hurt * 1.5) < 0.6 && Math.abs(a.paid - b.paid) < 0.01, `${cls}'s ${get(id).name}: ${a.hurt.toFixed(1)} on a button, ${b.hurt.toFixed(1)} held, both for ${a.paid}`);
}
// the hammer: 2 damage a block after the first, 10 at most, nothing from the ground, once a fall
const fall = async (n, air = true) => { const w = newWorld(); await run(1); const p = addPlayer("h" + system.currentTick); w.players = [p]; p.dp["mcrpg:class"] = "vanguard"; p.inv[0] = new ItemStack("mcrpg:iron_hammer"); const m = addMob("z", 0, 2, { max: 200 }), s = st(p);
  if (air) { s.airborne = true; s.peakY = p.location.y + n; } else { s.airborne = false; s.fell = { at: system.currentTick, n }; }
  hammerHit(p, m); const one = 200 - m.hp; hammerHit(p, m); await run(15); return [one, 200 - m.hp]; };
const F = [await fall(0), await fall(1), await fall(3), await fall(6), await fall(30)].map((x) => x[0]);
ok(F.join() === "0,0,4,10,10", `falls of 0, 1, 3, 6 and 30 blocks add ${F.join(", ")}`);
const l = await fall(4, false); ok(l[0] === 6 && l[1] === 6, `just landed from 4 blocks: ${l[0]} more, and only once (${l[1]})`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
