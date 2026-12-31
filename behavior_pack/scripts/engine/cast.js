// Runs a gear trigger's chain: modifiers -> spells -> flow runes, in order.
// 0.54.0, main and sub scrolls (John: "make the first spell of a "action" like right click be considered the "main" scroll and then every other scroll after be
// the "sub" scroll"): the first scroll goes off as ever. The ones after it wait until it lands and go off there, at half
// power for half the price: attacks do half the damage in an area a quarter smaller, what does no damage lasts half as long, moves go half as far. Since Dec 30 for every class (runes.js joins: not songs).
// Runebound: a chain spends the active class's resource (mana for the Mage, actions for the Fighter...), only a
// class's own weapon casts its skills, and looking up steeply keeps right-click free for imbue seals.
import { EntityDamageCause, EquipmentSlot, system } from "@minecraft/server";
import { BOW_ACTIONS, CHARGES, CROSSBOW_ACTIONS, CAST_PAUSE, HAND_ACTIONS, HOLD_ACTION, HOLD_POWER, HURT_TRIGGER_COOLDOWN, KILL_TRIGGER_COOLDOWN, LOOK_UP_RESERVED, OVERCHARGE_HP_PER_10_MANA, TOOLS, heldCostMult, toolOf, weaponKind } from "./config.js";
import { HIT_GAP, charge, groupsOf, needOf, spent } from "./charge.js";
import { CLASS, classOf, getRes, inFrenzy, levelOf, resMax, setRes, weaponClassOf } from "./classes.js";
import { imbuedElement } from "./imbue.js";
import { get, variantOf } from "./registry.js";
import { openClassTable } from "./class_screen.js";
import { equippedGear, sealsOf } from "./gear.js";
import { timesOf } from "./growth.js";
import { getMana, maxMana, sealProduct, setMana } from "./mana.js";
import { chainPrice, isSub, joins, runHook, runeFits } from "./runes.js";
import { groundAt } from "./models.js";
import * as FX from "./fx.js";
import { CLASS_GLOW, guard } from "./fx_rune.js";
import { attempt } from "./attempt.js";
import { makeCtx } from "./api.js";
import { steers } from "./helm.js";
import { notify } from "./notify.js";
import { glow, refuse } from "./refuse.js";
import { isHeld } from "./sleep.js";
import { st } from "./state.js";
import { runSeals } from "./seal_hooks.js";
import { ULTIMATES, castUltimate, ultReady } from "./ultimate.js";
import * as V from "./vec.js";

/** @param {import("@minecraft/server").Player} player */
const mainhand = (player) => player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand);

/** Barbarian: ticks between two skills in Frenzy, where they're free: only this keeps fast presses from beating every other class. */
const FRENZY_PAUSE = 20;
/** Fighter: a technique paid for within this many ticks of the last one costs 1 less (never below 1). */
export const TECH_CHAIN = 30;
const HANDS = [...HAND_ACTIONS, HOLD_ACTION, ...BOW_ACTIONS, ...CROSSBOW_ACTIONS];
/** Hand triggers a player presses on purpose (so a refusal is worth a message); hit_mob fires on every swing. */
const PRESSED = new Set(["use", "use_sneak", "hold", "draw", "draw_sneak", "bolt"]);

/** Why a spell can't run right now (or undefined if it can). Spells have no cooldowns: the resource is the limit.
 *  The words are for us, the player hears a sound (refuse.js). "!" in front: it's about your class or level. "~": quiet (a Finisher waiting for its third hit, say).
 *  later: a sub that has yet to go off: its own condition (a fresh kill, a bleeding mob) counts when it does, since the main scroll can bring it about. */
function blocked(def, ctx, later = false) {
  if (def.cls && def.cls !== ctx.cls) return `!${def.name} is a ${CLASS[def.cls]?.name ?? def.cls} skill`;
  if (def.level > 1 && levelOf(ctx.player, def.cls) < def.level) return `!${def.name} needs ${CLASS[ctx.cls]?.name ?? ""} level ${def.level}`;
  if (def.only && def.only !== ctx.tool) return `${def.name} needs a ${TOOLS[def.only].name.toLowerCase()}`;
  return later ? undefined : def.canCast?.(ctx);
}

