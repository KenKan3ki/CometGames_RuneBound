// Which scrolls, runes and seals a player has found, and which of those they've opened in the Grimoire. Saved on the player.
import { carriedItems } from "./book.js";
import { equippedGear } from "./gear.js";
import { get } from "./registry.js";
import { learned } from "../skills/learn.js";

const FOUND_KEY = "mcrpg:found", SEEN_KEY = "mcrpg:seen";

/** The runes and seals the player has held or bound to their gear, and (0.30.0) the skills they have learned. */
export function noteFound(player) {
  let found;
  try { found = new Set(JSON.parse(String(player.getDynamicProperty(FOUND_KEY) ?? "[]"))); } catch { found = new Set(); }
  const before = [...found].sort().join();
  const skill = (id) => get(id)?.type === "spell", know = learned(player);
  for (const id of found) if (skill(id) && !know.has(id)) found.delete(id);
  for (const id of know) found.add(id);
  for (const id of carriedItems(player).keys()) if (!skill(id)) found.add(id);
  for (const g of equippedGear(player)) {
    for (const list of Object.values(g.data.binds)) for (const id of list) if (id && get(id) && !skill(id)) found.add(id);
    for (const id of g.data.seals) if (id && get(id)) found.add(id);
  }
  if ([...found].sort().join() !== before) { try { player.setDynamicProperty(FOUND_KEY, JSON.stringify([...found])); } catch { /* ignore */ } }
  return found;
}

/** 0.16.0: the entries you've opened since finding them; the rest wear a NEW tag. The first time, everything
 * already found counts as seen, so an old save doesn't light up the whole book. */
export function loadSeen(player) {
  let raw; try { raw = player.getDynamicProperty(SEEN_KEY); } catch { /* ignore */ }
  if (raw === undefined) {
    const found = noteFound(player);
    try { player.setDynamicProperty(SEEN_KEY, JSON.stringify([...found])); } catch { /* ignore */ }
    return found;
  }
  try { return new Set(JSON.parse(String(raw))); } catch { return new Set(); }
}
/** The player opened this entry: its NEW tag goes away. */
export function markSeen(player, id) {
  const seen = loadSeen(player);
  if (seen.has(id)) return;
  seen.add(id);
  try { player.setDynamicProperty(SEEN_KEY, JSON.stringify([...seen])); } catch { /* ignore */ }
}
