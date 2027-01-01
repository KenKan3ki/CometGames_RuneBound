// Runebound phase 3: class levels, XP, level gates, level rewards, mastery and mobs that grow with your level.
//
// XP goes to the active class (it's the add-on's own XP, separate from vanilla XP):
//   kills          hostile mobs by how tough they are (max health / 2), bosses a big fixed amount
//   class job      only in a fight: Mage spell hits, Fighter finishers (see the calls to jobXp)
//   exploring      the first time you stand in a biome, or find a structure (when this game version lets scripts see them)
//   farms          the same mob type killed again and again in one spot gives less and less
// Levels stop at each gate (10, 20, 30, 40, 50) until you open it with that gate's sigil, which its boss drops.
// Gates are per player: open one once and every class can pass it. After the last one (MAX_LEVEL) XP goes to mastery
// points: +1% damage each (api.js), each costing more than the last.
//
// Saved on the player: mcrpg:prog (per class { lvl, xp, mastery }), mcrpg:gates (open gate levels),
// mcrpg:seen (biome and structure ids already found).
import { ItemStack, system } from "@minecraft/server";
import { CLASS, classOf, progressOf, resOf, unitName } from "./classes.js";
import { stageAt } from "./helper_growth.js";
import { sealProduct } from "./mana.js";
import { notify } from "./notify.js";
import { refuse } from "./refuse.js";
import { st } from "./state.js";
import { isTough } from "./tough.js";
import { learned, teach } from "../skills/learn.js";

/** The gates: the level you're held at, what opens it, and the sigil item that boss drops. */
export const GATES = [
  { lvl: 10, name: "Trial gate", sigil: "trial_sigil", boss: "minecraft:breeze", how: "Beat a Breeze in Trial Chambers" },
  { lvl: 20, name: "Ocean gate", sigil: "abyss_sigil", boss: "minecraft:elder_guardian", how: "Beat an Elder Guardian" },
  { lvl: 30, name: "End gate", sigil: "dragon_sigil", boss: "minecraft:ender_dragon", how: "Beat the Ender Dragon" },
  { lvl: 40, name: "Nether gate", sigil: "wither_sigil", boss: "minecraft:wither", how: "Beat the Wither" },
  { lvl: 50, name: "Deep gate", sigil: "warden_sigil", boss: "minecraft:warden", how: "Beat the Warden" },
];
/** The level of the last gate, and where mastery starts. Raising it: add the new gate's line above, nothing else here. John, Jan 1: "Theres 9 more bosses
 * after the lvl 50 boss. So the max level will eventually be level 100", and mastery stays at the max of the moment, "so 50 and soon 60". Who already has
 * mastery points keeps them and what they add, levels on, and earns more at the new max. The other things to look at then: docs/plans/max-level.md. */
export const MAX_LEVEL = GATES[GATES.length - 1].lvl;
/** The picture for "every gate is open". */
export const LAST_SIGIL = `textures/items/mcrpg_${GATES[GATES.length - 1].sigil}`;
export const SIGILS = Object.fromEntries(GATES.map((g) => [`mcrpg:${g.sigil}`, g]));

/** XP to go from level L to L+1. Level 10 takes about 2,400 XP in all, level 50 about 135,000. */
export const needFor = (lvl) => 40 * lvl + 2 * lvl * lvl;
/** XP for the next mastery point: the max level's step, plus 10% more for each point you already have. */
export const masteryNeed = (m) => Math.round(needFor(MAX_LEVEL) * (1 + 0.1 * m));

/** Fixed XP for bosses and a few tough mobs; anything else hostile gives max health / 2. */
const BOSS_XP = {
  "minecraft:elder_guardian": 600, "minecraft:ender_dragon": 3000, "minecraft:wither": 2500, "minecraft:warden": 4000,
  "minecraft:breeze": 120, "minecraft:evoker": 60, "minecraft:ravager": 80, "minecraft:piglin_brute": 50,
  "mcrpg:strawjack": 150,   // 0.55.0: a mini boss for level 5, more than half a level there
};

const GATES_KEY = "mcrpg:gates", SEEN_KEY = "mcrpg:seen", PROG_KEY = "mcrpg:prog";
const read = (p, k, d) => { try { const v = p.getDynamicProperty(k); return v === undefined ? d : JSON.parse(String(v)); } catch { return d; } };