/** No class yet: the screen to pick one, right here. */
function pickClass(player) {
  const s = st(player);
  if (s.picking) return;
  s.picking = true;
  openClassTable(player).finally(() => { s.picking = false; });
}

/** Is the player looking up steeply (reserved for imbue seals)? */
function lookingUp(player) {
  try { return player.getRotation().x <= -LOOK_UP_RESERVED; } catch { return false; }
}

/**
 * Called by the action detectors. Buttons cast what the held item has bound and pay with your bar. Hits, and what happens to you in armor,
 * charge their scrolls up and set off the full ones (0.53.0, charge.js): every worn piece that has something there. Returns true if
 * anything was bound to the action.
 * @param {import("@minecraft/server").Player} player
 * @param {string} action one of config ACTIONS ids
 * @param {{ again?: boolean, event?: any }} [how] again: a repeat while the button is held; it never pays with health.
 *   amount: how much this counts for (hearts lost)
 *   event: what set it off, for the skill (skill_kit.js): the mob you hit, who hurt you, how far you fell, what you killed
 */
export function castAction(player, action, { again = false, event, amount = 1 } = {}) {
  const gear = equippedGear(player);
  const isHand = HANDS.some((a) => a.id === action);
  const pressed = PRESSED.has(action);
  if (pressed && lookingUp(player)) return false;   // look up + right-click is the imbue seal's (phase 4)
  let sources = gear.filter((g) => (g.part === "hand") === isHand && (g.data.binds[action] ?? []).some(Boolean));
  if (!sources.length) return false;
  const held = mainhand(player);
  const cls = classOf(player);
  if (!cls) { if (pressed) pickClass(player); return true; }
  if (isHand) {
    const wcls = weaponClassOf(held?.typeId);
    if (wcls !== cls) {
      if (pressed) refuse(player, "who");
      return true;
    }
  }
  if (isHand && steers(player)) { if (pressed) refuse(player); return true; }   // 0.74.0: at the helm of a ship. Armor still answers by itself (chargeUp)
  const seals = sealsOf(gear);
  const now = system.currentTick, s = st(player);
  // A short pause between hand casts (shorter with Haste), so mashing can't outrun the spells' effects.
  if (isHand && isHeld(player)) { if (pressed) refuse(player); return true; }   // 0.42.0: by another player's skill
  if (CHARGES[action]) { chargeUp(player, sources, seals, held, isHand, cls, { action, event, amount }); return true; }
  if (isHand) {
    const pause = inFrenzy(player) ? FRENZY_PAUSE : Math.round(CAST_PAUSE * sealProduct(seals, "castPauseMult"));
    if (now - s.lastCast < pause) return true;
  }
  for (const g of sources) castSteps(player, g.data.binds[action].filter(Boolean), seals, held, isHand, cls, { again, action, event });
  return true;
}

/** 0.72.0: a Guard skill answers a hit: a plate between you and whoever hit you, low and half size, so that it doesn't fill the screen in first person. */
function plate(player, ctx) {
  const by = ctx.trigger === "hurt" && ctx.event?.by;
  if (!by?.isValid) return;
  const l = player.location, face = V.flat(V.sub(by.location, l));
  if (V.len(face)) guard(player.dimension, V.add(V.up(l, 0.85), V.scale(face, 1)), { color: CLASS_GLOW[classOf(player)], face, size: 0.5 });
}

