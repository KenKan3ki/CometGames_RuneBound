// 0.69.0: the Vine Hook, called Grapple since 0.72.0 (John, Dec 30: "kinda like spiderman swinging", "climb the hook up and down", "hook anywherr, not just below a block").
//   hook something 3 blocks or more above you   you swing on the rope: look to steer, stick forward and back to climb it
//   hook anything else                          it pulls you there, and up onto the block when there's room
//   jump throws you up and off with your speed, and onto the top when you hang close below it (0.72.0, John: "it was hard to get on top of the tower"); crouch lets you down softly; a new throw takes over from the old one
// The sums are in rope.js. A relic calls throwHook (relics.js); nothing here knows about charges or which item threw it.
import { ButtonState, InputButton, system } from "@minecraft/server";
import * as FX from "./fx.js";
import { refuse } from "./refuse.js";
import { LOOSE, add, aim, launch, len, mul, nudge, off, pull, sane, slide, step, sub } from "./rope.js";
import { st } from "./state.js";

const STILL = { x: 0, y: 0, z: 0 }, OUT = { North: [0, -1], South: [0, 1], West: [-1, 0], East: [1, 0] };
/** Your middle: that's what hangs on the rope. */
const body = (player) => add(player.location, { x: 0, y: 1, z: 0 });

/** Throw it at the block this player looks at. False if there's nothing to hook. */
export function throwHook(ctx, player, range) {
  const hit = ctx.wall(range);
  if (player.getComponent("minecraft:riding")) { refuse(player, "here"); return false; }
  if (!hit) { refuse(player, "far"); return false; }
  if (hit.dist < 3) { refuse(player, "no", hit.point); return false; }
  const s = st(player), me = body(player), b = hit.block.location, side = OUT[hit.face], top = b.y + 1;
  const a = side ? add(hit.point, { x: side[0] * 0.5, y: 0, z: side[1] * 0.5 }) : hit.point;   // beside a wall, not in it
  const on = { x: b.x + 0.5, y: top, z: b.z + 0.5 }, ledge = !!side && ctx.roomAt(on), far = len(sub(me, a));   // room to stand on that block
  const near = { ...a, y: 1 + (ledge ? top + 0.3 : hit.face === "Up" ? hit.point.y : hit.point.y - (hit.face === "Down" ? 2 : 0.6)) };   // where a pull brings your middle
  const old = s.hook, h = s.hook = { ctx, block: b, claw: hit.point, near, on: add(on, { x: 0, y: 1, z: 0 }), ledge, side, over: false, stuck: 0, least: side ? 1.3 : 2, most: range,
    mode: a.y >= me.y + 3 ? "swing" : "pull", p: me, v: old && old.mode !== "fall" ? old.v : undefined, a, rope: far, want: far, path: [], sent: undefined, set: -99, down: 0, jumped: true, walked: true, last: me, off: 0, sets: 0 };
  if (h.mode === "swing") {   // it reels in a little, and enough to keep your feet off the ground under the hook
    const under = ctx.wall(40, add(a, { x: 0, y: -0.1, z: 0 }), { x: 0, y: -1, z: 0 });
    h.want = Math.max(h.least, Math.min(far * 0.85, under ? a.y - under.point.y - 2.3 : far));
  }
  try { player.removeEffect("slow_falling"); } catch { /* none */ }   // it would change the gravity the sums count on
  ctx.sound("random.bow", player.location, { pitch: 0.7 }); ctx.sound("dig.chain", hit.point);
  ctx.burst(hit.point, "steel", { count: 6, speed: 2, size: 0.12, life: 0.4 });
  claw(player, h);
  ctx.later(1, () => fly(player, h, 1));
  return true;
}
/** What you see at the far end: the Hook Chain's claw, for as long as you hang on it (John, Dec 31: "you can use the hook chain design for the grapple too"). */
function claw(player, h) {
  const dir = sub(h.claw, body(player)), at = add(h.claw, dir, -0.4 / (len(dir) || 1)), put = (p) => h.ctx.model("iron_hook", p, { dir, scale: 0.9 });
  let box = put(add(player.getHeadLocation(), dir, 1 / (len(dir) || 1)));
  let there = false;
  const loop = system.runInterval(() => {
    if (!player.isValid || !h.a || h.mode === "fall" || st(player).hook !== h) { box?.remove(); return system.clearRun(loop); }
    if (!there) { there = true; box?.move(at); }
    else if (box && !box.entity.isValid) { box.remove(); box = put(at); }   // a model goes by itself after a minute
  }, 1);
}
/** Thrown without a rope (the Rune Sling): from here with this speed, a tick at a time, and the same soft landing. Look to steer a little, crouch to come down. */
export function hurl(ctx, player, v) {
  const p = body(player), h = st(player).hook = { ctx, mode: "glide", thrown: true, p, v, last: p, path: [{ p, v }], set: -99, sets: 0, jumped: true, walked: true };
  try { player.removeEffect("slow_falling"); } catch { /* none */ }
  fly(player, h, 1);
}
/** Off the path of a throw (the seat put you down somewhere else, a push got lost, a slow connection): the path moves to where you are and the throw goes on, with a whole push.
 *  Only when you really hang still is it over. Before 0.72.3 it gave up here, and only the first push was left: about 20 blocks. */
