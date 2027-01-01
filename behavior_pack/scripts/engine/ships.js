// The Rune Plane, the Rune Airship, the Rune Raft, the Rune Lift, the Rune Roadster and the Rune Drill. The game flies them (entities/rune_plane.json, rune_airship.json, made by tools/ships/build.py); this looks after
//   who is aboard   a hint, and slow falling until you land when you get off in the air. The ships have no gravity, as the Sky Manta and the Happy Ghast
//                   don't, so an empty one is brought down here. The raft is solid (minecraft:is_collidable): while somebody
//                   stands on it, it's held still in the air, and that burns nothing
//   the fuel        Refined Amethyst in the ship's own slot (fuel.js), while it flies. Empty, the next one comes out of the bags of the people aboard.
//                   Without any the ship floats down, with everybody in it
//   the lift        goes straight up and down with the stick or W and S (moveLift), and stays where it was left
//   the roadster    drives like a horse: the stick or WASD, seen from where its driver looks; hops up a block in its way (drive, hopUp)
//   the drill       the same, slower, and while it is switched on it digs a tunnel 3 by 3 ahead of it (drive, dig)
//   the slot        and the airship's chest. The game opens them, as a horse's; here is the chest's lid, and packing up, which takes the same press
import { system, world } from "@minecraft/server";
import { slow, soft } from "./beasts.js";
import { giveItem } from "./book.js";
import * as FX from "./fx.js";
import { goOut, wake } from "./fx_rune.js";
import { burnSlot, fuelIn, fuelOf, give, takeCrystal, tendSlot } from "./fuel.js";
import { UNBREAKABLE } from "./api.js";
import { ATTACKS, BALLISTA, CAR, DRILL, LIFT, RAFT, SHIPS, armed, seatsOf, shipOf } from "./helm.js";
import { notify } from "./notify.js";
import { isPlayer } from "./player.js";
import { refuse } from "./refuse.js";
import { st } from "./state.js";
import * as V from "./vec.js";

const PLANE = "mcrpg:rune_plane", AIRSHIP = "mcrpg:rune_airship";
export { SHIPS };
/** What each one burns every SIP seconds it flies, of the 100 in a crystal. With the little that comes back by itself on the way, one lasts 5 minutes in the plane (about 4,500 blocks) and 10 in the airship and the raft (about 3,500). */
export const BURNS = { [PLANE]: 2.25, [AIRSHIP]: 1.25, [RAFT]: 1.25, [LIFT]: 1.25, [CAR]: 1.25, [DRILL]: 1.25, [BALLISTA]: 1 }, SIP = 6;   // the ballista burns per bolt (engine/ballista.js): it is here for its slot and packing up
const LAST = 10;     // sips left when the light starts to flicker: the last minute
const ENOUGH = 10;   // a dry one wakes with this much fuel, not with the first drop that comes back: it would hop
const HEIGHT = "mcrpg:height", NEAR = 4;   // 0 on the ground, 1 less than NEAR blocks above it, 2 higher
const SLOT = 0, boxOf = (ship) => ship.getComponent("minecraft:inventory").container;   // its first place is the crystal's (minecraft:equippable), the rest is the airship's chest
const ON = "mcrpg:drill";   // 1 while the drill is switched on
const BACK = "mcrpg:back";   // 1 while the roadster or the drill backs up: its wheels turn the other way
const FUEL = "mcrpg:fuel", LID = "mcrpg:chest";   // 0 dry, 1 the last minute, 2 enough; 1 while the lid is up
const VOID = 5;      // blocks above the bottom of the world: nothing sinks further, or the airship's chest would be lost with it
const aboard = new Map();   // player id -> the kind of ship
const trips = new Map();    // ship id -> { paid: seconds of flight that are paid for, at: where it was a second ago }
const lids = new Map();     // ship id -> { ship, player, at, look, since }: who opened the chest, and how they stood
const holds = new Map();    // raft id -> { y: how high it stays, at: when somebody last stood on it }
let fleet = [];
/** The stick, or WASD: x is left, y is ahead, each -1 to 1. A nudge is nothing. */
const stickOf = (player) => { try { const { x, y } = player.inputInfo.getMovementVector(); return { x: Math.abs(x) < 0.15 ? 0 : x, y: Math.abs(y) < 0.15 ? 0 : y }; } catch { return { x: 0, y: 0 }; } };
const creative = (player) => { try { return /creative/i.test(String(player.getGameMode())); } catch { return false; } };

