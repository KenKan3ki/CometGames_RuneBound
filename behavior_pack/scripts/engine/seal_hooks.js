// Seals: what a seal file can say, and the one place that runs its functions.
//
// A seal is one small file in content/seals/. It says where it goes and what it does:
//   goesOn: "weapon" | "armor"   leave it out for any gear
//   singleUse: true              it shatters once it has done its job
//   imbue: "fire"                an imbue seal (engine/imbue.js): look up + right-click, then hits carry this element for 20 s. It also needs:
//     hit: { damage, burn, vs(mob, ctx)... }   what each hit adds (the same words as ctx.apply, engine/api.js), and what every 4th sets off:
//     burst: { name, damage, radius, hits, most, look(ctx, o), then(ctx, o) }   damage and hits for every enemy within radius, `most` at most; look draws it,
//                                then does the rest. o: { at, mid, r, mobs, foes(): who is there now, strike(mobs): the damage again }
//     mix: ["fire_seal"...]     in place of hit and burst: each hit is another of these seals (Prism)
//   carries: "thorns"            imbue seals: the word for it in the message ("your hits carry thorns"), if the element's own name isn't one
//   savesItem: true              after a death, the item it's on comes back when you respawn
//   wearMult: 0.5                this item wears out half as fast (engine/wear.js). Only the item it's on, so each piece needs its own
// Numbers the engine multiplies or adds up over every seal you hold and wear:
//   reachMult: 1.15 and areaMult: 1.15 (for the skills a Far Reach and a Widen rune work on), holdMult: 1.25 (a held cast charges that much faster), xpMult: 1.1 (class XP)
//   refillMult: 1.5, imbueTicks: 100   for the imbue seal on the same weapon: how much faster it refills, how much longer it lasts
//   manaCostMult, castPauseMult, overchargeMult, regenMult, damageMult, elemMult: { fire: 1.2 }, lowHpMult   (1 = no change)
//   maxManaBonus, leech, killMana, freeCastChance                                                             (0 = no change)
// Functions, each called when that thing happens to the player holding or wearing it (ctx is the same as in a skill, engine/api.js):
//   onHit(ctx, mob)                    you hit a mob with your weapon (not with a skill)
//   onImbueHit(ctx, mob, foes)         this imbue seal is active and a hit of any kind landed: what `hit` can't say. foes(r): the enemies within r blocks of it
//   onSpellHit(ctx, mob, element, hits)   a skill of yours touches a mob
//   onKill(ctx, mob)                   you kill a mob
//   onReaction(ctx, mob, name)         a skill or an imbued hit of yours sets off an element reaction (elements.js)
//   extraDamage(ctx, mob, hit)         any hit of yours, with the weapon, an arrow or a skill: return the health points it adds. hit: { damage, hp, max },
//                                      hp = the mob's health before it. Shares are of the hit itself, so two seals add up and don't multiply.
//                                      What a hit sets off (reactions, chained copies, Barbed) isn't a hit
//   onHurt(ctx, damage, attacker, cause)   you take damage (attacker is undefined for a fall, fire...; cause: "entityAttack", "fall"...)
//   onEffect(ev)                       an effect is about to start on you: ev.effectType, and ev.duration, which can be changed. Only look, nothing else is allowed then
//   onFalling(ctx, blocks)             every tick of a fall of more than FALL_FROM blocks, with how far it is so far
//   onLowHealth(ctx)                   a hit leaves you at lowHealthAt health points or less (4 = 2 hearts if not set). Return true if it did
//                                      something: a singleUse seal then shatters
//   onTick(ctx)                        every second
//   onCast(ctx)                        you cast a chain. ctx.skill: its first scroll, ctx.paid: what it cost, ctx.pressed: with a button, not by a hit or on armor
//                                            afterChain({ player, seals, repeat })   once the chain has started
// The same seal on two pieces counts once. A function nobody uses costs nothing: the game events ask anySeal() first.
import { system } from "@minecraft/server";
import { equippedGear, sealsOf } from "./gear.js";
import { all, get } from "./registry.js";
import { st } from "./state.js";

export const FALL_FROM = 6;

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

/** The seals this player holds and wears that have `hook`. Looked up once a tick: one skill can hit twenty mobs. */
function wornWith(player, hook) {
  if (!anySeal(hook)) return [];
  const s = st(player), now = system.currentTick;
  if (s.worn?.at !== now) s.worn = { at: now, ids: sealsOf(equippedGear(player)) };
  return s.worn.ids.filter((id) => get(id)?.[hook]);
}

/** Something happened to the player: like seals.js sealsAnswer, for the places that can't import that file. */
export const answerNow = (player, hook, ...args) => runSeals(wornWith(player, hook), hook, ...args);

/** What a player's seals add to one hit (extraDamage), in health points. `ctx`: a ctx, or a function that makes one. */
export function sealDamage(player, ctx, mob, hit) {
  let more = 0;
  const ids = wornWith(player, "extraDamage");
  if (!ids.length) return 0;
  const c = typeof ctx === "function" ? ctx() : ctx;
  for (const id of ids) { try { more += get(id).extraDamage(c, mob, hit) || 0; } catch (e) { console.warn(`[runebound] seal ${id} extraDamage: ${e}`); } }
  return more;
}
