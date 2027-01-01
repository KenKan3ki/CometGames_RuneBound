// Every spell in the game has to pass this, each one on its own (John, Dec 25: "check if every current added spell works. you should
// make tests that they need to pass"). Run: sh run_node.sh t_spells.mjs [spell id]   (one id: only that one, with what happened)
//
//  files      its scroll has an item, a name, a 16 or 20 pixel picture, the same picture in the row beside the hotbar, and can be learned
//  page       it does what its Grimoire page says: the PAGE table below, or its own check in OWN
//  swing      it hurts as much right after your own hit (Minecraft protects a mob for half a second)
//  aim        looking level, at the feet, up or down a step, at a mob against a wall: same damage
//  moving     a mob that walks at you or sidesteps still gets hurt
//  again      it works a second time
//  range      a mob just inside the reach or area on its page is hit, one well outside isn't
//  friends    it never hurts your party, your own pets and minions
//  players    one outside your party takes what a mob takes, one in it or in creative takes nothing (engine/party.js)
//  strict     on every trigger and in awkward moments (the mob dies or vanishes, you leave, nobody is near) it asks nothing of Minecraft
//             that Minecraft would refuse: sounds, effects, damage causes, mobs and particles that don't exist, places that aren't numbers...
//  shown      you see or hear something within half a second
//  ends       it's over when its page says so
// It runs in a copy of the game's rules (runesim.mjs, strict.mjs), not in Minecraft: how it looks, sounds and feels isn't tested.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { ItemStack, addMob, addPlayer, hasSound, newWorld, problems, run, seen, system, world } from "./strict.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js");
const Taunt = await import("./s/engine/taunt.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), S = await import("./s/engine/summons.js"), N = await import("./s/engine/necro.js");
const { ICON_CODE } = await import("./s/engine/hud_icons.js"), H = await import("./s/engine/hunter.js"), M = await import("./s/engine/moments.js");
(await import("./s/engine/helper_hits.js")).__test.rest = true;   // 0.38.0: summons fight on their own in t_helpers.mjs
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const only = process.argv[2], all = reg.all().filter((d) => d.type === "spell" && (!only || d.id === only));
const LV = Object.fromEntries(reg.all().map((d) => [d.id, d.level])); for (const d of reg.all()) d.level = 1;
// The checks below read the numbers in the files. What a level does to them (engine/growth.js) is its own check: "grown".
const GR = await import("./s/engine/growth.js"), START = { ...GR.START }; for (const k in START) delete GR.START[k];
let lvl = 1;
const fails = []; let checks = 0; const ok = (c, id, m) => { checks++; if (!c) fails.push(`${id}: ${m}`); if (only) console.log(c ? "ok" : "FAIL", m); };

// ---- What each page promises. spell | health points a mob in front of you loses in all (2 = one heart; + = or more, your arrow hits too) | effect/ticks/level on you (me), the mob (a) or a helper
const PAGE = Object.fromEntries(`
adrenaline | 0 | me:speed/60/0
aegis | 0 | me:absorption/300/1 me:resistance/80/0
arcane_bolt | 5
arcane_shield | 0 | me:absorption/200/2
army_dead | 0
arrow_fence | 32 | a:slowness/40/2
ballad_courage | 0 | me:absorption/400/0
binding_light | 0 | a:slowness/50/6
blade_rush | 5
blessing | 0 | me:strength/400/0
blink | 0
blizzard | 16 | a:slowness/30/1
blood_bond | 0
blood_taste | 0
bloodlust | 0
bodyguard | 0 | me:resistance/200/0
bolster | 0 | spirit_wolf0:strength/200/1 spirit_wolf0:speed/200/1 spirit_wolf0:resistance/200/0
bone_crack | 3 | a:slowness/80/1 a:weakness/80/0
bone_shield | 0 | me:absorption/200/0
bone_spear | 6 | a:slowness/60/1
bone_storm | 20
brace | 0 | me:resistance/60/0
bull_rush | 5
call_hawk | 12
camouflage | 0 | me:invisibility/100/0 me:speed/100/1 a:blindness/40/0
cat_landing | 0 | me:invisibility/40/0
chain_hook | 8
chain_lightning | 6
challenge | 0 | me:resistance/160/1 a:weakness/160/0
cleave | 6.3
command | 0
consecrate | 16
convergence | 6 | spirit_wolf0:resistance/40/4
corpse_burst | 0
crater | 3
crescent_wave | 6
crippling_arrow | 6 | a:slowness/80/1
crossing_blades | 4
curse | 0 | a:weakness/160/0
cyclone_axe | 18
dark_command | 0 | risen_zombie0:speed/100/1
deaths_door | 0
discord | 6 | a:weakness/100/0 a:slowness/100/0
disengage | 0
dissonance | 3
divine_light | 8
double_axe | 8
dread | 0 | a:weakness/40/0
eagle_eye | 0
earth_spike | 7
earthshaker | 7
engage_leap | 3
escape_artist | 0 | a:blindness/60/0
eviscerate | 22
falling_star | 8
fan_of_knives | 4
feast | 0
fetch | 0
finale | 20 | me:strength/160/1 me:speed/160/1
finisher | 8.8
fireball | 8
firebolt | 6
flame_wave | 6
fresh_trail | 0
frost_armor | 0 | me:resistance/80/0 a:slowness/60/1
frost_nova | 4 | a:slowness/80/2
garrote | 12 | a:weakness/120/0
grace_note | 0 | me:jump_boost/80/1
grapple_bolt | 6.8
grave_chill | 2 | a:slowness/60/1
grave_hands | 0 | a:slowness/40/6
gravity_well | 0
ground_pound | 5 | a:slowness/60/1
ground_rip | 6
guard_spot | 0
guard_stance | 0 | me:resistance/60/1
guiding_hand | 0 | me:absorption/400/0
gust | 0
hamstring | 1 | a:slowness/30/6
headbutt | 3 | a:slowness/30/6 a:weakness/30/255
heavy_landing | 5
hew | 7
hook_chain | 0
hunters_rhythm | 0
ice_lance | 6
interpose | 0 | me:absorption/160/1
iron_skin | 0 | me:absorption/200/2 me:slowness/200/0
judgement | 6
last_guardian | 0
last_rampart | 0 | me:resistance/60/2
last_rites | 0
lasting_light | 0 | me:regeneration/160/1
leap_slam | 4 | a:slowness/40/1
life_tap | 0
lifelink | 0
low_blow | 0 | a:slowness/70/6 a:weakness/70/255
low_sweep | 3 | a:slowness/40/2
loyal_shield | 0
lullaby | 0 | a:slowness/100/6 a:weakness/100/255
lunge | 6.3
magic_missile | 6
magnet_slam | 6
mana_tap | 0
marked_prey | 6
mend | 0 | me:regeneration/80/0
mend_pack | 0
meteor | 12
metronome | 0
overbind | 0
pack_howl | 0 | spirit_wolf0:speed/200/1 me:strength/200/0
pack_hunt | 0 | hawk:strength/200/1 hawk:speed/200/1
pain_into_power | 0
parry | 0 | me:resistance/20/4
penance | 3
phase_step | 0 | me:invisibility/40/0
pickpocket | 0
piercing_shot | 7
plague_touch | 0 | a:poison/120/1
poisoned_blade | 0
pommel_strike | 2 | a:slowness/20/6 a:weakness/20/255
power_chord | 6
power_shot | 13
prayer | 0
purify | 0
quick_draw | 18
quick_stab | 2
quick_tempo | 0 | me:strength/50/1 a:weakness/50/1 me:strength/50/0 a:weakness/50/0
quickening | 0 | me:speed/300/0 me:haste/300/1
radiant_beam | 6
rain_of_arrows | 14.4
raise_champion | 0
raise_dead | 0
reckless_swing | 10
rend | 8
retaliate | 4
ricochet_shot | 6
riposte | 5
rising_slash | 5
rolling_landing | 0 | me:speed/60/1
rolling_quake | 9 | a:slowness/60/0
rough_landing | 4 | a:slowness/60/1
rune_sentinel | 0
sacrifice | 14
sanctuary | 16
sand_in_eyes | 0 | a:blindness/60/0 a:weakness/60/1 a:slowness/60/2
second_verse | 0
second_wind | 0 | me:regeneration/100/1
shadow_bolt | 6 | a:wither/60/1
shadow_chain | 4
shadow_strike | 4
shatter_pitch | 8
shield_bash | 3 | a:slowness/20/6 a:weakness/20/255
shield_wall | 0 | me:absorption/240/1 me:resistance/120/0
shieldbreaker | 8 | a:weakness/100/1
side_step | 0
skewer | 7
skydrop | 10
smite | 5
smoke_arrow | 5.2 | a:blindness/40/0 me:invisibility/25/0
smoke_screen | 0 | a:blindness/40/0 me:invisibility/25/0
snare_trap | 3+ | a:slowness/80/6
soft_light | 0
soft_perch | 0
song_of_haste | 0 | me:speed/50/0 me:haste/50/0 a:slowness/50/0
song_of_mending | 0 | a:weakness/50/0
song_of_road | 0 | me:speed/50/1 me:saturation/1/0
song_of_stone | 0 | me:resistance/50/0 a:slowness/50/1
song_of_thorns | 0
song_of_tides | 0 | me:conduit_power/60/0
song_of_valor | 0 | me:strength/50/0 a:weakness/50/0
soul_siphon | 4
soul_swap | 0
sour_note | 4 | a:weakness/60/0
spirit_bolt | 4
startle | 0
static_step | 4
steadfast | 0 | me:absorption/160/0
stone_golem | 0
summon_beetle | 0
summon_dragon | 0
summon_imp | 0
summon_manta | 0
summon_raven | 0
summon_sprite | 0
summon_spider | 0
summon_mammoth | 0
summon_wisp | 0
summon_wolf | 0
sunder | 5
swap_places | 0
thick_hide | 0 | me:resistance/160/0
thorn_guardian | 0
thorn_leash | 0 | a:slowness/80/6
throwing_axe | 10
throwing_knife | 4
trophy_roar | 0 | a:slowness/80/1 a:weakness/80/0
tumble | 0 | me:resistance/12/2
turn_undead | 0
twin_cut | 6
twin_spirits | 0
upheaval | 4
vanish | 0 | me:invisibility/160/0 a:blindness/60/0
venom_slash | 2 | a:poison/100/1
venom_tips | 0
volley | 10+
war_cry | 0 | a:weakness/120/0 me:strength/160/0
water_jet | 3
whirlwind | 6.3
wings_of_light | 0 | me:slow_falling/100/0
withering_field | 0 | a:wither/40/0 a:slowness/40/1
arcane_barrage | 20
assassinate | 26
axe_storm | 10
battle_focus | 0
blade_dance | 22.5 | me:speed/60/0
cleansing_wave | 6
consume_the_dead | 0
crescendo | 18
doom | 10
earthbind | 0 | a:slowness/60/6
elemental_surge | 0
executioners_cut | 8.75
explosive_bolt | 10+
felling_blow | 9
flurry | 15
ghost_step | 0
guardians_vow | 0 | me:resistance/30/1
halo | 0 | a:blindness/60/0 a:slowness/60/2
heartseeker | 13.2
hunting_ground | 0 | a:slowness/30/0
iron_will | 0 | me:absorption/160/2
knife_rain | 15+
lava_fissure | 20
marked_for_death | 0
martyr | 0
oath | 0 | me:slowness/240/0
open_wounds | 8
pillars_of_dawn | 10
puppet_dance | 0 | a:slowness/120/6 a:weakness/120/255
razor_bloom | 16
resurrection | 0
seismic_jump | 12
sky_volley | 10+
song_focus | 0
song_frost | 0 | a:slowness/30/0
sonic_boom | 10
soul_barrage | 24
soul_chain | 0
spell_mirror | 0
spirit_walk | 0 | me:invisibility/60/0 me:speed/60/2 me:resistance/60/4
stampede | 7
suppressing_fire | 40+
swan_song | 0
thousand_cuts | 0
thunder_orb | 6
tornado | 5
toxic_bloom | 10
undying_rage | 0
vengeful_roar | 0 | a:weakness/100/1
warpath | 0 | me:speed/200/1
anthem_of_heroes | 0 | me:strength/50/1 me:resistance/50/0
avenging_light | 0
blood_oath | 0
colossus | 0 | me:absorption/240/4 me:strength/240/1
comet_shower | 36+ | a:slowness/40/1
divine_shield | 0 | me:resistance/80/4 me:fire_resistance/80/0
elemental_storm | 24+
endless_fury | 4
heavens_gate | 40
last_word | 25
mountainfall | 20
night_falls | 10 | me:invisibility/40/0
night_of_the_dead | 0
one_shot | 20
perfect_poison | 24
plague_wind | 6 | a:weakness/160/0
reapers_due | 14
requiem | 8
sky_rush | 17.5
split_the_earth | 10 | a:slowness/60/1
symphony | 0
titans_grip | 12
twin_shadow | 0
unbroken | 0
void_rift | 14
wall_of_sound | 0
rally_banner | 0 | me:resistance/40/0
stone_bastion | 0
straw_decoy | 0
caltrops | 8 | a:slowness/30/1
net_shot | 0 | a:slowness/60/6 a:weakness/60/255
bear_trap | 11+ | a:slowness/60/6
wild_hunt | 60+ | a:slowness/30/0
holy_hammer | 10
beacon_of_hope | 0
frozen_tomb | 0 | a:slowness/80/6 a:weakness/80/255
sword_wall | 30 | a:slowness/30/1
rockslide | 15
bone_prison | 0 | a:slowness/60/6 a:weakness/60/255
bone_wall | 0
shard_burst | 3
rime_touch | 0 | a:slowness/40/6 a:weakness/40/255
mana_leech | 0
bell_ringer | 0 | a:slowness/30/6 a:weakness/30/255
rallying_blow | 0 | me:resistance/80/0
merciful_strike | 0
sunbrand | 0
drum_fill | 0 | me:speed/80/0
cymbal_crash | 0 | a:weakness/60/0
spirit_swarm | 4
pack_treat | 0
boars_tusk | 2
lucky_coin | 0
crows_call | 0
rebuke | 0
slipstream | 0 | me:speed/60/1
last_light | 0
cinderproof | 0 | me:fire_resistance/200/0
gillstone | 0 | me:water_breathing/600/0`.trim().split("\n").map((l) => { const [id, dmg, fx] = l.split("|").map((x) => x.trim()); return [id, { dmg: parseFloat(dmg) || 0, more: /\+$/.test(dmg), fx: (fx ?? "").split(" ").filter(Boolean) }]; }));

let w, p, s, t0, T0, cur;
const MOB = { max: 400, families: ["monster", "spider"] };
/** A fresh world: you with the spell's class and weapon, the spell on trigger `act`, and what the class needs (a minion, a hawk, a song, points, a kill). */
async function scene(id, act, { wall = 40, hp = 20, bare = false, party = true } = {}) {
  const d = cur = reg.get(id), cls = d.cls; if (w) w.dim.getEntities = () => [];   // a trap still waiting in the last world finds nobody in this one
  w = newWorld({ wall }); await run(1); p = addPlayer("me"); w.players = [p]; forget("me"); forget("friend");
  p.dp["mcrpg:party"] = party || undefined;
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl, xp: 0 } }); p.dp["mcrpg:started"] = true; p.hp = hp; p.inv[0] = new ItemStack(WEAPON[cls]); p.getVelocity = () => ({ x: 0, y: 0, z: 0 });
  s = st(p); s.lastCast = s.lastTech = -999; full(cls);
  if (act.startsWith("armor:")) { p.eq.Chest = new ItemStack("minecraft:iron_chestplate"); const g = G.gearAt(p, "chest"); g.data.binds[act.slice(6)] = [anywhere(id, act.slice(6))]; G.saveGear(p, { part: "chest", typeId: "minecraft:iron_chestplate" }, g.data); }
  else bind(act, id);
  if (bare) return d;
  if (cls === "summoner" && !d.minion && !/^summon_|golem|guardian|sentinel/.test(id)) S.summon(p, "mcrpg:spirit_wolf", { x: 2, y: 64, z: 0 });
  if (cls === "ranger") addMob("hawk", 1, -2, { type: "mcrpg:hawk", families: ["pet"], owner: "me" }).dp["mcrpg:owner"] = "me";
  if (cls === "bard" && !d.song) s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }];
  if (cls === "necromancer" || /kill|fresh/i.test(String(d.canCast))) { await kill(3, 6); if (cls === "necromancer" && !/raise|army/.test(id)) N.raise(p, "mcrpg:risen_zombie", { x: 2, y: 64, z: 0 }, w.dim); }
  full(cls); return d;
}
const bind = (act, id) => { const c = reg.get(id).cls, g = G.gearAt(p, "hand"); g.data.binds[act] = [anywhere(id, act)]; G.saveGear(p, { part: "hand", typeId: WEAPON[c] }, g.data); };
/** Fill the bar, and what a skill may wait for: 5 points, a third hit in a row. */
function full(cls, a) { p.dp["mcrpg:mana"] = 100; C.setRes(p, cls, cls === "summoner" ? 100 : 1e6); const now = system.currentTick; if (cls === "rogue") { s.cp = 5; s.lastCombat = now; } if (cls === "fighter") { s.combo = 3; s.comboAt = now; if (a) s.same = { id: a.id, n: 3, at: now }; }
  // 0.39.0: what these wait for: a hard hit on you, a poisoned mob, a bleeding mob
  if (/lastBlow/.test(String(cur.canCast))) s.taken = [{ at: now, n: 8 }];
  // 0.44.0: Frenzy, and songs on the instrument
  if (cur.id === "endless_fury") { s.frenzyUntil = now + 160; s.frenzyLen = 160; }
  if (cur.id === "symphony") { const g = G.gearAt(p, "hand"); if (!g.data.binds.use_sneak?.[0]) { g.data.size.slots = 3; g.data.binds.use_sneak = ["song_of_valor", "song_of_haste", "song_of_stone"]; G.saveGear(p, { part: "hand", typeId: WEAPON.bard }, g.data); } }
  if (a && cur.id === "toxic_bloom") a.addEffect("poison", 200, { amplifier: 0 });
  if (a && cur.id === "open_wounds") M.startBleed(a, 4, 100); }
