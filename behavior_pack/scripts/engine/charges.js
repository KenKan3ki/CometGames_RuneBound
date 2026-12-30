// 0.49.0: trinkets that hold charges. A use takes one charge; they come back by themselves, four times faster near the trinket's
// source (its `mana`). The charges are saved on the item, so they stay with it through a chest, a trade or a rejoin.
//
//   CHARGE on the item = { c: charges at time t, with the part of the next one that's done; t: Date.now() then }. None saved = full.
// Date.now() and not the world's clock: /time set would empty or fill them.
// The time near a source isn't written on the item every second (that would make it bob in your hand): the head start waits in the
// player's state until a whole charge comes back. Leaving the world loses that head start, never a charge.
// Two of a kind share their charges, so carrying copies doesn't help (rule 4 of the content plan).
import { system, world } from "@minecraft/server";
import { inventoryOf } from "./book.js";
import { notify } from "./notify.js";
import { st } from "./state.js";

const KEY = "mcrpg:charge";
export const FASTER = 4;                 // times faster near the source
const REACH = 4, LOOK_EVERY = 100;       // blocks around you, and ticks between two looks
const EMPTY_BAR = 0.02;                  // an empty trinket still shows a sliver: a full bar of damage could break it

/** Is it night, with nothing over your head? */
function underStars(player) {
  if (player.dimension.id.replace("minecraft:", "") !== "overworld") return false;
  const h = world.getTimeOfDay();
  if (h < 13000 || h > 23000) return false;
  const l = player.location, top = player.dimension.getTopmostBlock({ x: Math.floor(l.x), z: Math.floor(l.z) });
  return !top || top.location.y < l.y + 1;
}
/** Above height 120 with nothing over your head? */
function highUp(player) {
  const l = player.location;
  if (l.y < 120 || player.dimension.id.replace("minecraft:", "") !== "overworld") return false;
  const top = player.dimension.getTopmostBlock({ x: Math.floor(l.x), z: Math.floor(l.z) });
  return !top || top.location.y < l.y + 1;
}
const WEATHER = "mcrpg:weather";
/** The scripts can't ask for the weather, only hear it change (events/life.js), so the last change is saved with the world. */
export function weatherNow(kind) { try { world.setDynamicProperty(WEATHER, String(kind)); } catch { /* not ready */ } }
const raining = (player) => player.dimension.id.replace("minecraft:", "") === "overworld" && /rain|thunder/i.test(String(world.getDynamicProperty(WEATHER) ?? ""));

/** Where each kind fills fast. text: for the lore. here(player), or block: which blocks within REACH count. */
export const SOURCES = {
  water: { text: "in water", here: (p) => p.isInWater },
  metal: { text: "near copper, iron or gold blocks", block: /^minecraft:(?!golden_dandelion).*(copper|iron_|gold|bell$|lodestone|netherite_block|anvil|hopper)/ },
  crystal: { text: "near amethyst", block: /^minecraft:.*amethyst/ },
  growth: { text: "near leaves, crops or flowers", block: /^(?!.*(deadbush|chorus)).*(leaves|sapling|moss_block|moss_carpet|flower$|tulip|bush|vine|fern|short_grass|tall_grass|crop|dripleaf|azalea|petals|eyeblossom|blossom$|wheat|carrots|potatoes|beetroot|cocoa|reeds|bamboo$|allium|dandelion|poppy|peony|lilac|bluet|orchid|daisy|lily_of|pitcher_plant|melon_block|pumpkin$|cactus$)/ },
  void: { text: "in the End or near crying obsidian", here: (p) => /the_end$/.test(p.dimension.id), block: /^minecraft:crying_obsidian$/ },
  stars: { text: "at night under open sky", here: underStars },
  heat: { text: "near lava, fire or magma, or in the Nether", here: (p) => /nether$/.test(p.dimension.id), block: /^minecraft:(flowing_lava|lava|fire|soul_fire|magma|campfire|soul_campfire)$/ },
  cold: { text: "near ice or snow", block: /^minecraft:(ice|packed_ice|blue_ice|frosted_ice|snow|snow_layer|powder_snow)$/ },
  sky: { text: "above height 120 under open sky", here: highUp },
  storm: { text: "while it rains or storms", here: raining },
  life: { kills: 5 },   // no place: every mob that dies within 16 blocks is a fifth of a charge (mobDied)
};

/** Which of these sources you're at. Looks at 729 blocks at most, every 5 seconds, and only while something is filling. */
function sourcesHere(player, wanted) {
  const found = new Set(), left = new Set();
  for (const k of wanted) {
    const s = SOURCES[k]; let yes = false;
    try { yes = !!s.here?.(player); } catch { /* unloaded */ }
    if (yes) found.add(k); else if (s.block) left.add(k);
  }
  const l = player.location, dim = player.dimension;
  for (let y = -REACH; y <= REACH && left.size; y++) for (let x = -REACH; x <= REACH && left.size; x++) for (let z = -REACH; z <= REACH && left.size; z++) {
    let id; try { id = dim.getBlock({ x: Math.floor(l.x) + x, y: Math.floor(l.y) + y, z: Math.floor(l.z) + z })?.typeId; } catch { continue; }
    if (!id || id === "minecraft:air") continue;
    for (const k of left) if (SOURCES[k].block.test(id)) { found.add(k); left.delete(k); }
  }
  return found;
}

