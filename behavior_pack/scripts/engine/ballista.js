// The Rune Ballista (0.82.0, branch rune-machines): version A of John's six machines, "a Push and Guard turret you sit in and fire, or leave to guard your base".
//   a gunner in the seat   it turns with them; each attack (not a jump: that gets you off) shoots a bolt where they look, every RELOAD ticks at most, for COST of the 100 in the crystal in its slot
//   nobody in it, fuel     it guards: every RELOAD ticks it turns to the nearest monster it can see within GUARD blocks and shoots at it. Summons and risen are never its targets
//   no fuel                it does nothing
// The bolt is Minecraft's arrow, shot fast (SPEED blocks a tick), so it hits hard; the gunner's bolts are theirs. The crystal slot is the ships' (crouch and use it).
import { system, world } from "@minecraft/server";
import { burnSlot, fuelIn, tendSlot } from "./fuel.js";
import * as FX from "./fx.js";
import { seatsOf, shipOf } from "./helm.js";
import { hostile } from "./levels.js";
import { isPlayer } from "./player.js";
import { loaded } from "./ships.js";

export const BALLISTA = "mcrpg:rune_ballista", RELOAD = 30, GUARD = 16, SPEED = 3, COST = 1, DROP = 0.05;
const FUEL = "mcrpg:fuel", LOADING = "mcrpg:height";   // the ships' two properties: fuel 2 or 0, and 1 while the bolt is away
const shots = new Map();   // ballista id -> the tick of its last shot
const boxOf = (b) => b.getComponent("minecraft:inventory").container;
const swings = new Map();   // player id -> the tick they last attacked from the seat
/** In the seat an attack is a shot: it breaks no block. */
world.afterEvents.playerSwingStart.subscribe(({ player, swingSource }) => { if ((swingSource === "Attack" || swingSource === "Mine" || swingSource === "None") && shipOf(player)?.typeId === BALLISTA) swings.set(player.id, system.currentTick); });
world.beforeEvents.playerBreakBlock.subscribe((ev) => { if (shipOf(ev.player)?.typeId === BALLISTA) ev.cancel = true; });
const attacked = (p) => system.currentTick - (swings.get(p.id) ?? -99) <= 10;   // half a second early still counts
const norm = (v) => { const d = Math.hypot(v.x, v.y, v.z) || 1; return { x: v.x / d, y: v.y / d, z: v.z / d }; };
const yawTo = (v) => Math.atan2(-v.x, v.z) * 180 / Math.PI;
/** Where the bolt leaves: at the tip of the bow, the way it faces. */
export function muzzle(b) { const a = b.getRotation().y * Math.PI / 180, { x, y, z } = b.location; return { x: x - Math.sin(a) * 2.6, y: y + 1.3, z: z + Math.cos(a) * 2.6 }; }

/** Every other tick. */
export function tickBallistas() { for (const b of loaded("rune_ballista")) try { tend(b); } catch { /* unloaded, or packed up */ } }
export function tend(b) {
  const box = boxOf(b); tendSlot(box, 0);
  const fuelled = fuelIn(box.getItem(0)) >= COST, t = system.currentTick, ready = t - (shots.get(b.id) ?? -999) >= RELOAD;
  if (b.getProperty(FUEL) !== (fuelled ? 2 : 0)) b.setProperty(FUEL, fuelled ? 2 : 0);
  if (b.getProperty(LOADING) !== (ready ? 0 : 1)) b.setProperty(LOADING, ready ? 0 : 1);
  const gunner = seatsOf(b).filter(isPlayer)[0];
  if (gunner) {
    const look = gunner.getRotation(); if (Math.abs(((look.y - b.getRotation().y + 540) % 360) - 180) > 0.5) b.setRotation({ x: 0, y: look.y });
    if (fuelled && ready && attacked(gunner)) shoot(b, gunner.getViewDirection(), gunner) && swings.delete(gunner.id);
    return;
  }
  if (!fuelled || !ready) return;
  const mob = targetOf(b);
  if (!mob) return;
  const from = muzzle(b), at = mob.location, dist = Math.hypot(at.x - from.x, at.z - from.z), ticks = dist / SPEED;
  const dir = norm({ x: at.x - from.x, y: at.y + 0.9 - from.y + 0.5 * DROP * ticks * ticks, z: at.z - from.z });   // aimed a little high: the bolt drops
  b.setRotation({ x: 0, y: yawTo(dir) });
  shoot(b, dir, undefined);
}
/** The nearest monster it can see, never a summon, a risen or anything tamed. */
export function targetOf(b) {
  const from = muzzle(b), dim = b.dimension;
  let list = []; try { list = dim.getEntities({ location: b.location, maxDistance: GUARD, families: ["monster"] }); } catch { return undefined; }
  const mobs = list.filter((e) => { try { return e.isValid && hostile(e) && !e.matches({ families: ["mcrpg_minion"] }) && !e.matches({ families: ["mcrpg_risen"] }) && !e.getComponent("minecraft:is_tamed"); } catch { return false; } })
    .map((e) => ({ e, d: Math.hypot(e.location.x - from.x, e.location.y - from.y, e.location.z - from.z) })).sort((a, b2) => a.d - b2.d);
  for (const { e, d } of mobs) {
    const to = norm({ x: e.location.x - from.x, y: e.location.y + 0.9 - from.y, z: e.location.z - from.z });
    let wall; try { wall = dim.getBlockFromRay(from, to, { maxDistance: d, includeLiquidBlocks: false, includePassableBlocks: false }); } catch { wall = undefined; }
    if (!wall) return e;
  }
  return undefined;
}
/** One bolt, if the crystal has enough for it. */
export function shoot(b, dir, owner) {
  if (!burnSlot(boxOf(b), 0, COST)) return false;
  shots.set(b.id, system.currentTick); b.setProperty(LOADING, 1);
  const d = norm(dir); let bolt;
  try { bolt = b.dimension.spawnEntity("minecraft:arrow", muzzle(b)); } catch { return false; }
  const p = bolt.getComponent("minecraft:projectile");
  if (owner) try { p.owner = owner; } catch { /* left */ }
  p.shoot({ x: d.x * SPEED, y: d.y * SPEED, z: d.z * SPEED });
  FX.sound(b.dimension, "crossbow.shoot", b.location, { pitch: 0.7 });
  return true;
}