/** Every second, for each player. */
export function tickShips(player) {
  const ship = shipOf(player);
  if (!ship) {
    const left = aboard.get(player.id);
    if (!aboard.delete(player.id)) return;
    soft(player);
    notify(player, left === BALLISTA ? "§bLeave fuel in its slot and it guards. §7Crouch and use its crystal to open the slot, the ballista with an empty hand to pack it up." : left === DRILL ? "§bCrouch and use its crystal to open the slot. §7Use the drill with an empty hand to pack it up." : left === CAR ? "§bCrouch and use its grille to open the slot. §7Use the car with an empty hand to pack it up." : left === LIFT ? "§bIt stays where you left it. §7Crouch and use its crystal to open the slot. On the ground, use the deck with an empty hand to pack it up." : left === RAFT ? "§bIt stays up while somebody stands on it. §7Crouch and use its crystal to open the slot. On the ground, use the deck with an empty hand to pack it up." : left === AIRSHIP ? "§bCrouch and use it to open its slot and chest. §7With the chest and your hand empty, aim at the hull to pack it up." : "§bCrouch and use its crystal to open the slot. §7Use the hull with an empty hand to pack it up.");
    return;
  }
  slow(player);   // so the second before we see that you got off is soft too
  if (aboard.has(player.id)) return;
  aboard.set(player.id, ship.typeId);
  if (seatsOf(ship)[0]?.id !== player.id) return;
  if (ship.typeId === BALLISTA) notify(player, "§bIt turns where you look: attack to shoot. §7Each bolt burns a little Refined Amethyst from its slot.");
  else if (ship.typeId === DRILL) notify(player, `§bThe drill is ${ship.getProperty(ON) ? "on" : "off"}: attack to switch it. §7Move forward to crawl where you look, back to back up. It burns Refined Amethyst from its slot, then from your bag.`);
  else if (ship.typeId === CAR) notify(player, "§bMove forward to drive where you look, back to back up. §7It burns Refined Amethyst from its slot, then from your bag.");
  else if (ship.typeId === LIFT) notify(player, "§bMove forward to go up, back to go down. §7It burns Refined Amethyst from its slot, then from your bag.");
  else notify(player, "§bMove forward to fly where you look, back to back up. §7Jump takes you up." + " It burns Refined Amethyst from its slot, then from your bag.");
  if (ship.getProperty(FUEL) === 0) refuse(player);
}

/** Every machine of a family in the loaded world. */
export const loaded = (family) => ["overworld", "nether", "the_end"].flatMap((d) => { try { return world.getDimension(d).getEntities({ families: [family] }); } catch { return []; } });
/** Every second. */
export function findShips() {
  fleet = loaded("rune_ship");
  const here = new Set(fleet.map((e) => e.id));
  for (const m of [trips, holds, speeds, spots, climbs, bites]) for (const id of m.keys()) if (!here.has(id)) m.delete(id);
  for (const ship of fleet) try {
    feed(ship);
    if (ship.typeId === AIRSHIP && ship.getProperty(LID) && !lids.has(ship.id)) ship.setProperty(LID, 0);   // the world was closed with the lid up
  } catch { /* unloaded, or packed up */ }
}