function rethrow(h, real, o, seen, k) {
  h.stuck = k > 20 && Math.hypot(seen.x, seen.z) < 0.1 ? (h.stuck ?? 0) + 1 : 0;
  if (o.d <= 1.5 || h.stuck > 10) return o;
  if (k - h.set > 8) {
    const by = mul(o.by, -1);
    h.p = add(h.p, by); h.path = h.path.map((q) => ({ p: add(q.p, by), v: q.v })); h.sent = undefined;
  }
  return { ...o, d: 0, by: STILL };
}
/** On from another place: the rope is as long as it has to be, and reels in again. */
const from = (h, p, v) => Object.assign(h, { p, v, rope: Math.max(h.rope, len(sub(p, h.a))) });
function letGo(player, h, soft) {
  h.mode = "fall";
  if (soft) h.ctx.effect(player, "slow_falling", 40);
}
/** The top of the wall you hang on, when a jump gets you there: at most 6 blocks above your feet, and you don't look or push away from it. Where your middle comes to be. */
function rim(player, h, real, push) {
  const { ctx, side, block } = h;
  if (!side || push < -0.4 || Math.hypot(real.x - h.near.x, real.z - h.near.z) > 2.5) return undefined;
  const look = player.getViewDirection();
  if (look.x * side[0] + look.z * side[1] > 0.3) return undefined;
  for (let y = block.y + 1; y <= real.y + 5; y++) {
    const on = { x: block.x + 0.5, y, z: block.z + 0.5 };
    if (ctx.roomAt(on)) return y > real.y - 1 ? add(on, { x: 0, y: 1, z: 0 }) : undefined;
  }
  return undefined;
}
const jumping = (player) => { try { return player.isJumping || player.inputInfo.getButtonState(InputButton.Jump) === ButtonState.Pressed; } catch { return false; } };
/** The stick, or the arrows on a phone: 1 is forward, -1 is back. */
const stick = (player) => { try { return player.inputInfo.getMovementVector().y; } catch { return 0; } };
const alive = (player) => { try { return player.getComponent("minecraft:health").currentValue > 0; } catch { return false; } };

