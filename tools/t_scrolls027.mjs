// The 50 skills of 0.27.0: what each one does to a mob, a friend or you, what sets the armor ones off, and that every one of
// them behaves on every trigger. Usage: sh run_node.sh t_scrolls027.mjs [skill id: prints what happened]
import { ItemStack, addMob, addPlayer, newWorld, run, system, world } from "./runesim.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { summon, minionsOf } = await import("./s/engine/summons.js");
const H = await import("./s/engine/hunter.js"), S = await import("./s/engine/sleep.js");
let bad = 0; const ok = (c, m) => { console.log(c ? "ok" : "FAIL", m); if (!c) bad++; };
let warns = 0; const cw = console.warn; console.warn = (...a) => { warns++; if (warns < 15) cw("WARN", ...a); };
const LV = Object.fromEntries(reg.all().map((d) => [d.id, d.level])); for (const d of reg.all()) d.level = 1;
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const NEW = "water_jet static_step chain_lightning arcane_shield earth_spike heavy_landing twin_cut guard_stance blade_rush adrenaline pain_into_power double_axe bone_crack reckless_swing ground_rip iron_skin upheaval retaliate steadfast shieldbreaker cat_landing poisoned_blade pickpocket quickening fresh_trail rolling_landing smoke_arrow hunters_rhythm call_hawk ricochet_shot soft_light binding_light lasting_light turn_undead last_rites song_of_tides grace_note power_chord song_of_road metronome loyal_shield mend_pack soft_perch sacrifice thorn_leash feast life_tap dark_command plague_touch soul_swap".split(" ");
const ARMOR = "static_step heavy_landing adrenaline pain_into_power steadfast cat_landing fresh_trail rolling_landing hunters_rhythm soft_light last_rites grace_note loyal_shield soft_perch feast".split(" ");
ok(NEW.length === 50 && NEW.every((id) => reg.get(id)?.type === "spell"), "50 new skills load");
for (const c of Object.keys(WEAPON)) { const l = NEW.map(reg.get).filter((d) => d.cls === c); if (l.length !== 5) ok(false, `${c}: ${l.length} new skills`); }
ok(NEW.every((id) => LV[id] >= 11 && LV[id] <= 24), "all for levels 11 to 24");
ok(NEW.filter((id) => reg.get(id).armor).sort().join() === [...ARMOR].sort().join(), `${ARMOR.length} go on armor too`);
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
    p.eq.Chest = new ItemStack("minecraft:iron_chestplate"); const g = G.gearAt(p, "chest"); g.data.binds[where.slice(6)] = [id]; G.saveGear(p, { part: "chest", typeId: "minecraft:iron_chestplate" }, g.data);
  } else { const g = G.gearAt(p, "hand"); g.data.binds[where] = [id]; G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data); }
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