const kill = async (x, z) => { addMob("corpse", x, z, { hp: 1 }).applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(3); };
const look = (e, h = 1.2) => { const d = [e.location.x - p.location.x, e.location.y + h - p.location.y - 1.6, e.location.z - p.location.z], n = Math.hypot(...d); p.look = { x: d[0] / n, y: d[1] / n, z: d[2] / n }; };
const main = (d) => (d.cls === "ranger" ? "draw" : "use");
const mobAt = (d, name, x, z, o = {}) => addMob(name, x, z, { ...MOB, look: /^(garrote|pickpocket|assassinate)$/.test(d.id) ? { x: 0, y: 0, z: 1 } : undefined, ...o });
const press = (d, ev) => { t0 = w.log.length; T0 = system.currentTick; castAction(p, main(d), ev); };
const lost = (log, who) => +log.filter((l) => l[1] === who && (l[2] === "dmg" || (l[2] === "sethp" && l[3] < 0))).reduce((t, l) => t + Math.abs(l[3]), 0).toFixed(2);
const near = (a, b, m = 0.3) => Math.abs(a - b) <= m;
const LONG = 290;   // (a Fighter in a scene is on the third hit in a row: +25%)
// longer than any skill that hurts

async function shot(d, how = "base", dist = 2.4) {
  await scene(d.id, main(d), how === "wall" ? { wall: dist + 0.6 } : {});
  const step = how === "up" ? 1 : how === "down" ? -1 : 0; if (step) w.ground = (x, z) => (z > 1.5 ? 64 + step : 64);
  const a = mobAt(d, "a", 0, dist); a.location = { ...a.location, y: 64 + step }; look(a, how === "feet" ? 0.1 : 1.2); if (how === "level") p.look = { x: 0, y: 0, z: 1 };
  await run(2); full(d.cls, a);
  if (how === "swing") { a.applyDamage(7, { cause: "entityAttack", damagingEntity: p }); if (d.cls !== "ranger") world.__hit({ damagingEntity: p, hitEntity: a }); await run(4); full(d.cls, a); }
  const hp = a.hp; press(d);
  if (how === "twice") { await run(d.id === "pommel_strike" ? 165 : 40); a.location = { x: p.location.x, y: 64, z: p.location.z + dist }; look(a); full(d.cls, a); castAction(p, main(d)); }
  const v = how === "walk" || how === "strafe"; let was = a.location; a.getVelocity = () => ({ x: a.location.x - was.x, y: 0, z: a.location.z - was.z });
  await run(LONG, () => { if (!v) return; const l = was = a.location, dx = p.location.x - l.x, dz = p.location.z - l.z, n = Math.hypot(dx, dz) || 1;
    if (how === "strafe") a.location = { ...l, x: l.x + (Math.floor((system.currentTick - T0) / 12) % 2 ? 0.1 : -0.1) }; else if (n > 1.2) a.location = { ...l, x: l.x + dx / n * 0.1, z: l.z + dz / n * 0.1 }; });
  return { lost: +(hp - a.hp).toFixed(2), log: w.log.slice(t0), a };
}
// ---- The ones that hurt nobody and give no effect (or do more than that): a check of their own
const res = () => C.getRes(p), kb = (L, who) => L.find((l) => l[1] === who && l[2] === "kb"), dist = (e) => Math.hypot(e.location.x - p.location.x, e.location.z - p.location.z);
const cast = async (d, ticks = 40, ev) => { press(d, ev); await run(ticks); return w.log.slice(t0); };
const set = async (id, o) => { const d = await scene(id, main(reg.get(id)), o); await run(2); return d; };
/** 0.66.0: shot at the sky, a trap or net comes down on the ground ahead (on John's PS5 the Bear Trap once showed no model). Its model, or undefined. */
const sky = async (id) => { const d = await set(id, { wall: 200 }); p.look = { x: 0, y: 0.87, z: 0.5 }; await cast(d, 36); const e = w.entities.find((x) => x.isValid && x.typeId === "mcrpg:fx_model"); return !!e && e.location.y === 64 && Math.abs(e.location.z - 12) < 2; };
const mark = async (id, o) => { const d = await set(id, o), a = mobAt(d, "a", 0, 2.4); look(a); return [d, a]; };
/** Your fall of 9 blocks right after the cast: 6 damage. How much health is missing after it. */
const fallAfter = async (id) => { const d = await set(id); await cast(d, 5); p.isOnGround = false; for (let y = 9; y > 0; y -= 1.5) { p.location = { ...p.location, y: 64 + y }; await run(1); } p.location = { ...p.location, y: 64 }; p.isOnGround = true; p.guard = -99; p.applyDamage(6, { cause: "fall" }); await run(12); return 20 - p.hp; };
/** What a bar gains from a skill that pays you back after a kill. */
const gain = async (id) => { const d = await set(id); C.setRes(p, d.cls, 10); p.dp["mcrpg:mana"] = 10; if (d.cls === "fighter") C.setRes(p, "fighter", 1); const r = res(); press(d); await run(1); const g = res() - r; await run(30); return g + (d.cost ?? 0); };
const summons = (id, type) => async () => { const d = await set(id); await cast(d, 60); const m = S.minionsOf(p); return [m.length === 1 && m[0].type === type && S.boundLocked(p) > 0, `calls a ${type} (${m.map((x) => x.type)}) and locks mana (${S.boundLocked(p)})`]; };
const heals = (id, n, ticks = 5) => async () => { const d = await set(id, { hp: 5 }); await cast(d, ticks); return [near(p.hp, 5 + n), `heals ${n} (${(p.hp - 5).toFixed(1)})`]; };
const pays = (id, n) => async () => { const g = await gain(id); return [near(g, n, 0.9), `gives ${n} back after a kill (${g.toFixed(1)})`]; };
const catches = (id) => async () => { const m = await fallAfter(id); return [m <= 0.01, `heals back a fall (${m} missing)`]; };
const OWN = {
  // 0.55.0
  shard_burst: async () => { const d = await set("shard_burst"), a = mobAt(d, "a", 0, 2.4); for (const [n, x, z] of [["b", 2, 3], ["c", -2, 3], ["e", 0, 5], ["f", 3, 4.5], ["g", 0, 9]]) mobAt(d, n, x, z); look(a); const L = await cast(d), n = ["b", "c", "e", "f"].filter((x) => near(lost(L, x), 3)).length; return [near(lost(L, "a"), 3) && n === 3 && !lost(L, "g"), `1.5 hearts to it and to 3 mobs within 4 blocks (${n})`]; },
  mana_leech: async () => { const [d] = await mark("mana_leech"); p.dp["mcrpg:mana"] = 10; const r = res(); press(d); await run(1); return [near(res() - r, 6, 0.9), `gives 6 mana (${(res() - r).toFixed(1)})`]; },
  merciful_strike: async () => { const [d] = await mark("merciful_strike"), f = addPlayer("friend", 3, 0); w.players = [p, f]; p.hp = 15; f.hp = 6; await cast(d); return [near(f.hp, 9) && p.hp === 15, `heals the most hurt of your party 1.5 hearts (${(f.hp - 6) / 2})`]; },
  sunbrand: async () => { const [d] = await mark("sunbrand"), L = await cast(d); const u = await set("sunbrand"), z = mobAt(u, "z", 0, 2.4, { families: ["monster", "undead", "zombie"] }); look(z); const M2 = await cast(u); return [L.some((l) => l[1] === "a" && l[2] === "fire") && !lost(L, "a") && near(lost(M2, "z"), 4), `burns it, and 2 hearts to undead (${lost(M2, "z") / 2})`]; },
  pack_treat: async () => { const [d] = await mark("pack_treat"), m = S.minionsOf(p)[0].entity; m.hp = 3; await cast(d); return [near(m.hp, 7), `your minion heals 2 hearts (${(m.hp - 3) / 2})`]; },
  boars_tusk: async () => { const [d] = await mark("boars_tusk"), k = kb(await cast(d), "a"); return [k?.[5] > 1, `tosses it up (${k?.[5]})`]; },
  lucky_coin: async () => { const rnd = Math.random, out = []; for (const x of [0.1, 0.9]) { const [d] = await mark("lucky_coin"); s.cp = 1; Math.random = () => x; const L = await cast(d); Math.random = rnd; out.push([lost(L, "a"), s.cp]); } return [near(out[0][0], 6) && out[0][1] === 1 && out[1][0] === 0 && out[1][1] === 3, `heads 3 hearts, tails 2 points (${JSON.stringify(out)})`]; },
  crows_call: async () => { const [d] = await mark("crows_call"), L = await cast(d); return [L.some((l) => /risen/.test(l[1]) && l[3] === "speed") && lost(L, "a") > 0, "your risen go for the mob you hit"]; },
  rebuke: async () => { const d = await set("rebuke"); mobAt(d, "a", 0, 2); mobAt(d, "b", -2, 0); mobAt(d, "c", 0, 5); const L = await cast(d); return [kb(L, "a")?.[4] > 1 && kb(L, "b")?.[3] < -1 && !kb(L, "c"), "throws back every mob within 3 blocks"]; },
  last_light: heals("last_light", 8),
  blink: async () => { let d = await set("blink"); p.look = { x: 0, y: 0, z: 1 }; await cast(d); const far = p.location.z; d = await set("blink", { wall: 6 }); p.look = { x: 0, y: 0, z: 1 }; await cast(d); return [far > 9 && far <= 10.5 && p.location.z > 3 && p.location.z < 6, `${far.toFixed(1)} blocks, and stops before a wall 6 blocks away (${p.location.z.toFixed(1)})`]; },
  gust: async () => { const [d] = await mark("gust"), L = await cast(d), k = kb(L, "a"); return [k?.[4] > 1 && k[5] > 0.5, `throws the mob back and up (${k?.slice(3)})`]; },
  startle: async () => { const [d] = await mark("startle"), k = kb(await cast(d), "a"); return [k?.[4] > 1, "throws mobs back"]; },
  hook_chain: async () => { const d = await set("hook_chain"), a = mobAt(d, "a", 0, 10); look(a); const k = kb(await cast(d), "a"); return [k?.[4] < -1, "drags the mob to you"]; },
  gravity_well: async () => { const d = await set("gravity_well"), a = mobAt(d, "a", 0, 9); mobAt(d, "b", 4, 11); look(a, 0.2); const L = await cast(d, 60), k = L.filter((l) => l[1] === "b" && l[2] === "kb"); return [k.length > 5 && k[0][3] < 0, `pulls for 2 seconds (${k.length} tugs)`]; },
  disengage: async () => { const d = await set("disengage"), k = kb(await cast(d), "me"); return [k?.[4] < -1.5 && k[5] > 0.3, "you leap back"]; },
  side_step: async () => { const [d, a] = await mark("side_step"), k = kb(await cast(d, 20), "me"), h = a.hp; a.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(15); return [!!k && near(h - a.hp, 7), `a step, then your next hit of 5 does ${(h - a.hp).toFixed(1)}`]; },
  turn_undead: async () => { const d = await set("turn_undead"); mobAt(d, "a", 0, 4, { families: ["monster", "undead", "zombie"] }); const L = await cast(d); return [near(lost(L, "a"), 8) && kb(L, "a")?.[4] > 0.5 && L.some((l) => l[1] === "a" && l[3] === "weakness" && l[4] === 100), `4 hearts to undead (${lost(L, "a") / 2})`]; },
  corpse_burst: async () => { const d = await set("corpse_burst"); mobAt(d, "a", 3, 7.5); const L = await cast(d); return [near(lost(L, "a"), 6) && kb(L, "a"), `3 hearts around the body (${lost(L, "a") / 2})`]; },
  blood_taste: heals("blood_taste", 2), prayer: heals("prayer", 6), mend: heals("mend", 8), second_wind: heals("second_wind", 8), last_rampart: heals("last_rampart", 8), guiding_hand: heals("guiding_hand", 8), soul_siphon: async () => { const [d] = await mark("soul_siphon"); p.hp = 5; await cast(d); return [near(p.hp, 9), `heals as much as it dealt (${p.hp - 5})`]; },
  feast: heals("feast", 1), deaths_door: heals("deaths_door", 8), divine_light: async () => { const d = await set("divine_light", { hp: 5 }); p.look = { x: 0, y: -0.9, z: 0.43 }; await cast(d, 40); return [near(p.hp, 15), `heals 5 hearts (${(p.hp - 5) / 2})`]; },
  sanctuary: async () => { const d = await set("sanctuary", { hp: 5 }); p.look = { x: 0, y: -0.9, z: 0.43 }; await cast(d, 200); return [near(p.hp, 13), `heals half a heart a second, 8 times (${(p.hp - 5)})`]; },
  purify: async () => { const d = await set("purify", { hp: 5 }); for (const k of ["poison", "wither", "weakness"]) p.addEffect(k, 400); await cast(d); return [near(p.hp, 7) && !p.getEffect("poison") && !p.getEffect("wither") && !p.getEffect("weakness"), "no bad effects left, 1 heart healed"]; },
  blood_bond: async () => { const d = await set("blood_bond"), m = S.minionsOf(p)[0].entity; m.hp = 5; await cast(d); return [near(m.hp, 9), `your minion heals 2 hearts (${m.hp - 5})`]; },
  mend_pack: async () => { const d = await set("mend_pack"), m = S.minionsOf(p)[0].entity; m.hp = 3; await cast(d); return [near(m.hp, 13), `your minion heals 5 hearts (${m.hp - 3})`]; },
  bolster: async () => { const d = await set("bolster"), m = S.minionsOf(p)[0].entity; m.hp = 3; await cast(d); return [near(m.hp, 9), `your minion heals 3 hearts (${m.hp - 3})`]; },
  adrenaline: pays("adrenaline", 1), mana_tap: pays("mana_tap", 8), hunters_rhythm: pays("hunters_rhythm", 10), fresh_trail: pays("fresh_trail", 15), last_rites: pays("last_rites", 5.5),
  life_tap: async () => { const d = await set("life_tap"); C.setRes(p, "necromancer", 1); await cast(d); return [near(p.hp, 16) && near(res(), 4, 0.5), `2 hearts for 3 souls (${20 - p.hp}, ${res() - 1})`]; },
  soft_light: catches("soft_light"), grace_note: catches("grace_note"), rolling_landing: catches("rolling_landing"), cat_landing: catches("cat_landing"), soft_perch: catches("soft_perch"),
  soul_swap: async () => { const d = await set("soul_swap"), m = N.risenOf(p)[0].entity; m.location = { x: 0, y: 64, z: 12 }; look(m); await cast(d); return [p.location.z > 10 && m.location.z < 2, "you and your risen change places"]; },
  swap_places: async () => { const d = await set("swap_places"), m = S.minionsOf(p)[0].entity; m.location = { x: 0, y: 64, z: 12 }; look(m); await cast(d); return [p.location.z > 10 && m.location.z < 2, "you and your minion change places"]; },
  guard_spot: async () => { const d = await set("guard_spot"); p.look = { x: 0, y: -0.2, z: 0.98 }; await cast(d); return [Object.keys(S.minionsOf(p)[0].entity.dp).some((k) => /post|guard/.test(k)) || p.msgs.some((m) => /guard this spot/.test(m)), "your minions guard the spot"]; },
  command: async () => { const [d, a] = await mark("command"); a.location = { x: 0, y: 64, z: 14 }; look(a); const L = await cast(d); return [L.some((l) => /wolf/.test(l[1]) && l[3] === "speed") && lost(L, "a") > 0, "your minions go for the mob you look at"]; },
  dark_command: async () => { const [d, a] = await mark("dark_command"); a.location = { x: 0, y: 64, z: 14 }; look(a); const L = await cast(d); return [L.some((l) => /risen/.test(l[1]) && l[3] === "speed") && lost(L, "a") > 0, "your risen go for the mob you look at"]; },
  fetch: async () => { const d = await set("fetch"), i = addMob("item", 5, 9, { type: "minecraft:item", families: [] }); const L = await cast(d); return [dist(i) < 2 || L.some((l) => l[1] === "item" && l[2] === "tp"), "items come to you"]; },
  pickpocket: async () => { const [d] = await mark("pickpocket"), L = await cast(d); return [L.some((l) => l[2] === "item"), "loot from a mob's back"]; },
  eagle_eye: async () => { const d = await set("eagle_eye"); await cast(d); return [!!s.eagle, "the next arrows are ready"]; },
  venom_tips: async () => { const [d, a] = await mark("venom_tips"); await cast(d, 60); a.fx = {}; a.guard = -99; t0 = w.log.length; a.applyDamage(3, { cause: "projectile", damagingEntity: p }); await run(3); return [a.getEffect("poison")?.amplifier === 1, "the next arrow poisons"]; },
  poisoned_blade: async () => { const [d, a] = await mark("poisoned_blade"); await cast(d); world.__hit({ damagingEntity: p, hitEntity: a }); await run(3); return [!!a.getEffect("poison"), "the next hit poisons"]; },
  bloodlust: async () => { const [d, a] = await mark("bloodlust"); await cast(d); p.hp = 10; a.applyDamage(10, { cause: "entityAttack", damagingEntity: p }); await run(5); return [near(p.hp, 11, 0.1), `a hit of 10 heals ${(p.hp - 10).toFixed(1)}`]; },
  metronome: async () => { const [d, a] = await mark("metronome"); s.songs = []; await cast(d, 20); const h = a.hp; let best = 0; for (let k = 0; k < 40; k++) { await run(1); if (k % 11 === 0) { const q = a.hp; a.applyDamage(2, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(2); best = Math.max(best, q - a.hp); } } return [best >= 3.9, `a swing of 2 on the beat does ${best.toFixed(1)}`]; },
  second_verse: async () => { const d = await set("second_verse"); C.setRes(p, "bard", 50); await cast(d, 150); return [res() >= 30, `songs use nothing (${res().toFixed(0)} of 30 left after 7 seconds)`]; },
  quick_tempo: async () => { const d = await set("quick_tempo"), L = await cast(d, 60); return [L.some((l) => l[1] === "me" && l[3] === "strength" && l[5] === 1), "the song you play is one level stronger"]; },
  song_of_mending: async () => { const d = await set("song_of_mending", { hp: 5 }); await cast(d, 105); return [p.hp >= 9 && p.hp <= 12, `half a heart a second (${p.hp - 5} in 5 seconds)`]; },
  song_of_thorns: async () => { const [d, a] = await mark("song_of_thorns"); await cast(d, 25); const h = a.hp; p.applyDamage(2, { cause: "entityAttack", damagingEntity: a }); await run(5); return [near(h - a.hp, 2), `what hits you loses a heart (${(h - a.hp) / 2})`]; },
  pain_into_power: async () => { const [d, a] = await mark("pain_into_power"); C.setRes(p, "barbarian", 20); await cast(d, 3); const r = res(); p.applyDamage(2, { cause: "entityAttack", damagingEntity: a }); await run(3); return [res() - r >= 4.5, `a hit gives ${(res() - r).toFixed(1)} Rage`]; },
  loyal_shield: async () => { const [d, a] = await mark("loyal_shield"), m = S.minionsOf(p)[0].entity, h = m.hp; await cast(d, 5); p.applyDamage(8, { cause: "entityAttack", damagingEntity: a }); await run(5); return [near(p.hp, 16) && m.hp < h, `half of a hit of 8 goes to your minion (you ${p.hp})`]; },
  lifelink: async () => { const d = await set("lifelink", { hp: 4 }); await cast(d, 5); bind("use_sneak", "mend"); full("cleric"); s.lastCast = -999; castAction(p, "use_sneak"); await run(5); return [near(p.hp, 14, 0.5), `alone, Mend heals 25% more (${p.hp - 4})`]; },
  parry: async () => { const [d, a] = await mark("parry"); await cast(d, 5); const r = res(); p.applyDamage(6, { cause: "entityAttack", damagingEntity: a }); await run(4); return [p.hp === 20, "the next hit does nothing"]; },
  bodyguard: async () => { const [d, a] = await mark("bodyguard"), f = addPlayer("friend", 3, 0); w.players = [p, f]; await cast(d, 5); f.applyDamage(8, { cause: "entityAttack", damagingEntity: a }); await run(5); return [near(f.hp, 16) && near(p.hp, 16), `half of a hit of 8 lands on you (them ${f.hp}, you ${p.hp})`]; },
  overbind: async () => { const d = await set("overbind"); C.setRes(p, "summoner", 30); await cast(d, 3); const up = res(); return [near(up, 50, 5), `40 more mana at once (${up})`]; },
  twin_spirits: async () => { const d = await set("twin_spirits"); await cast(d, 20); const two = S.minionsOf(p).length; await run(260); return [two === 2 && S.minionsOf(p).length === 1, `a second wolf (${two}), gone after 12 seconds (${S.minionsOf(p).length})`]; },
  last_guardian: async () => { const d = await set("last_guardian"); await cast(d, 20); const n = S.minionsOf(p).filter((m) => /golem/.test(m.type)).length; await run(220); return [n === 1 && !S.minionsOf(p).some((m) => /golem/.test(m.type)), "a golem for 10 seconds"]; },
  raise_dead: async () => { const d = await set("raise_dead"); await cast(d); return [N.risenOf(p).length === 1, `raises the last mob you killed (${N.risenOf(p).length})`]; },
  raise_champion: async () => { const d = await set("raise_champion"); await cast(d); return [N.risenOf(p).length === 1, "raises a champion"]; },
  army_dead: async () => { const d = await set("army_dead"); await cast(d, 60); const one = N.risenOf(p).length; const e = await scene("army_dead", "use", { bare: true }); await cast(e, 60); return [one >= 1 && N.risenOf(p).length === 2, `raises the dead around you (${one}), or 2 zombies (${N.risenOf(p).length})`]; },
  summon_wolf: summons("summon_wolf", "mcrpg:spirit_wolf"),
  // what each of these does: t_helpers.mjs
  summon_spider: summons("summon_spider", "mcrpg:spindle_spider"), summon_raven: summons("summon_raven", "mcrpg:storm_raven"), summon_beetle: summons("summon_beetle", "mcrpg:crystal_beetle"), summon_manta: summons("summon_manta", "mcrpg:sky_manta"), summon_mammoth: summons("summon_mammoth", "mcrpg:frost_mammoth"), summon_dragon: summons("summon_dragon", "mcrpg:spirit_dragon"),
  summon_wisp: summons("summon_wisp", "mcrpg:wisp"), stone_golem: summons("stone_golem", "mcrpg:stone_golem"), summon_imp: summons("summon_imp", "mcrpg:ember_imp"), summon_sprite: summons("summon_sprite", "mcrpg:frost_sprite"), thorn_guardian: summons("thorn_guardian", "mcrpg:thorn_guardian"), rune_sentinel: summons("rune_sentinel", "mcrpg:rune_sentinel"),
  wings_of_light: async () => { const d = await set("wings_of_light"), k = kb(await cast(d), "me"); return [k?.[5] > 1, "you rise"]; },
  tumble: async () => { const d = await set("tumble"), k = kb(await cast(d), "me"); return [Math.hypot(k?.[3] ?? 0, k?.[4] ?? 0) > 1, "you roll"]; },
  phase_step: async () => { const [d] = await mark("phase_step"); await cast(d); return [dist({ location: { x: 0, z: 2.4 } }) > 7, `away from the mob (${dist({ location: { x: 0, z: 2.4 } }).toFixed(1)} blocks)`]; },
  escape_artist: async () => { const [d] = await mark("escape_artist"); p.addEffect("slowness", 400); await cast(d); return [dist({ location: { x: 0, z: 2.4 } }) > 8 && !p.getEffect("slowness"), "far away, nothing slows you"]; },
  dread: async () => { const [d] = await mark("dread"), k = (await cast(d, 100)).filter((l) => l[1] === "a" && l[2] === "kb"); return [k.length >= 7, `drives mobs back again and again (${k.length})`]; },
  interpose: async () => { const d = await set("interpose"), f = addPlayer("friend", 0, 9); w.players = [p, f]; look(f); const L = await cast(d); return [!!kb(L, "me") && L.some((l) => l[1] === "friend" && l[3] === "absorption"), "you leap at a friend, and both get a shield"]; },
  // ---- 0.39.0
  spell_mirror: async () => { const d = await set("spell_mirror"), a = mobAt(d, "a", 0, 11); await cast(d, 3); const e = w.dim.spawnEntity("minecraft:arrow", { x: 0, y: 65.2, z: 9.5 }), q = e.getComponent("minecraft:projectile"), h = a.hp; q.owner = a; q.shoot({ x: 0, y: 0, z: -1.2 }); await run(30); return [p.hp === 20 && a.hp < h, `an arrow flies back to its archer (you lose ${20 - p.hp}, it loses ${h - a.hp})`]; },
  elemental_surge: async () => { const go = async (on) => { const [d, a] = await mark("elemental_surge"); if (on) await cast(d, 5); s.lastCast = -999; bind("use_sneak", "ice_lance"); castAction(p, "use_sneak"); await run(40 - (system.currentTick % 20)); a.guard = -99; s.lastCast = -999; bind("use_sneak", "firebolt"); const h = a.hp; full("mage"); p.dp["mcrpg:mana"] = 30; castAction(p, "use_sneak"); await run(30); return [h - a.hp, p.dp["mcrpg:mana"]]; }, x = await go(false), y = await go(true); return [y[0] > x[0] + 1 && near(y[1] - x[1], 5, 0.5), `a reaction takes ${y[0]} in place of ${x[0]}, and gives mana back (${(y[1] - x[1]).toFixed(1)})`]; },
  tornado: async () => { const [d, a] = await mark("tornado"), g = a.getComponent.bind(a); a.getComponent = (n) => (n === "minecraft:onfire" ? {} : g(n)); const L = await cast(d, 130); return [near(lost(L, "a"), 9, 1.1) && L.filter((l) => l[1] === "a" && l[2] === "kb").length > 15, `with a burning mob: 1 heart a second (${lost(L, "a") / 2} in 5 seconds), and it's lifted`]; },
  iron_will: async () => { const d = await set("iron_will"); p.addEffect("slowness", 400); p.addEffect("weakness", 400); await cast(d); return [!p.getEffect("slowness") && !p.getEffect("weakness"), "Slowness and Weakness end"]; },
  executioners_cut: async () => { const [d, a] = await mark("executioners_cut"); a.hp = 80; const L = await cast(d); return [near(lost(L, "a"), 26.25), `a mob under a quarter of its health loses 13.1 hearts (${lost(L, "a") / 2})`]; },
  battle_focus: async () => { const cost = async (on) => { const [d] = await mark("battle_focus"); if (on) await cast(d, 5); s.lastTech = s.lastCast = -999; bind("use_sneak", "flurry"); full("fighter"); const r = res(); castAction(p, "use_sneak"); return r - res(); }, x = await cost(false), y = await cost(true); return [near(x - y, 1, 0.05), `Flurry costs ${y.toFixed(1)} in place of ${x.toFixed(1)}`]; },
  thousand_cuts: async () => { const [d, a] = await mark("thousand_cuts"), h = a.hp; await cast(d, 5); for (let k = 0; k < 4; k++) { a.applyDamage(10, { cause: "entityAttack", damagingEntity: p }); await run(12); } await run(60); return [near(h - a.hp, 52, 0.6), `40 health taken in 5 seconds, then ${(h - a.hp - 40).toFixed(1)} more`]; },
  undying_rage: async () => { const d = await set("undying_rage", { hp: 5 }); C.setRes(p, "barbarian", 0); await cast(d, 5); const on = C.inFrenzy(p), e = await set("undying_rage"); C.setRes(p, "barbarian", 0); await cast(e, 5); return [on && !C.inFrenzy(p), "Frenzy starts at 2.5 hearts, not at full health"]; },
  felling_blow: async () => { const [d, a] = await mark("felling_blow"); a.hp = 110; await cast(d); const [e, b] = await mark("felling_blow"); b.typeId = "minecraft:warden"; b.hp = 110; await cast(e); return [a.dead && near(b.hp, 101), `a mob under 30% dies, a warden loses 4.5 hearts (${(110 - b.hp) / 2})`]; },
  seismic_jump: async () => { const [d] = await mark("seismic_jump"), k = (await cast(d, 80)).filter((l) => l[1] === "me" && l[2] === "kb"); return [k.length === 3, `three hops (${k.length})`]; },
  open_wounds: async () => { const [d, a] = await mark("open_wounds"); M.startBleed(a, 5, 100); await cast(d); return [M.bleedLeft(a) === 0, "it no longer bleeds"]; },
  warpath: async () => { const [d, a] = await mark("warpath"); await cast(d, 3); for (let k = 0; k < 4; k++) { a.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(12); } const left = s.warpath - T0; return [near(left, 240, 3) && near(p.getEffect("speed")?.until - T0, 240, 4), `four hits add 2 seconds (${left / 20} seconds in all)`]; },
  oath: async () => { const go = async (on) => { const [d, a] = await mark("oath"); if (on) await cast(d, 5); C.setRes(p, "vanguard", 10); const r = res(); p.guard = -99; p.applyDamage(4, { cause: "entityAttack", damagingEntity: a }); await run(1); return res() - r; }, x = await go(false), y = await go(true); return [near(y / x, 2, 0.25), `a hit gives ${y.toFixed(1)} Resolve in place of ${x.toFixed(1)}`]; },
  vengeful_roar: async () => { const [d] = await mark("vengeful_roar"); s.taken = [{ at: system.currentTick, n: 8 }]; const k = kb(await cast(d), "a"), [e] = await mark("vengeful_roar"); s.taken = [{ at: system.currentTick, n: 3 }]; const L = await cast(e); return [k?.[4] > 1 && !kb(L, "a"), "throws mobs back after a hit of 4 hearts, not after one of 1.5"]; },
  stampede: async () => { const d = await set("stampede", { wall: 5 }), a = mobAt(d, "a", 0, 4.2); look(a); const L = await cast(d, 60), e = await set("stampede"), b = mobAt(e, "a", 0, 3); look(b); const M2 = await cast(e, 60); return [near(lost(L, "a"), 13) && M2.filter((l) => l[1] === "a" && l[2] === "kb").length >= 3, `3 hearts more against a wall (${lost(L, "a") / 2}), and mobs are carried along`]; },
  guardians_vow: async () => { const [d] = await mark("guardians_vow"), f = addPlayer("friend", 3, 0); w.players = [p, f]; const L = await cast(d, 210); return [L.filter((l) => l[1] === "friend" && l[3] === "resistance" && l[5] === 1).length >= 9, "a friend near you gets Resistance II for 10 seconds"]; },
  toxic_bloom: async () => { const [d] = await mark("toxic_bloom"); full("rogue"); s.cp = 3; const L = await cast(d); return [lost(L, "a") === 0 && s.cp === 3, "a mob without poison isn't hit, and your points stay"]; },
  marked_for_death: async () => { const go = async (on) => { const [d, a] = await mark("marked_for_death"); if (on) await cast(d, 5); const h = a.hp; a.applyDamage(6, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(12); return h - a.hp; }, x = await go(false), y = await go(true); return [y > x + 1, `a hit from the front takes ${y} in place of ${x}`]; },
  ghost_step: async () => { const [d, a] = await mark("ghost_step"), got = []; await cast(d, 3); for (let k = 0; k < 4; k++) { const h = p.hp; p.applyDamage(3, { cause: "entityAttack", damagingEntity: a }); await run(12); got.push(h - p.hp); } return [got.join() === "0,3,0,3", `hits of 3 take ${got.join(", ")}`]; },
  assassinate: async () => { const [d, a] = await mark("assassinate"); a.look = { x: 0, y: 0, z: -1 }; const L = await cast(d); return [lost(L, "a") === 0 && s.cp === 5, "not on a mob that sees you, and your points stay"]; },
  heartseeker: async () => { const d = await set("heartseeker", { wall: 60 }), a = mobAt(d, "a", 0, 26); look(a); const L = await cast(d); return [near(lost(L, "a"), 19.2, 0.5), `from 26 blocks: 3 hearts more (${lost(L, "a") / 2})`]; },
  hunting_ground: async () => { const [d, a] = await mark("hunting_ground"); await cast(d, 5); const h = a.hp, e = w.dim.spawnEntity("minecraft:arrow", { x: 0, y: 65.2, z: 0.7 }), q = e.getComponent("minecraft:projectile"); a.guard = -99; q.owner = p; q.shoot({ x: 0, y: 0, z: 2 }); await run(5); return [near(h - a.hp, 5), `an arrow of 4 does ${h - a.hp}`]; },
  swan_song: async () => { const d = await set("swan_song", { hp: 5 }), f = addPlayer("friend", 3, 0); f.hp = 5; w.players = [p, f]; await cast(d, 5); return [near(p.hp, 11) && near(f.hp, 11) && !s.songs.length, `3 hearts for you and a friend (${p.hp - 5}, ${f.hp - 5}), and the songs stop`]; },
  song_focus: async () => { const go = async (on, friend) => { const [d, a] = await mark("song_focus"); if (friend) w.players = [p, addPlayer("friend", 3, 0)]; else w.players = [p]; if (on) await cast(d, 25); s.songs = []; C.setRes(p, "bard", 20); const r = res(); a.guard = -99; a.applyDamage(10, { cause: "entityAttack", damagingEntity: p }); await run(1); return res() - r; }, x = await go(false), y = await go(true), z = await go(true, true); return [near(y / x, 2, 0.15) && near(z / x, 1.25, 0.1), `a hit gives ${y.toFixed(1)} alone and ${z.toFixed(1)} with a friend, in place of ${x.toFixed(1)}`]; },
  sonic_boom: async () => { const d = await set("sonic_boom", { wall: 5 }), a = mobAt(d, "a", 0, 9); look(a); const L = await cast(d); return [near(lost(L, "a"), 10), `through a wall (${lost(L, "a") / 2} hearts)`]; },
  puppet_dance: async () => { const [d] = await mark("puppet_dance"), n = (await cast(d, 125)).filter((l) => l[1] === "a" && l[2] === "tp").length, [e, b] = await mark("puppet_dance"); b.typeId = "minecraft:wither"; const L = await cast(e); return [n >= 55 && !L.some((l) => l[1] === "a" && l[2] === "tp"), `spins for 6 seconds (${n} turns), a Wither doesn't`]; },
  song_frost: async () => { const [d] = await mark("song_frost"), L = await cast(d, 125); return [near(lost(L, "a"), 3.5, 0.6), `half a heart every 2 seconds (${lost(L, "a") / 2} hearts in 6)`]; },
  cleansing_wave: async () => { const d = await set("cleansing_wave", { hp: 5 }), f = addPlayer("friend", 6, 0); f.hp = 5; w.players = [p, f]; await cast(d); return [near(p.hp, 11) && near(f.hp, 11), `3 hearts for you and a friend (${p.hp - 5}, ${f.hp - 5})`]; },
  martyr: async () => { const d = await set("martyr"), f = addPlayer("friend", 3, 0); f.hp = 4; w.players = [p, f]; await cast(d); const a = [p.hp, f.hp], e = await set("martyr"); C.setRes(p, "cleric", 10); await cast(e, 2); return [a[0] === 12 && near(a[1], 16) && near(res(), 50, 2.1), `4 hearts for a friend's 6 (${20 - a[0]}, ${a[1] - 4}), or 40 Faith (${(res() - 10).toFixed(0)})`]; },
  halo: async () => { const [d] = await mark("halo"); p.hp = 10; s.taken = [{ at: system.currentTick, n: 8 }]; await cast(d, 5); return [near(p.hp, 14), `half of a hit of 8 comes back (${p.hp - 10})`]; },
  resurrection: async () => { const d = await set("resurrection"), f = addPlayer("friend", 4, 5); w.players = [p, f]; f.applyDamage(99, { cause: "fall" }); await run(5); await cast(d, 5); const g = addPlayer("friend", 200, 200); w.players = [p, g]; world.__emit("playerSpawn", { player: g, initialSpawn: false }); await run(10); return [Math.hypot(g.location.x - 4, g.location.z - 5) < 1 && near(g.hp, 10), `a player who died comes back where they fell (${g.location.x}, ${g.location.z}) with half their health (${g.hp})`]; },
  soul_chain: async () => { const [d, a] = await mark("soul_chain"), b = mobAt(d, "b", 2, 4), c = mobAt(d, "c", -2, 5); await cast(d, 5); const h = b.hp, i = c.hp; a.applyDamage(10, { cause: "entityAttack", damagingEntity: p }); await run(5); return [near(h - b.hp, 3) && near(i - c.hp, 3), `10 damage to one takes 3 from the others (${h - b.hp}, ${i - c.hp})`]; },
  doom: async () => { const [d, a] = await mark("doom"), h = a.hp; await cast(d, 20); a.applyDamage(20, { cause: "entityAttack", damagingEntity: p }); await run(110); return [near(h - a.hp, 38), `20 health taken meanwhile: 5 hearts and 8 health more (${h - a.hp - 20})`]; },
  consume_the_dead: async () => { const d = await set("consume_the_dead", { hp: 5 }), n = N.risenOf(p).length; C.setRes(p, "necromancer", 1); await cast(d); return [n === 1 && !N.risenOf(p).length && near(p.hp, 11) && near(res(), 3, 0.5), `one risen gives 3 hearts and 2 souls (${(p.hp - 5) / 2}, ${(res() - 1).toFixed(1)})`]; },
  // ---- 0.44.0
  comet_shower: async () => { const d = await set("comet_shower"), a = mobAt(d, "a", 0, 12); look(a, 0.1); const n = (await cast(d, 110)).filter((l) => l[1] === "a" && l[2] === "dmg"); return [n.length >= 6 && n[n.length - 1][0] - n[0][0] > 55, `comets over 4 seconds (${n.length} on one mob, ${((n[n.length - 1]?.[0] - n[0]?.[0]) / 20).toFixed(1)} seconds apart)`]; },
  void_rift: async () => { const d = await set("void_rift"), a = mobAt(d, "a", 0, 9), b = mobAt(d, "b", 5, 11); look(a, 0.2); const L = await cast(d, 100), k = L.filter((l) => l[1] === "b" && l[2] === "kb"); return [k.length >= 12 && k[0][3] < 0 && lost(L, "a") === 14 && lost(L, "b") === 0, `drags a mob 5 blocks off (${k.length} tugs), and 7 hearts only within 4 blocks`]; },
  elemental_storm: async () => { const [d] = await mark("elemental_storm"), L = await cast(d, 180), n = lost(L, "a"); return [n >= 30, `the four elements react: ${n / 2} hearts, 12 without`]; },
  sky_rush: async () => { const [d] = await mark("sky_rush"), L = await cast(d, 40), up = (who) => L.find((l) => l[1] === who && l[2] === "kb")?.[5] ?? 0; p.hp = 20; p.guard = -99; p.applyDamage(6, { cause: "fall" }); await run(12); const m = 20 - p.hp; return [up("a") > 0.9 && up("me") > 0.9 && m <= 0.01, `both go up (${up("a")}, ${up("me")}), and the fall costs nothing (${m})`]; },
  unbroken: async () => { const d = await set("unbroken", { hp: 6 }); await cast(d, 5); const low = p.getEffect("resistance")?.amplifier; p.hp = 16; await run(6); const high = p.getEffect("resistance")?.amplifier; await run(110); return [low === 4 && high === 1 && !p.getEffect("resistance"), `no damage at 3 hearts, 40% less at 8 (Resistance ${low + 1}, ${high + 1}), then it ends`]; },
  last_word: async () => { const go = async (have) => { const [d] = await mark("last_word"); full("fighter"); s.combo = 0; s.same = undefined; p.dp["mcrpg:prog"] = JSON.stringify({ fighter: { lvl: 10, xp: 0 } }); C.setRes(p, "fighter", have); const L = await cast(d); return [lost(L, "a"), res()]; }, x = await go(4), y = await go(6); return [near(x[0], 25, 0.1) && near(y[0], 37.5, 0.1) && y[1] < 0.8, `half more with 6 actions than with 4 (${x[0] / 2}, ${y[0] / 2}), all used (${y[1].toFixed(1)} left)`]; },
  blood_oath: async () => { const go = async (on) => { const [d, a] = await mark("blood_oath"); if (on) await cast(d, 4); const h = a.hp; a.applyDamage(8, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(14); const swing = h - a.hp; full("barbarian"); s.lastCast = -999; bind("use_sneak", "hew"); const q = a.hp; castAction(p, "use_sneak"); await run(20); return [swing, q - a.hp]; }, x = await go(false), y = await go(true); const [d] = await mark("blood_oath"); await cast(d, 215); const b = p.hp, e = await set("blood_oath", { hp: 4 }); await cast(e, 215); return [near(y[0] / x[0], 1.5, 0.05) && near(y[1] / x[1], 1.5, 0.05) && b >= 10 && b <= 11.1 && near(p.hp, 2), `a swing ${x[0]} to ${y[0]}, a skill ${x[1]} to ${y[1]}, you lose ${(20 - b) / 2} hearts, never the last one (${p.hp / 2} left)`]; },
  split_the_earth: async () => { const d = await set("split_the_earth"), a = mobAt(d, "a", 0, 13), b = mobAt(d, "b", 4, 8); look(a); const L = await cast(d, 40), k = kb(L, "a"); return [k?.[5] > 0.8 && lost(L, "a") === 10 && !lost(L, "b"), `throws up a mob 13 blocks away (${k?.[5]}), not one beside the crack`]; },
  endless_fury: async () => { const [d, a] = await mark("endless_fury"), b = mobAt(d, "b", 2, -2), weak = mobAt(d, "weak", -9, 0, { hp: 2 }); const L0 = s.frenzyUntil; await cast(d, 14); const more = s.frenzyUntil - L0, h = b.hp; a.guard = -99; a.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(4); const side = h - b.hp, u = s.frenzyUntil; weak.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); await run(3); const kill = s.frenzyUntil - u; const e = await set("endless_fury"); s.frenzyUntil = 0; const c = mobAt(e, "c", 0, 2); const L = await cast(e); return [near(more, 120, 1) && side === 4 && near(kill, 40, 1) && !lost(L, "c"), `Frenzy lasts ${more / 20} seconds longer, a kill adds ${kill / 20}, each swing takes ${side / 2} hearts around you, and nothing outside Frenzy`]; },
  titans_grip: async () => { const [d, a] = await mark("titans_grip"); await cast(d, 40); const held = dist(a) < 3.5 && Math.abs(a.location.y - p.location.y) < 1.6; mobAt(d, "b", 0, 3.4); const L0 = w.log.length; await run(60); const L = w.log.slice(L0), [e, boss] = await mark("titans_grip"); boss.typeId = "minecraft:warden"; const M2 = await cast(e, 90); return [held && kb(L, "a")?.[4] > 1.5 && lost(L, "b") === 6 && !lost(M2, "a"), `held, thrown (${kb(L, "a")?.slice(3)}), ${lost(L, "b") / 2} hearts to the mob beside it, and never a warden`]; },
  mountainfall: async () => { const [d] = await mark("mountainfall"); mobAt(d, "b", 0, 8); const L = await cast(d, 100), k = kb(L, "me"); return [k?.[5] > 1.8 && lost(L, "b") === 10 && p.hp === 20, `a leap of ${k?.[5]}, ${lost(L, "b") / 2} hearts farther out, no fall damage`]; },
  twin_shadow: async () => { const [d, a] = await mark("twin_shadow"); await cast(d, 5); a.look = { x: 0, y: 0, z: -1 }; s.cp = 0; const h = a.hp; a.applyDamage(8, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); await run(3); const one = h - a.hp; await run(10); const two = h - a.hp - one; s.lastCast = -999; full("rogue"); bind("use_sneak", "quick_stab"); const q = a.hp; castAction(p, "use_sneak"); await run(20); return [near(two, one / 2, 0.1) && near(q - a.hp, 2), `a hit of ${one} is followed by ${two}, a skill isn't repeated (${q - a.hp})`]; },
  perfect_poison: async () => { const [d, a] = await mark("perfect_poison"); s.cp = 2; a.hp = 9; await cast(d, 70); const [e] = await mark("perfect_poison"); s.cp = 0; const L = await cast(e, 60); return [a.dead && lost(L, "a") === 4, "2 points: 6 hearts in 3 seconds, and it can kill; without points, 1 second of it"]; },
  night_falls: async () => { const [d] = await mark("night_falls"); mobAt(d, "b", -4, -4); s.cp = 0; const L = await cast(d); return [lost(L, "b") === 10 && s.cp === 5, `a mob behind you too (${lost(L, "b") / 2} hearts), then ${s.cp} points`]; },
  one_shot: async () => { const d = await set("one_shot", { wall: 60 }), a = mobAt(d, "a", 0, 9), b = mobAt(d, "b", 0, 30), c = mobAt(d, "c", 0, 45); look(a, 1.6); const L = await cast(d); return [["a", "b", "c"].every((n) => lost(L, n) === 20), `through three mobs, 45 blocks (${["a", "b", "c"].map((n) => lost(L, n) / 2)} hearts)`]; },
  avenging_light: async () => { const [d, a] = await mark("avenging_light"), f = addPlayer("friend", 3, 0); w.players = [p, f]; await cast(d, 5); p.hp = 12; f.hp = 4; s.lastCast = -999; full("cleric"); bind("use_sneak", "smite"); const h = a.hp; castAction(p, "use_sneak"); await run(30); const d1 = h - a.hp; return [d1 > 0 && near(f.hp - 4, d1 / 2, 0.1) && p.hp <= 12.01, `${d1} holy damage heals the most hurt friend ${(f.hp - 4).toFixed(1)}`]; },
  divine_shield: async () => { const [d, a] = await mark("divine_shield"); p.hp = 4; p.addEffect("poison", 400); await cast(d, 5); return [!p.getEffect("poison") && p.getEffect("resistance")?.amplifier === 4, "Poison ends, and nothing hurts you"]; },
  heavens_gate: async () => { const d = await set("heavens_gate", { hp: 5 }), f = addPlayer("friend", 5, 0); f.hp = 5; w.players = [p, f]; mobAt(d, "a", 0, 4, { families: ["monster", "undead", "zombie"] }); const L = await cast(d, 215); return [p.hp >= 19.9 && f.hp >= 19.9 && lost(L, "a") === 80, `heals you and a friend, and an undead mob loses ${lost(L, "a") / 2} hearts`]; },
  anthem_of_heroes: async () => { const d = await set("anthem_of_heroes"); s.songs = [{ id: "song_of_valor", since: system.currentTick, factor: 1, mod: {} }, { id: "song_of_haste", since: system.currentTick, factor: 1, mod: {} }]; const r = res(); await cast(d, 3); const one = s.songs.map((x) => x.id).join(); s.lastCast = -999; full("bard"); bind("use_sneak", "song_of_valor"); castAction(p, "use_sneak"); await run(3); return [one === "anthem_of_heroes" && s.songs.map((x) => x.id).join() === "song_of_valor", `takes both song places (${one}), and another song stops it (${s.songs.map((x) => x.id)})`]; },
  wall_of_sound: async () => { const go = async (z, vz) => { const d = await set("wall_of_sound"), a = mobAt(d, "a", 0, z * 1.6); await cast(d, 5); const e = w.dim.spawnEntity("minecraft:arrow", { x: 0, y: 65.2, z }), q = e.getComponent("minecraft:projectile"); q.owner = a; q.shoot({ x: 0, y: 0, z: vz }); await run(25); return 20 - p.hp; }, x = await go(9, -1.2), y = await go(-9, 1.2), [d] = await mark("wall_of_sound"), k = (await cast(d, 165)).filter((l) => l[1] === "a" && l[2] === "kb"); return [x === 0 && y > 0 && k.length >= 14 && k[0][4] > 0.5, `an arrow from the front does ${x}, from behind ${y}; mobs are pushed back ${k.length} times`]; },
  requiem: async () => { const [d] = await mark("requiem"); mobAt(d, "b", 3, -4, { hp: 5 }); mobAt(d, "c", -3, 6, { hp: 10 }); const L = await cast(d, 80); return [near(lost(L, "a"), 16), `two deaths take 2 hearts each more from the third (${lost(L, "a") / 2})`]; },
  symphony: async () => { const d = await set("symphony"); s.songs = []; C.setRes(p, "bard", 70); const L = await cast(d, 280), left = res(), has = (n) => L.some((l) => l[1] === "me" && l[3] === n); const on = has("strength") && has("speed") && has("resistance"); const at = w.log.length; await run(120); return [on && left >= 4 && !w.log.slice(at + 0).some((l) => l[0] > T0 + 330 && l[1] === "me" && l[3] === "strength"), `three songs at once, free (${left.toFixed(0)} of 4 left), then silence`]; },
  plague_wind: async () => { const [d, a] = await mark("plague_wind"), b = mobAt(d, "b", 2, 12), c = mobAt(d, "c", 5, 8); look(a, 1.6); const L = await cast(d, 40); const h = a.hp; s.lastCast = -999; full("necromancer"); bind("use_sneak", "bone_spear"); castAction(p, "use_sneak"); await run(30); return [lost(L, "b") === 6 && !lost(L, "c") && near(h - a.hp, 9), `14 blocks far and 5 wide, then Bone Spear does ${h - a.hp} in place of 6`]; },
  reapers_due: async () => { const [d, a] = await mark("reapers_due"); a.hp = 110; C.setRes(p, "necromancer", 12); await cast(d); const souls = res(), [e, b] = await mark("reapers_due"); b.typeId = "minecraft:warden"; b.hp = 110; await cast(e); return [a.dead && near(b.hp, 96) && souls >= 4, `a mob under 30% dies and gives ${(souls - 2).toFixed(1)} souls, a warden loses ${(110 - b.hp) / 2} hearts`]; },
  night_of_the_dead: async () => { const go = async (n, bare) => { const d = await scene("night_of_the_dead", "use", { bare }); await run(2); const had = N.risenOf(p).length; for (let k = 0; k < n; k++) await kill(4 + (k % 3), 3 + k * 0.7); await cast(d, 70); const up = N.risenOf(p).length; const ex = w.entities.filter((x) => x.isValid && !x.dead && /risen/.test(x.typeId)).length; await run(620); return [had, ex, w.entities.filter((x) => x.isValid && !x.dead && /risen/.test(x.typeId)).length, up]; }, x = await go(10, true), y = await go(0, true), z = await go(5); return [x[1] === 8 && y[1] === 4 && z[1] >= 6 && x[2] === 0 && y[2] === 0, `10 dead: ${x[1]} rise, none: ${y[1]} zombies, with one risen before and more dead: ${z[1]}; gone after 30 seconds (${x[2]}, ${y[2]}, ${z[2]})`]; },
  // ---- 0.46.0
  rally_banner: async () => { const [d, a] = await mark("rally_banner"), f = addPlayer("friend", 3, 1), g = addPlayer("far", 12, 0); w.players = [p, f, g]; const out = mobAt(d, "out", 0, 9.5); await cast(d, 230); const on = !!f.getEffect("resistance"), late = Taunt.isTaunted(a) && !Taunt.isTaunted(out); await run(70); return [on && !g.getEffect("resistance") && late && !p.getEffect("resistance"), "a friend beside it is tougher for 12 seconds, one 12 blocks away isn't, and mobs near it are taunted"]; },
  stone_bastion: async () => { const go = async (z, type) => { const d = await set("stone_bastion"), a = mobAt(d, "a", 0, z); if (type) a.typeId = type; const L = await cast(d, 180); return L.filter((l) => l[1] === "a" && l[2] === "kb"); }, x = await go(1), y = await go(2.9), far = await go(4.2), boss = await go(1, "minecraft:warden"); return [x.length >= 38 && x[0][4] > 0.5 && y.length >= 38 && y[0][4] > 0.3 && !far.length && !boss.length, `throws out a mob inside (${x[0]?.slice(3)}) and pushes back one at the wall (${y[0]?.slice(3)}) for 6 seconds, not one 4 blocks away or a warden`]; },
  straw_decoy: async () => { const d = await set("straw_decoy"), a = mobAt(d, "a", 0, 6), b = mobAt(d, "b", 1.2, 0), c = mobAt(d, "c", 0, 9.4), boss = mobAt(d, "boss", -3, 0); boss.typeId = "minecraft:wither"; let turned; b.setRotation = (r) => { turned = r.y; }; const L = await cast(d, 120), k = kb(L, "a"), weak = b.getEffect("weakness")?.amplifier; await run(30); return [k?.[4] < 0 && weak === 255 && near(turned, 90, 1) && !kb(L, "c") && !kb(L, "boss") && !b.getEffect("weakness"), `drags a mob 6 blocks off to it (${k?.slice(3)}), one that stands there hits nothing and faces it (${turned} degrees)`]; },
  net_shot: async () => { const d = await set("net_shot"), a = mobAt(d, "a", 0, 9), b = mobAt(d, "b", 1.1, 9), c = mobAt(d, "c", 3, 9); look(a); await cast(d, 25); const on = !!a.getEffect("weakness") && !!b.getEffect("weakness") && !c.getEffect("weakness"), [e, boss] = await mark("net_shot"); boss.typeId = "minecraft:warden"; await cast(e, 20); const warden = boss.getEffect("slowness")?.amplifier === 1 && !boss.getEffect("weakness"); return [await sky("net_shot") && on && warden, "catches the mob it hits and the one beside it, not one 3 blocks away; a warden is only slowed; shot at the sky it still comes down"]; },
  bear_trap: async () => { const d = await set("bear_trap"); p.look = { x: 0, y: -0.5, z: 0.87 }; await cast(d, 100); const box = w.entities.find((e) => e.typeId === "mcrpg:fx_model"); let jaw; box.setProperty = (k, x) => { if (k === "mcrpg:pitch") jaw = x; }; const a = mobAt(d, "a", box?.location.x ?? 0, (box?.location.z ?? 0) + 6); await run(300); const h = a.hp; a.location = { ...box.location }; await run(8); const one = h - a.hp; await run(90); const all = h - a.hp, shut = jaw === 76 && !box.isValid; return [one === 8 && near(all, 11) && shut && await sky("bear_trap"), `waits 20 seconds, then takes ${one / 2} hearts and ${(all - one) / 2} more by bleeding, its jaws shut (${jaw}), and it goes; shot at the sky it still comes down`]; },
  wild_hunt: async () => { const d = await set("wild_hunt"), a = mobAt(d, "a", 0, 14), b = mobAt(d, "b", 8, 5); look(a); const n = () => w.entities.filter((e) => e.isValid && e.typeId === "mcrpg:fx_model").length; const L = await cast(d, 100), five = n(); const l2 = await run(260); return [five === 5 && lost(L, "a") > 6 && lost(L, "b") > 3 && n() === 0, `five of them hunt two mobs (${lost(L, "a") / 2} and ${lost(L, "b") / 2} hearts in 5 seconds) and are gone after 15 (${n()} left)`]; },
  holy_hammer: async () => { const d = await set("holy_hammer", { wall: 40 }); const m = [3, 6, 9.5].map((z, k) => mobAt(d, `m${k}`, 0, z)); look(m[0]); const L = await cast(d, 40); return [m.every((e) => lost(L, e.name) === 10), `goes through three mobs, out and back (${m.map((e) => lost(L, e.name) / 2)} hearts)`]; },
  beacon_of_hope: async () => { const d = await set("beacon_of_hope", { hp: 4 }), f = addPlayer("friend", 5, 3); f.hp = 4; w.players = [p, f]; await cast(d, 340); return [near(p.hp, 12) && near(f.hp, 12), `heals you and a friend half a heart every 2 seconds, 8 times (${p.hp - 4}, ${f.hp - 4})`]; },
  frozen_tomb: async () => { const go = async (hit, type) => { const [d, a] = await mark("frozen_tomb"); if (type) a.typeId = type; await cast(d, 14); const h = a.hp, ice = () => w.entities.some((e) => e.isValid && e.typeId === "mcrpg:fx_model"), was = ice(); if (hit) { a.guard = -99; a.applyDamage(hit, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: a }); } await run(12); const mid = ice(); await run(80); return [h - a.hp - hit, was, mid, ice(), 400 - a.hp, !!a.getEffect("slowness")]; }, x = await go(6), y = await go(1), z = await go(0), boss = await go(0, "minecraft:warden"); return [near(x[0], 10) && x[1] && !x[2] && y[0] < 0.6 && y[2] && z[0] === 0 && z[1] && z[2] && !z[3] && near(boss[4], 10) && !boss[1], `a hit of 3 hearts breaks it for ${x[0] / 2} more, a small one doesn't (${y[0]}), alone it melts after 4 seconds, and a warden just takes ${boss[4] / 2}`]; },
  sword_wall: async () => { const d = await set("sword_wall"), a = mobAt(d, "a", 0, 3), b = mobAt(d, "b", 0, 6), c = mobAt(d, "c", 0, -3), e = mobAt(d, "e", 2, 2.2); const L = await cast(d, 60); b.location = { ...b.location, z: 3 }; await run(90); const all = w.log.slice(t0); return [lost(L, "a") >= 12 && !lost(L, "b") && lost(all, "b") > 0 && !lost(all, "c") && lost(all, "e") > 0, `hurts who stands on the line (${lost(all, "a") / 2} hearts) or walks onto it later (${lost(all, "b") / 2}), not one behind you`]; },
  rockslide: async () => { const d = await set("rockslide"), a = mobAt(d, "a", 0, 11), b = mobAt(d, "b", 2.6, 6), c = mobAt(d, "c", 5, 6); const L = await cast(d, 70); return [near(lost(L, "a"), 15) && near(lost(L, "b"), 5) && !lost(L, "c") && kb(L, "a")?.[4] > 0.3, `three roll over a mob 11 blocks ahead (${lost(L, "a") / 2} hearts), one over a mob at the side (${lost(L, "b") / 2})`]; },
  bone_prison: async () => { const d = await set("bone_prison"), a = mobAt(d, "a", 0, 12), b = mobAt(d, "b", 1.2, 12); look(a); await cast(d, 20); const on = !!a.getEffect("weakness") && !b.getEffect("weakness"), [f, x] = await mark("bone_prison"); x.typeId = "minecraft:wither"; await cast(f, 20); return [on && !x.getEffect("weakness") && x.getEffect("slowness")?.amplifier === 1, "locks one mob in 12 blocks away, not its neighbour; a Wither is only slowed"]; },
  bone_wall: async () => { const go = async (x, z, type) => { const d = await set("bone_wall"); p.look = { x: 0, y: -0.25, z: 0.97 }; const a = mobAt(d, "a", x, z); if (type) a.typeId = type; const L = await cast(d, 200); return L.filter((l) => l[1] === "a" && l[2] === "kb"); }, box = async () => { const d = await set("bone_wall"); p.look = { x: 0, y: -0.25, z: 0.97 }; await cast(d, 5); const z = w.entities.find((e) => e.typeId === "mcrpg:fx_model")?.location.z; await run(200); return z; }, z = await box(), x = await go(0, z + 0.4), y = await go(3, z - 0.4), side = await go(5, z), boss = await go(0, z + 0.4, "minecraft:warden"); return [z > 3.5 && z < 5.3 && x.length >= 50 && x[0][4] > 0.2 && y.length >= 50 && y[0][4] < -0.2 && !side.length && !boss.length, `stands ${z} blocks ahead, throws a mob behind it back (${x[0]?.slice(3)}) and one in front of it to you (${y[0]?.slice(3)}) for 8 seconds; past its end nothing`]; },
};

// ---- Files, and the way to get it
const RP = process.env.RB_ITEMS + "/../../resource_pack", sizeOf = (f) => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const ATLAS = JSON.parse(readFileSync(RP + "/textures/item_texture.json", "utf8")).texture_data, LEARN = existsSync("./s/skills/learn.js") ? readFileSync("./s/skills/learn.js", "utf8") : "";
for (const d of all) {
  const f = `${process.env.RB_ITEMS}/${d.id}.json`; ok(existsSync(f), d.id, "files: its scroll has no item"); if (!existsSync(f)) continue;
  const item = JSON.parse(readFileSync(f, "utf8"))["minecraft:item"], c = item.components, ic = c["minecraft:icon"], key = typeof ic === "string" ? ic : ic?.textures?.default ?? ic?.texture, tex = ATLAS[key]?.textures, png = `${RP}/${Array.isArray(tex) ? tex[0] : tex}.png`;
  ok(item.description.identifier === `mcrpg:${d.id}` && JSON.stringify(c["minecraft:display_name"] ?? "").includes(d.name), d.id, `files: its scroll isn't called ${d.name}`);
  ok(tex && existsSync(png), d.id, `files: no picture for ${key}`); if (!tex || !existsSync(png)) continue;
  const [x, y] = sizeOf(png); ok(x === y && [16, 20].includes(x), d.id, `files: picture is ${x} by ${y}`);
  const row = `${RP}/textures/spell_ui/row/i_${ICON_CODE[d.id]}.png`; ok(existsSync(row) && pixels(row) === pixels(png), d.id, "files: the row beside the hotbar shows another picture");
  ok(Object.values(d.tools ?? {}).every((t) => t.text) && d.description && (d.stats ?? []).length, d.id, "files: its Grimoire page isn't complete");
  ok(!(LV[d.id] > 50), d.id, `files: needs level ${LV[d.id]}`);
}
/** The picture itself, without the notes some programs write into a file. */
function pixels(f) { const b = readFileSync(f); let at = 8, out = ""; while (at < b.length) { const n = b.readUInt32BE(at), k = b.toString("latin1", at + 4, at + 8); if (/IHDR|IDAT|PLTE|tRNS/.test(k)) out += k + b.toString("base64", at + 8, at + 8 + n); at += 12 + n; } return out; }

// ---- Page, swing, aim, moving, again
const quiet = (d, how) => { for (const x of problems()) ok(false, d.id, `strict (${how}): ${x}`); };
const ONE_WAY = { call_hawk: "your hawk is still busy with the first", blade_rush: "you've dashed past it", sacrifice: "one minion bursts once", hamstring: "needs three hits again", doom: "its time is already running", endless_fury: "once in a Frenzy", titans_grip: "your hands are full", wild_hunt: "it adds its time", sword_wall: "it adds its time" };   // a second time hits nothing here, and should
const SLIPS = { quick_draw: 1 / 3, arrow_fence: 0.1, throwing_axe: 0.45, rain_of_arrows: 0.7, sanctuary: 0.4, blizzard: 0.4, suppressing_fire: 0.85, thunder_orb: 0.6, sword_wall: 0.15 };   // aimed at a spot or a line: a mob that walks off gets part of it
const HELPERS = /^(command|dark_command|pack_hunt|call_hawk|marked_prey|crippling_arrow|smoke_arrow|grapple_bolt)$/;   // what hurts there is your arrow or your helper
problems();
for (const d of all) {
  const page = PAGE[d.id]; ok(!!page, d.id, "page: nothing written about it in PAGE"); if (!page) continue;
  const b = await shot(d); quiet(d, "in front of a mob"); if (only) console.log(JSON.stringify(b.log.slice(0, 40)));
  if (page.dmg) ok(page.more ? b.lost >= page.dmg : near(b.lost, page.dmg), d.id, `page: a mob should lose ${page.dmg / 2} hearts${page.more ? " or more" : ""}, it loses ${b.lost / 2}`);
  for (const f of page.fx) { const [who, rest] = f.split(":"), [n, t, l] = rest.split("/"); ok(b.log.some((x) => x[2] === "fx" && x[1].startsWith(who) && x[3] === n && x[4] === +t && x[5] === +l), d.id, `page: ${who === "me" ? "you" : who === "a" ? "the mob" : who} should get ${n} ${+l + 1} for ${t / 20} seconds`); }
  if (OWN[d.id]) { const [c, m] = await OWN[d.id](); ok(c, d.id, `page: ${m}`); quiet(d, "its own check"); }
  ok(page.dmg || page.fx.length || OWN[d.id], d.id, "page: no check for it");
  if (!page.dmg) continue;
  const hand = !HELPERS.test(d.id);
  for (const how of ["swing", "level", "feet", "up", "down"]) { if (how === "swing" && !hand) continue; const x = await shot(d, how); ok(x.lost >= page.dmg - 0.35, d.id, `${how === "swing" ? "swing: right after your own hit" : `aim: ${how === "up" ? "a step up" : how === "down" ? "a step down" : `looking at its ${how === "feet" ? "feet" : "chest, level"}`}`} it takes ${x.lost / 2} hearts of ${page.dmg / 2}`); quiet(d, how); }
  for (const how of ["wall", "walk", "strafe"]) { const x = await shot(d, how), min = page.dmg * (how === "wall" ? 1 : SLIPS[d.id] ?? 0.95) - 0.35; ok(x.lost >= min, d.id, `${how === "wall" ? "aim: with a wall behind it" : how === "walk" ? "moving: a mob that walks at you" : "moving: a mob that sidesteps"} takes ${x.lost / 2} hearts of ${page.dmg / 2}`); quiet(d, how); }
  if (!ONE_WAY[d.id]) { const x = await shot(d, "twice"); ok(x.lost >= page.dmg * 1.75, d.id, `again: two casts take ${x.lost / 2} hearts, one takes ${page.dmg / 2}`); quiet(d, "twice"); }
}

// ---- Range: from the page's own numbers
const HERE = /area|widest|pull/, NO_RANGE = /^(engage_leap|turn_undead|rain_of_arrows|smoke_arrow|arrow_fence|grapple_bolt|quick_draw|leap_slam|bull_rush|blade_rush|tumble|side_step|blink|lunge|skydrop|falling_star|raise_dead|army_dead|fetch|corpse_burst|soul_swap|swap_places|guard_spot|summon_\w+|rune_sentinel|sacrifice|bolster|pack_howl|shield_wall|soft_light|prayer|mend|blessing|purify|lasting_light|aegis|snare_trap|song_\w+|ballad_courage|interpose|pickpocket|finale|crossing_blades|crater|swan_song|martyr|resurrection|spell_mirror|soul_chain|guardians_vow|explosive_bolt|anthem_of_heroes|night_of_the_dead|avenging_light|rally_banner|net_shot|beacon_of_hope)$/;
for (const d of all) {
  if (NO_RANGE.test(d.id)) continue;
  const num = (re) => Math.max(...(d.stats ?? []).filter((x) => /blocks/.test(x.value) && re.test(x.caption)).map((x) => parseFloat(x.value)), 0), reach = num(/reach/), area = num(HERE), r = reach || area; if (!r) continue;
  const hit = async (z) => { await scene(d.id, main(d), { wall: 60 }); const a = mobAt(d, `far${z}`, 0, z); look(a, reach > 8 && area ? 0.1 : 1); await run(2); full(d.cls, a); press(d); await run(d.id === "thunder_orb" ? 100 : 60); const L = w.log.slice(t0), on = H.__test.prey.has(a.id) || s.deathMark?.id === a.id; await run(200 /* so a circle that lasts is gone before the next world */); return on || L.some((l) => l[1] === a.name && ["dmg", "sethp", "fx", "kb", "fire"].includes(l[2])) || [...(s.seen?.keys() ?? [])].some((k) => k.endsWith(` ${a.id}`)); };
  ok(await hit(r - 0.7), d.id, `range: a mob ${(r - 0.7).toFixed(1)} blocks away isn't hit (page: ${r} blocks)`); quiet(d, "far");
  const over = r + (reach && area ? area : 0) + 2.2; ok(!(await hit(over)), d.id, `range: it still hits at ${over.toFixed(1)} blocks (page: ${r} blocks)`); quiet(d, "too far");
}

// ---- Friends and pets, every trigger, awkward moments, something to see, an end
const HAND = ["use", "use_sneak", "hit_mob"], CHARGE = ["mage", "cleric", "bard", "summoner", "necromancer"], ARMOR = ["armor:hurt", "armor:land", "armor:kill", "armor:low_hp"];
const EV = (act, a) => (act === "hit_mob" || act === "arrow_hit" ? { mob: a } : /hurt|low/.test(act) ? { by: a, damage: 3 } : act.endsWith("land") ? { fell: 6 } : act.endsWith("kill") ? { loc: { x: 0, y: 64, z: 3 }, typeId: "minecraft:zombie" } : undefined);
for (const d of all) {
  { await scene(d.id, main(d)); const a = mobAt(d, "a", 0, 2.4), f = addPlayer("friend", 1.4, 2.2); f.hp = f.max = 400; w.players = [p, f]; const cat = addMob("cat", -1.4, 2.2, { type: "minecraft:cat", families: ["cat"], owner: "me" }); look(a); await run(2); full(d.cls, a); press(d); await run(120); const L = w.log.slice(t0);
    ok(!lost(L, "friend"), d.id, `friends: a party member next to the mob loses ${lost(L, "friend") / 2} hearts`); ok(!lost(L, "cat"), d.id, `friends: your cat next to the mob loses ${lost(L, "cat") / 2} hearts`); quiet(d, "with a friend");
    await scene(d.id, main(d)); const b = mobAt(d, "a", 0, 3.4), dog = addMob("dog", 0, 1.3, { type: "minecraft:wolf", families: ["wolf"], owner: "me", max: 400 }); look(b); await run(2); full(d.cls, b); press(d); await run(120); if (d.cls !== "ranger") ok(!lost(w.log.slice(t0), "dog"), d.id, `friends: your dog in front of you loses ${lost(w.log.slice(t0), "dog") / 2} hearts`); quiet(d, "behind your dog"); }   // a Ranger's skills shoot real arrows, and Minecraft's arrows do hit your own dog
  const acts = [...(d.cls === "ranger" ? ["draw", "draw_sneak", "arrow_hit"] : [...HAND, ...(CHARGE.includes(d.cls) ? ["hold"] : [])]), ...(d.armor ? ARMOR : [])];
  for (const act of acts) for (const how of ["mob", "alone", "dies", "vanishes", "you leave"]) {
    await scene(d.id, act, { hp: 9 }); const a = how === "alone" ? undefined : mobAt(d, "a", 0, 2.4, { hp: how === "dies" ? 1 : 400 }); if (a) look(a); await run(2); full(d.cls, a); p.msgs.length = 0; seen.particles = seen.sounds = 0; if (act === "hit_mob") a?.applyDamage(3, { cause: "entityAttack", damagingEntity: p });
    if (how !== "alone" || !["hit_mob", "arrow_hit"].includes(act)) { t0 = w.log.length; castAction(p, act.replace("armor:", ""), { event: EV(act, a) }); }
    await run(2); if (how === "vanishes" && a.isValid) a.remove(); if (how === "you leave") { p.isValid = false; w.players = []; }
    await run(9); if (how === "mob") ok(seen.particles + seen.sounds > 0 || p.msgs.length || w.log.length > t0 || /~|fresh/.test(String(d.canCast)) || (d.id === "fetch" && act === "hit_mob"), d.id, `shown: nothing to see or hear on ${act}`);
    await run(80); quiet(d, `${act}, ${how}`);
  }
}
// ---- Players (John, Dec 25: "i want theses spells to also be used against players"): one outside your party takes what a mob takes, one in it (or in
// creative) takes nothing, and nobody outside your party is helped
const SOFTER = { felling_blow: "a player isn't executed", summon_beetle: "its flare turns monsters round, not players", summon_dragon: "a summon goes for a player only once you fight them (t_orders.mjs)" }, BAD = /^(slowness|weakness|poison|wither|blindness|darkness|levitation|mining_fatigue|nausea|hunger)$/;
const HELPED = /^(regeneration|absorption|resistance|strength|speed|haste|conduit_power|saturation|instant_health)$/; let fought = 0;
for (const d of all) {
  const duel = async (kind, o = {}) => { await scene(d.id, main(d), { party: false, ...o }); let a;
    if (kind === "mob") a = mobAt(d, "a", 0, 2.4, { families: ["monster"] }); else { a = addPlayer("a", 0, 2.4); a.hp = a.max = 400; a.look = /^(garrote|pickpocket|assassinate)$/.test(d.id) ? { x: 0, y: 0, z: 1 } : { x: 0, y: 0, z: -1 }; w.players = [p, a]; if (kind === "creative") a.getGameMode = () => "Creative"; }
    look(a); await run(2); full(d.cls, a); press(d); await run(LONG + 30); quiet(d, `on a player (${kind})`); const L = w.log.slice(t0).filter((l) => l[1] === "a");
    return { hp: +(400 - a.hp).toFixed(2), bad: [...new Set(L.filter((l) => l[2] === "fx" && BAD.test(l[3])).map((l) => l[3]))], good: L.filter((l) => l[2] === "fx" && HELPED.test(l[3])).map((l) => l[3]), pushed: L.some((l) => l[2] === "kb"), fire: L.some((l) => l[2] === "fire"), L }; };
  const mob = await duel("mob"), foe = await duel("rival"), pal = await duel("pal", { party: true }), god = await duel("creative");
  if (mob.hp > 0 && !SOFTER[d.id]) { fought++; ok(foe.hp >= mob.hp * 0.85 - 0.3, d.id, `players: one outside your party loses ${foe.hp}, a mob ${mob.hp}`); }
  for (const x of mob.bad) ok(foe.bad.includes(x), d.id, `players: ${x} doesn't reach one outside your party`);
  if (mob.fire) ok(foe.fire, d.id, "players: one outside your party isn't set on fire"); if (mob.pushed) ok(foe.pushed, d.id, "players: one outside your party isn't pushed");
  ok(!foe.good.length, d.id, `players: helps one outside your party (${foe.good})`);
  for (const [who, r] of [["your party", pal], ["creative", god]]) ok(r.hp <= 0 && !r.bad.length && !r.pushed && !r.fire, d.id, `players: one in ${who} loses ${r.hp}, gets ${r.bad}${r.pushed ? " a push" : ""}${r.fire ? " fire" : ""}`);
}
if (!only) console.log(`${fought} spells hurt a player outside your party`);
// every rune on every spell it fits: nothing Minecraft would refuse (t_runes.mjs checks that each one does something)
const { runeFits } = await import("./s/engine/runes.js"); let pairs = 0;
for (const d of all) for (const r of reg.all().filter((x) => x.type === "rune" && runeFits(x, d))) {
  await scene(d.id, main(d)); const g = G.gearAt(p, "hand"); g.data.size.slots = 8; g.data.binds[main(d)] = [r.id, anywhere(d.id, main(d))]; G.saveGear(p, { part: "hand", typeId: WEAPON[d.cls] }, g.data);
  const a = mobAt(d, "a", 0, 2.4, { hp: pairs % 3 ? 400 : 3 }); mobAt(d, "b", 1.5, 4); look(a); await run(2); full(d.cls, a); press(d); await run(70); quiet(d, `with ${r.name}`); pairs++;
}
// what goes on longest: a snare waits 30 seconds, and a song plays until your bar is empty
const base = async () => { newWorld(); await run(1300); return system.pending; }; const idle = await base();
for (const d of all) { await scene(d.id, main(d)); const a = mobAt(d, "a", 0, 2.4); look(a); await run(2); full(d.cls, a); press(d); await run(20); s.songs = []; w.entities.length = 1; await run(1300); ok(system.pending <= idle + 1, d.id, `ends: ${system.pending - idle} things still run a minute after it`); }

// every sound named anywhere in the scripts is one Minecraft has
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));
if (!only) for (const f of walk("./s")) for (const m of readFileSync(f, "utf8").matchAll(/(?:playSound|\.sound|\bsound)\((?:[\w.]+, )?"([a-z][\w]*\.[\w.]+)"/g)) ok(hasSound(m[1]), f.replace("./s/", ""), `strict: Minecraft has no sound "${m[1]}"`);

// ---- At level 50, with its higher start (last_word: you have four more actions there; finale: twice the Inspiration)
for (const d of all) {
  const page = PAGE[d.id]; if (!page?.dmg || page.more || d.minion || d.id === "last_word") continue;
  const low = await shot(d); lvl = 50; if (START[d.id]) GR.START[d.id] = START[d.id];
  const want = GR.timesAt(d, 50) * low.lost * (d.id === "finale" ? 2 : 1), high = await shot(d); lvl = 1; delete GR.START[d.id];
  ok(Math.abs(high.lost - want) <= 0.03 * want + 0.4, d.id, `grown: at level 50 a mob should lose ${(want / 2).toFixed(1)} hearts, it loses ${(high.lost / 2).toFixed(1)}`); quiet(d, "grown");
}

for (const id of Object.keys(PAGE)) if (!only && !reg.get(id)) fails.push(`${id}: in PAGE but not in the game`);
console.log(fails.map((f) => "FAIL " + f).join("\n")); const bad = new Set(fails.map((f) => f.split(":")[0]));
console.log(`${all.length} spells, ${checks} checks: ${all.length - bad.size} spells pass everything, ${bad.size} don't (${pairs} pairs of a rune and a spell tried)`); console.log(fails.length ? `${fails.length} FAILED` : "all passed"); process.exit(fails.length ? 1 : 0);