/** The next sip: from the slot, or the next crystal goes in, out of the pilot's bag first. The old one goes back there and fills again. */
function sipFrom(box, crew, sip) {
  if (burnSlot(box, SLOT, sip)) return true;
  for (const least of [ENOUGH, sip]) for (const p of crew) {   // the nearly empty ones last
    const next = takeCrystal(p, least), old = box.getItem(SLOT);
    if (!next) continue;
    box.setItem(SLOT, next); if (old) give(p, old);
    FX.sound(p.dimension, "chime.amethyst_block", p.location, { pitch: 1.2 });
    return burnSlot(box, SLOT, sip);
  }
  return false;
}
/** A second of fuel. In creative it's free. */
function feed(ship) {
  const box = boxOf(ship); tendSlot(box, SLOT);
  const crew = seatsOf(ship).filter(isPlayer), was = ship.getProperty(FUEL), sip = BURNS[ship.typeId];
  const trip = trips.get(ship.id) ?? { paid: 0, at: ship.location }, flies = ship.getProperty(HEIGHT) > 0 || V.dist(trip.at, ship.location) > 0.5;
  trips.set(ship.id, { paid: trip.paid, at: ship.location });
  if (!crew.length) return;
  const pile = box.getItem(SLOT);   // the slot holds one: any more go to the pilot's bag
  if (pile?.amount > 1) { const more = pile.clone(); more.amount--; pile.amount = 1; box.setItem(SLOT, pile); give(crew[0], more); }
  const inSlot = () => { const c = fuelIn(box.getItem(SLOT)); return c < sip ? 0 : c; };
  const free = crew.some(creative), left = () => (free ? Infinity : crew.reduce((n, p) => n + fuelOf(p, sip), inSlot()));
  let paid = trip.paid, has = was === 0 ? left() >= ENOUGH : paid > 0 || left() >= sip;
  if (has && was && flies && !free) {
    if (paid <= 0) { has = sipFrom(box, crew, sip); paid = has ? SIP : 0; }
    paid -= 1;
  }
  trips.get(ship.id).paid = Math.max(0, paid);
  const now = !has ? 0 : left() < sip * LAST ? 1 : 2;
  if (now === 1 && system.currentTick % 80 < 20) FX.sound(ship.dimension, "chime.amethyst_block", ship.location, { pitch: 0.6 });
  if (now === was) return;
  ship.setProperty(FUEL, now);
  if (now && was) return;
  ship.triggerEvent(now ? "mcrpg:fuelled" : "mcrpg:dry");
  const at = V.up(ship.location, 1.6);
  if (now) wake(ship.dimension, at, { color: "amethyst", size: 1.5 }); else goOut(ship.dimension, at, { color: "amethyst", size: 1.5 });
  FX.sound(ship.dimension, now ? "beacon.activate" : "beacon.deactivate", ship.location, { pitch: 1.3 });
}

