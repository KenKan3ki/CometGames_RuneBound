// What runs all the time: a little every tick, the rest once a second.
import { system, world } from "@minecraft/server";
import { LAND_MIN_FALL, LOW_HEALTH_REARM } from "../engine/config.js";
import { makeCtx } from "../engine/api.js";
import { tickArrows } from "../engine/arrows.js";
import { attempt } from "../engine/attempt.js";
import { giveItem } from "../engine/book.js";
import { castAction } from "../engine/cast.js";
import { findCompasses, tickCompass } from "../engine/compass.js";
import { classOf, gainResolve, resOf, tickCalm, tickPassives, tickResource } from "../engine/classes.js";
import { equippedGear, returnGearOrphans, rememberHolder, sealsOf } from "../engine/gear.js";
import { tickBeasts } from "../engine/beasts.js";
import { watchFights } from "../engine/helper_fight.js";
import { watchHelpers } from "../engine/helper_hits.js";
import { imbueGlow, tickEnd, tickImbue } from "../engine/imbue.js";
import { checkExplore, hostile, payJobXp } from "../engine/levels.js";
import { sealProduct } from "../engine/mana.js";
import { risenOf, tickNecro } from "../engine/necro.js";
import { tickOrders } from "../engine/orders.js";
import { notify } from "../engine/notify.js";
import { fizz } from "../engine/refuse.js";
import { tickTrinkets } from "../engine/relics.js";
import { tickFuel } from "../engine/fuel.js";
import { FALL_FROM } from "../engine/seal_hooks.js";
import { sealsAnswer } from "../engine/seals.js";
import { tickBallistas } from "../engine/ballista.js";
import { tickForges } from "../engine/forge.js";
import { findShips, tickDrives, tickFleet, tickShips } from "../engine/ships.js";
import { findSlings, tickSlings } from "../engine/sling.js";
import { tickSongs } from "../engine/songs.js";
import { st } from "../engine/state.js";
import { minionsOf, tickSummons } from "../engine/summons.js";
import { keepTrophy } from "../engine/trophy.js";
import { slowWear } from "../engine/wear.js";
import { tickClick, tickHold } from "./right_click.js";

// ---- Every tick ----
export function everyTick() {
  if (system.currentTick % 2 === 0) { attempt("ships", tickFleet); attempt("slings", tickSlings); attempt("ballistas", tickBallistas); }   // the Rune Plane, the Rune Airship and the Rune Sling
  attempt("drives", tickDrives);   // the Rune Roadster and the Rune Drill
  for (const player of world.getAllPlayers()) {
    tickClick(player);
    if (system.currentTick % 3 === 0) imbueGlow(player);
    tickEnd(player, () => makeCtx(player, "other", { cls: classOf(player) }).sure());
    tickHold(player);
    tickLanding(player);
    attempt("compass", () => tickCompass(player));
    tickStarts(player);
    tickChannel(player);
  }
}

/** 0.55.0: what sets off the scrolls that start by themselves (Cinderproof, Gillstone). Looked at twice a second for as long as it lasts: the scroll rests in between. */
function tickStarts(player) {
  if (system.currentTick % 10) return;
  if (player.getComponent("minecraft:onfire")) castAction(player, "hurt", { event: { starts: "fire" } });
  if (player.isInWater && underWater(player)) castAction(player, "land", { event: { starts: "dive" } });
}
function underWater(player) {
  try { const b = player.dimension.getBlock(player.getHeadLocation()); return !!b && (b.isWaterlogged || /water|kelp|seagrass|bubble_column/.test(b.typeId)); } catch { return false; }
}

/** The Land trigger: remember how high a jump or fall went, and act when it ends. */
function tickLanding(player) {
  const s = st(player), now = system.currentTick, y = player.location.y;
  if (player.isInWater || player.isFlying || player.isGliding) { s.airborne = false; s.peakY = y; return; }
  if (!player.isOnGround) {
    if (!s.airborne) { s.peakY = y; s.blowFrom = undefined; }
    s.peakY = Math.max(s.peakY, y); s.airborne = true;
    if (s.peakY - y > FALL_FROM) sealsAnswer(player, "onFalling", s.peakY - y);
    return;
  }
  if (!s.airborne) return;
  s.airborne = false;
  const fall = s.peakY - y, due = s.nextLanding.filter((l) => l.until >= now);
  s.nextLanding = [];
  for (const l of due) attempt("landing effect", () => l.fn(l.ctx.with({ center: player.location, origin: player.getHeadLocation() })));
  if (fall < LAND_MIN_FALL) return;
  s.fell = { at: now, n: fall };
  castAction(player, "land", { event: { fell: fall } });
}

