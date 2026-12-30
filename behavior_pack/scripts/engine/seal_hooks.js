// Seals: what a seal file can say, and the one place that runs its functions.
//
// A seal is one small file in content/seals/. It says where it goes and what it does:
//   goesOn: "weapon" | "armor"   leave it out for any gear
//   singleUse: true              it shatters once it has done its job
//   imbue: "fire"                an imbue seal (engine/imbue.js): look up + right-click, then hits carry this element for 10 s
//   savesItem: true              after a death, the item it's on comes back when you respawn
// Numbers the engine multiplies or adds up over every seal you hold and wear:
//   manaCostMult, castPauseMult, overchargeMult, regenMult, damageMult, elemMult: { fire: 1.2 }, lowHpMult   (1 = no change)
//   maxManaBonus, leech, killMana, freeCastChance                                                             (0 = no change)
// Functions, each called when that thing happens to the player holding or wearing it (ctx is the same as in a skill, engine/api.js):
//   onHit(ctx, mob)                    you hit a mob with your weapon (not with a skill)
//   onImbueHit(ctx, mob)               the same, while this imbue seal is active
//   onSpellHit(ctx, mob, element, hits)   a skill of yours touches a mob
//   onKill(ctx, mob)                   you kill a mob
//   onHurt(ctx, damage, attacker)      you take damage (attacker is undefined for a fall, fire...)
//   onLowHealth(ctx)                   a hit leaves you at lowHealthAt health points or less (4 = 2 hearts if not set). Return true if it did
//                                      something: a singleUse seal then shatters
//   onTick(ctx)                        every second
//   onCast(ctx)                        you cast a chain          afterChain({ player, seals, repeat })   once the chain has started
// The same seal on two pieces counts once. A function nobody uses costs nothing: the game events ask anySeal() first.
import { all, get } from "./registry.js";

const used = new Map();
/** Does any seal in the add-on have this field? If not, there's no need to look at the player's gear at all. */
export function anySeal(field) {
  if (!used.has(field)) used.set(field, all().some((d) => d.type === "seal" && d[field] !== undefined));
  return used.get(field);
}

/** Call one function on every seal of `ids` that has it. A mistake in one seal is logged and doesn't stop the others. */
export function runSeals(ids, hook, ...args) {
  for (const id of ids) {
    const def = get(id);
    if (typeof def?.[hook] !== "function") continue;
    try { def[hook](...args); } catch (e) { console.warn(`[runebound] seal ${id} ${hook}: ${e}`); }
  }
}
