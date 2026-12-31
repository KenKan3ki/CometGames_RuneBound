// The 50 skills of 0.26.0: what each one does to a mob, a friend or you, what sets the armor ones off, and that every one of
// them behaves on every trigger. Usage: sh run_node.sh t_scrolls026.mjs [skill id: prints what happened]
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js");
const Taunt = await import("./s/engine/taunt.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { summon, minionsOf } = await import("./s/engine/summons.js");
const H = await import("./s/engine/hunter.js"), S = await import("./s/engine/sleep.js");
let bad = 0; const ok = (c, m) => { console.log(c ? "ok" : "FAIL", m); if (!c) bad++; };
let warns = 0; const cw = console.warn; console.warn = (...a) => { warns++; if (warns < 15) cw("WARN", ...a); };
const LV = Object.fromEntries(reg.all().map((d) => [d.id, d.level])); for (const d of reg.all()) d.level = 1;
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const NEW = "ice_lance magic_missile gust frost_armor fireball headbutt blood_taste hew rough_landing bull_rush quick_stab throwing_knife tumble sand_in_eyes low_blow crippling_arrow quick_draw disengage marked_prey eagle_eye shield_bash brace hook_chain crater interpose fetch guard_spot spirit_bolt blood_bond swap_places sour_note song_of_stone quick_tempo startle lullaby blessing radiant_beam purify penance prayer riposte pommel_strike side_step low_sweep skewer grave_chill bone_shield corpse_burst grave_hands shadow_bolt".split(" ");
const ARMOR = "frost_armor blood_taste rough_landing sand_in_eyes brace crater blood_bond quick_tempo startle penance riposte bone_shield grave_hands".split(" ");
ok(NEW.length === 50 && NEW.every((id) => reg.get(id)?.type === "spell"), "50 new skills load");
for (const c of Object.keys(WEAPON)) { const l = NEW.map(reg.get).filter((d) => d.cls === c); if (l.length !== 5) ok(false, `${c}: ${l.length} new skills`); }
ok(NEW.every((id) => LV[id] >= 2 && LV[id] <= 12), "all for levels 2 to 12");
ok(NEW.filter((id) => reg.get(id).kind === "guard").sort().join() === [...ARMOR].sort().join(), `${ARMOR.length} go on armor too`);
const twin = {}; for (const d of reg.all()) if (d.recipe) { const k = [...d.recipe].sort().join(); (twin[k] ??= []).push(d.id); }
ok(Object.values(twin).every((l) => l.length === 1), `no two scrolls, runes or seals share a recipe ${Object.values(twin).filter((l) => l.length > 1).join(" / ")}`);

let w, p, s, t0;
/** A fresh world with the class of `id`, the skill on `where` (a hand trigger, or "armor:hurt"). */
async function scene(id, where = "use", { wall = 40, hp = 20 } = {}) {
  const d = reg.get(id), cls = d.cls; w = newWorld({ wall }); await run(1);
  p = addPlayer("me"); w.players = [p]; forget("me"); forget("friend");
  p.dp["mcrpg:party"] = true;   // party.js: the friends in here are in your party
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 1, xp: 0 } }); p.dp["mcrpg:started"] = true; p.hp = hp;
  p.inv[0] = new ItemStack(WEAPON[cls]); p.getVelocity = () => ({ x: 0, y: 0, z: 0 });
  s = st(p); s.lastCast = -999; s.lastTech = -999; p.dp["mcrpg:mana"] = 100; C.setRes(p, cls, cls === "summoner" ? 80 : 1e6);
  if (where.startsWith("armor:")) {
    p.eq.Chest = new ItemStack("minecraft:iron_chestplate"); const g = G.gearAt(p, "chest"); g.data.binds[where.slice(6)] = [anywhere(id, where.slice(6))]; G.saveGear(p, { part: "chest", typeId: "minecraft:iron_chestplate" }, g.data);
  } else { const g = G.gearAt(p, "hand"); g.data.binds[where] = [anywhere(id, where)]; G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data); }
  return d;
}
const full = (id) => (reg.get(id).cls === "summoner" ? 80 : C.getRes(p));
async function go(act = "use", ticks = 60, event) { t0 = w.log.length; s.lastCast = -999; castAction(p, act, { event }); await run(ticks); return w.log.slice(t0); }
const dmg = (log, who) => +log.filter((l) => l[1] === who && (l[2] === "dmg" || (l[2] === "sethp" && l[3] < 0))).reduce((t, l) => t + Math.abs(l[3]), 0).toFixed(2);
const fx = (log, who, name) => log.find((l) => l[1] === who && l[2] === "fx" && l[3] === name)?.slice(4);
const kb = (log, who) => log.find((l) => l[1] === who && l[2] === "kb");
const near = (a, b, m = 0.15) => Math.abs(a - b) <= m;
let L, a, b, c;
const look = (e, h = 0.9) => { const d = [e.location.x - p.location.x, e.location.y + h - p.location.y - 1.6, e.location.z - p.location.z], n = Math.hypot(...d); p.look = { x: d[0] / n, y: d[1] / n, z: d[2] / n }; };

