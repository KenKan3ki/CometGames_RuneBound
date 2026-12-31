// The short facts about a skill, rune or seal: which level it needs, what it costs, how hard it hits, where it goes.
// The lore on the item (lore.js) and its Grimoire page (grimoire_screen.js) are both made from this one list, so the two
// always say the same (John, Dec 24: "the lore gives more info than in the grimoire").
//
// Costs, levels, locked mana and seal times are read from the files that use them. A skill's other numbers are the `stats`
// in its own file, most important first: { icon, value, caption }, icon one of damage, heal, time, area, reach, mana.
// Change a number in cast() and change it there and in `text` too; tools/t_grimoire.mjs checks that they agree.
//
// Each fact: { label, value, color, cards }. `cards` are its number cards on the page; a fact without cards is a line there.
// skipLore / skipPage: said another way there (the lore's first line names the class, the page's first line the level).
import { needOf } from "./charge.js";
import { CLASS } from "./classes.js";
import { costLabel, defUnits } from "./codex.js";
import { KIND_NAME, TOOLS, actionLabel } from "./config.js";
import { AMETHYST_MULT, BURST_GROWTH, HIT_GROWTH, HIT_REFILL, IMBUE_MOST, IMBUE_TICKS, KILL_TICKS, LAST, REFILL_TICKS } from "./imbue.js";
import { get } from "./registry.js";
import { SHAPE_NAME, runeCostText } from "./runes.js";
import { MINIONS } from "./summons.js";

/** @typedef {{ icon: string, value: string, caption: string }} Card */
/** @typedef {{ label: string, value: string, color?: string, cards?: Card[], skipLore?: boolean, skipPage?: boolean }} Fact */

const STAT_COLOR = { damage: "c", heal: "a" };
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const listOf = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0] ?? "");

/** A card's caption as a label: "3rd hit" -> "Damage, 3rd hit", "to undead" -> "Damage to undead". */
function statLabel({ icon, caption }) {
  const kind = icon === "damage" ? "Damage" : icon === "heal" ? "Healing" : undefined;
  if (caption === "lasts") return "Effect lasts";
  if (!kind || /^(damage|healing|health|shield|at most|arrows|speed|allies)/.test(caption)) return upper(caption);
  return /^(to|per|a|at|each) /.test(caption) ? `${kind} ${caption}` : `${kind}, ${caption}`;
}

/** What a skill costs, on cards: long resource names ("inspiration") go to the caption; a song also costs something every second. */
function costCards(def) {
  const n = def.song ? def.song.start : def.cost ?? 0, unit = defUnits(def, n);
  if (def.costText) return [{ icon: "mana", value: def.costStat ?? "All (30+)", caption: unit }];
  if (def.song) return [{ icon: "mana", value: `${n} to start`, caption: unit }, { icon: "mana", value: `${def.song.drain} a sec`, caption: unit }];
  return [`${n} ${unit}`.length > 9 ? { icon: "mana", value: String(n), caption: unit } : { icon: "mana", value: `${n} ${unit}`, caption: "a cast" }];
}

/** What sets a Strike or Guard scroll off (charge.js): "every 4 hits", or "after 3 hearts lost or 2 kills". */
const one = (def, action) => needOf({ parts: [{ def, runes: [] }] }, action).n;
const many = (n, what) => `${n} ${what}${n > 1 ? "s" : ""}`;
const STARTS = { fire: "when you catch fire", dive: "when your head is under water" };
const chargeLine = (def) => (def.starts ? `${STARTS[def.starts]}, then rests ${def.charge} seconds` : def.goes === "low_hp" ? "once at low health, until you heal" : def.kind === "strike" ? `every ${many(def.charge, "hit")}` : `every ${many(def.charge, "heart")} lost or ${many(one(def, "kill"), "kill")}`);
const chargeCards = (def) => (def.starts ? [{ icon: "time", value: `${def.charge} sec`, caption: "rest" }] : def.goes ? [] : def.kind === "strike" ? [{ icon: "time", value: many(def.charge, "hit"), caption: "to go off" }]
  : [{ icon: "time", value: many(def.charge, "heart"), caption: "lost" }]);

