// Global settings for CometGames: Runebound (forked from SpellBook 0.22.0). Balance lives here, in engine/classes.js
// (class resources) and in the content files.
// This file must not import "@minecraft/server": the build tool reads it in Node.

export const NAMESPACE = "mcrpg";
/** How the name of a picture starts: an item that only shows something in a block's slots (food/counter.js). Colour codes, so the name reads the same without them. */
export const GHOST = "§r§g§h§r";

/** The Mage's base max mana. Mage levels add MANA_PER_LEVEL each, and MANA_PER_HIGH_LEVEL after 50; Mana Crystals add the rest (mana.js). */
export const MAX_MANA = 100;
export const MANA_PER_LEVEL = 5, MANA_PER_HIGH_LEVEL = 2;
/** Overcharging: health lost per 10 missing mana (2 = one heart). */
export const OVERCHARGE_HP_PER_10_MANA = 2;
/** Minimum fall height (blocks) for the Land action. */
export const LAND_MIN_FALL = 3;
/** Ticks between any two casts (5 = a quarter second). Spells have no cooldowns; mana is the limit.
 *  This pause only stops button mashing from firing spells faster than their effects can play. */
export const CAST_PAUSE = 5;
/** Ticks between two "Get hurt" casts, so one hit can't fire it twice. */
export const HURT_TRIGGER_COOLDOWN = 20;

/** 0.14.0: spells are bound to gear at the Arcane Table. A held tool, weapon or wand casts on these: */
export const HAND_ACTIONS = [
  { id: "use",       label: "Right-click",          short: "Right-click", sub: "left trigger" },
  { id: "use_sneak", label: "Crouch + right-click", short: "Crouch + R-click", sub: "" },
  { id: "hit_mob",   label: "Hit a mob",            short: "Hit a mob", sub: "melee" },
];
/** Runebound phase 5 (Ranger): a bow's triggers. Right-click is how a bow draws, so it has none of the usual three.
 *  Overdraw: keep holding about a second past full draw; the bow glows and chimes, and letting go then fires the skill
 *  shot along with the normal arrow. Letting go earlier is a plain shot that spends nothing. */
export const BOW_ACTIONS = [
  { id: "draw",       label: "Overdraw",           short: "Overdraw", sub: "hold 1 s past full draw" },
  { id: "draw_sneak", label: "Crouch + overdraw",  short: "Crouch + overdraw", sub: "" },
  { id: "arrow_hit",  label: "Arrow hits a mob",   short: "Arrow hits", sub: "your normal arrows" },
];
/** ...and the crossbow's one: crouch while loading and it loads a special bolt; the next shot fires the skill. */
export const CROSSBOW_ACTIONS = [
  { id: "bolt", label: "Special bolt", short: "Special bolt", sub: "crouch while loading" },
];
/** Ticks of drawing a bow before the overdraw is ready (a full draw is 20). */
export const OVERDRAW_TICKS = 40;
/** Ticks between two "Arrow hits a mob" casts. */
export const ARROW_HIT_COOLDOWN = 20;
export const isBow = (t) => t === "minecraft:bow";
export const isCrossbow = (t) => t === "minecraft:crossbow";

