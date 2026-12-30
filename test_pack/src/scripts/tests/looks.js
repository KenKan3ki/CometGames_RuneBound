// 10. The 14 scrolls with new models, cast one after another. 11 to 13. Tollshell, Fathom and the Shipwreck Tools.
import { EquipmentSlot } from "@minecraft/server";
import { castAction } from "../engine/cast.js";
import { get } from "../engine/registry.js";
import { bagOf, inputOf, useWord } from "./kit.js";

const WEAPON = { ranger: "minecraft:bow", vanguard: "minecraft:mace", necromancer: "mcrpg:scythe", rogue: "mcrpg:dagger", cleric: "mcrpg:sceptre", barbarian: "minecraft:iron_axe", mage: "mcrpg:wand", fighter: "minecraft:iron_sword" };
export const SPELLS = ["caltrops", "net_shot", "bear_trap", "wild_hunt", "rally_banner", "stone_bastion", "bone_prison", "bone_wall", "straw_decoy", "holy_hammer", "beacon_of_hope", "rockslide", "frozen_tomb", "sword_wall"];
const EACH = 130, READY = 30;
export const models = {
  id: "models", name: "New scroll models", where: "one", minutes: 2,
  intro: "The 14 scrolls with new 3D models go off by themselves, one every few seconds. Stand still, look at the husk in front of you, and watch.",
  start(t) {
    Object.assign(t.d, { at: -1, none: [] });
    t.every(40, () => { try { t.p.addEffect("resistance", 100, { amplifier: 4, showParticles: false }); } catch { /* dead */ } });
    nextSpell(t);
  },
  lines(t) { const id = SPELLS[t.d.at]; return id ? [`${t.d.at + 1} of ${SPELLS.length}: ${get(id).name}`, "Does the model look right, stand on the ground and move?"] : []; },
  buttons(t) { return [["Next one", () => nextSpell(t)]]; },
  result(t) { const d = t.d, wrong = d.wrong ?? []; return { v: d.at < SPELLS.length ? "part" : d.none.length || wrong.length ? "bad" : "ok", n: `${Math.min(d.at, SPELLS.length)} shown${d.none.length ? `; no model ${d.none.join(", ")}` : ""}${wrong.length ? `; looked wrong ${wrong.join(", ")}` : ""}` }; },
  spawned(t, ev) { if (ev.entity.typeId === "mcrpg:fx_model") t.models = (t.models ?? 0) + 1; },
};
function nextSpell(t) {
  const { d, p } = t, id = SPELLS[++d.at], turn = t.turn = (t.turn ?? 0) + 1, then = (ticks, fn) => t.later(ticks, () => { if (t.turn === turn) fn(); });
  if (!id) return t.pick("Did any model look wrong? Floating, sunk in the ground, facing the wrong way, not moving.", SPELLS.map((x) => get(x).name), (list) => { d.wrong = list; t.done(); });
  const def = get(id), typeId = WEAPON[def.cls], action = typeId === "minecraft:bow" ? "draw" : "use";
  t.be(def.cls);
  t.hold(t.weapon(typeId, { [action]: [id] }));
  if (!p.dimension.getEntities({ tags: ["rbtest"], type: "minecraft:husk", location: p.location, maxDistance: 24 }).length) t.spawn("minecraft:husk", t.spot(6));
  t.good(`${d.at + 1} of ${SPELLS.length}: ${def.name}`);
  then(READY, () => { t.models = 0; t.fill(); castAction(p, action); });
  then(READY + 60, () => { if (!t.models) d.none.push(def.name); });
  then(EACH, () => nextSpell(t));
  return undefined;
}

