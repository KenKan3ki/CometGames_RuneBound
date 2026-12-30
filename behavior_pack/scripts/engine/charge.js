// What a Strike or Guard scroll costs (John, Dec 29: "pay In hits works well"): nothing from your bar. It charges up, and goes off when it's full.
//   Hit a mob, Arrow hits   every few hits                 Get hurt    every few hearts you lose
//   Kill a mob              every few kills                Land        a landing, then a rest
//   Low health              once, until you're back above half your health
// A scroll's own file says how much it takes: `charge`, in hits for a Strike, in hearts for a Guard or a Hybrid on armor. The rest comes from that one number.
// 0.55.0: a scroll that `starts` with something of its own ("fire": you catch fire, "dive": your head goes under water) waits for that on its trigger's
// row instead, and then rests: `charge` is its rest in seconds (events/loops.js tickStarts).
// Runes cost their share of it (4 hits with Widen, +50%, are 6). Every scroll charges on its own; scrolls joined by On Hit or On Kill charge as one.
// 0.54.0: so do a main scroll and its subs on armor (every class's), and a sub adds half of what it takes alone.
// How far along each is lives in the player's state, so it starts from nothing when you join.
import { system } from "@minecraft/server";
import { CHARGES } from "./config.js";
import { get } from "./registry.js";
import { isSub, runeFits, shareOf } from "./runes.js";
import { st } from "./state.js";

/** Ticks a scroll rests after a landing, and how much longer than your healing a rune makes Low health wait (for +100%). */
export const LAND_REST = 200, LOW_REST = 400;
/** Hits closer together than this count once: a mob can't be hurt again any sooner, however fast you press. */
export const HIT_GAP = 10;

/** The scrolls on one trigger, split into the groups that charge together: [{ steps, parts: [{ def, runes, sub }] }]. */
export function groupsOf(steps) {
  const out = []; let last, wait = [], mods = [], joined = false;   // wait: the runes since the last scroll
  for (const id of steps) {
    const def = get(id);
    if (!def) continue;
    wait.push(id);
    if (def.type !== "spell") { if (def.kind === "modifier") mods.push(def); else joined = true; continue; }
    const g = (joined && last) || out.find((x) => isSub(def, x.parts[0].def)) || out[out.push({ steps: [], parts: [] }) - 1];
    g.steps.push(...wait);
    g.parts.push({ def, runes: mods.filter((r) => runeFits(r, def)), sub: isSub(def, g.parts[0]?.def) });
    last = g; wait = []; mods = []; joined = false;
  }
  last?.steps.push(...wait);
  return out;
}

/** What a group needs on a trigger: { n } hits, hearts or kills, or { rest } in ticks. */
export function needOf({ parts }, action, player) {
  let n = 0, factor = 0, plain = 0;
  const starts = parts[0].def.starts;
  for (const { def, runes, sub } of parts) {
    const { share, mult, flat } = shareOf(runes, def, player), full = def.starts && !starts ? 3 : def.charge, own = Math.max(1, Math.ceil(full * share * mult + flat - 1e-6)), part = sub ? 0.5 : 1;
    n += Math.ceil(own * part); factor += part * own / full; plain += part;
  }
  if (starts) return { starts, rest: n * 20 };
  const what = CHARGES[action];
  if (what === "rest") return { rest: Math.round(LAND_REST * factor) };
  if (what === "once") return { rest: Math.max(0, Math.round(LOW_REST * (factor - plain))) };
  return { n: what === "kills" ? Math.max(1, Math.round(n / 2)) : n };
}

/** Count what just happened for one group, and say whether it's full. `key`: which group on which piece. */
export function charge(player, key, need, action, amount) {
  const all = (st(player).charge ??= new Map()), c = all.get(key) ?? { n: 0, at: -Infinity }, now = system.currentTick;
  all.set(key, c);
  if (need.n) { c.n = Math.min(need.n, c.n + amount); return c.n >= need.n - 1e-6; }
  return now - c.at >= need.rest && (CHARGES[action] !== "once" || c.at < (st(player).lowSafe ?? 0));
}
/** It went off: start again. */
export const spent = (player, key) => Object.assign(st(player).charge.get(key), { n: 0, at: system.currentTick });

const count = (n, one) => (n === 1 ? `every ${one}` : `every ${n} ${one}s`);
/** One group's need in words: "every 4 hits". */
const STARTS = { fire: "on fire", dive: "in water" };
export function needText({ n, rest, starts }, action) {
  const secs = +(rest / 20).toFixed(1);
  if (starts) return `${STARTS[starts]}, rests ${secs} s`;
  switch (CHARGES[action]) {
    case "hits": return count(n, "hit");
    case "hearts": return `${count(n, "heart")} lost`;
    case "kills": return count(n, "kill");
    case "rest": return `then rests ${secs} s`;
    default: return rest ? `once, rests ${secs} s` : "once, until you heal";
  }
}
/** What sets off a trigger's scrolls, for the Arcane Table, where a line has room for about 20 letters: "every 4 hits", or "4 and 6 hits". */
export function chargeText(steps, action, player) {
  const all = groupsOf(steps), own = all.filter((g) => !g.parts[0].def.starts);   // the ones that start by themselves only show when there's nothing else
  const texts = (own.length ? own : all).map((g) => needText(needOf(g, action, player), action));
  if (new Set(texts).size < 2) return texts[0] ?? "";
  if (!own.length) return texts.map((t) => t.split(",")[0]).join(" or ");
  const [, words] = /[\d.]+(.*)$/.exec(texts.find((t) => /\d/.test(t))) ?? [], nums = texts.map((t) => /[\d.]+/.exec(t)?.[0] ?? "1");
  return CHARGES[action] === "once" ? "once, until you heal" : `${CHARGES[action] === "rest" ? "rests " : ""}${nums.join(" and ")}${words}`;
}
