// Runes: which skills a rune works on, what it costs there, and the hooks a rune file can have.
//
// A rune is one small file in content/runes/. It says:
//   fits: ["shot", "area"]   the kinds of skill it changes (a skill lists its kinds in `shapes`). Kinds: strike (hits what's in
//                            front of you), shot (something flies), area, move, summon, song, aid (heals, shields, strengthens)
//   needs: ["damage"]        optional: the skill must also do one of these (a skill lists them in `does`): damage, heal, hits
//                            (touches mobs), reach, radius, lasts, minion, one (helps one player), finisher, target
//   cls: "mage"              only this class's skills        casters: true   only the five caster classes
//   costShare: 0.5           adds half of the skill's own cost
//   priceMult: 0.5           multiplies the price instead (a number, or a function of the player)
//   costFlat: 1              adds a flat amount (the Necromancer's runes: whole souls)
// A Strike or Guard scroll has no cost: there the same numbers change how much it takes to charge up (charge.js), and costHealth does nothing.
//   costHealth: 2            the skill costs this much health (2 = one heart) and none of your bar
// and what it does, with any of these functions:
//   modify(cast)                    before the skill goes off: power, angles, twin, homing, or a field on cast.mod
//   onCast(ctx, cast)               as it goes off
//   boost(ctx, mob, info)           returns a damage multiplier for one mob (info: { hp, max })
//   onDamage(ctx, mob, dealt)       after it hurts a mob
//   onHit(ctx, mob, dealt, dir)     after it touches a mob, even with no damage
//   onKill(ctx, mob)                when it kills a mob
// ctx.mod.memo is an object that lasts for one use of the skill (all its copies share it).
//
// A rune that doesn't work on the skill after it does nothing and costs nothing there. A skill can also name runes that
// would change nothing on it: noRunes: ["split"].
import { CLASS, resMax } from "./classes.js";
import { STAVES } from "./config.js";
import { get } from "./registry.js";
import { st } from "./state.js";
import { system } from "@minecraft/server";

export const SHAPE_NAME = { strike: "strikes", shot: "shots", area: "area skills", move: "skills that move you", summon: "summons", song: "songs", aid: "healing and shield skills" };
/** Actions a second the Fighter gets back (classes.js RESOURCES.actions): used to say how long a rune delays them. */
export const ACTION_SECONDS = 3;

/** Does this modifier rune change this skill? */
export function runeFits(rune, skill) {
  if (!rune || rune.type !== "rune" || skill?.type !== "spell") return false;
  if (rune.kind === "flow") return true;
  if (rune.cls && rune.cls !== skill.cls) return false;
  if (rune.casters && !CLASS[skill.cls]?.caster) return false;
  if (skill.noRunes?.includes(rune.id) || (rune.paysBack && skill.cost == null)) return false;
  if (rune.fits && !rune.fits.some((k) => skill.shapes?.includes(k))) return false;
  if (rune.needs && !rune.needs.some((k) => skill.does?.includes(k))) return false;
  return true;
}

/** Could this rune ever work for a class? (The Arcane Table only takes those.) */
export const runeForClass = (rune, cls) => (!rune.cls || rune.cls === cls) && (!rune.casters || !!CLASS[cls]?.caster);

/** What a rune adds, in words: "+50%", "half price", "+1 soul", "1 heart", "free". */
export function runeCostText(rune) {
  if (rune.costText) return rune.costText;
  if (rune.costHealth) return rune.costHealth === 2 ? "1 heart" : `${rune.costHealth / 2} hearts`;
  if (rune.costFlat) return `+${rune.costFlat} soul${rune.costFlat > 1 ? "s" : ""}`;
  if (rune.costShare) return `+${Math.round(rune.costShare * 100)}%`;
  if (rune.priceMult === 0.5) return "half price";
  return "free";
}

/** What runes do to a skill's price: { share: 1.5 for +50%, mult, flat, health }. */
export function shareOf(runes, skill, player) {
  const out = { share: 1, mult: 1, flat: 0, health: 0 };
  for (const r of runes) {
    out.share += r.costShare ?? 0;
    out.flat += r.costFlat ?? 0;
    out.health += r.costHealth ?? 0;
    if (r.priceMult != null) out.mult *= typeof r.priceMult === "function" ? (player ? r.priceMult(player, skill) : 1) : r.priceMult;
  }
  return out;
}
/** The cost rule: every rune's share is added, then the total is rounded up once. Returns { cost, factor, health }.
 *  A summon costs what it locks (0.72.0): a staff that makes it lock less makes it cost less, and with runes it never asks for more than a full bar. */
