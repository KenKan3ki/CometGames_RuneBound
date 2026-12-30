// 16. The bonuses of John's own armor sets (Runebound 0.50.0), and 17. the new seals (0.51.0): what only the real game can answer.
import { EquipmentSlot, ItemStack, world } from "@minecraft/server";
import { activeImbue } from "../engine/imbue.js";
import { readGear, writeGear } from "../engine/gear.js";
import { attempt, bagOf, countOf, DUMMY, useWord } from "./kit.js";

const HUSK = "minecraft:husk", SWORD = "minecraft:iron_sword";
const PIECES = [[EquipmentSlot.Head, "helmet"], [EquipmentSlot.Chest, "chestplate"], [EquipmentSlot.Legs, "leggings"], [EquipmentSlot.Feet, "boots"]];
const setOf = (name) => PIECES.map(([slot, piece]) => /** @type {[any, any]} */ ([slot, `${name}_${piece}`]));
const yes = (v) => (v === undefined ? "?" : +v), one = (v) => (v === undefined ? "?" : v.toFixed(1)), mean = (l) => (l?.length ? l.reduce((a, b) => a + b, 0) / l.length : undefined);
const hpOf = (e) => { try { return e?.isValid ? e.getComponent("minecraft:health") : undefined; } catch { return undefined; } };
/** Is this the test's husk? It's put back at full health, so it never dies in the middle. */
const heal = (e) => { try { hpOf(e)?.resetToMaxValue(); } catch { /* gone */ } };
function sealed(typeId, part, seals) {
  const stack = new ItemStack(typeId, 1), data = readGear(stack, part);
  seals.forEach((id, i) => { data.seals[i] = id; });
  writeGear(stack, data);
  return stack;
}
/** What both tests share: steps in a row, "It doesn't work", and skipping. */
const stepped = (SAY, go, end = (t) => t.done()) => {
  const order = Object.keys(SAY);
  const next = (t) => {
    t.question = undefined;
    const step = order[order.indexOf(t.d.step) + 1];
    if (!step) return end(t);
    t.sound("random.levelup");
    return begin(t, step);
  };
  const begin = (t, step) => { t.d.step = step; t.w = {}; go(t, step); t.say(SAY[step](t)); };   // t.w: what this step alone needs
  return { next, begin, lines: (t) => [`Step ${order.indexOf(t.d.step) + 1} of ${order.length}`, SAY[t.d.step](t)],
    buttons: (t) => [["It doesn't work", () => { t.d.no = [...(t.d.no ?? []), t.d.step]; next(t); }], ["Skip this step", () => next(t)]] };
};
const verdict = (d, must) => (d.no || must.includes(false) ? "bad" : must.includes(undefined) ? "part" : "ok");
const no = (d) => (d.no ? ` no: ${d.no.join(",")}` : "");