/** The least time between two times a trigger goes off, so a skill that kills a crowd can't set off a long string of casts: [state field, ticks]. */
const REST = { kill: ["killCastAt", KILL_TRIGGER_COOLDOWN], hurt: ["lastHurtTrigger", HURT_TRIGGER_COOLDOWN] };
/** Hits and armor: count this for every scroll on the trigger, and set off the full ones. One that can't go off now (its own condition) stays full. */
function chargeUp(player, sources, seals, held, isHand, cls, { action, event, amount }) {
  const s = st(player), now = system.currentTick;
  if (isHand) { if (now - (s.hitCounted ?? -99) < HIT_GAP) return; s.hitCounted = now; }
  const [field, ticks] = (!event?.starts && REST[action]) || [], may = !field || now - s[field] >= ticks, helm = steers(player);
  for (const g of sources) groupsOf(g.data.binds[action].filter(Boolean)).forEach((group, k) => {
    if (group.parts[0].def.starts !== event?.starts) return;   // 0.55.0: catching fire only sets off the scroll made for it, and nothing else does
    const key = `${g.id ?? g.part} ${action} ${k} ${group.steps}`;
    if (!charge(player, key, needOf(group, action, player), action, amount) || !may) return;
    if (helm && group.steps.some((id) => get(id)?.shapes?.includes("move"))) return;   // a step or a blink would throw the pilot out of the seat: it stays full
    if (!castSteps(player, group.steps, seals, held, isHand, cls, { charged: true, action, event })) return;
    spent(player, key);
    if (field) s[field] = now;
  });
}

/** Pay for and run one chain. charged: it was paid for already (chargeUp). Returns true if it went off. */
function castSteps(player, steps, seals, held, isHand, cls, { again = false, charged = false, action = undefined, event = undefined } = {}) {
  // 0.26.0: armor casts as the class's own weapon would, without the bonuses of the one you hold
  const tool = isHand ? toolOf(held?.typeId) : CLASS[cls].weapon;
  const wand = isHand ? weaponKind(held?.typeId) : undefined;   // the kind of wand, sceptre, instrument, staff or scythe
  const make = () => makeCtx(player, tool, { seals, wand, cls, trigger: action, event });
  const ctx = make();

  // Work out the cost of what will actually run.
  let runnable = 0, firstProblem;
  const skip = (def, sub) => {
    const why = blocked(def, ctx, sub);
    if (why) { firstProblem ??= why; return true; }
    runnable++;
    return false;
  };
  const price = chainPrice(steps, { skip, res: CLASS[cls].res, player, preview: charged, held: held?.typeId }), base = price.cost;
  if (!runnable) { if (!charged && !firstProblem?.startsWith("~")) refuse(player, firstProblem?.startsWith("!") ? "who" : "no"); return false; }
  const s = st(player), now = system.currentTick;
  if (charged) { ctx.paid = 0; ctx.prices = price.parts.map((p) => ({ ...p, cost: 0, slow: 0 })); return run(); }

  // Lucky Charm and the like: a chance the whole chain is free.
  const free = seals.some((id) => Math.random() < (get(id)?.freeCastChance ?? 0));
  const caster = CLASS[cls].res === "mana";   // tool and wand discounts are mana rules
  const whole = (n) => (Number.isInteger(base) ? Math.round(n) : Math.round(n * 2) / 2);   // half souls (Quicken) stay halves
  let cost = free ? 0 : whole(base * sealProduct(seals, "manaCostMult") * heldCostMult(caster, tool, held?.typeId));
  // Fighter: chaining a second technique quickly makes it cheaper.
  if (cls === "fighter" && cost > 1 && now - s.lastTech <= TECH_CHAIN) cost -= 1;
  if (cls === "fighter" && cost > 1 && (s.battleFocus ?? 0) > now) cost -= 1;   // Battle Focus
  if (free) notify(player, "§6Lucky Charm: free cast!", 30);
  // Tempo (Fighter rune): the technique right after it is free. A free one can't make the next one free too.
  const tempo = cls === "fighter" && cost > 0 && (s.tempoUntil ?? 0) > now;
  if (tempo) { cost = 0; s.tempoUntil = 0; notify(player, "§6Tempo: §7this one is free", 30); }
  // Blood Price (Barbarian rune): hearts instead of Rage (nothing at all in Frenzy)
  if (price.health && !(cls === "barbarian" && inFrenzy(player))) {
    const h = player.getComponent("minecraft:health");
    if (!h || h.currentValue <= price.health + 0.01) { refuse(player, "heart"); return false; }
    if (!payRes(player, cls, cost, seals)) return false;
    s.selfHurtUntil = now + 1;
    h.setCurrentValue(h.currentValue - price.health);
    try { FX.burst(player.dimension, V.up(player.location, 1), FX.elementOf("fire"), { count: 10, speed: 2, size: 0.1, color: [0.75, 0.05, 0.05] }); player.playSound("game.player.hurt", { volume: 0.5 }); } catch { /* unloaded */ }
  } else if (!(caster ? pay(player, cost, seals, again) : payRes(player, cls, cost, seals, price.reserve))) return false;
  if (cls === "fighter" && cost > 0) {
    s.lastTech = now;
    // a rune slows (or Quicken speeds up) the return of the actions its technique used (classes.js refillWithRunes)
    s.slow = (s.slow ?? 0) + price.parts.reduce((t, p) => t + p.cost * (p.factor - 1), 0) * (base ? cost / base : 1) + price.parts.reduce((t, p) => t + p.slow, 0);
  }
  if (price.usedAttune) { s.attune = undefined; notify(player, "§bAttuned: §7this one cost 40% less", 30); }
  ctx.paid = cls === "barbarian" && inFrenzy(player) ? 0 : cost;
  ctx.prices = price.parts;
  ctx.tempoUsed = tempo;

  s.lastCast = now;
  return run();

  function run() {
    ctx.skill = get(steps[price.main ?? steps.findIndex((id) => get(id)?.type === "spell")]);
    runSeals(seals, "onCast", ctx);
    runChain(steps, ctx, seals, false, price.main).catch((e) => console.warn(`[spellbook] chain: ${e}`));
    runSeals(seals, "afterChain", {
      player, seals,
      repeat: (delay = 12) => system.runTimeout(() => { if (player.isValid) runChain(steps, make(), seals, true, price.main).catch(() => {}); }, delay),
    });
    return true;
  }
}

