// What the stats screen shows (stats_screen.js draws it). Everything is read from the files that use the numbers.
import { SCYTHES, TOOLS, WANDS, toolOf } from "./config.js";
import { CLASS, RESOURCES, classOf, getRes, levelOf, resOf, weaponClassOf, wholeBar } from "./classes.js";
import { SET_CLASS, bonusOf, piecesOf, setBonusText, setName } from "./armor_sets.js";
import { units } from "./codex.js";
import { equippedGear, sealsOf } from "./gear.js";
import { chargeOf, imbueSealOf, refillOf } from "./imbue.js";
import { GATES, LAST_SIGIL, MAX_LEVEL, levelCap, masteryOf, openGates } from "./levels.js";
import { sealProduct } from "./mana.js";
import { SOULS_PER_DEATH } from "./necro.js";
import { heldType } from "./player.js";
import { all, get, iconPath } from "./registry.js";
import { barGain, trickle } from "../food/meal_effect.js";

/**
 * Side skills (farming, cooking, mining...): none are built yet, so the list is empty and the stats screen shows no tab for
 * them. To add one, put a line here; the "Side skills" tab appears by itself, with a row and an XP bar for each:
 *   { id: "farming", name: "Farming", icon: "textures/items/iron_hoe",
 *     level: (player) => 3, share: (player) => 0.4,            // the level, and how full the bar to the next one is (0 to 1)
 *     note: (player) => "Crops drop 6% more" }                 // optional: what the level gives
 * @type {{ id: string, name: string, icon: string, level: (p: any) => number, share: (p: any) => number, note?: (p: any) => string }[]}
 */
export const SIDE_SKILLS = [];

/** A class's skills in the order it learns them. */
export const skillsOf = (cls) => all().filter((d) => d.type === "spell" && d.cls === cls)
  .sort((a, b) => (a.level ?? 1) - (b.level ?? 1) || a.name.localeCompare(b.name));
/** Has the player reached the level this skill needs? */
export const canUse = (player, def) => levelOf(player, def.cls) >= (def.level ?? 1);

const num = (n) => String(Math.round(n * 10) / 10);
const book = (name) => `textures/spellbook/book/${name}`;

/** How a class's bar fills, as [name, value]: "Refill" "+5 a second", or "Per heart lost" "+10". */
function refill(player, cls, seals) {
  const mine = classOf(player) === cls, meal = mine ? barGain(player) : 1, slow = mine ? trickle(player, cls) : 1;   // a bowl meal
  const r = resOf(cls), perHeart = (hp) => `+${num(hp * 2)} ${units(cls)}`;
  if (r.perDamageTaken) return ["Per heart lost", perHeart(r.perDamageTaken * meal * bonusOf(player, cls, "gain", 1))];
  if (r.perDamageDealt) return ["Per heart dealt", perHeart(r.perDamageDealt * meal)];
  if (r.perNearbyDamage) return ["Per heart dealt", `+${num(r.perNearbyDamage * 2 * meal)}`];
  if (r === RESOURCES.souls) return ["Each death", `+${bonusOf(player, cls, "souls", SOULS_PER_DEATH)} souls`];
  if (r.perSec < 1) return ["Refill", `1 every ${num(1 / (r.perSec * slow))} s`];
  return ["Refill", `+${num(r.perSec * slow * bonusOf(player, cls, "regen", 1) * (cls === "mage" ? sealProduct(seals, "regenMult") : 1))} a second`];
}

/** Bonus damage on class skills from the held weapon and mastery, in percent. */
function skillDamage(player, cls) {
  const t = heldType(player), mine = weaponClassOf(t) === cls;
  const weapon = mine ? TOOLS[toolOf(t)].power * ((WANDS[t] ?? SCYTHES[t])?.power ?? 1) : 1;
  return Math.round((weapon * (1 + 0.01 * masteryOf(player, cls)) - 1) * 100);
}

/** The short stats of one class: { icon, name, value }. Health and the like only show for the class you're playing. */
export function shortStats(player, cls) {
  const out = [], active = classOf(player) === cls, gear = equippedGear(player), seals = sealsOf(gear);
  const add = (icon, name, value) => out.push({ icon, name, value });
  if (active) {
    let h; try { h = player.getComponent("minecraft:health"); } catch { /* left */ }
    if (h) add(book("st_heal"), "Hearts", `${num(h.currentValue / 2)} of ${num(h.effectiveMax / 2)}`);
  }
  const max = Math.floor(wholeBar(player, cls, seals));
  add(book("st_mana"), resOf(cls).name, active ? `${Math.floor(getRes(player, cls))} of ${max}` : `max ${max}`);
  add(book("st_time"), ...refill(player, cls, seals));
  if (active) add(book("st_damage"), "Skill damage", `+${skillDamage(player, cls)}%`);
  const skills = skillsOf(cls), next = skills.find((d) => !canUse(player, d));
  add(iconPath(CLASS[cls].basic), "Skills", `${skills.filter((d) => canUse(player, d)).length} of ${skills.length}`);
  if (next) add(iconPath(next.id), "Next skill", `at level ${next.level}`);
  add(CLASS[cls].icon, "Weapon", CLASS[cls].weaponName);
  return out;
}

/** The long ones, a full line each: the next gate, the class's armor sets (the one you wear most of first), and your imbue seal. There's room for three. */
export function longStats(player, cls) {
  const cap = levelCap(player), gate = GATES.find((g) => g.lvl === cap && !openGates(player).has(g.lvl));
  const out = [gate ? { icon: `textures/items/mcrpg_${gate.sigil}`, name: `Next gate: level ${gate.lvl}`, value: gate.how }
    : { icon: LAST_SIGIL, name: "Every gate is open", value: `Level ${MAX_LEVEL}, then mastery` }];
  const hand = classOf(player) === cls ? equippedGear(player).find((g) => g.part === "hand") : undefined, seal = hand && imbueSealOf(hand.data);
  const sets = Object.keys(SET_CLASS).filter((k) => SET_CLASS[k] === cls).map((set) => ({ set, worn: piecesOf(player, set) })).sort((a, b) => b.worn - a.worn);
  for (const { set, worn } of sets.slice(0, seal ? 1 : 2)) out.push({ icon: `textures/items/${set}_chestplate`, name: `${setName(set)} set: ${worn === 4 ? "complete" : `${worn} of 4`}`,
    value: setBonusText(set).replace(/^./, (c) => c.toUpperCase()) });
  if (seal) {
    const full = Math.floor(chargeOf(player, hand.id ?? hand.stack.typeId, refillOf(hand.data)));
    out.push({ icon: iconPath(seal), name: get(seal).name, value: full >= 100 ? "Ready: look up + right-click" : `${full}% full` });
  }
  return out;
}
