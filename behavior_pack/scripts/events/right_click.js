// Right-click with a class weapon: a quick click casts, and the casters' weapons and our own melee weapons can also be held (the Hold trigger).
// Also what right-clicking the add-on's other items does: the Grimoire, trinkets, sigils and Mana Crystals.
import { system, world } from "@minecraft/server";
import { HOLD_FULL, HOLD_REST, HOLD_THRESHOLD, LOOK_UP_RESERVED, MANA_CRYSTAL, MANA_CRYSTAL_BONUS, MANA_CRYSTAL_MAX, isBow, isCrossbow } from "../engine/config.js";
import { openBookScreen, openStatsScreen } from "../engine/book_screen.js";
import { castAction } from "../engine/cast.js";
import { canHold, isCasterWeapon, isClassWeapon } from "../engine/classes.js";
import { equippedGear, gearAt, isBound, sealsOf } from "../engine/gear.js";
import { tryImbue } from "../engine/imbue.js";
import { SIGILS, useSigil } from "../engine/levels.js";
import { bonusMana, getMana, maxMana, sealProduct, setBonusMana, setMana } from "../engine/mana.js";
import { steers } from "../engine/helm.js";
import { notify } from "../engine/notify.js";
import { fizz, refuse } from "../engine/refuse.js";
import { heldType, isPlayer, takeHeld } from "../engine/player.js";
import { get, isBookType } from "../engine/registry.js";
import { POUCH } from "../engine/pouch.js";
import { usePouch, useTrinket } from "../engine/relics.js";
import { justSentAway } from "../engine/send_away.js";
import { st } from "../engine/state.js";
import { studyScroll } from "../skills/learn.js";
import { WORN_SCROLL, studyWorn } from "../skills/worn.js";
import { crossbowUse, endDraw, endLoad, startDraw, startLoad } from "./bow.js";

/** Runebound 0.1.1: ticks after a Hold fires during which use events still belong to that same press. */
const AFTER_HOLD = 10;

/** Right-click with a class weapon: casts "use" (or "use_sneak" while crouching). Skips the doubled
 *  event one click can fire, and a shovel or hoe being used on the ground. */
export function rightClick(player, itemStack, sneak = player.isSneaking) {
  if (!isClassWeapon(itemStack?.typeId)) return; // Runebound: only class weapons cast
  if (justSentAway(player)) return;   // 0.20.0: this click sent a summon away
  const s = st(player);
  if (system.currentTick - s.groundUseTick <= 1) return; // shovel/hoe used on the ground
  if (system.currentTick - s.lastUse < 4) return; // one click can fire two events
  s.lastUse = system.currentTick;
  if (lookingUp(player)) { tryImbue(player); return; }   // phase 4: look up + right-click = the imbue seal
  castAction(player, sneak ? "use_sneak" : "use");
}

/** The use button went down, in the air or (0.59.0) on a block: a weapon with a Hold skill waits to see if it becomes a hold, anything else casts now. */
export function pressUse(player, itemStack) {
  const s = st(player), now = system.currentTick;
  if (!canHold(itemStack?.typeId) || !isBound(player, "hold") || lookingUp(player)) return rightClick(player, itemStack);
  if (s.hold || now - (s.lastHoldEnd ?? -99) <= 3) return undefined;   // already holding, or the use event of a hold that just ended
  if (now - (s.holdFiredAt ?? -99) <= AFTER_HOLD) return undefined;     // 0.1.1: still the same press as a hold that just fired
  s.tapPending = { tick: now, sneak: player.isSneaking, typeId: itemStack.typeId };
  return undefined;
}

/** Looking up steeply: right-click is the imbue seal's, not a skill's. */
function lookingUp(player) { try { return player.getRotation().x <= -LOOK_UP_RESERVED; } catch { return false; } }