// ---------------------------------------------------------------- 16. armor
const MAP = "minecraft:empty_map", HELMET = "origami:atlas_helmet";
const A = stepped({
  craft: () => "Open the crafting table. Make 2 empty maps out of the paper (9 each), then put both maps and the iron helmet in the grid and take the Atlas helmet.",
  speed: () => "You wear the Atlas armor now. Hit the dummy once, then walk around. After about 10 seconds you should get faster.",
  weak: (t) => `You're a Vanguard in Castle armor. Let the husk hit you twice. Then go close to it and ${useWord(t.p)} with the mace.`,
}, (t, step) => {
  if (step === "craft") {
    t.put("minecraft:crafting_table", t.spot(3));
    t.give("minecraft:paper", 18); t.give("minecraft:iron_helmet");
    t.given.set(MAP, 2); t.given.set(HELMET, 1);   // what he makes goes too
  } else if (step === "speed") {
    t.be("ranger"); t.wear(setOf("origami:atlas")); t.hold("minecraft:bow");
    t.w.dummy = t.spawn(DUMMY, t.spot(4));
  } else {
    attemptRemove(t.w.dummy);
    t.be("vanguard"); t.wear(setOf("mcrpg:castle")); t.hold(t.weapon("minecraft:mace", { use: ["earthbind"] }));
    t.d.before = []; t.d.after = [];
    t.every(5, () => t.d.step === "weak" && t.fill());
    t.husk = t.spawn(HUSK, t.spot(5));
  }
});
// The short second try. John: "Non of the armors for any class appeared": 231 recipes had no "unlock", so the game threw them away (0.66.0). A class helmet, the Atlas
// helmet with ready-made maps, then a map by itself, because 1.0.8 couldn't tell which of those failed.
const KNIGHT = "mcrpg:knight_helmet", MADE = { knight: KNIGHT, atlas: HELMET, map: MAP };
const R = stepped({
  knight: () => "Open the crafting table and its Equipment tab. Look for the Knight Helmet in the list, then make it: an iron helmet and 2 white wool.",
  atlas: () => "Now the Atlas helmet, from the other iron helmet and the 2 empty maps.",
  map: () => "Last one: 9 paper, one in each place of the grid. Take the empty map.",
}, (t, step) => {
  if (step === "knight") { t.give("minecraft:iron_helmet"); t.give("minecraft:white_wool", 2); } else if (step === "atlas") { t.give("minecraft:iron_helmet"); t.give(MAP, 2); } else t.give("minecraft:paper", 9);
  t.given.set(MADE[step], step === "map" ? 3 : 1);   // what he makes goes too
  t.w.had = holds(t.p, MADE[step]);
}, (t) => t.ask("Did the list in the crafting table show the armor of the classes, like the Knight Helmet?", "Yes", "No", (a) => { t.d.list = a; t.done(); }));
/** In his bag or on the cursor: one he only picked up in the table counts too. */
const holds = (p, id) => { const c = attempt("cursor", () => p.getComponent("minecraft:cursor_inventory")?.item); return countOf(p, id) + (c?.typeId === id ? c.amount : 0); };
export const recipes = {
  id: "recipes", name: "Armor recipes", where: "one", minutes: 2,
  intro: "The class armor didn't show in your crafting table, because Minecraft skipped our recipes. Is it there now, and can you make it?",
  start(t) {
    t.survive(); t.put("minecraft:crafting_table", t.spot(3)); R.begin(t, "knight");
    t.every(1, () => { const { d } = t, k = d.step; if (d[k] || t.question || holds(t.p, MADE[k]) <= t.w.had) return; d[k] = true; t.good("That works"); t.later(40, () => d.step === k && R.next(t)); });
  },
  lines: R.lines, buttons: R.buttons,
  result(t) { const d = t.d; return { v: verdict(d, [d.list, d.knight, d.atlas, d.map]), n: `in list ${yes(d.list)} knight ${yes(d.knight)} atlas ${yes(d.atlas)} map ${yes(d.map)}${no(d)}` }; },
};
const attemptRemove = (e) => { try { e?.remove(); } catch { /* gone */ } };
const speedOf = (p) => { try { return !!p.getEffect("speed"); } catch { return false; } };

