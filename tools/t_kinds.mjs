// 0.53.0, the four kinds of scrolls: where each goes, what sets off Strike and Guard scrolls, their runes, and that no scroll gets lost when an older
// loadout holds one in a place it no longer goes. Run: sh run_node.sh t_kinds.mjs
import { readdirSync, readFileSync } from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), K = await import("./s/engine/config.js"), Q = await import("./s/engine/charge.js");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), B = (await import("./s/engine/book_screen.js")).__test, E = await import("./s/engine/gear_edit.js");
const { everySecond } = await import("./s/events/loops.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const spells = reg.all().filter((d) => d.type === "spell"), CHEST = "minecraft:iron_chestplate";
let w, p, s, mob;
/** hand / armor: { trigger: [ids] }, put on without asking whether they fit. */
async function scene(cls, { hand = {}, armor = {}, lvl = 50, res = 0 } = {}) {
  w = newWorld(); await run(1); p = addPlayer("me"); w.players = [p]; forget("me");
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = raw(WEAPON[cls], hand); p.eq.Chest = raw(CHEST, armor);
  s = st(p); C.setRes(p, cls, res); if (cls === "mage") p.dp["mcrpg:mana"] = res; mob = addMob("m", 0, 2.2, { max: 1000 }); p.look = { x: 0, y: -0.2, z: 0.98 }; await run(20);
}
let n = 0;
const raw = (type, binds, more = {}) => { const it = new ItemStack(type); it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds, seals: [], ...more })); it.setDynamicProperty("mcrpg:gear_id", `g${++n}`); return it; };
const bag = (id) => p.inv.filter((i) => i?.typeId === `mcrpg:${id}`).reduce((t, i) => t + i.amount, 0);
const onGear = (part, a) => (G.gearAt(p, part).data.binds[a] ?? []).filter(Boolean).join();
/** How often a trigger must happen until the mob or you change (at most `max`). */
async function until(happen, seen, max = 30) { for (let k = 1; k <= max; k++) { await happen(k); await run(11); if (seen()) return k; } return 0; }
const swing = () => castAction(p, "hit_mob", { event: { mob } }), hurt = (hearts, by = mob) => castAction(p, "hurt", { amount: hearts, event: { by, damage: hearts * 2 } });
const lost = () => 1000 - mob.hp;

// ---- every file
const count = Object.fromEntries(Object.keys(K.KIND_NAME).map((k) => [k, spells.filter((d) => d.kind === k).length]));
ok(spells.length === 319 && count.active === 201 && count.guard === 49 && count.hybrid === 38 && count.strike === 31, `319 scrolls: ${JSON.stringify(count)}`);
ok(spells.every((d) => (d.kind === "active") === !d.charge && ((d.kind === "strike" || d.kind === "guard") === (d.cost == null))), "Strike and Guard have a charge and no cost, Hybrid has both, Active only a cost");
ok(!reg.all().some((d) => "armor" in d), "the old armor mark is gone");
const HAND = ["use", "use_sneak", "hold", "draw", "draw_sneak", "bolt"], ARMOR = ["hurt", "land", "kill", "low_hp"];
ok(HAND.every((a) => K.kindGoes("active", a) && K.kindGoes("hybrid", a) && !K.kindGoes("strike", a) && !K.kindGoes("guard", a)), "buttons: Active and Hybrid");
ok(ARMOR.every((a) => K.kindGoes("guard", a) && K.kindGoes("hybrid", a) && !K.kindGoes("strike", a) && !K.kindGoes("active", a)), "armor: Guard and Hybrid");
ok(["hit_mob", "arrow_hit"].every((a) => K.kindGoes("strike", a) && !["active", "guard", "hybrid"].some((k) => K.kindGoes(k, a))), "hits: Strike only");

// ---- the creative menu
const BP = `${process.env.RB_ITEMS}/..`, groups = JSON.parse(readFileSync(`${BP}/item_catalog/crafting_item_catalog.json`, "utf8"))["minecraft:crafting_items_catalog"].categories.flatMap((c) => c.groups);
const lang = ["en_US", "en_GB"].map((l) => readFileSync(`${BP}/../resource_pack/texts/${l}.lang`, "utf8"));
const wrong = spells.filter((d) => { const name = `mcrpg:itemGroup.name.scrolls_${d.cls ?? "any"}_${d.kind}`, own = JSON.parse(readFileSync(`${process.env.RB_ITEMS}/${d.id}.json`, "utf8"))["minecraft:item"].description.menu_category.group;
  return own !== name || groups.filter((g) => g.items.includes(`mcrpg:${d.id}`)).map((g) => g.group_identifier.name).join() !== name || !lang.every((t) => t.includes(`\n${name}=`)); });
