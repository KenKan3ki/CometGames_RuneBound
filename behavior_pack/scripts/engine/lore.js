// Item lore: the lines under an item's name when you point at it (John, Dec 24: "crucial information like how much mana it
// costs/minimum lvl needed to use that spell/what class it belongs to").
//
// Nothing is written by hand here: every number comes from the file that uses it (facts.js for skills, runes and seals;
// config.js, armor_sets.js, relics.js, levels.js), so changing a skill's cost changes its lore too. Items players already have are
// rewritten the next time they're carried (lore_stamp.js).
//
//   itemLore(typeId)     the lines for an item of this add-on ([] for anything else)
//   newItem(typeId, n)   a new item with its lore already on it
// Skills, runes and seals bound to a weapon or armour are listed under these lines by gear.js (loreOf).
//
// The game allows 20 lines of 50 characters, colour codes included. In case it counts bytes, § and · count as two here.
import { ItemStack } from "@minecraft/server";
import { ARCANE_TABLE, CLASS_TABLE, HAMMER_FALL, KIND_NAME, MANA_CRYSTAL, MANA_CRYSTAL_BONUS, MANA_CRYSTAL_MAX, RELICS, TOOLS, WANDS, gearSize, isHammer, takesMace, weaponKind } from "./config.js";
import { CLASS, canHold, weaponClassOf } from "./classes.js";
import { SET_BONUS, armorSetOf, setBonusText, setName } from "./armor_sets.js";
import { FASTER, sourceOf } from "./charges.js";
import { plainTrinket } from "./compass.js";
import { ELEMENT_NAME } from "./codex.js";
import { aboutText, factsOf } from "./facts.js";
import { atLevel, growthLine, shownLevel } from "./growth_text.js";
import { MAX_LEVEL, SIGILS } from "./levels.js";
import { TRINKETS } from "./relics.js";
import { get, idOfType, isBookType } from "./registry.js";
import { CHEESE_ITEM, KINDS, MEAL, clock, inBowl, secondsOf } from "../food/meals.js";
/** 0.30.0: the items of the Scribing Desk. */
const NOTES = { "mcrpg:rune_plane": ["6", "Fast, for one", "Put it on the ground and get on. Move forward to fly where you look, back to back up, and jump takes you up. You can't cast while you steer. It burns Refined Amethyst: a full one lasts 5 minutes. Crouch and use its crystal to open the slot, or the hull with an empty hand to pack it up."], "mcrpg:rune_airship": ["6", "Slow, for you and three friends", "Put it on open ground: it's 8 blocks long and 5 high. Whoever gets on first flies it: move forward to go where you look, back to back up, and jump takes it up. The pilot can't cast, the others can. It burns Refined Amethyst: a full one lasts 10 minutes. Crouch and use it to open its slot and chest. Once the chest is empty, crouch and use the hull with an empty hand to pack it up."], "mcrpg:rune_sling": ["6", "Throws you far", "Put it on open ground and get on. Look where you want to go: after three chimes it throws you there, and you land softly. Crouch and use it with an empty hand to pack it up."], "mcrpg:rune_raft": ["6", "A floor that flies, for five", "Get on in front: move forward to go where you look, back to back up, and jump takes it up. Sit while it flies. Get off and stand on it: it stays up as long as somebody is on it. It burns Refined Amethyst while it flies: a full one lasts 10 minutes. Crouch and use its crystal to open the slot. On the ground, crouch and use the deck with an empty hand to pack it up."], "mcrpg:rune_lift": ["6", "Goes straight up and down, for four", "Put it where you want to climb and get on. Move forward to go up, back to go down. Let go and it stops. Get off onto a tower or a ledge: it stays where you left it. It burns Refined Amethyst while it is off the ground with somebody on it: a full one lasts 10 minutes. Crouch and use its crystal to open the slot. On the ground, crouch and use the deck with an empty hand to pack it up."], "mcrpg:rune_roadster": ["6", "A car for two", "Put it down and get in: whoever gets in first drives. Move forward to drive where you look, about 12 blocks a second, to a side to turn there, back to back up. It hops up a block in its way. It burns Refined Amethyst while it drives: a full one lasts 10 minutes. Crouch and use its grille to open the slot, or the car with an empty hand to pack it up."], "mcrpg:rune_drill": ["6", "Digs a tunnel 3 by 3", "Put it down and get on. Move forward and it crawls where you look, about 2 blocks a second, and digs a tunnel 3 blocks wide and 3 high ahead of it. The blocks drop as if you mined them. Move back to back up. It leaves bedrock, chests and water alone. It burns Refined Amethyst while it drives: a full one lasts 10 minutes. Crouch and use its crystal to open the slot, or the drill with an empty hand to pack it up."], "mcrpg:rune_ballista": ["6", "Shoots, or guards by itself", "Put it down and get in. It turns where you look: attack to shoot a bolt. Leave it with Refined Amethyst in its slot and it guards: it shoots the nearest monster it can see within 16 blocks. Every bolt takes a little of the crystal: a full one shoots 100. Crouch and use its crystal to open the slot, or the ballista with an empty hand to pack it up."], "mcrpg:rune_forge": ["6", "Smelts five times faster", "Put it down. Use it with something to smelt: it takes the stack. Use it with Refined Amethyst to fuel it. It smelts one item every 2 seconds, a full crystal does 100, and while it works it melts snow and ice around it. Use it with an empty hand to take out what's done. Crouch and use it with an empty hand to get everything back and pack it up."], "mcrpg:rune_bell": ["6", "Calls your summons and pets", "Put it down and use it with Refined Amethyst to fuel it. Use it with an empty hand and it rings: your summons and tamed pets come to it, from anywhere that is loaded in the same world. A summon standing guard at a post stays there. Each ring that brings somebody takes a little of the crystal: a full one rings 20 times. Crouch and use it with an empty hand to get its crystal back and pack it up."], "mcrpg:refined_amethyst": ["d", "Fuel for rune machines", "Mana in a stone. The bar shows what's left once a machine has used some. It fills again by itself, 4 times faster near amethyst."], "mcrpg:refined_amethyst_used": ["d", "Fuel for rune machines", "Fills by itself, 4 times faster near amethyst."], "mcrpg:refined_amethyst_empty": ["7", "Nothing left in it", "Fills by itself, 4 times faster near amethyst."], "mcrpg:trinket_pouch": ["6", "Holds 3 trinkets", "Fill it in your bag, like a bundle. Right-click: use the picked one. Crouch + right-click: pick the next. Ones that work by themselves work in here too."], "mcrpg:butcher_table": ["6", "For meat", "Put a carcass, chicken, rabbit or fish on it, then chop it with a Cleaver."], "mcrpg:cleaver": ["6", "For the Butcher Table", "Right-click the table to chop what lies on it."], "mcrpg:worn_scroll": ["d", "Faded, but still readable", "Right-click: learn a hidden skill of your class and keep its scroll. If nothing happens, come back at a higher level."], "mcrpg:parchment": ["6", "For writing scrolls", "Used at the Scribing Desk, with ink."], "mcrpg:scribing_desk": ["6", "For scrolls", "Write copies of the skills you know."] };