export const armor = {
  id: "armor", name: "Armor bonuses", where: "one", minutes: 3,
  intro: "The Atlas recipe and its Speed, and whether the mobs you taunt in Castle armor get weaker. The book gives you everything.",
  start(t) { t.survive(); t.every(1, () => watchArmor(t)); A.begin(t, "craft"); },
  lines: A.lines, buttons: A.buttons,
  result(t) {
    const d = t.d, a = mean(d.before), b = mean(d.after), weaker = a === undefined || b === undefined ? undefined : b < a;
    return { v: verdict(d, [d.craft, d.smooth, d.on === undefined ? undefined : d.gaps === 0, d.off === undefined ? undefined : d.off > 0, d.weak, d.swirls, weaker]),
      n: `maps ${d.maps ?? 0} atlas ${yes(d.craft)} | speed after ${one(d.on)}s gaps ${d.gaps ?? "?"} gone after ${one(d.off)}s smooth ${yes(d.smooth)} | weakness ${yes(d.weak)} seen ${yes(d.swirls)} hits ${one(a)}>${one(b)}${no(d)}` };
  },
  hit(t, ev) {
    if (t.d.step !== "speed" || ev.hitEntity?.typeId !== DUMMY) return;
    if (!t.w.on) { t.w.hit = t.now(); t.good("Now walk around"); } else t.w.end ??= t.now();
  },
  hurt(t, ev) {
    const { d } = t, by = ev.damageSource.damagingEntity;
    if (d.step !== "weak") return;
    if (ev.hurtEntity.id === t.husk?.id) t.later(1, () => heal(t.husk));
    if (ev.hurtEntity.id !== t.p.id || by?.id !== t.husk?.id) return;
    const weak = weakOf(t.husk);
    if (weak) d.after.push(ev.damage); else if (!d.weak) { d.before.push(ev.damage); if (d.before.length === 2) t.good("Now use the mace"); }
  },
};
const weakOf = (e) => { try { return e.getEffect("weakness")?.amplifier === 0; } catch { return false; } };
function watchArmor(t) {
  const { d, p, w } = t, now = t.now();
  if (d.step === "craft") {
    d.maps = Math.max(d.maps ?? 0, countOf(p, MAP));
    if (!d.craft && countOf(p, HELMET)) { d.craft = true; t.good("The Atlas helmet works"); t.later(40, () => t.d.step === "craft" && A.next(t)); }
  } else if (d.step === "speed" && w.hit) {
    const fast = speedOf(p);
    if (!w.on) { if (!fast) w.slow = true; else if (w.slow) {   // not the speed from before the hit, which still has 2 seconds to go
      w.on = now; d.on = (now - w.hit) / 20; d.gaps = 0; t.good("Faster! Keep walking"); } return; }
    if (!w.end) {
      if (!fast) d.gaps++;
      if (now - w.on === 120) t.say("Now hit the dummy again and walk on. The speed should go away after about 2 seconds.");
    } else if (!w.asked && (!fast || now - w.end > 100)) {
      w.asked = true;
      d.off = fast ? 0 : (now - w.end) / 20;   // 0: it never went
      t.later(20, () => t.ask("Did you get faster and slower smoothly, without your view flickering?", "Yes, smooth", "No, it flickered", (a) => { d.smooth = a; A.next(t); }));
    }
  } else if (d.step === "weak") {
    if (!t.husk?.isValid) t.husk = t.spawn(HUSK, t.spot(5));
    if (weakOf(t.husk)) { if (!d.weak) { d.weak = true; w.weak = now; t.good("Now let it hit you again"); } }
    if (w.weak && !w.asked && (d.after.length >= 2 || now - w.weak > 160)) {
      w.asked = true;
      t.ask("After you used the mace, did you see gray bubbles rise from the husk?", "Yes", "No", (a) => { d.swirls = a; A.next(t); });
    }
  }
}

// ---------------------------------------------------------------- 17. seals
const HIGH = 25, ANIMALS = ["minecraft:cow", "minecraft:sheep", "minecraft:pig", "minecraft:chicken", "minecraft:sheep", "minecraft:cow"], SWINGS = 12;
const S = stepped({
  fall: () => `Stand still, with open sky above you. In 3 seconds you go up ${HIGH} blocks and fall. Without the Soft Landing seal that fall kills you.`,
  barbed: () => "Don't hit the husk. Let it hit you 3 times, and watch it each time.",
  bramble: (t) => `Look straight up and ${useWord(t.p)} with the sword. Then hit the husk 3 times, and wait a second after each hit to see if it stands still.`,
  gleaner: () => "Just watch: six animals die in front of you, one after another. What they drop should go straight into your bag.",
  everlast: () => `Hit the dummy ${SWINGS} times, then hold still for 4 seconds. Watch the sword in your hand the whole time.`,
}, (t, step) => {
  if (step === "fall") {
    t.wear([[EquipmentSlot.Chest, sealed("minecraft:iron_chestplate", "chest", ["soft_landing", "barbed"])]]);
    t.w.from = { ...t.p.location };
    t.later(60, () => t.d.step === "fall" && launch(t));
    return;
  }
  if (step === "barbed") {
    t.be("fighter");
    t.every(5, () => ["barbed", "bramble"].includes(t.d.step) && t.fill());
    t.d.pricks = 0;
  } else if (step === "bramble") {
    t.hold(sealed(SWORD, "hand", ["bramble"]));
    t.d.moved = [];
  } else {
    attemptRemove(t.husk); t.husk = undefined;
    if (step === "gleaner") { t.hold(sealed(SWORD, "hand", ["everlast", "gleaner"])); t.d.drops = 0; t.d.ground = 0; t.d.late = 0; t.w.had = bagCount(t.p); t.w.n = 0; t.later(40, () => t.d.step === "gleaner" && animal(t)); }
    else { if (!t.d.kills) t.hold(sealed(SWORD, "hand", ["everlast", "gleaner"])); t.spawn(DUMMY, t.spot(2)); t.d.lost = 0; t.d.back = 0; t.w.hits = 0; }
  }
});
const bagCount = (p) => { const bag = bagOf(p), out = {}; for (let i = 0; i < bag.size; i++) { const it = bag.getItem(i); if (it) out[it.typeId] = (out[it.typeId] ?? 0) + it.amount; } return out; };