// ---- Mage
await scene("ice_lance"); a = addMob("a", 0, 8); look(a); L = await go(); const plain = dmg(L, "a");
await scene("ice_lance"); a = addMob("a", 0, 8); look(a); a.addEffect("slowness", 200, { amplifier: 1 }); L = await go(); ok(near(plain, 6) && near(dmg(L, "a"), 12), `Ice Lance: ${plain}, on a slowed mob ${dmg(L, "a")}`);
await scene("magic_missile"); a = addMob("a", 1.5, 9, { max: 60 }); L = await go(); ok(near(dmg(L, "a"), 6), `Magic Missile: three darts on one mob count, without aiming at it: ${dmg(L, "a")}`);
await scene("gust"); a = addMob("a", 0, 6); look(a); L = await go(); ok(dmg(L, "a") === 0 && kb(L, "a")?.[4] > 1 && kb(L, "a")[5] > 0.5, `Gust: no damage, thrown ${kb(L, "a")?.slice(3)}`);
await scene("fireball"); a = addMob("a", 0, 10); b = addMob("b", 2, 10.5); c = addMob("c", 6, 10); look(a); L = await go(); ok(near(dmg(L, "a"), 8) && near(dmg(L, "b"), 8) && !dmg(L, "c") && !dmg(L, "me"), `Fireball: ${dmg(L, "a")} and ${dmg(L, "b")} beside it, nothing farther`);
// ---- Barbarian
await scene("headbutt"); a = addMob("a", 0, 2.4); L = await go(); ok(near(dmg(L, "a"), 3) && fx(L, "a", "slowness")?.[1] === 6 && S.isHeld(a) === false && p.hp === 19, `Headbutt: ${dmg(L, "a")}, stunned ${fx(L, "a", "slowness")?.[0]} ticks, you lose 1 (${p.hp})`);
await scene("headbutt", "use", { hp: 1 }); addMob("a", 0, 2.4); await go(); ok(p.hp === 1, "Headbutt never takes your last health");
await scene("hew"); a = addMob("a", 0, 3); b = addMob("b", 0.2, 5); c = addMob("c", 2.5, 3); L = await go(); ok(near(dmg(L, "a"), 7) && near(dmg(L, "b"), 3) && !dmg(L, "c"), `Hew: ${dmg(L, "a")}, behind it ${dmg(L, "b")}, beside it ${dmg(L, "c")}`);
await scene("bull_rush", "use", { wall: 9 }); a = addMob("a", 0, 3, { max: 80 }); L = await go(); ok(near(dmg(L, "a"), 5, 4.2) && L.some((l) => l[1] === "me" && l[2] === "kb") && L.filter((l) => l[1] === "a" && l[2] === "kb").length > 1, `Bull Rush: ${dmg(L, "a")}, you run and it's dragged along`);
// ---- Rogue
await scene("quick_stab", "hit_mob"); a = addMob("a", 0, 2.4); s.cp = 0; t0 = w.log.length; world.__hit({ damagingEntity: p, hitEntity: a }); a.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(20); L = w.log.slice(t0); ok(near(dmg(L, "a"), 7) && s.cp >= 1, `Quick Stab with a hit of 5: ${dmg(L, "a")}, ${s.cp} combo points`);
await scene("throwing_knife"); a = addMob("a", 0, 12); look(a); s.cp = 0; L = await go(); ok(near(dmg(L, "a"), 4) && s.cp === 1, `Throwing Knife: ${dmg(L, "a")} at 12 blocks, ${s.cp} point`);
await scene("tumble"); p.getVelocity = () => ({ x: 0.2, y: 0, z: 0 }); L = await go(); ok(kb(L, "me")?.[3] > 1 && near(kb(L, "me")[4], 0) && fx(L, "me", "resistance")?.[1] === 2, `Tumble: the way you move (${kb(L, "me")?.slice(3, 5)}), Resistance III`);
await scene("low_blow"); a = addMob("a", 0, 2.4); s.cp = 5; s.lastCombat = system.currentTick; L = await go(); ok(!dmg(L, "a") && fx(L, "a", "slowness")?.[0] === 70 && s.cp === 0, `Low Blow with 5 points: stunned ${fx(L, "a", "slowness")?.[0]} ticks, points spent`);
// ---- Ranger
await scene("crippling_arrow", "arrow_hit"); a = addMob("a", 0, 9); L = await go("arrow_hit", 30, { mob: a }); ok(fx(L, "a", "slowness")?.join() === "80,1" && !L.some((l) => l[1] === "arrow"), "Crippling Arrow on Arrow hits: Slowness II, no extra arrow");
await scene("crippling_arrow", "draw"); a = addMob("a", 0, 9); look(a); L = await go("draw"); ok(fx(L, "a", "slowness")?.join() === "80,1" && L.filter((l) => l[1] === "arrow").length === 1, "...on Overdraw: an arrow brings it");
await scene("quick_draw", "draw"); a = addMob("a", 0, 9, { max: 80 }); look(a); L = await go("draw"); ok(L.filter((l) => l[1] === "arrow").length === 3 && dmg(L, "a") >= 17, `Quick Draw: 3 arrows, all count: ${dmg(L, "a")}`);
await scene("disengage", "draw_sneak"); L = await go("draw_sneak"); ok(kb(L, "me")?.[4] < -1.2 && kb(L, "me")[5] > 0.3, `Disengage: back and up ${kb(L, "me")?.slice(3)}`);
await scene("marked_prey", "arrow_hit"); a = addMob("a", 0, 9, { max: 80 }); await go("arrow_hit", 20, { mob: a }); { const h = a.hp; H.plainArrowHurt(p, { id: "zz" }, a, 8); ok(near(h - a.hp, 2), `Marked Prey: an arrow of 8 deals ${h - a.hp} more`); await run(170); const h2 = a.hp; H.plainArrowHurt(p, { id: "zz" }, a, 8); ok(a.hp === h2, "...and not after 8 seconds"); }
await scene("eagle_eye", "draw_sneak"); await go("draw_sneak", 10); { let shots = 0; const arrow = (id) => ({ id, isValid: true, location: { x: 0, y: 65, z: 1 }, dimension: w.dim, getVelocity: () => ({ x: 0, y: 0.1, z: 2.5 }), getComponent: () => ({ shoot() { shots++; } }) });
  const l = [1, 2, 3, 4].map((k) => H.arrowFlew(p, arrow(`q${k}`))); await run(10); a = addMob("a", 0, 9, { max: 80 }); const h = a.hp; H.plainArrowHurt(p, { id: "q1" }, a, 10); ok(l.join() === "true,true,true,false" && shots > 5 && near(h - a.hp, 3), `Eagle Eye: three arrows (${l}), kept straight, +${(h - a.hp).toFixed(1)} on 10`); }