export const MAX_LINES = 20, MAX_CHARS = 50;
/** A line's length as the game may count it (UTF-8 bytes). */
export const sizeOf = (t) => [...t].reduce((n, ch) => n + (ch < "\x80" ? 1 : ch < "\u0800" ? 2 : 3), 0);
/** Letters to a line. With the two colour codes in front ("§r§7") a line stays under MAX_CHARS. */
const WIDTH = 38;
const OWN = /^(mcrpg|origami):/;
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Text broken into lines of at most WIDTH letters. */
function wrap(text, width = WIDTH) {
  const out = [""];
  for (const w of text.split(" ")) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length > width) out.push(w); else out[out.length - 1] = last ? `${last} ${w}` : w;
  }
  return out;
}
/** Plain text in one colour. (§r first: the game draws lore in purple italics otherwise.) */
const say = (color, text) => wrap(text).map((t) => `§r§${color}${t}`);
/** "Cost: 14 mana": the label in grey, the value in a colour. */
function fact(label, value, color = "f") {
  const line = `§r§7${label}: §${color}${value}`;
  if (sizeOf(line) <= MAX_CHARS) return [line];
  const rows = wrap(`${label}: ${value}`, WIDTH - 2);
  return [`§r§7${label}: §${color}${rows[0].slice(label.length + 2)}`, ...rows.slice(1).map((t) => `§r§${color}${t}`)];
}
const GAP = "§r ";