// ---- Mage
await scene("water_jet"); a = addMob("a", 0, 7); look(a); L = await go(); ok(near(dmg(L, "a"), 3) && kb(L, "a")?.[4] > 0.8 && E.marksOf(a).has("wet"), `Water Jet: ${dmg(L, "a")}, shoved, Wet`);
await scene("static_step", "armor:land"); a = addMob("a", 0, 2.5); b = addMob("b", 0, 5); L = await fall(5); ok(near(dmg(L, "a"), 4) && !dmg(L, "b"), `Static Step when you land: ${dmg(L, "a")}`);
await scene("chain_lightning"); a = addMob("a", 0, 9); b = addMob("b", 2, 12); c = addMob("c", 5, 13); addMob("d", 9, 13); addMob("e", 13, 13); look(a); L = await go(); ok(near(dmg(L, "a"), 6) && ["b", "c", "d"].every((x) => near(dmg(L, x), 3.6)) && !dmg(L, "e"), `Chain Lightning: ${["a", "b", "c", "d", "e"].map((x) => dmg(L, x))}`);
await scene("chain_lightning"); a = addMob("a", 0, 9); look(a); E.__test.setMark(a, "wet"); L = await go(); ok(fx(L, "a", "slowness")?.[1] === 255, "...a wet mob is Shocked");
await scene("arcane_shield"); L = await go(); ok(fx(L, "me", "absorption")?.join() === "200,2", "Arcane Shield: 6 hearts for 10 seconds");
await scene("earth_spike"); a = addMob("a", 0, 12); look(a); L = await go(); ok(near(dmg(L, "a"), 7) && kb(L, "a")?.[5] >= 0.7, `Earth Spike: ${dmg(L, "a")}, thrown up`);
// ---- Fighter
await scene("heavy_landing", "armor:land"); a = addMob("a", 0, 2.5, { max: 60 }); L = await fall(9); const nine = dmg(L, "a"); await scene("heavy_landing", "armor:land"); a = addMob("a", 0, 2.5, { max: 60 }); L = await fall(30); p.hp = 20; ok(nine > 9 && near(dmg(L, "a"), 9.6, 2.5), `Heavy Landing: ${nine} from 9 blocks, ${dmg(L, "a")} from very high`);
await scene("twin_cut"); a = addMob("a", 0, 2.4); s.combo = 1; s.comboAt = system.currentTick; L = await go(); ok(near(dmg(L, "a"), 6) && s.combo === 3, `Twin Cut: ${dmg(L, "a")} in two cuts, ${s.combo} hits in a row`);
await scene("twin_cut"); a = addMob("a", 0, 2.4, { max: 90 }); await hit(a, 7, 3); L = await go("use", 30); ok(near(dmg(L, "a"), 6) && L.some((l) => l[1] === "a" && l[2] === "dmg"), `...both count right after your own swing (${dmg(L, "a")}), and the second is a real hit, so the mob flashes red`);
await scene("guard_stance"); L = await go(); ok(fx(L, "me", "resistance")?.join() === "60,1", "Guard Stance: Resistance II");
await scene("blade_rush"); a = addMob("a", 0, 2.5, { max: 60 }); b = addMob("b", 0.4, 5, { max: 60 }); L = await go(); ok(near(dmg(L, "a"), 5) && near(dmg(L, "b"), 5) && p.location.z > 4, `Blade Rush: ${dmg(L, "a")} and ${dmg(L, "b")}, you end ${p.location.z.toFixed(1)} blocks on`);
await scene("adrenaline", "armor:kill"); C.setRes(p, "fighter", 1); L = await slay(3); ok(C.getRes(p) >= 2 && fx(L, "me", "speed")?.join() === "60,0", `Adrenaline: an action back (${C.getRes(p).toFixed(2)}) and Speed I`);
// ---- Barbarian
await scene("pain_into_power", "armor:hurt"); a = addMob("a", 0, 2.5); C.setRes(p, "barbarian", 10); await hurtBy(a); const r1 = C.getRes(p); await scene("rend", "armor:hurt"); a = addMob("a", 0, 2.5); C.setRes(p, "barbarian", 10); p.eq = {}; await hurtBy(a); ok(near(r1 - C.getRes(p), 5, 0.6), `Pain Into Power: ${r1.toFixed(1)} Rage after a hit, ${C.getRes(p).toFixed(1)} without it`);
await scene("pain_into_power"); a = addMob("a", 0, 2.5); s.lastCombat = system.currentTick; C.setRes(p, "barbarian", 10); await go("use", 5); const wait = C.getRes(p); await go("use", 5); await hurtBy(a); ok(wait <= 10.1 && C.getRes(p) >= 14.5 && C.getRes(p) < 20, `...on an axe: nothing until you're hit (${wait.toFixed(1)}, then ${C.getRes(p).toFixed(1)})`);
await scene("double_axe"); a = addMob("a", 0, 8, { max: 60 }); look(a); L = await go(); ok(near(dmg(L, "a"), 8), `Double Axe: both hit where they cross, ${dmg(L, "a")}`);
await scene("bone_crack", "hit_mob"); a = addMob("a", 0, 2.4, { max: 60 }); L = await hit(a, 5, 20); ok(near(dmg(L, "a"), 8) && fx(L, "a", "slowness")?.join() === "80,1" && fx(L, "a", "weakness"), `Bone Crack with a hit of 5: ${dmg(L, "a")}, slow and weak`);
await scene("reckless_swing"); a = addMob("a", 0, 2.4); L = await go(); ok(near(dmg(L, "a"), 10) && p.hp === 18, `Reckless Swing: ${dmg(L, "a")}, you have ${p.hp}`);
await scene("ground_rip"); a = addMob("a", 0, 12); b = addMob("b", 1.5, 12.8); look(a); L = await go(); ok(near(dmg(L, "a"), 6) && near(dmg(L, "b"), 6), `Ground Rip: ${dmg(L, "a")} and ${dmg(L, "b")} at 12 blocks`);
// ---- Vanguard
await scene("iron_skin"); L = await go(); ok(fx(L, "me", "absorption")?.join() === "200,2" && fx(L, "me", "slowness")?.join() === "200,0", "Iron Skin: 6 hearts and Slowness I");
await scene("upheaval"); a = addMob("a", 0.5, 3); b = addMob("b", 0, -3); L = await go(); ok(near(dmg(L, "a"), 4) && kb(L, "a")?.[5] > 0.8 && !got(L, "b"), `Upheaval: ${dmg(L, "a")}, up ${kb(L, "a")?.[5]}`);
await scene("retaliate"); a = addMob("a", 0, 3, { max: 90 }); L = await go("use", 20); const calm = dmg(L, "a"); s.taken = [{ at: system.currentTick, n: 14 }]; a.guard = -99; L = await go("use", 20); ok(near(calm, 4) && near(dmg(L, "a"), 7), `Retaliate: ${calm} untouched, ${dmg(L, "a")} after losing 14`);
await scene("steadfast", "armor:kill"); L = await slay(); ok(fx(L, "me", "absorption")?.join() === "160,0", "Steadfast: 2 hearts after a kill");
await scene("shieldbreaker"); a = addMob("a", 0, 3); L = await go(); ok(near(dmg(L, "a"), 8) && fx(L, "a", "weakness")?.join() === "100,1", `Shieldbreaker: ${dmg(L, "a")} and Weakness II`);
// ---- Soft landings
for (const id of ["cat_landing", "rolling_landing", "soft_light", "grace_note", "soft_perch"]) {
  await scene(id, "armor:land"); if (id === "soft_perch") wolf(3, 0); await fall(9); const land = p.hp;
  const d = reg.get(id), act = d.cls === "ranger" ? "draw" : "use"; await scene(id, act); if (id === "soft_perch") wolf(3, 0); await go(act, 10); await fall(9); const later = p.hp; p.hp = 20; await fall(9);
  ok(land === 20 && later === 20 && p.hp < 20, `${d.name}: a 9-block fall is healed back on armor (${land}) and after using it (${later}), once (${p.hp})`);
}
await scene("soft_light", "armor:land"); { const f = addPlayer("friend", 0, -4); w.players = [p, f]; f.applyDamage(5, { cause: "fall" }); await fall(6); ok(f.hp === 20 && p.hp === 20, `Soft Light: your friend's fall too (${f.hp})`); }
await scene("cat_landing", "armor:land"); L = await fall(5); a = addMob("a", 0, 2.4, { max: 60 }); await run(1); s.vanishUntil = system.currentTick + 10; L = await hit(a, 4, 15); ok(dmg(L, "a") >= 10, `Cat Landing: a hit out of it deals ${dmg(L, "a")} instead of 4`);
// ---- Rogue
await scene("poisoned_blade"); a = addMob("a", 0, 2.4, { max: 90 }); await go("use", 5); L = await hit(a, 3); const p1 = fx(L, "a", "poison")?.join(); await run(200); a.fx = {}; L = await hit(a, 3); ok(p1 === "60,0" && !fx(L, "a", "poison"), "Poisoned Blade: hits poison for 10 seconds, then no more");
await scene("pickpocket"); a = addMob("a", 0, 2.4, { type: "minecraft:creeper", look: { x: 0, y: 0, z: 1 } }); L = await go(); const loot = L.find((l) => l[2] === "item"); L = await go(); ok(loot?.[3] === "minecraft:gunpowder" && !L.some((l) => l[2] === "item") && p.msgs.some((m) => /empty/.test(m)), `Pickpocket: ${loot?.[4]} gunpowder from a creeper, once`);
await scene("pickpocket"); a = addMob("a", 0, 2.4); { const e0 = C.getRes(p); L = await go(); ok(!L.some((l) => l[2] === "item") && C.getRes(p) === e0, "...not from the front, and that costs nothing"); }
ok(Object.values(P.POCKETS).every((l) => l.every(([i, x, lo, hi]) => /^minecraft:[a-z_]+$/.test(i) && x > 0 && lo <= hi)), "every pocket holds something");
await scene("quickening"); s.cp = 5; s.lastCombat = system.currentTick; L = await go(); ok(fx(L, "me", "speed")?.join() === "300,0" && fx(L, "me", "haste")?.join() === "300,1" && s.cp === 0, "Quickening: 15 seconds with 5 points");
await scene("fresh_trail", "armor:kill"); C.setRes(p, "rogue", 10); await slay(2); ok(C.getRes(p) >= 25, `Fresh Trail: ${C.getRes(p).toFixed(0)} Energy from 10`);
// ---- Ranger
await scene("smoke_arrow", "arrow_hit"); a = addMob("a", 0, 2.5, { max: 60 }); b = addMob("b", 0, 9); L = await go("arrow_hit", 60, { mob: a }); ok(fx(L, "a", "blindness") && !fx(L, "b", "blindness") && fx(L, "me", "invisibility"), "Smoke Arrow: mobs in the cloud are blind, you're hidden in it");
await run(140); await scene("smoke_arrow", "draw"); a = addMob("a", 0, 12, { max: 60 }); look(a); L = await go("draw", 60); ok(fx(L, "a", "blindness") && !fx(L, "me", "invisibility"), "...on Overdraw the arrow carries it, and you stay visible outside");
await scene("hunters_rhythm", "armor:kill"); C.setRes(p, "ranger", 10); await slay(2); ok(C.getRes(p) >= 20, `Hunter's Rhythm: ${C.getRes(p).toFixed(0)} Focus from 10`);
await scene("call_hawk", "arrow_hit"); a = addMob("a", 0, 9, { max: 60 }); { const r = C.getRes(p); L = await go("arrow_hit", 20, { mob: a }); const none = dmg(L, "a"), paid = r - C.getRes(p); const h = addMob("hawk", 2, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }); h.dp["mcrpg:owner"] = "me"; L = await go("arrow_hit", 20, { mob: a }); ok(none === 0 && paid <= 0 && near(dmg(L, "a"), 6) && Math.hypot(h.location.x - a.location.x, h.location.z - a.location.z) < 2, `Call the Hawk: ${dmg(L, "a")}, and nothing without a hawk`); }
await scene("ricochet_shot", "draw"); a = addMob("a", 0, 9); b = addMob("b", 3, 11); c = addMob("c", 6, 9); addMob("d", 9, 12); look(a); L = await go("draw"); ok(dmg(L, "a") >= 5 && near(dmg(L, "b"), 4.2) && near(dmg(L, "c"), 2.9) && near(dmg(L, "d"), 2.1), `Ricochet Shot: ${["a", "b", "c", "d"].map((x) => dmg(L, x))}`);
// ---- Cleric
await scene("binding_light"); a = addMob("a", 0, 9, { families: ["monster", "spider"] }); look(a); L = await go(); const alive = fx(L, "a", "slowness")?.join(); await scene("binding_light"); a = addMob("a", 0, 9); look(a); L = await go(); ok(alive === "50,6" && fx(L, "a", "slowness")?.join() === "100,6", "Binding Light: 2.5 seconds, 5 for undead");
await scene("lasting_light"); { const f = addPlayer("friend", 0, 8); look(f); L = await go(); ok(fx(L, "friend", "regeneration")?.join() === "160,1" && !fx(L, "me", "regeneration"), "Lasting Light: your friend, when you look at them"); }
await scene("turn_undead"); a = addMob("a", 0, 5); b = addMob("b", 0, -5, { families: ["monster", "spider"] }); L = await go(); ok(near(dmg(L, "a"), 8) && kb(L, "a")?.[4] > 0.8 && !got(L, "b"), `Turn Undead: ${dmg(L, "a")} and thrown back; a spider doesn't care`);
await scene("last_rites", "armor:kill", { hp: 10 }); C.setRes(p, "cleric", 10); await slay(2); ok(C.getRes(p) >= 15 && p.hp === 11, `Last Rites: ${C.getRes(p).toFixed(0)} Faith from 10, ${p.hp} health after an undead kill`);
// ---- Bard
await scene("song_of_tides"); a = addMob("a", 0, 4); L = await go("use", 60); ok(fx(L, "me", "conduit_power") && E.marksOf(a).has("wet"), "Song of Tides: Conduit Power, and mobs near you are Wet");
await scene("song_of_road"); L = await go("use", 130); const calmRun = fx(L, "me", "speed")?.join(), fed = !!fx(L, "me", "saturation"); s.lastCombat = system.currentTick; t0 = w.log.length; await run(60); ok(calmRun === "50,1" && fed && !fx(w.log.slice(t0), "me", "speed"), "Song of the Road: Speed II and food, and it rests in a fight");
await scene("song_of_tides", "hit_mob"); a = addMob("a", 0, 2.4, { max: 90 }); await hit(a, 1, 25); const on = SG.isPlaying(p, "song_of_tides"); await hit(a, 1, 25); ok(on && SG.isPlaying(p, "song_of_tides"), "a song on Hit a mob starts, and the next swing doesn't stop it");
await scene("power_chord"); a = addMob("a", 1, 7); b = addMob("b", 5, 3); L = await go(); ok(near(dmg(L, "a"), 6) && kb(L, "a")?.[5] >= 0.6 && !got(L, "b"), `Power Chord: ${dmg(L, "a")} in front, nothing at the side`);
await scene("metronome"); a = addMob("a", 0, 2.4, { max: 200 }); { await go("use", 39); L = await hit(a, 2, 1); const beat = dmg(L, "a"); await run(9); a.guard = -99; L = await hit(a, 2, 1); const off = dmg(L, "a"); const g = G.gearAt(p, "hand"); g.data.binds.use_sneak = ["discord"]; G.saveGear(p, { part: "hand", typeId: "mcrpg:guitar" }, g.data); await run(9); a.guard = -99; const x = await go("use_sneak", 8); await run(3); a.guard = -99; const y = await go("use_sneak", 8);
  ok(near(beat, 4) && near(off, 2) && dmg(x, "a") > dmg(y, "a") * 1.4, `Metronome: a swing of 2 deals ${beat} on the beat, ${off} off it; Discord ${dmg(x, "a")} and ${dmg(y, "a")}`); }
