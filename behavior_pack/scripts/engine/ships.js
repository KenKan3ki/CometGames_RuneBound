// The Rune Plane and the Rune Airship. The game flies them (entities/rune_plane.json, rune_airship.json, made by tools/ships/build.py); this looks after
//   who is aboard   a hint, and slow falling until you land when you get off in the air. The ships have no gravity, as the Sky Manta and the Happy Ghast
//                   don't, so an empty one is brought down here
//   the fuel        Refined Amethyst from the bags of the people aboard (fuel.js), while it flies. Without it the ship floats down, with everybody in it
//   the chest       the airship's. The game opens it, as a chest boat's; here is its lid, and packing the airship up, which takes the same press
import { system, world } from "@minecraft/server";
import { slow, soft } from "./beasts.js";
import { giveItem, inventoryOf } from "./book.js";
import * as FX from "./fx.js";
import { goOut, wake } from "./fx_rune.js";
import { fuelOf, burn } from "./fuel.js";
import { notify } from "./notify.js";
import { isPlayer } from "./player.js";
import { refuse } from "./refuse.js";
import { st } from "./state.js";
import * as V from "./vec.js";

const PLANE = "mcrpg:rune_plane", AIRSHIP = "mcrpg:rune_airship";
export const SHIPS = new Set([PLANE, AIRSHIP]);
/** What each one burns every SIP seconds it flies, of the 100 in a crystal. With the little that comes back by itself on the way, one lasts 5 minutes in the plane (about 3,900 blocks) and 10 in the airship (about 3,500). */
export const BURNS = { [PLANE]: 2.25, [AIRSHIP]: 1.25 }, SIP = 6;
const LAST = 10;     // sips left when the light starts to flicker: the last minute
const ENOUGH = 10;   // a dry one wakes with this much fuel, not with the first drop that comes back: it would hop
const HEIGHT = "mcrpg:height", NEAR = 4;   // 0 on the ground, 1 less than NEAR blocks above it, 2 higher
const FUEL = "mcrpg:fuel", LID = "mcrpg:chest";   // 0 dry, 1 the last minute, 2 enough; 1 while the lid is up
const VOID = 5;      // blocks above the bottom of the world: nothing sinks further, or the airship's chest would be lost with it
const aboard = new Map();   // player id -> the kind of ship
const trips = new Map();    // ship id -> { paid: seconds of flight that are paid for, at: where it was a second ago }
const lids = new Map();     // ship id -> { ship, player, at, look, since }: who opened the chest, and how they stood
let fleet = [];
const seatsOf = (ship) => ship.getComponent("minecraft:rideable")?.getRiders() ?? [];
const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return SHIPS.has(e?.typeId) ? e : undefined; } catch { return undefined; } };
const creative = (player) => { try { return /creative/i.test(String(player.getGameMode())); } catch { return false; } };

/** Every second, for each player. */
export function tickShips(player) {
  const ship = shipOf(player);
  if (!ship) {
    const left = aboard.get(player.id);
    if (!aboard.delete(player.id)) return;
    soft(player);
    notify(player, left === AIRSHIP ? "§bCrouch and use it to open the chest. §7With the chest and your hand empty, aim at the hull to pack it up." : "§7Crouch and use it with an empty hand to pack it up.");
    return;
  }
  slow(player);   // so the second before we see that you got off is soft too
  if (aboard.has(player.id)) return;
  aboard.set(player.id, ship.typeId);
  if (seatsOf(ship)[0]?.id !== player.id) return;
  notify(player, "§bLook where you want to fly. §7Jump takes you up. It burns Refined Amethyst from your bag.");
  if (ship.getProperty(FUEL) === 0) refuse(player);
}

/** Every machine of a family in the loaded world. */
export const loaded = (family) => ["overworld", "nether", "the_end"].flatMap((d) => { try { return world.getDimension(d).getEntities({ families: [family] }); } catch { return []; } });
/** Every second. */
export function findShips() {
  fleet = loaded("rune_ship");
  const here = new Set(fleet.map((e) => e.id));
  for (const id of trips.keys()) if (!here.has(id)) trips.delete(id);
  for (const ship of fleet) try {
    feed(ship);
    if (ship.typeId === AIRSHIP && ship.getProperty(LID) && !lids.has(ship.id)) ship.setProperty(LID, 0);   // the world was closed with the lid up
  } catch { /* unloaded, or packed up */ }
}