// ---------------------------------------------------------------- each kind of item

/** A skill's, rune's or seal's facts, a line each (facts.js: the Grimoire's page is made from the same list). */
const facts = (def) => factsOf(def).filter((f) => !f.skipLore).flatMap((f) => fact(f.label, f.value, f.color));
function contentLore(def) {
  const cls = CLASS[def.cls];
  const head = def.type === "spell" ? say("d", `${cls?.name ?? "Any class"} ${KIND_NAME[def.kind]} skill${def.element ? ` · ${ELEMENT_NAME[def.element]}` : ""}`)
    : def.type === "rune" ? say("d", def.cls ? `${cls.name} rune` : def.casters ? "Rune · caster classes" : "Rune · any class")
    : say("6", def.imbue ? "Imbue seal · any class" : "Seal · any class");
  const lvl = shownLevel(def), out = [...head, ...facts(atLevel(def, lvl)), GAP, ...say("7", aboutText(def))];
  if (def.type === "spell" && out.length < 14) out.splice(out.indexOf(GAP), 0, ...fact("Right-click", "learn it, and keep it"));
  const grows = growthLine(def, lvl), line = grows ? say("8", grows) : [];
  if (out.length + line.length <= 14) out.splice(out.indexOf(GAP), 0, ...line);
  return out;
}

/** "Holds: 6 slots a trigger, 2 seals". */
function holds(typeId) {
  const { slots, seals } = gearSize(typeId), n = `${seals} seal${seals > 1 ? "s" : ""}`;
  return fact("Holds", `${slots} slots a trigger, ${n}`);
}

const PLAIN = new Set(["name", "gear", "rule", "tool"]);   // a kind with only these has no bonus to tell
function weaponLore(typeId, cls) {
  const kind = weaponKind(typeId) ?? RELICS[typeId];
  const out = [...say("d", `${CLASS[cls].name} weapon`)];
  if (kind?.rule && Object.keys(kind).some((k) => !PLAIN.has(k))) out.push(...say("e", kind.rule));
  if (WANDS[typeId]) out.push(...say("7", `Every wand: spells cost ${Math.round((1 - TOOLS.wand.manaMult) * 100)}% less mana.`));
  if (isHammer(typeId)) out.push(...say("e", `Falls add damage: a heart for each block, ${HAMMER_FALL.most / 2} at most.`));
  if (takesMace(typeId)) out.push(...say("7", "Takes the mace's books too: hold one and tap an anvil. Density or Breach goes on if it has no Sharpness, Smite or Bane."));
  if (canHold(typeId)) out.push(...fact("Hold right-click", "a charged cast, 50% stronger"));
  return [...out, ...holds(typeId)];
}

function armorLore(typeId, set) {
  const b = SET_BONUS[set], out = [];
  if (b) out.push(...say("d", `${CLASS[b.cls].name} armor · ${setName(set)} set`), ...fact("All 4 pieces", setBonusText(set), "e"), ...say("7", `Only while you're a ${CLASS[b.cls].name}.`));
  else out.push(...say("d", "Armor · any class"));
  return [...out, ...holds(typeId)];
}

