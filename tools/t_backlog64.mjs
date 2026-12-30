// 0.64.0: enchantments by vanilla match, the mace's books on hammers, Resolve near mobs, the hawk for every class, the food groups.
// Run: sh run_node.sh t_backlog64.mjs
import fs from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const CF = await import("./s/engine/config.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), M = await import("./s/engine/mace.js"), { st } = await import("./s/engine/state.js");
const { hammerHit } = await import("./s/events/melee.js"), { MEALS } = await import("./s/food/meals.js"), L = await import("./s/engine/lore.js"), LS = await import("./s/engine/lore_stamp.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const near = (a, b, d = 0.05) => Math.abs(a - b) <= d, BP = `${process.env.RB_ITEMS}/..`, json = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\s*\/\/.*$/gm, ""));
const files = Object.fromEntries(fs.readdirSync(process.env.RB_ITEMS).map((f) => json(`${process.env.RB_ITEMS}/${f}`)["minecraft:item"]).map((i) => [i.description.identifier, i]));

// ---- what each weapon takes at the enchanting table: the slot of its vanilla match, and a sword's for what has none
const { idOfType } = await import("./s/engine/registry.js"), weapons = Object.keys(files).filter((t) => C.weaponClassOf(t) && !idOfType(t)), slot = (t) => files[t].components["minecraft:enchantable"]?.slot;
const want = (t) => (t === "mcrpg:strawjack_pitchfork" ? "melee_spear" : CF.toolOf(t) === "axe" ? "axe" : "sword");
const wrong = weapons.filter((t) => slot(t) !== want(t));
ok(weapons.length > 70 && !wrong.length, `all ${weapons.length} weapons can be enchanted, each as its match ${wrong.map((t) => `${t}:${slot(t)}`)}`);
ok(weapons.filter((t) => CF.takesMace(t)).length === 9 && !CF.takesMace("minecraft:mace") && !CF.takesMace("mcrpg:iron_sabre"), "the mace's books: seven hammers, the Bone Maul and the Dawnhammer");

// ---- the books
const book = (ench) => { const b = new ItemStack("minecraft:enchanted_book"); b.maxAmount = 1; b.ench = ench; return b; }, hammer = (t = "mcrpg:iron_hammer", ench = {}) => { const h = new ItemStack(t); h.ench = ench; return h; };
let w, p; const scene = async (cls = "vanguard") => { w = newWorld(); await run(1); p = addPlayer("p" + system.currentTick); w.players = [p]; p.dp["mcrpg:class"] = cls; p.dp["mcrpg:started"] = true; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 1, xp: 0 } }); };
const tap = async (first = true, block = "minecraft:anvil") => { const ev = { player: p, itemStack: p.inv[p.selectedSlotIndex]?.clone(), block: { typeId: block, location: { x: 0, y: 64, z: 1 }, dimension: w.dim }, isFirstEvent: first, cancel: false }; M.onAnvil(ev); await run(2); return ev.cancel; };
const mace = (i) => G.readGear(p.inv[i], "hand").mace;
await scene(); p.inv[0] = book({ density: 3 }); p.inv[4] = hammer();
ok(await tap() && mace(4).density === 3 && !p.inv[0] && p.msgs.some((m) => m.includes("Density III") && m.includes("Iron Hammer")), "a Density III book goes on the hammer in the hotbar, and the book is used up");
ok(p.inv[4].getLore().some((l) => l.includes("Density III")), "the hammer's lore says so");
p.inv[0] = book({ density: 3 }); await tap(); ok(mace(4).density === 4, "a second Density III makes it IV, as at an anvil");
p.inv[0] = book({ density: 2 }); ok(!(await tap()) && mace(4).density === 4 && p.inv[0], "a weaker one isn't taken: the anvil opens and the book stays");
p.inv[0] = book({ breach: 2 }); ok(!(await tap()) && !mace(4).breach && p.inv[0], "Breach doesn't go with Density");
p.inv[0] = book({ wind_burst: 1, unbreaking: 3 }); ok(await tap() && mace(4).wind_burst === 1 && p.inv[0]?.ench.unbreaking === 3 && !p.inv[0].ench.wind_burst, "Wind Burst does, and what the hammer can't take this way stays on the book");
p.inv[0] = book({ sharpness: 3 }); ok(!(await tap()), "any other book: the anvil opens as always");
p.inv[0] = book({ density: 1 }); p.inv[4] = hammer("mcrpg:iron_hammer", { smite: 2 }); ok(!(await tap()), "not on a hammer with Smite"); p.inv[0] = book({ wind_burst: 3 }); ok(await tap() && mace(4).wind_burst === 3, "Wind Burst goes with Smite");
p.inv[0] = book({ density: 5 }); p.inv[4] = undefined; p.inv[5] = new ItemStack("mcrpg:iron_sabre"); p.inv[20] = hammer(); ok(!(await tap()), "a sabre doesn't take it, nor a hammer outside the hotbar");
p.inv[6] = hammer("mcrpg:dawnhammer"); ok(!(await tap(true, "minecraft:grindstone")) && await tap(false) && !G.readGear(p.inv[6], "hand").mace, "only at an anvil, and once for a held press"); await tap(); ok(mace(6).density === 5, "the Dawnhammer takes it");
{ // it lasts: scrolls put on later, the lore stamp, and a mace book on an empty hammer
  const g = G.allGear(p).find((x) => x.slot === 6); g.data.binds.use[0] = "engage_leap"; G.putGear(p, g, g.data); LS.stampLore(p); ok(mace(6).density === 5 && p.inv[6].getLore().some((l) => l.includes("Density V")), "and it stays when a scroll goes on, with the lore");
  g.data.binds.use[0] = null; G.putGear(p, g, g.data); ok(mace(6).density === 5, "also when the last scroll comes off");
  ok(L.itemLore("mcrpg:iron_hammer").join(" ").includes("mace's books") && L.itemLore("mcrpg:iron_hammer").length <= 16, `the hammer's lore says how (${L.itemLore("mcrpg:iron_hammer").length} lines)`); }

