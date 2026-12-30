// Texts of the spell row for a few weapons: sh run_node.sh rec_row.mjs OUT.json
import fs from "node:fs";
import { ItemStack, system } from "@minecraft/server";
import { newWorld, addPlayer, run } from "./runesim.mjs";
const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), H = await import("./s/engine/hud.js"), N = await import("./s/engine/notify.js");
const { st } = await import("./s/engine/state.js"), { needFor } = await import("./s/engine/levels.js"), { get } = await import("./s/engine/registry.js");
(await import("./s/engine/hud_source.js")).useSpellBookHud();
newWorld(); const p = addPlayer("J"); let bar; p.onScreenDisplay = { setTitle() {}, setActionBar: (t) => { bar = t; } };
const out = []; await run(1);
function be(name, cls, held, binds, { lvl = 12, res = 72, hp = 15, sneak = false, hold } = {}) {
  p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0.6 * needFor(lvl) } }); p.dp["mcrpg:class"] = cls; p.hp = hp; p.isSneaking = sneak; bar = undefined;
  const s = st(p); s.hold = hold ? { start: system.currentTick - hold, typeId: held, shots: 0, full: 30 } : null;
  p.inv[0] = new ItemStack(held); const g = G.gearAt(p, "hand");
  for (const [a, ids] of Object.entries(binds)) { if (!g.data.binds[a]) throw a; for (const i of ids) if (!get(i)) throw i; g.data.binds[a] = ids; }
  G.saveGear(p, { part: "hand", typeId: held }, g.data); C.setRes(p, cls, res, 1000);
  const h = H.buildHud(p); if (h.hold) N.nameHold(p, h.hold.name);
  out.push({ name, cls, held, title: h.title, sub: h.subtitle, bar, hp, hpmax: 20 });
}
const mage = { use: ["firebolt"], use_sneak: ["frost_nova"], hit_mob: ["blink"], hold: ["meteor"] };
be("mage", "mage", "mcrpg:wand", mage); be("mage_sneak", "mage", "mcrpg:wand", mage, { sneak: true }); be("mage_hold", "mage", "mcrpg:wand", mage, { hold: 21 });
be("mage_poor", "mage", "mcrpg:wand", mage, { res: 4 });
be("fighter", "fighter", "minecraft:iron_sword", { use: ["lunge", "cleave"], use_sneak: ["second_wind"], hit_mob: ["finisher"] }, { res: 4 });
be("ranger", "ranger", "minecraft:bow", { draw: ["power_shot"], draw_sneak: ["rain_of_arrows"], arrow_hit: [] }, { res: 60 });
be("cross", "ranger", "minecraft:crossbow", { bolt: ["volley", "piercing_shot"] }, { res: 60 });
be("many", "mage", "mcrpg:staff_archmage", { use: ["empower", "firebolt", "arcane_bolt", "frost_nova"], use_sneak: ["blink", "frost_nova"], hit_mob: ["arcane_bolt"], hold: ["meteor", "widen", "firebolt"] }, { lvl: 40, res: 180, hp: 20 });
be("full", "mage", "mcrpg:staff_archmage", { use: Array(8).fill("firebolt"), use_sneak: Array(8).fill("blink"), hit_mob: Array(8).fill("frost_nova"), hold: Array(8).fill("meteor") }, { lvl: 50, res: 300, hp: 20 });
be("cleric", "cleric", "mcrpg:sceptre", { use: ["mend"], use_sneak: ["aegis"], hit_mob: ["smite"], hold: ["divine_light"] }, { res: 64 });
const J = "mcrpg:wand_blaze";
be("j_now", "mage", J, mage, { hp: 20, lvl: 1, res: 1000 }); be("j_hold", "mage", J, mage, { hp: 20, lvl: 1, res: 1000, hold: 21 });
be("j_many", "mage", J, { use: ["firebolt", "arcane_bolt"], use_sneak: ["blink", "frost_nova"], hit_mob: ["arcane_bolt"], hold: ["meteor", "firebolt", "arcane_bolt"] }, { hp: 20, lvl: 1, res: 1000 });
be("j_full", "mage", "mcrpg:staff_archmage", { use: Array(8).fill("firebolt"), use_sneak: Array(8).fill("blink"), hit_mob: Array(8).fill("frost_nova"), hold: Array(8).fill("meteor") }, { lvl: 50, res: 300, hp: 20 });
be("photo", "fighter", "minecraft:iron_sword", { use: ["lunge"], use_sneak: ["cleave"], hit_mob: ["finisher"] }, { lvl: 3, hp: 20, res: 4 });
be("empty", "mage", "mcrpg:wand", {});
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); for (const o of out) console.log(o.name, o.title.includes("#"), o.sub);
