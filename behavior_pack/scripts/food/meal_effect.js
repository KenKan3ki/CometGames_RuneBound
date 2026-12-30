// Which meal effects a player has on, and what they do. eating.js starts them; the files that use the numbers ask here.
//   bowl    classes.js, api.js, bow.js, songs.js   the class bar fills 15% faster (Summoner: 10 more mana to bind, Necromancer: a free soul every 3 seconds)
//   plate   classes.js tickPassives                2 more hearts
//   sweet   skills/side.js gain                    20% more XP
// Saved on the player as mcrpg:meals [[kind, seconds left], ...], oldest first, so leaving the world doesn't use them up. This file imports nothing of
// ours but state.js, because classes.js reads it.
import { system } from "@minecraft/server";
import { st } from "../engine/state.js";
const KEY = "mcrpg:meals", SAVE_EVERY = 10;
const on = new Map();   // player id -> [[kind, seconds left], ...]

function list(player) {
  let l = on.get(player.id);
  if (!l) {
    try { l = JSON.parse(String(player.getDynamicProperty(KEY) ?? "[]")); } catch { l = []; }
    on.set(player.id, l);
  }
  return l;
}
const save = (player) => { try { player.setDynamicProperty(KEY, list(player).length ? JSON.stringify(list(player)) : undefined); } catch { /* left */ } };

/** The effects that are on: [[kind, seconds left], ...]. */
export const mealsOn = (player) => list(player);
export const hasMeal = (player, kind) => list(player).some(([k]) => k === kind);
/** Start one. The next meal takes the last one's place; with room for two, the oldest makes way. */
export function startMeal(player, kind, seconds, room = 1) {
  const l = list(player).filter(([k]) => k !== kind);
  on.set(player.id, [...l, [kind, seconds]].slice(-room));
  save(player);
}
/** Once a second. Returns the kinds that just ran out. */
export function tickMeals(player) {
  const l = list(player);
  if (!l.length) return [];
  for (const m of l) m[1] -= 1;
  const over = l.filter(([, s]) => s <= 0).map(([k]) => k);
  if (over.length) on.set(player.id, l.filter(([, s]) => s > 0));
  if (over.length || l[0][1] % SAVE_EVERY === 0) save(player);
  return over;
}
export function endMeals(player) { on.set(player.id, []); save(player); }
export const forgetMeals = (playerId) => { on.delete(playerId); };

/** What the class bar's gains are multiplied by. */
export const barGain = (player) => (hasMeal(player, "bowl") ? 1.15 : 1) * songGain(player);
/** 0.39.0 Song of Focus: how much faster a class bar fills, from fights and by itself. */
export const songGain = (player) => { const f = st(player).songFocus; return f && f.until >= system.currentTick ? f.mult : 1; };
/** The Necromancer's bar fills with souls, not little by little: the free one comes every 3 seconds in place of 5. */
export const trickle = (player, cls) => (!hasMeal(player, "bowl") || cls === "summoner" ? 1 : cls === "necromancer" ? 5 / 3 : 1.15);
/** More mana a Summoner can bind. */
export const moreToBind = (player) => (hasMeal(player, "bowl") ? 10 : 0);
/** Health points on top of the class's own. */
export const mealHealth = (player) => (hasMeal(player, "plate") ? 4 : 0);
export const sideGain = (player) => (hasMeal(player, "sweet") ? 1.2 : 1);