export const seals = {
  id: "seals", name: "New seals", where: "one", minutes: 4,
  intro: "Five of the new seals: a deadly fall, a husk that hurts itself on you, thorns that hold it, drops that go into your bag, and a sword that wears out slower.",
  start(t) {
    t.survive();
    t.keep = world.gameRules.keepInventory;
    world.gameRules.keepInventory = true;   // if the fall kills him anyway, he loses nothing
    t.every(1, () => watchSeals(t));
    S.begin(t, "fall");
  },
  finish(t) { if (t.keep !== undefined) world.gameRules.keepInventory = t.keep; },
  lines: S.lines, buttons: S.buttons,
  result(t) {
    const d = t.d, far = mean(d.moved);
    return { v: verdict(d, [d.fall === undefined ? undefined : d.fall > 0, d.pricks === undefined ? undefined : d.pricks > 0, d.shows, d.stops, d.kills === undefined ? undefined : d.drops > 0 && d.ground === 0, d.back === undefined ? undefined : d.back > 0, d.jump === undefined ? undefined : !d.jump]),
      n: `fall ${one(d.fell)} left ${d.died ? "dead" : one(d.fall)}hp | barbed ${d.pricks ?? "?"}/${d.bites ?? 0} shows ${yes(d.shows)} | bramble stops ${yes(d.stops)} moved ${one(far)} | gleaner in ${d.drops ?? "?"} ground ${d.ground ?? "?"} late ${d.late ?? "?"}t | everlast lost ${d.lost ?? "?"} back ${d.back ?? "?"} jumps ${yes(d.jump)}${no(d)}` };
  },
  hit(t, ev) {
    const { d, w, p } = t, mob = ev.hitEntity;
    if (d.step === "everlast" && mob?.typeId === DUMMY) { w.hits++; w.last = t.now(); if (w.hits === SWINGS) t.good("Now hold still"); }
    if (d.step !== "bramble" || mob?.id !== t.husk?.id || !activeImbue(p)) return;
    const n = w.n = (w.n ?? 0) + 1;
    // the first ticks are the push of the hit itself
    t.later(8, () => { if (w.n !== n || !t.husk?.isValid) return; const at = { ...t.husk.location }; t.later(10, () => {
      if (w.n !== n || d.step !== "bramble" || !t.husk?.isValid || w.asked) return;
      const l = t.husk.location; d.moved.push(Math.hypot(l.x - at.x, l.z - at.z)); t.good(`${d.moved.length} of 3`);
      if (d.moved.length < 3) return;
      w.asked = true;
      t.ask("Did the husk stand completely still for a moment after each hit?", "Yes", "No, it kept coming", (a) => { d.stops = a; S.next(t); });
    }); });
  },
  hurt(t, ev) {
    const { d, w } = t, by = ev.damageSource.damagingEntity, me = ev.hurtEntity.id === t.p.id;
    if (d.step === "bramble" && ev.hurtEntity.id === t.husk?.id) t.later(1, () => heal(t.husk));
    if (d.step !== "barbed" || !me || !t.husk || by?.id !== t.husk.id) return;
    d.bites = (d.bites ?? 0) + 1;
    t.good(`${d.bites} of 3`);
    t.later(3, () => { heal(t.husk); w.hp = undefined; });
    if (d.bites >= 3 && !w.asked) { w.asked = true; t.later(20, () => t.ask("Could you see that the husk got hurt each time it hit you?", "Yes", "No", (a) => { d.shows = a; S.next(t); })); }
  },
  spawned(t, ev) { if (t.d.step === "gleaner" && t.w.died && ev.entity.typeId === "minecraft:item" && t.now() - t.w.died.at < 30 && near(ev.entity, t.w.died.loc)) { t.w.fell.push(ev.entity); t.d.late = Math.max(t.d.late, t.now() - t.w.died.at); } },
  died(t, ev) { if (t.d.step === "fall" && ev.deadEntity.id === t.p.id) t.d.died = true; },
};
const near = (e, l) => Math.hypot(e.location.x - l.x, e.location.z - l.z) < 3;