/** Non-mana resources: take the cost, or refuse (no health payment). */
function payRes(player, cls, cost, seals, reserve = 0) {
  if (cost <= 0 || (cls === "barbarian" && inFrenzy(player))) return true;   // Frenzy: every skill is free
  const have = getRes(player, cls);
  if (have + 1e-6 >= cost + reserve) { setRes(player, cls, have - cost, resMax(player, cls, seals)); return true; }
  refuse(player, "bar");
  return false;
}

/** Take mana; if short, overcharge with health. Not on a repeat (`again`: the button is still held). Hits and armor never get here, so hitting never
 * costs hearts (John, Dec 24: "Stop it").
 * @param {import("@minecraft/server").Player} player */
function pay(player, cost, seals, again) {
  const max = maxMana(seals, player), mana = Math.min(getMana(player), max);
  if (mana >= cost) { setMana(player, mana - cost, max); return true; }
  if (again) { refuse(player, "bar"); return false; }   // 0.22.1: only a new press spends hearts
  const hp = ((cost - mana) / 10) * OVERCHARGE_HP_PER_10_MANA * sealProduct(seals, "overchargeMult");
  const health = player.getComponent("minecraft:health");
  if (!health || health.currentValue <= hp + 1) { glow(player, "heart"); refuse(player, "bar"); return false; }
  setMana(player, 0, max);
  st(player).selfHurtUntil = system.currentTick + 1;
  player.applyDamage(hp, { cause: EntityDamageCause.magic });
  notify(player, `§dOvercharged: -${(hp / 2).toFixed(1)} hearts`);
  return true;
}

/** A spell "landed" only if it actually struck a mob or a block. */
export const landed = (hit) => !!hit && !!(hit.entity || hit.block);

/** Wait up to `ticks` for a spell that reports its hit later (barrage, ground pound…). */
function settle(result, ticks = 100) {
  if (!result || typeof result.then !== "function") return Promise.resolve(result);
  return new Promise((resolve) => {
    let done = false;
    const finish = (h) => { if (!done) { done = true; resolve(h); } };
    result.then(finish, () => finish(undefined));
    system.runTimeout(() => finish(undefined), ticks);
  });
}
const sleep = (ticks) => new Promise((r) => system.runTimeout(() => r(undefined), ticks));

