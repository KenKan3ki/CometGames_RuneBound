// 0.14.0: spells, runes and seals live on gear. The Arcane Table binds them to the item in your hand
// (a tool, weapon or wand) and to each armor piece you wear. Each piece stores its own loadout as JSON
// in a dynamic property, so it keeps its spells when you put it in a chest or give it to a friend.
//   hand:  right-click, crouch + right-click, hit a mob
//   armor: get hurt, land, kill a mob, low health (every piece has all four; 0.22.0 replaced jump and sprint)
// Every piece also has seal sockets. Seals work while the piece is held or worn; the same seal on two
// pieces counts once.
import { EquipmentSlot } from "@minecraft/server";
import { ARMOR_ACTIONS, BOW_ACTIONS, CROSSBOW_ACTIONS, GHOST, HAND_ACTIONS, HOLD_ACTION, MAX_SCROLLS, MAX_STRIKES, RENAMED_ACTIONS, gearSize, isBow, isCrossbow, maceText, renamed, scrollGoes, takesMace } from "./config.js";
import { canHold, isClassWeapon } from "./classes.js";
import { GEAR_NAMES } from "./gear_names.js";
import { get, idOfType, isBookType } from "./registry.js";
import { isSub } from "./runes.js";
import { MAX_CHARS, MAX_LINES, itemLore, sizeOf } from "./lore.js";

const GEAR = "mcrpg:gear";
export const GEAR_ID = "mcrpg:gear_id";
export const HOLDER = "mcrpg:holder";   // the player who last carried this piece (Soulbound finds it after death)

export const PARTS = ["hand", "head", "chest", "legs", "feet"];
export const PART_NAME = { hand: "Held item", head: "Helmet", chest: "Chestplate", legs: "Leggings", feet: "Boots" };
const SLOT = { hand: EquipmentSlot.Mainhand, head: EquipmentSlot.Head, chest: EquipmentSlot.Chest, legs: EquipmentSlot.Legs, feet: EquipmentSlot.Feet };
/** The triggers a spot has: hand actions for the held item (Runebound: casters' weapons also get Hold), armor
 *  actions for every armor piece. */
export const actionsOf = (part, typeId) => (part !== "hand" ? ARMOR_ACTIONS : isBow(typeId) ? BOW_ACTIONS : isCrossbow(typeId) ? CROSSBOW_ACTIONS
  : canHold(typeId) ? [...HAND_ACTIONS, HOLD_ACTION] : HAND_ACTIONS);

const isSlotItem = (id) => typeof id === "string" && !!get(id) && get(id).type !== "seal";
const isSeal = (id) => typeof id === "string" && get(id)?.type === "seal";

/** Can this item carry spells in this spot? (Must be a single item: stacks can't hold saved data.) */
export function canBind(part, stack) {
  if (!stack || isBookType(stack.typeId) || idOfType(stack.typeId)) return false;
  if (stack.maxAmount !== 1 || stack.nameTag?.startsWith(GHOST)) return false;   // a picture you pressed at the Arcane Table is in the bag for a tick
  return part === "hand" ? isClassWeapon(stack.typeId) : true;   // Runebound: only a class weapon takes skills
}