/** Every tick from the throw until you're on the ground again. */
function fly(player, h, k) {
  const s = st(player), { ctx } = h;
  if (s.hook !== h) return;   // a newer throw
  const real = body(player), seen = sub(real, h.last), speed = len(seen) > 4 ? STILL : seen, mine = sane(speed), ground = player.isOnGround;   // a teleport is no speed
  if (player.dimension.id !== ctx.dim.id || !alive(player) || player.isInWater || player.isGliding || player.isFlying || (ground && k > 8 && (h.mode === "fall" || h.mode === "glide")) || k > 6000) { s.hook = undefined; return; }
  h.last = real; h.v ??= mine;
  ctx.later(1, () => fly(player, h, k + 1));
  // no harm from the landing: the last blocks go softly, and what a fall still takes comes back (events/damage.js)
  if (!s.soft || s.soft.until < ctx.now || s.soft.ctx === ctx) s.soft = { until: system.currentTick + 10, ctx };
  if (h.mode === "fall" || h.mode === "glide") {
    if (!ground && speed.y < -0.5 && ctx.wall(Math.max(5, -speed.y * 8), player.location, { x: 0, y: -1, z: 0 })) letGo(player, h, true);
    if (h.mode === "fall") return;
  }
  if (player.isSneaking) return letGo(player, h, true);
  if (h.a && k % 10 === 0 && !ctx.wallAt(h.block)) { h.a = undefined; h.mode = "glide"; }   // the block is gone, or not loaded any more
  // jump lets go: a press that starts on the rope, not the jump you threw it with
  if (!jumping(player)) h.jumped = false;
  else if (h.a && !h.jumped) {
    h.rim = rim(player, h, real, stick(player)); h.a = undefined; h.mode = "glide";
    h.v = launch(h.rim ? STILL : h.v, h.rim && h.rim.y + 0.5 - real.y);
    ctx.sound("random.bow", player.location, { pitch: 1.4 });
  }
  if (h.rim && h.mode === "glide" && real.y >= h.rim.y) Object.assign(h, { mode: "pull", on: h.rim, ledge: true, over: true, stuck: 0, pulled: k, rim: undefined });   // over the edge: onto it
  // the stick climbs, once you've let go of the one you ran up with
  const push = stick(player), climb = Math.abs(push) > 0.4 ? Math.sign(push) : 0;
  if (!climb) h.walked = false;
  if (h.mode === "swing") {
    if (ground && k > 2 && h.rope > h.want + 0.3) from(h, real, { ...h.v, y: 0.42 });   // still reeling in: a hop off the ground, not a drag along it
    h.down = ground && k > 8 ? h.down + 1 : 0;
    if (h.down > 10) return letGo(player, h);
    if (climb > 0 && !h.walked && h.ledge && h.rope <= h.least + 0.1) { h.mode = "pull"; h.pulled = k; }   // at the top of the rope: up onto the ledge
  }

  const was = h.p, ray = (at, dir, far) => ctx.wall(far, at, dir)?.face;
  if (h.mode === "pull") {
    h.over ||= h.ledge && real.y >= h.on.y;   // over the edge first, then onto the block
    const to = h.over ? h.on : h.near;
    h.stuck = k > 4 && len(speed) < 0.08 ? h.stuck + 1 : 0;
    const there = len(sub(to, real)) < 0.7;
    if (there && h.over) { ctx.push(player, STILL, -0.2); return letGo(player, h); }   // on top: stop there. Nudges still on their way and a slow fall would carry you off again
    if ((there && !h.ledge) || h.stuck > 10) return letGo(player, h, !ground);
    Object.assign(h, pull(h, to, k - (h.pulled ?? 0)));
  } else Object.assign(h, slide(was, step(h, player.getViewDirection(), h.walked ? 0 : climb), ray));
  h.path.push({ p: h.p, v: h.v }); if (h.path.length > (h.thrown ? 20 : 10)) h.path.shift();
  let o = off(h.path, real), go = sub(h.p, was);
  if (h.thrown) o = rethrow(h, real, o, seen, k);
  if (o.d > 1.5) {   // a wall, the ground or a hit: on from where you really are
    if (!h.a) return letGo(player, h);
    from(h, real, mine); h.path = [{ p: real, v: mine }]; o = { d: 0, by: STILL, v: mine }; go = mine; h.sent = undefined;
  }
  go = aim(go, o);
  // small nudges; a whole push only at the start, on the ground and when you're off the path
  if (!h.sent || ground || (o.d > LOOSE && k - h.set > 8)) { ctx.push(player, go, go.y); h.set = k; h.sets++; }
  else player.applyImpulse(nudge(h.sent, go));
  h.sent = go; h.off = o.d;
  if (h.a && k % 2) {   // FX.rope draws the old vine in place of the chain
    const look = player.getViewDirection(), f = Math.hypot(look.x, look.z) || 1, x = look.x / f, z = look.z / f;
    FX.chain(ctx.dim, { x: h.p.x - z * 0.42 + look.x * 0.8, y: h.p.y + 0.2 + look.y * 0.8, z: h.p.z + x * 0.42 + look.z * 0.8 }, h.claw, mul(go, 20));
  }
}