/** Runebound: the casters' fourth hand trigger. Hold right-click to channel; it fires by itself when the hold is full. */
export const HOLD_ACTION = { id: "hold", label: "Hold right-click", short: "Hold", sub: "channel" };
/** Ticks a right-click must be held before it counts as channelling (and the slowdown starts)... */
export const HOLD_THRESHOLD = 8;
/** ...and how long a full channel takes. The animations count the same 1.5 s (weapons_v1/tools/build_pack.py). */
export const HOLD_FULL = 30;
/** 0.22.1: rest after a held cast, before the next one starts from the beginning (in the animations too: 0.6 s). */
export const HOLD_REST = 12;
/** 0.55.0: a held cast is a charged one: half as much again for the same price (cast.js chargedMod). */
export const HOLD_POWER = 1.5;
/** Looking up this steeply (degrees above the horizon) keeps right-click free for imbue seals: no skill fires. */
export const LOOK_UP_RESERVED = 60;
/** ...and every armor piece casts on these. */
export const ARMOR_ACTIONS = [
  { id: "hurt",   label: "Get hurt", short: "Get hurt", sub: "any damage" },
  { id: "land",   label: "Land",     short: "Land", sub: "3+ block fall" },
  // 0.22.0: Kill a mob and Low health replace Jump and Sprint, which fired so often they drained mana.
  { id: "kill",   label: "Kill a mob", short: "Kill a mob", sub: "killing blow" },
  { id: "low_hp", label: "Low health", short: "Low health", sub: "below 3 hearts" },
];
/** 0.22.0: old trigger ids still found on saved gear, and the trigger their spells move to (engine/gear.js). */
export const RENAMED_ACTIONS = { jump: "kill", sprint: "low_hp" };
/** 0.68.0: skills that another one took the place of. For JSON.parse of anything saved that holds skill ids (engine/gear.js, skills/learn.js). */
const RENAMED_SKILLS = { summon_toad: "summon_spider", summon_treant: "summon_mammoth" };
export const renamed = (_key, v) => (typeof v === "string" ? RENAMED_SKILLS[v] ?? v : v);
export const ACTIONS = [...HAND_ACTIONS, HOLD_ACTION, ...BOW_ACTIONS, ...CROSSBOW_ACTIONS, ...ARMOR_ACTIONS];

/**
 * 0.53.0, the four kinds of scrolls (John, Dec 29). A skill's file says its kind, and the kind says which triggers take it. Runes go anywhere.
 *   active  a button you press on a weapon                          pays with your bar
 *   strike  goes off with your hits, two on a weapon at most         pays in hits (`charge` in its file)
 *   guard   goes off by itself on armor                              pays in what you go through (`charge` in its file)
 *   hybrid  a button or armor                                        pays the way of the place it's on
 */
export const KIND_NAME = { active: "Active", strike: "Strike", guard: "Guard", hybrid: "Hybrid" };
export const MAX_STRIKES = 2;
/** Scrolls on one button or armor trigger: one main and three subs. */
export const MAX_SCROLLS = 4;
/** The triggers that charge up in place of spending your bar, and what they count (engine/charge.js). */
export const CHARGES = { hit_mob: "hits", arrow_hit: "hits", hurt: "hearts", kill: "kills", land: "rest", low_hp: "once" };
const ON_ARMOR = new Set(ARMOR_ACTIONS.map((a) => a.id));
/** Does this kind of scroll go on this trigger? */
export const kindGoes = (kind, action) => (CHARGES[action] === "hits" ? kind === "strike" : ON_ARMOR.has(action) ? kind === "guard" || kind === "hybrid" : kind === "active" || kind === "hybrid");

/** The same for one scroll. 0.55.0: a few Guard scrolls name the one trigger they go on (`goes`), like Last Light on Low health. */
export const scrollGoes = (def, action) => kindGoes(def.kind, action) && (!def.goes || def.goes === action);

export const actionLabel = (id) => ACTIONS.find((a) => a.id === id)?.label ?? id;

/** Ticks between two "Kill a mob" casts, so a spell that kills a crowd can't set off a long string of casts. */
export const KILL_TRIGGER_COOLDOWN = 10;
/** "Low health" casts once when your health drops below this (6 = 3 hearts)... */
export const LOW_HEALTH = 6;
/** ...and can only cast again after you heal back to this much (8 = 4 hearts). */
export const LOW_HEALTH_REARM = 8;

/** The Arcane Table block: binds spells and seals to the gear you hold and wear. */
export const ARCANE_TABLE = `${NAMESPACE}:arcane_table`;
/** Runebound: the Class Table block, where you pick or swap your class. */
export const CLASS_TABLE = `${NAMESPACE}:class_table`;

/**
 * How many spell slots each trigger gets and how many seal sockets a piece of gear has, by material.
 * Slot counts stay at 4, 6 or 8 so they sit evenly round the casting circle. Wands set their own.
 */
/** Runebound: the Rogue's dagger in vanilla tiers. The plain id is the iron one (kept so old daggers still work). */
export const isDagger = (t) => t === "mcrpg:umbral_chakram" || /^mcrpg:(?:(?:wooden|stone|copper|golden|diamond|netherite)_)?dagger$/.test(t ?? "");