const ms = (t) => t.refill * FASTER * 1000;   // one charge, away from the source
const saved = (stack) => { try { const v = JSON.parse(String(stack.getDynamicProperty(KEY) ?? "null")); return Number.isFinite(v?.c) ? v : undefined; } catch { return undefined; } };
/** Charges on this item right now, with the part of the next one that's done. */
function read(stack, t) { const v = saved(stack); return v ? Math.min(t.charges, v.c + Math.max(0, Date.now() - v.t) / ms(t)) : t.charges; }
/** Save the charges on an item and draw its bar. */
function write(stack, t, c) {
  stack.setDynamicProperty(KEY, c >= t.charges ? undefined : JSON.stringify({ c: +c.toFixed(4), t: Date.now() }));
  const bar = stack.getComponent("minecraft:durability");
  if (bar) bar.damage = barDamage(bar.maxDurability, t, c);
}
const barDamage = (max, t, c) => Math.round(max * (1 - Math.max(EMPTY_BAR, Math.floor(c + 1e-6) / t.charges)));

/** Every charged trinket you carry, by kind: { typeId: { c, slots } }. c = the lowest of its copies. */
function carried(player, trinkets) {
  const inv = inventoryOf(player), out = {};
  for (let i = 0; i < (inv?.size ?? 0); i++) {
    const stack = inv.getItem(i), t = trinkets[stack?.typeId];
    if (!t?.charges) continue;
    const k = (out[stack.typeId] ??= { t, c: t.charges, slots: [] }), c = read(stack, t);
    k.slots.push([i, stack, c]); k.c = Math.min(k.c, c);
  }
  return out;
}
/** Write a kind's charges on all its copies whose number or bar is off. */
function save(player, kind, c) {
  const inv = inventoryOf(player), { t } = kind;
  for (const [i, stack] of kind.slots) { write(stack, t, c); inv.setItem(i, stack); }
  kind.c = c;
}

/** Charges of this trinket with the head start from its source: 1.4 = one, and the next is 40% done. 0 if you don't carry it. */
export function chargesOf(player, trinkets, typeId) {
  const k = carried(player, trinkets)[typeId];
  return k ? Math.min(k.t.charges, k.c + (st(player).charging?.[typeId] ?? 0)) : 0;
}
/** Take one charge. False (and nothing changes) if there's none. */
export function spend(player, trinkets, typeId) {
  const k = carried(player, trinkets)[typeId]; if (!k) return false;
  const c = Math.min(k.t.charges, k.c + (st(player).charging?.[typeId] ?? 0));
  if (c < 1) return false;
  if (st(player).charging) delete st(player).charging[typeId];
  save(player, k, c - 1);
  return true;
}
/** Seconds until the next charge, away from the source and near it. */
export const secondsLeft = (t, c) => { const part = 1 - (c % 1); return { away: Math.ceil(part * t.refill * FASTER), near: Math.ceil(part * t.refill) }; };

/** Every second (events/loops.js): the head start near a source, and a charge that came back goes on the item. */
export function tickCharges(player, trinkets) {
  const s = st(player), now = system.currentTick, kinds = Object.entries(carried(player, trinkets));
  const filling = kinds.filter(([, k]) => k.c < k.t.charges && !SOURCES[k.t.mana].kills);
  if (filling.length && now - (s.sourcesAt ?? -999) >= LOOK_EVERY) { s.sourcesAt = now; s.sources = sourcesHere(player, new Set(filling.map(([, k]) => k.t.mana))); }
  const bonus = (s.charging ??= {});
  for (const [id, k] of kinds) {
    if (k.c < k.t.charges && s.sources?.has(k.t.mana)) bonus[id] = (bonus[id] ?? 0) + (FASTER - 1) * 1000 / ms(k.t);
    const c = Math.min(k.t.charges, k.c + (bonus[id] ?? 0)), whole = Math.floor(c + 1e-6);
    const max = k.slots[0][1].getComponent("minecraft:durability")?.maxDurability;
    // write when a copy shows another number than it has: a charge came back, or two copies differ (or the device's clock was set back)
    const off = k.slots.some(([, stack, own]) => Math.floor(own + 1e-6) !== whole || saved(stack)?.t > Date.now() || (max && stack.getComponent("minecraft:durability").damage !== barDamage(max, k.t, c)));
    if (!off) continue;
    const wasUsed = k.slots.some(([, stack]) => saved(stack));
    delete bonus[id];
    save(player, k, c);
    if (wasUsed && whole >= k.t.charges) notify(player, `§b${k.t.name} is full again`);
  }
}
/** A mob died (events/life.js): the trinkets that live on that, for everyone within 16 blocks. */
export function mobDied(mob, players, trinkets) {
  let at, dim; try { at = mob.location; dim = mob.dimension.id; } catch { return; }
  for (const p of players) {
    if (p.dimension.id !== dim || Math.hypot(p.location.x - at.x, p.location.y - at.y, p.location.z - at.z) > 16) continue;
    for (const [id, k] of Object.entries(carried(p, trinkets))) {
      const { kills } = SOURCES[k.t.mana];
      if (kills && k.c < k.t.charges) { const b = (st(p).charging ??= {}); b[id] = (b[id] ?? 0) + 1 / kills; }
    }
  }
}
export const __test = { KEY, sourcesHere, carried };
