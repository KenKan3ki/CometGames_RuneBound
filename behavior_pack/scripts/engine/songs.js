// Runebound Bard (phase 5): songs. A song skill starts a song that keeps playing by itself, or stops it if it's
// already playing. Up to two play at once (a third replaces the oldest). Each one costs a little Inspiration to
// start and drains some every second; when Inspiration runs out they all stop. Every second each song "pulses":
// it helps the Bard and the players near them, and when the Bard is alone it also weakens hostile mobs near them.
// Inspiration fills from damage that anyone near a Bard deals (events/damage.js calls onNearbyDamage).
import { bonusOf } from "./armor_sets.js";
import { system } from "@minecraft/server";
import { classOf, gainRes, getRes, resOf, setRes } from "./classes.js";
import { barGain } from "../food/meal_effect.js";
import { INSTRUMENTS } from "./config.js";
import { get } from "./registry.js";
import { st } from "./state.js";
import { notify, warn } from "./notify.js";
import { hostile, jobXp } from "./levels.js";
import { makeCtx } from "./api.js";

export const SWELL_TICKS = 200;
export const MAX_SONGS = 2, SONG_RANGE = 8, SONG_START = 5;
export const songsOf = (player) => (st(player).songs ??= []);
export const isPlaying = (player, id) => songsOf(player).some((s) => s.id === id);

/** Start a song, or stop it if it's playing. Returns "started", "stopped" or "short" (not enough Inspiration). */
export function toggleSong(player, id, instrumentId, { factor = 1, mod = {} } = {}) {
  const list = songsOf(player), def = get(id);
  const i = list.findIndex((s) => s.id === id);
  if (i >= 0) { list.splice(i, 1); notify(player, `§7♪ ${def.name} stops`, 40); return "stopped"; }
  const start = Math.ceil((def.song?.start ?? SONG_START) * factor - 1e-6), have = getRes(player, "bard");
  if (have + 1e-6 < start) { warn(player, `§cNot enough inspiration to start ${def.name}`, 40); return "short"; }
  setRes(player, "bard", have - start);
  const places = (x) => get(x)?.song?.places ?? 1;   // the Anthem of Heroes takes both
  while (list.length && list.reduce((n, x) => n + places(x.id), places(id)) > MAX_SONGS) { const old = list.shift(); notify(player, `§7♪ ${get(old.id)?.name} gives way`, 30); }
  // factor: what its runes do to the cost, at the start and every second; mod: what they change (Widen, Swell, Hush)
  const song = { id, inst: instrumentId, since: system.currentTick, factor, mod };
  list.push(song);
  notify(player, `§d♪ ${def.name} plays`, 40);
  pulse(player, song);
  return "started";
}

export function stopSongs(player) { songsOf(player).length = 0; }

/** Every second (events/loops.js): drain Inspiration and pulse each playing song. */
export function tickSongs(player) {
  const list = songsOf(player), sym = st(player).symphony;
  if (classOf(player) !== "bard") { list.length = 0; st(player).symphony = undefined; return; }
  if (sym && sym.until <= system.currentTick) st(player).symphony = undefined;
  else for (const song of sym?.songs ?? []) if (!isPlaying(player, song.id)) pulse(player, song);   // the ones you play yourself come below
  if (!list.length) return;
  for (const song of [...list]) {
    const def = get(song.id);
    if (!def?.song) { list.splice(list.indexOf(song), 1); continue; }
    const drain = (st(player).songsFree ?? 0) > system.currentTick ? 0 : (def.song.drain ?? 2) * (song.factor ?? 1) * (INSTRUMENTS[song.inst]?.drainMult ?? 1) * bonusOf(player, "bard", "drain", 1),   // Minstrel set
          have = getRes(player, "bard");
    if (have + 1e-6 < drain) { stopSongs(player); notify(player, "§7♪ Out of inspiration: your songs stop", 50); return; }
    setRes(player, "bard", have - drain);
    pulse(player, song);
  }
}