// ---- Summoner
await scene("loyal_shield", "armor:hurt"); { const e = wolf(1, 0); e.hp = 16; a = addMob("a", 0, 2.5); await hurtBy(a, 6); ok(p.hp === 17 && e.hp === 13, `Loyal Shield: you lose 3 of 6 (${p.hp}), the wolf the other 3 (${e.hp})`); }
await scene("loyal_shield"); { const e = wolf(1, 0); e.hp = 16; a = addMob("a", 0, 2.5); await go("use", 5); await hurtBy(a, 6); const one = p.hp; await run(10); await hurtBy(a, 6); ok(one === 17 && p.hp === 11, `...on a staff: the next hit only (${one}, then ${p.hp})`); }
await scene("mend_pack"); { const e = wolf(1, 0), f = wolf(2, 0); e.hp = 3; f.hp = 4; await go("use", 5); ok(e.hp === 13 && f.hp === 14, `Mend the Pack: ${e.hp} and ${f.hp}`); }
await scene("sacrifice"); { const e = wolf(0, 3); e.hp = 16; a = addMob("a", 0, 5); C.setRes(p, "summoner", 80); L = await go(); ok(near(dmg(L, "a"), 14) && !e.isValid && !minionsOf(p).length, `Sacrifice: ${dmg(L, "a")}, and the wolf is gone`); }
await scene("sacrifice", "hit_mob"); { const e = wolf(0, 3); e.hp = 16; a = addMob("a", 0, 2.4, { max: 90 }); await hit(a, 1, 10); const kept = e.isValid; e.hp = 5; await hit(a, 1, 10); ok(kept && !e.isValid, "...on Hit a mob a healthy wolf stays, a dying one bursts"); }
await scene("thorn_leash"); { const e = wolf(1, 0); a = addMob("a", 0, 9, { max: 60 }); look(a); L = await go("use", 10); const h = a.hp; a.guard = -99; a.applyDamage(4, { cause: "entityAttack", damagingEntity: e }); await run(3); ok(fx(L, "a", "slowness")?.join() === "80,6" && near(h - a.hp, 5), `Thorn Leash: held, a bite of 4 deals ${h - a.hp}`); }
// ---- Necromancer
const risen = (x, z) => N.raise(p, "mcrpg:risen_zombie", { x, y: 64, z }, w.dim);
await scene("feast", "armor:kill", { hp: 10 }); { const e = risen(1, 0); e.hp = 5; await slay(); ok(p.hp === 11 && e.hp === 6, `Feast: you ${p.hp}, your risen ${e.hp}`); }
await scene("life_tap", "use"); C.setRes(p, "necromancer", 2); await go("use", 3); ok(p.hp === 16 && C.getRes(p) >= 5, `Life Tap: 2 hearts for 3 souls (${p.hp}, ${C.getRes(p).toFixed(1)})`); p.hp = 5; await go("use", 3); ok(p.hp === 5, "...not when it would nearly kill you");
await scene("life_tap", "hit_mob"); a = addMob("a", 0, 2.4, { max: 200 }); C.setRes(p, "necromancer", 0); for (let k = 0; k < 8; k++) { C.setRes(p, "necromancer", 0); await hit(a, 1, 20); } ok(p.hp >= 8 && p.hp <= 10, `...on Hit a mob it stops at half health (${p.hp})`);
await scene("dark_command"); { const e = risen(1, 0); a = addMob("a", 0, 18, { max: 60 }); look(a); L = await go("use", 10); const h = a.hp; a.guard = -99; a.applyDamage(4, { cause: "entityAttack", damagingEntity: e }); await run(3); ok(fx(L, e.name, "speed") && near(h - a.hp, 5), `Dark Command: they run at it, a hit of 4 deals ${h - a.hp}`); }
await scene("plague_touch"); a = addMob("a", 0, 3); b = addMob("b", 1.5, 4.5); c = addMob("c", 7, 9); L = await go("use", 10); const first = fx(L, "a", "poison")?.join(); t0 = w.log.length; a.guard = -99; a.applyDamage(99, { cause: "entityAttack", damagingEntity: p }); await run(5); L = w.log.slice(t0); ok(first === "120,1" && fx(L, "b", "poison")?.join() === "120,1" && !fx(L, "c", "poison"), "Plague Touch: Poison II, and it jumps when the mob dies");
await scene("soul_swap"); { const e = risen(0, 9); look(e); await go("use", 5); ok(near(p.location.z, 9, 0.6) && near(e.location.z, 0, 0.6), "Soul Swap: you trade places"); }