ok(!wrong.length && groups.filter((g) => /scrolls_/.test(g.group_identifier.name)).length === 41, `creative menu: every scroll in the group of its class and kind, 41 groups, all named ${wrong.slice(0, 3).map((d) => d.id)}`);
const lv = Object.fromEntries(spells.map((d) => [`mcrpg:${d.id}`, d])), after = (a, b) => (a.level ?? 1) - (b.level ?? 1) || (a.name < b.name ? -1 : 1);
const mixed = groups.filter((g) => /scrolls_/.test(g.group_identifier.name) && g.items.some((x, i) => i && after(lv[g.items[i - 1]], lv[x]) > 0));
ok(!mixed.length, `creative menu: every scroll group goes from the lowest level to the highest ${mixed.map((g) => g.group_identifier.name)}`);

// ---- Strike
for (const d of spells.filter((x) => x.kind === "strike" && x.cls !== "ranger" && x.does.includes("damage") && !["finisher", "hamstring"].includes(x.id))) {
  C.RESOURCES.resolve.near = undefined;   // 0.64.0: a mob this close fills the bar by itself, and here the price is what counts (t_vang.mjs has that)
await scene(d.cls, { hand: { hit_mob: [d.id] } }); const first = await until(swing, () => lost() > 0); await run(200); const at = lost(), again = await until(swing, () => lost() > at);
  ok(first === d.charge && (again === d.charge || d.id === "pommel_strike"), `${d.name}: every ${d.charge} hits (${first}, then ${again}), with an empty bar`);
}
await scene("fighter", { hand: { hit_mob: ["finisher"] } }); { const real = async () => { world.__hit({ damagingEntity: p, hitEntity: mob }); }; const f = await until(real, () => lost() > 0), at = lost(); ok(f === 3 && await until(real, () => lost() > at) === 3, `Finisher: every third hit (${f})`); }
await scene("cleric", { hand: { hit_mob: ["smite"] } }); await until(swing, () => lost() > 0); const one = lost();
await scene("cleric", { hand: { hit_mob: ["smite"] } }); for (let k = 0; k < 40; k++) { swing(); await run(1); } await run(20); ok(lost() === one, `40 presses in 2 seconds count as 4 hits, so one Smite (${lost()})`);
await scene("vanguard", { hand: { hit_mob: ["widen", "ground_pound"] }, res: 40 }); { const f = await until(swing, () => lost() > 0), need = Q.needOf(Q.groupsOf(["widen", "ground_pound"])[0], "hit_mob").n; ok(f === need && need > 6 && C.getRes(p, "vanguard") <= 40, `a rune makes it charge longer: Ground Pound 6 hits, with Widen ${f}`); }
await scene("barbarian", { hand: { hit_mob: ["rend", "bone_crack"] } }); { const g = Q.groupsOf(["rend", "bone_crack"]); ok(g.length === 2, "two Strike scrolls charge on their own"); const f = await until(swing, () => mob.getEffect("slowness")); ok(f === 5 && lost() > 5, `both go off on the fifth hit (${lost()})`); }
await scene("barbarian", { hand: { hit_mob: ["rend"] }, lvl: 1 }); { const f = await until(swing, () => lost() > 0, 12); ok(f === 0 && !p.msgs.some((m) => /level|needs/i.test(m)), "below its level it stays quiet"); }
await scene("ranger", { hand: { arrow_hit: ["crippling_arrow"] } }); { const f = await until(() => castAction(p, "arrow_hit", { event: { mob } }), () => mob.getEffect("slowness")); ok(f === 3, `Crippling Arrow: every 3 arrows (${f})`); }

// ---- Guard and Hybrid on armor
await scene("vanguard", { armor: { hurt: ["brace"] } }); { const f = await until(() => hurt(1), () => p.getEffect("resistance")); ok(f === 3 && C.getRes(p, "vanguard") === 0, `Brace on Get hurt: after 3 hearts lost (${f} hits of one heart), with no Resolve`); }
await scene("vanguard", { armor: { hurt: ["brace"] } }); hurt(3); await run(2); ok(p.getEffect("resistance"), "...or after one hit of 3 hearts");
{ await scene("vanguard", { armor: { hurt: ["brace"] } }); const seen = [], was = w.dim.spawnParticle; w.dim.spawnParticle = (id, l, m) => { if (id === "mcrpg:rp_guard") seen.push(l); return was.call(w.dim, id, l, m); };
  hurt(3); await run(2); const l = seen[0]; ok(seen.length === 1 && l.z > 0.5 && l.y < p.location.y + 1.2, "a Guard skill that answers a hit: one plate, low, on the side the hit came from"); hurt(3, null); await run(40); ok(seen.length === 1, "no plate after a fall"); }
