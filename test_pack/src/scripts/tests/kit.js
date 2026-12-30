// What the tests share: a running test (T), places to put things, items to hand out, and Runebound's own classes and weapons.
import { BlockPermutation, EnchantmentType, EquipmentSlot, GameMode, ItemStack, system } from "@minecraft/server";
import { classOf, markStarted, progressOf, resMax, setClass, setRes } from "../engine/classes.js";
import { readGear, writeGear } from "../engine/gear.js";
import { learn } from "../skills/learn.js";
import { GATES } from "../engine/levels.js";
import { notify } from "../engine/notify.js";
import { all } from "../engine/registry.js";
import { plainTrinket } from "../engine/compass.js";
import { dismissAll } from "../engine/summons.js";

export const TAG = "rbtest";
export const DUMMY = "rbtest:dummy";
export const BOOK = "rbtest:book";
export const attempt = (what, fn) => { try { return fn(); } catch (e) { console.warn(`[test] ${what}: ${e}\n${e?.stack ?? ""}`); return undefined; } };

export const bagOf = (p) => p.getComponent("minecraft:inventory").container;
export function countOf(p, typeId) {
  const bag = bagOf(p);
  let n = 0;
  for (let i = 0; i < bag.size; i++) { const it = bag.getItem(i); if (it?.typeId === typeId && !it.nameTag?.startsWith("§r§g§h§r")) n += it.amount; }   // not a screen's picture
  return n;
}
export const deviceOf = (p) => { try { return { Console: "PS5", Mobile: "phone", Desktop: "PC" }[p.clientSystemInfo.platformType] ?? "PC"; } catch { return "PC"; } };
export const inputOf = (p) => { try { return { Touch: "touch", Gamepad: "pad", KeyboardAndMouse: "keys" }[p.inputInfo.lastInputModeUsed] ?? "?"; } catch { return "?"; } };
/** "use" the way this player presses it. */
export const useWord = (p) => ({ touch: "tap and hold the screen", pad: "press L2 (left trigger)" })[inputOf(p)] ?? "right-click";
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** One player's running test. Everything it started or placed goes away with it. */
export class T {
  /** @param {import("@minecraft/server").Player} player @param {any} test @param {any} d what's kept of it (JSON) */
  constructor(player, test, d = {}) {
    this.p = player; this.test = test; this.d = d;
    /** @type {number[]} */ this.runs = [];
    /** @type {{ dim: import("@minecraft/server").Dimension, at: import("@minecraft/server").Vector3 }[]} */ this.placed = [];
    /** @type {Map<string, number>} */ this.given = new Map();
    /** @type {Set<string>} */ this.worn = new Set();
    this.over = false;
    /** @type {(() => any) | undefined} */ this.question = undefined;
    /** @type {number | undefined} */ this.slot = undefined;
  }
  say(text) { attempt("say", () => this.p.sendMessage(`§b[Test]§r ${text}`)); }
  /** A short line on the screen, and a sound. */
  good(text) { notify(this.p, `§a${text}`); this.sound("random.orb"); }
  bad(text) { notify(this.p, `§c${text}`); this.sound("note.bass"); }
  sound(id, pitch = 1) { try { this.p.playSound(id, { pitch }); } catch { /* left */ } }
  later(ticks, fn) { this.runs.push(system.runTimeout(() => { if (!this.over && this.p.isValid) attempt(this.test.id, fn); }, ticks)); }
  every(ticks, fn) { this.runs.push(system.runInterval(() => { if (!this.over && this.p.isValid) attempt(this.test.id, fn); }, ticks)); }

