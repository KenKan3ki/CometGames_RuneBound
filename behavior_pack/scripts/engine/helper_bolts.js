// 0.66.0 The shots of the Wisp, Ember Imp, Frost Sprite and Rune Sentinel, flown by this script from start to end.
// John, Dec 30: a shot that met grass or a tree "would die (i can hear when the bullet entity dies)", and some died at once because they "spawned too
// low to the ground". They were projectiles of the game: a custom one is a mob to Minecraft, so whatever it touched killed it, with the sound of a mob
// dying. Now the shot is only a picture (like models.js), and here is what it does:
//   it starts at chest height, in front of its shooter and never inside a block;
//   it's only fired when nothing solid stands between it and the target (a summon that can't see its target flies on or walks on instead);
//   it follows its target, flies past you and everything of yours, and through grass and flowers;
//   a block in the way ends it with a few sparks and no sound.
import { system } from "@minecraft/server";
import * as V from "./vec.js";
import * as FX from "./fx.js";
import { alive, bodyOf, isFriend, lead, through, turned } from "./helper_aim.js";
import { clear, land, wants } from "./helper_hits.js";
import { HELPERS } from "./helper_stats.js";
import { rotOf } from "./models.js";

/** speed: blocks per tick; range: blocks; el: the colour of its sparks (fx.js); damage, fire (seconds), slow (ticks): what a hit does. */
export const BOLTS = {
  "mcrpg:wisp_bolt": { speed: 1.6, range: 14, el: "nature", damage: HELPERS["mcrpg:wisp"].hit },
  "mcrpg:ember_bolt": { speed: 1.1, range: 12, el: "fire", damage: HELPERS["mcrpg:ember_imp"].hit, fire: 5 },
  "mcrpg:frost_shard": { speed: 1.4, range: 14, el: "frost", damage: HELPERS["mcrpg:frost_sprite"].hit, slow: 60 },
  "mcrpg:rune_bolt": { speed: 1.6, range: 18, el: "arcane", damage: HELPERS["mcrpg:rune_sentinel"].hit },
};
const TURN = 25, FAT = 0.25;   // degrees it may turn each tick; how far beside a body still counts
const bolts = new Set();
let loop;

/** Where a shot at `mob` starts and which part of it it can reach: the middle, the head or the legs. Undefined: something is in the way. */
export function lineTo(e, mob) {
  const me = bodyOf(e), b = bodyOf(mob), dim = e.dimension, chest = V.up(me.center, me.extent.y * 0.2);
  const ahead = V.add(chest, V.scale(V.norm(V.sub(b.center, chest)), me.extent.x + 0.2));
  const from = clear(dim, chest, ahead) && !solid(dim, ahead) ? ahead : chest;
  for (const h of [0, b.extent.y * 0.8, -b.extent.y * 0.6]) if (clear(dim, from, V.up(b.center, h))) return { from, h };
  return undefined;
}
const solid = (dim, at) => { try { return !!dim.getBlock(at)?.isSolid; } catch { return false; } };

/** Fire. `line` is lineTo's answer for this mob. */
export function shoot(owner, type, mob, line) {
  const kind = BOLTS[type], aim = V.up(bodyOf(mob).center, line.h), dir = V.norm(V.sub(aim, line.from));
  const e = owner.dimension.spawnEntity(type, line.from), b = { e, kind, owner, mob, h: line.h, at: line.from, dir, left: kind.range + 6, was: undefined };
  point(e, dir);
  bolts.add(b); loop ??= system.runInterval(tick, 1);
}
function point(e, dir) { const r = rotOf(dir); e.setProperty("mcrpg:pitch", r.pitch); e.setProperty("mcrpg:yaw", r.yaw); }
function end(b) { bolts.delete(b); try { b.e.remove(); } catch { /* gone */ } }

function tick() {
  for (const b of bolts) try { step(b); } catch { end(b); }   // it flew out of the loaded world
  if (!bolts.size && loop !== undefined) { system.clearRun(loop); loop = undefined; }
}
function step(b) {
  const { e, kind, owner } = b, dim = e.dimension;
  if (!owner.isValid || !e.isValid) return end(b);
  if (b.mob && (!alive(b.mob) || isFriend(b.mob, owner) || !wants(owner, b.mob))) b.mob = undefined;   // it died, or you switched the mode: the shot flies straight on
  if (b.mob) {
    // how it moves; a sudden jump is a knock or a teleport, not the way it walks
    const body = bodyOf(b.mob), c = body.center, v = b.was && V.dist(b.was, c) < 0.6 ? V.sub(c, b.was) : { x: 0, y: 0, z: 0 };
    b.was = c; b.dir = turned(b.dir, lead(b.at, { center: V.up(c, b.h) }, v, kind.speed, 0), V.dist(b.at, c) < 2.5 ? 180 : TURN);
  }
  const far = Math.min(kind.speed, b.left);
  let hit, reach = far;
  for (const m of dim.getEntities({ location: b.at, maxDistance: far + 4, excludeFamilies: ["inanimate"] })) {
    if (m.id === e.id || m.id === owner.id || isFriend(m, owner) || !alive(m) || !wants(owner, m)) continue;
    const t = through(b.at, b.dir, bodyOf(m), FAT)?.[0];
    if (t !== undefined && t <= reach) { hit = m; reach = t; }
  }
  const at = V.add(b.at, V.scale(b.dir, reach)), el = FX.elementOf(kind.el);
  if (reach > 0.01 && dim.getBlockFromRay(b.at, b.dir, { maxDistance: reach, includePassableBlocks: false })) { FX.burst(dim, b.at, el, { count: 4, speed: 1.2, size: 0.08, life: 0.25 }); return end(b); }
  if (hit) { FX.burst(dim, at, el, { count: 8, speed: 2.5, size: 0.11, life: 0.3 }); land(owner, hit, kind); return end(b); }
  b.at = at; b.left -= far; e.teleport(at); point(e, b.dir);
  if (b.left <= 0.01) end(b);
}
export const __test = { bolts };