await scene("vanguard", { armor: { hurt: ["brace"] } }); { for (let k = 0; k < 5; k++) hurt(0.5); await run(2); const no = p.getEffect("resistance"); hurt(0.5); await run(2); ok(!no && p.getEffect("resistance"), "small hits right after each other all count"); }
await scene("cleric", { armor: { hurt: ["mend"], kill: ["mend"] } }); p.hp = 4; { hurt(3); await run(5); ok(p.hp >= 12, `Mend, a Hybrid, on armor: heals after 3 hearts lost, no Faith (${p.hp})`); }
await scene("vanguard", { armor: { kill: ["brace"] } }); { const f = await until(() => castAction(p, "kill", { event: {} }), () => p.getEffect("resistance")); ok(f === 2, `on Kill a mob: every 2 kills (${f})`); }
await scene("vanguard", { armor: { land: ["brace"] } }); { castAction(p, "land", {}); await run(2); const a = !!p.getEffect("resistance"); p.removeEffect("resistance"); await run(100); castAction(p, "land", {}); await run(2); const b = !!p.getEffect("resistance"); await run(110); castAction(p, "land", {}); await run(2); ok(a && !b && p.getEffect("resistance"), "on Land: at once, then it rests 10 seconds"); }
await scene("vanguard", { armor: { low_hp: ["last_rampart"] } }); {
  const low = async () => { p.hp = 5; castAction(p, "low_hp", {}); await run(3); const did = p.hp > 5; p.removeEffect("resistance"); return did; };
  const a = await low(), b = await low(); p.hp = 9; for (let k = 0; k < 5; k++) { everySecond(); await run(20); } const c = await low(); p.hp = 15; everySecond(); await run(2); const d = await low();
  ok(a && !b && !c && d, `on Low health: once, again only after you were above half (${[a, b, c, d]})`);
}
await scene("cleric", { armor: { hurt: ["penance"] } }); { hurt(3, null); await run(3); const none = lost(); hurt(0.5); await run(3); ok(none === 0 && lost() > 0, "a full one that can't go off (a fall) keeps its charge for the next hit from a mob"); }
await scene("vanguard", { armor: { hurt: ["steadfast", "on_hit", "brace"] } }); { const g = Q.groupsOf(["steadfast", "on_hit", "brace"]); ok(g.length === 1 && Q.needOf(g[0], "hurt").n === 4, "joined by On Hit, they charge as one, and so do a main scroll and its sub: 2 + half of 3 hearts"); }
ok(Q.groupsOf(["empower", "steadfast", "widen", "cinderproof"]).map((g) => g.steps.join("+")).join() === "empower+steadfast,widen+cinderproof", "each scroll keeps its own runes, and a Guard every class can use charges alone");
ok(Q.chargeText(["rend", "ground_pound"], "hit_mob") === "5 and 6 hits" && Q.chargeText(["brace"], "hurt") === "every 3 hearts lost" && Q.chargeText(["mana_tap"], "kill") === "every kill" && Q.chargeText(["brace"], "land") === "then rests 10 s" && Q.chargeText(["last_rampart"], "low_hp") === "once, until you heal" && Q.chargeText([], "hurt") === "", "the table says what sets them off");

// ---- a real fight: the events themselves
await scene("vanguard", { armor: { hurt: ["brace"] } }); { for (let k = 0; k < 3; k++) { p.applyDamage(2, { cause: "entityAttack", damagingEntity: mob }); await run(12); } ok(p.getEffect("resistance"), `three real hits of a heart set off Brace (${p.hp})`); }

