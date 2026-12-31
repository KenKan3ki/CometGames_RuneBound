// A skill's words and number cards with the damage it does at a level (growth.js), for its Grimoire page and its scroll's lore.
import { timesAt } from "./growth.js";

const NUMBER = /(\d+(?:\.\d+)?|half a)( more)? (hearts?)(?!\s+or (?:more|less)\b)/g;
/** What the number before a "hearts" is about: the last of these words before it. Only what mobs take grows. */
const VERBS = /\b(?:(takes?|deals?|bites|dives?|drops on|bleeds?|bursts|breaks|zaps|stabs|stabbed|sting|hits everything|hit the mob next|cuts of|swings|carry along|the middle lose)|(heals?|gets?|gives|loses?|costs?|have|has|health drops|starts|when they land))\b/gi;
/** Damage that isn't a skill's hit: the fall after a toss. */
const FALL = /^ more when they land/;

/** Hearts as the pages show them: to the nearest half, whole from 10 up. */
export const shownHearts = (n) => (n >= 10 ? Math.round(n) : Math.max(0.5, Math.round(n * 2) / 2));
const amount = (n) => (n === 0.5 ? "half a" : `${n}`);

/** @param {string} text @param {number} times */
export function grownText(text, times) {
  return text.replace(NUMBER, (all, num, more = "", _hearts, at) => {
    const about = [...text.slice(0, at).matchAll(VERBS)].at(-1);
    if (!about?.[1] || FALL.test(text.slice(at + all.length))) return all;
    const n = shownHearts((num === "half a" ? 0.5 : Number(num)) * times);
    return `${amount(n)}${more} heart${n > 1 ? "s" : ""}`;
  });
}

const OWN = new Set(["you lose", "needed", "fall"]);   // cards that aren't damage a skill does to a mob
function grownCard(s, id, times) {
  // a number too long for its card goes without "hearts" (tools/t_grimoire.mjs measures them)
  const bare = id === "executioners_cut" && s.value === "10.5", m = /^(\+?)(\d+(?:\.\d+)?)( hearts?)$/.exec(s.value);
  if (s.icon !== "damage" || OWN.has(s.caption) || !(m || bare)) return s;
  const n = shownHearts(parseFloat(s.value) * times);
  const words = `${m?.[1] ?? ""}${n} heart${n > 1 ? "s" : ""}`;
  return { ...s, words, value: bare || (m[1] && n >= 10) || n >= 100 ? words.replace(/ hearts?$/, "") : words };
}

const grows = (def) => def.type === "spell" && !def.minion && !!def.does?.includes("damage");
/** The level a skill's numbers are shown at: yours, or the one it needs. */
export const shownLevel = (def, level = 1) => Math.max(level, def.level ?? 1);
/** Which level the numbers are for. An arrow that hits "like a normal arrow" has no number to grow, so it says how much. */
export function growthLine(def, level) {
  if (!grows(def)) return undefined;
  const times = timesAt(def, level);
  return /\bhearts?\b/.test(JSON.stringify(def.stats)) ? `Damage at level ${level}. It grows with yours.` : `At level ${level}, its arrows hit ${times === 1 ? "" : `${Math.round(times * 10) / 10} times `}as hard as normal ones. It grows with yours.`;
}

/** This skill as it is at a level: a copy with its own numbers. What it calls grows by other steps (page_text.js helperLine). */
export function atLevel(def, level) {
  if (def.type !== "spell" || def.minion) return def;
  const times = timesAt(def, level);
  if (times === 1) return def;
  return { ...def, stats: def.stats?.map((s) => grownCard(s, def.id, times)),
    tools: Object.fromEntries(Object.entries(def.tools ?? {}).map(([k, t]) => [k, { ...t, text: grownText(t.text, times) }])) };
}
