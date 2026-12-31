// 0.23.0 checks: every item's lore fits the game's limits and says the numbers its file has; writing it on items (stacks,
// bound gear, smithing). Run: sh run_node.sh t_lore.mjs
import { ItemStack } from "@minecraft/server";
import { readdirSync, readFileSync } from "fs";
import { world, player } from "./sim.mjs";
const { itemLore, newItem, sizeOf, MAX_CHARS, MAX_LINES } = await import("./s/engine/lore.js");
const { stampLore } = await import("./s/engine/lore_stamp.js");
const { all, get } = await import("./s/engine/registry.js");
const G = await import("./s/engine/gear.js");
const C = await import("./s/engine/classes.js");
const { SET_BONUS } = await import("./s/engine/armor_sets.js");
const { giveItem } = await import("./s/engine/book.js");
const { st } = await import("./s/engine/state.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const plain = (id) => itemLore(id).join("\n").replace(/§./g, "").replace(/\n/g, " ");
// ---- every item file
const dir = process.env.RB_ITEMS;   // run_node.sh sets it
let ids = []; try { ids = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8"))["minecraft:item"].description.identifier); } catch { /* no folder given */ }
ok(ids.length > 200, `${ids.length} item files read`);
// 0.29.0: food, seeds, carcasses and the Cleaver say enough with their name
const FOOD = new Set(ids.filter((id) => { const c = JSON.parse(readFileSync(`${dir}/${id.split(":")[1]}.json`, "utf8"))["minecraft:item"].components; return c["minecraft:food"] || c["minecraft:block_placer"] || /_carcass$|:fat$|:cleaver$/.test(id); }));
const long = ids.filter((id) => itemLore(id).length > MAX_LINES || itemLore(id).some((l) => sizeOf(l) > MAX_CHARS));
ok(!long.length, `every line is ${MAX_CHARS} characters or less, ${MAX_LINES} lines at most ${long}`);
ok(ids.every((id) => itemLore(id).length <= 14), "no item has more than 14 lines, so bound skills still fit under a weapon's");
ok(ids.every((id) => !/undefined|NaN|null|\[object/.test(plain(id))), `no broken words ${ids.filter((id) => /undefined|NaN|null|\[object/.test(plain(id)))}`);
console.log("   without lore:", ids.filter((id) => !itemLore(id).length).join(" "));
ok(ids.filter((id) => !itemLore(id).length).every((id) => /^origami:.*_(hoe|pickaxe|shovel|spear)$/.test(id) || FOOD.has(id) || id === "mcrpg:kitchen_blank"), "only the food and John's origami tools that no class uses have none");
// ---- the numbers come from the content files
for (const d of all().filter((x) => x.type === "spell")) {
  const t = plain(`mcrpg:${d.id}`);
  if (!t.includes(`Needs: ${d.cls ? `${C.CLASS[d.cls].name} level ${d.level ?? 1}` : `level ${d.level}, any class`} `) || !(d.costText ? t.includes(d.costText) : d.cost == null ? t.includes(d.goes ? "Goes off: " : `Goes off: every ${d.charge} h`) && !t.includes("Cost") : t.includes(`Cost: ${d.song ? d.song.start : d.cost} `) && t.includes("On armor: every") === (d.kind === "hybrid"))) ok(false, `${d.id}: ${t}`);
}
ok(true, "every scroll names its class, the level it needs and its cost");
ok(plain("mcrpg:lunge").includes("Cost: 1 action ") && plain("mcrpg:headbutt").includes("10 rage") && plain("mcrpg:grave_chill").includes("1 soul "), "costs are in the class's own bar: action, rage, soul");
ok(plain("mcrpg:summon_wolf").includes("Cost: 20 mana, locked while it lives") && !plain("mcrpg:summon_wolf").includes("Locks:"), "a summon has one number: what it costs is what it locks");
ok(plain("mcrpg:empower").includes("Cost: +50% of the skill's cost") && plain("mcrpg:clean_cut").includes("actions return 30% slower"), "rune costs, and a Fighter rune's cost in time");
ok(plain("mcrpg:runecaster_helmet").includes(`+${SET_BONUS.runecaster.mana} max mana`) && plain("mcrpg:storm_jar").includes("Charges: 6") && plain("mcrpg:storm_jar").includes("One comes back in: 1 min 20 s"), "armor sets and trinkets");
ok(!itemLore("minecraft:iron_sword").length, "vanilla items get none");
// ---- on items
const p = player(world([])); p.typeId = "minecraft:player"; const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
const inv = Array(36).fill(undefined), eq = {}; let writes = 0;
const eqv = (a, b) => a.typeId === b.typeId && a.lore.join() === b.lore.join();
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { writes++; inv[i] = s?.clone(); },
  addItem: (s) => { const j = inv.findIndex((x) => x && x.maxAmount > 1 && eqv(x, s)); if (j >= 0) inv[j].amount += s.amount; else inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0] : eq[s])?.clone(), setEquipment: (s, it) => { writes++; if (s === "Mainhand") inv[0] = it?.clone(); else eq[s] = it?.clone(); return true; } };
p.selectedSlotIndex = 0; p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : undefined);
inv[0] = new ItemStack("mcrpg:diamond_scythe"); inv[3] = new ItemStack("mcrpg:firebolt", 5); inv[4] = new ItemStack("minecraft:dirt", 9); eq.Head = new ItemStack("mcrpg:runecaster_helmet");
stampLore(p);
ok(inv[3].lore.length && inv[0].lore.length && eq.Head.lore.length && !inv[4].lore.length, "scrolls, weapons and worn armor get their lore, dirt doesn't");
writes = 0; stampLore(p); ok(writes === 0, "nothing is written again when nothing changed");
inv[9] = new ItemStack("mcrpg:firebolt", 2); stampLore(p);
ok(inv[3].amount === 7 && !inv[9], "two newly crafted scrolls join the stack you had");
inv[3].amount = 63; inv[9] = new ItemStack("mcrpg:firebolt", 3); stampLore(p);
ok(inv[3].amount === 64 && inv[9]?.amount === 2, "what doesn't fit stays where it is (none lost)");
inv[3].amount = 10; stampLore(p); ok(inv[3].amount === 10 && inv[9].amount === 2, "stacks you split yourself are left alone");
giveItem(p, "firebolt"); ok(inv[3].amount === 11, "a scroll the add-on gives you stacks straight away");
C.setClass(p, "necromancer");
const g = G.gearAt(p, "hand"); g.data.binds.hit_mob[0] = "soul_siphon"; g.data.seals[0] = "fire_seal"; G.saveGear(p, { part: "hand", typeId: "mcrpg:diamond_scythe" }, g.data);
ok(inv[0].lore.some((l) => l.includes("Necromancer weapon")) && inv[0].lore.some((l) => l.includes("Soul Siphon")) && inv[0].lore.some((l) => l.includes("Fire Seal")), "a weapon with skills on it shows both");
writes = 0; stampLore(p); ok(writes === 0, "and the Arcane Table's version is the same as the inventory's");
const smithed = new ItemStack("mcrpg:netherite_scythe"); smithed.dp = { ...inv[0].dp }; smithed.lore = [...inv[0].lore]; inv[0] = smithed; stampLore(p);
ok(inv[0].lore.join().includes("8 slots") === (G.readGear(inv[0], "hand").size.slots === 8) && inv[0].lore.some((l) => l.includes("Soul Siphon")), "smithing to netherite: lore brought up to date, skills kept");
st(p).hold = { start: 1000 }; inv[7] = new ItemStack("mcrpg:empower"); stampLore(p); ok(!inv[7].lore.length, "waits while you channel a skill"); st(p).hold = null;
const full = G.readGear(new ItemStack("mcrpg:wand"), "hand"); for (const k of Object.keys(full.binds)) full.binds[k] = full.binds[k].map(() => "frost_nova"); full.ownerName = "John";
const w = new ItemStack("mcrpg:wand"); G.writeGear(w, full); ok(w.lore.length <= 20 && w.lore.every((l) => sizeOf(l) <= 50) && w.lore.some((l) => l.includes("Bound to John")), "a full wand still fits");
const odd = new ItemStack("mcrpg:blink"); odd.setLore = function (l) { this.lore = l.map((x) => x.trimEnd()); }; odd.clone = function () { return this; };
inv.fill(undefined); inv[5] = odd; stampLore(p); writes = 0; stampLore(p); ok(writes === 0, "if the game changes a line, the item isn't rewritten forever");
const cds = ids.map((id) => [id, JSON.parse(readFileSync(`${dir}/${id.split(":")[1]}.json`, "utf8"))["minecraft:item"].components["minecraft:cooldown"]?.duration]);
const { TRINKETS } = await import("./s/engine/relics.js");
ok(Object.entries(TRINKETS).every(([id, t]) => { const f = cds.find(([x]) => x === id)?.[1]; return f === undefined || f === t.cd; }), "trinket cooldowns match their item files");
ok(newItem("mcrpg:mend").lore.length > 0, "newItem");
console.log(bad ? `${bad} FAILED` : "all good"); process.exit(bad ? 1 : 0);