// ---- what they do
const smash = async (t, m, n, more = {}) => { await scene(); p.inv[0] = hammer(t); G.writeGear(p.inv[0], { ...G.readGear(p.inv[0], "hand"), mace: m }); const z = addMob("z", 0, 2, { max: 200, ...more }), s = st(p); s.airborne = true; s.peakY = p.location.y + n; hammerHit(p, z); const one = 200 - z.hp; hammerHit(p, z); await run(2); return { one, two: 200 - z.hp, kb: w.log.filter((l) => l[1] === p.name && l[2] === "kb").map((l) => l[5]) }; };
const D = []; for (const [t, m, n] of [["mcrpg:iron_hammer", undefined, 6], ["mcrpg:iron_hammer", { density: 5 }, 6], ["mcrpg:iron_hammer", { density: 5 }, 30], ["mcrpg:iron_hammer", { density: 1 }, 3], ["mcrpg:iron_hammer", { density: 5 }, 1], ["mcrpg:bone_maul", undefined, 6], ["mcrpg:bone_maul", { density: 4 }, 6]]) D.push(await smash(t, m, n));
ok(near(D[0].one, 10) && near(D[1].one, 22.5) && near(D[2].one, 22.5) && near(D[3].one, 5) && D[4].one === 0, `Density: 10 without it, V adds 12.5 and no more from higher up, I adds 1 from 3 blocks, nothing without a fall (${D.map((d) => d.one.toFixed(1))})`);
ok(D[5].one === 0 && near(D[6].one, 10), "a relic hammer has no fall bonus of its own, only Density's"); ok(D.every((d) => near(d.one, d.two)), "one blow a fall");
const B = [await smash("mcrpg:iron_hammer", { wind_burst: 1 }, 4), await smash("mcrpg:iron_hammer", { wind_burst: 3 }, 4), await smash("mcrpg:iron_hammer", { wind_burst: 2 }, 1), await smash("mcrpg:iron_hammer", undefined, 4)];
ok(B[0].kb.join() === "1.1" && B[1].kb.join() === "2.06" && !B[2].kb.length && !B[3].kb.length, `Wind Burst throws you up once a blow from a fall, higher each level (${B.map((b) => b.kb.join() || "-")})`);
for (const [armor, level, back] of [[20, 4, 0.6], [2, 4, 0.08], [10, 1, 0.15], [0, 4, 0], [20, 0, 0]]) {
  await scene(); p.inv[0] = hammer(); if (level) G.writeGear(p.inv[0], { ...G.readGear(p.inv[0], "hand"), mace: { breach: level } }); const z = addMob("z", 0, 2, { max: 100 }), base = z.getComponent.bind(z); z.getComponent = (n) => (n === "minecraft:equippable" ? { totalArmor: armor } : base(n));
  const hit = 10 * (1 - Math.min(0.8, armor * 0.04)); z.applyDamage(hit, { cause: "entityAttack", damagingEntity: p }); await run(2); ok(near(100 - z.hp, hit + 10 * back), `Breach ${level} against ${armor} armor: ${hit.toFixed(1)} of 10 becomes ${(100 - z.hp).toFixed(1)}`);
}
{ await scene(); p.inv[0] = hammer(); G.writeGear(p.inv[0], { ...G.readGear(p.inv[0], "hand"), mace: { breach: 4 } }); const z = addMob("z", 0, 2, { max: 100 }); z.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(2); ok(near(100 - z.hp, 5) && !w.errors, "a mob whose armor scripts can't read: Breach adds nothing and nothing breaks"); }

