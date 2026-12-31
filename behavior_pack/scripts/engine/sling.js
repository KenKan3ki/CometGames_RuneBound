// The Rune Sling: get on, look where you want to go, and after three chimes it throws you there. The machine is made by tools/ships/build.py
// (entities/rune_sling.json); mcrpg:throw tells its animation what to do: 0 ready, 1 somebody is about to be thrown, 2 thrown, the arm goes back.
// The flight and the soft landing are the Vine Hook's (hurl in vine_hook.js).
import { system } from "@minecraft/server";
import { makeCtx } from "./api.js";
import { classOf } from "./classes.js";
import * as FX from "./fx.js";
import { notify } from "./notify.js";
import { loaded } from "./ships.js";
import { hurl } from "./vine_hook.js";

const THROW = "mcrpg:throw", WAIT = 60, BACK = 80, TURN = 8;   // ticks until it throws, ticks until it's ready again, degrees it turns in two ticks
const SPEED = 2.3, LOW = 25, HIGH = 70;   // blocks a tick, about 50 blocks far at 45 degrees (0.72.1; it was 2.2 before the flight got Minecraft's own gravity); it never throws flatter than LOW or steeper than HIGH
const clocks = new Map();   // sling id -> ticks since it began to wait or to go back
let slings = [];

/** Every second. */
export function findSlings() {
  slings = loaded("rune_sling");
  const here = new Set(slings.map((e) => e.id));
  for (const id of clocks.keys()) if (!here.has(id)) clocks.delete(id);
}

/** The speed it throws you with, from where you look. */
export function aimOf({ x, y }) {
  const up = Math.max(LOW, Math.min(HIGH, -x)) * Math.PI / 180, yaw = y * Math.PI / 180, flat = Math.cos(up) * SPEED;
  return { x: -Math.sin(yaw) * flat, y: Math.sin(up) * SPEED, z: Math.cos(yaw) * flat };
}

/** Every other tick. */
export function tickSlings() {
  for (const e of slings) try {
    const seat = e.getComponent("minecraft:rideable"), rider = seat.getRiders().find((r) => r.typeId === "minecraft:player"), was = e.getProperty(THROW), t = (clocks.get(e.id) ?? 0) + 2;
    const go = (state) => { clocks.set(e.id, 0); e.setProperty(THROW, state); };
    if (was === 2) { if (t >= BACK) go(0); else clocks.set(e.id, t); continue; }
    if (!rider) { if (was) go(0); continue; }
    if (!was) { go(1); notify(rider, "§bLook where you want to go. §7Get off if you change your mind."); continue; }
    clocks.set(e.id, t);
    const look = rider.getRotation(), yaw = e.getRotation().y, by = ((look.y - yaw + 540) % 360 + 360) % 360 - 180;
    if (Math.abs(by) > 1) e.setRotation({ x: 0, y: yaw + Math.max(-TURN, Math.min(TURN, by)) });
    if (t < WAIT) { if (t % 20 === 10) FX.sound(e.dimension, "chime.amethyst_block", e.location, { pitch: 0.7 + t / 70 }); continue; }
    go(2);
    seat.ejectRider(rider);
    FX.sound(e.dimension, "random.bow", e.location, { pitch: 0.5 }); FX.sound(e.dimension, "item.trident.riptide_1", e.location);
    FX.burst(e.dimension, { ...e.location, y: e.location.y + 1.5 }, FX.elementOf("arcane"), { count: 10, speed: 3 });
    system.runTimeout(() => { if (rider.isValid) hurl(makeCtx(rider, "other", { cls: classOf(rider) }).sure(), rider, aimOf(look)); }, 1);   // a tick later, when you're out of the seat
  } catch { /* unloaded, or packed up */ }
}