/** How long the subs wait for the main scroll to land before they go off where it was aimed, and the ticks between two of them. */
const SUB_WAIT = 40, SUB_GAP = 4;
/** How far a scroll reaches, from the "reach" number in its file: 0 if it goes off around you, moves you, or is for you, your party or your summons. */
const reachOf = (def) => (def.shapes?.includes("move") || !def.does?.includes("hits") ? 0 : parseFloat(def.stats?.find((s) => s.icon === "reach")?.value) || 0);
/** The ctx of what goes off at `loc`: on the ground there if that's close, and shots start a little before it, toward you. */
function onSpot(ctx, loc) {
  const g = groundAt(ctx.dim, loc);
  return ctx.with({ origin: V.sub(loc, V.scale(ctx.dir, 1.5)), center: loc.y - g.y <= 3 ? g : loc, fromImpact: true });
}
/** A sub's shots fly at the mob nearest to where they start, within 8 blocks; with none there they fly on the way you looked. */
function subAim(ctx, def) {
  const t = ctx.fromImpact && def.shapes?.includes("shot") ? ctx.nearest(8) : undefined;
  return t ? ctx.with({ dir: V.norm(V.sub(V.up(t.location, 0.9), ctx.origin)) }) : ctx;
}
/** What being a sub changes on a scroll, in the same fields the runes use (they multiply it). A scroll's own `sub` adds to it. */
const subMod = (def) => ({ sub: true, areaMult: 0.75, ...(def.does?.includes("damage") ? {} : { lastMult: 0.5 }), ...(def.does?.includes("heal") ? { healMult: 0.5 } : {}),
  ...(def.shapes?.includes("move") && def.subAt !== "spot" ? { rangeMult: 0.5 } : {}), ...def.sub });

/** 0.55.0: what holding changes: half as much damage again (castSpell) and healing. What does neither lasts longer, and a move goes farther. */
const chargedMod = (def) => {
  const does = def.does ?? [];
  return { ...(does.includes("heal") ? { healMult: HOLD_POWER } : {}), ...(does.includes("damage") || does.includes("heal") ? {} : { lastMult: HOLD_POWER }), ...(def.shapes?.includes("move") ? { rangeMult: HOLD_POWER } : {}) };
};

/** Two sets of changes at once: numbers multiply. */
const both = (a, b) => { const out = { ...a }; for (const [k, v] of Object.entries(b)) out[k] = typeof out[k] === "number" ? out[k] * v : v; return out; };

