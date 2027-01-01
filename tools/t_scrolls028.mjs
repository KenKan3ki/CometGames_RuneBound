// The 50 skills of 0.28.0: what each one does to a mob, a friend or you, what sets the armor ones off, and that every one of
// them behaves on every trigger. Usage: sh run_node.sh t_scrolls028.mjs [skill id: prints what happened]
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { summon, minionsOf } = await import("./s/engine/summons.js");
const H = await import("./s/engine/hunter.js"), S = await import("./s/engine/sleep.js");
let bad = 0; const ok = (c, m) => { console.log(c ? "ok" : "FAIL", m); if (!c) bad++; };
let warns = 0; const cw = console.warn; console.warn = (...a) => { warns++; if (warns < 15) cw("WARN", ...a); };
const LV = Object.fromEntries(reg.all().map((d) => [d.id, d.level])); for (const d of reg.all()) d.level = 1;
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const NEW = "mana_tap gravity_well blizzard flame_wave phase_step sunder crescent_wave hamstring parry falling_star thick_hide cyclone_axe bloodlust trophy_roar chain_hook rolling_quake bodyguard last_rampart magnet_slam skydrop crossing_blades shadow_chain garrote smoke_screen escape_artist venom_tips grapple_bolt camouflage arrow_fence pack_hunt guiding_hand lifelink consecrate judgement wings_of_light ballad_courage song_of_thorns shatter_pitch dissonance second_verse twin_spirits pack_howl last_guardian overbind convergence dread bone_storm deaths_door withering_field raise_champion".split(" ");
const ARMOR = "mana_tap trophy_roar last_rampart escape_artist camouflage guiding_hand last_guardian deaths_door".split(" ");
ok(NEW.length === 50 && NEW.every((id) => reg.get(id)?.type === "spell"), "50 new skills load");
for (const c of Object.keys(WEAPON)) { const l = NEW.map(reg.get).filter((d) => d.cls === c); if (l.length !== 5) ok(false, `${c}: ${l.length} new skills`); }
ok(NEW.every((id) => LV[id] >= 18 && LV[id] <= 45), "all for levels 18 to 45");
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


const N = await import("./s/engine/necro.js"), E = (await import("./s/engine/elements.js")), M = await import("./s/engine/moments.js"), SG = await import("./s/engine/songs.js"), P = await import("./s/engine/pockets.js");
const wolf = (x, z) => summon(p, "mcrpg:spirit_wolf", { x, y: 64, z }), hit = async (mob, n = 0, ticks = 5) => { t0 = w.log.length; world.__hit({ damagingEntity: p, hitEntity: mob }); if (n) mob.applyDamage(n, { cause: "entityAttack", damagingEntity: p }); await run(ticks); return w.log.slice(t0); };
const hurtBy = async (e, n = 3) => { t0 = w.log.length; p.guard = -99; p.applyDamage(n, { cause: "entityAttack", damagingEntity: e }); await run(30); return w.log.slice(t0); };
/** You fall `n` blocks: 1 damage for each past the third, like the game. */
const fall = async (n) => { p.isOnGround = false; for (let y = n; y > 0; y -= 1.5) { p.location = { ...p.location, y: 64 + y }; await run(1); } p.location = { ...p.location, y: 64 }; p.isOnGround = true; t0 = w.log.length; p.guard = -99; if (n > 3) p.applyDamage(n - 3, { cause: "fall" }); await run(30); return w.log.slice(t0); };
const slay = async (ticks = 30) => { const e = addMob("prey", 0, 3, { hp: 1 }); t0 = w.log.length; e.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(ticks); return w.log.slice(t0); };
const got = (log, who) => log.some((l) => l[1] === who);