/** "diamond_sword" -> "Diamond Sword" (the item's custom name if it has one). */
export function gearName(stack) {
  if (stack.nameTag) return stack.nameTag;
  if (GEAR_NAMES[stack.typeId]) return GEAR_NAMES[stack.typeId];
  return stack.typeId.replace(/^.*:/, "").split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

// The HUD, the lore and every hit read the same few pieces again and again, so a loadout (and its lore) is only worked out
// once per saved text. Shared: don't change what this returns.
const loadouts = new Map();
function loadoutOf(stack, part) {
  let saved = "{}";
  try { saved = String(stack.getDynamicProperty(GEAR) ?? saved); } catch { /* a stack: nothing saved on it */ }
  const key = `${part} ${stack.typeId} ${saved}`;
  let entry = loadouts.get(key);
  if (!entry) {
    if (loadouts.size >= 200) loadouts.clear();
    loadouts.set(key, entry = { data: parseGear(saved, stack.typeId, part), lore: undefined });
  }
  return entry;
}

/** A piece's loadout, padded to its size: { binds: { action: [ids] }, seals: [ids], owner?, ownerName?, orphans }.
 *  A copy of your own: the Arcane Table changes it freely. */
export function readGear(stack, part) {
  const { data } = loadoutOf(stack, part), binds = {};
  for (const action in data.binds) binds[action] = [...data.binds[action]];
  return { ...data, binds, seals: [...data.seals], orphans: [...data.orphans] };
}

function parseGear(saved, typeId, part) {
  const size = gearSize(typeId);
  let raw = {};
  try { raw = JSON.parse(saved, renamed) ?? {}; } catch { raw = {}; }
  const orphans = (raw.orphans ?? []).filter((id) => isSlotItem(id) || isSeal(id));
  const actions = actionsOf(part, typeId);
  // 0.22.0: spells saved under Jump or Sprint move to the trigger that replaced it (Kill a mob, Low health),
  // filling its empty slots in order. Any that don't fit are returned to the player like other orphans.
  if (part !== "hand" && raw.binds) {
    for (const [old, now] of Object.entries(RENAMED_ACTIONS)) {
      const from = raw.binds[old];
      if (!Array.isArray(from)) continue;
      const to = Array.isArray(raw.binds[now]) ? [...raw.binds[now]] : [];
      const extra = [];
      for (const id of from.filter(isSlotItem)) {
        let i = 0;
        while (i < size.slots && isSlotItem(to[i])) i++;
        if (i < size.slots) to[i] = id; else extra.push(id);
      }
      raw.binds[now] = to;
      raw.binds[old] = extra;   // left under the old id, so the loop below hands them back
    }
  }
  // Anything stored past this piece's size, or under a trigger this spot doesn't have (a chestplate
  // moved to the hand bar, say), waits in `orphans` until it's given back.
  for (const [action, arr] of Object.entries(raw.binds ?? {})) {
    if (!Array.isArray(arr)) continue;
    const known = actions.some((a) => a.id === action);
    arr.forEach((id, i) => { if (isSlotItem(id) && (!known || i >= size.slots)) orphans.push(id); });
  }
  (raw.seals ?? []).forEach((id, i) => { if (isSeal(id) && i >= size.seals) orphans.push(id); });
  const fix = (arr, n, ok) => Array.from({ length: n }, (_, i) => (ok(arr?.[i]) ? arr[i] : null));
  const binds = Object.fromEntries(actions.map((a) => [a.id, fix(raw.binds?.[a.id], size.slots, isSlotItem)]));
  orphans.push(...misplaced(binds));
  return {
    part, size, orphans, typeId, binds,
    owner: raw.owner, ownerName: raw.ownerName,
    seals: fix(raw.seals, size.seals, isSeal),
    kills: raw.kills,   // 0.65.0: what a Trophy seal has counted (trophy.js); it stays when the seal comes off
    mace: takesMace(typeId) ? raw.mace : undefined,   // 0.64.0: { density: 3 } (mace.js)
  };
}

/** 0.53.0: takes out the scrolls whose kind doesn't go on their trigger, any Strike past the second, and (0.54.0) any scroll past the fourth on a
 *  trigger, with the runes that belong to them.
 *  Returns what it took out. A trigger whose scrolls all fit is left as it is. */
function misplaced(binds) {
  const out = [];
  let strikes = 0;
  for (const [action, list] of Object.entries(binds)) {
    const gone = new Set(), kept = [], flows = []; let mods = [];
    const full = (d) => kept.filter((i) => isSub(d, get(list[i]))).length >= MAX_SCROLLS;
    list.forEach((id, i) => {
      const d = id && get(id);
      if (!d) return;
      if (d.type === "rune") { (d.kind === "modifier" ? mods : flows).push(i); return; }
      if (scrollGoes(d, action) && !full(d) && !(d.kind === "strike" && ++strikes > MAX_STRIKES)) kept.push(i);
      else for (const k of [...mods, i]) gone.add(k);
      mods = [];
    });
    if (!gone.size) continue;
    if (!kept.length) list.forEach((id, i) => { if (id) gone.add(i); });
    for (const i of flows) if (!(kept[0] < i && kept[kept.length - 1] > i)) gone.add(i);   // On Hit with no scroll left on one side of it
    for (const i of gone) { out.push(list[i]); list[i] = null; }
  }
  return out;
}

/** Is anything bound or socketed on this piece? */
export const hasMagic = (data) => data.seals.some(Boolean) || Object.values(data.binds).some((l) => l.some(Boolean));

/** Save a loadout onto the item (an empty one removes the property), give the item a stable id, and refresh
 *  its tooltip. Empty slots are stored as 0 to keep the JSON short; readGear() turns them back into null. */
export function writeGear(stack, data) {
  const save = { v: 1, binds: data.binds, seals: data.seals };
  if (data.owner) { save.owner = data.owner; save.ownerName = data.ownerName; }
  if (data.orphans?.length) save.orphans = data.orphans;
  if (data.mace) save.mace = data.mace;
  if (data.kills) save.kills = data.kills;
  const empty = !hasMagic(data) && !save.orphans && !save.owner && !save.mace && !save.kills;
  stack.setDynamicProperty(GEAR, empty ? undefined : JSON.stringify(save, (k, v) => (v === null ? 0 : v)));
  if (!stack.getDynamicProperty(GEAR_ID)) stack.setDynamicProperty(GEAR_ID, `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
  stack.setLore(loreOf(data));
}

/** The item's tooltip: what this item is (lore.js), then what it casts, so you can see it without the table. */
function loreOf(data) {
  const lines = [], about = itemLore(data.typeId);
  for (const a of actionsOf(data.part, data.typeId)) {
    const list = data.binds[a.id].filter(Boolean);
    const spells = list.map(get).filter((d) => d?.type === "spell").map((d) => d.name);
    if (spells.length) lines.push(cut(`§d${a.short}: §f${spells.join(", ")}`));
  }
  const seals = data.seals.filter(Boolean).map((id) => get(id).name);
  if (seals.length) lines.push(cut(`§6Seals: §f${seals.join(", ")}`));
  if (data.mace) lines.push(cut(`§7${Object.entries(data.mace).map(([id, n]) => maceText(id, n)).join(", ")}`));
  if (data.kills) lines.push(cut(`§7Trophy: ${data.kills} kill${data.kills > 1 ? "s" : ""}`));
  if (data.ownerName) lines.push(cut(`§8Bound to ${data.ownerName}`));
  return [...about, ...(about.length && lines.length ? ["§r "] : []), ...lines.slice(0, 10)].slice(0, MAX_LINES);
}
const cut = (t) => {
  let s = `§r${t}`;
  if (sizeOf(s) <= MAX_CHARS) return s;
  while (sizeOf(s) > MAX_CHARS - 3) s = s.slice(0, -1);
  return `${s}...`;
};
/** The lore a stack of this add-on should have now (lore_stamp.js). */
export function loreOfStack(stack) {
  if (stack.maxAmount !== 1 || idOfType(stack.typeId)) return itemLore(stack.typeId);
  const part = isClassWeapon(stack.typeId) ? "hand" : ARMOR_ITEM.test(stack.typeId) ? "chest" : undefined;   // armor pieces share their triggers
  if (!part) return itemLore(stack.typeId);
  const entry = loadoutOf(stack, part);
  return entry.lore ??= loreOf(entry.data);
}
const ARMOR_ITEM = /_(helmet|chestplate|leggings|boots)$/;

const WORN_PART = { helmet: "head", chestplate: "chest", leggings: "legs", boots: "feet" };
/** 0.45.0: which spot an item in the bag is for ("hand", "head"...), or undefined if it takes no scrolls. */
export function partOf(stack) {
  if (!stack) return undefined;
  const part = isClassWeapon(stack.typeId) ? "hand" : stack.typeId === "minecraft:elytra" ? "chest" : WORN_PART[ARMOR_ITEM.exec(stack.typeId)?.[1]];
  return part && canBind(part, stack) ? part : undefined;
}
/** 0.45.0: every piece the player holds, wears or has in the bag that takes scrolls, whoever it's bound to: what they wear first, then the bag from its
 *  first slot. worn: on the body; slot: the bag's slot (the held item is one of those). */
export function allGear(player) {
  const out = [], bag = player.getComponent("minecraft:inventory")?.container;
  const add = (stack, part, worn, slot) => out.push({ part, stack, data: readGear(stack, part), id: stack.getDynamicProperty(GEAR_ID), worn, slot });
  for (const part of PARTS.slice(1)) { let stack; try { stack = equip(player)?.getEquipment(SLOT[part]); } catch { /* left */ } if (canBind(part, stack)) add(stack, part, true); }
  for (let i = 0; i < (bag?.size ?? 0); i++) { const stack = bag.getItem(i), part = partOf(stack); if (part) add(stack, part, false, i); }
  return out;
}
/** Save a piece from allGear() where it was read, in the same tick. */
export function putGear(player, g, data) {
  writeGear(g.stack, data);
  g.id = g.stack.getDynamicProperty(GEAR_ID);
  if (g.worn) equip(player).setEquipment(SLOT[g.part], g.stack); else player.getComponent("minecraft:inventory").container.setItem(g.slot, g.stack);
}

/** @param {import("@minecraft/server").Player} player */
const equip = (player) => player.getComponent("minecraft:equippable");

/** The piece in one spot, with its loadout, if it can carry spells. */
/** @param {import("@minecraft/server").Player} player */
export function gearAt(player, part) {
  let stack;
  try { stack = equip(player)?.getEquipment(SLOT[part]); } catch { return undefined; }
  if (!canBind(part, stack)) return undefined;
  return { part, stack, data: readGear(stack, part), id: stack.getDynamicProperty(GEAR_ID) };
}

/** Has the held weapon anything bound to this trigger? */
export const isBound = (player, action) => (gearAt(player, "hand")?.data.binds[action] ?? []).some(Boolean);

/** Save a piece back into its spot. ref = { part, id, typeId }: refuses if the item there changed. */
/** @param {import("@minecraft/server").Player} player */
export function saveGear(player, ref, data) {
  const g = loadGear(player, ref);
  if (!g) return false;
  writeGear(g.stack, data);
  try { equip(player).setEquipment(SLOT[ref.part], g.stack); } catch { return false; }
  if (!ref.id) ref.id = g.stack.getDynamicProperty(GEAR_ID);
  return true;
}

/** The piece a ref points at, if it's still in its spot. */
export function loadGear(player, ref) {
  const g = gearAt(player, ref.part);
  if (!g || g.stack.typeId !== ref.typeId) return undefined;
  if (ref.id && g.id !== ref.id) return undefined;
  return g;
}

/** Every piece the player holds or wears that they may cast with (Owner Lock: someone else's gear is skipped). */
/** @param {import("@minecraft/server").Player} player */
export function equippedGear(player) {
  const out = [];
  for (const part of PARTS) {
    const g = gearAt(player, part);
    if (!g || (g.data.owner && g.data.owner !== player.id)) continue;
    out.push(g);
  }
  return out;
}

/** Give back what a piece holds in places it no longer has: as many as the bag has free slots, the rest stays saved on the piece. Returns how many
 *  came back, or -1 if the bag is full.
 * @param {import("@minecraft/server").Player} player */
export function returnGearOrphans(player, g, giveItem) {
  if (!g.data.orphans?.length) return 0;
  const free = player.getComponent("minecraft:inventory")?.container?.emptySlotsCount ?? 0;
  if (!free) return -1;
  const ids = g.data.orphans.splice(0, free);
  if (!saveGear(player, { part: g.part, id: g.id, typeId: g.stack.typeId }, g.data)) return 0;
  for (const id of ids) giveItem(player, id);
  return ids.length;
}

/** Note on a piece with skills or seals who carries it, so Soulbound finds it after a death (seals.js). */
export function rememberHolder(player, g) {
  if (g.stack.getDynamicProperty(HOLDER) === player.id || !hasMagic(g.data)) return;
  g.stack.setDynamicProperty(HOLDER, player.id);
  putBack(player, g);
}
/** Put a piece from equippedGear() back in its spot, in the same tick it was read. */
export function putBack(player, g) { try { equip(player).setEquipment(SLOT[g.part], g.stack); } catch { /* moved */ } }

/** The seals in effect: from every piece held or worn, each kind once. */
export function sealsOf(gear) {
  return [...new Set(gear.flatMap((g) => g.data.seals.filter(Boolean)))];
}
