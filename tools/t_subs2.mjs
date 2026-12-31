// Main and sub scrolls for every class but the Mage (t_subs.mjs): each scroll alone and behind a main one. An attack does about half its damage, where
// the main one landed; a buff lasts about half as long; it costs what it should; and nothing throws.
// Run: sh run_node.sh t_subs2.mjs [class or scroll]   (with a name it prints every line)
import { ItemStack, addMob, addPlayer, newWorld, run, system } from "./runesim.mjs";
await import("./s/main.js");
const { all, get } = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), R = await import("./s/engine/runes.js"), T = await import("./s/engine/page_text.js");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), { raise } = await import("./s/engine/necro.js"), { summon } = await import("./s/engine/summons.js");
(await import("./s/engine/helper_hits.js")).__test.rest = true;
let bad = 0; const ok = (c, m) => { if (!c) bad++; if (!c || !only) console.log(c ? "ok  " : "FAIL", m); };
const only = process.argv[2], errors = []; let now = "";
console.warn = (...a) => { errors.push(`${now}: ${a.join(" ")}`.slice(0, 300)); };
const WEAPON = { fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
/** The main scroll each class is tried behind, and how far the mob it hits is. */
const MAIN = { fighter: ["crescent_wave", 9], vanguard: ["shieldbreaker", 3.5], barbarian: ["throwing_axe", 9], ranger: ["piercing_shot", 14], rogue: ["throwing_knife", 14], cleric: ["radiant_beam", 14], bard: ["shatter_pitch", 13], summoner: ["thorn_leash", 14], necromancer: ["bone_spear", 14] };
let n = 0;
/** Play these scrolls on one button (or on Get hurt for a Guard): what happened to the mobs and to you. */
async function play(cls, list, dist, { armor = false, ticks = 230, set } = {}) {
  now = list.join("+");
  const w = newWorld({ wall: 40 }); await run(20 - (system.currentTick % 20)); const p = addPlayer("me"); w.players = [p]; forget("me"); p.dp["mcrpg:party"] = true;
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 50, xp: 0 } }); p.dp["mcrpg:started"] = true;
  const raw = (type, binds) => { const it = new ItemStack(type); it.setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds, seals: [] })); it.setDynamicProperty("mcrpg:gear_id", `g${++n}`); return it; };
  const act = cls === "ranger" ? "draw" : "use";
  p.inv[0] = raw(WEAPON[cls], armor ? {} : { [act]: list }); p.eq.Chest = raw("minecraft:netherite_chestplate", armor ? { hurt: list } : {});
  const back = { x: 0, y: 0, z: 1 }, far = addMob("far", 0, dist, { max: 1000, look: back }), near = addMob("near", 3, -2.2, { max: 1000 });   // far looks away from you: Assassinate, Garrote
  far.fx.poison = { typeId: "poison", amplifier: 0, until: system.currentTick + 900 };
  p.look = { x: 0, y: (0.9 - 1.6) / dist, z: 1 }; const l = Math.hypot(p.look.y, 1); p.look = { x: 0, y: p.look.y / l, z: 1 / l };
  const s = st(p); s.cp = 4; s.lastCombat = system.currentTick; s.lastCast = -999; s.lastTech = -999; C.setRes(p, cls, 1e6); p.hp = 9;
  s.freshKill = { loc: { x: 1, y: 64, z: 2 }, typeId: "minecraft:zombie", at: system.currentTick, undead: true };
  if (cls === "barbarian") (await import("./s/engine/moments.js")).startBleed(far, 6, 900);
  if (cls === "summoner") summon(p, "mcrpg:spirit_wolf", { x: 1, y: 64, z: 1 });
  if (cls === "necromancer") { raise(p, "mcrpg:risen_zombie", { x: 1, y: 64, z: 1 }, w.dim); const d = addMob("prey", 1, 2, { hp: 1 }); d.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); }
  if (cls === "bard") s.songs = [{ id: "song_of_haste", since: system.currentTick, factor: 1, mod: {} }];
  set?.(p, w); await run(2); C.setRes(p, cls, 1e6);
  const from = w.log.length, t0 = system.currentTick, had = C.getRes(p, cls), slow0 = s.slow ?? 0;
  if (armor) for (let k = 0; k < 40 && !(k && w.log.length > from + 60); k++) castAction(p, "hurt", { amount: 1, event: { by: far, damage: 8 } }); else castAction(p, act);
  const paid = +(had - C.getRes(p, cls)).toFixed(2), slow = +((s.slow ?? 0) - slow0).toFixed(2);
  await run(ticks);
  const left = C.getRes(p, cls), cp = s.cp, log = w.log.slice(from), hurt = (who) => +log.filter((x) => x[1] === who).reduce((t, x) => t + (x[2] === "dmg" ? x[3] : x[2] === "sethp" ? -x[3] : 0), 0).toFixed(1);
  const buffs = Object.fromEntries(log.filter((x) => x[1] === "me" && x[2] === "fx").map((x) => [x[3], x[4]]));
  const healed = +log.filter((x) => x[1] === "me" && x[2] === "sethp" && x[3] > 0).reduce((t, x) => t + x[3], 0).toFixed(1);
  const onFar = Object.fromEntries(log.filter((x) => x[1] === "far" && x[2] === "fx").map((x) => [x[3], x[4]]));
  await run(60); for (const id of Object.keys(s.during ?? {})) s.during[id] = undefined;
  return { left, cp, far: hurt("far"), near: hurt("near"), paid, slow, buffs, healed, onFar, p, s, log, last: Object.values(s.during ?? {}).length };
}
/** The scroll each class's Guard scrolls are tried behind on Get hurt: one on yourself, so they go off from you. */
const FIRST = { fighter: "guard_stance", vanguard: "iron_skin", barbarian: "thick_hide", ranger: "camouflage", rogue: "ghost_step", cleric: "aegis", bard: "ballad_courage", summoner: "bolster", necromancer: "bone_shield" };
/** Attacks that can't be told by half of what they do alone here, and why. */
const ODD = { fan_of_knives: "", volley: "more of its arrows hit where they start", heartseeker: "", explosive_bolt: "alone the arrow itself hits too", bear_trap: "the same", snare_trap: "the same", net_shot: "the same", grapple_bolt: "the same", smoke_arrow: "the same",
  power_shot: "it hits harder when the mob was just hit", dissonance: "a mob alone", sacrifice: "it goes off where your minion stands", last_word: "it spends no spare action", shadow_chain: "one mob", wild_hunt: "", eviscerate: "the knife gave a point", assassinate: "the same", toxic_bloom: "the same", perfect_poison: "the same", mountainfall: "two rings",
  command: "a tap of 1", corpse_burst: "", dark_command: "a tap of 1", bone_prison: "a tap of 1", finale: "it follows your bar" };
