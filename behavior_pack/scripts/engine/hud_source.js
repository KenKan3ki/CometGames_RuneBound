// What the HUD shows for a Runebound player: health, the active class and its bar, level, XP and the skill in hand (hud.js draws it).
// The bar is full at MAX_MANA (100); each 100 above that fills it again in a new colour (see hud.js).
// Seals that lower max mana (Blood Pact) take the end of the bar away, like lost hearts.
// While holding a weapon with spells bound, all of them show beside the hotbar, one column for each trigger (0.25.0). The trigger you'd set
// off now (right-click or overdraw, their crouched twins, or a skill being held) is framed in gold and its cost is drawn pale on the bar.
import { system } from "@minecraft/server";
import { HOLD_THRESHOLD, MAX_MANA, heldCostMult, isBow, isCrossbow, toolOf } from "./config.js";
import { get } from "./registry.js";
import { gearAt } from "./gear.js";
import { sealProduct } from "./mana.js";
import { heldPouch } from "./relics.js";
import { chainPrice } from "./runes.js";
import { healthOf, setHudSource } from "./hud.js";
import { xpShare } from "./levels.js";
import { maxRisen, placesTaken, risenOf } from "./necro.js";
import { st } from "./state.js";
import { minionsOf } from "./summons.js";
import { mealsOn } from "../food/meal_effect.js";
import { CLASS, CLASSES, classOf, comboPoints, getRes, levelOf, resMax, weaponClassOf } from "./classes.js";

/** The trigger you'd set off now: right-click, a bow's overdraw or a crossbow's bolt, or its crouched twin. */
const readyAction = (player, typeId) => isCrossbow(typeId) ? "bolt" : `${isBow(typeId) ? "draw" : "use"}${player.isSneaking ? "_sneak" : ""}`;
const isSpell = (id) => get(id)?.type === "spell";

/** The spells on the weapon in hand, for the row beside the hotbar: { row, active, cost, icon, name }, or undefined if it holds none or can't
 *  cast. row: one entry for each trigger, in the order of the Arcane Table. cost: of the active trigger's chain, as cast.js works it out. */
function weaponSpells(player, seals, cls, held) {
  const g = gearAt(player, "hand"), typeId = g?.stack.typeId;
  if (!g || (g.data.owner && g.data.owner !== player.id) || weaponClassOf(typeId) !== cls) return undefined;   // another class's weapon casts nothing
  const row = Object.entries(g.data.binds).map(([action, ids]) => ({ action, spells: ids.filter(isSpell) }));
  if (!row.some((t) => t.spells.length)) return undefined;
  const active = held ?? readyAction(player, typeId), steps = (g.data.binds[active] ?? []).filter(Boolean), first = steps.find(isSpell);
  if (!first) return { row, active, cost: 0 };
  const { res } = CLASS[cls], base = chainPrice(steps, { res, player, held: typeId }).cost;
  return { row, active, icon: first, name: get(first).name, cost: Math.round(base * sealProduct(seals, "manaCostMult") * heldCostMult(res === "mana", toolOf(typeId), typeId)) };
}

const tenths = (done, whole) => Math.max(0, Math.min(10, Math.round((10 * done) / whole)));
/** The bar under the crosshair: a caster's held weapon, or a skill that charges while you stand still. round: tells one bar from the next. */
function holding(player) {
  const { hold: h, channel: ch } = st(player), now = system.currentTick;
  if (ch) return { round: ch.start, steps: tenths(now - ch.start, ch.end - ch.start), name: ch.label ?? "Charging" };
  if (!h || h.plain || h.done || now - h.start < HOLD_THRESHOLD) return undefined;
  return { round: h.start, steps: tenths(now - h.start - HOLD_THRESHOLD, h.full - HOLD_THRESHOLD), weapon: true };
}
/** Health for the card. Scripts can't read golden apple hearts, only that the effect is on. */
function healthCard(player) {
  const h = healthOf(player), has = (id) => { try { return !!player.getEffect(id); } catch { return false; } };
  return { health: h?.currentValue ?? 0, maxHealth: h?.effectiveMax || 20, golden: has("absorption"), meals: mealsOn(player).map(([kind]) => kind), sick: has("wither") ? "wither" : has("poison") || has("fatal_poison") ? "poison" : undefined };
}

/** Summons that are out. The Necromancer has a limit, in places (a champion takes two, Night of the Dead's risen none); the Summoner's is their mana. */
const summonCount = (player, cls) => (cls === "summoner" ? { summons: minionsOf(player).length } : cls === "necromancer" ? { summons: placesTaken(risenOf(player)), summonsMax: maxRisen(player) } : {});

/** Plug the active class's resource, the seals and the right-click chain into the HUD (hud.js). Called once from main.js.
 *  Runebound: the bar shows while you have a class. Mana is blue up to 100 (more layers in new colours above that);
 *  other resources pin their own colour, and small ones like the Fighter's actions get one mark per point. */
export function useSpellBookHud() {
  setHudSource((player) => {
    const s = st(player);   // seals in effect, refreshed every second by events/loops.js
    const cls = classOf(player), pouch = heldPouch(player);
    if (!cls) return { mana: 0, maxMana: MAX_MANA, showSlot: !!pouch, pouch, card: healthCard(player) };
    const c = CLASS[cls], cap = resMax(player, cls, s.seals);
    const hold = holding(player), p = weaponSpells(player, s.seals, cls, hold?.weapon ? "hold" : undefined);
    const small = cap <= 10;   // one orb per point: maxMana 10 makes each point two half-orbs
    // 0.17.0: with the Binder set the Summoner holds 120, drawn on the same 10 orbs (k shrinks it to fit)
    const total = c.res === "bound" ? cap + (s.boundLocked ?? 0) : cap, k = c.res === "bound" && total > MAX_MANA ? MAX_MANA / total : 1;
    const have = Math.min(getRes(player, cls), cap), v = have * k;
    return {
      mana: small ? Math.floor(v + 1e-6) : v,
      // 0.15.2: the Summoner's row stays 10 orbs; the mana its minions hold shows as padlocked orbs on the left
      maxMana: small ? 10 : c.res === "mana" || c.res === "bound" ? MAX_MANA : cap,
      capacity: c.res === "bound" ? MAX_MANA : cap,
      locked: c.res === "bound" ? Math.max(0, MAX_MANA - cap * k) : 0,
      layer: c.res === "mana" ? 0 : c.layer,
      showSlot: !!p || !!pouch,
      pouch,
      cost: p?.cost,
      icon: p?.icon,
      row: p?.row,
      active: p?.active,
      hold: hold && { ...hold, name: hold.name ?? p?.name ?? "" },
      card: { ...healthCard(player), index: CLASSES.indexOf(c), level: levelOf(player, cls), xp: xpShare(player, cls), amount: Math.floor(have + 1e-6),
        actions: c.res === "actions" ? cap : 0, combo: cls === "rogue" ? comboPoints(player) : 0, ...summonCount(player, cls) },
    };
  });
}
