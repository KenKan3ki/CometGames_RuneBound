// 0.55.0: the five Guard scrolls every class can use: who learns and casts them, where they go, and the two that wait for something of their own (catching
// fire, going under water). Run: sh run_node.sh t_any.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), Q = await import("./s/engine/charge.js"), E = await import("./s/engine/gear_edit.js");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { everyTick } = await import("./s/events/loops.js"), L = await import("./s/skills/learn.js"), D = await import("./s/skills/desk_recipes.js"), T = await import("./s/engine/page_text.js"), F = await import("./s/engine/facts.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const ANY = ["rebuke", "slipstream", "cinderproof", "gillstone", "last_light"], get = reg.get;
let w, p, s, mob, n = 0;
async function scene(cls, armor = {}, lvl = 50) {
  w = newWorld(); await run(1); p = addPlayer("me"); w.players = [p]; forget("me"); L.forgetLearned("me"); p.burning = false; p.isInWater = false;
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true;
  const it = new ItemStack("minecraft:iron_chestplate"); it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds: armor, seals: [] })); it.setDynamicProperty("mcrpg:gear_id", `a${++n}`); p.eq.Chest = it;
  const own = p.getComponent.bind(p); p.getComponent = (id) => (id === "minecraft:onfire" ? (p.burning ? { onFireTicksRemaining: 60 } : undefined) : own(id));
  s = st(p); mob = addMob("m", 0, 2, { max: 1000 }); await run(20);
}
/** `ticks` of the loop that looks at you; how many times this effect came on. */
async function times(effect, ticks) { const at = w.log.length; for (let t = 0; t < ticks; t++) { await run(1); everyTick(); } return w.log.slice(at).filter((l) => l[1] === "me" && l[2] === "fx" && l[3] === effect).length; }
const hurt = async (hearts) => { castAction(p, "hurt", { amount: hearts, event: { by: mob, damage: hearts * 2 } }); await run(11); };

ok(ANY.every((id) => get(id).kind === "guard" && !get(id).cls && !get(id).only), "five Guard scrolls with no class");
// ---- learning them
for (const cls of ["fighter", "mage", "necromancer"]) {
  await scene(cls, {}, 1); L.learned(p); const at = (lvl) => { p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); return L.teach(p, cls, lvl).map((d) => d.id).filter((id) => ANY.includes(id)).join(); };
  const got = [5, 7, 10, 12, 14].map(at).join(); ok(got === ANY.join(), `a ${cls} learns them at 5, 7, 10, 12 and 14: ${got}`);
  ok(!L.teach(p, "bard", 14).some((d) => ANY.includes(d.id)), "and not a second time in another class");
}
ok(L.howToLearn(get("rebuke")) === "Reach level 5 in any class.", L.howToLearn(get("rebuke")));
ok(D.partsOf(p).lines[1].title === "Every class" && D.partsOf(p).lines[1].list.length === 6, "the Scribing Desk has a part for them");
// ---- where they go
await scene("bard"); const data = G.gearAt(p, "chest").data;
for (const [id, a] of [["last_light", "low_hp"], ["cinderproof", "hurt"], ["gillstone", "land"]]) {
  const goes = ["hurt", "land", "kill", "low_hp"].filter((x) => !E.kindRefusal(get(id), data, x) && E.fitsGear(get(id), data, x)); ok(goes.join() === a, `${id} only goes on ${goes}: ${E.kindRefusal(get(id), data, "kill")}`);
}
ok(["rebuke", "slipstream"].every((id) => ["hurt", "land", "kill", "low_hp"].every((x) => !E.kindRefusal(get(id), data, x))), "Rebuke and Slipstream go on all four");
// ---- every class casts them, from its own level on
for (const cls of Object.keys(C.CLASS)) { await scene(cls, { hurt: ["slipstream"] }, 7); const at = w.log.length; await hurt(3); ok(w.log.slice(at).some((l) => l[3] === "speed"), `${cls}: Slipstream after 3 hearts`); }
await scene("mage", { hurt: ["slipstream"] }, 6); { const at = w.log.length; await hurt(3); ok(!w.log.slice(at).some((l) => l[3] === "speed"), "not below level 7"); }
// ---- Cinderproof
await scene("mage", { hurt: ["cinderproof", "frost_armor"] });
{ const at = w.log.length; await hurt(3); const L2 = w.log.slice(at); ok(L2.some((l) => l[3] === "resistance") && !L2.some((l) => l[3] === "fire_resistance"), "a hit sets off Frost Armor, not Cinderproof"); }
ok(await times("fire_resistance", 40) === 0, "nothing while you don't burn"); p.burning = true;
{ const at = w.log.length; ok(await times("fire_resistance", 12) === 1, "on fire: within half a second"); ok(!w.log.slice(at).some((l) => l[3] === "resistance"), "...and it doesn't set off Frost Armor"); }
ok(await times("fire_resistance", 560) === 0 && await times("fire_resistance", 60) === 1, "still burning: again after 30 seconds");
await scene("mage", { hurt: ["quicken", "cinderproof"] }); p.burning = true; await times("fire_resistance", 12); ok(await times("fire_resistance", 320) === 1, "Quicken halves its rest");
// ---- Gillstone
await scene("rogue", { land: ["gillstone"] }); castAction(p, "land", { event: { fell: 6 } }); ok(await times("water_breathing", 20) === 0, "a landing doesn't set off Gillstone");
let above = "minecraft:air"; w.dim.getBlock = () => ({ typeId: above }); p.isInWater = true; ok(await times("water_breathing", 20) === 0, "wading doesn't either");
above = "minecraft:water"; ok(await times("water_breathing", 12) === 1 && await times("water_breathing", 1100) === 0 && await times("water_breathing", 120) === 1, "head under water: at once, then every 60 seconds");
// ---- Last Light
await scene("cleric", { low_hp: ["last_light"] }); p.hp = 4; s.lowSafe = system.currentTick; castAction(p, "low_hp", { event: { by: mob } }); await run(5); ok(p.hp === 12, `Last Light heals 4 hearts (${(p.hp - 4) / 2})`);
p.hp = 4; castAction(p, "low_hp", { event: { by: mob } }); await run(5); ok(p.hp === 4, "once, until you're back above half");
// ---- what they say
const say = (list, a) => Q.chargeText(list, a, p);
ok(say(["cinderproof"], "hurt") === "on fire, rests 30 s" && say(["gillstone"], "land") === "in water, rests 60 s" && say(["cinderproof", "rebuke"], "hurt") === "every 3 hearts lost", `the table's line: ${say(["cinderproof"], "hurt")}; ${say(["cinderproof", "rebuke"], "hurt")}`);
ok(/when you catch fire, then it rests 30 seconds/.test(T.kindLine(get("cinderproof"))) && /until you're back above half/.test(T.kindLine(get("last_light"))), T.kindLine(get("cinderproof")));
ok(F.factsOf(get("gillstone")).some((f) => f.label === "Goes on" && f.value === "armor: Land"), "its page names the trigger");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