/** Gate levels this player has opened. */
export const openGates = (player) => new Set(read(player, GATES_KEY, []));
/** The highest level the player can reach now: the first gate they haven't opened (or the last level). */
export function levelCap(player) {
  const open = openGates(player);
  return GATES.find((g) => !open.has(g.lvl))?.lvl ?? MAX_LEVEL;
}
/** One class's { lvl, xp, mastery }. */
export function classProgress(player, id = classOf(player)) {
  const p = progressOf(player)[id] ?? {};
  return { lvl: Math.max(1, p.lvl ?? 1), xp: Math.max(0, p.xp ?? 0), mastery: Math.max(0, p.mastery ?? 0) };
}
function saveProgress(player, id, pr) {
  const all_ = progressOf(player);
  all_[id] = pr;
  player.setDynamicProperty(PROG_KEY, JSON.stringify(all_));
}
/** Mastery points of a class (0 until it has been at the max level). */
export const masteryOf = (player, id = classOf(player)) => (id ? classProgress(player, id).mastery : 0);

/** XP shown on screens: "Level 7 · 120/434 XP", "Level 10 · held at the Trial gate", "Mastery 3 · 50/16200". */
export function xpLine(player, id = classOf(player)) {
  const pr = classProgress(player, id), cap = levelCap(player);
  if (pr.lvl >= MAX_LEVEL && cap >= MAX_LEVEL && openGates(player).has(MAX_LEVEL)) return `Mastery ${pr.mastery} · ${Math.floor(pr.xp)}/${masteryNeed(pr.mastery)} XP`;
  if (pr.lvl >= cap) return `Level ${pr.lvl} · held at the ${GATES.find((g) => g.lvl === cap).name}`;
  return `Level ${pr.lvl} · ${Math.floor(pr.xp)}/${needFor(pr.lvl)} XP`;
}

/** How full the class's XP bar is, 0 to 1 (toward the next level or mastery point). */
export function xpShare(player, id = classOf(player)) {
  const pr = classProgress(player, id);
  const need = pr.lvl >= MAX_LEVEL && openGates(player).has(MAX_LEVEL) ? masteryNeed(pr.mastery) : needFor(pr.lvl);
  return Math.min(1, pr.xp / need);
}

/**
 * Give XP to the player's active class (or `id`). Levels up as far as the cap allows. At a gate, XP fills the bar and
 * waits there (anything over a full bar is lost), so opening the gate levels you up at once.
 * Returns the XP actually added.
 */
export function addXp(player, amount, why = "", id = classOf(player)) {
  if (!id || !(amount > 0) || !player?.isValid) return 0;
  amount *= sealProduct(st(player).seals, "xpMult");   // Ledger
  const pr = classProgress(player, id), cap = levelCap(player);
  const before = pr.xp;
  learned(player);   // what they know before this level, so a world from before 0.30 starts right
  pr.xp += amount;
  const gained = [];
  while (pr.lvl < cap && pr.xp >= needFor(pr.lvl)) { pr.xp -= needFor(pr.lvl); pr.lvl++; gained.push(pr.lvl); }
  if (pr.lvl >= MAX_LEVEL && openGates(player).has(MAX_LEVEL)) {   // past the last gate: mastery points, no end
    while (pr.xp >= masteryNeed(pr.mastery)) { pr.xp -= masteryNeed(pr.mastery); pr.mastery++; gained.push(`mastery ${pr.mastery}`); }
  } else if (pr.lvl >= cap) pr.xp = Math.min(pr.xp, needFor(pr.lvl));
  saveProgress(player, id, pr);
  for (const g of gained) onLevelUp(player, id, g, pr);
  if (!gained.length && pr.xp > before) {
    const s = st(player), now = system.currentTick;
    if (now - (s.lastXpToast ?? -99) >= 30) {
      s.lastXpToast = now;
      const held = pr.lvl >= cap && pr.lvl < MAX_LEVEL ? `, held at the ${GATES.find((g) => g.lvl === cap).name}` : "";
      notify(player, `§a+${Math.round(amount)} XP §7${CLASS[id].name} level ${pr.lvl}${held}`);
    }
  }
  return amount;
}