function pulse(player, song) {
  const def = get(song.id);
  // Swell: one level stronger once it has played 10 seconds without a break
  const swell = !!song.mod?.swell && system.currentTick - song.since >= SWELL_TICKS;
  const up = (swell ? 1 : 0) + ((st(player).tempoUp ?? 0) > system.currentTick ? 1 : 0);   // Quick Tempo: one more
  const ctx = makeCtx(player, "instrument", { cls: "bard", wand: INSTRUMENTS[song.inst], mod: { ...song.mod, songUp: up } });
  if (swell && !song.swelled) {
    song.swelled = true;
    notify(player, `§6♪ ${def.name} swells`, 40);
    try { ctx.wave(ctx.v.up(player.location, 0.3), "gold", { radius: 0.5, count: 36, speed: 7, size: 0.18, life: 0.6 }); ctx.sound("note.chime", player.location, { volume: 1, pitch: 1.3 }); } catch { /* fx */ }
  }
  const me = player.location;
  const allies = ctx.playersNear(me, ctx.area(def.song.range ?? SONG_RANGE)).filter((p) => p?.isValid !== false);
  if (!allies.some((p) => p.id === player.id)) allies.push(player);
  const mobs = ctx.mobsNear(me, ctx.area(6)).filter((e) => e.typeId === "minecraft:player" || hostile(e));
  const solo = allies.length === 1;
  try { def.song.pulse(ctx, allies, mobs, solo); } catch (e) { console.warn(`[runebound] song ${song.id}: ${e}`); }
  // music notes around the Bard
  try { ctx.rise(ctx.v.up(me, 1.6), def.element ?? "arcane", { count: 4, radius: 0.6, size: 0.12, life: 0.8 }); } catch { /* fx */ }
  // the Bard's class job: allies (you included) helped while someone near is in a fight
  const now = system.currentTick, fought = (p) => now - (st(p).lastCombat ?? -99999) < 200;
  if (allies.some(fought)) jobXp(player, 0.25 * allies.length);
}

/** Symphony: these songs all play for `ticks`, on top of the ones you started, and none of them uses Inspiration. */
export function startSymphony(player, ids, ticks, mod = {}) {
  const now = system.currentTick, inst = heldInstrument(player);
  st(player).symphony = { until: now + ticks, songs: ids.map((id) => ({ id, inst, since: now, factor: 1, mod })) };
  st(player).songsFree = now + ticks;
  for (const song of st(player).symphony.songs) if (!isPlaying(player, song.id)) pulse(player, song);
}
function heldInstrument(player) { try { return player.getComponent("minecraft:equippable").getEquipment("Mainhand")?.typeId; } catch { return undefined; } }

/** Quick Tempo: every song works one level stronger for `ticks`, starting now. */
export function quickTempo(player, ticks) {
  st(player).tempoUp = system.currentTick + ticks;
  for (const song of songsOf(player)) pulse(player, song);
}

/** A player dealt `damage` to a mob: every Bard within range of them (themself included) gains Inspiration. */
export function onNearbyDamage(damager, damage) {
  const r = resOf("bard");
  let near = [];
  try { near = damager.dimension.getPlayers({ location: damager.location, maxDistance: r.nearby ?? 12 }); } catch { near = [damager]; }
  if (!near.some((p) => p.id === damager.id)) near.push(damager);
  for (const p of near) if (classOf(p) === "bard") gainRes(p, damage * (r.perNearbyDamage ?? 1) * barGain(p), "bard");
}

/** The Finale: take `share` of your Inspiration (all of it, or half as a sub) and stop the songs. Returns how much you had (0 if under `min`). */
export function spendAllInspiration(player, min = 0, share = 1) {
  const have = getRes(player, "bard");
  if (have < min) { warn(player, `§cThe Finale needs ${min} inspiration (${Math.floor(have)})`, 40); return 0; }
  setRes(player, "bard", have * (1 - share));
  stopSongs(player);
  return have;
}
