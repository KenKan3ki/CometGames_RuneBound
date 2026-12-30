// Works out what a fishing line brought in. The game has no "caught a fish" event, so this puts three things together:
//   the bobber (minecraft:fishing_hook) goes away + a NEW item appears at its place + both in the same moment = a catch.
// It also writes down how far apart those were, and whether the bobber dipped first, so the numbers can be set from a real test.
import { world, system } from "@minecraft/server";

export const HOOK = "minecraft:fishing_hook";
export const NEAR = 2.5;      // blocks between the bobber's last place and the new item
export const SAME = 2;        // ticks between the two
const DIP = -0.08;            // blocks a tick: the bobber is pulled under
const DIP_TICKS = 45;         // a bite lasts about 2 seconds

const hooks = new Map();      // entity id -> what we know about that line
let items = [];               // items that just appeared
const listeners = [];
export const seenBy = { spawnEvent: 0, removeEvent: 0, polled: 0, owner: 0 };

export function onReel(fn) { listeners.push(fn); }
export function lines() { return [...hooks.values()]; }

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const safe = (fn, other) => { try { return fn(); } catch { return other; } };

function ownerOf(hook) {
  const o = safe(() => hook.getComponent("minecraft:projectile")?.owner);
  if (o?.typeId === "minecraft:player") { seenBy.owner++; return o; }
  // Otherwise the nearest player who holds a rod.
  let best, dist = 64;
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== hook.dimension.id || !holdsRod(p)) continue;
    const d = far(p.location, hook.location);
    if (d < dist) { best = p; dist = d; }
  }
  return best;
}

export function holdsRod(p) {
  return safe(() => {
    const eq = p.getComponent("minecraft:equippable");
    return ["Mainhand", "Offhand"].some((s) => eq.getEquipment(s)?.typeId === "minecraft:fishing_rod");
  }, false);
}

function track(hook, how) {
  if (hooks.has(hook.id)) return;
  const owner = ownerOf(hook);
  if (!owner) return;
  seenBy[how]++;
  hooks.set(hook.id, {
    id: hook.id, hook, owner, dim: hook.dimension.id, at: { ...hook.location }, start: system.currentTick,
    still: 0, wet: false, dip: -999, dipSpeed: 0, gone: undefined,
  });
}

function goneNow(h, how) {
  if (h.gone !== undefined) return;
  h.gone = system.currentTick;
  h.how = how;
}

world.afterEvents.entitySpawn.subscribe((e) => {
  const t = safe(() => e.entity.typeId);
  if (t === HOOK) return void safe(() => track(e.entity, "spawnEvent"));
  if (t !== "minecraft:item" || e.cause === "Loaded" || !hooks.size) return;
  safe(() => items.push({
    id: e.entity.id, entity: e.entity, at: { ...e.entity.location }, dim: e.entity.dimension.id, tick: system.currentTick,
    stack: e.entity.getComponent("minecraft:item")?.itemStack,
  }));
});

world.beforeEvents.entityRemove.subscribe((e) => {
  const h = safe(() => hooks.get(e.removedEntity.id));
  if (!h) return;
  safe(() => { h.at = { ...e.removedEntity.location }; });
  if (h.gone === undefined) seenBy.removeEvent++;
  goneNow(h, "event");
});

system.runInterval(() => {
  const now = system.currentTick;
  for (const p of world.getAllPlayers()) {
    if (!holdsRod(p)) continue;
    // The spawn event should be enough. This finds the bobber if it isn't.
    safe(() => { for (const e of p.dimension.getEntities({ type: HOOK, location: p.location, maxDistance: 48 })) track(e, "polled"); });
  }
  for (const h of hooks.values()) {
    if (h.gone === undefined) {
      if (!safe(() => h.hook.isValid, false)) { goneNow(h, "poll"); continue; }
      safe(() => {
        const at = h.hook.location, v = h.hook.getVelocity().y, wet = h.hook.isInWater;
        h.at = { ...at };
        h.wet = h.wet || wet;
        if (h.still >= 10 && v < DIP) { h.dip = now; h.dipSpeed = Math.min(h.dipSpeed, v); }
        h.still = Math.abs(v) < 0.08 ? h.still + 1 : h.still >= 10 && now - h.dip < DIP_TICKS ? h.still : 0;
      });
    } else if (now - h.gone > SAME) {
      hooks.delete(h.id);
      decide(h);
    }
  }
  items = items.filter((i) => now - i.tick <= SAME * 2 + 2);
}, 1);

function decide(h) {
  let best;
  for (const i of items) {
    if (i.used || i.dim !== h.dim) continue;
    const d = far(i.at, h.at), late = i.tick - h.gone;
    if (Math.abs(late) > SAME) continue;
    if (!best || d < best.d) best = { item: i, d, late };
  }
  const hit = best && best.d <= NEAR ? best : undefined;
  if (hit) hit.item.used = true;
  const r = {
    player: h.owner, caught: !!hit, stack: hit?.item.stack, entity: hit?.item.entity, itemId: hit?.item.id,
    nearest: best?.d, late: best?.late, how: h.how, wet: h.wet, at: h.at, dim: h.dim, ticks: h.gone - h.start,
    dipped: h.gone - h.dip <= DIP_TICKS, dipSpeed: h.dipSpeed,
  };
  for (const fn of listeners) fn(r);
}

const FISH = new Set(["cod", "salmon", "tropical_fish", "pufferfish"].map((n) => "minecraft:" + n));
const TREASURE = new Set(["bow", "enchanted_book", "name_tag", "nautilus_shell", "saddle"].map((n) => "minecraft:" + n));
export function kindOf(stack) {
  if (!stack) return "unknown";
  if (FISH.has(stack.typeId)) return "fish";
  if (TREASURE.has(stack.typeId)) return "treasure";
  if (stack.typeId === "minecraft:fishing_rod" && safe(() => stack.getComponent("minecraft:enchantable")?.getEnchantments().length)) return "treasure";
  return "junk";
}