/** The short second try of the scroll that showed nothing (1.0.8): once at the ground, once at the sky, where the arrow hits nothing. */
const AIM = { ground: "Look at the ground a few blocks in front of you. The Bear Trap goes off by itself in 5 seconds.", sky: "Now look halfway up at the sky, not straight up: straight up is kept for the imbue seal, so no skill goes off there. It goes off again in 5 seconds, and should land on the ground ahead of you." };
export const bear = {
  id: "bear", name: "Bear Trap", where: "one", minutes: 1,
  intro: "The one scroll that showed no model last time. It goes off by itself, twice: you only look where the book says.",
  start(t) {
    t.be("ranger");
    t.hold(t.weapon("minecraft:bow", { draw: ["bear_trap"] }));
    aim(t, "ground");
  },
  lines(t) { return [AIM[t.d.step]]; },
  result(t) { const d = t.d, one = (k) => (d[k] === undefined ? "?" : d[k] ? `after ${d[k]}t` : "no model"); return { v: d.looks === undefined ? "part" : d.looks && d.ground && d.sky ? "ok" : "bad", n: `ground ${one("ground")} sky ${one("sky")} up ${d.pitch ?? "?"} looks ${d.looks === undefined ? "?" : +d.looks}` }; },
  spawned(t, ev) { if (ev.entity.typeId === "mcrpg:fx_model" && t.at) t.d[t.d.step] ||= t.now() - t.at; },
};
function aim(t, step) {
  t.d.step = step; t.at = 0;
  t.say(AIM[step]);
  t.later(100, () => { t.d[step] = 0; t.at = t.now(); if (step === "sky") t.d.pitch = Math.round(-t.p.getRotation().x); t.fill(); t.good("Bear Trap!"); castAction(t.p, "draw"); });
  t.later(240, () => (step === "ground" ? aim(t, "sky") : t.ask("Did you see a trap on the ground both times, and did it look right?", "Yes, both", "No", (y) => { t.d.looks = y; t.done(); })));
}

export const tollshell = {
  id: "tollshell", name: "Tollshell", where: "one", minutes: 1,
  intro: "The hermit crab in a fallen bell. It drops in front of you. It leaves you alone until you hit it.",
  start(t) {
    t.survive();
    t.hold("minecraft:iron_sword");
    const e = t.spawn("test:tollshell", t.spot(5));
    t.crab = e.id;
    Object.assign(t.d, { hits: 0, back: 0 });
    t.every(20, () => { try { t.p.getComponent("minecraft:health").resetToMaxValue(); } catch { /* dead */ } });
    t.say("Hit it once, then stand still: let it hit down a few times, and see it hide in its bell. Watch its size and the bell.");
  },
  lines(t) { return ["Hit it once, then let it hit down a few times, and see it hide. Watch its size and the bell.", `You hit it ${t.d.hits} times, it hit you ${t.d.back} times.`]; },
  buttons(t) { return [["I've seen enough", () => crabLooks(t)]]; },
  result(t) { return { v: t.d.looks === undefined ? "part" : t.d.looks && t.d.size ? "ok" : "bad", n: `hit ${t.d.hits} hit-back ${t.d.back} died ${t.d.died ? 1 : 0} size ${t.d.size === undefined ? "?" : +t.d.size} looks ${t.d.looks === undefined ? "?" : +t.d.looks}` }; },
  hurt(t, ev) {
    const by = ev.damageSource.damagingEntity;
    if (ev.hurtEntity.id === t.crab && by?.id === t.p.id) t.d.hits++;
    if (ev.hurtEntity.id === t.p.id && by?.id === t.crab) t.d.back++;
  },
  died(t, ev) { if (ev.deadEntity.id === t.crab) { t.d.died = true; t.later(40, () => crabLooks(t)); } },
};
const crabLooks = (t) => t.ask("When it hit down and when it hid, did the crab keep its size, with the bell always on it?", "Yes", "No", (s) => { t.d.size = s; t.ask("Did the rest look, move and sound right?", "Yes", "Something was off", (y) => { t.d.looks = y; t.done(); }); });

