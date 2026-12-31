// 0.54.0, main and sub scrolls for the Mage, and the rules every class shares: what they cost, where the subs go off and how strong, On Hit, armor, and at most four on a trigger.
// Run: sh run_node.sh t_subs.mjs
import { ItemStack, addMob, addPlayer, newWorld, run } from "./runesim.mjs";
await import("./s/main.js");
const { all, get } = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), Q = await import("./s/engine/charge.js"), R = await import("./s/engine/runes.js");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), E = await import("./s/engine/gear_edit.js"), T = await import("./s/engine/page_text.js");
const K = await import("./s/engine/config.js"), { everySecond } = await import("./s/events/loops.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const mage = all().filter((d) => d.type === "spell" && d.cls === "mage");
let w, p, near, far, n = 0;
const raw = (type, binds) => { const it = new ItemStack(type); it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds, seals: [] })); it.setDynamicProperty("mcrpg:gear_id", `g${++n}`); return it; };
/** A Mage with these scrolls on right-click: one mob beside them, one 14 blocks away in front. */
const GROWN = (await import("./s/engine/growth.js")).grownAt(50);   // these players are level 50: a hit is this many times the number in its file
async function scene(use, { armor = {}, lvl = 50, res = 200, cls = "mage", wand = "mcrpg:wand", mobs = true, dist = 14 } = {}) {
  w = newWorld(); await run(1); p = addPlayer("me"); w.players = [p]; forget("me");
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true;
  p.inv[0] = raw(wand, { use }); p.eq.Chest = raw("minecraft:netherite_chestplate", armor);
  if (cls === "mage") p.dp["mcrpg:mana"] = res; else C.setRes(p, cls, res);
  if (mobs) { near = addMob("near", 2.5, -1, { max: 1000 }); far = addMob("far", 0, dist, { max: 1000 }); }
  p.look = { x: 0, y: -0.04, z: 0.999 }; await run(20);
}
const use = async (ticks = 160) => { castAction(p, "use"); await run(ticks); };
const wandCost = (n, wand = "mcrpg:wand") => Math.round(n * K.heldCostMult(true, "wand", wand));   // the wand makes it cheaper, as ever
const lost = (e) => +(1000 - e.hp).toFixed(1), mana = () => p.dp["mcrpg:mana"];

// ---- the price
const his = ["homing", "fireball", "widen", "frost_nova", "arcane_shield"], price = R.chainPrice(his, { res: "mana" });
ok(price.cost === 59 && price.parts.map((x) => x.cost).join() === "34,15,10", `John's example: ${price.parts.map((x) => x.cost).join(" + ")} = ${price.cost} mana`);
ok(R.chainPrice(["firebolt", "firebolt"], { res: "mana" }).cost === 21, "the same scroll twice: the second is a sub too");
{ const f = R.chainPrice(["cleave", "empower", "lunge", "flurry"], { res: "actions" }); ok(f.cost === 2 && f.parts.map((x) => x.slow).join() === "0,0.75,1.5" && Math.abs(R.backIn(f) - 12.75) < 1e-9, `a Fighter pays actions for the main one only, and waits for the subs: ${f.cost} actions, back in ${R.backIn(f)} s`); }
ok(R.chainPrice(["shadow_bolt", "curse"], { res: "souls" }).cost === 3.5 && R.chainPrice(["finale"], { res: "inspiration" }).reserve === 30 && R.chainPrice(["discord", "finale"], { res: "inspiration" }).reserve === 15, "a soul can be split in two, and the Finale as a sub needs half as much");
{ const s = R.chainPrice(["song_of_valor", "discord", "song_of_haste", "power_chord"], { res: "inspiration" }); ok(s.main === 1 && s.parts.map((x) => +x.sub).join() === "0,0,0,1", "a Bard's songs are never a main scroll or a sub"); }
await scene(his, { wand: "mcrpg:wand_amethyst" }); { const m = mana(); castAction(p, "use"); const paid = m - mana(); ok(paid === wandCost(59, "mcrpg:wand_amethyst"), `what the button takes, with this wand's discount: ${paid}`); const x = E.priceOf(p, G.gearAt(p, "hand").data, "use", []); ok(x.cost === 59, `what the table says: ${x.text}`); }

// ---- where they go off, and how strong
await scene(["arcane_bolt", "frost_nova"]); { await use(60); ok(lost(near) === 0 && lost(far) > 0, `Frost Nova as a sub goes off at the far mob, not around you (near ${lost(near)}, far ${lost(far)})`); }
await scene(["arcane_bolt"]); await use(60); const bolt = lost(far);
await scene(["arcane_bolt", "frost_nova"]); await use(60); ok(Math.abs((lost(far) - bolt) / GROWN - 2) < 0.6, `...for half its 4 damage (${lost(far) - bolt})`);
{ const off = []; let shown = 0;
  for (const d of mage.filter((x) => x.does?.includes("damage") && x.kind !== "guard" && x.kind !== "strike" && x.id !== "frozen_tomb")) {   // the tomb hurts only when it's broken
    const hurt = async (list, o) => { await scene(list, { dist: 4, ...o }); near.location = { x: 40, y: 0, z: 0 }; await use(260); return lost(far); };
    const alone = await hurt([d.id]), b = await hurt(["arcane_bolt"]), as = await hurt(["arcane_bolt", d.id]) - b, share = as / alone;
    if (!(share > 0.3 && share < 0.75)) off.push(`${d.id} ${alone} -> ${as}`); else shown++;
  }
  ok(!off.length, `every attack does about half its damage as a sub (${shown}) ${off.join(", ")}`); }