/** 0.55.0: our own melee weapons, wood to netherite: the Vanguard's hammers, the Fighter's sabres and the Barbarian's great axes. Minecraft's own
 *  swords, axes and mace take the same scrolls, but only ours can be held for the Hold trigger (John: "make a special exception"). 0.57.0: the relics can too. */
const OWN_MELEE = new RegExp(`^${NAMESPACE}:(?:wooden|stone|copper|iron|golden|diamond|netherite)_(hammer|sabre|great_axe)$`);
export const ownMelee = (t) => ({ hammer: "mace", sabre: "sword", great_axe: "axe" })[OWN_MELEE.exec(t ?? "")?.[1]];
export const isHammer = (t) => ownMelee(t) === "mace";
/** A hammer hits harder the farther you fell, like the mace, but only up to a point: damage (health points) for each block after the first, and the most. */
export const HAMMER_FALL = { from: 1.5, perBlock: 2, most: 10 };
/** ...and shoves what it hits. */
export const HAMMER_PUSH = 0.7;

/** 0.64.0: the mace's enchantments, on our hammers and the two relic hammers (engine/mace.js). Numbers as on Minecraft's mace.
 *  density: damage for each block and level, for as many blocks as the hammer's own bonus counts. breach: the share of armor a level gets past.
 *  wind_burst: how hard each level throws you up (about 7, 14 and 21 blocks). */
export const MACE_ENCHANTS = {
  density: { name: "Density", most: 5, perBlock: 0.5 },
  breach: { name: "Breach", most: 4, armor: 0.15 },
  wind_burst: { name: "Wind Burst", most: 3, up: [0, 1.1, 1.63, 2.06] },
};
/** "Wind Burst II" */
export const maceText = (id, level) => `${MACE_ENCHANTS[id].name} ${["I", "II", "III", "IV", "V"][level - 1]}`;
export const takesMace = (t) => isHammer(t) || RELICS[t]?.tool === "mace";

/** Runebound: the Cleric's sceptre (one item, like the plain wand). */
export const SCEPTRE = "mcrpg:sceptre";
/** 0.10.0: sceptre kinds, like the wand's. Each casts as a sceptre and adds its own bonus.
 *  costMult Faith cost, healMult heals, undeadMult holy damage to undead (plain: 2), areaMult every area's size. */
export const SCEPTRES = {
  [SCEPTRE]:                         { name: "Sceptre", gear: { slots: 4, seals: 1 }, rule: "The plain sceptre." },
  [`${NAMESPACE}:sceptre_amethyst`]:   { name: "Amethyst Sceptre", costMult: 0.8, rule: "Skills cost 20% less Faith." },
  [`${NAMESPACE}:sceptre_golden`]:     { name: "Golden Sceptre", healMult: 1.3, rule: "Heals are 30% stronger." },
  [`${NAMESPACE}:sceptre_bone`]:       { name: "Bone Sceptre", undeadMult: 3, rule: "Holy damage hurts undead three times as much, not twice." },
  [`${NAMESPACE}:plague_censer`]:      { name: "Plague Censer", healMult: 1.15, areaMult: 1.15, rule: "Heals are 15% stronger and areas reach 15% farther." },
  [`${NAMESPACE}:sceptre_prismarine`]: { name: "Prismarine Sceptre", areaMult: 1.3, rule: "Skills with an area reach 30% farther." },
};
export const isSceptre = (t) => !!SCEPTRES[t];
/** 0.11.0: the Bard's instruments. Each plays every song and adds its own bonus.
 *  drainMult songs' Inspiration use, areaMult how far songs reach, healMult healing, power the damage of skills. */