/** A second of fuel. The pilot's crystals go first, then the others'. In creative it's free. */
function feed(ship) {
  const crew = seatsOf(ship).filter(isPlayer), was = ship.getProperty(FUEL), sip = BURNS[ship.typeId];
  const trip = trips.get(ship.id) ?? { paid: 0, at: ship.location }, flies = ship.getProperty(HEIGHT) > 0 || V.dist(trip.at, ship.location) > 0.5;
  trips.set(ship.id, { paid: trip.paid, at: ship.location });
  if (!crew.length) return;
  const free = crew.some(creative), left = () => (free ? Infinity : crew.reduce((n, p) => n + fuelOf(p, sip), 0));
  let paid = trip.paid, has = was === 0 ? left() >= ENOUGH : paid > 0 || left() >= sip;
  if (has && was && flies && !free) {
    if (paid <= 0) { has = crew.some((p) => burn(p, sip)); paid = has ? SIP : 0; }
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

/** Every other tick: how high each one is, for its legs and Lift runes; one in the air that's empty or out of fuel sinks until it stands; and the chest's lid. */
export function tickFleet() {
  for (const ship of fleet) try {
    const { x, y, z } = ship.location, hit = ship.dimension.getBlockFromRay({ x, y: y + 0.1, z }, { x: 0, y: -1, z: 0 }, { includePassableBlocks: false, includeLiquidBlocks: true, maxDistance: NEAR });
    const gap = hit ? y - hit.block.location.y - hit.faceLocation.y : Infinity, height = ship.isOnGround || gap < 0.35 ? 0 : hit ? 1 : 2;
    if (ship.getProperty(HEIGHT) !== height) ship.setProperty(HEIGHT, height);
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

// ---- the airship's chest
/** The chest on the deck in blocks: to the left, up and forward from the middle of the ship (tools/ships/model.py), with room to miss it a little. */
const BOX = { low: [0.06, 1, 1.25], high: [0.81, 1.68, 1.94], room: 0.4 };
/** Does this player look at the chest? A line from the eyes against the box, turned with the ship. */
export function atChest(player, ship) {
  const yaw = ship.getRotation().y * Math.PI / 180, turned = ({ x, y, z }) => [x * Math.cos(yaw) + z * Math.sin(yaw), y, z * Math.cos(yaw) - x * Math.sin(yaw)];
  const from = turned(V.sub(player.getHeadLocation(), ship.location)), dir = turned(player.getViewDirection()); let near = 0, far = 8;
  for (let i = 0; i < 3; i++) {
    const a = (BOX.low[i] - BOX.room - from[i]) / (dir[i] || 1e-9), b = (BOX.high[i] + BOX.room - from[i]) / (dir[i] || 1e-9);
    near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
  }
  return near <= far;
}
const chestOf = (ship) => ship.getComponent("minecraft:inventory").container;
const clear = (ship) => { const c = chestOf(ship); return c.emptySlotsCount === c.size && !seatsOf(ship).length; };

/** world.beforeEvents.playerInteractWithEntity. Crouching at an airship: the game opens its chest. Only with an empty hand, away from the chest, and with nothing in it is the airship packed up, so nothing can be lost. */
export function onAirship(ev) {
  const { player, target: ship } = ev;
  if (ship?.typeId !== AIRSHIP || !player.isSneaking) return false;
  const s = st(player), again = system.currentTick - (s.sentAwayAt ?? -99) <= 8;   // holding the button repeats it
  s.sentAwayAt = system.currentTick;   // this press doesn't cast (send_away.js)
  let pack = false; try { pack = !ev.itemStack && clear(ship) && !atChest(player, ship); } catch { /* unloaded */ }
  if (pack) ev.cancel = true;
  if (!again) system.run(() => { try { (pack ? packUp : lift)(player, ship); } catch { /* left, or unloaded */ } });
  return true;
}
function packUp(player, ship) {
  if (!ship.isValid || !player.isValid || !clear(ship)) return;   // somebody was quicker
  FX.sound(ship.dimension, "random.pop", ship.location, { pitch: 0.8 });
  giveItem(player, "rune_airship"); ship.remove();
}
function lift(player, ship) {
  if (!lids.has(ship.id)) FX.sound(ship.dimension, "random.chestopen", ship.location, { volume: 0.5 });
  ship.setProperty(LID, 1);
  lids.set(ship.id, { ship, player, at: player.location, look: player.getRotation(), since: system.currentTick });
}