const off = [], strayed = [], buff = [], price = []; let attacks = 0, buffs = 0;
const jobs = Object.entries(MAIN).filter(([cls]) => !only || only === cls || get(only)?.cls === cls);
for (const [cls, [main, dist]] of jobs) {
  const far = await play(cls, [main], dist), close = await play(cls, [main], 2), worn = await play(cls, [FIRST[cls]], 2, { armor: true });
  for (const d of all().filter((x) => R.joins(x) && x.cls === cls)) {
    if (only && only !== cls && only !== d.id) continue;
    const guard = d.kind === "guard", moves = d.shapes.includes("move") && d.subAt !== "spot", base = guard ? worn : moves ? close : far;
    if (guard && d.id === FIRST[cls]) continue;
    const alone = await play(cls, [d.id], guard ? 2.5 : 2.6, { armor: guard }), sub = await play(cls, [guard ? FIRST[cls] : main, d.id], guard ? 2 : moves ? 2 : dist, { armor: guard });
    const did = +(sub.far - base.far).toFixed(1), share = [did / alone.far, (did + sub.near - base.near) / (alone.far + alone.near)];
    if (only) console.log(d.id.padEnd(18), `far ${alone.far} -> ${did}`.padEnd(20), `near ${alone.near} -> ${sub.near}`.padEnd(16), `heal ${alone.healed} -> ${+(sub.healed - base.healed).toFixed(1)}`.padEnd(16), `price ${alone.paid} -> ${+(sub.paid - base.paid).toFixed(2)}${sub.slow ? ` slow ${sub.slow}` : ""}`.padEnd(20), JSON.stringify(alone.buffs), "->", JSON.stringify(sub.buffs), "|", JSON.stringify(alone.onFar), "->", JSON.stringify(sub.onFar));
    if (alone.far && !(d.id in ODD)) { attacks++; if (!share.some((x) => x > 0.42 && x < 0.6)) off.push(`${d.id} ${alone.far}+${alone.near} -> ${did}+${sub.near}`); }
    if (!guard && !moves && sub.near && d.id !== "sacrifice") strayed.push(d.id);
    for (const [fx, ticks] of Object.entries(alone.buffs)) if (!(fx in base.buffs) && fx !== "health_boost" && ticks > 6 && !d.does.includes("damage") && T.subLine(d).includes("after the main one") && d.id !== "quickening") { buffs++; const now = sub.buffs[fx]; if (now === undefined ? true : Math.abs(now * 2 - ticks) > 1 && now !== ticks) buff.push(`${d.id} ${fx} ${ticks} -> ${now}`); }
    if (!guard) { const want = R.subPrice(d.cost ?? 0, C.CLASS[cls].res), paid = +(sub.paid - base.paid).toFixed(2); if (Math.abs(paid - want.cost) > 0.01 || sub.slow !== want.slow) price.push(`${d.id} ${paid} for ${want.cost}`); }
  }
}
if (only) { console.log(errors.join("\n")); process.exit(0); }
ok(!errors.length, `no scroll throws an error, alone or as a sub ${errors.slice(0, 5).join(" | ")}`);
ok(!off.length, `an attack does about half its damage as a sub (${attacks}) ${off.join(", ")}`);
ok(!strayed.length, `...where the main one landed, and not around you ${strayed.join(", ")}`);
ok(!buff.length, `what helps you lasts half as long (${buffs}) ${buff.join(", ")}`);
ok(!price.length, `it costs half, or a slower return for a Fighter ${price.join(", ")}`);