const SUIT = { Head: "test:fathom_helmet", Chest: "test:fathom_chestplate", Legs: "test:fathom_leggings", Feet: "test:fathom_boots" };
export const fathom = {
  id: "fathom", name: "Fathom armor", where: "one", minutes: 1,
  intro: "You wear the diving suit for a moment, and the camera shows you from the front, then from behind. Walk and crouch while you look.",
  start(t) {
    const worn = t.p.getComponent("minecraft:equippable");
    t.wear(Object.entries(SUIT).map(([slot, id]) => [EquipmentSlot[slot], id]));
    t.d.on = Object.entries(SUIT).filter(([slot, id]) => worn.getEquipment(EquipmentSlot[slot])?.typeId === id).length;
    show(t);
  },
  finish(t) { t.p.camera.clear(); },
  lines() { return ["Walk, turn and crouch. Look for gaps, and for parts that poke through."]; },
  buttons(t) { return [["Show me again", () => show(t)], ["I've seen enough", () => suitLooks(t)]]; },
  result(t) { return { v: t.d.looks === undefined ? "part" : t.d.looks && t.d.on === 4 ? "ok" : "bad", n: `worn ${t.d.on}/4 looks ${t.d.looks === undefined ? "?" : t.d.looks ? 1 : 0}` }; },
};
function show(t) {
  t.say("Walk, turn and crouch. The camera is in front of you first, then behind you.");
  t.p.camera.setCamera("minecraft:third_person_front");
  t.later(160, () => t.p.camera.setCamera("minecraft:third_person"));
  t.later(320, () => { t.p.camera.clear(); suitLooks(t); });
}
const suitLooks = (t) => { if (!t.asked) { t.asked = true; t.p.camera.clear(); t.ask("Does the suit fit your body?", "Yes", "Something is off", (y) => { t.d.looks = y; t.done(); }); } };

const JOBS = [
  ["test:anchor_pickaxe", "minecraft:stone", "Break the stone with the anchor pickaxe", (id) => id === "minecraft:air"],
  ["test:rudder_axe", "minecraft:oak_log", "Use the rudder axe on the log, to strip it", (id) => id === "minecraft:stripped_oak_log"],
  ["test:oar_shovel", "minecraft:grass_block", "Use the oar shovel on the grass block to its left, to make a path", (id) => id === "minecraft:grass_path"],
  ["test:boathook_hoe", "minecraft:grass_block", "Use the boathook hoe on the last grass block, to till it", (id) => id === "minecraft:farmland"],
];
export const tools = {
  id: "tools", name: "Shipwreck Tools", where: "one", minutes: 1,
  intro: "Four tools and four blocks in a row in front of you.",
  start(t) {
    t.survive();
    t.d.ok = [];
    t.blocks = JOBS.map(([, block], i) => t.put(block, t.spot(3, 2 - i, true)));
    for (const [id] of JOBS) t.give(id);
    t.every(5, () => {
      if (t.asked) return;
      JOBS.forEach(([id, , , done], i) => { if (!t.d.ok.includes(id) && done(t.p.dimension.getBlock(t.blocks[i])?.typeId)) { t.d.ok.push(id); t.good(`Seen: ${t.d.ok.length} of 4`); } });
      if (t.d.ok.length === 4) toolLooks(t);
    });
    t.say(`From right to left: stone, log, grass, grass. Break the stone, then ${useWord(t.p)} with the other three on their own block. The test book lists them.`);
  },
  lines(t) { return JOBS.map(([id, , text]) => `${t.d.ok.includes(id) ? "§2[x]" : "§8[  ]"} ${text}§r`); },
  buttons(t) { return [["The rest doesn't work", () => toolLooks(t)]]; },
  result(t) {
    const left = JOBS.filter(([id]) => !t.d.ok.includes(id)).map(([id]) => id.replace("test:", ""));
    return { v: t.d.looks === undefined ? "part" : left.length || !t.d.looks || !t.d.worn ? "bad" : "ok", n: `${t.d.ok.length}/4${left.length ? ` not ${left.join(", ")}` : ""} wear ${t.d.worn ?? "?"} looks ${t.d.looks === undefined ? "?" : t.d.looks ? 1 : 0} ${inputOf(t.p)}` };
  },
};
function toolLooks(t) {
  t.asked = true;
  const bag = bagOf(t.p);
  t.d.worn = 0;
  for (let i = 0; i < bag.size; i++) { const it = bag.getItem(i); if (JOBS.some(([id]) => id === it?.typeId) && it.getComponent("minecraft:durability")?.damage) t.d.worn++; }
  t.ask("Did the four tools look right in your hand?", "Yes", "Something was off", (y) => { t.d.looks = y; t.done(); });
}
