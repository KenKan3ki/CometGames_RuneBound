// 0.25.0: the spells beside the hotbar. Reads what the scripts send the way ui/hud_screen.json cuts it, for every spell on every trigger of
// every kind of weapon, and checks that each place shows a picture that exists. sh run_node.sh t_row.mjs
import fs from "node:fs";
import { ItemStack, system } from "@minecraft/server";
import { newWorld, addPlayer, run } from "./runesim.mjs";
const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), H = await import("./s/engine/hud.js"), K = await import("./s/engine/config.js");
const { st } = await import("./s/engine/state.js"), { all, get } = await import("./s/engine/registry.js"), { needFor } = await import("./s/engine/levels.js"), { ICON_CODE } = await import("./s/engine/hud_icons.js");
(await import("./s/engine/hud_source.js")).useSpellBookHud();
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const RP = process.env.RB_ITEMS + "/../../resource_pack/", ui = JSON.parse(fs.readFileSync(RP + "ui/hud_screen.json", "utf8")), png = (t) => fs.existsSync(RP + t + ".png");
/** A PNG's picture part, without the extra data some tools add. */
const pixels = (t) => { const b = fs.readFileSync(`${RP}${t}.png`); let s = ""; for (let i = 8; i < b.length;) { const n = b.readUInt32BE(i), k = b.toString("latin1", i + 4, i + 8); if (/IHDR|PLTE|tRNS|IDAT/.test(k)) s += b.toString("base64", i + 8, i + 8 + n); i += 12 + n; } return s; };
// every spell has a code of its own, and its small picture is the item's icon
const spells = all().filter((d) => d.type === "spell"), codes = spells.map((d) => ICON_CODE[d.id]);
ok(codes.every((c) => /^[a-z]{2}$/.test(c ?? "") && c !== "aa") && new Set(codes).size === codes.length, `${spells.length} spells, each with its own code`);
ok(spells.every((d) => pixels(`textures/items/mcrpg_${d.id}`) === pixels(`textures/spell_ui/row/i_${ICON_CODE[d.id]}`)), "each picture in the row is the spell's own icon (if not: rerun tools/hud/row_art.py)");
// the screen file's own cuts
const kids = Object.fromEntries(ui.rb_spells.controls.find((c) => c.row).row.controls.map((c) => Object.entries(c)[0]));
const cutOf = (b, sub) => { const m = b.source_property_name.match(/^\('([^']+)' \+ \(\('%\.(\d+)s' \* #preserved_text\) - \('%\.(\d+)s' \* #preserved_text\)\)\)$/); if (!m) throw Error(b.source_property_name); return m[1] + sub.slice(0, +m[2]).replaceAll(sub.slice(0, +m[3]), ""); };
const shown = (sub) => Object.fromEntries(Object.entries(kids).filter(([k]) => /^[bio]\d\d$/.test(k)).map(([k, v]) => [k, cutOf(v.bindings[0], sub)]));
ok(Object.values(kids).filter((k) => k.bindings).every((k) => k.bindings[0].source_control_name === "data_row") && kids["data_row@hud.spellui_data_subtitle"], "the row reads the subtitle");
const nameOf = Object.fromEntries(Object.entries(ICON_CODE).map(([k, v]) => [v, k]));
/** The row as you'd read it: [{ on, spells, sign }], one for each column in use. */
function read(sub) {
  const s = shown(sub), cols = [], gone = Object.values(s).filter((t) => !png(t)); if (gone.length) { bad++; console.log("FAIL no picture:", gone[0]); }
  for (let c = 0; c < 4; c++) {
    const col = { on: false, poor: false, spells: [], sign: "" };
    for (let r = 0; r < 9; r++) { const f = s[`o${c}${r}`].at(-1), i = s[`i${c}${r}`].slice(-2); if (f === "Q") continue; if (/[A-P]/.test(f)) { col.sign = f; continue; } if (f > "R") col.on = true; if (f === "T") col.poor = true; if (i !== "aa") col.spells.push(nameOf[i]); }
    if (col.sign) cols.push(col);
  }
  return cols;
}
// where it stands, in plain numbers: the game drops a list with a variable in it, and the row lay in the middle, behind the hotbar (0.25.2 to 0.27.0)
{
  const inList = []; (function walk(o, name) { if (Array.isArray(o)) { if (o.some((x) => typeof x === "string" && x.includes("$"))) inList.push(name); o.forEach((x) => walk(x, name)); } else if (o && typeof o === "object") for (const k in o) walk(o[k], k); })(ui, "");
  ok(!inList.length, `no variable inside a list anywhere in the screen file ${inList.slice(0, 3)}`);
  const place = (panel) => ui[panel].modifications[0].value.find((c) => c["rb_spells@hud.rb_spells"])["rb_spells@hud.rb_spells"], right = { centered_gui_elements_at_bottom_middle: [180, 1], centered_gui_elements_at_bottom_middle_touch: [200, 1], not_centered_gui_elements: [0, 101] };
  for (const [panel, [w, hotbarEnd]] of Object.entries(right)) { const { offset: [x, y], anchor_from } = place(panel), start = anchor_from === "bottom_middle" ? x : x - w; ok(y === 0 && start > hotbarEnd && start < hotbarEnd + 12, `${panel}: starts ${start - hotbarEnd} right of the hotbar's end`); }
  ok(ui.rb_spells.layer > 20, "drawn over the hotbar (layer 20) where they'd ever meet");
}
newWorld(); const p = addPlayer("J"); p.onScreenDisplay = { setTitle() {}, setActionBar() {} }; await run(1); let hud;
function be(cls, typeId, binds, { res = 1000, sneak = false, hold = 0, lvl = 50, owner } = {}) {
  p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0.5 * needFor(lvl) } }); p.dp["mcrpg:class"] = cls; p.isSneaking = sneak; st(p).hold = hold ? { start: system.currentTick - hold, typeId, shots: 0, full: 30 } : null;
  p.inv[0] = new ItemStack(typeId); const g = G.gearAt(p, "hand"); for (const a in binds) g.data.binds[a] = binds[a]; if (owner) { g.data.owner = owner; g.data.ownerName = "Alex"; }
  G.saveGear(p, { part: "hand", typeId }, g.data); C.setRes(p, cls, res, 1000); hud = H.buildHud(p); return read(hud.subtitle);
}
const HELD = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
// every spell of every class on every trigger of its weapon, the once hold-only ones included
let seen = 0, wrong = [];
for (const d of spells) for (const typeId of [HELD[d.cls], ...(d.cls === "ranger" ? ["minecraft:crossbow"] : [])]) {
  const acts = G.actionsOf("hand", typeId);
  acts.forEach((a, k) => { if (!K.kindGoes(d.kind, a.id)) return; const r = be(d.cls, typeId, { [a.id]: [d.id] }); seen++; if (r.length !== acts.length || !hud.title.includes("#") || r.some((c, j) => c.spells.join() !== (j === k ? d.id : ""))) wrong.push(`${d.id} on ${a.id}`); });
}
ok(!wrong.length, `every spell shows in its own column on each trigger (${seen} tries) ${wrong.slice(0, 3)}`);
const mage = { use: ["firebolt"], use_sneak: ["frost_nova"], hold: ["meteor"] }, on = (r) => r.map((c) => (c.on ? 1 : 0)).join("");
let r = be("mage", HELD.mage, mage); ok(on(r) === "1000" && r.map((c) => c.sign).join("") === "AJKL" && r.map((c) => c.spells).join() === "firebolt,frost_nova,,meteor", "Mage standing: right-click is framed");
r = be("mage", HELD.mage, mage, { sneak: true }); ok(on(r) === "0100" && r[1].sign === "B", "crouching: the frame moves");
r = be("mage", HELD.mage, mage, { hold: 21 }); ok(on(r) === "0001" && r[3].sign === "D" && hud.subtitle.slice(10, 12) === ICON_CODE.meteor, "holding: the frame is on the held skill, and the bar under the crosshair has its icon");
r = be("mage", HELD.mage, mage, { res: 2 }); ok(r[0].poor && !r[1].poor && hud.title.includes("!"), "too dear: only the trigger in use turns red");
r = be("mage", HELD.mage, { use_sneak: ["frost_nova"] }); ok(on(r) === "1000" && hud.title.includes("#") && !hud.title.includes("*"), "nothing on right-click: the row stays, with an empty slot framed and no cost");
r = be("fighter", HELD.fighter, { use: ["empower", "lunge", "twin", "cleave"] }); ok(r.length === 3 && r[0].spells.join() === "lunge,cleave", "two spells and two runes on one trigger: the spells, first one at the bottom");
r = be("ranger", "minecraft:bow", { draw: ["power_shot"], draw_sneak: ["volley"] }, { sneak: true }); ok(on(r) === "010" && r.map((c) => c.sign).join("") === "MFO", "bow, crouching");
r = be("ranger", "minecraft:crossbow", { bolt: ["volley"] }); ok(on(r) === "1" && r[0].sign === "H", "crossbow: one slot");
r = be("mage", "mcrpg:staff_archmage", Object.fromEntries(["use", "use_sneak", "hold"].map((a) => [a, Array(8).fill("firebolt")]))); ok(r.length === 4 && r.every((c, k) => c.spells.length === (k === 2 ? 0 : 4)), "eight on each of three triggers: a Mage keeps four on each (0.54.0)");
const size = hud.subtitle.length;
be("mage", HELD.mage, {}); ok(!hud.title.includes("#") && hud.subtitle.length === size, "a weapon without spells: no row, and the text keeps its length");
be("mage", HELD.mage, mage, { owner: "someone" }); ok(!hud.title.includes("#"), "someone else's locked weapon: no row");
be("mage", HELD.mage, mage); p.dp["mcrpg:class"] = "fighter"; ok(!H.buildHud(p).title.includes("#"), "another class's weapon: no row");
p.dp["mcrpg:class"] = "mage"; p.inv[0] = new ItemStack("minecraft:dirt"); ok(!H.buildHud(p).title.includes("#"), "a block in hand: no row"); p.inv[0] = undefined; ok(!H.buildHud(p).title.includes("#"), "an empty hand: no row");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