/** A new level (or mastery point): say so, give the scrolls unlocked at that level, celebrate. */
function onLevelUp(player, id, lvl, pr) {
  const c = CLASS[id];
  if (typeof lvl === "string") {
    player.sendMessage(`§d${c.name} ${lvl}§r: +1% damage with ${c.name} skills (now +${pr.mastery}%).`);
  } else {
    const lines = [`§d${c.name} level ${lvl}!§r`];
    const r = resOf(id), more = r.size(lvl) - r.size(lvl - 1);
    if (more) lines.push(id === "fighter" ? `+${more} action.` : `+${more} max ${unitName(r.unit, more)}.`);
    for (const d of teach(player, id, lvl)) lines.push(`You learned §e${d.name}§r (a scroll of it is in your bag).`);
    const gate = GATES.find((g) => g.lvl === lvl);
    if (gate && !openGates(player).has(gate.lvl)) lines.push(`§6${gate.name}:§r you can't level past ${lvl} until you open it. ${gate.how} and use the sigil it drops.`);
    player.sendMessage(lines.join(" "));
  }
  notify(player, `§d${c.name} ${typeof lvl === "string" ? lvl : `level ${lvl}`}!`, 60);
  try {
    player.playSound("random.levelup", { pitch: 1 });
    player.dimension.spawnParticle("minecraft:totem_particle", player.location);
  } catch { /* unloaded */ }
}

/** Use a sigil: open its gate for good (every class). Returns true if it was used up. */
export function useSigil(player, typeId) {
  const gate = SIGILS[typeId];
  if (!gate) return false;
  const open = openGates(player);
  if (open.has(gate.lvl)) { refuse(player); return false; }
  const earlier = GATES.filter((g) => g.lvl < gate.lvl && !open.has(g.lvl));
  if (earlier.length) { refuse(player, "who"); return false; }   // an earlier gate first: the Class Table names it
  open.add(gate.lvl);
  player.setDynamicProperty(GATES_KEY, JSON.stringify([...open]));
  player.sendMessage(`§6${gate.name} open!§r Every class can now level past ${gate.lvl}.`);
  try { player.playSound("random.totem", { pitch: 1.2 }); player.dimension.spawnParticle("minecraft:totem_particle", player.location); } catch { /* ignore */ }
  for (const id of Object.keys(progressOf(player))) if (CLASS[id]?.ready) settle(player, id);   // XP banked at the gate counts now
  return true;
}
/** After a gate opens, turn XP that was waiting at the gate into levels. */
function settle(player, id) {
  const pr = classProgress(player, id);
  const cap = levelCap(player), gained = [];
  while (pr.lvl < cap && pr.xp >= needFor(pr.lvl)) { pr.xp -= needFor(pr.lvl); pr.lvl++; gained.push(pr.lvl); }
  saveProgress(player, id, pr);
  for (const g of gained) onLevelUp(player, id, g, pr);
}

/** A boss or gate mob died: every player within 64 blocks who hasn't opened that gate gets its sigil. */
export function dropSigils(deadEntity, players) {
  const gate = GATES.find((g) => g.boss === deadEntity.typeId);
  if (!gate) return;
  const l = deadEntity.location;
  for (const p of players) {
    if (!p.isValid || p.dimension.id !== deadEntity.dimension.id) continue;
    if (Math.hypot(p.location.x - l.x, p.location.y - l.y, p.location.z - l.z) > 64 || openGates(p).has(gate.lvl)) continue;
    try { p.dimension.spawnItem(new ItemStack(`mcrpg:${gate.sigil}`, 1), p.location); } catch { /* unloaded */ }
    p.sendMessage(`§6You found a sigil!§r Use it to open the ${gate.name}.`);
  }
}

// ---- Kill XP and farms ----
/** Is this a hostile mob (counts for kill XP)? */
export function hostile(e) {
  try { return e.matches({ families: ["monster"] }) || !!BOSS_XP[e.typeId]; } catch { return !!BOSS_XP[e.typeId]; }
}
/** Base kill XP: bosses fixed, other hostile mobs max health / 2 (a zombie gives 10). Grown mobs give more. */
export function killXp(e) {
  if (BOSS_XP[e.typeId]) return BOSS_XP[e.typeId];
  if (!hostile(e)) return 0;
  let max = 20; try { max = e.getComponent("minecraft:health")?.effectiveMax ?? 20; } catch { /* gone */ }
  let tier = 0; try { tier = Number(e.getDynamicProperty?.("mcrpg:tier") ?? 0) || 0; } catch { /* ignore */ }
  return Math.max(1, Math.round((max / 2) * (1 + 0.25 * tier)));
}
/**
 * Farms give less: each kill of the same mob type in the same 16-block area counts against the next one, and the
 * count halves every 2 minutes. After 10 kills in quick succession XP is down to a third; it never goes below 5%.
 */