const span = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`);
function trinketLore(t) {
  const time = t.one ? fact("Uses", "1") : t.charges ? [...fact("Charges", `${t.charges}`), ...fact("One comes back in", span(t.refill * FASTER)), ...(t.ground ? fact("But only", "while you're on the ground", "b") : sourceOf(t).kills ? fact("Or", `${sourceOf(t).kills} mobs dying near you`, "b") : fact("4 times faster", sourceOf(t).text, "b"))] : t.cd > 2 ? fact("Ready again in", `${t.cd} seconds`) : [];
  return [...say("6", "Trinket · any class"), ...time, GAP, ...say("7", `${t.passive ? "By itself" : "Right-click"}: ${t.about(t)}`)];
}

/** 0.31.0: a meal says how much it fills and what it gives. */
function mealLore(m) {
  const k = KINDS[m.kind], s = secondsOf(m, 0), long = clock(s);
  return [...say("6", `${k.name} meal · Cooking ${m.level}`), ...fact("Fills", `${m.fills} of 10 hunger`), GAP, ...say("a", `${upper(k.gives)}${s ? ` for ${long.endsWith(":00") ? `${s / 60} minutes` : long}` : ""}.`), ...(inBowl(m) ? say("7", "You get the bowl back.") : [])];
}

function otherLore(typeId) {
  if (MEAL[typeId]) return mealLore(MEAL[typeId]);
  if (typeId === CHEESE_ITEM.id) return [...say("6", "Food"), GAP, ...say("7", "Three from a milk bucket, at a Kitchen Counter.")];
  if (typeId === "mcrpg:kitchen_counter") return [...say("6", "For cooking"), GAP, ...say("7", "A crafting table for food, with four slots. 49 meals.")];
  if (NOTES[typeId]) return [...say(NOTES[typeId][0], NOTES[typeId][1]), GAP, ...say("7", NOTES[typeId][2])];
  const gate = SIGILS[typeId];
  if (gate) return [...say("6", "Boss sigil · every class"), GAP,
    ...say("7", `Right-click: opens the ${gate.name}, so ${gate.lvl < MAX_LEVEL ? `your classes can pass level ${gate.lvl}` : "your classes can earn mastery"}.`)];
  if (typeId === MANA_CRYSTAL) return [...say("d", "For the Mage"), GAP, ...say("7", `Right-click: +${MANA_CRYSTAL_BONUS} max mana for good, up to +${MANA_CRYSTAL_MAX}.`)];
  if (isBookType(typeId)) return [...fact("Right-click", "every scroll, rune and seal"), ...fact("Crouch + right-click", "your stats")];
  if (typeId === ARCANE_TABLE) return say("7", "Put skills, runes and seals on the gear you hold or wear.");
  if (typeId === CLASS_TABLE) return say("7", "Pick or swap your class, and see your stats. Every class keeps its level.");
  return [];
}

function build(typeId) {
  typeId = plainTrinket(typeId);
  const def = get(idOfType(typeId));
  if (def) return contentLore(def);
  if (TRINKETS[typeId]) return trinketLore(TRINKETS[typeId]);
  const cls = weaponClassOf(typeId), set = armorSetOf(typeId);
  return cls ? weaponLore(typeId, cls) : set ? armorLore(typeId, set) : otherLore(typeId);
}

const cache = new Map();
/** The lore of one of this add-on's items, or [] for anything else (vanilla items keep theirs).
 * @param {string} typeId @returns {string[]} */
export function itemLore(typeId) {
  if (!OWN.test(typeId ?? "")) return [];
  if (!cache.has(typeId)) cache.set(typeId, build(typeId).slice(0, MAX_LINES));
  return cache.get(typeId);
}

// ---------------------------------------------------------------- writing it on items

/** A new item of this add-on with its lore on it, so it stacks with the ones you carry. */
export function newItem(typeId, amount = 1) {
  const stack = new ItemStack(typeId, amount), lore = itemLore(typeId);
  if (lore.length) stack.setLore(lore);
  return stack;
}