const near2 = (e, x, z, m) => Math.hypot(e.location.x - x, e.location.z - z) <= m, SM = await import("./s/engine/summons.js"), res = () => C.getRes(p);
const low = async (id, by) => { p.guard = -99; p.hp = 8; s.lowArmed = true; t0 = w.log.length; p.applyDamage(4, { cause: "entityAttack", damagingEntity: by }); await run(40); return w.log.slice(t0); };   // a hit that leaves you at 2 hearts
const wait = async (id) => { await scene(id, "armor:hurt"); if (id === "last_guardian") C.setRes(p, "summoner", 100); a = addMob("a", 0, 3, { max: 90 }); const r = res(); L = await hurtBy(a, 2); const calm = !L.some((l) => l[1] === "me" && ["fx", "tp"].includes(l[2]) && l[3] !== "health_boost") && p.hp === 18 && res() >= r; p.hp = 9; C.setRes(p, reg.get(id).cls, 100); L = await hurtBy(a, 2); return calm && (L.some((l) => (l[1] === "me" && ["fx", "tp", "sethp"].includes(l[2])) || l[2] === "spawn")); };

// ---- Mage
await scene("mana_tap", "armor:kill"); p.dp["mcrpg:mana"] = 20; await slay(3); ok(res() >= 28 && res() < 34, `Mana Tap: ${res().toFixed(0)} mana from 20`);
await scene("gravity_well"); a = addMob("a", 0, 9); b = addMob("b", 4, 12); c = addMob("c", 0, 18); look(a); L = await go(); ok(L.filter((l) => l[1] === "b" && l[2] === "kb").length >= 9 && kb(L, "b")[3] < 0 && kb(L, "b")[4] < 0 && !got(L, "c"), `Gravity Well: ${L.filter((l) => l[1] === "b" && l[2] === "kb").length} tugs toward its middle`);
await scene("blizzard"); a = addMob("a", 0, 9, { max: 90 }); b = addMob("b", 0, 17); look(a); L = await go("use", 200); ok(near(dmg(L, "a"), 16) && fx(L, "a", "slowness") && !got(L, "b"), `Blizzard: ${dmg(L, "a")} in 8 seconds`);
await scene("blizzard"); a = addMob("a", 0, 9, { max: 90 }); look(a); E.__test.setMark(a, "wet"); L = await go("use", 30); ok(fx(L, "a", "slowness") && L.some((l) => l[1] === "a" && l[2] === "fx" && l[3] === "slowness" && l[5] === 255), "...a wet mob freezes");
await run(140); await scene("flame_wave"); a = addMob("a", 0, 3); b = addMob("b", 2, 9); c = addMob("c", 4.5, 6); addMob("d", 0, 13); L = await go(); ok(near(dmg(L, "a"), 6) && near(dmg(L, "b"), 6) && !got(L, "c") && !got(L, "d") && L.some((l) => l[1] === "a" && l[2] === "fire" && l[3] === 5), `Flame Wave: ${dmg(L, "a")} and ${dmg(L, "b")}, 5 seconds of fire`);
await scene("phase_step", "armor:low_hp"); a = addMob("a", 0, 2.5); L = await low("phase_step", a); ok(p.location.z <= -6 && fx(L, "me", "invisibility")?.join() === "40,0", `Phase Step at low health: ${(-p.location.z).toFixed(1)} blocks away, invisible`);
// ---- Fighter
await scene("sunder"); a = addMob("a", 0, 2.6, { max: 90 }); L = await go("use", 12); const cut = dmg(L, "a"); a.guard = -99; t0 = w.log.length; a.applyDamage(8, { cause: "fire" }); await run(3); const open1 = dmg(w.log.slice(t0), "a"); await run(130); a.guard = -99; t0 = w.log.length; a.applyDamage(8, { cause: "fire" }); await run(3); ok(near(cut, 5) && near(open1, 10) && near(dmg(w.log.slice(t0), "a"), 8), `Sunder: ${cut}; then 8 damage does ${open1}, and 8 again after 6 seconds`);
await scene("crescent_wave"); a = addMob("a", 0, 4); b = addMob("b", 1, 11); addMob("c", 3.5, 7); addMob("d", 0, 15); L = await go(); ok(near(dmg(L, "a"), 6) && near(dmg(L, "b"), 6) && !got(L, "c") && !got(L, "d"), `Crescent Wave: ${dmg(L, "a")} and ${dmg(L, "b")}`);
await scene("hamstring", "hit_mob"); a = addMob("a", 0, 2.4, { max: 90 }); { const x = await hit(a, 4, 12), y = await hit(a, 4, 12), z = await hit(a, 4, 12), q = await hit(a, 4, 12); ok(!fx(x, "a", "slowness") && !fx(y, "a", "slowness") && fx(z, "a", "slowness")?.join() === "30,6" && near(dmg(z, "a"), 5) && !fx(q, "a", "slowness"), `Hamstring: only the third hit holds it (${dmg(z, "a")} damage with a hit of 4)`); }
await scene("parry"); C.setRes(p, "fighter", 1); a = addMob("a", 0, 2.5); await go("use", 6); const before = res(); p.guard = -99; p.applyDamage(6, { cause: "entityAttack", damagingEntity: a }); await run(4); const kept = p.hp, back1 = res() - before; p.guard = -99; p.applyDamage(6, { cause: "entityAttack", damagingEntity: a }); await run(4); ok(kept === 20 && back1 >= 1 && p.hp === 14, `Parry: the first hit does nothing (${kept}) and gives ${back1.toFixed(1)} back, the second lands (${p.hp})`);
await scene("parry"); C.setRes(p, "fighter", 1); a = addMob("a", 0, 2.5); await go("use", 6); { const r = res(); world.__hit({ damagingEntity: a, hitEntity: p }); await run(4); ok(res() - r >= 1 && !M.guarding(p), "...a hit that Resistance swallowed whole counts too"); }
await scene("parry"); a = addMob("a", 0, 2.5); await go("use", 26); await hurtBy(a, 4); ok(p.hp === 16, "...after a second it's over");
await scene("falling_star"); a = addMob("a", 0, 2.5); b = addMob("b", 0, 5); p.isOnGround = false; { const r = go(); await run(20); const up = !got(w.log, "a"); p.isOnGround = true; L = await r; ok(up && near(dmg(L, "a"), 8) && !dmg(L, "b") && kb(L, "me")[5] > 0.9 && fx(L, "me", "resistance"), `Falling Star: ${dmg(L, "a")} when you land, and no fall damage`); }
// ---- Barbarian
await scene("thick_hide"); p.fx.poison = { amplifier: 0, until: system.currentTick + 400 }; L = await go(); ok(fx(L, "me", "resistance")?.join() === "160,0" && !p.fx.poison, "Thick Hide: Resistance I, and the poison is gone");
await scene("cyclone_axe"); a = addMob("a", 0, 3, { max: 90 }); b = addMob("b", 0, 5); L = await go("use", 80); ok(near(dmg(L, "a"), 18) && !got(L, "b"), `Cyclone Axe: ${dmg(L, "a")} in 3 seconds`);
await scene("bloodlust", "use", { hp: 10 }); a = addMob("a", 0, 2.5, { max: 90 }); await go("use", 5); await hit(a, 10, 12); ok(near(p.hp, 11), `Bloodlust: a hit of 10 heals 1 (${p.hp})`); await run(170); await hit(a, 10, 5); ok(near(p.hp, 11), "...for 8 seconds");
await scene("trophy_roar", "armor:kill"); a = addMob("a", 0, 5); b = addMob("b", 0, 8); L = await slay(); ok(fx(L, "a", "slowness")?.join() === "80,1" && fx(L, "a", "weakness") && !got(L, "b"), "Trophy Roar: slow and weak after a kill");
await scene("chain_hook"); a = addMob("a", 0, 12, { max: 60 }); look(a); L = await go("use", 135); ok(near(dmg(L, "a"), 8) && kb(L, "a")?.[4] < -1, `Chain Hook: ${dmg(L, "a")} with the bleeding, and pulled in`);
// ---- Vanguard
await scene("rolling_quake"); a = addMob("a", 0, 2.5); b = addMob("b", 0, 4.5); c = addMob("c", 0, 6.5); addMob("d", 0, 8); L = await go(); ok(near(dmg(L, "a"), 9) && near(dmg(L, "b"), 6) && near(dmg(L, "c"), 3) && !got(L, "d"), `Rolling Quake: ${["a", "b", "c"].map((x) => dmg(L, x))}`);
await scene("bodyguard"); { const f = addPlayer("friend", 3, 0); w.players = [p, f]; a = addMob("a", 0, 2.5); C.setRes(p, "vanguard", 25); await go("use", 5); const r = res(); f.guard = -99; f.applyDamage(8, { cause: "entityAttack", damagingEntity: a }); await run(5); ok(f.hp === 16 && p.hp === 16 && res() > r + 15, `Bodyguard: of a hit of 8 they keep 4 (${f.hp}), you take 4 (${p.hp}) and gain ${(res() - r).toFixed(0)} Resolve`); }
await scene("bodyguard"); L = await go(); ok(fx(L, "me", "resistance")?.join() === "200,0", "...alone: Resistance I");
await scene("last_rampart", "armor:low_hp"); a = addMob("a", 0, 2.5); L = await low("last_rampart", a); ok(p.hp === 12 && fx(L, "me", "resistance")?.join() === "60,2", `Last Rampart: from 4 to ${p.hp}, Resistance III`);
await scene("magnet_slam"); a = addMob("a", 0, 7); b = addMob("b", 0, 3); L = await go(); ok(kb(L, "a")?.[4] < -1 && near(dmg(L, "b"), 6), `Magnet Slam: pulls from 7 blocks, then ${dmg(L, "b")}`);
await scene("skydrop"); a = addMob("a", 2.8, 0); p.look = { x: 0, y: -0.17, z: 0.985 }; p.isOnGround = false; { const r = go("use", 80); await run(30); a.location = { x: p.location.x + 2.8, y: 64, z: p.location.z }; p.isOnGround = true; L = await r; const down = L.filter((l) => l[1] === "me" && l[2] === "kb")[1]; ok(near(dmg(L, "a"), 10) && down[5] < -1 && down[4] > 1.5, `Skydrop: up, down to where you look (push ${down[4]}), ${dmg(L, "a")}`); }
// ---- Rogue
await scene("crossing_blades"); for (const [n, x, z] of [["a", 0, 3], ["b", 1, 3], ["c", -1, 3], ["d", 0.5, 2], ["e", 0, -2]]) addMob(n, x, z); s.cp = 0; s.lastCombat = system.currentTick; L = await go("use", 8); ok(near(dmg(L, "a"), 4) && !got(L, "e") && s.cp === 3, `Crossing Blades: ${dmg(L, "a")}, ${s.cp} points from 4 mobs`);
await scene("shadow_chain"); a = addMob("a", 0, 6); b = addMob("b", 4, 9); c = addMob("c", 8, 9); addMob("d", 12, 9); look(a); s.cp = 0; s.lastCombat = system.currentTick; L = await go("use", 40); ok(["a", "b", "c"].every((x) => near(dmg(L, x), 4)) && !dmg(L, "d") && near2(p, 8, 9, 2) && s.cp === 3, `Shadow Chain: ${["a", "b", "c", "d"].map((x) => dmg(L, x))}, you end behind the third`);
await scene("garrote"); a = addMob("a", 0, 2.4, { max: 60, look: { x: 0, y: 0, z: 1 } }); L = await go("use", 130); ok(near(dmg(L, "a"), 12) && fx(L, "a", "weakness"), `Garrote: ${dmg(L, "a")} in 6 seconds`);
await scene("garrote"); a = addMob("a", 0, 2.4); { const e0 = res(); L = await go(); ok(!got(L, "a") && res() >= e0 - 0.01, "...not from the front, and that costs nothing"); }
await scene("smoke_screen"); a = addMob("a", 0, 4.5); b = addMob("b", 0, 7); L = await go("use", 30); ok(fx(L, "a", "blindness") && !got(L, "b") && fx(L, "me", "invisibility") && s.vanishUntil > system.currentTick, "Smoke Screen: hidden, mobs blind, your next hit is from the shadows");
await scene("escape_artist", "armor:low_hp"); a = addMob("a", 0, 2.5); p.fx.slowness = { amplifier: 1, until: system.currentTick + 400 }; L = await low("escape_artist", a); ok(p.location.z <= -8 && !p.fx.slowness && fx(L, "a", "blindness"), `Escape Artist: ${(-p.location.z).toFixed(1)} blocks away, nothing slows you`);
// ---- Ranger
await scene("venom_tips", "draw"); a = addMob("a", 0, 9, { max: 200 }); await go("draw", 5); { let n = 0; for (let k = 0; k < 7; k++) { a.fx = {}; a.guard = -99; t0 = w.log.length; a.applyDamage(3, { cause: "projectile", damagingEntity: p }); await run(12); if (fx(w.log.slice(t0), "a", "poison")?.join() === "80,1") n++; } ok(n === 5, `Venom Tips: ${n} of 7 arrows poison`); }
await scene("grapple_bolt", "draw"); a = addMob("a", 0, 14); look(a); L = await go("draw", 60); ok(L.filter((l) => l[1] === "me" && l[2] === "kb").length > 3 && kb(L, "me")[4] > 1, "Grapple Bolt: you fly to the mob it hit");
await scene("grapple_bolt", "draw", { wall: 12 }); L = await go("draw", 60); ok(kb(L, "me")?.[4] > 1, "...and to a wall");
await scene("camouflage", "armor:low_hp"); a = addMob("a", 0, 2.5); L = await low("camouflage", a); ok(fx(L, "me", "invisibility")?.join() === "100,0" && fx(L, "me", "speed")?.join() === "100,1" && fx(L, "a", "blindness"), "Camouflage: hidden and fast");
await scene("arrow_fence", "draw"); a = addMob("a", 0, 9, { max: 90 }); b = addMob("b", 3, 9.3, { max: 90 }); c = addMob("c", 2, 5); look(a); L = await go("draw", 200); ok(dmg(L, "a") >= 26 && dmg(L, "a") <= 34 && dmg(L, "b") >= 26 && !got(L, "c"), `Arrow Fence: ${dmg(L, "a")} to a mob that stands in it for 8 seconds`);
await scene("pack_hunt", "arrow_hit"); { a = addMob("a", 0, 9, { max: 90 }); const r = res(); L = await go("arrow_hit", 10, { mob: a }); const none = L.length; const h = addMob("hawk", 2, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }); h.dp["mcrpg:owner"] = "me"; L = await go("arrow_hit", 10, { mob: a }); const x = a.hp; a.guard = -99; a.applyDamage(4, { cause: "entityAttack", damagingEntity: h }); await run(3); ok(!none && fx(L, "hawk", "strength")?.join() === "200,1" && near(x - a.hp, 5), `Pack Hunt: your hawk is strong, a hit of 4 does ${x - a.hp}; nothing without a pet`); }
// ---- Cleric
await scene("guiding_hand", "armor:low_hp"); a = addMob("a", 0, 2.5); L = await low("guiding_hand", a); ok(p.hp === 12 && fx(L, "me", "absorption")?.join() === "400,0", `Guiding Hand: from 4 to ${p.hp}, and 2 extra hearts`);
await scene("lifelink"); { const f = addPlayer("friend", 3, 0); w.players = [p, f]; f.hp = 5; p.hp = 5; await go("use", 5); const g = G.gearAt(p, "hand"); g.data.binds.use_sneak = ["mend"]; G.saveGear(p, { part: "hand", typeId: "mcrpg:sceptre" }, g.data); p.look = { x: 0, y: 0, z: 1 }; await go("use_sneak", 10); const h = p.hp - 5; ok(h > 0 && near(f.hp - 5, h / 2, 0.6), `Lifelink: Mend heals you ${h}, and them ${f.hp - 5}`); }
await scene("lifelink"); { p.hp = 2; const g = G.gearAt(p, "hand"); g.data.binds.use_sneak = ["mend"]; G.saveGear(p, { part: "hand", typeId: "mcrpg:sceptre" }, g.data); await go("use_sneak", 10); const h = p.hp - 2; p.hp = 2; C.setRes(p, "cleric", 100); await go("use", 5); await go("use_sneak", 10); ok(near((p.hp - 2) / h, 1.25, 0.02), `...alone, Mend heals ${p.hp - 2} instead of ${h}`); }
await scene("consecrate"); a = addMob("a", 0, 3, { max: 90, families: ["monster", "spider"] }); b = addMob("b", 3, 0, { max: 90 }); addMob("c", 0, 6); L = await go("use", 180); ok(near(dmg(L, "a"), 16) && near(dmg(L, "b"), 32) && !got(L, "c"), `Consecrate: ${dmg(L, "a")} in 8 seconds, ${dmg(L, "b")} to undead`);
await scene("judgement"); a = addMob("a", 0, 9, { max: 90, families: ["monster", "spider"] }); look(a); L = await go("use", 20); const plain = dmg(L, "a"); C.setRes(p, "cleric", 100); a.guard = -99; for (const k of ["poison", "slowness", "weakness"]) a.fx[k] = { amplifier: 0, until: system.currentTick + 400 }; L = await go("use", 20); ok(near(plain, 6) && near(dmg(L, "a"), 12), `Judgement: ${plain}, and ${dmg(L, "a")} with three bad effects`);
await scene("wings_of_light"); L = await go("use", 40); ok(kb(L, "me")?.[5] > 1.1 && fx(L, "me", "slow_falling")?.join() === "100,0", "Wings of Light: up, then slow falling"); await fall(9); ok(p.hp === 20, "...and the fall after it is healed back");
// ---- Bard
await scene("ballad_courage"); { const f = addPlayer("friend", 0, -6); w.players = [p, f]; for (const x of [p, f]) x.fx.weakness = { amplifier: 0, until: system.currentTick + 400 }; L = await go(); ok(!p.fx.weakness && !f.fx.weakness && fx(L, "friend", "absorption")?.join() === "400,0", "Ballad of Courage: no weakness, 2 extra hearts, for a friend too"); }
await scene("song_of_thorns"); { const f = addPlayer("friend", 0, -6); w.players = [p, f]; a = addMob("a", 0, 2.5, { max: 60 }); await go("use", 25); t0 = w.log.length; f.guard = -99; f.applyDamage(2, { cause: "entityAttack", damagingEntity: a }); await run(5); const one = dmg(w.log.slice(t0), "a"); await go("use", 60); t0 = w.log.length; a.guard = -99; p.guard = -99; p.applyDamage(2, { cause: "entityAttack", damagingEntity: a }); await run(5); ok(near(one, 2) && !dmg(w.log.slice(t0), "a"), `Song of Thorns: ${one} to what hits a friend, nothing once the song is over`); }
await scene("shatter_pitch"); a = addMob("a", 0, 9, { max: 60 }); look(a); L = await go("use", 20); const soft = dmg(L, "a"); C.setRes(p, "bard", 100); a.guard = -99; E.__test.setMark(a, "frozen"); L = await go("use", 20); ok(near(soft, 8) && near(dmg(L, "a"), 16), `Shatter Pitch: ${soft}, and ${dmg(L, "a")} on a frozen mob`);
await scene("dissonance"); a = addMob("a", 0, 5, { max: 60 }); b = addMob("b", 1.5, 5, { max: 60 }); L = await go("use", 130); ok(near(dmg(L, "a"), 6) && near(dmg(L, "b"), 6), `Dissonance: they hit each other for ${dmg(L, "a")} and ${dmg(L, "b")}`);
await scene("second_verse"); s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }]; C.setRes(p, "bard", 60); await go("use", 100); ok(res() >= 40, `Second Verse: after 5 seconds of a song ${res().toFixed(0)} Inspiration of 40`); await run(200); ok(res() < 39, "...after 10 it costs again");
// ---- Summoner
await scene("twin_spirits"); wolf(2, 0); { const lock = SM.boundLocked(p); await go("use", 5); const two = minionsOf(p).length; await run(150); const still = minionsOf(p).length; await run(100); ok(two === 2 && still === 2 && minionsOf(p).length === 1 && SM.boundLocked(p) === lock, `Twin Spirits: a second wolf for 12 seconds, ${lock} mana locked as before`); }
await scene("pack_howl"); { wolf(2, 0); L = await go(); ok(fx(L, minionsOf(p)[0].entity.name, "speed")?.join() === "200,1" && fx(L, "me", "strength")?.join() === "200,0", "Pack Howl: fast wolf, strong you"); }
await scene("last_guardian", "armor:low_hp"); a = addMob("a", 0, 2.5); L = await low("last_guardian", a); ok(minionsOf(p).some((m) => m.type === "mcrpg:stone_golem") && SM.boundLocked(p) === 0 && kb(L, "a"), "Last Guardian: a golem that locks nothing"); await run(200); ok(!minionsOf(p).length, "...for 10 seconds");
await scene("overbind"); { for (let k = 0; k < 4; k++) wolf(2, k); C.setRes(p, "summoner", 100); const r = res(); await go("use", 5); const more = res(); wolf(3, 1); wolf(3, 2); const six = minionsOf(p).length; await run(430); ok(r === 20 && near(more, 40, 2) && six === 6 && minionsOf(p).length === 5 && SM.boundLocked(p) === 100, `Overbind: from ${r} mana to ${more.toFixed(0)}, ${six} wolves for 20 seconds, then ${minionsOf(p).length}`); }
await scene("convergence"); { const x = wolf(1, 0), y = wolf(-1, 0); a = addMob("a", 0, 12, { max: 60 }); look(a); L = await go(); ok(near(dmg(L, "a"), 12) && near2(x, 0, 12, 2.5) && near2(y, 0, 12, 2.5) && fx(L, x.name, "resistance")?.join() === "40,4", `Convergence: two wolves, ${dmg(L, "a")}`); }
// ---- Necromancer
const risen = (x, z) => N.raise(p, "mcrpg:risen_zombie", { x, y: 64, z }, w.dim);
await scene("dread"); a = addMob("a", 0, 4); b = addMob("b", 0, 8); L = await go("use", 90); ok(L.filter((l) => l[1] === "a" && l[2] === "kb").length >= 7 && kb(L, "a")[4] > 0 && fx(L, "a", "weakness") && !got(L, "b"), "Dread: pushed back again and again, and weak");
await scene("bone_storm"); a = addMob("a", 0, 3, { max: 90 }); L = await go("use", 120); ok(near(dmg(L, "a"), 20), `Bone Storm: ${dmg(L, "a")} in 5 seconds`);
await scene("deaths_door", "armor:low_hp"); { risen(1, 0); a = addMob("a", 0, 2.5); await low("deaths_door", a); const one = p.hp; C.setRes(p, "necromancer", 20); p.hp = 14; await run(30); await low("deaths_door", a); ok(one === 12 && !N.risenOf(p).length && p.hp === 8, `Death's Door: from 4 to ${one} with a risen, to ${p.hp} without`); }
await scene("withering_field"); a = addMob("a", 0, 9); b = addMob("b", 0, 14.5); look(a); L = await go("use", 130); ok(fx(L, "a", "wither")?.join() === "40,0" && fx(L, "a", "slowness")?.join() === "40,1" && !got(L, "b"), "Withering Field: Wither I and Slowness II");
await scene("raise_champion"); { risen(1, 0); risen(2, 0); await slay(5); const fired = []; const sp = w.dim.spawnEntity; w.dim.spawnEntity = (...x) => { const e = sp(...x), t = e.triggerEvent?.bind(e); e.triggerEvent = (id) => { fired.push(id); t?.(id); }; return e; }; await go("use", 20); w.dim.spawnEntity = sp; const l = N.risenOf(p), e = l[l.length - 1].entity; a = addMob("a", 3, 3, { max: 90 }); a.applyDamage(4, { cause: "entityAttack", damagingEntity: e }); await run(3); ok(l.length === 2 && fired.includes("mcrpg:champion") && near(90 - a.hp, 8), `Raise Champion: a hit of 4 does ${90 - a.hp}; with it you keep ${l.length - 1} other risen of 2`); risen(3, 0); ok(N.risenOf(p).length === 2, "...and it goes on taking two places"); }
// ---- The ones for Low health wait when something else sets them off
for (const id of ["phase_step", "last_rampart", "escape_artist", "guiding_hand", "last_guardian", "deaths_door"]) ok(await wait(id), `${reg.get(id).name} on Get hurt: not at 9 hearts, yes at 3.5`);