/** Execute steps in order. `echo` = a free repeat (Echo seal). `first`: the place of the main scroll, the first one that can go off. */
async function runChain(steps, startCtx, seals, echo, first) {
  const player = startCtx.player;
  let ctx = startCtx, mods = [];
  let impact;                       // what the last spell hit (or a promise of it)
  let last, castTick = 0;           // the last spell and its runes (Encore), and when it was cast (On Kill)
  let main, aim, placed = false, full = false;   // what the main scroll hit and where it was aimed; the subs have their place; On Hit struck a mob: the next sub is at full strength
  // After each spell, cast from wherever the player is now (they may have blinked or leapt),
  // unless an "On Hit" moved the chain to an impact point.
  const refresh = () => {
    if (!ctx.fromImpact && player.isValid)
      ctx = ctx.with({ dim: player.dimension, origin: player.getHeadLocation(), dir: player.getViewDirection(), center: player.location });
  };

  for (let i = 0; i < steps.length; i++) {
    if (!player.isValid) return;
    const def = get(steps[i]);
    if (!def || def.type === "seal") continue;

    if (def.type === "rune" && def.kind === "modifier") { mods.push(def); continue; }

    if (def.type === "rune") { // flow rune: controls what happens next
      const hit = def.needsImpact ? await settle(impact) : undefined;
      if (!player.isValid) return;
      const killed = (st(player).lastKill ?? -1) >= castTick && castTick > 0;
      const flow = {
        impact: hit, landed: landed(hit), killed, ctx, player, stopped: false, delayTicks: 0, encore: false,
        stop() { this.stopped = true; },
        delay(ticks) { this.delayTicks = ticks; },
        /** Cast the rest of the chain from a point (e.g. where the last spell hit). */
        continueFrom(loc) {
          full = !!hit?.entity;
          if (joins(last?.def)) { ctx = onSpot(ctx, loc); placed = true; } else ctx = ctx.with({ origin: V.sub(loc, V.scale(ctx.dir, 0.4)), center: loc, fromImpact: true });
        },
      };
      def.run(flow);
      if (flow.stopped) return;
      if (flow.encore && last) { await sleep(REPEAT_TICKS); refresh(); impact = castSpell(last.def, ctx, last.mods, seals, true); refresh(); continue; }
      if (flow.delayTicks > 0) { await sleep(flow.delayTicks); refresh(); }
      impact = undefined;
      continue;
    }

    const sub = i > first && isSub(def, get(steps[first]));
    if (sub) {
      if (!placed) {
        const hit = await settle(main, SUB_WAIT), loc = landed(hit) ? hit.point : aim;
        if (!player.isValid) return;
        refresh();
        if (loc) ctx = onSpot(ctx, loc);   // a main scroll on yourself has no place of its own: its subs go off from you
        placed = true;
      }
      await sleep(SUB_GAP);
      if (!player.isValid) return;
      refresh();
    } else if (reachOf(def)) aim = ctx.ray(reachOf(def)).point;
    castTick = system.currentTick;
    const at = ctx.with({ price: ctx.prices?.find((p) => p.i === i) });
    if (sub && blocked(def, at)) { at.giveBack(); mods = []; full = false; continue; }   // nothing for it to do there: what it cost comes back
    impact = castSpell(def, sub ? subAim(at, def) : at, mods, seals, echo, sub && !full);
    if (sub) full = false; else if (!def.song) main = impact;
    if (!sub && !echo && impact && def.kind === "guard") attempt("guard look", () => plate(player, at));
    last = { def, mods };
    mods = [];
    refresh();
  }
}

/** Ticks before a rune repeats a skill (Twin, Frenzied, Encore). More than the 10 ticks a mob is protected after a hit
 *  (engine/hits.js), so you see two casts and both of them hurt. A skill that takes longer sets its own twinDelay. */
export const REPEAT_TICKS = 12;
const repeatCue = (player) => {
  try {
    FX.ring(player.dimension, V.up(player.location, 1), FX.elementOf("gold"), { radius: 0.5, count: 18, speed: 2.5, size: 0.12, life: 0.35 });
    FX.sound(player.dimension, "note.pling", player.location, { volume: 0.5, pitch: 1.7 });
  } catch { /* unloaded */ }
};

