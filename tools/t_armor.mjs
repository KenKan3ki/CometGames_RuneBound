// Runebound 0.17.0 checks: class armour set bonuses (engine/armor_sets.js) and the forty recipes.
// Run: sh run_node.sh t_armor.mjs
import { EquipmentSlot, ItemStack, system } from "@minecraft/server";
import { mob, world, player, run } from "./sim.mjs";
import fs from "fs";
const z = mob("z", 0, 64, 3); const dim = world([z]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.typeId = "minecraft:player"; p.isSneaking = false; p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 }); p.id = "P1";
const worn = {};
const equippable = { getEquipment: (s) => (worn[s] ? new ItemStack(worn[s]) : undefined), setEquipment: () => true };
const health = { currentValue: 10, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : n === "minecraft:inventory" ? { container: { size: 36, getItem: () => undefined, setItem() {} } } : undefined);
p.onScreenDisplay = { setActionBar() {}, setTitle() {} }; p.playSound = () => {}; p.addEffect = () => {}; p.removeEffect = () => {}; p.getGameMode = () => "survival";
dim.getPlayers = () => [p]; globalThis.__players = [p];
await import("./s/main.js");
const C = await import("./s/engine/classes.js");
const A = await import("./s/engine/armor_sets.js");
const S = await import("./s/engine/summons.js");
const { maxMana } = await import("./s/engine/mana.js");
const { st } = await import("./s/engine/state.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const SL = { helmet: EquipmentSlot.Head, chestplate: EquipmentSlot.Chest, leggings: EquipmentSlot.Legs, boots: EquipmentSlot.Feet };
const wear = (set, pieces = Object.keys(SL)) => { for (const k of Object.keys(worn)) delete worn[k]; for (const pc of pieces) worn[SL[pc]] = `mcrpg:${set}_${pc}`; };
const off = () => wear("none", []);

wear("duelist"); ok(A.wornSet(p) === "duelist", "four Duelist pieces are a full set");
wear("duelist", ["helmet", "chestplate", "leggings"]); ok(A.wornSet(p) === undefined, "three pieces are not");
wear("duelist"); worn[SL.boots] = "mcrpg:bulwark_boots"; ok(A.wornSet(p) === undefined, "mixed sets are not");

C.setClass(p, "fighter"); off(); const a0 = C.resMax(p, "fighter"); wear("duelist");
ok(C.resMax(p, "fighter") === a0 + 1, `Duelist: +1 action (${a0} -> ${C.resMax(p, "fighter")})`);
wear("bulwark"); ok(C.resMax(p, "fighter") === a0, "a Fighter in another class's set gets nothing");

C.setClass(p, "mage"); off(); const m0 = maxMana([], p); wear("runecaster"); ok(maxMana([], p) === m0 + 20, `Runecaster: +20 max mana (${m0} -> ${maxMana([], p)})`);

C.setClass(p, "summoner"); off(); ok(C.resMax(p, "summoner") === 100 && S.boundCap(p) === 80, "Summoner without the set: 100 mana, 80 can be bound");
wear("binder"); ok(C.resMax(p, "summoner") === 120 && S.boundCap(p) === 100, "Binder: 120 mana and 100 can be bound, so 20 stays free");

C.setClass(p, "rogue"); C.setRes(p, "rogue", 0); off(); C.tickResource(p, []); const e0 = C.getRes(p, "rogue");
C.setRes(p, "rogue", 0); wear("nightblade"); C.tickResource(p, []); ok(Math.abs(C.getRes(p, "rogue") - e0 * 1.2) < 1e-6, `Nightblade: Energy refills 20% faster (${e0} -> ${C.getRes(p, "rogue")} a second)`);

C.setClass(p, "vanguard"); C.setRes(p, "vanguard", 0); off(); C.onHurtBy(p, 4); const r0 = C.getRes(p, "vanguard");
C.setRes(p, "vanguard", 0); wear("bulwark"); C.onHurtBy(p, 4); ok(Math.abs(C.getRes(p, "vanguard") - r0 * 1.25) < 1e-6, `Bulwark: Resolve fills 25% faster (${r0} -> ${C.getRes(p, "vanguard")} from 4 damage)`);
C.setRes(p, "vanguard", 50); st(p).lastCombat = -99999; off(); C.tickResource(p, []); const f0 = 50 - C.getRes(p, "vanguard");
C.setRes(p, "vanguard", 50); wear("bulwark"); C.tickResource(p, []); ok(Math.abs(50 - C.getRes(p, "vanguard") - f0 / 2) < 1e-6, `and fades half as fast (${f0} -> ${50 - C.getRes(p, "vanguard")} a second)`);

C.setClass(p, "barbarian"); wear("berserker"); C.setRes(p, "barbarian", 0); C.onDealDamage(p, 100);
ok(C.inFrenzy(p) && st(p).frenzyLen === C.FRENZY_TICKS + 60, `Berserker: Frenzy lasts 3 s longer (${st(p).frenzyLen} ticks)`);

// The three bonuses applied deeper in the code: each line is checked to read the set for the right class.
const src = (f) => fs.readFileSync(`./s/${f}`, "utf8");
// 0.23.0: the numbers live in SET_BONUS; these four are applied deep in a fight, so check the number and that the code reads it
const { SET_BONUS: SB } = await import("./s/engine/armor_sets.js");
ok(SB.falconer.arrows === 1.25 && /perArrowHit \* bonusOf\(player, "ranger", "arrows", 1\)/.test(src("events/bow.js")), "Falconer: arrow hits give 25% more Focus");
ok(SB.lightbearer.heals === 1.15 && /bonusOf\(this\.player, "cleric", "heals", 1\)/.test(src("engine/api.js")), "Lightbearer: heals 15% stronger");
ok(SB.minstrel.drain === 0.8 && /bonusOf\(player, "bard", "drain", 1\)/.test(src("engine/songs.js")), "Minstrel: songs drain 20% less");
ok(SB.gravecaller.souls === 3 && /near \? bonusOf\(p, "necromancer", "souls", SOULS_PER_DEATH\)/.test(src("engine/necro.js")), "Gravecaller: 3 souls per death nearby");

const R = `${process.env.RB_ITEMS}/../recipes`;
const sets = Object.keys(A.SET_CLASS).slice(0, 10), pieces = Object.keys(SL);
const recs = sets.flatMap((s) => pieces.map((pc) => JSON.parse(fs.readFileSync(`${R}/${s}_${pc}.json`, "utf8"))["minecraft:recipe_shapeless"]));
ok(recs.length === 40 && recs.every((r, i) => r.result.item === `mcrpg:${sets[i >> 2]}_${pieces[i & 3]}` && r.ingredients[0].item === `minecraft:iron_${pieces[i & 3]}` && r.ingredients.length === 3), "40 recipes: the matching iron piece plus 2 of the set's material");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