// ---- Right-click ----
// Runebound: the casters' weapons (and since 0.55.0 our hammers, sabres, great axes and daggers, 0.57.0 the relics) can also be held. A quick click casts at once, as before. When the
// weapon has a Hold skill, the click waits to see whether it becomes a hold (see "Hold to charge" below).
world.afterEvents.itemUse.subscribe(({ source: player, itemStack }) => {
  if (!isPlayer(player)) return;
  if (itemStack.typeId === MANA_CRYSTAL) return useManaCrystal(player);
  if (SIGILS[itemStack.typeId]) return useHeldSigil(player, itemStack.typeId);
  if (itemStack.typeId === WORN_SCROLL) return studyWorn(player);             // 0.30.0
  if (studyScroll(player, itemStack.typeId)) return;
  if (useTrinket(player, itemStack.typeId)) return;                          // 0.19.0
  if (isBookType(itemStack.typeId)) {   // the Grimoire; crouching: your stats
    if (player.isSneaking) openStatsScreen(player); else openBookScreen(player);
    return;
  }
  if (lookingUp(player) && (isBow(itemStack.typeId) || isCrossbow(itemStack.typeId))) tryImbue(player, true);   // 0.60.0: the shot still goes off
  if (isBow(itemStack.typeId)) return;                                       // the Ranger's bow casts on overdraw (below)
  if (isCrossbow(itemStack.typeId)) return crossbowUse(player);
  if (justSentAway(player)) return;                                          // 0.20.0
  pressUse(player, itemStack);
});

// The Trinket Pouch is a bundle: a press the game gets would throw a trinket out, so it never gets one.
world.beforeEvents.itemUse.subscribe((ev) => {
  const { source: player, itemStack } = ev;
  if (itemStack?.typeId !== POUCH || !isPlayer(player)) return;
  ev.cancel = true;
  const sneak = player.isSneaking;
  system.run(() => { if (player.isValid) usePouch(player, itemStack, sneak); });
});