await scene(["fireball", "ice_lance"], { mobs: false }); { far = addMob("far", 9, 12, { max: 1000 }); p.look = { x: 0, y: 0, z: 1 }; await use(120); ok(true, "a main scroll that hits nothing: no error"); }
await scene(["arcane_shield", "firebolt"]); { await use(60); ok(lost(far) > 0 && p.getEffect("absorption"), `behind a shield, an attack goes off from you, where you look (${lost(far)})`); }

// ---- buffs: half as long, and your party there too
await scene(["arcane_shield"]); castAction(p, "use"); await run(3); const whole = p.getEffect("absorption").duration;
await scene(["arcane_bolt", "arcane_shield"]); castAction(p, "use"); await run(30); ok(p.getEffect("absorption").duration === whole / 2, `Arcane Shield as a sub: ${p.getEffect("absorption")?.duration} ticks in place of ${whole}`);
await scene(["frost_nova", "blink"]); { const z0 = p.location.z; await use(40); const sub = p.location.z - z0; await scene(["blink"], { mobs: false }); const z1 = p.location.z; await use(20); ok(sub > 0 && Math.abs(sub * 2 - (p.location.z - z1)) <= 1, `Blink as a sub: ${sub} blocks in place of ${p.location.z - z1}`); }

// ---- On Hit and On Kill
await scene(["arcane_bolt", "on_hit", "frost_nova"]); { const m = mana(); castAction(p, "use"); const paid = m - mana(); await run(80); ok(Math.abs((lost(far) - bolt) / GROWN - 4) < 0.9 && paid === wandCost(18), `On Hit: the next sub is at full strength (${lost(far) - bolt}) for its half price (${paid})`); }
await scene(["arcane_bolt", "on_hit", "arcane_shield"], { mobs: false }); { await use(120); ok(!p.getEffect("absorption"), "...and doesn't go off when the main one misses"); }
await scene(["arcane_bolt", "on_kill", "frost_nova"]); { await use(120); const no = lost(far) - bolt; await scene(["arcane_bolt", "on_kill", "arcane_shield"]); far.hp = 1; await use(80); ok(Math.abs(no) < 0.6 && p.getEffect("absorption"), "On Kill: only when the main one kills"); }

// ---- which one is the main
await scene(["comet_shower", "fireball"], { lvl: 10 }); { const m = mana(); castAction(p, "use"); const paid = m - mana(); await run(100); ok(paid === wandCost(24) && lost(far) >= 8, `a first scroll you're too low for doesn't count: the next is the main one, full price (${paid}) and strength (${lost(far)})`); }

// ---- armor: they charge as one
const g = Q.groupsOf(["frost_nova", "widen", "static_step", "arcane_shield"]);
ok(g.length === 1 && g[0].steps.join() === "frost_nova,widen,static_step,arcane_shield" && Q.needOf(g[0], "hurt").n === 4 + 2 + 2, `on Get hurt: ${Q.needOf(g[0], "hurt").n} hearts for all three (4 + half of 3 with Widen + half of 4)`);
ok(Q.needOf(g[0], "low_hp").rest === 100 && Q.needOf(Q.groupsOf(["frost_nova", "arcane_shield"])[0], "land").rest === 300 && Q.needOf(Q.groupsOf(["frost_nova", "arcane_shield"])[0], "low_hp").rest === 0, "rests grow by half of what a sub takes, and runes on it count half");
ok(Q.groupsOf(["brace", "steadfast"]).length === 1 && Q.groupsOf(["brace", "cinderproof"]).length === 2, "a Vanguard's charge as one too, but not a Guard scroll every class can use");
await scene([], { armor: { hurt: ["frost_nova", "arcane_shield"] } }); { for (let k = 0; k < 6; k++) { castAction(p, "hurt", { amount: 1, event: { by: near, damage: 2 } }); if (k === 4) { await run(20); ok(!p.getEffect("absorption") && lost(near) === 0, "not yet after 5 hearts"); } } await run(30); ok(p.getEffect("absorption") && lost(near) > 0, "after 6 hearts both go off"); }

// ---- at most four
await scene([]); p.inv[0] = raw("mcrpg:wand_amethyst", {}); p.inv[0] = raw("mcrpg:wand_amethyst", { use: ["arcane_bolt", "firebolt", "ice_lance", "gust", "empower", "water_jet"] });
{ const slots = G.gearAt(p, "hand").data; everySecond(); await run(1); const back = (id) => p.inv.some((i) => i?.typeId === `mcrpg:${id}`), left = G.gearAt(p, "hand").data.binds.use.filter(Boolean).join();
  ok(left === "arcane_bolt,firebolt,ice_lance,gust" && (slots.size.slots < 6 || (back("water_jet") && back("empower"))), `a fifth scroll from before comes back with its rune (${left})`);
  const no = E.kindRefusal(get("water_jet"), G.gearAt(p, "hand").data, "use"); ok(/4 scrolls at most/.test(no ?? "") && !E.kindRefusal(get("empower"), G.gearAt(p, "hand").data, "use"), `...and a new one is refused: ${no}`); }

// ---- the book
{ const own = all().filter((d) => d.type === "spell" && d.cls), odd = own.filter((d) => (d.kind !== "strike" && !d.song) !== !!T.subLine(d) || / and [^,]* and /.test(T.subLine(d) ?? "")).map((d) => d.id); ok(!odd.length && !T.subLine(get("cinderproof")), `the Grimoire says what each scroll is as a sub: ${T.subLine(get("fireball"))} ${odd}`); }
if (process.argv[2]) for (const d of mage) console.log(d.id.padEnd(18), T.subLine(d));
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