/** Is somebody on the deck, or up to 4 blocks above it (a jump, or a tower they build)? A second longer, so a hop over the edge doesn't drop it. */
function stoodOn(raft) {
  const { x, y, z } = raft.location, dim = raft.dimension.id, now = system.currentTick, was = holds.get(raft.id);
  const on = world.getAllPlayers().some((p) => { const l = p.location; return p.dimension.id === dim && Math.abs(l.x - x) < 2.4 && Math.abs(l.z - z) < 2.4 && l.y > y + 0.3 && l.y < y + 4.7; });
  if (on) holds.set(raft.id, { y: was?.y ?? y, at: now });
  else if (was && now - was.at > 20) holds.delete(raft.id);
  return holds.has(raft.id);
}
/** Dead still. The climb it had when the pilot got off never ran out (John, 0.73.1: "it keeps slowly going up"). */
function hold(raft) {
  const by = holds.get(raft.id).y - raft.location.y;
  raft.clearVelocity();
  if (Math.abs(by) > 0.03) raft.applyImpulse({ x: 0, y: Math.max(-0.15, Math.min(0.15, by * 0.3)), z: 0 });
}
/** Every other tick: how high each one is, for its legs and Lift runes; one in the air that's empty or out of fuel sinks until it stands; and the chest's lid. */
export function tickFleet() {
  for (const ship of fleet) try {
    const { x, y, z } = ship.location, hit = ship.dimension.getBlockFromRay({ x, y: y + 0.1, z }, { x: 0, y: -1, z: 0 }, { includePassableBlocks: false, includeLiquidBlocks: true, maxDistance: NEAR });
    const gap = hit ? y - hit.block.location.y - hit.faceLocation.y : Infinity, height = ship.isOnGround || gap < 0.35 ? 0 : hit ? 1 : 2;
    if (ship.getProperty(HEIGHT) !== height) ship.setProperty(HEIGHT, height);
    if (ship.typeId === LIFT) { moveLift(ship, gap); continue; }
    if (DRIVES[ship.typeId]) continue;   // tickDrives, every tick
    if (ship.typeId === RAFT && seatsOf(ship).length) holds.delete(ship.id);
    else if (ship.typeId === RAFT) {   // its solid box never turns, so it turns square to the blocks
      const yaw = ship.getRotation().y, by = Math.round(yaw / 90) * 90 - yaw;
      if (Math.abs(by) > 0.5) ship.setRotation({ x: 0, y: yaw + Math.max(-8, Math.min(8, by)) });
      if (stoodOn(ship) && height && ship.getProperty(FUEL) !== 0) { hold(ship); continue; }
    }
    if (ship.isOnGround || gap <= 0.05 || y < ship.dimension.heightRange.min + VOID) continue;
    if (!seatsOf(ship).length) ship.applyImpulse({ x: 0, y: -0.04, z: 0 });
    else if (ship.getProperty(FUEL) === 0) ship.applyImpulse({ x: 0, y: -0.03, z: 0 });
  } catch { /* unloaded, or packed up */ }
  for (const [id, { ship, player, at, look, since }] of lids) {
    // Minecraft doesn't tell a script when you close a chest. You can't walk or look around while it's open, so the lid falls when you do.
    let open; try { const r = player.getRotation(); open = V.dist(player.location, at) < 0.1 && Math.abs(r.x - look.x) + Math.abs(r.y - look.y) < 0.5 || system.currentTick - since < 10; } catch { open = false; }
    if (open && ship.isValid) continue;
    lids.delete(id);
    try { ship.setProperty(LID, 0); FX.sound(ship.dimension, "random.chestclosed", ship.location, { volume: 0.5 }); } catch { /* unloaded, or packed up */ }
  }
}

// ---- the lift
export const RISE = 0.4, SINK = 0.05, TALL = 2.8, PICKUP = 0.08, BRAKE = 0.13;   // blocks a tick: 8 a second up or down at most, 1 a second when it's out of fuel; how high its frame is; how much faster or slower it may get each time: half a second to full speed, less than a block to stop
const climbs = new Map();   // lift id -> how fast it goes now
/** How far it may climb in a tick before its frame or anybody on the deck touches a ceiling: at 8 blocks a second it would push them into the rock. */
function roomAbove(lift) {
  const { x, y, z } = lift.location; let room = lift.dimension.heightRange.max - 4 - y;
  for (const dx of [-0.8, 0, 0.8]) for (const dz of [-0.8, 0, 0.8]) {
    const hit = lift.dimension.getBlockFromRay({ x: x + dx, y: y + 1, z: z + dz }, { x: 0, y: 1, z: 0 }, { includePassableBlocks: false, maxDistance: 4 });
    if (hit) room = Math.min(room, hit.block.location.y - y - TALL);
  }
  return Math.max(0, room);
}
/** Every other tick. Up while its pilot pushes the stick forward (W), down while they pull it back (S), still otherwise, and square to the blocks, because its solid box never turns.
 *  Out of fuel with somebody on it, it sinks to the ground. Nobody on it: it stays where it is, so you can get off onto a tower and find it there. */