function priceOf(skill, runes, res, player, attuned, held) {
  const { share, mult, flat, health } = shareOf(runes, skill, player);
  const factor = share * mult * (attuned ? 0.6 : 1), base = (skill.cost ?? 0) * (skill.minion ? STAVES[held]?.boundMult ?? 1 : 1);
  if (health) return { cost: 0, factor: 1, health };
  if (res === "actions") return { cost: base, factor, health: 0 };   // the Fighter pays in time, not in actions
  let own = skill.spendsAll ? Math.max(0, skill.spendsAll * (factor - 1)) : base * factor;   // the Finale: runes cost their share of its least
  if (skill.minion && player) own = Math.min(own, resMax(player, skill.cls) + (st(player).boundLocked ?? 0));
  const step = res === "souls" && factor < 1 ? 2 : 1;               // a soul can be split in two
  return { cost: Math.ceil(own * step - 1e-6) / step + flat, factor, health: 0 };
}

/**
 * Main and sub scrolls (0.54.0 for the Mage, since Dec 30 for every class). Can this scroll be a main one or a sub? Not a Strike, which goes off on its own,
 * not a Guard scroll any class can use, and not a song (John: Bard songs don't change): a song starts or stops beside the others, whole.
 */
export const joins = (def) => def?.type === "spell" && def.kind !== "strike" && !!def.cls && !def.song;
/** Is a scroll a sub: a smaller copy that goes off where the first one landed (cast.js)? `first`: the scroll that goes off before it there, if any. */
export const isSub = (def, first) => joins(def) && joins(first) && first.cls === def.cls;
/**
 * What a sub costs. Half, rounded up; a soul can be split in two. A Fighter pays no whole action for it: he only has 4, so it makes the ones he used
 * come back slower, by half of what it would cost alone (John: "All good", Dec 29), the way his runes do. Returns { cost, slow } (slow: in actions).
 */
export function subPrice(cost, res, factor = 1) {
  if (res === "actions") return { cost: 0, slow: cost * factor / 2 };
  return { cost: res === "souls" ? Math.ceil(cost - 1e-6) / 2 : Math.ceil(cost / 2 - 1e-6), slow: 0 };
}
/**
 * What a chain costs before seals and the held tool's discount. `skip(def, sub)` leaves out skills that won't run. held: the type id of what casts it.
 * Returns { cost, health, reserve, main, parts } with one part per skill: { i, def, runes, cost, factor, sub, slow }. main: the place of the main scroll.
 */
export function chainPrice(steps, { skip = () => false, res = undefined, player = undefined, preview = false, held = undefined } = {}) {
  const out = { cost: 0, health: 0, reserve: 0, usedAttune: false, main: undefined, parts: [] };
  let mods = [], main;
  const a = !preview && player ? st(player).attune : undefined;
  steps.forEach((id, i) => {
    const def = get(id);
    if (!def) return;
    if (def.type === "rune") { if (def.kind === "modifier") mods.push(def); return; }
    if (def.type !== "spell") return;
    const runes = mods.filter((r) => runeFits(r, def));
    mods = [];
    const sub = isSub(def, main);
    if (skip(def, sub)) return;
    if (!main && joins(def)) { main = def; out.main = i; }
    const attuned = !!a && !out.usedAttune && a.until > system.currentTick && !!def.element && def.element !== a.el;
    const p = priceOf(def, runes, res, player, attuned, held);
    if (attuned) out.usedAttune = true;
    const half = sub ? subPrice(p.cost, res, p.factor) : undefined;
    if (half) p.cost = half.cost;
    out.cost += p.cost; out.health += p.health;
    if (def.spendsAll) out.reserve = Math.max(out.reserve, def.spendsAll / (sub ? 2 : 1));
    out.parts.push({ i, def, runes, cost: p.cost, factor: p.factor, sub, slow: half?.slow ?? 0 });
  });
  return out;
}

/** Fighter: how many seconds until every action a chain used is back. */
export const backIn = (price) => price.parts.reduce((t, p) => t + (p.cost * p.factor + p.slow) * ACTION_SECONDS, 0);

/** Run one hook on every rune of this use of the skill. */
export function runHook(ctx, hook, ...args) {
  for (const r of ctx.mod?.runes ?? []) {
    if (typeof r[hook] !== "function") continue;
    try { r[hook](ctx, ...args); } catch (e) { console.warn(`[runebound] rune ${r.id} ${hook}: ${e}`); }
  }
}
/** Multiply the boost() of every rune for one mob. */
export function runeBoost(ctx, mob, info) {
  let m = 1;
  for (const r of ctx.mod?.runes ?? []) {
    if (typeof r.boost !== "function") continue;
    try { m *= r.boost(ctx, mob, info) ?? 1; } catch (e) { console.warn(`[runebound] rune ${r.id} boost: ${e}`); }
  }
  return m;
}