/** @returns {Fact[]} */
function skillFacts(def) {
  const cls = CLASS[def.cls], locks = MINIONS[def.minion]?.bound;
  const out = [
    { label: "Needs", value: cls ? `${cls.name} level ${Math.max(1, def.level ?? 1)}` : `level ${Math.max(1, def.level ?? 1)}, any class`, color: "e", skipPage: true },
    { label: "Kind", value: KIND_NAME[def.kind], skipLore: true }];
  if (locks) out.push({ label: "Cost", value: `${costLabel(def)}, locked while it lives`, color: "b", cards: [{ icon: "mana", value: costLabel(def), caption: "locked" }] });
  else if (def.cost != null || def.costText || def.song) out.push({ label: "Cost", value: def.song ? `${costLabel(def).replace(" to start", "")}, then ${def.song.drain} a second` : costLabel(def), color: "b", cards: costCards(def) });
  if (def.charge) out.push({ label: def.kind === "hybrid" ? "On armor" : "Goes off", value: chargeLine(def), color: "b", ...(def.kind === "hybrid" ? {} : { cards: chargeCards(def) }) });
  for (const s of def.stats ?? []) out.push({ label: statLabel(s), value: s.words ?? s.value, color: STAT_COLOR[s.icon], cards: [s] });
  const weapon = cls?.weaponName ?? TOOLS[def.only]?.name ?? "any weapon";
  out.push({ label: "Goes on", value: { active: `${weapon}: a button`, strike: `${weapon}: ${def.only === "bow" ? "Arrow hits" : "Hit a mob"}`, guard: def.goes ? `armor: ${actionLabel(def.goes)}` : "armor", hybrid: `${weapon}: a button, or armor` }[def.kind] });
  return out;
}

/** @returns {Fact[]} */
function runeFacts(def) {
  const cost = runeCostText(def), casters = Object.values(CLASS).filter((c) => c.caster).map((c) => c.name);
  const out = [
    { label: "Class", value: def.cls ? `${CLASS[def.cls].name} only` : def.casters ? `${listOf(casters)} only` : "any class", skipLore: true },
    { label: "Cost", value: !def.costShare ? cost : def.cls === "fighter" ? `actions return ${Math.round(def.costShare * 100)}% slower` : `${cost} of the skill's cost`, color: "b" }];
  if (def.kind === "modifier") out.push({ label: "Works on", value: listOf((def.fits ?? []).map((k) => SHAPE_NAME[k])) || "any skill" });
  out.push({ label: "Goes", value: def.kind === "modifier" ? "before the skill it changes" : "between two skills" });
  return out;
}

const hearts = (n) => `${n / 2} ${n === 2 ? "heart" : "hearts"}`;
/** What every imbue seal does, for its page in the Grimoire. */
export const IMBUE_NOTES = [
  `Swings, arrows, skills and summons' hits count, twice a second at most. At level 50 hits are ${HIT_GROWTH} times as strong, bursts ${BURST_GROWTH}.`,
  `A kill adds ${KILL_TICKS / 20} seconds, up to ${IMBUE_MOST / 20}. It ends with a burst around you, ${LAST.damage} times as strong.`,
  `Then it refills by itself. Each hit on an enemy saves ${HIT_REFILL / 20} second.`,
  "While it's active, skills with no element carry its element."];
/** @returns {Fact[]} */
function sealFacts(def) {
  const out = [{ label: "Class", value: "any class", skipLore: true },
    { label: "Goes on", value: def.imbue ? "a class weapon, one each" : def.goesOn === "weapon" ? "a class weapon" : def.goesOn === "armor" ? "armor" : "a class weapon or armor" }];
  const time = (label, ticks, caption = undefined) => out.push({ label, value: `${ticks / 20} seconds`, ...(caption ? { cards: [{ icon: "time", value: `${ticks / 20} sec`, caption }] } : {}) });
  const strong = (label, n, caption, name = "") => out.push({ label, value: `${name}${hearts(n)}`, color: "c", cards: [{ icon: "damage", value: hearts(n), caption }] });
  if (def.imbue) {
    if (def.mix) {
      const span = (part) => { const n = def.mix.map((id) => get(id)[part].damage); return `${Math.min(...n) / 2} to ${hearts(Math.max(...n))}`; };
      out.push({ label: "Each hit", value: `${span("hit")}, by element`, color: "c" }, { label: "Every 4th hit", value: `that element's burst, ${span("burst")}`, color: "c" });
    } else {
      strong("Each hit", def.hit.damage, "each hit");
      strong("Every 4th hit", def.burst.damage, "4th hit", `${def.burst.name}, `);
    }
    time("Lasts", IMBUE_TICKS, "lasts");
    time("Refills in", REFILL_TICKS);
    time("Near amethyst", REFILL_TICKS / AMETHYST_MULT);
  }
  if (def.singleUse) out.push({ label: "Uses", value: "1" });
  return out;
}

/** The facts of a skill, rune or seal, most important first. */
export const factsOf = (def) => (def.type === "spell" ? skillFacts(def) : def.type === "rune" ? runeFacts(def) : sealFacts(def));
export const cardsOf = (def) => factsOf(def).flatMap((f) => f.cards ?? []);
/** Its description, without the part the facts already say. */
export const aboutText = (def) => (def.description ?? "").replace(/^Put it on (your class weapon|a piece of armor|a class weapon or a piece of armor)\. /, "");