function moveLift(lift, gap) {
  const yaw = lift.getRotation().y, by = Math.round(yaw / 90) * 90 - yaw;
  if (Math.abs(by) > 0.5) lift.setRotation({ x: 0, y: yaw + Math.max(-8, Math.min(8, by)) });
  const pilot = seatsOf(lift).filter(isPlayer)[0], low = lift.isOnGround || gap <= 0.05;
  let go = 0;
  lift.clearVelocity();
  if (pilot && !climbs.has(lift.id)) climbs.set(lift.id, { now: 0 });
  else if (!pilot && !climbs.get(lift.id)?.now) climbs.delete(lift.id);   // nobody at the front any more: it runs out gently first, for the friends on the deck
  const mine = climbs.get(lift.id);
  if (pilot) go = lift.getProperty(FUEL) !== 0 ? stickOf(pilot).y * RISE : -SINK;
  if (mine) { const most = Math.abs(go) > Math.abs(mine.now) && go * mine.now >= 0 ? PICKUP : BRAKE; if (Math.abs(go - mine.now) > most) go = mine.now + Math.sign(go - mine.now) * most; }
  const ease = (left) => Math.min(Math.max(0.04, left / 5), left > 0.2 ? left / 2 : left);   // slower and slower toward the ground and a ceiling, and never into them: a push lasts two ticks
  if (go < 0) go = low ? 0 : -Math.min(-go, ease(gap));
  else if (go) { const room = roomAbove(lift); go = Math.min(go, ease(room), room / 2); }
  if (mine) mine.now = go;
  if (go) { holds.delete(lift.id); lift.applyImpulse({ x: 0, y: go, z: 0 }); return; }
  if (low) return;
  if (!holds.has(lift.id)) holds.set(lift.id, { y: lift.location.y, at: system.currentTick });
  hold(lift);
}

// ---- the drill and the roadster
export const CRAWL = 0.1, BITE = 10, ROLL = 0.9, HOP = 0.42;   // blocks a tick: the drill 2 a second, the roadster 18, and the fastest horse does 14.5; ticks between bites; the push up a block
const bites = new Map();   // drill id -> the ticks of its last bite and of the last one that broke something
const speeds = new Map();   // drill or car id -> how fast it goes now, below 0 backwards
const spots = new Map();   // drill or car id -> where it was up to SPAN ticks ago, how far it should have gone since, how much harder than its speed it is pushed on the ground, and whether something holds it
// half: from its middle to its front, top: blocks a tick forward, back: the same backwards, turn: degrees a tick, gain and brake: how much faster or slower it gets each tick
const SPAN = 4, DRAG = 1 / 0.546;   // ticks it measures over, because a position may be a tick or two late; the most the ground can slow a push
const hoppers = new Set([DRILL]);   // what has to hop up a block. The roadster rolls up by itself (minecraft:variable_max_auto_step); the first time that fails it hops from then on
const DRIVES = { [DRILL]: { half: 0.8, top: CRAWL, back: CRAWL, turn: 3, gain: 0.02, brake: 0.05 }, [CAR]: { half: 1.2, top: ROLL, back: ROLL / 2, turn: 8, gain: 0.045, brake: 0.09 } };
/** Every tick, or the ground would slow them between two pushes. */
export function tickDrives() {
  for (const m of fleet) if (DRIVES[m.typeId]) try { const fwd = drive(m, DRIVES[m.typeId]); const on = m.typeId === DRILL && m.getProperty(ON); if (m.typeId === DRILL) dig(m, on ? fwd : undefined); if (fwd && (!on || fwd.now < 0)) hopUp(m, fwd, DRIVES[m.typeId].half); } catch { /* unloaded, or packed up */ }
}
/** How fast did it really go? The game may slow a push before it moves the machine: then it is pushed harder. Only on the ground, in the air nothing slows it. */
function measure(m, spot) {
  const at = m.location, gone = Math.hypot(at.x - spot.at.x, at.z - spot.at.z);
  spot.still = spot.due > 0.2 && gone < spot.due * 0.1;
  if (spot.still || spot.due < 0.2) spot.push = 1;
  else if (spot.ground) spot.push = Math.max(1, Math.min(DRAG, spot.push * spot.due / gone));
  spot.at = at; spot.n = 0; spot.due = 0;
}
/** As on a horse (John, January 1: "if I press w it goes forwards, if I press s it goes backwards"): it goes where the stick points, seen from where the driver looks. To a side or ahead it turns its nose there; back, it backs up.
 *  Let go, nobody on it or no fuel: it runs out and stands. Returns the way it goes and how fast, or nothing. */