// ---- Resolve: 3 a second with a hostile mob within 5 blocks, and it doesn't fade there
const bar = async (cls, z, ticks, o = {}) => { await scene(cls); C.setRes(p, cls, 0); if (z) addMob("m", 0, z, o); await run(1); while (system.currentTick % 20) await run(1); const a = C.getRes(p, cls); await run(ticks); return C.getRes(p, cls) - a; };
ok(near(await bar("vanguard", 4, 200), 30, 3), "a zombie 4 blocks away for 10 seconds: 30 Resolve"); ok(await bar("vanguard", 7, 200) === 0 && await bar("vanguard", 0, 200) === 0, "7 blocks away, or nobody: none");
ok(await bar("vanguard", 3, 200, { type: "minecraft:cow", families: ["cow"] }) === 0, "a cow: none"); ok(await bar("barbarian", 3, 200) === 0, "other classes: none");
{ await scene(); C.setRes(p, "vanguard", 50); st(p).lastCombat = system.currentTick - 900; const z = addMob("m", 0, 4); await run(100); ok(C.getRes(p) > 60, "it doesn't fade while the mob is close"); z.isValid = false; await run(180); const left = C.getRes(p); await run(120); ok(C.getRes(p) < left - 10, "and fades 10 seconds after"); }

// ---- the hawk, for every class
const { HAWK, onFeedHawk } = await import("./s/engine/hawk.js"), { __test: { fights } } = await import("./s/engine/helper_fight.js");
for (const { id: cls } of C.READY) {
  await scene(cls); p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 21, xp: 0 } }); const h = addMob("hawk", 1, 0, { type: HAWK, families: ["hawk"], max: 28 }); let tame = false; const base = h.getComponent.bind(h); h.getComponent = (n) => (n === "minecraft:is_tamed" ? (tame ? {} : undefined) : base(n));
  const ev = { player: p, target: h, itemStack: new ItemStack("minecraft:rabbit"), cancel: false }; onFeedHawk(ev); tame = true; h.owner = p.id; await run(45);
  ok(!ev.cancel && h.dp["mcrpg:owner"] === p.id && h.health.effectiveMax === 56 && fights.has(h.id) && !p.msgs.some((m) => m.includes("Only a Ranger")), `a ${cls} can tame a hawk; it grows with their level and lands its hits`);
}

// ---- the food groups
const cat = json(`${BP}/item_catalog/crafting_item_catalog.json`)["minecraft:crafting_items_catalog"].categories, groups = cat.flatMap((c) => c.groups.map((g) => ({ ...g, cat: c.category_name, name: g.group_identifier.name })));
const food = groups.filter((g) => g.name.includes(".food_")), lang = fs.readFileSync(`${BP}/../resource_pack/texts/en_US.lang`, "utf8"), all = groups.flatMap((g) => g.items);
ok(food.map((g) => g.items.length).join() === "17,49,48,50,13", `carcasses, raw meat, cooked meat, meals, crops and seeds (${food.map((g) => g.items.length)})`);
ok(new Set(all).size === all.length, "nothing stands in two groups"); ok(groups.every((g) => lang.includes(`\n${g.name}=`)), "every group has a name");
const lost = groups.flatMap((g) => g.items.filter((i) => files[i] && (files[i].description.menu_category?.group !== g.name || files[i].description.menu_category.category !== g.cat))); ok(!lost.length, `every item file names the group it stands in ${lost.slice(0, 5)}`);
ok(!Object.values(files).some((i) => /^minecraft:itemGroup/.test(i.description.menu_category?.group ?? "")) && MEALS.every((m) => food[3].items.includes(m.id)), "no food is left in Minecraft's own groups");
const lv = food[3].items.slice(1).map((i) => MEALS.find((m) => m.id === i).level); ok(lv.every((x, i) => !i || x >= lv[i - 1]), "meals go from the lowest Cooking level up");
ok(!w.errors, "no errors in the event handlers");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
