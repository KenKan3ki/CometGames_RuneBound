// The Worn Scroll: blank until someone studies it (right-click). Then it's a skill of their own class that levels don't
// teach and they don't know yet, up to 5 levels above theirs. Chests hold them (tools/skills/install.py), and these drop them.
import { ItemStack, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { giveItem } from "../engine/book.js";
import { CLASS, classOf, levelOf } from "../engine/classes.js";
import { isHelper } from "../engine/config.js";
import { playerOf } from "../engine/helper_aim.js";
import { blame } from "../engine/hits.js";
import { newItem } from "../engine/lore.js";
import { warn } from "../engine/notify.js";
import { isPlayer, takeHeld } from "../engine/player.js";
import { all } from "../engine/registry.js";
import { celebrate, isWorn, knows, learn } from "./learn.js";
import { gain } from "./side.js";

export const WORN_SCROLL = "mcrpg:worn_scroll", PARCHMENT = "mcrpg:parchment";
const AHEAD = 5, STUDY_XP = 250;
/** Mob -> chance. The five gate bosses always, witches and evokers now and then, when a player (or their summon) kills them. */
const BOSSES = new Set(["minecraft:breeze", "minecraft:elder_guardian", "minecraft:ender_dragon", "minecraft:wither", "minecraft:warden"]);
const CHANCE = { "minecraft:witch": 0.05, "minecraft:evocation_illager": 0.05, "minecraft:evoker": 0.05 };

export function studyWorn(player) {
  const cls = classOf(player);
  if (!cls) return warn(player, "Pick a class at a Class Table first");
  const lvl = levelOf(player, cls), left = all().filter((d) => d.cls === cls && d.type === "spell" && isWorn(d) && !knows(player, d.id));
  const near = left.filter((d) => (d.level ?? 1) <= lvl + AHEAD);
  if (left.length && !near.length) return warn(player, `You can't read it yet. Come back at ${CLASS[cls].name} level ${Math.min(...left.map((d) => d.level)) - AHEAD}.`, 80);
  if (!takeHeld(player, WORN_SCROLL)) return undefined;
  if (!left.length) {
    player.sendMessage(`§dYou know every hidden ${CLASS[cls].name} skill.§r You saved its ink: 3 glow ink sacs.`);
    const over = player.getComponent("minecraft:inventory")?.container?.addItem(new ItemStack("minecraft:glow_ink_sac", 3));
    if (over) player.dimension.spawnItem(over, player.location);
  } else {
    const def = near[Math.floor(Math.random() * near.length)], need = def.level ?? 1;
    learn(player, def.id);
    giveItem(player, def.id);
    player.sendMessage(`§dThe worn scroll was ${def.name}!§r You know it for good now, and the scroll is in your bag.${lvl < need ? ` You can cast it from level ${need}.` : ""}`);
    celebrate(player, def);
  }
  gain(player, "scribing", STUDY_XP);
  return undefined;
}

/** Old Strawjack can be called as often as you like, so his sure scroll comes once every `days` Minecraft days for each player. In between it's this chance. */
export const STRAWJACK = { days: 3, chance: 0.1 };
const JACK_KEY = "mcrpg:jack_scroll";
function jackGives(player) {
  const now = world.getAbsoluteTime(), last = player.getDynamicProperty(JACK_KEY);
  if (typeof last === "number" && now >= last && now - last < STRAWJACK.days * 24000) return Math.random() < STRAWJACK.chance;
  player.setDynamicProperty(JACK_KEY, now);
  return true;
}

world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  const typeId = deadEntity?.typeId, jack = typeId === "mcrpg:strawjack";
  if (!BOSSES.has(typeId)) {
    if (!jack && !(CHANCE[typeId] && Math.random() < CHANCE[typeId])) return;
    const by = blame(deadEntity, damageSource)?.damagingEntity;
    if (!isPlayer(by) && !(by && isHelper(by.typeId))) return;
    if (jack) { const player = isPlayer(by) ? by : playerOf(by); if (!player || !jackGives(player)) return; }
  }
  attempt("worn scroll", () => { const l = deadEntity.location; deadEntity.dimension.spawnItem(newItem(WORN_SCROLL), { x: l.x, y: l.y + 0.5, z: l.z }); });
});