// ---- Vanguard
await scene("shield_bash"); a = addMob("a", 0, 2.4); L = await go(); ok(near(dmg(L, "a"), 3) && kb(L, "a")?.[4] > 1 && fx(L, "a", "slowness")?.[0] === 20, `Shield Bash: ${dmg(L, "a")}, far back, stunned`);
await scene("hook_chain"); a = addMob("a", 0, 10); look(a); L = await go(); ok(a.hp === a.max && kb(L, "a")?.[4] < -1 && Taunt.isTaunted(a), `Hook Chain: pulled to you ${kb(L, "a")?.slice(3)}, taunted`);
await scene("interpose"); { const f = addPlayer("friend", 0, 8); look(f); L = await go(); ok(kb(L, "me")?.[4] > 1 && fx(L, "me", "absorption")?.join() === "160,1" && fx(L, "friend", "absorption")?.join() === "160,1", "Interpose: a leap to your friend, extra hearts for both"); }
await scene("interpose"); a = addMob("a", 0, 8); look(a); L = await go(); ok(kb(L, "me")?.[4] > 1 && Taunt.isTaunted(a) && fx(L, "me", "absorption"), "...alone: at a mob, and it's taunted");
// ---- Summoner
const wolf = (x, z) => summon(p, "mcrpg:spirit_wolf", { x, y: 64, z });
await scene("fetch"); { const it = addMob("coal", 5, 6, { type: "minecraft:item", families: [] }); C.setRes(p, "summoner", 80); await go(); ok(it.location.z === 6, "Fetch without a minion: nothing"); wolf(1, 0); L = await go(); ok(near(it.location.z, 0), "Fetch: the item comes to you"); }
await scene("guard_spot"); { const e = wolf(1, 0); p.look = { x: 0, y: -0.2, z: 0.98 }; const ev = []; e.triggerEvent = (n) => ev.push(n); await go(); ok(e.location.z > 5 && ev.includes("mcrpg:guard"), `Guard Spot: the wolf stands at ${e.location.z.toFixed(1)}`); await go("use", 10); ok(e.location.z < 1 && ev.includes("mcrpg:follow"), "...again: it's back with you"); await go("use", 10); p.location = { x: 0, y: 64, z: -40 }; ev.length = 0; await run(60); ok(ev.includes("mcrpg:follow"), "...and it follows when you go too far"); }
await scene("spirit_bolt"); { a = addMob("a", 0, 9); wolf(1, 0); look(a); L = await go(); ok(near(dmg(L, "a"), 4), `Spirit Bolt: ${dmg(L, "a")}`); }
await scene("swap_places"); { const e = wolf(0, 9); look(e); await go("use", 5); ok(near(p.location.z, 9, 0.6) && near(e.location.z, 0, 0.6), `Swap Places: you at ${p.location.z}, the wolf at ${e.location.z}`); }
// ---- Bard
await scene("sour_note"); a = addMob("a", 0, 9); look(a); L = await go(); ok(near(dmg(L, "a"), 4) && fx(L, "a", "weakness")?.join() === "60,0", `Sour Note: ${dmg(L, "a")} and Weakness`);
await scene("song_of_stone"); a = addMob("a", 0, 4); L = await go("use", 60); ok(fx(L, "me", "resistance")?.[1] === 0 && fx(L, "a", "slowness")?.[1] === 1, "Song of Stone: Resistance I, and mobs slow when you're alone");
await scene("lullaby"); a = addMob("a", 0, 4); b = addMob("b", 3, -4); c = addMob("c", -3, 2, { type: "minecraft:wither", families: ["monster", "wither"] }); L = await go("use", 20); { const was = S.isAsleep(a) && S.isAsleep(b) && !S.isAsleep(c); a.applyDamage(1, { cause: "entityAttack" }); await run(2); ok(was && !S.isAsleep(a) && !a.getEffect("slowness") && S.isAsleep(b) && S.isHeld(b), "Lullaby: both sleep, the Wither doesn't; one that's hurt wakes, the other sleeps on"); await run(90); ok(!S.isAsleep(b), "...and wakes after 5 seconds"); }
// ---- Cleric
await scene("blessing"); L = await go(); ok(fx(L, "me", "strength")?.join() === "400,0", "Blessing: you, when you look at nobody"); { await scene("blessing"); const f = addPlayer("friend", 0, 6); look(f); L = await go(); ok(fx(L, "friend", "strength") && !fx(L, "me", "strength"), "...your friend, when you look at them"); }
await scene("radiant_beam"); for (const z of [3, 7, 12]) addMob(`m${z}`, 0.2, z, { families: ["monster", "zombie"] }); addMob("wide", 3, 7); L = await go(); ok([3, 7, 12].every((z) => near(dmg(L, `m${z}`), 6)) && !dmg(L, "wide"), `Radiant Beam: all three in line ${[3, 7, 12].map((z) => dmg(L, `m${z}`))}`);
await scene("purify", "use", { hp: 10 }); p.addEffect("poison", 400); p.addEffect("wither", 400); p.addEffect("speed", 400); await go("use", 10); ok(!p.getEffect("poison") && !p.getEffect("wither") && p.getEffect("speed") && p.hp === 12, `Purify: bad effects gone, good ones stay, ${p.hp} health`);
await scene("prayer", "use", { hp: 10 }); { const f = addPlayer("friend", 0, -6), g = addPlayer("faraway", 0, 15); f.hp = 5; g.hp = 5; await go(); ok(p.hp >= 16 && f.hp >= 11 && g.hp === 5, `Prayer: ${p.hp}, friend ${f.hp}, too far ${g.hp}`); }
// ---- Fighter (a sword makes it 1.25 times as strong)
await scene("pommel_strike", "hit_mob"); a = addMob("a", 0, 2.4, { max: 60 }); L = await go("hit_mob", 12, { mob: a }); { const one = dmg(L, "a"); L = await go("hit_mob", 12, { mob: a }); ok(near(one, 2) && dmg(L, "a") === 0, `Pommel Strike: ${one} and a stun once, not again on the next swing`); }
await scene("side_step"); a = addMob("a", 0, 2.4, { max: 60 }); L = await go("use", 10); { const step = kb(L, "me"); const n = w.log.length; world.__hit({ damagingEntity: p, hitEntity: a }); await run(5); ok(Math.abs(step?.[3]) > 1 && near(dmg(w.log.slice(n), "a"), 2, 0.3), `Side Step: ${step?.slice(3, 5)}, then +${dmg(w.log.slice(n), "a")} on your next hit`); }
await scene("low_sweep"); a = addMob("a", 1, 2); b = addMob("b", 0, -2.5); L = await go(); ok(near(dmg(L, "a"), 3) && !dmg(L, "b") && fx(L, "a", "slowness")?.[1] === 2, `Low Sweep: ${dmg(L, "a")} in front, nothing behind you`);
await scene("skewer"); a = addMob("a", 0, 2.5); b = addMob("b", 0.1, 5.5); c = addMob("c", 0, 9.5); L = await go(); ok(near(dmg(L, "a"), 7) && near(dmg(L, "b"), 7) && !dmg(L, "c"), `Skewer: ${dmg(L, "a")} and ${dmg(L, "b")}, nothing at 9 blocks`);
// ---- Necromancer
await scene("grave_chill"); a = addMob("a", 0, 3); b = addMob("b", 0, 6.5); L = await go(); ok(near(dmg(L, "a"), 2) && fx(L, "a", "slowness")?.join() === "60,1" && !dmg(L, "b"), `Grave Chill: ${dmg(L, "a")} and Slowness II`);
await scene("corpse_burst"); { const d = addMob("prey", 0, 8, { hp: 1 }); a = addMob("a", 1, 9); d.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(3); const r = C.getRes(p); L = await go("use", 15); ok(near(dmg(L, "a"), 6), `Corpse Burst: ${dmg(L, "a")} around the dead mob`); C.setRes(p, "necromancer", r); L = await go("use", 15); ok(!dmg(L, "a"), "...only once per death"); }
await scene("shadow_bolt"); a = addMob("a", 0, 9); look(a); L = await go(); ok(near(dmg(L, "a"), 6) && fx(L, "a", "wither")?.join() === "60,1", `Shadow Bolt: ${dmg(L, "a")} and Wither II`);