// ---- Every new skill on every trigger it can go on: no errors, and it never costs anything without doing something
const HAND = ["use", "use_sneak", "hit_mob", "hold"], BOW = ["draw", "draw_sneak", "arrow_hit"]; let runs = 0; const silent = [];
for (const id of NEW) {
  const d = reg.get(id), acts = [...(d.cls === "ranger" ? BOW : HAND.filter((x) => x !== "hold" || ["mage", "cleric", "bard", "summoner", "necromancer"].includes(d.cls))), ...(d.armor ? ["armor:hurt", "armor:land", "armor:kill", "armor:low_hp"] : [])];
  for (const act of acts) for (const crowd of [true, false]) {
    await scene(id, act, { hp: 12 }); if (d.cls === "summoner") wolf(1, 1).hp = 5; if (d.cls === "ranger") addMob("hawk", 1, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }).dp["mcrpg:owner"] = "me"; if (d.cls === "necromancer") risen(1, 1); if (d.cls === "rogue") { s.cp = 5; s.lastCombat = system.currentTick; } if (id === "call_hawk") addMob("hawk", 1, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }).dp["mcrpg:owner"] = "me"; if (d.cls === "bard" && !d.song) s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }];
    a = crowd ? addMob("a", 0, 2.4, { max: 90 }) : undefined; await run(2); p.msgs.length = 0;
    const r = C.getRes(p); L = await go(act.replace("armor:", ""), 50, act === "hit_mob" || act === "arrow_hit" ? { mob: a } : /hurt|low/.test(act) ? { by: a, damage: 3 } : act.endsWith("land") ? { fell: 6 } : act.endsWith("kill") ? { loc: { x: 0, y: 64, z: 3 }, typeId: "minecraft:zombie" } : undefined);
    runs++; if (w.errors) { ok(false, `${id} on ${act}: error`); w.errors = 0; }
    const paid = r - C.getRes(p), did = L.some((l) => l[2] !== "removed") || s.eagle || (id === "soft_light" && act === "armor:land") || (a && H.__test.prey.has(a.id)) || (s.songs ?? []).length || w.log.length > t0;
    if (crowd && !did && !p.msgs.length && !(/fresh|~/.test(String(d.canCast)) || d.id === "life_tap")) silent.push(`${id} on ${act}`);
    if (p.hp < 11 && !/bodyguard/.test(id)) ok(false, `${id} on ${act} took hearts (${p.hp})`);
  }
}
ok(!silent.length, `${runs} casts on every trigger, with and without a mob: each one shows something ${silent}`);
if (warns) { ok(false, `${warns} warnings`); }
// the two that put you behind a mob keep how far up or down you look (John, Dec 30: Shadow Strike "makes you look up after the tp")
for (const id of ["shadow_chain", "shadow_strike"]) { await scene(id); a = addMob("a", 0, 6); look(a); p.rot = { x: 9, y: 0 }; await go("use", 30); const to = p.location, l = p.look; ok(to.z > 6.5 && p.rot.x === 9 && l.z < -0.9 && Math.abs(l.x) < 0.05, `${id}: behind the mob, turned to it, looking as far down as before (${p.rot.x}, ${p.rot.y.toFixed(0)})`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
