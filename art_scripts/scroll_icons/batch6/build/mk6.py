src=open('/tmp/mk.py').read().split("TWIN=")[0].replace("scroll_icons_batch5","scroll_icons_batch6"); exec(src)
FC='''const spot = (far) => { const e = ctx.foe(far, 0.9); return ctx.fromImpact ? ctx.groundAt({ ...ctx.center }) : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point); };'''
spell("rally_banner","vanguard","mace","Rally Banner",13,30,"a banner to stand and fight under.",
"Plant your banner. Your party fights harder to kill near it, and every mob in its shadow wants to tear it down, and you with it.",
["area","aid"],["hits","radius","lasts"],["linger","provoke","grounded","pull","force"],["#3a78d4","#f5b942"],["blue_wool","stick"],
[("heal","20% less","damage"),("time","12 sec","lasts"),("area","6 blocks","area")],
"Stands for 12 seconds. Your party within 6 blocks of it gets Resistance I (20% less damage). Mobs that come within 6 blocks are taunted. Using it again moves the banner and adds its time.",
"""
const { v } = ctx, at = ctx.groundAt(v.add(ctx.here, v.scale(ctx.flatDir, 1.2))), r = ctx.area(6), ticks = ctx.lasts(240), called = new Set();
ctx.plant("banner", "rally_banner", at, ctx.running("banner") + ticks, { dir: v.scale(ctx.flatDir, -1) });
ctx.sound("item.trident.throw", at, { volume: 0.8, pitch: 0.6 });
ctx.later(3, () => { ctx.sound("random.anvil_land", at, { volume: 0.5, pitch: 0.7 }); ctx.sound("raid.horn", at, { volume: 0.5, pitch: 1.2 }); ctx.debris(at, "earth", { count: 14, speed: 4 }); ctx.wave(v.up(at, 0.2), "gold", { radius: 0.5, count: 44, speed: r * 2, size: 0.2, life: 0.5 }); });
ctx.during("banner", ticks, 10, (k) => {
  if (k % 2 === 0) { for (let j = 0; j < 22; j++) { const a = j * Math.PI / 11 + k * 0.05; ctx.glow(ctx.groundAt(v.add(at, { x: Math.cos(a) * r, y: 1, z: Math.sin(a) * r })), "gold", { size: 0.18, life: 1.1 }); } for (const f of ctx.playersNear(at, r)) { try { f.addEffect("resistance", 40, { amplifier: 0 }); } catch { /* gone */ } ctx.rise(f.location, "gold", { count: 3, radius: 0.4, size: 0.1, life: 0.6 }); } }
  for (const e of ctx.mobsNear(at, r)) {
    if (called.has(e.id)) continue;
    called.add(e.id);
    ctx.apply(e, {}, v.sub(e.location, at), "steel"); ctx.taunt(e, 240);
    ctx.burst(v.up(e.location, ctx.headOf(e)), "gold", { count: 6, speed: 1.5, size: 0.12 });
  }
});
return ctx.hitEntity(ctx.mobsNear(at, r)[0]) ?? { point: v.up(at, 1) };
""")
spell("stone_bastion","vanguard","mace","Stone Bastion",31,40,"a small castle, for a moment.",
"Slam the ground, and a ring of stone shoulders up round you. Mobs can't get in. You and your party can walk through the gaps.",
["area"],["hits","radius","lasts"],["linger","grounded","pull","force"],["#7c7f8a","#55a036"],["stone_bricks","stone_bricks"],
[("area","2.5 blocks","area"),("time","6 sec","lasts")],
"For 6 seconds a ring of stone stands 2.5 blocks round the spot where you used it. Mobs inside are thrown out, and those outside are pushed back when they touch it. Arrows still fly over it. It places no blocks, and big bosses walk through.",
"""
const { v } = ctx, at = ctx.groundAt(ctx.here), r = ctx.area(2.5), ticks = ctx.lasts(120), met = new Set(), first = ctx.mobsNear(at, r + 0.8)[0];
ctx.plant("bastion", "stone_bastion", at, ctx.running("bastion") + ticks, { scale: r / 2.5, dir: ctx.flatDir });
ctx.sound("random.anvil_land", at, { volume: 0.7, pitch: 0.5 }); ctx.sound("mob.irongolem.hit", at, { volume: 0.9, pitch: 0.5 });
for (let k = 0; k < 10; k++) ctx.later(1 + (k * 7 % 10), () => { const a = k * Math.PI / 5, q = v.add(at, { x: Math.cos(a) * r, y: 0.1, z: Math.sin(a) * r }); ctx.debris(q, "earth", { count: 7, speed: 3.5 }); if (k % 3 === 0) ctx.sound("dig.stone", q, { volume: 1, pitch: 0.6 }); });
if (ctx.near({ location: at }, 6)) ctx.shake(0.15, 0.4);
ctx.during("bastion", ticks, 3, () => {
  for (const e of ctx.mobsNear(at, r + 0.7)) {
    const d = v.sub(e.location, at), far = Math.hypot(d.x, d.z), out = far < 0.2 ? ctx.flatDir : d;
    if (Math.abs(d.y) > 2.4) continue;
    if (!met.has(e.id)) { met.add(e.id); ctx.apply(e, {}, out, "steel"); }
    ctx.keepOut(e, out, r + 0.7 - far);
    ctx.smoke(v.add(at, v.scale(v.flat(out), r)), "earth", { count: 2, speed: 0.6, size: 0.25, color: [0.6, 0.57, 0.5] });
  }
});
return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
""")
spell("straw_decoy","rogue","dagger","Straw Decoy",15,25,"let them hit the other one.",
"Leave a dummy with your hood where you stand. Mobs run to it and stab the straw, with their backs turned.",
["area"],["hits","radius","lasts"],["linger","pull"],["#5e2f9e","#f5b942"],["wheat","string"],
[("time","6 sec","lasts"),("area","8 blocks","area")],
"For 6 seconds, mobs within 8 blocks are dragged to the dummy and turn to face it. The ones that stand at it hit straw: their own hits do nothing. Big bosses don't fall for it.",
"""
const { v } = ctx, at = ctx.groundAt(ctx.here), r = ctx.area(8), ticks = ctx.lasts(120), met = new Set(), first = ctx.mobsNear(at, r)[0];
ctx.plant("decoy", "straw_decoy", at, ctx.running("decoy") + ticks, { dir: ctx.flatDir });
ctx.sound("dig.grass", at, { volume: 1, pitch: 0.8 }); ctx.sound("armor.equip_leather", at, { volume: 1, pitch: 0.8 });
ctx.smoke(v.up(at, 0.8), "shadow", { count: 14, speed: 1.6, size: 0.4, radius: 0.6, color: [0.3, 0.22, 0.4] });
ctx.during("decoy", ticks, 4, (k) => {
  if (k % 5 === 0) ctx.wave(v.up(at, 0.15), "gold", { radius: 0.6, count: 14, speed: 1.4, size: 0.1, life: 0.5 });
  for (const e of ctx.mobsNear(at, r)) {
    if (ctx.isBoss(e)) continue;
    const d = v.sub(at, e.location), far = Math.hypot(d.x, d.z);
    if (!met.has(e.id)) { met.add(e.id); ctx.apply(e, {}, v.scale(d, -1), "shadow"); }
    if (far > 1.7) ctx.push(e, v.scale(v.flat(d), Math.min(0.55, 0.2 + far * 0.05)), 0.05);
    else {
      try { e.addEffect("weakness", 12, { amplifier: 255, showParticles: false }); } catch { /* immune */ }
      if (k % 4 === 0) { ctx.debris(v.up(at, 1.1), "gold", { count: 5, speed: 2.5, size: 0.07 }); ctx.sound("dig.grass", at, { volume: 0.7, pitch: 1.2 }); }
    }
    if (far > 0.4 && e.typeId !== "minecraft:player") { try { e.setRotation({ x: 0, y: Math.atan2(-d.x, d.z) * 180 / Math.PI }); } catch { /* can't turn */ } }
  }
});
return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
""")
spell("caltrops","ranger","bow","Caltrops",7,15,"watch your step.",
"Throw a handful of iron spikes on the ground. Mobs that walk over them get hurt and slow down.",
["area"],["damage","hits","radius","lasts","reach"],["linger"],["#7c7f8a","#eef1f3"],["iron_nugget","iron_nugget","flint"],
[("damage","0.5 heart","a second"),("time","8 sec","lasts"),("area","1.5 blocks","area"),("reach","12 blocks","reach")],
"Lands where you look, up to 12 blocks away, and stays for 8 seconds. Mobs within 1.5 blocks of the middle lose half a heart a second and get Slowness II.",
FC+"""
const { v } = ctx, at = spot(ctx.reach(12)), r = ctx.area(1.5), ticks = ctx.lasts(160), hit = ctx.ticking(), l = ctx.landLater();
ctx.model("caltrops", at, { life: ticks / 20 + 0.3, scale: r / 1.5, yaw: ctx.now * 37 % 360 });
ctx.sound("random.bow", ctx.center, { volume: 0.5, pitch: 0.7 });
for (const t of [4, 6, 9]) ctx.later(t, () => ctx.sound("random.anvil_land", at, { volume: 0.18, pitch: 1.9 }));
for (let k = 0; k < Math.max(1, Math.round(ticks / 20)); k++) ctx.later(4 + k * 20, () => {
  if (k % 2 === 0) for (let j = 0; j < 3; j++) { const a = Math.random() * 6.28; ctx.glow(v.add(at, { x: Math.cos(a) * r * 0.7, y: 0.4, z: Math.sin(a) * r * 0.7 }), "steel", { size: 0.16, life: 0.3 }); }   // a glint
  for (const e of ctx.mobsNear(at, r)) {
    hit.apply(e, { damage: 1, slow: [30, 1] }, v.sub(e.location, at), "steel"); l.land(ctx.hitEntity(e));
    ctx.burst(v.up(e.location, 0.2), "steel", { count: 5, speed: 2, size: 0.09 }); ctx.sound("random.anvil_land", e.location, { volume: 0.2, pitch: 2 });
  }
});
ctx.later(ticks + 5, () => l.done());
return l.promise;
""")
spell("net_shot","ranger","bow","Net Shot",11,20,"stay there.",
"Shoot a weighted net. It opens in the air and comes down over what it hits. Made for the crossbow.",
["shot","area"],["hits","radius","lasts"],["pierce","ricochet","linger","force","pull"],["#94612f","#7c7f8a"],["string","string","cobblestone"],
[("time","3 sec","held"),("area","1.5 blocks","area")],
"An extra bolt or arrow. Where it hits a mob or a block, mobs within 1.5 blocks are caught for 3 seconds: they can't walk, and their hits do nothing. Big bosses are only slowed.",
"""
const { v } = ctx, l = ctx.landLater(), r = ctx.area(1.5), dir = ctx.dir;
let gone = false;
const open = (loc) => {
  if (gone) return;
  gone = true;
  const at = ctx.groundAt(loc), caught = ctx.mobsNear(at, r), ticks = ctx.lasts(60);
  ctx.model("net", at, { life: ticks / 20, scale: r / 1.5, dir: ctx.flatDir });
  ctx.sound("leashknot.place", at, { volume: 1, pitch: 0.6 }); ctx.sound("armor.equip_leather", at, { volume: 1, pitch: 0.7 });
  ctx.wave(v.up(at, 0.3), "earth", { radius: 0.4, count: 22, speed: r * 3, size: 0.14, life: 0.35 });
  for (const e of caught) {
    ctx.apply(e, { slow: [60, ctx.isBoss(e) ? 1 : 6] }, v.sub(e.location, at), "steel");
    if (ctx.isBoss(e)) continue;
    ctx.effect(e, "weakness", 60, 255);
    for (let t = 6; t < ticks; t += 12) ctx.later(t, () => { if (e.isValid) ctx.smoke(v.up(e.location, 0.2), "earth", { count: 3, speed: 0.8, size: 0.2, color: [0.6, 0.48, 0.32] }); });
  }
  l.land(ctx.hitEntity(caught[0]) ?? { point: at, block: true }); l.done();
};
if (ctx.event?.mob?.isValid) { open({ ...ctx.event.mob.location }); return l.promise; }
ctx.sound("crossbow.shoot", ctx.center, { volume: 1, pitch: 0.7 });
const a = ctx.shootArrow({ dir, speed: 2.6, applies: true, onMob: (e) => open({ ...e.location }), onBlock: (loc) => open(loc ? v.up(v.add(loc, { x: 0.5, y: 0, z: 0.5 }), 1) : ctx.ray(40).point) });
for (let t = 1; t < 30; t++) ctx.later(t, () => { if (!gone && a?.isValid) ctx.glow(a.location, "earth", { size: 0.22, life: 0.2, color: [0.72, 0.6, 0.4], shape: "chip" }); });
ctx.later(80, () => l.done());
return l.promise;
""")
spell("bear_trap","ranger","bow","Bear Trap",15,25,"it bites.",
"Shoot a steel trap onto the ground. It lies open and waits. The first mob that steps in it won't step out.",
["area"],["damage","hits","lasts"],["linger","force","pull"],["#7c7f8a","#d4372f"],["iron_ingot","iron_ingot","tripwire_hook"],
[("damage","4 hearts","damage"),("time","3 sec","held"),("damage","1.5 hearts","bleeding"),("time","60 sec","waits")],
"The trap waits up to 60 seconds, and you can have 2 at once. The first mob on it takes 4 hearts, can't move for 3 seconds and bleeds for 1.5 hearts. If the arrow hits a mob, the trap snaps shut on it right away.",
"""
const { v } = ctx, l = ctx.landLater(), st = ctx.state();
st.bearTraps = (st.bearTraps ?? []).filter((t) => t.live);
const set = (loc, prey) => {
  if (!loc) return l.done();
  const at = ctx.groundAt(loc), trap = { at, live: true, box: ctx.model("bear_trap", at, { life: 60, dir: ctx.flatDir }) };
  const snap = (e) => {
    trap.live = false; trap.box?.jaw(76); ctx.later(ctx.lasts(60), () => trap.box?.remove());
    ctx.sound("random.anvil_land", at, { volume: 0.8, pitch: 1.4 }); ctx.sound("random.break", at, { volume: 1, pitch: 0.6 });
    ctx.burst(v.up(at, 0.5), "steel", { count: 14, speed: 3, size: 0.13 }); ctx.debris(at, "earth", { count: 8, speed: 3 });
    ctx.sure().apply(e, { damage: 8, slow: [60, 6] }, ctx.dir, "steel"); if (e.isValid) ctx.bleed(e, 3, 1);
    l.land(ctx.hitEntity(e)); l.done(); ctx.jobXp(1);
  };
  const wait = (t) => {
    if (!trap.live) return;
    const e = ctx.mobsNear(at, 1.2)[0];
    if (e) return snap(e);
    if (t >= 1200) { trap.live = false; return; }
    if (t % 40 === 0) ctx.glow(v.up(at, 0.35), "steel", { size: 0.2, life: 0.35 });
    ctx.later(4, () => wait(t + 4));
  };
  st.bearTraps.push(trap);
  while (st.bearTraps.length > 2) { const old = st.bearTraps.shift(); old.live = false; old.box?.remove(); }
  ctx.sound("random.click", at, { volume: 0.8, pitch: 0.6 });
  if (prey?.isValid) ctx.later(2, () => (prey.isValid ? snap(prey) : wait(0))); else ctx.later(6, () => wait(0));
};
if (ctx.event?.mob?.isValid) { set({ ...ctx.event.mob.location }, ctx.event.mob); return l.promise; }
ctx.sound("random.bow", ctx.center, { volume: 0.8, pitch: 0.6 });
ctx.shootArrow({ speed: 2.2, applies: true, onMob: (e) => set({ ...e.location }, e), onBlock: (loc) => set(loc ? v.add(loc, { x: 0.5, y: 1, z: 0.5 }) : undefined) });
ctx.later(80, () => { if (!st.bearTraps.length) l.done(); });
return l.promise;
""")
spell("wild_hunt","ranger","bow","The Wild Hunt",50,53,"the pack that hunts the sky.",
"Four white hounds with red ears and a hawk come out of the mist. They hunt with you for a while, and then the mist takes them back.",
["area"],["damage","hits","radius","lasts"],["linger","twin"],["#eef1f3","#d4372f"],["bone","feather","amethyst_shard"],
[("damage","1 heart","a bite"),("damage","2 hearts","a dive"),("area","16 blocks","area"),("time","15 sec","lasts")],
"For 15 seconds, four hounds run down mobs within 16 blocks of you: each bites every 2 seconds for 1 heart and slows its prey. The hawk dives every 3 seconds for 2 hearts. They can't be hurt, and they go after what you hit first.",
"""
const { v } = ctx, r = ctx.area(16), ticks = ctx.lasts(300), hit = ctx.ticking(), l = ctx.landLater(), me = () => ctx.player.location;
let prey = ctx.event?.mob ?? ctx.foe(r, 0.7), biting = false;
ctx.onDealt("hunt", ticks, (e) => { if (e.isValid && !biting) prey = e; });
const bite = (e, damage, dir) => { biting = true; hit.apply(e, { damage, slow: [30, 0] }, dir, "steel"); biting = false; l.land(ctx.hitEntity(e)); };
ctx.sound("raid.horn", me(), { volume: 0.7, pitch: 0.8 }); ctx.sound("mob.wolf.growl", me(), { volume: 1, pitch: 0.6 });
const mist = (at, n = 10) => ctx.smoke(v.up(at, 0.5), "frost", { count: n, speed: 1, size: 0.45, radius: 0.7, color: [0.72, 0.95, 0.9] });
let all = [];
const pack = [0, 1, 2, 3].map((k) => { const pos = ctx.groundAt(v.add(me(), v.scale(v.rotY(ctx.flatDir, 60 + k * 80), 2.4))); mist(pos); return { k, pos, next: 14 + k * 9, box: ctx.model("hunt_hound", pos, { dir: ctx.flatDir }) }; });
const hawk = { pos: v.up(me(), 4), next: 25, box: ctx.model("hunt_hawk", v.up(me(), 4), { dir: ctx.flatDir }) };
mist(hawk.pos);
ctx.during("hunt", ticks, 1, (t) => {
  if (t % 5 === 0) { const list = ctx.mobsNear(me(), r).sort((a, b) => v.dist(a.location, me()) - v.dist(b.location, me())); if (!prey?.isValid || v.dist(prey.location, me()) > r) prey = list[0]; all = prey ? [prey, ...list.filter((e) => e.id !== prey.id)] : list; }
  for (const h of pack) {
    const e = all[h.k % (all.length || 1)], a = t * 0.06 + h.k * Math.PI / 2, c = e?.isValid ? e.location : me(), ring = e?.isValid ? (t >= h.next - 6 && t <= h.next ? 0.9 : 2.1) : 3;
    const d = v.sub(v.add(c, { x: Math.cos(a) * ring, y: 0, z: Math.sin(a) * ring }), h.pos), far = Math.hypot(d.x, d.z), step = Math.min(far, 0.62), was = h.pos;
    if (far > 0.05) h.pos = v.add(h.pos, { x: d.x / far * step, y: 0, z: d.z / far * step });
    if (t % 3 === 0) { const y = ctx.groundAt({ ...h.pos, y: Math.max(h.pos.y, c.y) + 1 }).y; h.pos = { ...h.pos, y: Math.abs(y - c.y) > 1.6 && far < 4 ? c.y : y }; }   // not up the wall behind its prey
    const near = e?.isValid && v.dist(h.pos, e.location) < 2.6;
    h.box?.move(h.pos, near && t >= h.next - 8 ? v.flat(v.sub(e.location, h.pos)) : v.flat(far > 0.05 ? v.sub(h.pos, was) : ctx.flatDir));
    if (t % 8 === h.k * 2) ctx.glow(v.up(h.pos, 0.15), "frost", { size: 0.3, life: 0.5, color: [0.72, 0.95, 0.9] });
    if (near && t >= h.next) {
      h.next = t + 40; bite(e, 2, v.sub(e.location, h.pos));
      ctx.sound("mob.wolf.growl", h.pos, { volume: 0.5, pitch: 1.1 }); ctx.burst(v.up(e.location, 0.8), "blood", { count: 6, speed: 2.5, size: 0.11 });
    }
  }
  const e = all[0], up = v.add(e?.isValid ? e.location : me(), { x: Math.cos(t * 0.09) * 3.4, y: 4.2, z: Math.sin(t * 0.09) * 3.4 }), dive = e?.isValid && t >= hawk.next - 8 && t <= hawk.next, to = dive ? v.up(e.location, 1) : up, d = v.sub(to, hawk.pos), far = v.len(d);
  if (far > 0.05) { const go = v.scale(d, Math.min(1, (dive ? Math.max(1, far / Math.max(1, hawk.next - t + 1)) : 0.55) / far)); hawk.pos = v.add(hawk.pos, go); hawk.box?.move(hawk.pos, v.norm(go)); }
  if (e?.isValid && t >= hawk.next) {
    hawk.next = t + 60; bite(e, 4, v.sub(e.location, hawk.pos));
    ctx.sound("mob.phantom.swoop", hawk.pos, { volume: 0.8, pitch: 1.3 }); ctx.burst(v.up(e.location, 1.2), "wind", { count: 12, speed: 4, size: 0.14 });
  } else if (t >= hawk.next) hawk.next = t + 5;
});
const mine = ctx.state().during.hunt;
const over = () => {   // the time is up, or a new hunt has taken its place
  if (ctx.running("hunt") > 0 && ctx.state().during.hunt === mine) return ctx.later(5, over);
  for (const h of [...pack, hawk]) h.box?.remove();
  l.done();
};
over();
return l.promise;
""")
spell("holy_hammer","cleric","sceptre","Holy Hammer",21,25,"it comes back.",
"Throw a hammer of light. It spins through everything in front of you, and then it comes back to your hand.",
["shot"],["damage","hits","reach"],["pierce","ricochet"],["#f5b942","#fffdf5"],["gold_ingot","iron_ingot","glowstone_dust"],
[("damage","2.5 hearts","going out"),("damage","2.5 hearts","back"),("reach","10 blocks","reach")],
"The hammer flies up to 10 blocks (it stops at walls) and comes back. Every mob it touches takes 2.5 hearts going out, and 2.5 hearts again coming back.",
"""
const { v } = ctx, fwd = v.norm(v.flat(ctx.aimed(ctx.reach(10)))), sure = ctx.sure(), l = ctx.landLater(), start = v.up(ctx.here, 1.2);
const side = { x: -fwd.z, y: 0, z: fwd.x }, seen = [new Set(), new Set()];
let far = ctx.reach(10);
for (let d = 1; d <= far; d += 0.5) { const b = ctx.block(v.add(start, v.scale(fwd, d))); if (b && !b.isAir && !b.isLiquid) { far = d - 0.5; break; } }
const box = ctx.model("holy_hammer", start, { dir: fwd });
ctx.sound("item.trident.throw", start, { volume: 1, pitch: 0.7 }); ctx.sound("beacon.power", start, { volume: 0.4, pitch: 1.8 });
let was = start;
for (let t = 0; t <= 22; t++) ctx.later(t, () => {
  const back = t > 11, u = back ? Math.cos((t - 11) / 11 * Math.PI / 2) : Math.sin(t / 11 * Math.PI / 2), home = back ? v.up(ctx.player.location, 1.2) : start, tip = v.add(start, v.scale(fwd, far));
  const pos = v.add(v.add(home, v.scale(v.sub(tip, home), u)), v.scale(side, Math.sin(t / 22 * Math.PI * 2) * 0.35));   // a slight bend, out on one side and back on the other
  ctx.glow(pos, "holy", { which: "trail", size: 0.16, life: 0.4 });
  if (t % 2 === 0) ctx.glow(pos, "gold", { size: 0.5, life: 0.16 });
  for (let k = 0; k <= 2; k++) for (const e of ctx.mobsNear(v.up(v.add(was, v.scale(v.sub(pos, was), k / 2)), -1), 1.4)) {
    const s = seen[back ? 1 : 0];
    if (s.has(e.id)) continue;
    s.add(e.id); sure.apply(e, { damage: 5, knock: 0.25 }, back ? v.scale(fwd, -1) : fwd, "holy");
    if (!back && s.size === 1) ctx.forkFrom(e, fwd, 5, "holy");
    ctx.burst(v.up(e.location, 1), "holy", { count: 10, speed: 3.5, size: 0.15 }); ctx.sound("random.anvil_land", pos, { volume: 0.35, pitch: 1.5 });
    l.land(ctx.hitEntity(e));
  }
  if (t % 5 === 0) ctx.sound("item.trident.riptide_1", pos, { volume: 0.25, pitch: 1.5 });
  was = pos; box?.move(pos, fwd);
  if (t === 22) { box?.remove(); l.done(); }
});
return l.promise;
""",element="holy")
spell("beacon_of_hope","cleric","sceptre","Beacon of Hope",25,40,"a light to come back to.",
"Plant a crook with a small sun in its lantern. As long as it shines, your party near it heals.",
["area","aid"],["heal","radius","lasts"],["linger"],["#f5b942","#94612f"],["lantern","stick","glowstone_dust"],
[("heal","0.5 heart","each time"),("time","15 sec","lasts"),("area","8 blocks","area")],
"Stands where you are for 15 seconds. Every 2 seconds, your party within 8 blocks of it heals half a heart. Using it again moves the beacon and adds its time.",
"""
const { v } = ctx, at = ctx.groundAt(v.add(ctx.here, v.scale(ctx.flatDir, 1.1))), r = ctx.area(8), ticks = ctx.lasts(300);
ctx.plant("beacon", "beacon_of_hope", at, ctx.running("beacon") + ticks, { dir: ctx.flatDir });
ctx.sound("beacon.activate", at, { volume: 0.9, pitch: 1.3 }); ctx.rise(at, "gold", { count: 24, radius: 0.7, size: 0.16, life: 1 });
ctx.during("beacon", ticks, 40, () => {
  const sun = v.up(at, 1.7);
  ctx.wave(sun, "holy", { radius: 0.3, count: 34, speed: r * 1.4, size: 0.16, life: 0.6 }); ctx.sound("note.chime", at, { volume: 0.5, pitch: 1.4 });
  for (const f of ctx.playersNear(at, r)) { ctx.heal(f, 1); ctx.streak(sun, v.up(f.location, 1), "gold", { step: 0.6, size: 0.1 }); ctx.rise(f.location, "holy", { count: 6, radius: 0.4, size: 0.11, life: 0.7 }); }
});
return { point: v.up(at, 1) };
""",element="holy")
spell("frozen_tomb","mage","wand","Frozen Tomb",31,35,"one block of ice, one mob in it.",
"Freeze one mob in a block of ice. It can't do anything in there. Then break the ice, and what's inside with it.",
["strike"],["damage","hits","lasts","reach"],["linger"],["#a4d2f8","#3a78d4"],["blue_ice","blue_ice"],
[("time","4 sec","locked in"),("damage","5 hearts","breaking"),("reach","16 blocks","reach")],
"Locks the mob you look at, up to 16 blocks away, in ice for 4 seconds. Your next hit on it that does 2 hearts or more breaks the ice, for 5 hearts more. If nobody breaks it, it melts. Big bosses can't be locked in, but the ice bursts on them for 5 hearts.",
"""
const { v } = ctx, far = ctx.reach(16), e = ctx.event?.mob ?? ctx.foe(far, 0.9);
if (!e?.isValid) { const end = ctx.ray(far).point; ctx.streak(v.add(ctx.origin, v.scale(ctx.dir, 0.8)), end, "frost", { step: 0.4, size: 0.14 }); ctx.shard(end, "frost", { count: 8 }); ctx.sound("random.glass", ctx.center, { volume: 0.6, pitch: 1.5 }); return { point: end }; }
const at = ctx.groundAt({ ...e.location }), ticks = ctx.lasts(80), boss = ctx.isBoss(e), big = Math.max(0.8, Math.min(3, ctx.headOf(e) / 2)), key = `tomb${e.id}`;
ctx.streak(v.add(ctx.origin, v.scale(ctx.dir, 0.8)), v.up(e.location, 1), "frost", { step: 0.4, size: 0.16 });
ctx.sound("random.glass", at, { volume: 1, pitch: 0.6 }); ctx.sound("mob.player.hurt_freeze", at, { volume: 1, pitch: 0.7 });
ctx.apply(e, {}, ctx.dir, "frost");
const burst = () => {
  ctx.shard(v.up(at, 1), "frost", { count: 34, speed: 7 }); ctx.wave(v.up(at, 0.3), "frost", { radius: 0.4, count: 30, speed: 7, size: 0.2, life: 0.4 });
  ctx.sound("random.glass", at, { volume: 1, pitch: 0.8 }); ctx.sound("random.explode", at, { volume: 0.35, pitch: 1.7 });
  if (e.isValid) ctx.sure().apply(e, { damage: 10 }, ctx.dir, "frost");
};
if (boss) { ctx.later(4, burst); return ctx.hitEntity(e); }
const box = ctx.plant(key, "frozen_tomb", at, ticks, { scale: big, dir: ctx.flatDir }), end = ctx.now + ticks;
let whole = true;
ctx.stun(e, 80);
ctx.later(2, () => ctx.onDealt(key, ticks, (m, damage) => {
  if (!whole || m.id !== e.id || damage < 4 || ctx.now > end) return;
  whole = false; box?.remove(); ctx.later(1, burst);
  try { e.removeEffect("slowness"); e.removeEffect("weakness"); } catch { /* gone */ }
}));
ctx.later(ticks + 1, () => { delete ctx.state().planted?.[key]; });
return ctx.hitEntity(e);
""",element="frost")
spell("sword_wall","fighter","sword","Sword Wall",41,3,"five swords, one line.",
"Raise your sword, and five more come down out of the sky. They stand in an arc in front of you, and nothing crosses it unhurt.",
["area"],["damage","hits","lasts"],["linger"],["#b9bfc6","#d4372f"],["iron_sword","iron_sword","redstone"],
[("damage","2 hearts","each time"),("time","6 sec","lasts"),("area","3 blocks","in front")],
"Five blades stand in an arc 3 blocks in front of you for 6 seconds. A mob that touches the line takes 2 hearts and gets Slowness II, once a second for as long as it stays there.",
"""
const { v } = ctx, me = ctx.groundAt(ctx.here), dir = ctx.flatDir, r = 3, ticks = ctx.lasts(120), sure = ctx.ticking(), next = new Map(), l = ctx.landLater();
ctx.plant("swords", "sword_wall", me, ctx.running("swords") + ticks, { dir });
ctx.sound("item.trident.thunder", me, { volume: 0.25, pitch: 1.8 }); ctx.sound("item.spear.attack_miss", me, { volume: 1, pitch: 0.6 });
for (let k = 0; k < 5; k++) ctx.later(4 + Math.round(k * 1.4), () => { const q = v.add(me, v.scale(v.rotY(dir, (k - 2) * 24), r)); ctx.sound("random.anvil_land", q, { volume: 0.35, pitch: 1.3 + k * 0.08 }); ctx.debris(q, "earth", { count: 8, speed: 3.5 }); ctx.streak(v.up(q, 7), v.up(q, 1), "steel", { step: 0.6, size: 0.16, life: 0.2 }); });
ctx.during("swords", ticks, 4, (k) => {
  if (k === 0) return;   // still in the air
  for (const e of ctx.mobsNear(me, r + 1.2)) {
    const d = v.sub(e.location, me), far = Math.hypot(d.x, d.z);
    if (far < r - 1.1 || Math.abs(d.y) > 2.5 || v.dot(v.flat(d), dir) < 0.5 || (next.get(e.id) ?? -1) > k) continue;
    next.set(e.id, k + 5);
    sure.apply(e, { damage: 4, slow: [30, 1] }, d, "steel"); l.land(ctx.hitEntity(e));
    ctx.burst(v.up(e.location, 1), "steel", { count: 8, speed: 3, size: 0.13 }); ctx.sound("item.trident.hit", e.location, { volume: 0.7, pitch: 1.3 });
  }
});
ctx.later(ticks + 5, () => l.done());
return l.promise;
""")
spell("rockslide","barbarian","axe","Rockslide",29,35,"the hill comes along.",
"Hit the ground so hard that boulders come loose and roll over everything in front of you.",
["area"],["damage","hits","reach"],["linger","pull"],["#94612f","#55a036"],["cobblestone","dirt","stone"],
[("damage","5","boulders"),("damage","2.5 hearts","each"),("reach","12 blocks","reach")],
"5 boulders roll 12 blocks ahead, side by side and one after the other, up and down steps. Each one takes 2.5 hearts from every mob it rolls over and pushes it along. A mob right in the middle gets three of them.",
"""
const { v } = ctx, dir = ctx.flatDir, side = { x: -dir.z, y: 0, z: dir.x }, far = ctx.reach(12), sure = ctx.sure(), l = ctx.landLater(), from = ctx.here;
ctx.slash("earth", "slam", 3); ctx.shake(0.3, 0.5);
ctx.sound("random.explode", from, { volume: 0.5, pitch: 0.6 }); ctx.sound("dig.stone", from, { volume: 1, pitch: 0.5 });
[0, 0.8, -0.8, 1.9, -1.9].forEach((x, k) => ctx.later(1 + k * 4, () => {
  let pos = ctx.groundAt(v.add(v.add(from, v.scale(side, x)), v.scale(dir, 0.8)));
  const box = ctx.model("boulder", v.up(pos, 0.55), { dir, scale: k < 3 ? 1.1 : 0.85 }), met = new Set();
  ctx.debris(pos, "earth", { count: 10, speed: 4 });
  let gone = 0;
  const roll = () => {
    const next = v.add(pos, v.scale(dir, 0.6)), g = ctx.groundAt(v.up(next, 1.2)), wall = ctx.block(v.up(g, 0.4));
    if (gone >= far - 1.4 || g.y - pos.y > 1.1 || (wall && !wall.isAir && !wall.isLiquid)) { box?.remove(); ctx.sound("dig.stone", pos, { volume: 1, pitch: 0.7 }); if (k === 4) l.done(); return; }
    gone += 0.6; pos = { ...next, y: Math.max(g.y, pos.y - 0.6) };
    box?.move(v.up(pos, 0.55), dir);
    const n = Math.round(gone / 0.6);
    if (n % 3 === 0) ctx.smoke(v.up(pos, 0.2), "earth", { count: 3, speed: 0.8, size: 0.3, radius: 0.4, color: [0.55, 0.46, 0.34] });
    if (n % 6 === 1) ctx.sound("dig.gravel", pos, { volume: 0.9, pitch: 0.6 });
    for (const e of ctx.mobsNear(pos, 1.25)) {
      if (met.has(e.id)) continue;
      met.add(e.id); sure.apply(e, { damage: 5, knock: 0.45, up: 0.15 }, dir, "earth"); l.land(ctx.hitEntity(e));
      ctx.debris(v.up(e.location, 0.6), "earth", { count: 8, speed: 4 }); ctx.sound("mob.irongolem.hit", pos, { volume: 0.6, pitch: 0.7 });
    }
    ctx.later(1, roll);
  };
  roll();
}));
return l.promise;
""")
spell("bone_prison","necromancer","scythe","Bone Prison",13,3,"ribs that close.",
"A rib cage bursts out of the ground round one mob and closes. It can't get out, and nothing it does gets out either.",
["strike"],["hits","lasts","reach"],[],["#efe6cf","#58d2cc"],["bone","bone","iron_nugget"],
[("time","3 sec","locked in"),("reach","14 blocks","reach")],
"Locks the mob you look at in for 3 seconds, up to 14 blocks away: it can't move, hit or shoot. Your risen go after it. Big bosses are only slowed.",
"""
const { v } = ctx, far = ctx.reach(14), e = ctx.event?.mob ?? ctx.foe(far, 0.9), ticks = ctx.lasts(60);
const at = ctx.groundAt(e?.isValid ? { ...e.location } : ctx.ray(far).point), boss = ctx.isBoss(e);
ctx.model("bone_prison", at, { life: ticks / 20, dir: ctx.flatDir, scale: e?.isValid ? Math.max(0.9, Math.min(2.6, ctx.headOf(e) / 2.1)) : 1 });
ctx.sound("mob.skeleton.step", at, { volume: 1, pitch: 0.5 }); ctx.sound("dig.soul_sand", at, { volume: 1, pitch: 0.6 }); ctx.debris(at, "earth", { count: 18, speed: 4 });
ctx.later(5, () => { ctx.sound("random.anvil_land", at, { volume: 0.3, pitch: 0.7 }); ctx.wave(v.up(at, 0.2), "shadow", { radius: 0.4, count: 20, speed: 3, size: 0.15, life: 0.4 }); });
if (!e?.isValid) return { point: v.up(at, 0.5) };
ctx.apply(e, { slow: [60, boss ? 1 : 6] }, ctx.dir, "shadow");
if (!boss) ctx.stun(e, 60);
if (ctx.helpers().length) ctx.sendAt(e);
return ctx.hitEntity(e);
""",element="shadow")
spell("bone_wall","necromancer","scythe","Bone Wall",31,5,"a graveyard fence.",
"Pull a wall of bones out of the ground in front of you. The living don't get through it.",
["area"],["hits","lasts","reach"],["linger","pull","force"],["#efe6cf","#94612f"],["bone_block","bone"],
[("time","8 sec","lasts"),("area","7 blocks","wide"),("reach","5 blocks","in front")],
"A wall 7 blocks wide stands in front of the spot you look at, up to 5 blocks away, for 8 seconds. Mobs on both sides are thrown back when they touch it. You, your party and your risen walk through. It places no blocks, and big bosses break through.",
"""
const { v } = ctx, dir = ctx.flatDir, side = { x: -dir.z, y: 0, z: dir.x }, far = ctx.reach(5), aim = ctx.ray(far + 2).point, d0 = v.dot(v.sub(aim, ctx.here), dir);
const at = ctx.groundAt(ctx.fromImpact ? { ...ctx.center } : v.add(ctx.here, v.scale(dir, Math.max(1.6, Math.min(far, d0 - 0.8))))), ticks = ctx.lasts(160), half = 3.5, met = new Map();
let first;
ctx.plant("bones", "bone_wall", at, ctx.running("bones") + ticks, { dir });
ctx.sound("mob.skeleton.hurt", at, { volume: 1, pitch: 0.5 }); ctx.sound("dig.soul_sand", at, { volume: 1, pitch: 0.6 });
for (let k = 0; k < 7; k++) ctx.later(1 + Math.abs(k - 3), () => ctx.debris(v.add(at, v.scale(side, k - 3)), "earth", { count: 7, speed: 3.5 }));
const guard = () => {
  for (const e of ctx.mobsNear(at, half + 1.5)) {
    const d = v.sub(e.location, at), deep = v.dot(d, dir), wide = v.dot(d, side);
    if (Math.abs(wide) > half + 0.3 || Math.abs(d.y) > 2.4 || ctx.isBoss(e)) continue;
    const from = met.get(e.id) ?? (deep < 0 ? -1 : 1);   // the side it came from
    if (deep * from > 0.95) { met.set(e.id, from); continue; }
    const out = v.scale(dir, from);
    if (!met.has(e.id) || !guard.hit.has(e.id)) { guard.hit.add(e.id); met.set(e.id, from); ctx.apply(e, {}, out, "shadow"); }
    ctx.keepOut(e, out, 0.95 - deep * from); first ??= e;
    ctx.glow(v.add(at, v.add(v.scale(side, wide), { x: 0, y: 1, z: 0 })), "earth", { size: 0.2, life: 0.25, color: [0.93, 0.9, 0.78], shape: "chip" });
  }
};
guard.hit = new Set();
const near = ctx.mobsNear(at, half)[0];
ctx.during("bones", ticks, 3, guard);
return ctx.hitEntity(near) ?? { point: v.up(at, 1) };
""",element="shadow")