  /** The ground `far` blocks in front of the player (and `side` blocks to the right). straight: along the blocks, so things side by side never share one. */
  spot(far, side = 0, straight = false) {
    const v = this.p.getViewDirection(), n = Math.hypot(v.x, v.z) || 1, l = this.p.location;
    const f = !straight ? { x: v.x / n, z: v.z / n } : Math.abs(v.x) > Math.abs(v.z) ? { x: Math.sign(v.x), z: 0 } : { x: 0, z: Math.sign(v.z) || 1 };
    return this.ground({ x: l.x + f.x * far - f.z * side, y: l.y, z: l.z + f.z * far + f.x * side });
  }
  ground(at) {
    const x = Math.floor(at.x), z = Math.floor(at.z), solid = (y) => { const b = this.p.dimension.getBlock({ x, y, z }); return b ? !b.isAir && !b.isLiquid : true; };
    let y = Math.floor(at.y);
    for (let k = 0; k < 4 && solid(y); k++) y++;
    for (let k = 0; k < 8 && !solid(y - 1); k++) y--;
    return { x: x + 0.5, y, z: z + 0.5 };
  }
  spawn(typeId, at) {
    const e = this.p.dimension.spawnEntity(typeId, at);
    e.addTag(TAG);
    return e;
  }
  /** Put a block in a free place. It's taken away again when the test ends. */
  put(typeId, at, states) {
    const b = this.p.dimension.getBlock(at);
    if (!b || !(b.isAir || /grass|flower|fern|snow_layer/.test(b.typeId) && b.typeId !== "minecraft:grass_block")) throw new Error(`no room for ${typeId}`);
    b.setPermutation(BlockPermutation.resolve(typeId, states));
    this.placed.push({ dim: this.p.dimension, at: { ...b.location } });
    return b.location;
  }
  /** Give items. They're taken back when the test ends. */
  give(item, n = 1) {
    const stack = typeof item === "string" ? new ItemStack(item, n) : item;
    this.given.set(stack.typeId, (this.given.get(stack.typeId) ?? 0) + stack.amount);
    const left = bagOf(this.p).addItem(stack);
    if (left) this.p.dimension.spawnItem(left, this.p.location);
  }
  /** Put this in a free place of the hotbar and hold it. */
  hold(item) {
    const stack = typeof item === "string" ? new ItemStack(item, 1) : item, bag = bagOf(this.p);
    let slot = this.slot ?? [0, 1, 2, 3, 4, 5, 6, 7, 8].find((i) => !bag.getItem(i));
    slot ??= bag.getItem(0)?.typeId === BOOK ? 1 : 0;   // a full hotbar
    const was = bag.getItem(slot);
    if (was && !this.given.has(plainTrinket(was.typeId))) {   // something of his: it moves to the bag
      bag.setItem(slot, undefined);
      const left = bag.addItem(was);
      if (left) this.p.dimension.spawnItem(left, this.p.location);
    }
    this.slot = slot;
    this.given.set(stack.typeId, Math.max(1, this.given.get(stack.typeId) ?? 0));
    bag.setItem(slot, stack);
    this.p.selectedSlotIndex = slot;
  }
  /** Wear these: [[slot, item], ...]. His own armor goes in his bag first, so it's safe if he leaves the world now. */
  wear(list) {
    const eq = this.p.getComponent("minecraft:equippable");
    let own = false;
    for (const [slot, item] of list) {
      const was = eq.getEquipment(slot), stack = typeof item === "string" ? new ItemStack(item, 1) : item;
      if (was && !this.worn.has(was.typeId)) {
        own = true;
        const left = bagOf(this.p).addItem(was);
        if (left) this.p.dimension.spawnItem(left, this.p.location);
      }
      this.worn.add(stack.typeId);
      eq.setEquipment(slot, stack);
    }
    if (own) this.say("Your own armor is in your bag.");
  }
  end() {
    this.over = true;
    for (const id of this.runs) system.clearRun(id);
    attempt("clear", () => dismissAll(this.p));
    attempt("clear", () => { for (const e of this.p.dimension.getEntities({ tags: [TAG], location: this.p.location, maxDistance: 96 })) e.remove(); });
    attempt("clear", () => { for (const e of this.p.dimension.getEntities({ type: "minecraft:item", location: this.p.location, maxDistance: 32 })) if (e.getComponent("minecraft:item")?.itemStack.typeId.startsWith("rbtest:")) e.remove(); });
    for (const { dim, at } of this.placed) attempt("clear", () => dim.setBlockType(at, "minecraft:air"));
    attempt("clear", () => {   // the armor: what's worn, or what he took off
      const eq = this.p.getComponent("minecraft:equippable");
      for (const slot of [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet]) {
        const id = eq.getEquipment(slot)?.typeId;
        if (this.worn.delete(id)) eq.setEquipment(slot, undefined);
      }
    });
    attempt("clear", () => {
      const bag = bagOf(this.p);
      for (const [typeId, n] of this.given) {
        let left = n;
        for (let i = 0; i < bag.size && left > 0; i++) {
          const it = bag.getItem(i);
          if (plainTrinket(it?.typeId) !== typeId) continue;   // the compass is another item at every turn
          const some = Math.min(left, it.amount);
          left -= some;
          if (it.amount > some) { it.amount -= some; bag.setItem(i, it); } else bag.setItem(i, undefined);
        }
      }
    });
  }

  now() { return system.currentTick; }

  // ---- Runebound ----
  /** Be this class at level 50 with every skill learned, in survival, with a full bar and full health for as long as the test runs. */
  be(cls) {
    const p = this.p, prog = progressOf(p);
    prog[cls] = { lvl: 50, xp: 0, mastery: 0 };
    p.setDynamicProperty("mcrpg:prog", JSON.stringify(prog));
    p.setDynamicProperty("mcrpg:gates", JSON.stringify(GATES.map((g) => g.lvl)));
    for (const d of all()) if (d.type === "spell" && (!d.cls || d.cls === cls)) learn(p, d.id);
    markStarted(p);
    setClass(p, cls);
    this.survive();
    if (!this.filling) { this.filling = true; this.every(20, () => this.fill()); }
    this.fill();
  }
  fill() { const p = this.p, c = classOf(p); if (c) setRes(p, c, resMax(p, c)); try { p.getComponent("minecraft:health").resetToMaxValue(); } catch { /* dead */ } }
  survive() { if (this.p.getGameMode() !== GameMode.Survival) { this.p.setGameMode(GameMode.Survival); this.say("You're in survival now, because the tests need it."); } }
  /** A weapon with skills on it: weapon("mcrpg:wand", { use: ["fireball"] }) */
  weapon(typeId, binds = {}) {
    const stack = new ItemStack(typeId, 1), data = readGear(stack, "hand");
    for (const [action, ids] of Object.entries(binds)) ids.forEach((id, i) => { data.binds[action][i] = id; });
    writeGear(stack, data);
    return stack;
  }
  enchant(stack, list) { attempt("enchant", () => stack.getComponent("minecraft:enchantable").addEnchantments(list.map(([id, level]) => ({ type: new EnchantmentType(id), level })))); return stack; }
}