function launch(t) {
  const { p, w } = t, l = w.from = { ...p.location };
  for (let y = 2; y <= HIGH + 2; y++) if (!p.dimension.getBlock({ x: l.x, y: l.y + y, z: l.z })?.isAir) { t.bad("There's something above you. Go under open sky"); t.later(60, () => t.d.step === "fall" && launch(t)); return; }
  try { p.getComponent("minecraft:health").resetToMaxValue(); } catch { /* dead */ }
  p.teleport({ x: l.x, y: l.y + HIGH, z: l.z });
  w.up = t.now(); w.top = l.y + HIGH;
}
/** One animal: it stands there for a second, then it dies by his hand, and a second and a half later nothing may lie on the ground. */
function animal(t) {
  const { d, w, p } = t, id = ANIMALS[w.n++];
  if (!id) {
    const now = bagCount(p);
    for (const [typeId, n] of Object.entries(now)) { const more = n - (w.had[typeId] ?? 0); if (more > 0 && typeId !== SWORD) { d.drops += more; t.given.set(typeId, more); } }   // they're the test's, not his
    t.good(`${d.drops} things in your bag, ${d.ground} on the ground`);
    return t.later(40, () => t.d.step === "gleaner" && S.next(t));
  }
  const e = t.spawn(id, t.spot(4));
  return t.later(20, () => {
    if (d.step !== "gleaner") return;
    if (e.isValid) {
      w.died = { at: t.now(), loc: { ...e.location } }; w.fell = [];
      e.applyDamage(1000, { cause: /** @type {any} */ ("entityAttack"), damagingEntity: p });
      d.kills = (d.kills ?? 0) + 1;
    }
    t.later(30, () => {
      for (const x of w.fell ?? []) if (x.isValid) { d.ground++; x.remove(); }   // only what fell now: his own things stay
      w.fell = [];
      if (d.step === "gleaner") animal(t);
    });
  });
}
function watchSeals(t) {
  const { d, p, w } = t, now = t.now();
  if (d.step === "fall") {
    if (!w.up || now - w.up < 10) return;
    if (!w.down && (p.isOnGround || d.died)) { w.down = now; d.fell = w.top - p.location.y; }
    const hp = hpOf(p)?.currentValue ?? 0;
    if (w.down && now - w.down >= 3 && d.fall === undefined) {   // the seal has given back its half by then
      d.fall = d.died ? 0 : hp;
      if (d.died) t.bad("The fall killed you"); else t.good(`You lived, with ${(hp / 2).toFixed(1)} hearts`);
    }
    if (w.down && now - w.down >= 40 && hp > 0) S.next(t);   // dead: once he's back
  } else if (["barbed", "bramble"].includes(d.step)) {
    if (!t.husk?.isValid) t.husk = t.spawn(HUSK, t.spot(5));
    const hp = hpOf(t.husk)?.currentValue;
    if (d.step === "barbed") { if (w.hp !== undefined && hp < w.hp - 0.5) d.pricks++; w.hp = hp; return; }
    if (activeImbue(p)) w.lit = true;
    else if (w.lit && !w.asked) { w.lit = false; p.setDynamicProperty("mcrpg:imbue", undefined); t.say("The 20 seconds are over. The seal is full again: look straight up and use it once more."); }
  } else if (d.step === "everlast") {
    const it = bagOf(p).getItem(p.selectedSlotIndex);
    if (it?.typeId !== SWORD) return;
    const wear = it.getComponent("minecraft:durability")?.damage ?? 0;
    if (w.wear !== undefined) { if (wear > w.wear) d.lost += wear - w.wear; else d.back += w.wear - wear; }
    w.wear = wear;
    if (w.hits < SWINGS || w.asked || now - w.last < 90) return;
    w.asked = true;
    t.ask("Did the sword jump in your hand by itself, apart from your own swings?", "Yes, it jumped", "No", (a) => { d.jump = a; S.next(t); });
  }
}