/** Cast one spell (with its modifier runes). Returns its hit, a promise of it, or undefined. */
function castSpell(def, ctx, mods, seals, echo, sub = false) {
  const held = ctx.trigger === "hold";
  const whole = ctx.power * (held ? HOLD_POWER : 1);
  if (sub || held) ctx = ctx.with({ power: ctx.power * (sub ? 0.5 : 1) * (held ? HOLD_POWER : 1) });
  const why = blocked(def, ctx);
  if (why) return undefined;
  const grow = timesOf(ctx.player, def);   // growth.js: your level, and a high level scroll's higher start
  ctx = ctx.with({ power: ctx.power * grow, grow });
  const variant = variantOf(def, ctx.tool);
  // `cast` is what modifier runes change. Runes that change how the spell behaves (Pierce, Widen,
  // Ignite...) set fields on cast.mod, which the spell's ctx carries (see api.js and projectile.js).
  const runes = mods.filter((m) => runeFits(m, def));   // a rune that doesn't work on this skill does nothing (and cost nothing)
  const cast = { ctx, spell: def, power: ctx.power, dir: ctx.dir, angles: [0], homing: ctx.homing ?? 0, mod: { runes, memo: {}, sure: true, ...both(sub ? subMod(def) : {}, held ? chargedMod(def) : {}) }, twin: 0 };   // sure: its damage counts even right after your own swing or another hit (hits.js)
  for (const m of runes) { try { m.modify?.(cast); } catch (e) { console.warn(`[spellbook] rune ${m.id}: ${e}`); } }
  // the Reaching and Breadth seals do what a small Far Reach and Widen would, on the skills those work on
  for (const [seal, rune, key] of [["reachMult", "far_reach", "rangeMult"], ["areaMult", "widen", "areaMult"]]) {
    const more = sealProduct(seals, seal);
    if (more !== 1 && runeFits(get(rune), def)) cast.mod[key] = (cast.mod[key] ?? 1) * more;
  }
  cast.mod.powerRatio = cast.power / (whole || 1);   // what the runes and being a sub do to the damage (arrows.js: real arrows)
  runes.forEach((r, k) => {                               // a spark in each rune's colour at your hand
    try { FX.burst(ctx.dim, V.add(ctx.origin, V.add(V.scale(ctx.dir, 0.9), { x: 0, y: -0.25 + k * 0.12, z: 0 })), FX.elementOf("gold"), { count: 5, speed: 1.2, size: 0.09, life: 0.4, color: r.spark ?? [1, 0.85, 0.4] }); } catch { /* unloaded */ }
  });
  // Runebound: an active imbue seal gives skills without an element of their own (Fighter techniques, Arcane) its element.
  const imb = imbuedElement(ctx.player);
  if (imb && !cast.mod.element && (!def.element || def.element === "arcane")) cast.mod.element = imb;

  // 0.13.0: a full ultimate meter and the spell's home tool in hand: the ultimate fires instead (free, double damage).
  const u = ULTIMATES[def.id];
  if (u && !echo && !sub && !ctx.ult && u.home === ctx.tool && ultReady(ctx.player)) {
    const base = ctx.with({ power: cast.power * 2, homing: Math.max(cast.homing ?? 0, 2), ult: true,
      range: ctx.range * (cast.mod.rangeMult ?? 1), mod: { ...cast.mod }, dir: cast.dir });
    ctx.restoreMana(Math.round((def.cost ?? 0) * (TOOLS[ctx.tool]?.manaMult ?? 1)));   // the chain already paid for it: give it back
    return castUltimate(def, u, variant, base);
  }

  const results = [];
  const fire = () => {
    for (const a of cast.angles) {
      try { results.push(variant.cast(ctx.with({ dir: a ? V.rotY(cast.dir, a) : cast.dir, power: cast.power, homing: cast.homing, range: ctx.range * (cast.mod.rangeMult ?? 1), mod: { ...cast.mod } }))); }
      catch (e) { console.warn(`[spellbook] spell ${def.id}: ${e}`); }
    }
  };
  fire();
  runHook(ctx.with({ mod: { ...cast.mod }, spell: def }), "onCast", cast);
  // Twin: the spell is cast again a moment later (it aims where you look then), with a ring and a chime so you notice.
  for (let k = 1; k <= cast.twin; k++) system.runTimeout(() => {
    if (!ctx.player.isValid) return;
    const p = ctx.player;
    const again = ctx.fromImpact ? ctx : ctx.with({ origin: p.getHeadLocation(), dir: p.getViewDirection(), center: p.location });
    repeatCue(p);
    for (const a of cast.angles) {
      try { variant.cast(again.with({ dir: a ? V.rotY(again.dir, a) : again.dir, power: cast.power, homing: cast.homing, range: ctx.range * (cast.mod.rangeMult ?? 1), mod: { ...cast.mod, sure: true } })); } catch (e) { console.warn(`[spellbook] twin ${def.id}: ${e}`); }
    }
  }, (def.twinDelay ?? REPEAT_TICKS) * k);
  // With Split, the chain continues from the first copy that actually hit something.
  if (results.length <= 1) return results[0];
  if (results.every((r) => !r || typeof r.then !== "function")) return results.find(landed);
  return Promise.all(results.map((r) => settle(r))).then((hits) => hits.find(landed));
}