function drive(m, { top, back, turn, gain, brake }) {
  const rider = seatsOf(m).filter(isPlayer)[0], stick = rider && m.getProperty(FUEL) !== 0 ? stickOf(rider) : { x: 0, y: 0 }, size = Math.min(1, Math.hypot(stick.x, stick.y));
  let now = speeds.get(m.id) ?? 0, want = 0, yaw = m.getRotation().y;
  const spot = spots.get(m.id) ?? { at: m.location, n: 0, due: 0, push: 1, still: false }; spots.set(m.id, spot);
  spot.due += Math.abs(now); spot.ground = m.isOnGround && (spot.ground || !spot.n);
  if (++spot.n === SPAN) measure(m, spot);
  if (spot.still && Math.abs(now) > 0.2) now = Math.sign(now) * 0.2;   // against a wall: it doesn't shoot off when the way is free
  if (size) {
    const dir = stick.y < (now < 0 ? -0.2 : -0.5) * size ? -1 : 1;
    const by = ((rider.getRotation().y - Math.atan2(stick.x * dir, stick.y * dir) * 180 / Math.PI - yaw + 900) % 360) - 180;
    if (Math.abs(by) > 0.5) { yaw += Math.max(-turn, Math.min(turn, by)); m.setRotation({ x: 0, y: yaw }); }
    want = dir * size * (dir < 0 ? back : top) * Math.max(0.25, Math.cos(by * Math.PI / 180));   // slower in a sharp bend
  }
  const most = Math.abs(want) > Math.abs(now) && want * now >= 0 ? gain : brake;
  now += Math.max(-most, Math.min(most, want - now));
  if (m.getProperty(BACK) !== (now < 0 ? 1 : 0)) m.setProperty(BACK, now < 0 ? 1 : 0);
  if (!now) { speeds.delete(m.id); return undefined; }
  speeds.set(m.id, now);
  const a = yaw * Math.PI / 180, x = -Math.sin(a), z = Math.cos(a), v = m.getVelocity(), push = now * (m.isOnGround ? spot.push : 1);
  m.applyImpulse({ x: x * push - v.x, y: 0, z: z * push - v.z });
  return { x: x * Math.sign(now), z: z * Math.sign(now), now };
}
/** The drill bites into what's ahead as it crawls forward. */
function dig(drill, fwd) {
  const t = system.currentTick, ahead = fwd?.now > 0, last = bites.get(drill.id) ?? { at: -99, dug: -99 };
  if (ahead && t - last.at >= BITE) bites.set(drill.id, { at: t, dug: bite(drill, fwd) ? t : last.dug });
  const on = ahead && t - (bites.get(drill.id)?.dug ?? -99) <= 25 ? 1 : 0;   // longer than two bites, so the bit doesn't stutter on the way to the next block
  if (drill.getProperty("mcrpg:dig") !== on) drill.setProperty("mcrpg:dig", on);
}
const clicks = new Map();   // player id -> the tick of their last swing on the drill
/** world.afterEvents.playerSwingStart: its rider's attack switches the drill on and off (John, January 1). Holding the button on a block swings again and again: that counts once. */
world.afterEvents.playerSwingStart.subscribe(({ player, swingSource }) => {
  if (!ATTACKS.has(swingSource)) return;
  const drill = shipOf(player); if (drill?.typeId !== DRILL) return;
  const last = clicks.get(player.id) ?? -99, t = system.currentTick; clicks.set(player.id, t);
  if (t - last <= (swingSource === "Mine" ? 10 : 4)) return;
  const on = drill.getProperty(ON) ? 0 : 1; drill.setProperty(ON, on);
  FX.sound(drill.dimension, on ? "beacon.activate" : "beacon.deactivate", drill.location, { pitch: 1.8 });
  notify(player, on ? "§bDrill on." : "§bDrill off.");
  if (on && drill.getProperty(FUEL) === 0) refuse(player);
});
/** At the ballista and on the drill an attack is a button: it breaks no block. */
world.beforeEvents.playerBreakBlock.subscribe((ev) => { if (armed(ev.player)) ev.cancel = true; });
/** Where a single block stands in the roadster's way, or the drill's while it is off or backs up, with room above, it hops up onto it, as a horse would. The faster it goes, the earlier: it needs three ticks to get that high. Rays, because grass and flowers don't count. */
function hopUp(car, fwd, half) {
  if (!car.isOnGround || !hoppers.has(car.typeId) && !spots.get(car.id)?.still) return;
  const { x, y, z } = car.location, far = half + Math.max(0.3, Math.abs(fwd.now) * 6);
  const clear = (up, reach, s) => { const hit = car.dimension.getBlockFromRay({ x: x - fwd.z * s, y: y + up, z: z + fwd.x * s }, { x: fwd.x, y: 0, z: fwd.z }, { includePassableBlocks: false, includeLiquidBlocks: false, maxDistance: reach }); if (!hit) return reach; const b = hit.block.location, f = hit.faceLocation; return Math.hypot(b.x + f.x - x + fwd.z * s, b.z + f.z - z - fwd.x * s); };
  const WIDE = [0.2 - half, 0, half - 0.2], near = Math.min(...WIDE.map((s) => clear(0.3, far, s)));
  if (near >= far || WIDE.some((s) => clear(1.3, near + 0.7, s) < near + 0.7 || clear(2.1, near + 0.7, s) < near + 0.7)) return;
  hoppers.add(car.typeId);
  car.applyImpulse({ x: 0, y: HOP - car.getVelocity().y, z: 0 });
}
/** The tunnel ahead: 3 blocks wide and 3 high from the ground it stands on, as far as the tip of the bit. Blocks drop as if mined. Bedrock, portals and the like, chests and everything else that holds items, water and lava stay. */
export function bite(drill, fwd) {
  const { x, y, z } = drill.location, side = { x: -fwd.z, z: fwd.x }, dim = drill.dimension; let dug = 0;
  for (const d of [1.2, 2.2, 3.2]) for (let s = -1; s <= 1; s++) for (let u = 0; u < 3; u++) {
    const at = { x: Math.floor(x + fwd.x * d + side.x * s), y: Math.floor(y + 0.1) + u, z: Math.floor(z + fwd.z * d + side.z * s) };
    let b; try { b = dim.getBlock(at); } catch { continue; }
    if (!b || b.isAir || b.isLiquid || UNBREAKABLE.has(b.typeId) || b.getComponent?.("minecraft:inventory")) continue;
    try { dim.runCommand(`setblock ${at.x} ${at.y} ${at.z} air destroy`); dug++; } catch { /* unloaded */ }
  }
  if (dug) FX.sound(dim, "dig.stone", drill.location, { pitch: 0.8 });
  return dug;
}