// ---- older loadouts: nothing is lost
await scene("mage", { hand: { use: ["firebolt"], hit_mob: ["empower", "firebolt"] }, armor: { hurt: ["blink", "firebolt"] } });
ok(onGear("hand", "use") === "firebolt" && onGear("hand", "hit_mob") === "" && onGear("chest", "hurt") === "blink", "what doesn't go there is off its trigger at once");
everySecond(); await run(1); everySecond(); await run(1);
ok(bag("firebolt") === 2 && bag("empower") === 1 && !G.gearAt(p, "hand").data.orphans.length, `...and back in the bag, with its rune, once (${bag("firebolt")}, ${bag("empower")})`);
for (let k = 0; k < 4; k++) { everySecond(); await run(20); } ok(bag("firebolt") === 2 && onGear("hand", "use") === "firebolt", "never twice");
await scene("barbarian", { hand: { hit_mob: ["rend", "bone_crack", "empower", "rend"] } }); everySecond(); await run(1); ok(onGear("hand", "hit_mob") === "rend,bone_crack" && bag("rend") === 1 && bag("empower") === 1, "a third Strike comes back with its rune");
await scene("mage", { hand: { hit_mob: ["firebolt", "on_hit", "blizzard"] } }); everySecond(); await run(1); ok(bag("firebolt") + bag("on_hit") + bag("blizzard") === 3, "a whole chain comes back, On Hit too");
await scene("mage"); p.inv[0] = raw("mcrpg:wand", { hit_mob: ["empower", "firebolt", "firebolt"] }); for (let i = 1; i < 36; i++) p.inv[i] = new ItemStack("minecraft:dirt", 64);
for (let k = 0; k < 3; k++) { everySecond(); await run(20); } ok(!w.log.some((l) => l[2] === "spawnItem") && G.gearAt(p, "hand").data.orphans.length === 3, "bag full: they wait on the gear, nothing on the ground");
p.inv[9] = undefined; everySecond(); await run(20); ok(G.gearAt(p, "hand").data.orphans.length === 2, "one free slot: one comes back"); p.inv[10] = p.inv[11] = undefined; everySecond(); await run(20); ok(!G.gearAt(p, "hand").data.orphans.length && bag("firebolt") === 2 && bag("empower") === 1, "then the rest");
await scene("mage"); { const theirs = raw("mcrpg:wand", { hit_mob: ["firebolt"] }, { owner: "someone", ownerName: "Alex" }), text = theirs.dp["mcrpg:gear"]; p.inv[0] = theirs; everySecond(); await run(1); ok(p.inv[0].dp["mcrpg:gear"] === text && !bag("firebolt"), "someone else's locked wand is left exactly as it was"); }
{ const chest = raw("mcrpg:wand", { hit_mob: ["firebolt"] }), text = chest.dp["mcrpg:gear"]; G.readGear(chest, "hand"); G.loreOfStack(chest); ok(chest.dp["mcrpg:gear"] === text, "gear in a chest keeps what it has until somebody holds it"); }
await scene("bard", { hand: { hit_mob: ["song_of_valor"], use: ["discord"], hold: ["song_of_haste"] } }); everySecond(); await run(1); ok(bag("song_of_valor") === 1 && onGear("hand", "use") === "discord" && onGear("hand", "hold") === "song_of_haste", "the other triggers stay as they were");

// ---- putting them on: every scroll of every class on every trigger
{ let tries = 0; const off = [];
  for (const [cls, type] of Object.entries(WEAPON)) for (const part of ["hand", "chest"]) { const it = new ItemStack(part === "hand" ? type : CHEST), data = G.readGear(it, part);
    for (const a of G.actionsOf(part, it.typeId)) for (const d of spells) { tries++; const may = (part === "chest" || d.cls === cls) && K.scrollGoes(d, a.id); if (E.fitsGear(d, data, a.id) !== may || (d.cls === cls && !E.kindRefusal(d, data, a.id) !== may)) off.push(`${d.id} on ${a.id}`); } }
  ok(!off.length, `${tries} tries: it goes on exactly where its kind says ${off.slice(0, 3)}`); }
await scene("barbarian", { hand: { hit_mob: ["rend", "bone_crack"] } }); { const data = G.gearAt(p, "hand").data; ok(/2 Strike scrolls at most/.test(E.kindRefusal(reg.get("rend"), data, "hit_mob")) && /pick Hit a mob/.test(E.kindRefusal(reg.get("rend"), data, "use")) && /go on armor/.test(E.kindRefusal(reg.get("blood_taste"), data, "use")) && /only works on a button/.test(E.kindRefusal(reg.get("blood_price"), data, "hit_mob")), "and says why not"); }
{ const x = E.priceOf(p, G.gearAt(p, "hand").data, "hit_mob", []); ok(x.cost === 0 && x.text === "every 5 hits", `the price line: ${x.text}`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