// ---- your party where the sub goes off, and you wherever you stand
{ const friend = (p, w) => { const f = addPlayer("friend", 1, 13); f.hp = 4; };
  const r = await play("cleric", ["radiant_beam", "prayer", "aegis"], 14, { set: friend }), of = (who, what) => r.log.filter((x) => x[1] === who && x[2] === what);
  ok(of("friend", "sethp").some((x) => x[3] === 3) && r.healed === 3 && [ "me", "friend"].every((n) => of(n, "fx").some((x) => x[3] === "absorption" && x[4] === 150)), "Prayer and Aegis as subs reach you, and a friend beside the mob 13 blocks away"); }
// ---- what a sub waits for can come from the main one, and a sub with nothing to do gives its price back
{ const none = (p) => { st(p).freshKill = undefined; };
  const r = await play("rogue", ["throwing_knife", "eviscerate"], 14, { set: (p) => { st(p).cp = 0; } }); ok(r.far === 4 + 2.5 || r.far > 6, `Eviscerate uses the point the knife just gave (${r.far})`);
  const t = await play("rogue", ["throwing_knife", "toxic_bloom"], 14, { ticks: 30, set: (p, w) => { w.entities.find((e) => e.name === "far").fx = {}; } }), k = await play("rogue", ["throwing_knife"], 14, { ticks: 30 });
  ok(t.paid === k.paid + 15 && Math.abs(t.left - k.left) < 0.6 && t.cp === 5, `Toxic Bloom with nothing poisoned there: its 15 Energy come back, and your points stay (${t.left}, ${k.left}, ${t.cp})`);
  const f = await play("rogue", ["throwing_knife", "eviscerate"], 14); ok(f.s.cp === 2, `a finisher uses up half your points as a sub: 5 leave ${f.s.cp}`);
  const n = await play("necromancer", ["bone_spear", "raise_dead"], 14, { set: (p, w) => { const { entities } = w; entities.find((e) => e.name === "far").hp = 3; } }); ok(n.log.some((x) => x[2] === "spawn" && Math.abs(x[4] - 14) < 1), "Raise Dead behind Bone Spear raises the mob the spear just killed"); }
