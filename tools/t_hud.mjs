// 0.24.0: the character card, the bar under the crosshair and the messages. Checks what the scripts send for every class and odd state,
// and with an argument writes those texts to a file, so tools/hud/show.py draws the real thing: sh run_node.sh t_hud.mjs /tmp/hud_states.json
import fs from "node:fs";
import { ItemStack, system } from "@minecraft/server";
import { addMob, newWorld, addPlayer, run } from "./runesim.mjs";
const C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), H = await import("./s/engine/hud.js"), N = await import("./s/engine/notify.js"), F = await import("./s/engine/refuse.js");
const { st } = await import("./s/engine/state.js"), { needFor } = await import("./s/engine/levels.js"), { get } = await import("./s/engine/registry.js");
const { ICON_CODE } = await import("./s/engine/hud_icons.js");
(await import("./s/engine/hud_source.js")).useSpellBookHud(); H.startHudLoop();
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
newWorld(); const p = addPlayer("J");
let title = "", sub = "", bar = []; p.onScreenDisplay = { setTitle: (t, o) => { title = t; sub = o.subtitle; }, setActionBar: (t) => bar.push(t) };
const HELD = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", vanguard: "minecraft:mace", barbarian: "minecraft:iron_axe", ranger: "minecraft:bow", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", bard: "mcrpg:guitar", summoner: "mcrpg:summoning_staff", necromancer: "mcrpg:scythe" };
const SKILL = { mage: ["firebolt", "meteor"], fighter: ["finisher"], vanguard: ["engage_leap"], barbarian: ["leap_slam"], ranger: ["power_shot"], rogue: ["eviscerate"], cleric: ["mend"], bard: ["song_of_valor"], summoner: ["summon_wisp"], necromancer: ["raise_dead"] };
const states = [];
/** Put the player in a state and read what the HUD gets. */
async function be(name, cls, { lvl = /mage|necro/.test(cls) ? 12 : 1, xp = 0.6, hp = 15, res, boost = false, fx = [], locked = 0, combo = 0, hold, seals = [], say } = {}) {
  p.dp["mcrpg:prog"] = JSON.stringify(cls ? { [cls]: { lvl, xp: xp * needFor(lvl) } } : {}); p.dp["mcrpg:class"] = cls;
  const s = st(p); s.seals = seals; s.boundLocked = locked; s.cp = combo; s.lastCombat = system.currentTick; s.hold = null; s.aimUntil = -1; s.glow = {}; s.news = [];
  p.fx = Object.fromEntries(fx.map((id) => [id, { typeId: id, amplifier: 0, until: 1e9 }])); if (boost) p.fx.health_boost = { amplifier: 1, until: 1e9 };
  p.hp = hp; if (cls && res !== undefined) C.setRes(p, cls, res, 1000);
  p.inv[0] = undefined;
  if (cls) {
    p.inv[0] = new ItemStack(HELD[cls]); const g = G.gearAt(p, "hand"), [use, held] = SKILL[cls];
    g.data.binds[cls === "ranger" ? "draw" : "use"] = [use]; if (held) g.data.binds.hold = [held];
    G.saveGear(p, { part: "hand", typeId: HELD[cls] }, g.data);
  }
  if (hold) s.hold = { start: system.currentTick - hold, typeId: HELD[cls], shots: 0, full: 30 };
  bar = []; const h = H.buildHud(p); title = h.title; sub = h.subtitle;
  if (h.hold) N.nameHold(p, h.hold.name);
  say?.();
  states.push({ name, cls, hp, hpmax: boost ? 28 : 20, title, sub, bar: bar.at(-1) }); return title;
}
const has = (...codes) => codes.every((c) => title.includes(c)), count = (re) => (title.match(re) ?? []).length;
await run(1);
await be("mage", "mage", { res: 72 }); ok(has("W0", "U1V2", "v1w5", "y7z2", "o1") && !has("p1") && count(/[A-T]1/g) === 14 && count(/\*/g) > 0 && count(/</g) === 6, "Mage: level 12, 15 health, 72 mana, what Firebolt costs is marked");
await be("fighter", "fighter", { lvl: 5, res: 3 }); ok(has("W1", "@5", "X5", "Y3") && !has("Y4"), "Fighter: 3 of 5 actions");
await be("vanguard", "vanguard", { lvl: 9, hp: 24, boost: true, res: 55 }); ok(has("W2", "@9", "v2w4", "q1") && !has("r1") && count(/[A-T]3/g) === 9, "Vanguard: 24 of 28 health, 55 of 116 resolve in its own colour");
await be("barbarian", "barbarian", { res: 88 }); ok(has("W3", "y8z8") && count(/[A-T]4/g) === 18, "Barbarian: 88 rage");
await be("ranger", "ranger", { res: 60 }); ok(has("W4", "y6z0") && count(/[A-T]3/g) === 15, "Ranger: 60 of 80 focus");
await be("rogue", "rogue", { res: 40, combo: 3 }); ok(has("W5", "Z3") && !has("Z4") && count(/[A-T]2/g) === 13, "Rogue: 40 of 60 energy, 3 combo points");
await be("cleric", "cleric", { res: 64 }); ok(has("W6") && count(/[A-T]2/g) === 13, "Cleric: 64 faith");
await be("bard", "bard", { res: 45 }); ok(has("W7") && count(/[A-T]4/g) === 9, "Bard: 45 inspiration");
await be("summoner", "summoner", { res: 48, locked: 45 }); ok(has("W8", "y4z8") && count(/\$/g) === 9, "Summoner: 48 mana, 45 held by minions");
await be("necromancer", "necromancer", { res: 14 }); ok(has("W9", "y1z4") && count(/[A-T]3/g) === 12, "Necromancer: 14 of 24 souls");
// 0.64.0: how many summons are out. Real entities, so the count follows what the scripts count
{
  const dp = { "mcrpg:owner": "J" }, out = (kind, n, more = {}) => { p.dp[kind === "minion" ? "mcrpg:minions" : "mcrpg:risen"] = JSON.stringify(Array.from({ length: n }, (_, i) => { const e = addMob(`${kind}${i}`, 1, 0, { type: kind === "minion" ? "mcrpg:spirit_wolf" : "mcrpg:risen_zombie" }); Object.assign(e.dp, dp, i ? {} : more); return kind === "minion" ? [e.id, "mcrpg:spirit_wolf", 20] : [e.id, "mcrpg:risen_zombie"]; })); };
  ok(title.includes("{0}{_4}"), "Necromancer level 12, nobody raised: 0/4");
  out("risen", 3); await be("three risen", "necromancer", { res: 9 }); ok(has("{3}{_4}"), "three risen: 3/4");
  out("risen", 2, { "mcrpg:champion": true }); await be("champion", "necromancer", { lvl: 9, res: 9 }); ok(has("{3}{_3}") , "a champion takes two places; below level 10 the most is 3");
  await be("no minions", "summoner", { res: 90 }); ok(has("{0}") && !has("{_"), "Summoner: 0, with no limit shown");
  out("minion", 2); await be("two minions", "summoner", { res: 48, locked: 45 }); ok(has("{2}") && !has("{_"), "two minions: 2");
  out("minion", 12); await be("twelve minions", "summoner", { res: 48, locked: 45 }); ok(has("{1_}{2}"), "twelve: 12");
}
// odd states
await be("low", "mage", { hp: 0.6, res: 5 }); ok(has("a1", "w1") && !has("b1") && has("!"), "almost dead: one piece of the bar, 1 health; Firebolt costs more than the mana left");
await be("hurt", "cleric", { hp: 19.9, res: 100 }); ok(has("s1", "v2w0") && !has("t1"), "19.9 of 20 health isn't drawn as full");
await be("poison", "ranger", { hp: 9, res: 80, fx: ["poison"] }); ok(has("i2") && !has("a1"), "poison: green"); ok(count(/[A-T]3/g) === 20, "a full bar is full");
await be("wither", "bard", { hp: 9, res: 0, fx: ["wither", "poison"] }); ok(has("i3") && !has("i2") && count(/[A-T]4/g) === 0 && has("z0"), "wither: black, also over poison; an empty bar is empty");
await be("golden", "barbarian", { hp: 20, res: 100, fx: ["absorption"] }); ok(has("{gold}", "t1", "x1y0z0"), "golden apple: gold rim");
await be("layers", "mage", { lvl: 50, hp: 20, res: 330, xp: 1 }); ok(has("U5V0", "x3y3z0", "A4", "T3") && count(/</g) === 10, "Mage level 50 with 330 mana: green and rose layers");
await be("locked", "summoner", { res: 20, locked: 80 }); ok(count(/\$/g) === 16 && count(/[A-T]1/g) === 4, "Summoner: most of the mana held");
await be("souls", "necromancer", { res: 24, hp: 20 }); ok(count(/[A-T]3/g) === 20, "24 of 24 souls");
// bars that grew: the same 20 pieces, each worth more, and up to 11 gems
await be("vg50", "vanguard", { lvl: 50, res: 150 }); ok(has("x1y5z0") && count(/[A-T]3/g) === 15, "Vanguard level 50: 150 of 200 fills three quarters");
await be("rage50", "barbarian", { lvl: 50, res: 150 }); await be("sum50", "summoner", { lvl: 50, res: 105, locked: 95 }); ok(has("x1y0z5") && count(/\$/g) === 10 && count(/[A-T]1/g) === 10, "Summoner level 50: a dragon and an imp lock 95 of 200, 105 are free");
await be("sumall", "summoner", { lvl: 50, res: 0, locked: 200 }); ok(has("z0") && count(/\$/g) === 20 && count(/[A-T]1/g) === 0, "all of it locked: padlocks from end to end");
await be("sum100", "summoner", { lvl: 100, res: 300 }); ok(has("x3y0z0") && count(/[A-T]1/g) === 20, "level 100: 300 of 300");
for (const [n, lvl, res, all] of [["seven30", 30, 7, 7], ["eight", 50, 6, 8], ["ten", 100, 7, 10]]) { await be(n, "fighter", { lvl, res }); ok(has(`X${all}`, `Y${res}`) && !has(`Y${res + 1}`), `Fighter level ${lvl}: ${res} of ${all} actions`); }
await be("seven", "fighter", { lvl: 10, res: 6.9 }); ok(has("X6", "Y6") && !has("Y7"), "Fighter: 6 of 6 actions");
await be("noclass", undefined, { hp: 13 }); ok(has("{none}", "v1w3", "m1") && !/W\d/.test(title), "no class yet: health is still shown");
p.getGameMode = () => "creative"; await be("creative", "mage", { res: 72 }); ok(!/W\d|w\d/.test(title) && has("#"), "Creative: no card, the slot stays"); p.getGameMode = () => "survival";
// the bar and messages
await be("hold", "mage", { res: 72, hold: 21 }); ok(has("{hold}||||||") && !has("|||||||") && sub.startsWith(`spellicon:${ICON_CODE.meteor}`) && bar.at(-1) === "!:hMeteor", "holding: the held skill's icon, name and 6 of 10");
// 0.63.0: no text when something doesn't work: a part of the card glows for a moment
for (const [part, cls] of [["bar", "mage"], ["bar", "fighter"], ["heart", "barbarian"], ["who", "vanguard"]]) {
  await be(`glow_${part}_${cls}`, cls, { res: 3 }); const plain = title; F.refuse(p, part); title = H.buildHud(p).title; states.at(-1).title = title;
  ok(!/{(bar|heart|who)}/.test(plain) && title === plain + `{${part}}` && !bar.length, `${cls}: ${part} glows, with no text`);
  await run(26); ok(H.buildHud(p).title.search(/{(bar|heart|who)}/) < 0, "and stops after a second");
}
await be("news", "summoner", { res: 70, locked: 20, say: () => { N.notify(p, "§7Wisp sent away. §a25 mana §7is free again."); N.notify(p, "§a+14 XP §7Summoner level 12"); N.notify(p, "§dSecond Life: §7your Spirit Wolf gets back up"); } });
ok(bar.at(-1).startsWith("!:l") && bar.at(-1).split("\n").length === 3, "news: three lines together");
await be("long", "vanguard", { hp: 22, boost: true, res: 100, lvl: 50, fx: ["poison"], say: () => N.notify(p, "§eFree a slot in your bag: scrolls on your gear want to come back") }); ok(bar.at(-1).split("\n").length === 2, "a long line takes two rows");
// 0.25.2: all three of the game's layouts have a card, news, a spell row, room for the chat, and the game's own hearts exactly while there is no card
{
  const ui = JSON.parse(fs.readFileSync(process.env.RB_ITEMS + "/../../resource_pack/ui/hud_screen.json", "utf8")), txt = (o) => JSON.stringify(o ?? {});
  const L = { tv: ["#hud_visible_centered", "centered_gui_elements_at_bottom_middle"], touch: ["#hud_visible_centered_touch", "centered_gui_elements_at_bottom_middle_touch"], pocket: ["#hud_visible_not_centered", "not_centered_gui_elements"] };
  for (const [n, [bind, panel]] of Object.entries(L)) {
    const place = ui[`rb_card_${n}`], card = place.controls.find((c) => c["card@hud.rb_group_if"])?.["card@hud.rb_group_if"], kids = ui[panel].modifications[0].value, h = kids.find((c) => c.rb_hearts)?.rb_hearts.controls;
    const no = h?.[1]["no_card@hud.rb_group_unless"], yes = h?.[2]["with_card@hud.rb_group_if"];
    ok(place.bindings[0].binding_name === bind && card.$tok === "{card}" && card.controls[0]["card@hud.rb_card"] && txt(place).includes("hud.rb_news") && kids.some((c) => c["rb_spells@hud.rb_spells"])
      && ["rb_room_tv", "rb_room_touch"].some((r) => ui[r].bindings.some((b) => b.binding_name === bind)) && ui.root_panel.modifications[0].value.some((c) => c[`rb_card_${n}@hud.rb_card_${n}`]), `${n}: card, news, spells and room for the chat`);
    ok(["heart_rend", "armor_rend"].every((x) => ui[`${panel}/${x}`].ignored) && h[0]["data@hud.spellui_data_title"] && no.$tok === "{card}" && no.controls[0]["heart_rend@hud.heart_renderer"] && no.controls[1]["armor_rend@hud.armor_renderer"]
      && yes.$tok === "{card}" && !txt(yes).includes("heart") && yes.controls[0]["armor_rend@hud.armor_renderer"], `${n}: hearts exactly while there is no card, armor always`);
  }
  for (const s of states) ok(s.title.includes("{card}") === (s.name !== "creative") && (!s.title.includes("{card}") || /[uvw]\d/.test(s.title)), `${s.name}: ${s.name === "creative" ? "no card (nor hearts, in Creative)" : "a card with a health number"}`);
}
// every code the screen file asks for: 6,000 random states, none may be mistaken for another; and the file holds together
const ui = JSON.parse(fs.readFileSync(process.env.RB_ITEMS + "/../../resource_pack/ui/hud_screen.json", "utf8")), RP = process.env.RB_ITEMS + "/../../resource_pack/";
const asked = new Set(), wrong = [];
(function walk(o, name) {
  const kids = o.controls?.map((c) => Object.entries(c)[0]) ?? [], data = kids.some(([k]) => k.startsWith("data@hud.spellui_data_title"));
  for (const [k, b] of kids) {
    const tpl = k.split("@")[1]?.replace("hud.", ""), base = ui[tpl] ?? {};
    if (k.includes("@hud.") && !ui[tpl]) wrong.push(`${name}/${k}: no such template`);
    if ([...(base.bindings ?? []), ...(b.bindings ?? [])].some((x) => x.source_control_name === "data" && x.resolve_sibling_scope) && !data) wrong.push(`${name}/${k}: no data control beside it`);
    if (b.$tok) asked.add(b.$tok); for (const x of JSON.stringify(b.bindings ?? []).matchAll(/#preserved_text - '([^']+)'/g)) asked.add(x[1]);
    if (/spell_ui/.test(b.texture ?? "") && !b.texture.endsWith("ui/none") && !fs.existsSync(RP + b.texture + ".png")) wrong.push(`${name}/${k}: no picture ${b.texture}`);
    walk(b, k);
  }
})({ controls: Object.entries(ui).filter(([, v]) => v?.type || v?.controls).map(([k, v]) => ({ [k]: { ...v, bindings: undefined } })) }, "hud_screen.json");
ok(!wrong.length, `the screen file holds together (${asked.size} codes)${wrong.slice(0, 3).map((x) => "\n     " + x).join("")}`);
let clash = 0; const R = (n) => Math.floor(Math.random() * n), pick = (a) => a[R(a.length)];
for (let i = 0; i < 6000 && clash < 4; i++) {
  const c = pick(Object.keys(HELD)), cap = { fighter: 11, necromancer: 20, rogue: 60, ranger: 80, mage: 480 }[c] ?? 100, locked = c === "summoner" ? R(81) : 0;
  H.setHudSource(() => ({ mana: Math.min(R(cap + 1), 100 - locked + (c === "mage" ? 400 : 0)), maxMana: c === "mage" || c === "summoner" ? 100 : c === "fighter" ? 10 : cap, capacity: cap, locked, layer: c === "mage" ? 0 : C.CLASS[c].layer, showSlot: R(2) > 0, cost: R(50), icon: "firebolt",
    hold: R(3) ? undefined : { steps: R(11), name: "", round: 0 }, card: { health: R(290) / 10, maxHealth: pick([20, 28]), golden: !R(4), meals: pick([[], ["bowl"], ["plate", "sweet"], ["sweet", "bowl"]]), sick: pick(["poison", "wither", undefined]), index: R(20) ? C.CLASSES.indexOf(C.CLASS[c]) : undefined, level: 1 + R(50), xp: Math.random(), amount: R(cap + 1), actions: c === "fighter" ? 4 + R(8) : 0, combo: c === "rogue" ? R(6) : 0, summons: c === "summoner" ? R(15) : c === "necromancer" ? R(5) : undefined, summonsMax: c === "necromancer" ? pick([3, 4]) : undefined } })); st(p).glow = Object.fromEntries(["bar", "heart", "who"].map((x) => [x, R(3) ? 0 : 1e9]));
  const t = H.buildHud(p).title.slice("spellhud=".length), want = new Set();
  for (const m of t.matchAll(/\{\w+\}|([<|])\1*|[XY]\d+|[a-zA-Z@][\d*$]|./g)) for (let n = m[1] ? 1 : m[0].length; n <= m[0].length; n++) want.add(m[0].slice(0, n));
  for (const code of asked) if (("spellhud=" + t).includes(code) !== want.has(code)) { clash++; console.log("     ", code, "in", t); break; }
}
ok(!clash, "no code can be mistaken for another");
(await import("./s/engine/hud_source.js")).useSpellBookHud(); st(p).glow = {};
// messages in time, with the HUD loop running
const s = st(p), at = () => bar.at(-1);
await be("-", "mage", { res: 72 }); await run(70); bar = [];
N.aim(p, "§aSkill shot ready", 40); N.notify(p, "§a+5 XP"); await run(20); ok(at() === "!:h§aSkill shot ready", "news doesn't push a word under the crosshair away"); await run(24); ok(at() === "!:l§a+5 XP", "and shows once it's over");
N.notify(p, "§a+9 XP"); ok(at() === "!:l§a+9 XP", "the same news with a new number takes the old line's place");
await run(70); N.notify(p, "§bYou are home"); ok(at() === "!:l§bYou are home", "old lines are gone after 3 seconds");
bar = []; N.aim(p, "§aSkill shot ready", 30); await run(20); ok(at() === "!:h§aSkill shot ready", "a word under the crosshair"); await run(16); ok(at() === "!:", "and it's taken away when its time is up");
await run(60); bar = []; s.hold = { start: system.currentTick, typeId: HELD.mage, shots: 0, full: 30 }; await run(14); ok(at() === "!:hMeteor" && title.includes("{hold}|"), "holding shows the name and the bar"); s.hold = null; await run(6); ok(at() === "!:" && !title.includes("{hold}"), "letting go takes both away");
let sent = 0; p.onScreenDisplay.setTitle = () => { sent++; }; p.hp = 11; await run(2); ok(sent >= 1, "a hit shows within a tenth of a second"); C.RESOURCES.mana.perSec = 0; sent = 0; await run(80); ok(sent <= 3, `standing still sends little (${sent} in 4 seconds)`);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(states.filter((x) => x.name !== "-"), null, 1));
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
