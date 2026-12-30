// Records the weapon screen with runes on it (0.22.0), for render_jsonui.py: a chain, a rune under the cursor, an idle rune.
import { writeFileSync } from "fs";
import { ItemStack, addPlayer, newWorld } from "./runesim.mjs";
const G = await import("./s/engine/gear.js"), B = (await import("./s/engine/book_screen.js")).__test; const forms = [];
const keep = (r) => forms.push({ t: r.form.t, bd: r.form.bd, b: r.form.b, on: r.cells.map((c, i) => (!c.hidden && !c.on ? i : -1)).filter((i) => i >= 0) });
const go = (cls, weapon, binds, bag, focus, n) => { newWorld(); const p = addPlayer("me" + n); p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = "{}"; p.inv[0] = new ItemStack(weapon);
  bag.forEach((id, i) => { p.inv[i + 1] = new ItemStack("mcrpg:" + id, 2); });
  const g = G.gearAt(p, "hand"); g.data.binds.use = [...binds, ...Array(Math.max(0, g.data.size.slots - binds.length)).fill(null)]; G.saveGear(p, { part: "hand", typeId: weapon }, g.data);
  const s = B.newState("table"); s.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: weapon }; s.view = "use"; s.focus = { key: "b:" + focus };
  keep(B.renderWeapon(p, G.gearAt(p, "hand"), s)); };
go("mage", "mcrpg:wand", ["twin", "homing", "firebolt", "on_hit", "widen", "frost_nova"], ["empower", "attune", "far_reach", "split", "ignite"], "attune", 1);
go("fighter", "minecraft:iron_sword", ["empower", "lunge"], ["frenzied", "tempo", "ricochet", "sweep"], "ricochet", 2);
go("necromancer", "mcrpg:netherite_scythe", ["harvest", "soul_siphon"], ["grave_gift", "blight", "empower"], "grave_gift", 3);
writeFileSync(process.argv[2], JSON.stringify(forms)); process.exit();