/** Skills that charge while you stand still (ctx.channel): moving or getting hurt cancels them. The HUD draws the bar. */
function tickChannel(player) {
  const s = st(player), now = system.currentTick, ch = s.channel;
  if (!ch) return;
  const moved = Math.hypot(player.location.x - ch.loc.x, player.location.z - ch.loc.z) > 0.5;
  if (moved || s.lastHurt > ch.start || player.dimension.id !== ch.ctx.dim.id) {
    s.channel = null;
    fizz(player);
    attempt("channel", () => ch.onCancel?.(ch.ctx));
  } else if (now >= ch.end) {
    s.channel = null;
    attempt("channel", () => ch.onDone(ch.ctx));
  } else if ((now - ch.start) % (ch.every ?? 5) === 0) {
    attempt("channel", () => ch.onTick?.(ch.ctx, ch.end - now));
  }
}

// ---- Every second ----
export function everySecond() {
  for (const player of world.getAllPlayers()) {
    const s = st(player), gear = equippedGear(player);
    for (const g of gear) {
      // 0.45.0: and then this piece is left alone until the next second. g is how it was before, and saving that again gave the same items back twice
      const back = returnGearOrphans(player, g, giveItem);
      if (back > 0) { notify(player, `§e${back} scroll${back > 1 ? "s and runes that don't" : " or rune that doesn't"} go there any more: back in your bag`, 100); continue; }
      if (back && !s.bagFull) { s.bagFull = true; notify(player, "§eFree a slot in your bag: scrolls on your gear want to come back", 80); }   // once a visit
      rememberHolder(player, g);
      attempt("wear", () => slowWear(player, g));   // Everlast
      attempt("trophy", () => keepTrophy(player, g));
    }
    if (!s.lowArmed) rearmLowHealth(player);
    if (healthShare(player) > 0.5) s.lowSafe = system.currentTick;   // Low health scrolls are ready again (charge.js)
    s.seals = sealsOf(gear);
    payJobXp(player);         // class-job XP from the last second
    tickImbue(player);
    attempt("compass", () => findCompasses(player));
    attempt("trinkets", () => tickTrinkets(player));   // 0.49.0: charges come back
    attempt("fuel", () => tickFuel(player));   // 0.72.0: so does what a machine took from Refined Amethyst
    if (system.currentTick % 100 < 20) { try { checkExplore(player); } catch { /* ignore */ } }   // every 5 seconds: a new biome or structure
    attempt("ships", () => tickShips(player));   // nobody falls to their death off a Rune Plane or a Rune Airship
    tickNear(player);
    tickResource(player, s.seals, classOf(player) === "mage" ? sealProduct(s.seals, "regenMult") : 1);
    sealsAnswer(player, "onTick");
    tickPassives(player);     // the Vanguard's extra hearts
    tickCalm(player);         // the Atlas set's Speed
    tickSongs(player);        // the Bard's songs
    tickSummons(player);      // the Summoner's minions and their bound mana
    tickNecro(player);        // the Necromancer's risen crumble on a class swap
    { const c = classOf(player); if (c === "summoner" || c === "necromancer") tickOrders(player, (c === "summoner" ? minionsOf : risenOf)(player).map((m) => m.entity)); }   // 0.43.0: their mode
    if (classOf(player) === "summoner") tickBeasts(player, minionsOf(player).map((m) => m.entity));   // 0.48.0: the tongue, the flare, the breath, the ride
    watchFights(watchHelpers(player));   // 0.66.0: who they fight, how they fly, swing and shoot
  }
  tickArrows();               // forget skill arrows that never hit anything
  attempt("ships", findShips);
  attempt("forges", tickForges);   // 0.80.0: the Rune Forge smelts and melts
  attempt("slings", findSlings);
}

/** 0.64.0: the Vanguard's Resolve fills while a hostile mob is close (John: "passively regen some when being close"). That counts as a fight, so it doesn't fade either. */
function tickNear(player) {
  const near = resOf(classOf(player)).near;
  if (!near || !player.dimension.getEntities({ location: player.location, maxDistance: near.blocks }).some((e) => e.id !== player.id && hostile(e))) return;
  st(player).lastCombat = system.currentTick;
  gainResolve(player, near.perSec);
}

const healthShare = (player) => { try { const h = player.getComponent("minecraft:health"); return h.currentValue / h.effectiveMax; } catch { return 0; } };
/** Low health seals and trinkets can fire again once you're back to 4 hearts (or after a respawn). */
function rearmLowHealth(player) {
  try { if (player.getComponent("minecraft:health").currentValue >= LOW_HEALTH_REARM) st(player).lowArmed = true; } catch { /* left */ }
}