// ---- the slot, the chest, and packing up
/** The crystals and the airship's chest in blocks: to the left, up and forward from the middle of the ship (tools/ships/model.py), with ROOM to miss them a little. */
const ROOM = 0.2, OPENS = { [PLANE]: [[[-0.25, 0.56, -1.38], [0.25, 1.56, -0.87]]], [AIRSHIP]: [[[0.06, 1, 1.25], [0.81, 1.68, 1.94]], [[-0.44, 0.97, -0.69], [0.44, 1.88, 0.19]]], [RAFT]: [[[-0.38, 0.66, -2], [0.38, 1.47, -1.37]]], [LIFT]: [[[-1, 0.62, -0.9], [-0.5, 1.6, -0.35]]], [CAR]: [[[-0.44, 0.44, 2], [0.44, 1.2, 2.3]]], [DRILL]: [[[-0.25, 0.62, -0.31], [0.25, 1.4, 0.19]]], [BALLISTA]: [[[0.44, 0.56, -0.75], [0.94, 1.35, -0.25]]] };
/** Does this player look at one of them? A line from the eyes against the boxes, turned with the ship. */
export function atSlot(player, ship) {
  const yaw = ship.getRotation().y * Math.PI / 180, turned = ({ x, y, z }) => [x * Math.cos(yaw) + z * Math.sin(yaw), y, z * Math.cos(yaw) - x * Math.sin(yaw)];
  const from = turned(V.sub(player.getHeadLocation(), ship.location)), dir = turned(player.getViewDirection());
  return OPENS[ship.typeId].some(([low, high]) => {
    let near = 0, far = 8;
    for (let i = 0; i < 3; i++) {
      const a = (low[i] - ROOM - from[i]) / (dir[i] || 1e-9), b = (high[i] + ROOM - from[i]) / (dir[i] || 1e-9);
      near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
    }
    return near <= far;
  });
}
/** Nobody aboard and nothing in the chest. The crystal doesn't count: it comes back to you. */
const clear = (ship) => { const box = boxOf(ship); for (let i = 1; i < box.size; i++) if (box.getItem(i)) return false; return !seatsOf(ship).length; };