export const INSTRUMENTS = {
  [`${NAMESPACE}:guitar`]: { name: "Lute", gear: { slots: 4, seals: 1 }, rule: "The first instrument." },
  [`${NAMESPACE}:flute`]:  { name: "Flute", areaMult: 1.4, rule: "Songs reach 40% farther." },
  [`${NAMESPACE}:drum`]:   { name: "War Drum", drainMult: 0.7, rule: "Songs use 30% less Inspiration." },
  [`${NAMESPACE}:harp`]:   { name: "Harp", healMult: 1.5, rule: "Healing songs heal 50% more." },
  [`${NAMESPACE}:sanctified_bell`]: { name: "Sanctified Bell", areaMult: 1.2, healMult: 1.25, rule: "Songs reach 20% farther and heal 25% more." },
  [`${NAMESPACE}:horn`]:   { name: "War Horn", power: 1.3, rule: "Skills that hurt hit 30% harder." },
};
export const isInstrument = (t) => !!INSTRUMENTS[t];
/** 0.12.0: the Summoner's staves, kinds like the sceptre's. (Not to be mixed up with the Mage's Archmage Staff, a wand.)
 *  costMult skills' mana cost, boundMult the mana each new minion costs and locks, fire: minions' hits set mobs on fire for that
 *  many seconds, hearts: extra hearts for each new minion. Minions keep the bonus of the staff that called them. */
export const STAVES = {
  [`${NAMESPACE}:summoning_staff`]: { name: "Summoning Staff", gear: { slots: 4, seals: 1 }, rule: "The plain staff." },
  [`${NAMESPACE}:staff_amethyst`]:  { name: "Amethyst Staff", costMult: 0.8, rule: "Skills cost 20% less mana." },
  [`${NAMESPACE}:staff_bone`]:      { name: "Bone Staff", boundMult: 0.8, rule: "Minions cost and lock 20% less mana, so more fit." },
  [`${NAMESPACE}:staff_blaze`]:     { name: "Blaze Staff", fire: 3, rule: "Minions' hits set mobs on fire for 3 seconds." },
  [`${NAMESPACE}:evoker_grimoire`]: { name: "Archevoker's Grimoire", costMult: 0.9, hearts: 2, rule: "Skills cost 10% less mana and minions get 2 more hearts." },
  [`${NAMESPACE}:staff_golden`]:    { name: "Golden Staff", hearts: 4, rule: "Minions get 4 more hearts." },
};
export const isStaff = (t) => !!STAVES[t];
/** 0.13.0: the Necromancer's scythe in material tiers like the dagger (John: "Make it material tiers"). Held big (an
 *  attachable). mcrpg:scythe is the iron one. The tiers differ in damage and durability (the item files), not in perks. */
export const SCYTHES = {
  [`${NAMESPACE}:wooden_scythe`]:    { name: "Wooden Scythe", gear: { slots: 4, seals: 1 }, rule: "A wooden blade." },
  [`${NAMESPACE}:stone_scythe`]:     { name: "Stone Scythe", gear: { slots: 4, seals: 1 }, rule: "A stone blade." },
  [`${NAMESPACE}:copper_scythe`]:    { name: "Copper Scythe", gear: { slots: 4, seals: 1 }, rule: "A copper blade." },
  [`${NAMESPACE}:scythe`]:           { name: "Iron Scythe", gear: { slots: 4, seals: 1 }, rule: "An iron blade." },
  [`${NAMESPACE}:golden_scythe`]:    { name: "Golden Scythe", gear: { slots: 4, seals: 1 }, rule: "A golden blade." },
  [`${NAMESPACE}:diamond_scythe`]:   { name: "Diamond Scythe", gear: { slots: 4, seals: 1 }, rule: "A diamond blade." },
  [`${NAMESPACE}:netherite_scythe`]: { name: "Netherite Scythe", gear: { slots: 4, seals: 1 }, rule: "A netherite blade." },
  // 0.19.0: two relics that do have a perk
  [`${NAMESPACE}:harvest_scythe`]:   { name: "Harvest Scythe", leech: 0.1, rule: "Heals you for 10% of skill damage." },
  [`${NAMESPACE}:wardens_rib`]:      { name: "Warden's Rib", gear: { slots: 8, seals: 3 }, power: 1.2, rule: "Skills deal 20% more damage." },
};
export const isScythe = (t) => !!SCYTHES[t];

/** 0.19.0: named melee weapons. Swords and axes whose ids already end in _sword or _axe only need a line here for their
 *  size; tool says which class weapon they are. hit: what a melee hit adds (engine/relics.js). */