// ---- souls: a mob that dies pays the same whoever or whatever killed it, and what a sub adds is half (0.61.0 also counts deaths by fire and falls)
{ const souls = async (list, how) => { let far; const r = await play("necromancer", list, 14, { ticks: 20, set: (p, w) => { far = w.entities.find((e) => e.name === "far"); } }), had = C.getRes(r.p, "necromancer"); C.setRes(r.p, "necromancer", 0);
    if (how === "fire") { const { struckBy } = await import("./s/engine/hits.js"); struckBy(far, r.p); } far.location = { x: 0, y: 64, z: 6 }; far.fx = {}; far.applyDamage(5000, how === "fire" ? { cause: "fireTick" } : { cause: "entityAttack", damagingEntity: r.p }); await run(6); return C.getRes(r.p, "necromancer"); };
  const plain = await souls(["bone_spear"]), fire = await souls(["bone_spear"], "fire"), one = await souls(["curse"]), sub = await souls(["bone_spear", "curse"]), both = await souls(["curse", "curse", "curse", "curse"]), lit = await souls(["bone_spear", "curse"], "fire");
  ok(plain === 2 && fire === 2 && one === 5 && sub === 3.5 && lit === 3.5 && both === 5, `souls for a death: plain ${plain}, by fire ${fire}, cursed ${one}, cursed by a sub ${sub} (by fire ${lit}), four Curses ${both}`); }
const GROWN = (await import("./s/engine/growth.js")).grownAt(50);   // these players are level 50
// ---- songs
{ const r = await play("bard", ["song_of_valor", "shatter_pitch", "song_of_stone", "power_chord"], 13, { set: (p) => { st(p).songs = []; } });
  ok(Math.abs(r.far / GROWN - 8 - 3) < 0.1 && r.s.songs.map((x) => x.id).join() === "song_of_valor,song_of_stone", `songs play whole beside a main scroll and its sub (${r.far}, ${r.s.songs?.map((x) => x.id)})`); }
// ---- summons
{ const r = await play("summoner", ["thorn_leash", "stone_golem"], 14, { set: (p) => { p.dp["mcrpg:minions"] = "[]"; } });
  ok(r.log.some((x) => x[1].startsWith("stone_golem") && x[2] === "spawn" && Math.abs(x[4] - 12.5) < 0.6) && JSON.parse(r.p.dp["mcrpg:minions"]).some((m) => m[1] === "mcrpg:stone_golem" && m[2] === 25), "a golem as a sub comes up beside the mob, and locks 25 mana in place of 50"); }
// ---- a Fighter, John's rule: "All good" to a slower refill in place of an action
{ const r = await play("fighter", ["lunge", "cleave", "low_sweep", "guard_stance"], 3); ok(r.paid === 1 && r.slow === 2, `four scrolls for 1 action, the bar waits for 2 more (${r.paid}, ${r.slow})`); }
// ---- a scroll for a friend far off has no place of its own: its subs go off from you
{ const r = await play("cleric", ["blessing", "turn_undead"], 5); ok(Math.abs(r.near / GROWN - 4) < 0.1 && Math.abs(r.far / GROWN - 4) < 0.1, `Turn Undead behind Blessing goes off around you (${r.near}, ${r.far})`); }
// ---- any four scrolls together, with runes: nothing throws
{ const pick = (list) => list[Math.floor(Math.random() * list.length)], runes = all().filter((d) => d.type === "rune"); let chains = 0;
  for (const cls of Object.keys(MAIN)) { const own = all().filter((d) => d.type === "spell" && d.cls === cls && ["active", "hybrid"].includes(d.kind)), fit = runes.filter((r) => R.runeForClass(r, cls));
    for (let k = 0; k < 25; k++) { const list = []; for (let j = 0; j < 4; j++) { if (Math.random() < 0.6) list.push(pick(fit).id); list.push(pick(own).id); } await play(cls, list, 2 + Math.random() * 10, { ticks: 120 }); chains++; } }
  ok(!errors.length, `${chains} random buttons of four scrolls with runes throw nothing ${errors.slice(0, 5).join(" | ")}`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