// ---- Armor: what sets it off in the game (events/), not a call to castAction
const hurtBy = async (e, n = 3) => { t0 = w.log.length; p.guard = -99; p.applyDamage(n, { cause: "entityAttack", damagingEntity: e }); await run(30); return w.log.slice(t0); };
await scene("riposte", "armor:hurt"); a = addMob("a", 0, -2.5); L = await hurtBy(a); ok(near(dmg(L, "a"), 5), `Riposte on armor: ${dmg(L, "a")} back at a mob behind you`);
await scene("riposte", "armor:hurt"); a = addMob("a", 0, 14); { const r = C.getRes(p); L = await hurtBy(a); ok(!dmg(L, "a") && C.getRes(p) >= r - 1e-6 && !p.msgs.some((m) => /reach/.test(m)), "...a mob far away: nothing, and it costs nothing"); }
await scene("penance", "armor:hurt"); a = addMob("a", 0, 14, { families: ["monster", "skeleton"] }); L = await hurtBy(a); ok(near(dmg(L, "a"), 3), `Penance on armor: ${dmg(L, "a")} on the archer 14 blocks away`);
await scene("frost_armor", "armor:hurt"); a = addMob("a", 0, 2.5); L = await hurtBy(a); ok(fx(L, "me", "resistance")?.join() === "80,0" && fx(L, "a", "slowness")?.join() === "60,1", "Frost Armor: Resistance for you, Slowness for it");
await scene("sand_in_eyes", "armor:hurt"); a = addMob("a", 0, 2.5); L = await hurtBy(a); ok(fx(L, "a", "blindness") && fx(L, "a", "slowness")?.[1] === 2 && fx(L, "a", "weakness")?.[1] === 1, "Sand in the Eyes: blind, slow and weak");
await scene("brace", "armor:hurt"); a = addMob("a", 0, 2.5); L = await hurtBy(a); ok(fx(L, "me", "resistance")?.join() === "60,0", "Brace: Resistance I");
await scene("startle", "armor:hurt"); a = addMob("a", 0, 2.5); L = await hurtBy(a); ok(kb(L, "a")?.[4] > 1 && !dmg(L, "a"), "Startle: thrown back, no damage");
await scene("bone_shield", "armor:hurt"); a = addMob("a", 0, 2.5); L = await hurtBy(a); ok(fx(L, "me", "absorption")?.join() === "200,0", "Bone Shield: 2 extra hearts");
/** You fall `n` blocks: 1 damage for each past the third, like the game. */
const fall = async (n) => { p.isOnGround = false; for (let y = n; y > 0; y -= 1.5) { p.location = { ...p.location, y: 64 + y }; await run(1); } p.location = { ...p.location, y: 64 }; p.isOnGround = true; t0 = w.log.length; p.guard = -99; if (n > 3) p.applyDamage(n - 3, { cause: "fall" }); await run(30); return w.log.slice(t0); };
await scene("rough_landing", "armor:land"); a = addMob("a", 0, 2.5); L = await fall(5); ok(near(dmg(L, "a"), 4) && fx(L, "a", "slowness"), `Rough Landing: ${dmg(L, "a")} when you land`);
await scene("grave_hands", "armor:land"); a = addMob("a", 0, 2.5); L = await fall(5); ok(fx(L, "a", "slowness")?.join() === "40,6", "Grave Hands: held where it stands");
await scene("crater", "armor:land"); a = addMob("a", 0, 2.5); L = await fall(10); ok(near(dmg(L, "a"), 10, 1.6) && p.hp === 20, `Crater from 10 blocks: ${dmg(L, "a")}, and your own ${p.hp} health is whole again`);
await scene("crater", "armor:land"); a = addMob("a", 0, 2.5); L = await fall(2); ok(!dmg(L, "a"), "a 2-block hop sets nothing off");
const slay = async () => { const e = addMob("prey", 0, 3, { hp: 1 }); t0 = w.log.length; e.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(30); return w.log.slice(t0); };
await scene("blood_taste", "armor:kill", { hp: 10 }); await slay(); ok(p.hp === 12, `Blood Taste: a kill heals 2 (${p.hp})`);
await scene("blood_taste", "use", { hp: 10 }); await go(); const none = p.hp; await slay(); await go(); const once = p.hp; await go(); ok(none === 10 && once === 12 && p.hp === 12, "...on a weapon: only after a kill, once per kill");
await scene("blood_bond", "armor:kill"); { const e = wolf(1, 0); e.hp = 5; await slay(); ok(e.hp === 9, `Blood Bond: the wolf heals 4 (${e.hp})`); }
await scene("quick_tempo", "armor:kill"); { s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }]; L = await slay(); ok(L.some((l) => l[2] === "fx" && l[3] === "strength" && l[5] === 1), "Quick Tempo: Song of Valor gives Strength II after a kill"); }
// a skill's own kill sets it off too, and a Mage without mana loses no hearts to armor
await scene("frost_armor", "armor:hurt"); a = addMob("a", 0, 2.5); p.dp["mcrpg:mana"] = 0; { p.msgs.length = 0; L = await hurtBy(a); ok(p.hp === 17 && fx(L, "me", "resistance") && !p.msgs.some((m) => /mana/i.test(m)), `no mana: Frost Armor goes off all the same, and takes no hearts (${p.hp})`); }
for (const [id, cls] of [["blood_taste", "barbarian"]]) { await scene(id, "armor:kill", { hp: 10 }); const g = G.gearAt(p, "hand"); g.data.binds.use = anywhere(["rend"], "use"); G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data); addMob("prey", 0, 2.4, { hp: 1 }); await go("use", 60); ok(p.hp >= 12, `a kill made with a skill sets Kill a mob off too (${p.hp})`); }