export const RELICS = {
  [`${NAMESPACE}:amethyst_sword`]: { name: "Amethyst Sword", tool: "sword", gear: { slots: 6, seals: 2 } },
  [`${NAMESPACE}:geode_blade`]:    { name: "Geode Blade", tool: "sword", gear: { slots: 6, seals: 3 } },
  [`${NAMESPACE}:ember_brand`]:    { name: "Ember Brand", tool: "sword", gear: { slots: 6, seals: 2 }, hit: { burn: 3 }, rule: "Hits set mobs on fire for 3 seconds." },
  [`${NAMESPACE}:quartz_axe`]:     { name: "Quartz Axe", tool: "axe", gear: { slots: 6, seals: 2 } },
  [`${NAMESPACE}:pulse_axe`]:      { name: "Pulse Axe", tool: "axe", gear: { slots: 6, seals: 3 } },
  [`${NAMESPACE}:frostbite_axe`]:  { name: "Frostbite Axe", tool: "axe", gear: { slots: 6, seals: 2 }, hit: { effect: ["slowness", 60, 1] }, rule: "Hits slow mobs for 3 seconds." },
  [`${NAMESPACE}:bone_maul`]:      { name: "Bone Maul", tool: "mace", gear: { slots: 6, seals: 2 }, hit: { effect: ["weakness", 60, 0] }, rule: "Hits weaken mobs for 3 seconds." },
  [`${NAMESPACE}:dawnhammer`]:     { name: "Dawnhammer", tool: "mace", gear: { slots: 6, seals: 2 }, hit: { undead: 4 }, rule: "Hits deal 2 more hearts to undead." },
  [`${NAMESPACE}:strawjack_pitchfork`]: { name: "Strawjack's Pitchfork", tool: "sword", gear: { slots: 6, seals: 2 }, noHold: true, crow: { chance: 0.25, damage: 3 }, rule: "One hit in four sends a crow at the mob for 1.5 hearts." },   // 0.55.0: mobs/pitchfork.js. noHold: a use time could change the game's spear jab, not tried in Minecraft
  [`${NAMESPACE}:umbral_chakram`]: { name: "Umbral Chakram", tool: "dagger", gear: { slots: 6, seals: 2 } },
};

/** 0.19.0: real mobs of this add-on. Everything else called mcrpg:... is a skill's model, a bolt or a helper, which
 *  gives no XP, combo points or souls. Add a new enemy here or the classes will ignore it. */
export const MOBS = new Set([`${NAMESPACE}:dunelatch`, `${NAMESPACE}:scorchmaw`, `${NAMESPACE}:strawjack`, `${NAMESPACE}:crow`]);
export const isHelper = (typeId) => !!typeId?.startsWith(`${NAMESPACE}:`) && !MOBS.has(typeId);
/** The big bosses. A new one goes here. */
export const isBoss = (typeId) => /wither$|ender_dragon|warden|elder_guardian/.test(typeId ?? "");

export const GEAR_TIERS = [
  { name: "Netherite", match: /netherite/, slots: 8, seals: 3 },
  { name: "Diamond",   match: /diamond/, slots: 6, seals: 3 },
  { name: "Iron and gold", match: /iron|golden|turtle|elytra|mace|trident|^mcrpg:dagger$/, slots: 6, seals: 2 },
  { name: "Wood, stone, leather, chain and copper", match: /./, slots: 4, seals: 1 },
];
/** Spell slots per trigger and seal sockets for an item: a wand's own size, else its material tier. */
export function gearSize(typeId) {
  const w = weaponKind(typeId) ?? RELICS[typeId];
  if (w) return w.gear ?? { slots: 6, seals: 2 };
  const t = GEAR_TIERS.find((x) => x.match.test(typeId ?? ""));
  return { slots: t.slots, seals: t.seals };
}

/**
 * Held-item rules. Every universal scroll follows these, so new spells work with every tool.
 * power = damage multiplier, manaMult = mana cost multiplier, range = default ray length.
 */