// ---- Every new skill on every trigger it can go on: no errors, and it never costs anything without doing something
const HAND = ["use", "use_sneak", "hit_mob", "hold"], BOW = ["draw", "draw_sneak", "arrow_hit"]; let runs = 0; const silent = [];
for (const id of NEW) {
  const d = reg.get(id), acts = [...(d.cls === "ranger" ? BOW : HAND.filter((x) => x !== "hold" || ["mage", "cleric", "bard", "summoner", "necromancer"].includes(d.cls))), ...(d.armor ? ["armor:hurt", "armor:land", "armor:kill", "armor:low_hp"] : [])];
  for (const act of acts) for (const crowd of [true, false]) {
    await scene(id, act, { hp: 12 }); if (d.cls === "summoner") wolf(1, 1).hp = 5; if (d.cls === "necromancer") risen(1, 1); if (d.cls === "rogue") { s.cp = 5; s.lastCombat = system.currentTick; } if (id === "call_hawk") addMob("hawk", 1, 0, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }).dp["mcrpg:owner"] = "me"; if (d.cls === "bard" && !d.song) s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }];
    a = crowd ? addMob("a", 0, 2.4, { max: 90 }) : undefined; await run(2); p.msgs.length = 0;
    const r = C.getRes(p); L = await go(act.replace("armor:", ""), 50, act === "hit_mob" || act === "arrow_hit" ? { mob: a } : /hurt|low/.test(act) ? { by: a, damage: 3 } : act.endsWith("land") ? { fell: 6 } : act.endsWith("kill") ? { loc: { x: 0, y: 64, z: 3 }, typeId: "minecraft:zombie" } : undefined);
    runs++; if (w.errors) { ok(false, `${id} on ${act}: error`); w.errors = 0; }
    const paid = r - C.getRes(p), did = L.some((l) => l[2] !== "removed") || s.eagle || (id === "soft_light" && act === "armor:land") || (a && H.__test.prey.has(a.id)) || (s.songs ?? []).length || w.log.length > t0;
    if (crowd && !did && !p.msgs.length && !(/fresh|~/.test(String(d.canCast)) || d.id === "life_tap")) silent.push(`${id} on ${act}`);
    if (p.hp < 11 && !/reckless_swing|life_tap/.test(id)) ok(false, `${id} on ${act} took hearts (${p.hp})`);
  }
}
ok(!silent.length, `${runs} casts on every trigger, with and without a mob: each one shows something ${silent}`);
if (warns) { ok(false, `${warns} warnings`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
