// Deaths, respawns, joining, leaving, and mobs that spawn.
import { ItemStack, system, world } from "@minecraft/server";
import { MANA_CRYSTAL, isHelper } from "../engine/config.js";
import { attempt } from "../engine/attempt.js";
import { castAction } from "../engine/cast.js";
import { noteDrop } from "../engine/drops.js";
import { weatherNow } from "../engine/charges.js";
import { openFirstStart } from "../engine/class_screen.js";
import { classOf, hasStarted } from "../engine/classes.js";
import { blame } from "../engine/hits.js";
import { forgetHud } from "../engine/hud.js";
import { imbueKill } from "../engine/imbue.js";
import { TIER, dropSigils, growMob, onKill as killXp } from "../engine/levels.js";
import { diedNow, killedNow, playerBack, playerFell } from "../engine/moments.js";
import { isRisen, onMobDeath, ownerOfRisen } from "../engine/necro.js";
import { isPlayer } from "../engine/player.js";
import { all } from "../engine/registry.js";
import { trinketsFeed } from "../engine/relics.js";
import { onPlayerDeath, onPlayerRespawn, sealsAnswer } from "../engine/seals.js";
import { forget, st } from "../engine/state.js";
import { dropSummonScroll } from "../engine/summon_loot.js";
import { isMinion, minionDied, ownerOf } from "../engine/summons.js";

/** The player who dealt the killing blow (with a weapon, an arrow or a spell), or undefined. */
const killerOf = (source) => (isPlayer(source?.damagingEntity) ? source.damagingEntity : undefined);

/** Who gets the kill XP: the player who did it, or the owner of the minion or risen that did. */
function creditOf(source) {
  const by = source?.damagingEntity;
  return isPlayer(by) ? by : isMinion(by) ? ownerOf(by) : isRisen(by) ? ownerOfRisen(by) : undefined;
}

// Mana Crystals have no recipe, so players find them: rare drops from strong mobs a player kills.
const CRYSTAL_MOB_DROPS = { "minecraft:witch": 0.02, "minecraft:evoker": 0.1, "minecraft:elder_guardian": 1, "minecraft:warden": 1, "minecraft:wither": 1, "minecraft:ender_dragon": 1 };
function dropCrystal(dead) {
  const chance = CRYSTAL_MOB_DROPS[dead.typeId];
  if (!chance || Math.random() >= chance) return;
  try {
    const l = dead.location, at = { x: l.x, y: l.y + 0.5, z: l.z };
    dead.dimension.spawnItem(new ItemStack(MANA_CRYSTAL, dead.typeId === "minecraft:ender_dragon" ? 3 : 1), at);
    dead.dimension.spawnParticle("minecraft:totem_particle", at);
  } catch { /* unloaded */ }
}

/** Was this dead mob undead? (Last Rites) */
function undeadBody(e) { try { return e.matches({ families: ["undead"] }); } catch { return false; } }
world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource: named }) => {
  if (isPlayer(deadEntity)) { playerFell(deadEntity); return onPlayerDeath(deadEntity); }
  const damageSource = blame(deadEntity, named);   // burned to death: whoever lit it
  const killer = killerOf(damageSource), mob = !isHelper(deadEntity?.typeId);   // the add-on's own entities aren't mobs
  const credit = mob ? creditOf(damageSource) : undefined;
  if (credit?.isValid) attempt("kill xp", () => killXp(credit, deadEntity));
  if (isMinion(deadEntity)) attempt("second life", () => minionDied(deadEntity));
  attempt("souls", () => onMobDeath(deadEntity, damageSource));
  diedNow(deadEntity);   // Plague Touch
  if (mob) attempt("trinkets", () => trinketsFeed(deadEntity));   // 0.49.0: the Blood Chalice
  attempt("sigils", () => dropSigils(deadEntity, world.getAllPlayers()));
  if (mob && killer?.isValid) {   // the "Kill a mob" trigger. Every kill counts; a spell that kills a crowd still casts once (cast.js)
    const s = st(killer), now = system.currentTick;
    let loc; try { loc = { ...deadEntity.location }; } catch { loc = killer.location; }
    s.freshKill = { at: now, loc, typeId: deadEntity.typeId, undead: undeadBody(deadEntity) };
    s.lastKill = now;
    killedNow(killer, loc);   // Endless Fury
    castAction(killer, "kill", { event: { loc, typeId: deadEntity.typeId } });
  }
  if (mob && credit?.isValid) attempt("imbue kill", () => imbueKill(credit, deadEntity));   // 0.60.0
  if (mob && credit?.isValid) sealsAnswer(credit, "onKill", deadEntity);   // yours, and your minions' and risen's
  attempt("summon scroll", () => dropSummonScroll(deadEntity));
  if (killer) dropCrystal(deadEntity);
});
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) {
    // First join: the class screen (pick a class, get its first skill). Returning players just get a line.
    system.runTimeout(() => {
      if (!player.isValid) return;
      if (player.getComponent("minecraft:health")?.currentValue > 0) onPlayerRespawn(player);   // left on the death screen: what Soulbound saved
      if (!hasStarted(player) && !classOf(player)) openFirstStart(player);
      else player.sendMessage(`§dCometGames: Runebound§r (test build). ${all().length} skills, runes and seals. Swap class at a §eClass Table§r, bind skills at an §eArcane Table§r.`);
    }, 60);
  }
  else { onPlayerRespawn(player); playerBack(player); }   // Resurrection
});
// Runebound: hostile mobs that spawn near a player grow with that player's class level (levels.js growMob). Growing fills a mob's health, so one that loads
// back in ("Loaded") only grows if it never did and isn't hurt: the game may also say "Loaded" for the first mobs of a structure.
const settled = (e) => { const h = e.getComponent("minecraft:health"); return e.getDynamicProperty(TIER) !== undefined || (h && h.currentValue < h.effectiveMax); };
world.afterEvents.entitySpawn.subscribe(({ entity, cause }) => {
  try { if (entity?.typeId === "minecraft:item") noteDrop(entity); else if (!isPlayer(entity) && !(cause === "Loaded" && settled(entity))) growMob(entity, world.getAllPlayers()); } catch { /* gone */ }
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => { forget(playerId); forgetHud(playerId); });
world.afterEvents.weatherChange.subscribe(({ newWeather }) => weatherNow(newWeather));   // 0.49.0: the Storm Jar fills in the rain