export const TOOLS = {
  wand:    { name: "Wand",    power: 1,    manaMult: 0.9, range: 24, rule: "Ranged, and every spell costs 10% less mana." },
  sword:   { name: "Sword",   power: 1.25, manaMult: 1,   range: 4,  rule: "Short range, +25% damage." },
  axe:     { name: "Axe",     power: 1,    manaMult: 1,   range: 12, rule: "Hits an area around the impact." },
  pickaxe: { name: "Pickaxe", power: 1,    manaMult: 1,   range: 6,  rule: "Spells also affect blocks." },
  staff:   { name: "Staff",   power: 1,    manaMult: 1,   range: 24, rule: "The Summoner's weapon: minions and commands." },
  scythe:  { name: "Scythe",  power: 1,    manaMult: 1,   range: 16, rule: "The Necromancer's weapon: souls and the risen dead." },
  instrument: { name: "Instrument", power: 1, manaMult: 1, range: 16, rule: "The Bard's weapon: songs and sound." },
  sceptre: { name: "Sceptre", power: 1,    manaMult: 1,   range: 24, rule: "The Cleric's weapon: heals and holy attacks." },
  dagger:  { name: "Dagger",  power: 1,    manaMult: 1,   range: 4,  rule: "The Rogue's weapon (phase 5)." },
  bow:     { name: "Bow",     power: 1,    manaMult: 1,   range: 32, rule: "The Ranger's weapons: the bow, and the crossbow as a side arm." },
  mace:    { name: "Hammer",  power: 1,    manaMult: 1,   range: 6,  rule: "The Vanguard's weapon: our hammers and the mace." },
  compass: { name: "Compass", power: 1,    manaMult: 1,   range: 12, rule: "Basic versions." },
  other:   { name: "Other",   power: 1,    manaMult: 1,   range: 12, rule: "Shovels, hoes, maces, tridents (and any item for non-right-click actions): basic versions." },
};

/**
 * Wands. Every wand casts as a wand (ranged, 10% cheaper); each kind adds its own bonus.
 * power multiplies damage, costMult mana cost, range replaces the wand range, homing gives bolts a
 * little curve, speedMult makes bolts faster, elemMult boosts some elements, leech heals you for
 * part of the damage. recipe is shapeless; texture colours are in tools/v0120/make_items_0120.py.
 */
export const WANDS = {
  [`${NAMESPACE}:wand`]:            { name: "Wand", gear: { slots: 4, seals: 1 }, rule: "The plain wand." },
  [`${NAMESPACE}:wand_amethyst`]:   { name: "Amethyst Wand", costMult: 0.8, rule: "Spells cost 20% less mana." },
  [`${NAMESPACE}:wand_blaze`]:      { name: "Blaze Wand", elemMult: { fire: 1.3 }, rule: "Fire spells deal 30% more damage." },
  [`${NAMESPACE}:wand_frost`]:      { name: "Frost Wand", elemMult: { frost: 1.3, water: 1.3 }, rule: "Frost and water spells deal 30% more damage." },
  [`${NAMESPACE}:wand_storm`]:      { name: "Storm Wand", elemMult: { storm: 1.3, wind: 1.3 }, speedMult: 1.4, rule: "Storm and wind spells deal 30% more damage, and bolts fly 40% faster." },
  [`${NAMESPACE}:wand_ender`]:      { name: "Ender Wand", range: 36, homing: 3, elemMult: { ender: 1.2, void: 1.2 }, rule: "50% more range, and bolts curve a little toward mobs." },
  [`${NAMESPACE}:wand_bone`]:       { name: "Bone Wand", leech: 0.1, elemMult: { shadow: 1.3, poison: 1.3 }, rule: "Heals you for 10% of spell damage. Shadow and poison spells deal 30% more." },
  [`${NAMESPACE}:star_staff`]:      { name: "Star Staff", power: 1.1, range: 32, rule: "10% more damage and a longer reach." },
  [`${NAMESPACE}:storm_staff`]:     { name: "Storm Staff", elemMult: { storm: 1.5 }, rule: "Storm spells deal 50% more damage." },
  [`${NAMESPACE}:staff_archmage`]:  { name: "Archmage Staff", gear: { slots: 8, seals: 3 }, power: 1.25, costMult: 0.9, range: 32, rule: "25% more damage, 10% cheaper, and a longer reach." },
};
/** The Mana Crystal: each one used adds this much max mana, up to MANA_CRYSTAL_MAX in total. */
export const MANA_CRYSTAL = `${NAMESPACE}:mana_crystal`;
export const MANA_CRYSTAL_BONUS = 10;   // Runebound: tuned down (was 20 up to 500) now that Mage levels add max mana too
export const MANA_CRYSTAL_MAX = 100;