export function farmMult(player, e) {
  const s = st(player), now = system.currentTick;
  s.farm ??= new Map();
  const key = `${e.typeId}@${Math.floor(e.location.x / 16)},${Math.floor(e.location.z / 16)}`;
  const f = s.farm.get(key) ?? { n: 0, at: now };
  f.n *= Math.pow(0.5, (now - f.at) / 2400); f.at = now;
  const mult = Math.max(0.05, 1 / (1 + f.n * 0.2));
  f.n += 1; s.farm.set(key, f);
  if (s.farm.size > 200) for (const [k, v] of s.farm) if (now - v.at > 12000) s.farm.delete(k);
  return mult;
}
/** A player killed a mob: kill XP to the active class. */
export function onKill(player, e) {
  const base = killXp(e);
  if (!base) return;
  const boss = !!BOSS_XP[e.typeId] && base >= 600;
  addXp(player, Math.max(1, Math.round(base * (boss ? 1 : farmMult(player, e)))), boss ? "boss" : "kill");
}
/** XP for doing the class's job in a fight (a Mage spell hit, a Fighter finisher). Quiet: no toast of its own. */
export function jobXp(player, amount) {
  const s = st(player);
  s.jobBank = (s.jobBank ?? 0) + amount;
}
/** Paid out every second with the kill toasts, so a crowd of hits isn't a crowd of messages. */
export function payJobXp(player) {
  const s = st(player);
  if (s.jobBank >= 1) { const n = Math.floor(s.jobBank); s.jobBank -= n; addXp(player, n, "class skills"); }
}

// ---- Exploring ----
const BIOME_XP = 40, STRUCTURE_XP = 150;
/** Every few seconds: a new biome or structure (the first time) gives XP. Uses the game's biome and structure
 *  lookups when this version of the game has them, and quietly does nothing when it doesn't. */
export function checkExplore(player) {
  if (!classOf(player)) return;
  const seen = new Set(read(player, SEEN_KEY, []));
  const found = [];
  const loc = player.location, dim = player.dimension;
  try {
    const b = typeof dim.getBiome === "function" ? dim.getBiome(loc) : undefined;
    const id = b?.id ?? b?.typeId;
    if (id && !seen.has(`b:${id}`)) { seen.add(`b:${id}`); found.push([BIOME_XP, `new biome: ${nice(id)}`]); }
  } catch { /* not in this version */ }
  try {
    const list = typeof dim.getGeneratedStructures === "function" ? dim.getGeneratedStructures(loc) : [];
    for (const s of list ?? []) {
      const id = typeof s === "string" ? s : s?.id ?? s?.typeId;
      if (id && !seen.has(`s:${id}`)) { seen.add(`s:${id}`); found.push([STRUCTURE_XP, `found: ${nice(id)}`]); }
    }
  } catch { /* not in this version */ }
  if (!found.length) return;
  player.setDynamicProperty(SEEN_KEY, JSON.stringify([...seen].slice(-400)));
  for (const [xp, why] of found) addXp(player, xp, why);
}
const nice = (id) => String(id).replace(/^minecraft:/, "").replace(/_/g, " ");

// ---- Mobs that grow with class level ----
export const TIER = "mcrpg:tier";   // on a mob that has grown: how far
/** Grow a hostile mob that just spawned, by the level of the nearest player within 48 blocks: one tier per 10
 *  levels above the first ten. Each tier: +8 max health, +1 strength level, and +25% kill XP. The sigil bosses have their own (tough.js). The summons and risen grow at the same levels (helper_growth.js). */
export function growMob(e, players) {
  if (!e?.isValid || isTough(e) || !hostile(e)) return;
  let near, best = 48;
  for (const p of players) {
    if (!p.isValid || p.dimension.id !== e.dimension.id) continue;
    const d = Math.hypot(p.location.x - e.location.x, p.location.z - e.location.z);
    if (d < best) { best = d; near = p; }
  }
  const id = near && classOf(near);
  if (!id) return;
  const tier = stageAt(classProgress(near, id).lvl);
  if (tier <= 0) return;
  const forever = 20000000;
  try {
    e.addEffect("health_boost", forever, { amplifier: tier * 2 - 1, showParticles: false });
    e.addEffect("strength", forever, { amplifier: tier - 1, showParticles: false });
    e.setDynamicProperty(TIER, tier);
    system.runTimeout(() => { try { e.getComponent("minecraft:health")?.resetToMaxValue(); } catch { /* gone */ } }, 1);
  } catch { /* immune or gone */ }
}