/** world.beforeEvents.playerInteractWithEntity. Crouching at a ship: the game opens its slot and chest. Only with an empty hand, away from the crystal and the chest, and with nothing in the chest is it packed up instead, so nothing can be lost. */
export function onShip(ev) {
  const { player, target: ship } = ev;
  if (!BURNS[ship?.typeId] || !player.isSneaking) return false;
  const s = st(player), again = system.currentTick - (s.sentAwayAt ?? -99) <= 8;   // holding the button repeats it
  s.sentAwayAt = system.currentTick;   // this press doesn't cast (send_away.js)
  // the raft and the lift only on the ground, never the floor under your feet
  let pack = false; try { pack = !ev.itemStack && clear(ship) && !atSlot(player, ship) && !((ship.typeId === RAFT || ship.typeId === LIFT) && ship.getProperty(HEIGHT)); } catch { /* unloaded */ }
  if (pack) ev.cancel = true;
  if (!again && (pack || ship.typeId === AIRSHIP)) system.run(() => { try { (pack ? packUp : lift)(player, ship); } catch { /* left, or unloaded */ } });
  return true;
}
function packUp(player, ship) {
  if (!ship.isValid || !player.isValid || !clear(ship)) return;   // somebody was quicker
  const crystal = boxOf(ship).getItem(SLOT), kind = ship.typeId.split(":")[1];
  FX.sound(ship.dimension, "random.pop", ship.location, { pitch: 0.8 });
  ship.remove(); giveItem(player, kind); if (crystal) give(player, crystal);
}
function lift(player, ship) {
  if (!lids.has(ship.id)) FX.sound(ship.dimension, "random.chestopen", ship.location, { volume: 0.5 });
  ship.setProperty(LID, 1);
  lids.set(ship.id, { ship, player, at: player.location, look: player.getRotation(), since: system.currentTick });
}