/** Which tool category a held item belongs to. */
export function toolOf(typeId) {
  const t = typeId ?? "";
  if (WANDS[t]) return "wand";
  if (RELICS[t]) return RELICS[t].tool;
  if (ownMelee(t)) return ownMelee(t);
  if (t.endsWith("_sword")) return "sword";
  if (t.endsWith("_pickaxe")) return "pickaxe";
  if (t.endsWith("_axe")) return "axe";
  if (t === "minecraft:mace") return "mace";
  if (isDagger(t)) return "dagger";
  if (isSceptre(t)) return "sceptre";
  if (isInstrument(t)) return "instrument";
  if (isStaff(t)) return "staff";
  if (isScythe(t)) return "scythe";
  if (isBow(t) || isCrossbow(t)) return "bow";
  if (t === "minecraft:compass" || t === "minecraft:lodestone_compass" || t === "minecraft:recovery_compass") return "compass";
  return "other";
}

/** The settings of a held caster weapon (its kind of wand, sceptre, instrument, staff or scythe), or undefined. */
export const weaponKind = (typeId) => WANDS[typeId] ?? SCEPTRES[typeId] ?? INSTRUMENTS[typeId] ?? STAVES[typeId] ?? SCYTHES[typeId];
/** What the held item does to the price of a skill. mana: the class pays with mana, so the wand's discounts count. */
export const heldCostMult = (mana, tool, typeId) => (mana ? TOOLS[tool].manaMult * (tool === "wand" ? WANDS[typeId]?.costMult ?? 1 : 1)
  : WANDS[typeId] ? 1 : weaponKind(typeId)?.costMult ?? 1);

/**
 * The custom screens (resource_pack/ui/spellbook_form.json, built by tools/build_ui.sh). A form's title contains its flag
 * and the UI draws the matching screen. Buttons are matched to their spot by index, so the script must always send exactly
 * `count` buttons, in the order below, and the numbers must match tools/nav015.py and tools/stats_screen.py (--print).
 * Button text starts with an invisible state code (or `empty` for hidden buttons), then "§r". Those codes are reserved:
 * don't use them in the visible part of a button's text.
 */
export const BOOK_UI = {
  // cards1 / cards2: title marks; the Grimoire page makes room for one or two rows of number cards
  flags: { grimoire: "§s§p§g§m§r", cls: "§s§p§c§l§r", stats: "§s§p§s§c§r", cards1: "§v§u§r", cards2: "§v§v§r" },
  focus: "§z",                   // 0.15.0: the screen reopens with the controller cursor on the button carrying this
  empty: "§q",
  tip: "§t",                     // marks button text that has a hover tooltip (item cells)
  still: "§w",                   // 0.3.1: a cell with nothing to do when pressed; drawn without the button (not clickable)
  newFlag: "§n",                 // 0.16.0: an item cell with a small NEW badge (found but not opened yet)
  state: { normal: "§i", valid: "§j", dim: "§h", selected: "§p" },
  // cls = the Class Table, grim = the Grimoire, stats = your stats
  cls: { tiles: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], head: 10, detail: 11, rows: [12, 13, 14, 15], guide: 16, open: 17, icon: 18, stats: 19, count: 20 },
  grim: { cats: [0, 1, 2, 3, 4], head: 5, detail: 6, tools: [7, 8, 9, 10, 11], stats: [12, 13, 14], toList: 15, info: 16, bar: 17,
    tiles: Array.from({ length: 20 }, (_, i) => 18 + i), prev: 38, pageNo: 39, next: 40, hint: 41, back: 42, icon: 43, yourStats: 44,
    stats2: [45, 46, 47], turn: 48, party: 49, orders: 50, classes: 51, count: 52 },
  // 0.23.0: your stats. Indices come from tools/stats_screen.py (--print).
  stats: { tabs2: [0, 1], tabs3: [2, 3, 4], tiles: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14], bars: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    list: [25, 26, 27, 28, 29, 30], listBars: [31, 32, 33, 34, 35, 36], detail: 37, xp: 38, small: [39, 40, 41, 42, 43, 44], wide: [45, 46, 47],
    prev: 48, pageNo: 49, next: 50, back: 51, icon: 52, count: 53 },
};