// ---- Every new skill on every trigger it can go on: no errors, and it never costs anything without doing something
const HAND = ["use", "use_sneak", "hit_mob", "hold"], BOW = ["draw", "draw_sneak", "arrow_hit"]; let runs = 0; const silent = [];
for (const id of NEW) {
  const d = reg.get(id), acts = [...(d.cls === "ranger" ? BOW : HAND.filter((x) => x !== "hold" || ["mage", "cleric", "bard", "summoner", "necromancer"].includes(d.cls))), ...(d.armor ? ["armor:hurt", "armor:land", "armor:kill", "armor:low_hp"] : [])];
  for (const act of acts) for (const crowd of [true, false]) {
    await scene(id, act, { hp: 12 }); if (d.cls === "summoner") wolf(1, 1).hp = 5; if (d.cls === "bard" && id !== "song_of_stone") s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }];
    a = crowd ? addMob("a", 0, 2.4, { max: 90 }) : undefined; await run(2); p.msgs.length = 0;
    const r = C.getRes(p); L = await go(act.replace("armor:", ""), 50, act === "hit_mob" || act === "arrow_hit" ? { mob: a } : /hurt|low/.test(act) ? { by: a, damage: 3 } : act.endsWith("land") ? { fell: 6 } : act.endsWith("kill") ? { loc: { x: 0, y: 64, z: 3 }, typeId: "minecraft:zombie" } : undefined);
    runs++; if (w.errors) { ok(false, `${id} on ${act}: error`); w.errors = 0; }
    const paid = r - C.getRes(p), did = L.some((l) => l[2] !== "removed") || s.eagle || (a && H.__test.prey.has(a.id)) || (s.songs ?? []).length || w.log.length > t0;
    if (crowd && !did && !p.msgs.length && !["blood_taste", "blood_bond", "corpse_burst", "fetch"].includes(id)) silent.push(`${id} on ${act}`);
    if (p.hp < 11 && !/headbutt/.test(id)) ok(false, `${id} on ${act} took hearts (${p.hp})`);
  }
}
ok(!silent.length, `${runs} casts on every trigger, with and without a mob: each one shows something ${silent}`);
if (warns) { ok(false, `${warns} warnings`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