// ---- Hold to charge ----
// These weapons have minecraft:use_modifiers with a use_duration as long as a bow's, so the game never ends the use by
// itself (0.22.1: it used to end and start again every 1.5 s, and the raised weapon jumped). The rhythm is ours: HOLD_FULL
// ticks of channelling, the skill fires, HOLD_REST ticks of rest, and again from the start for as long as the button is
// down. The animations (attachables and player_held_weapons.animation.json) count the same 1.5 s + 0.6 s.
// Holding past HOLD_THRESHOLD ticks counts as channelling: the script slows you (not with a melee weapon) and shows progress. Letting go early
// cancels it and spends nothing. Letting go before the threshold is a normal click and casts Right-click (or Crouch +
// right-click) at once. Without a Hold skill, right-click casts on the press and once per round while held.
world.afterEvents.itemStartUse.subscribe(({ source: player, itemStack }) => {
  if (isPlayer(player) && lookingUp(player) && (isBow(itemStack?.typeId) || isCrossbow(itemStack?.typeId))) tryImbue(player, true);
  if (isPlayer(player) && isBow(itemStack?.typeId)) return startDraw(player);
  if (isPlayer(player) && isCrossbow(itemStack?.typeId)) return startLoad(player);
  if (!isPlayer(player) || !canHold(itemStack?.typeId)) return;
  const s = st(player), now = system.currentTick;
  if (steers(player)) {   // no bar that fills for nothing
    refuse(player); s.tapPending = null;
    s.hold = { start: now, typeId: itemStack.typeId, slowed: false, plain: true, done: true };
    return;
  }
  if (!isBound(player, "hold") || lookingUp(player)) {
    // No Hold skill (or looking up: the imbue seal): a plain click. Cast now unless the itemUse event already did.
    const imbue = lookingUp(player);
    if (now - s.lastUse > 3) rightClick(player, itemStack);
    s.hold = { start: now, typeId: itemStack.typeId, slowed: false, plain: true, done: imbue || justSentAway(player) };
    return;
  }
  const sneak = s.tapPending?.sneak ?? player.isSneaking;
  s.tapPending = null;
  // done: nothing (more) happens until the button comes up. 0.20.0: the press that just sent a summon away is one.
  // full: Deep Breath fills it sooner. The arm's animation can't know that and keeps its 1.5 s
  s.hold = { start: now, sneak, typeId: itemStack.typeId, slowed: false, shots: 0, full: Math.round(HOLD_FULL / sealProduct(s.seals, "holdMult")), done: justSentAway(player) };
});
const unslow = (player, h) => { if (h.slowed) { h.slowed = false; try { player.removeEffect("slowness"); } catch { /* none */ } } };
/** A channel is full: fire the Hold chain, then rest and start over. If it couldn't be cast, wait for a new press. */
function fireHold(player, h) {
  const s = st(player), now = system.currentTick;
  unslow(player, h);
  s.holdFiredAt = now;
  castAction(player, "hold", { again: h.shots > 0 });
  h.shots++; h.start = now + HOLD_REST;
  if (s.lastCast !== now) h.done = true;
}
/** The hold ended (let go, or the item finished its use): a short hold is a click, a full one fires Hold. */
function endHold(player, complete) {
  const s = st(player), h = s.hold;
  if (!h) return;
  s.hold = null; s.lastHoldEnd = system.currentTick;
  const held = system.currentTick - h.start;
  unslow(player, h);
  if (h.plain || h.done) return;
  if (held >= h.full || (complete && !h.shots)) { fireHold(player, h); return; }
  if (h.shots && held < HOLD_THRESHOLD) return;   // let go after a cast: the end of the same press, not a click
  if (held < HOLD_THRESHOLD) { s.lastUse = -99999; rightClick(player, { typeId: h.typeId }, h.sneak); return; }
  fizz(player);
}
/** Every tick: a click on a caster weapon that never turned into a hold (the item has no use duration) is cast. */
export function tickClick(player) {
  const s = st(player), t = s.tapPending;
  if (!t || s.hold || system.currentTick - t.tick < 2) return;
  s.tapPending = null;
  rightClick(player, { typeId: t.typeId }, t.sneak);
}
/** Every tick: a hold in progress slows you and fires when it's full (the HUD draws the bar: hud_source.js). */
export function tickHold(player) {
  const s = st(player), now = system.currentTick, h = s.hold;
  if (!h) return;
  if (heldType(player) !== h.typeId) { s.hold = null; unslow(player, h); return; }
  if (h.done) return;   // wait for the button to come up
  const held = now - h.start;
  if (h.plain) { if (held >= HOLD_FULL + HOLD_REST) repeatClick(player, h); return; }
  if (held >= h.full) { fireHold(player, h); return; }   // in case no event comes
  if (held < HOLD_THRESHOLD) return;
  if (isCasterWeapon(h.typeId) && (!h.slowed || held % 10 === 0)) {
    try { player.addEffect("slowness", 20, { amplifier: 1, showParticles: false }); } catch { /* ignore */ }
    h.slowed = true;
  }
}
/** A held button on a weapon without a Hold skill: the Right-click skill again, once per round. */
function repeatClick(player, h) {
  const s = st(player), now = system.currentTick, action = player.isSneaking ? "use_sneak" : "use";
  const song = (gearAt(player, "hand")?.data.binds[action] ?? []).some((id) => get(id)?.song);
  h.start = now;
  if (!song && !lookingUp(player)) castAction(player, action, { again: true });   // a song would only switch off again
  if (s.lastCast !== now) h.done = true;
}
world.afterEvents.itemReleaseUse.subscribe(({ source: player }) => { if (isPlayer(player)) { endHold(player, false); endDraw(player, true); endLoad(player); } });
world.afterEvents.itemStopUse.subscribe(({ source: player }) => { if (isPlayer(player)) { endHold(player, false); endDraw(player, false); endLoad(player); } });
world.afterEvents.itemCompleteUse.subscribe(({ source: player }) => { if (isPlayer(player)) { endHold(player, true); endLoad(player); } });

// ---- Items that are used up ----
/** Runebound: use a gate sigil from the hand; it's used up when it opens its gate. */
function useHeldSigil(player, typeId) {
  if (useSigil(player, typeId)) takeHeld(player, typeId);
}

/** Mana Crystal: +10 max mana for good, up to +100. Used up when it works. */
function useManaCrystal(player) {
  const had = bonusMana(player);
  if (had >= MANA_CRYSTAL_MAX) return refuse(player);   // your mana can't grow any further
  if (!takeHeld(player, MANA_CRYSTAL)) return;
  const now = Math.min(MANA_CRYSTAL_MAX, had + MANA_CRYSTAL_BONUS);
  setBonusMana(player, now);
  setMana(player, getMana(player) + MANA_CRYSTAL_BONUS, maxMana(sealsOf(equippedGear(player)), player));
  notify(player, `§dMax mana +${MANA_CRYSTAL_BONUS} (now +${now} from crystals).`, 60);
  try {
    player.dimension.spawnParticle("minecraft:totem_particle", player.location);
    player.playSound("random.levelup", { pitch: 1.4 });
  } catch { /* unloaded */ }
}
