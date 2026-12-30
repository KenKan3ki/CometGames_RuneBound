import json,sys,re
S={}
def spell(id,cls,only,name,level,cost,head,desc,shapes,does,no,colors,recipe,stats,text,cast,element=None,extra="",why="which runes work on it"):
    q=json.dumps
    nr=f", noRunes: {q(no)}" if no else ""
    st=", ".join("{ icon: %s, value: %s, caption: %s }"%tuple(q(x,ensure_ascii=False) for x in s) for s in stats)
    tool={"wand":"wand"}.get(only,only)
    body="\n".join(("        "+l if l else l) for l in cast.strip("\n").split("\n"))
    out=f"""// Runebound {cls.capitalize()}: {head}
export default {{
  id: {q(id)},
  type: "spell",
  cls: {q(cls)},
  only: {q(only)},
"""
    if "armor" in re.split(r"(?<!\|)\|(?!\|)", extra)[0]: out+="  armor: true,   // goes on armor too (gear_edit.js)\n"
    out+=f"  shapes: {q(shapes)}, does: {q(does)}{nr},   // {why} (engine/runes.js)\n"
    if element: out+=f"  element: {q(element)},\n"
    out+=f"  name: {q(name,ensure_ascii=False)},\n  description: {q(desc,ensure_ascii=False)},\n  level: {level},\n  cost: {cost},\n"
    for l in re.split(r"(?<!\|)\|(?!\|)", extra)[1:]: out+=f"  {l}\n"
    out+=f"""  icon: {{ art16: true, glyph: [], colors: {q(colors)} }},   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: {q(["minecraft:"+r for r in ["paper"]+recipe])},
  stats: [{st}],
  tools: {{
    {only}: {{
      text: {q(text,ensure_ascii=False)},
      cast(ctx) {{
{body}
      }},
    }},
  }},
}};
"""
    open(f"{id}.js","w").write(out)
TWIN="Twin would cost more than the whole bar; which runes work on it"

# ---------------- Mage
spell("comet_shower","mage","wand","Comet Shower",44,75,"the sky throws ice.",
"Pull a dozen comets of ice out of the night sky. They come down one after the other on the place you picked.",
["area"],["damage","hits","radius","reach"],["linger","pierce"],["#a4d2f8","#eef1f3"],["packed_ice","snowball","ender_pearl"],
[("damage","12","comets"),("damage","3 hearts","each"),("time","4 sec","lasts"),("area","7 blocks","area"),("reach","20 blocks","reach")],
"Aim at a spot up to 20 blocks away. 12 comets fall over 4 seconds on a circle of 7 blocks around it, and every second one comes down right on a mob. Each one takes 3 hearts from mobs within 2 blocks of where it lands, and chills them. Breaks no blocks.",
"""
const { v } = ctx, far = ctx.reach(20), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(7), hit = ctx.sure(), l = ctx.landLater();
ctx.sound("mob.breeze.shoot", at, { volume: 1, pitch: 0.5 }); ctx.sound("beacon.power", at, { volume: 0.7, pitch: 1.6 });
for (let t = 0; t < 80; t += 20) ctx.later(t + 1, () => { for (let j = 0; j < 26; j++) { const a = j * Math.PI / 13; ctx.glow(v.add(at, { x: Math.cos(a) * r, y: 0.12, z: Math.sin(a) * r }), "frost", { size: 0.17, life: 1.05 }); } });
for (let k = 0; k < 12; k++) ctx.later(2 + k * 7, () => {
  const under = ctx.mobsNear(at, r), mark = k % 2 === 0 ? under[(k / 2) % (under.length || 1)] : undefined, a = k * 2.4, d = r * Math.sqrt((k + 0.5) / 12);
  const spot = () => (mark?.isValid ? { ...mark.location } : ctx.groundAt(v.add(at, { x: Math.cos(a) * d, y: 1, z: Math.sin(a) * d })));
  const sky = v.add(spot(), { x: -4.5, y: 13, z: -2.5 });
  for (let t = 0; t < 6; t++) ctx.later(t, () => {   // it comes in at a slant, with a tail
    const to = spot(), head = v.add(sky, v.scale(v.sub(to, sky), (t + 1) / 6));
    ctx.glow(head, "frost", { size: 0.95, life: 0.12 }); ctx.streak(v.add(head, { x: -1.6, y: 4.3, z: -0.9 }), head, "frost", { step: 0.5, size: 0.3, life: 0.28 });
  });
  ctx.later(6, () => {
    const to = spot();
    ctx.shard(v.up(to, 0.5), "frost", { count: 16, speed: 6 }); ctx.wave(v.up(to, 0.2), "frost", { radius: 0.4, count: 24, speed: 6, size: 0.2, life: 0.35 });
    ctx.smoke(v.up(to, 0.4), "frost", { count: 5, speed: 1.5, size: 0.4, radius: 0.6, color: [0.85, 0.93, 1] });
    ctx.sound("random.glass", to, { volume: 0.9, pitch: 0.7 }); ctx.sound("random.explode", to, { volume: 0.35, pitch: 1.6 });
    for (const m of ctx.mobsNear(to, 2)) { hit.apply(m, { damage: 6, slow: [40, 1] }, v.sub(m.location, to), "frost"); l.land(ctx.hitEntity(m)); }
  });
});
ctx.later(90, () => { l.land({ point: at, block: true }); l.done(); });
return l.promise;
""","frost","|twinDelay: 40,")

spell("void_rift","mage","wand","Void Rift",47,60,"a tear in the world, and it's hungry.",
"Tear the air open. The rift drags in everything around it, holds it there, and then it shuts.",
["area"],["damage","hits","radius","reach"],["force","pull","linger","catalyst"],["#2b1d3f","#7d50d0"],["ender_pearl","ender_pearl","obsidian"],
[("damage","7 hearts","as it shuts"),("time","3 sec","lasts"),("area","8 blocks","pulls"),("area","4 blocks","shuts on"),("reach","16 blocks","reach")],
"Opens up to 16 blocks away, where you look. For 3 seconds, mobs within 8 blocks are dragged into it. Then it snaps shut, and everything within 4 blocks of it takes 7 hearts.",
"""
const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), mid = v.up(at, 1.4), wide = ctx.area(8), r = ctx.area(4), side = v.rotY(ctx.flatDir, 90), l = ctx.landLater(), purple = [0.6, 0.3, 1], hit = ctx.sure();
ctx.sound("mob.endermen.portal", at, { volume: 1, pitch: 0.4 }); ctx.sound("beacon.deactivate", at, { volume: 1, pitch: 0.5 });
for (let t = 0; t < 60; t += 4) ctx.later(t + 1, () => {
  const open = Math.min(1, (t + 4) / 12);
  for (let h = -5; h <= 5; h++) {   // a tall slit, pointed at both ends
    const w = 0.45 * open * (1 - (h / 5.6) ** 2), y = h * 0.34 * open;
    ctx.glow(v.up(mid, y), "shadow", { size: 0.5 * open, life: 0.26, color: [0.02, 0, 0.05] });
    for (const s of [-1, 1]) ctx.glow(v.add(v.up(mid, y), v.scale(side, s * w)), "ender", { size: 0.2, life: 0.26, color: purple });
  }
  for (let k = 0; k < 6; k++) { const a = t * 0.4 + k * 1.05, d = wide * (0.35 + ((k * 5 + t / 4) % 6) / 9); ctx.streak(v.add(mid, { x: Math.cos(a) * d, y: 0.3 - (k % 3) * 0.5, z: Math.sin(a) * d }), v.add(mid, { x: Math.cos(a + 0.2) * d * 0.7, y: 0.1, z: Math.sin(a + 0.2) * d * 0.7 }), "ender", { step: 0.35, size: 0.14, color: purple }); }
  for (const m of ctx.mobsNear(at, wide)) {
    const d = v.sub(at, m.location), len = Math.hypot(d.x, d.z);
    ctx.push(m, len > 0.3 ? v.scale(v.flat(d), Math.min(1.3, 0.16 + len * 0.17)) : { x: 0, y: 0, z: 0 }, len > 1.5 ? 0.12 : 0);
  }
  if (t % 20 === 0) ctx.sound("mob.warden.heartbeat", at, { volume: 1, pitch: 0.6 + t / 100 });
});
ctx.later(63, () => {
  ctx.streak(v.up(mid, 2.4), v.up(mid, -1.3), "ender", { step: 0.12, size: 0.45, life: 0.3, color: [1, 0.9, 1] });
  ctx.burst(mid, "ender", { count: 40, speed: 8, size: 0.24, color: purple }); ctx.wave(v.up(at, 0.3), "ender", { radius: 0.4, count: 44, speed: r * 2.6, size: 0.24, life: 0.4, color: purple });
  ctx.sound("random.explode", at, { volume: 0.8, pitch: 0.7 }); ctx.sound("mob.endermen.portal", at, { volume: 1, pitch: 1.6 });
  if (ctx.near({ location: at }, 14)) ctx.shake(0.25, 0.3);
  for (const m of ctx.mobsNear(at, r)) { hit.apply(m, { damage: 14 }, v.sub(m.location, at), "void"); l.land(ctx.hitEntity(m)); }
  l.land({ point: mid, block: true }); l.done();
});
return l.promise;
""","void","|twinDelay: 70,")

spell("elemental_storm","mage","wand","Elemental Storm",50,110,"all four at once.",
"Everything you know, in one cloud. Water, lightning, frost and fire come down in turn, and each one makes the next one worse.",
["area"],["damage","hits","radius","reach"],["linger","twin","force","pull"],["#2b1d3f","#ffd64f"],["blaze_powder","ice","lapis_lazuli","copper_ingot"],
[("damage","1.5 hearts","a second"),("damage","reactions","on top"),("time","8 sec","lasts"),("area","8 blocks","area"),("reach","16 blocks","reach")],
"Falls up to 16 blocks away, where you look. For 8 seconds, mobs within 8 blocks of its middle take 1.5 hearts a second: water, lightning, frost, fire, and then the same again. So they're Wet, then Shocked, then Chilled, and then they Melt for 3 hearts more.",
"""
const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(8), hit = ctx.sure(), first = ctx.mobsNear(at, r)[0], turn = ["water", "storm", "frost", "fire"];
const about = (d) => { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * d; return { x: Math.cos(a) * q, y: 0, z: Math.sin(a) * q }; };
ctx.sound("ambient.weather.thunder", at, { volume: 0.7, pitch: 1.3 });
for (let k = 0; k < 8; k++) ctx.later(k * 20 + 6, () => {
  const el = turn[k % 4], mobs = ctx.mobsNear(at, r);
  for (let j = 0; j < 4; j++) ctx.later(j * 5, () => {
    ctx.smoke(v.up(at, 6), "storm", { count: 9, speed: 0.4, size: 0.7, radius: r * 0.75, life: 0.9, color: [0.3, 0.27, 0.4] });
    for (let n = 0; n < 5; n++) {
      const p = v.add(at, about(r * 0.95));
      if (el === "storm") { if (n < 2) ctx.zap(v.up(p, 6), v.up(p, 0.2)); }
      else if (el === "fire") ctx.rise(p, "fire", { count: 5, radius: 0.4, size: 0.26, life: 0.7 });
      else ctx.streak(v.add(p, { x: -0.5, y: 5.6, z: 0 }), v.up(p, 0.3), el, { step: 0.55, size: el === "water" ? 0.17 : 0.2 });
    }
  });
  ctx.wave(v.up(at, 0.2), el, { radius: 0.6, count: 40, speed: r * 1.8, size: 0.2, life: 0.55 });
  ctx.sound({ water: "random.splash", storm: "random.explode", frost: "random.glass", fire: "mob.blaze.shoot" }[el], at, { volume: 0.7, pitch: el === "storm" ? 1.5 : 0.9 });
  for (const m of mobs) { if (el === "storm") ctx.zap(v.up(m.location, 6), v.up(m.location, 1)); hit.apply(m, { damage: 3, ...(el === "fire" ? { burn: 2 } : {}) }, v.sub(m.location, at), el); }
});
return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
""","arcane")

# ---------------- Fighter
spell("sky_rush","fighter","sword","Sky Rush",44,3,"up, and all the way down again.",
"Launch a mob into the sky, jump after it, cut it up there, and send it back to the ground.",
["move","strike"],["damage","hits","reach"],["force"],["#a4d2f8","#eef1f3"],["iron_ingot","feather","feather"],
[("damage","1 heart","each of 4 cuts"),("damage","3 hearts","the slam"),("reach","5 blocks","reach")],
"The mob you look at, up to 5 blocks away, is thrown about 6 blocks up and you go with it. Four cuts take 1 heart each, then you slam it down for 3 hearts, about 7 in all. The fall doesn't hurt you.",
"""
const { v } = ctx, p = ctx.player, e = ctx.foe(ctx.reach(5), 0.5), hit = ctx.ticking(), last = ctx.sure(), l = ctx.landLater(), dir = ctx.flatDir;
if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
ctx.softLanding(120);
const close = (up) => { const d = v.sub(e.location, p.location), far = Math.hypot(d.x, d.z); ctx.push(p, far > 1.6 ? v.scale(v.flat(d), Math.min(1.2, (far - 1.4) * 0.35)) : { x: 0, y: 0, z: 0 }, up); };
ctx.slash("steel", "rising", 4);
ctx.sound("mace.smash_air", p.location, { volume: 1, pitch: 1.2 });
ctx.smoke(v.up(e.location, 0.2), "wind", { count: 10, speed: 2.5, size: 0.3, radius: 0.6 });
ctx.push(e, v.scale(dir, 0.15), 1.02); ctx.later(2, () => { if (e.isValid) close(0.98); });
for (let k = 0; k < 4; k++) ctx.later(9 + k * 3, () => {
  if (!e.isValid) return;
  ctx.push(e, { x: 0, y: 0, z: 0 }, 0.2); close(0.2);   // both hang there for a moment
  const at = v.up(e.location, 1), side = v.rotY(dir, k % 2 ? 90 : -90);
  ctx.streak(v.add(at, v.add(v.scale(side, 1.3), { x: 0, y: k < 2 ? 0.9 : -0.6, z: 0 })), v.add(at, v.add(v.scale(side, -1.3), { x: 0, y: k < 2 ? -0.9 : 0.6, z: 0 })), "steel", { step: 0.2, size: 0.26, life: 0.25 });
  ctx.sound("game.player.attack.strong", at, { volume: 0.8, pitch: 1.2 + k * 0.12 });
  hit.apply(e, { damage: 2 }, dir, "steel"); l.land(ctx.hitEntity(e));
});
ctx.later(23, () => {
  if (!e.isValid) { l.done(); return; }
  const at = v.up(e.location, 1);
  ctx.streak(v.up(at, 1.6), v.up(at, -1.4), "gold", { step: 0.16, size: 0.36, life: 0.3 });
  ctx.sound("mace.smash_ground", at, { volume: 1, pitch: 1 }); ctx.shake(0.15, 0.2);
  last.apply(e, { damage: 6 }, dir, "steel");
  ctx.push(e, v.scale(dir, 0.3), -1.4); ctx.push(p, { x: 0, y: 0, z: 0 }, -0.5);
  ctx.later(6, () => { if (!e.isValid) return; const g = ctx.groundAt(e.location); ctx.wave(v.up(g, 0.2), "earth", { radius: 0.4, count: 26, speed: 6, size: 0.22, life: 0.4 }); ctx.debris(v.up(g, 0.2), "earth", { count: 14, speed: 5, size: 0.1 }); });
  l.land(ctx.hitEntity(e)); l.done();
});
return l.promise;
""",None,"|twinDelay: 40,|noSplit: true,")

spell("unbroken","fighter","sword","Unbroken",47,3,"not today.",
"You should have fallen by now, and you know it, and you don't. Made for armor, on Low health.",
["aid"],["lasts"],["twin"],["#d4372f","#8b9199"],["iron_ingot","iron_ingot","totem_of_undying"],
[("heal","no damage","under 4 hearts"),("time","5 sec","lasts")],
"For 5 seconds, nothing can hurt you while you have 4 hearts or less, and above that you take 40% less damage. Set off by a hit or a kill, it waits until you're under half health.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(100), red = [0.95, 0.12, 0.15];
const hold = () => { try { p.addEffect("resistance", 6, { amplifier: ctx.healthOf().have <= 8 ? 4 : 1, showParticles: false }); } catch { /* left */ } };
hold();
ctx.during("unbroken", end, 2, (k) => {
  hold();
  if (k % 4) return;
  const c = v.up(p.location, 2.5), side = v.rotY(v.flat(p.getViewDirection()), 90), big = k % 8 ? 1 : 1.25;   // a heart over you that keeps beating
  for (const [x, y] of [[0, -0.32], [-0.14, -0.16], [0.14, -0.16], [-0.28, 0.02], [0.28, 0.02], [-0.16, 0.16], [0.16, 0.16], [0, 0.04]]) ctx.glow(v.add(v.up(c, y * big), v.scale(side, x * big)), "fire", { size: 0.17 * big, life: 0.45, color: red });
  if (k % 10 === 0) ctx.sound("mob.warden.heartbeat", p.location, { volume: 1, pitch: 1 });
});
ctx.wave(v.up(p.location, 1), "steel", { radius: 0.4, count: 30, speed: 5, size: 0.2, life: 0.45 }); ctx.burst(v.up(p.location, 1.1), "steel", { count: 18, speed: 4, size: 0.16 });
ctx.sound("random.totem", p.location, { volume: 0.5, pitch: 1.3 }); ctx.sound("random.anvil_land", p.location, { volume: 0.5, pitch: 0.7 });
ctx.notify("§cUnbroken: §7you can't fall", 40);
return { point: v.up(p.location, 1) };
""",None,"armor|canCast: (ctx) => (!ctx.inTrouble ? \"~you're fine\" : ctx.pressed || !ctx.running(\"unbroken\") ? undefined : \"~still standing\"),")

spell("last_word","fighter","sword","Last Word",50,4,"everything you have, in one cut.",
"Put your sword away. Breathe. Then draw it once, with everything you have left. It uses all your actions, and each one makes the cut harder.",
["strike","area"],["damage","hits","reach"],["twin","linger","pull"],["#eef1f3","#d4372f"],["iron_ingot","iron_ingot","diamond"],
[("damage","2.5 hearts","per action"),("mana","4 actions","at least"),("reach","8 blocks","reach")],
"Half a second after you use it, everything up to 8 blocks in front of you takes 2.5 hearts for each action you had, so 10 hearts with 4 and 15 hearts with 6.",
"""
const { v } = ctx, p = ctx.player, spare = Math.floor(ctx.resource().have + 1e-6), n = 4 + spare, l = ctx.landLater(), sure = ctx.sure(), reach = ctx.reach(8);
if (spare) ctx.gain(-spare);
ctx.sound("armor.equip_iron", p.location, { volume: 1, pitch: 0.7 });
for (let t = 0; t < 9; t += 2) ctx.later(t, () => { const d = v.flat(p.getViewDirection()), hip = v.add(v.up(p.location, 0.9), v.scale(v.rotY(d, 90), 0.45)); ctx.glow(hip, "steel", { size: 0.14 + t * 0.045, life: 0.18 }); ctx.wave(hip, "steel", { radius: 1.1 - t * 0.1, count: 8, speed: -2.5, size: 0.1, life: 0.2 }); });
ctx.later(10, () => {
  const now = ctx.with({ dir: p.getViewDirection() }), dir = now.flatDir, me = ctx.fromImpact ? ctx.center : p.location;
  for (let w = -80; w <= 80; w += 4) { const d = v.rotY(dir, w), edge = 1 - Math.abs(w) / 110; ctx.streak(v.add(v.up(me, 1.15), v.scale(d, reach * 0.9)), v.add(v.up(me, 1.15), v.scale(d, reach)), "steel", { step: 0.4, size: 0.5 * edge, life: 0.35 }); if (w % 16 === 0) ctx.streak(v.add(v.up(me, 1.15), v.scale(d, 1.2)), v.add(v.up(me, 1.15), v.scale(d, reach * 0.85)), "steel", { step: 0.9, size: 0.17, life: 0.22 }); }
  ctx.slash("steel", "sweep", 5);
  ctx.sound("item.trident.riptide_3", me, { volume: 0.6, pitch: 1.7 }); ctx.sound("game.player.attack.strong", me, { volume: 1, pitch: 0.5 }); ctx.sound("random.anvil_land", me, { volume: 0.4, pitch: 1.8 });
  ctx.shake(0.1 + n * 0.03, 0.35);
  for (const e of now.inFront(reach, 0.2)) { sure.apply(e, { damage: 5 * n, knock: 0.5, up: 0.2 }, dir, "steel"); ctx.streak(v.add(v.up(e.location, 1.2), v.scale(v.rotY(dir, 90), -1)), v.add(v.up(e.location, 0.9), v.scale(v.rotY(dir, 90), 1)), "fire", { step: 0.18, size: 0.22, life: 0.4, color: [0.9, 0.08, 0.1] }); l.land(ctx.hitEntity(e)); }
  ctx.notify(`§6Last Word x${n}`, 35);
  l.done();
});
return l.promise;
""",None,"|costText: \"All actions (4+)\",   // it takes 4, and then every whole one that's left|costStat: \"All (4+)\",")

# ---------------- Barbarian
spell("blood_oath","barbarian","axe","Blood Oath",44,45,"paid in advance.",
"Cut your palm and swear on it. Your blood runs, and everything you do hits much harder. It never takes your last heart.",
["aid"],["lasts"],["blood_price"],["#8e1a1a","#d4372f"],["redstone","redstone","iron_nugget"],
[("damage","+50%","damage"),("damage","0.5 heart","yours, a second"),("time","10 sec","lasts")],
"For 10 seconds, your swings and your skills deal 50% more damage, and you lose half a heart a second. At 1 heart you stop losing any, and the oath goes on.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(200), red = [0.75, 0.04, 0.06];
ctx.turnOn("bloodOath", end + 1);
ctx.onSwing("blood_oath", end, (mob, damage) => { ctx.addTo(mob, damage * 0.5); ctx.burst(v.up(mob.location, 1), "fire", { count: 8, speed: 3.5, size: 0.15, color: red }); });
ctx.during("blood_oath", end, 5, (k) => {
  const hand = v.add(v.up(p.location, 0.9), v.scale(v.rotY(v.flat(p.getViewDirection()), k % 2 ? 90 : -90), 0.45));
  ctx.burst(hand, "fire", { count: 3, speed: 0.6, size: 0.12, life: 0.6, gravity: -9, color: red });   // it drips from your fists
  if (k % 4 === 0 && k && ctx.healthOf().have > 2.01) { ctx.payHealth(1); ctx.sound("mob.warden.heartbeat", p.location, { volume: 0.7, pitch: 1.2 }); }
});
ctx.wave(v.up(p.location, 0.2), "fire", { radius: 0.5, count: 34, speed: 5, size: 0.22, life: 0.5, color: red }); ctx.rise(p.location, "fire", { count: 18, radius: 0.6, size: 0.17, life: 0.9, color: red });
ctx.sound("mob.ravager.bite", p.location, { volume: 0.7, pitch: 0.7 }); ctx.sound("mob.ravager.roar", p.location, { volume: 0.6, pitch: 0.7 });
ctx.notify("§4Blood Oath: §7+50% damage", 40);
return { point: v.up(p.location, 1) };
""",None,"|canCast: (ctx) => (ctx.pressed || !ctx.isOn(\"bloodOath\") ? undefined : \"~still sworn\"),")

spell("split_the_earth","barbarian","axe","Split the Earth",47,60,"the ground gives up.",
"Bring your axe down so hard that the ground tears open in front of you. The crack throws everything on it into the air. No block breaks.",
["area"],["damage","hits","reach"],["linger","twin"],["#94612f","#63352c"],["cobblestone","cobblestone","iron_ingot"],
[("damage","5 hearts","damage"),("time","3 sec","slowed"),("reach","16 blocks","reach"),("area","4 blocks","wide")],
"The crack runs 16 blocks forward and is about 4 blocks wide. Every mob on it takes 5 hearts, is thrown up, and has Slowness II for 3 seconds.",
"""
const { v } = ctx, me = { ...ctx.here }, dir = v.flat(ctx.aimed(ctx.reach(16))), side = v.rotY(dir, 90), far = Math.min(ctx.reach(16), (ctx.wall(ctx.reach(16), v.up(me, 1.7), dir)?.dist ?? 99) + 0.3), met = new Set(), l = ctx.landLater(), steps = Math.max(1, Math.ceil(far / 1.6));
ctx.slash("steel", "chop", 4);
ctx.sound("random.explode", me, { volume: 1, pitch: 0.6 }); ctx.sound("mace.heavy_smash_ground", me, { volume: 1, pitch: 0.7 });
ctx.shake(0.3, 0.5);
for (let k = 1; k <= steps; k++) ctx.later(k, () => {
  const d = Math.min(far, k * 1.6), at = ctx.groundAt(v.up(v.add(v.add(me, v.scale(dir, d)), v.scale(side, k % 2 ? 0.35 : -0.35)), 1.2));
  if (k % 3 === 0) ctx.spike(v.add(at, v.scale(side, k % 2 ? 1.3 : -1.3)), "stone");
  for (let j = 0; j < 4; j++) ctx.later(j * 9, () => ctx.glow(v.up(at, 0.08), "shadow", { size: 0.7, life: 0.55, color: [0.05, 0.03, 0.02] }));   // the crack stays black for a moment
  ctx.debris(v.up(at, 0.2), "earth", { count: 12, speed: 7, size: 0.12 }); ctx.smoke(v.up(at, 0.3), "earth", { count: 3, speed: 2, size: 0.34, radius: 0.8, color: [0.55, 0.45, 0.34] });
  if (k % 2) ctx.sound("dig.stone", at, { volume: 1, pitch: 0.6 });
  for (const e of ctx.mobsNear(at, 4)) {
    if (met.has(e.id)) continue;
    const q = v.sub(e.location, me), along = q.x * dir.x + q.z * dir.z, off = Math.abs(q.x * side.x + q.z * side.z);
    if (along < -0.5 || along > d + 1 || along > far + 0.5 || off > 2.2 || Math.abs(q.y) > 4) continue;
    met.add(e.id); ctx.apply(e, { damage: 10, up: 0.95, knock: 0.2, slow: [60, 1] }, dir, "earth"); l.land(ctx.hitEntity(e));
  }
  if (k === steps) l.done();
});
return l.promise;
""")

spell("endless_fury","barbarian","axe","Endless Fury",50,0,"it isn't over until you say so.",
"Only in Frenzy. You don't calm down. Every kill keeps you going, and every swing hits everyone around you.",
["area","aid"],["damage","hits","radius","lasts"],["twin","frenzied","linger","quicken","blood_price"],["#d4372f","#f0821e"],["blaze_powder","blaze_powder","redstone"],
[("time","+6 sec","Frenzy"),("time","+2 sec","each kill"),("damage","2 hearts","each swing"),("area","4 blocks","area")],
"Your Frenzy lasts 6 seconds longer, and 2 seconds more for each mob you kill in it, 10 kills at most. Until it ends, each hit of your axe also takes 2 hearts from every mob within 4 blocks of you. It works once in a Frenzy.",
"""
const { v } = ctx, p = ctx.player, r = ctx.area(4), red = [1, 0.2, 0.05], first = ctx.mobsNear(ctx.here, r)[0];
let kills = 0;
const until = () => ctx.turnOn("endless", ctx.frenzyLeft());
const hitAll = (c) => {
  const me = p.location;
  ctx.wave(v.up(me, 0.9), "fire", { radius: 0.6, count: 30, speed: r * 3, size: 0.24, life: 0.3, color: red }); ctx.sound("item.spear.attack_miss", me, { volume: 1, pitch: 0.6 });
  for (const e of ctx.mobsNear(me, r)) c.with({ mod: { ...c.mod, runes: ctx.mod.runes } }).apply(e, { damage: 4 }, v.sub(e.location, me), "steel");
};
ctx.moreFrenzy(ctx.lasts(120)); until();
ctx.onEachHit("endless_fury", 1200, (mob, c) => { if (ctx.isOn("endless")) hitAll(c); });
ctx.onEachKill("endless_fury", 1200, () => { if (!ctx.isOn("endless") || kills >= 10) return; kills++; ctx.moreFrenzy(40); until(); ctx.notify("§cEndless Fury: §7+2 seconds", 25); ctx.sound("mob.ravager.roar", p.location, { volume: 0.4, pitch: 1.4 }); });
hitAll(ctx.sure());
for (let k = 0; k < 3; k++) ctx.later(k * 4, () => ctx.wave(v.up(p.location, 0.3 + k * 0.7), "fire", { radius: 0.5, count: 34, speed: 7, size: 0.24, life: 0.45, color: red }));
const glow = () => { if (!ctx.isOn("endless")) return; const side = v.rotY(v.flat(p.getViewDirection()), 90); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) ctx.glow(v.add(v.up(p.location, 2 + j * 0.16), v.scale(side, s * (0.25 + j * 0.09))), "fire", { size: 0.2 - j * 0.035, life: 0.32, color: red }); ctx.later(5, glow); };   // horns of fire
glow();
ctx.sound("mob.ravager.roar", p.location, { volume: 1, pitch: 0.6 }); ctx.shake(0.25, 0.4);
ctx.notify("§4Endless Fury!", 40);
return ctx.hitEntity(first) ?? { point: v.up(p.location, 1) };
""",None,"|canCast: (ctx) => (!ctx.frenzied ? (ctx.pressed ? \"Only in Frenzy\" : \"~not in Frenzy\") : ctx.isOn(\"endless\") ? (ctx.pressed ? \"You're already at it\" : \"~already on\") : undefined),")

# ---------------- Vanguard
spell("titans_grip","vanguard","mace","Titan's Grip",44,50,"put it down. No, over there.",
"Grab a mob, hold it up in front of you so everyone can see, and throw it at its friends. Too big for bosses.",
["strike"],["damage","hits","reach"],["force"],["#8b9199","#55a036"],["iron_ingot","leather","piston"],
[("damage","6 hearts","the throw"),("damage","3 hearts","where it lands"),("time","3 sec","held"),("reach","5 blocks","reach")],
"The mob you look at, up to 5 blocks away, is held in front of you for 3 seconds and can't do anything. Then it flies where you look: it takes 6 hearts when it lands, and mobs within 2.5 blocks of it take 3 hearts.",
"""
const { v } = ctx, p = ctx.player, e = ctx.foe(ctx.reach(5), 0.5), l = ctx.landLater(), sure = ctx.sure(), hold = 60;
if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
if (ctx.isBoss(e)) { ctx.warn("§7It's too big to hold"); return undefined; }
let gone = false;
ctx.stun(e, hold / (ctx.mod.lastMult ?? 1));
ctx.sound("mob.irongolem.throw", p.location, { volume: 1, pitch: 0.6 }); ctx.sound("armor.equip_netherite", p.location, { volume: 1, pitch: 0.6 });
ctx.during("titans_grip", hold, 1, (k) => {
  if (gone || !ctx.carry(e)) return;
  if (k % 4) return;
  const c = v.up(e.location, 0.8), side = v.rotY(v.flat(p.getViewDirection()), 90);
  for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) ctx.glow(v.add(v.up(c, j * 0.32), v.scale(side, s * 0.6)), "steel", { size: 0.3, life: 0.25, color: [0.55, 0.57, 0.62] });   // two hands of stone round it
});
ctx.later(hold + 2, () => {
  gone = true;
  if (!e.isValid) { l.done(); return; }
  const dir = v.flat(p.getViewDirection()); let down = false;
  ctx.push(e, v.scale(dir, 2.3), 0.4);
  ctx.sound("mace.smash_air", p.location, { volume: 1, pitch: 0.8 });
  const crash = () => {
    if (down) return;
    down = true;
    if (e.isValid) {
      const at = { ...e.location };
      ctx.wave(v.up(at, 0.2), "earth", { radius: 0.4, count: 30, speed: 6, size: 0.24, life: 0.4 }); ctx.debris(v.up(at, 0.2), "earth", { count: 18, speed: 5, size: 0.11 });
      ctx.sound("mace.heavy_smash_ground", at, { volume: 1, pitch: 1 }); if (ctx.near(e, 10)) ctx.shake(0.18, 0.25);
      for (const o of ctx.mobsNear(at, 2.5)) if (o.id !== e.id) sure.hurt(o, 6, "entityAttack", "steel");
      sure.apply(e, { damage: 12 }, dir, "steel"); l.land(ctx.hitEntity(e));
    }
    l.done();
  };
  for (let t = 1; t <= 18; t++) ctx.later(t, () => {
    if (down || !e.isValid) { if (!down && t === 18) crash(); return; }
    if (t % 2) ctx.smoke(v.up(e.location, 0.6), "wind", { count: 2, speed: 0.4, size: 0.24 });
    let floor = false; try { floor = e.isOnGround; } catch { /* gone */ }
    if (t === 18 || (t > 5 && floor) || (t > 1 && ctx.wall(1.1, v.up(e.location, 0.6), dir))) crash();
  });
});
return l.promise;
""",None,"|twinDelay: 90,|canCast: (ctx) => (!ctx.running(\"titans_grip\") ? undefined : ctx.pressed ? \"Your hands are full\" : \"~hands full\"),")

spell("colossus","vanguard","mace","Colossus",47,60,"bigger than all of this.",
"For a moment you're as big as you feel. Hits hardly reach you, and yours go right through.",
["aid"],["lasts"],[],["#7c7f8a","#ffd64f"],["iron_block","golden_apple"],
[("heal","10 hearts","extra"),("damage","Strength II","for you"),("time","12 sec","lasts")],
"For 12 seconds you have 10 extra hearts and Strength II.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(240), stone = [0.62, 0.64, 0.7];
ctx.effect(p, "absorption", 240, 4); ctx.effect(p, "strength", 240, 1);
const shape = [[0, 4.1], [-0.35, 4.1], [0.35, 4.1], [0, 4.45], [-0.8, 3.4], [-0.4, 3.4], [0, 3.4], [0.4, 3.4], [0.8, 3.4], [-1.25, 3.2], [1.25, 3.2], [-1.4, 2.6], [1.4, 2.6], [-1.45, 2], [1.45, 2], [-0.6, 2.7], [0, 2.7], [0.6, 2.7], [-0.45, 2], [0.45, 2], [-0.5, 1.2], [0.5, 1.2], [-0.55, 0.4], [0.55, 0.4]];
ctx.during("colossus", end, 8, (k) => {   // a giant that stands behind you and moves with you
  const d = v.flat(p.getViewDirection()), side = v.rotY(d, 90), back = v.add(p.location, v.scale(d, -0.9)), fade = k * 8 > end - 40 ? 0.55 : 1;
  for (const [x, y] of shape) ctx.glow(v.add(v.up(back, y), v.scale(side, x)), "steel", { size: 0.42 * fade, life: 0.45, color: stone });
  for (const x of [-0.16, 0.16]) ctx.glow(v.add(v.add(v.up(back, 4.2), v.scale(side, x)), v.scale(d, 0.25)), "gold", { size: 0.16, life: 0.45 });
});
ctx.wave(v.up(p.location, 0.15), "earth", { radius: 0.5, count: 40, speed: 7, size: 0.26, life: 0.5 }); ctx.debris(v.up(p.location, 0.2), "earth", { count: 22, speed: 6, size: 0.12 });
ctx.sound("mob.irongolem.repair", p.location, { volume: 1, pitch: 0.4 }); ctx.sound("mob.warden.roar", p.location, { volume: 0.5, pitch: 0.7 });
ctx.shake(0.25, 0.5);
ctx.notify("§6Colossus", 40);
return { point: v.up(p.location, 1) };
""",None,"|canCast: (ctx) => (ctx.pressed || !ctx.running(\"colossus\") ? undefined : \"~still a giant\"),")

spell("mountainfall","vanguard","mace","Mountainfall",50,66,"they look up. It's too late.",
"Leap so high that they lose sight of you. Then look at the spot, and come down on it like a mountain. The fall doesn't hurt you.",
["move","area"],["damage","hits","radius","reach"],["twin"],["#7c7f8a","#94612f"],["iron_block","feather","cobblestone"],
[("damage","10 hearts","in the middle"),("damage","5 hearts","farther out"),("area","8 blocks","area"),("reach","20 blocks","up"),("reach","12 blocks","far")],
"You leap about 20 blocks up and come down where you look, up to 12 blocks away. Mobs within 3 blocks of that spot take 10 hearts, and mobs within 8 blocks take 5 hearts. All of them are thrown back.",
"""
const { v } = ctx, p = ctx.player, me = { ...p.location }, r = ctx.area(8), sure = ctx.sure();
let down = false;
ctx.sound("mace.smash_air", me, { volume: 1, pitch: 0.5 }); ctx.sound("wind_charge.burst", me, { volume: 1, pitch: 0.6 }); ctx.shake(0.15, 0.3);
ctx.wave(v.up(me, 0.1), "earth", { radius: 0.5, count: 34, speed: 6, size: 0.24, life: 0.4 }); ctx.smoke(v.up(me, 0.1), "earth", { count: 18, speed: 3.5, size: 0.36, radius: 1, color: [0.6, 0.55, 0.48] });
ctx.later(20, () => ctx.notify("§6Look where you want to land", 30));
for (let t = 2; t < 70; t += 2) ctx.later(t, () => {
  if (down) return;
  const c = p.location;
  if (t < 27) { ctx.wave(v.up(c, 0.2), "wind", { radius: 0.5, count: 8, speed: 0.6, size: 0.16, life: 0.35 }); return; }
  for (let h = 0; h < 5; h++) for (let j = 0; j < 3 + h; j++) { const a = j * 6.28 / (3 + h) + t; ctx.glow(v.add(c, { x: Math.cos(a) * h * 0.42, y: h * 0.75 - 0.3, z: Math.sin(a) * h * 0.42 }), "earth", { size: 0.5, life: 0.14, color: h > 3 ? [0.92, 0.94, 1] : [0.45, 0.43, 0.42] }); }   // a mountain, tip down, round you
});
return ctx.leap({ up: 1.95, top: 27, range: 12, slam(at) {
  down = true;
  for (let k = 0; k < 3; k++) ctx.later(k * 2, () => ctx.wave(v.up(at, 0.15 + k * 0.3), "earth", { radius: 0.6, count: 52, speed: r * 2.4, size: 0.32, life: 0.5 }));
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.debris(v.add(at, { x: Math.cos(a) * r * 0.5, y: 0.1, z: Math.sin(a) * r * 0.5 }), "earth", { count: 8, speed: 8, size: 0.14 }); if (k % 2) ctx.spike(v.add(at, { x: Math.cos(a) * 3, y: 0, z: Math.sin(a) * 3 }), "stone"); }
  ctx.smoke(v.up(at, 0.3), "earth", { count: 22, speed: 4, size: 0.45, radius: 2, color: [0.55, 0.5, 0.45] });
  ctx.sound("mace.heavy_smash_ground", at, { volume: 1, pitch: 0.5 }); ctx.sound("random.explode", at, { volume: 1, pitch: 0.6 });
  ctx.shake(0.5, 0.6);
  let first;
  for (const e of ctx.mobsNear(at, r)) { const near = v.dist(e.location, at) <= 3; sure.apply(e, { damage: near ? 20 : 10, knock: near ? 1.2 : 0.8, up: 0.45 }, v.sub(e.location, at), "steel"); first ??= e; }
  return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
} });
""",None,"|twinDelay: 90,|noSplit: true,",TWIN)

# ---------------- Rogue
spell("twin_shadow","rogue","dagger","Twin Shadow",44,40,"it does what you do, a moment later.",
"Your shadow gets up and draws a dagger of its own. Whatever you hit, it hits too.",
["aid"],["lasts"],[],["#c4cbd2","#2b1d3f"],["ink_sac","ink_sac","iron_nugget"],
[("damage","50%","of your hit"),("time","10 sec","lasts")],
"For 10 seconds, each hit of your dagger is repeated by your shadow a moment later, for half its damage. Your skills aren't repeated.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(200), dark = [0.14, 0.08, 0.22];
const body = [[0, 1.65], [0, 1.25], [0, 0.85], [-0.28, 1.15], [0.28, 1.15], [-0.14, 0.4], [0.14, 0.4]];
ctx.onSwing("twin_shadow", end, (mob, damage) => ctx.later(5, () => {
  if (!mob.isValid) return;
  const at = v.up(mob.location, 1), side = v.rotY(v.flat(p.getViewDirection()), 90);
  ctx.streak(v.add(at, v.add(v.scale(side, 1.1), { x: 0, y: 0.7, z: 0 })), v.add(at, v.add(v.scale(side, -1.1), { x: 0, y: -0.5, z: 0 })), "shadow", { step: 0.16, size: 0.3, life: 0.3, color: dark });
  ctx.burst(at, "ender", { count: 6, speed: 3, size: 0.13 }); ctx.sound("item.spear.attack_miss", at, { volume: 0.7, pitch: 0.7 });
  ctx.addTo(mob, damage * 0.5);
}));
ctx.during("twin_shadow", end, 4, () => { const d = v.flat(p.getViewDirection()), side = v.rotY(d, 90), c = v.add(v.add(p.location, v.scale(d, -0.5)), v.scale(side, 0.85)); for (const [x, y] of body) ctx.glow(v.add(v.up(c, y), v.scale(side, x)), "shadow", { size: 0.34, life: 0.28, color: dark }); });   // it stands beside you
ctx.smoke(v.up(p.location, 0.6), "shadow", { count: 16, speed: 1.4, size: 0.34, radius: 0.8, color: dark });
ctx.sound("mob.endermen.portal", p.location, { volume: 0.6, pitch: 0.6 }); ctx.sound("armor.equip_leather", p.location, { volume: 1, pitch: 0.6 });
ctx.notify("§5Your shadow fights beside you", 40);
return { point: v.up(p.location, 1) };
""",None,"|canCast: (ctx) => (ctx.pressed || !ctx.running(\"twin_shadow\") ? undefined : \"~still beside you\"),")

spell("perfect_poison","rogue","dagger","Perfect Poison",47,40,"no cure, no mercy, no trace.",
"A finisher: spend all your combo points on one small cut. What's on the blade does the rest, down to the last bit of health.",
["strike"],["damage","hits","reach","finisher"],["twin","venom"],["#55a036","#a7e07b"],["spider_eye","fermented_spider_eye","glass_bottle"],
[("damage","2 hearts","a second"),("time","6 sec","at 5 points"),("reach","4 blocks","reach")],
"The mob you look at, up to 4 blocks away, takes 2 hearts a second for 1 second, plus 1 second for each combo point: 12 hearts with 5 points. Unlike Poison, it can kill.",
"""
const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5), tick = ctx.ticking(), l = ctx.landLater(), green = [0.5, 1, 0.25];
if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
const n = ctx.spendCombo(), times = 1 + n;
ctx.slash("poison", "thrust", 3);
ctx.sound("game.player.attack.strong", e.location, { volume: 0.7, pitch: 1.6 }); ctx.sound("random.potion.brewed", e.location, { volume: 1, pitch: 1.3 });
ctx.apply(e, {}, ctx.flatDir, "poison");
ctx.burst(v.up(e.location, 1), "poison", { count: 14, speed: 3, size: 0.15, color: green });
for (let k = 1; k <= times; k++) ctx.later(k * 20 - 8, () => {
  if (!e.isValid) return;
  const c = v.up(e.location, ctx.headOf(e) + 0.7), side = v.rotY(v.flat(ctx.player.getViewDirection()), 90);
  tick.hurt(e, 4, "magic", "poison");
  for (const [x, y] of [[-0.18, 0.12], [0.18, 0.12], [0, 0.3], [-0.24, 0.24], [0.24, 0.24], [0, -0.05], [-0.1, -0.2], [0.1, -0.2]]) ctx.glow(v.add(v.up(c, y), v.scale(side, x)), "poison", { size: 0.17, life: 0.6, color: green });   // a small skull
  ctx.rise(e.location, "poison", { count: 6, radius: 0.4, size: 0.15, life: 0.7, color: green }); ctx.sound("mob.slime.small", e.location, { volume: 0.7, pitch: 0.7 });
});
ctx.jobXp(n);
if (n) ctx.notify(`§aPerfect Poison x${n}`, 30);
l.land(ctx.hitEntity(e)); return l.promise;
""","poison","|canCast: (ctx) => (ctx.combo() ? undefined : ctx.pressed ? \"You have no combo points\" : \"~no points\"),",TWIN)

spell("night_falls","rogue","dagger","Night Falls",50,40,"lights out.",
"Put out the light. When it comes back, every mob around you has a dagger wound in its back, and nobody saw you move.",
["area"],["damage","hits","radius"],["twin","linger","pull"],["#0f0a1a","#eef1f3"],["ink_sac","ender_pearl","black_dye"],
[("damage","5 hearts","each mob"),("area","8 blocks","area"),("damage","5 points","after it")],
"You're invisible for 2 seconds, and every mob within 8 blocks of you, 16 at most, is stabbed from behind for 5 hearts, one after the other. You end with 5 combo points, and your next dagger hit in that time comes from the shadows.",
"""
const { v } = ctx, p = ctx.player, me = { ...ctx.here }, r = ctx.area(8), sure = ctx.sure(), l = ctx.landLater(), night = [0.05, 0.03, 0.1], mobs = ctx.mobsNear(me, r).sort((a, b) => v.dist(a.location, me) - v.dist(b.location, me)).slice(0, 16);
ctx.effect(p, "invisibility", 40, 0); ctx.state().vanishUntil = ctx.now + 40;
ctx.sound("mob.warden.heartbeat", me, { volume: 1, pitch: 0.5 }); ctx.sound("random.fizz", me, { volume: 0.7, pitch: 0.5 });
for (let t = 0; t < 40; t += 8) ctx.later(t + 1, () => { ctx.smoke(v.up(me, 2.6), "shadow", { count: 16, speed: 0.6, size: 0.75, radius: r * 0.8, life: 0.9, color: night }); for (let j = -3; j <= 3; j++) { const a = j * 0.38; ctx.glow(v.add(me, { x: Math.cos(a) * 0.6 - 0.3, y: 4.6 + Math.sin(a) * 0.9, z: 0 }), "steel", { size: 0.24 - Math.abs(j) * 0.04, life: 0.5 }); } });   // the dark, and a thin moon
mobs.forEach((e, k) => ctx.later(5 + k * 2, () => {
  if (!e.isValid) return;
  let look; try { look = v.flat(e.getViewDirection()); } catch { look = ctx.flatDir; }
  const at = v.up(e.location, 1.1), back = v.add(at, v.scale(look, -1.5));
  ctx.smoke(back, "shadow", { count: 6, speed: 0.6, size: 0.32, radius: 0.3, color: night });
  ctx.streak(back, at, "steel", { step: 0.14, size: 0.26, life: 0.3 });
  ctx.sound("game.player.attack.strong", at, { volume: 0.8, pitch: 1.3 + (k % 4) * 0.12 });
  sure.apply(e, { damage: 10 }, look, "steel"); l.land(ctx.hitEntity(e));
}));
ctx.later(7 + mobs.length * 2, () => { ctx.addCombo(5); ctx.jobXp(3); ctx.notify("§5Night Falls", 30); l.done(); });
return l.promise;
""",None,"|canCast: (ctx) => (ctx.mobsNear(ctx.here, ctx.area(8)).length ? undefined : ctx.pressed ? \"No mob near you\" : \"~nobody near\"),",TWIN)

# ---------------- Ranger
spell("one_shot","ranger","bow","One Shot",47,50,"you only need the one.",
"Hold your breath and shoot the bolt you've been keeping. It goes through every mob in its way and only a wall stops it. Made for the crossbow.",
["shot"],["damage","hits","reach"],["twin","pierce","ricochet","split"],["#8b9199","#d4372f"],["arrow","iron_ingot","diamond"],
[("damage","10 hearts","damage"),("reach","48 blocks","reach")],
"An extra bolt that's there at once. Every mob in a straight line of 48 blocks takes 10 hearts.",
"""
const { v } = ctx, mob = ctx.event?.mob, c = mob?.isValid ? ctx.with({ dir: v.norm(v.sub(v.up(mob.location, 1), ctx.origin)) }) : ctx, red = [1, 0.35, 0.25];
ctx.sound("crossbow.shoot", ctx.center, { volume: 1, pitch: 0.5 }); ctx.sound("random.explode", ctx.center, { volume: 0.5, pitch: 1.7 });
const hit = c.line({ reach: 48, radius: 1.1, solid: true, element: "steel", hits: { damage: 20, knock: 0.8, up: 0.15 }, draw(from, to) {
  ctx.streak(from, to, "steel", { step: 0.45, size: 0.24, life: 0.45 });
  const n = Math.min(5, Math.floor(v.dist(from, to) / 5)), d = v.norm(v.sub(to, from));
  for (let k = 1; k <= n; k++) ctx.wave(v.add(from, v.scale(d, k * 4)), "wind", { radius: 0.3, count: 14, speed: 2.4, size: 0.16, life: 0.4 });
  ctx.burst(to, "steel", { count: 14, speed: 4, size: 0.16 });
} });
for (const e of hit) { ctx.burst(v.up(e.location, 1), "fire", { count: 16, speed: 5, size: 0.17, color: red }); ctx.sound("item.trident.hit", e.location, { volume: 1, pitch: 0.7 }); }
ctx.push(ctx.player, v.scale(ctx.flatDir, -0.55), 0.12); ctx.shake(0.2, 0.2);   // it kicks
if (hit.length > 1) ctx.notify(`§6One shot, ${hit.length} mobs`, 35);
return ctx.hitEntity(hit[0]);
""",None,"",TWIN)

# ---------------- Cleric
spell("avenging_light","cleric","sceptre","Avenging Light",44,60,"what burns them warms you.",
"For a while, your light doesn't stop at the mob it burns. It comes back, and goes to whoever of you needs it most.",
["aid"],["lasts"],[],["#ffd64f","#d4372f"],["gold_ingot","glowstone_dust","redstone"],
[("heal","50%","of your damage"),("area","12 blocks","your party"),("time","12 sec","lasts")],
"For 12 seconds, half of the holy damage you deal heals you or the party member within 12 blocks who has the least of their health left. This healing gives no Faith.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(240);
ctx.turnOn("avenge", end + 1);
ctx.during("avenge", end, 6, (k) => {   // a small sun over you, a heart in its middle
  const c = v.up(p.location, 2.7), side = v.rotY(v.flat(p.getViewDirection()), 90);
  for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + k * 0.15; ctx.glow(v.add(v.up(c, Math.sin(a) * 0.42), v.scale(side, Math.cos(a) * 0.42)), "gold", { size: j % 2 ? 0.13 : 0.2, life: 0.4 }); }
  ctx.glow(c, "fire", { size: 0.26, life: 0.4, color: [1, 0.25, 0.25] });
});
ctx.wave(v.up(p.location, 0.3), "gold", { radius: 0.5, count: 38, speed: 6, size: 0.2, life: 0.5 }); ctx.rise(p.location, "holy", { count: 22, radius: 0.7, size: 0.16, life: 1 });
ctx.sound("beacon.activate", p.location, { volume: 1, pitch: 1.3 }); ctx.sound("note.bell", p.location, { volume: 0.8, pitch: 1.2 });
ctx.notify("§6Avenging Light: §7your holy damage heals", 40);
return { point: v.up(p.location, 1) };
""","holy","|canCast: (ctx) => (ctx.pressed || !ctx.isOn(\"avenge\") ? undefined : \"~still shining\"),")

spell("divine_shield","cleric","sceptre","Divine Shield",47,60,"no.",
"A ball of golden light closes around you, and for a moment the world can't touch you. Made for armor, on Low health.",
["aid"],["lasts"],["twin"],["#ffd64f","#fffdf4"],["gold_block","glass"],
[("heal","no damage","at all"),("time","4 sec","lasts")],
"For 4 seconds nothing can hurt you, and Poison, Wither, fire and other bad effects end. You can still hit and heal. Set off by a hit or a kill, it waits until you're under half health.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(80);
ctx.cure(p);
try { p.addEffect("resistance", end, { amplifier: 4, showParticles: false }); p.addEffect("fire_resistance", end, { amplifier: 0, showParticles: false }); } catch { /* left */ }
ctx.during("divine_shield", end, 4, (k) => {   // a closed ball, turning
  const c = v.up(p.location, 1);
  for (let h = -2; h <= 2; h++) { const y = h * 0.52, w = Math.sqrt(Math.max(0.05, 1.96 - y * y)) * 0.92, n = 5 + (2 - Math.abs(h)) * 2; for (let j = 0; j < n; j++) { const a = j * 6.283 / n + k * 0.12 * (h % 2 ? 1 : -1); ctx.glow(v.add(c, { x: Math.cos(a) * w, y, z: Math.sin(a) * w }), (j + h) % 3 ? "gold" : "holy", { size: 0.2, life: 0.26 }); } }
  if (k % 5 === 0) ctx.sound("beacon.ambient", p.location, { volume: 0.8, pitch: 1.4 });
});
ctx.wave(v.up(p.location, 1), "gold", { radius: 0.4, count: 40, speed: 7, size: 0.22, life: 0.4 });
ctx.sound("random.totem", p.location, { volume: 0.5, pitch: 1.6 }); ctx.sound("beacon.power", p.location, { volume: 1, pitch: 1.4 });
ctx.later(end + 1, () => { if (!ctx.running("divine_shield")) { ctx.burst(v.up(p.location, 1), "gold", { count: 26, speed: 5, size: 0.17 }); ctx.sound("random.glass", p.location, { volume: 0.6, pitch: 1.6 }); } });
ctx.notify("§6Nothing can touch you", 40);
return { point: v.up(p.location, 1) };
""","holy","armor|canCast: (ctx) => (!ctx.inTrouble ? \"~you're fine\" : ctx.pressed || !ctx.running(\"divine_shield\") ? undefined : \"~still closed\"),")

spell("heavens_gate","cleric","sceptre","Heaven's Gate",50,66,"it opens for some, and not for others.",
"A gate of light opens where you stand. What comes out of it heals your party, and burns everything else.",
["area","aid"],["damage","heal","hits","radius"],["linger","pull","twin"],["#fffdf4","#ffd64f"],["gold_block","quartz","glowstone_dust"],
[("heal","1 heart","a second"),("damage","2 hearts","a second"),("time","10 sec","lasts"),("area","8 blocks","area")],
"The light stays for 10 seconds, 8 blocks around the spot where you stood. You and your party in it heal 1 heart a second. Mobs in it take 2 hearts a second, or 4 hearts if they're undead.",
"""
const { v } = ctx, at = { ...ctx.here }, dir = ctx.flatDir, side = v.rotY(dir, 90), base = v.add(at, v.scale(dir, -2.2)), first = ctx.mobsNear(at, ctx.area(8))[0];
const arch = []; for (const s of [-1, 1]) for (let y = 0.2; y <= 3; y += 0.4) arch.push([s * 1.5, y]);
for (let j = 0; j <= 8; j++) { const a = Math.PI * j / 8; arch.push([Math.cos(a) * 1.5, 3 + Math.sin(a) * 1.4]); }
for (let t = 0; t < 200; t += 10) ctx.later(t + 1, () => {   // the gate behind you, light pouring out
  for (const [x, y] of arch) ctx.glow(v.add(v.up(base, y), v.scale(side, x)), "gold", { size: 0.36, life: 0.6 });
  for (let j = 0; j < 8; j++) { const x = (j % 4) * 0.7 - 1.05, y = 0.4 + (j % 3) * 1.1; ctx.streak(v.add(v.up(base, y), v.scale(side, x)), v.add(v.add(v.up(base, y * 0.5), v.scale(side, x * 2.2)), v.scale(dir, 3)), "holy", { step: 0.7, size: 0.22, life: 0.45, color: [1, 0.97, 0.8] }); }
});
ctx.sound("beacon.activate", at, { volume: 1, pitch: 0.8 }); ctx.sound("note.bell", at, { volume: 1, pitch: 0.7 }); ctx.later(8, () => ctx.sound("note.bell", at, { volume: 1, pitch: 1.05 })); ctx.later(16, () => ctx.sound("note.bell", at, { volume: 1, pitch: 1.4 }));
ctx.shake(0.12, 0.5);
ctx.zone(at, { radius: 8, seconds: 10, every: 20, element: "holy", hits: { damage: 4 },
  allies: (c, p) => { c.heal(p, 2); c.rise(p.location, "holy", { count: 6, radius: 0.4, size: 0.14, life: 0.8 }); },
  look: (c, q, r) => { c.wave(v.up(q, 0.12), "gold", { radius: r * 0.96, count: 46, speed: 0.05, size: 0.18, life: 1.05 }); c.rise(q, "holy", { count: 14, radius: r * 0.8, size: 0.16, life: 1 }); } });
return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
""","holy","",TWIN)

# ---------------- Bard
spell("anthem_of_heroes","bard","instrument","Anthem of Heroes",41,0,"the one they'll remember.",
"Starts one great song that keeps playing: you and your party near you hit harder and take less damage. It's so big that no other song fits beside it. Use it again to stop it.",
["song"],["radius"],[],["#ffd64f","#d4372f"],["string","gold_ingot","shield"],
[("area","8 blocks","area"),("mana","both","song places")],
"Starting it costs 15 Inspiration, then it uses 5 Inspiration a second. You and your party within 8 blocks get Strength II and Resistance I. It takes both song places, so the songs you were playing stop, and starting another one stops it. On Hit a mob, it plays until your Inspiration runs out.",
"""
if (ctx.song("anthem_of_heroes") === "playing") return undefined;
[1, 1.25, 1.5, 2].forEach((pitch, k) => ctx.later(k * 4, () => ctx.sound("note.trumpet", ctx.player.location, { volume: 0.8, pitch: pitch * 0.75 })));
ctx.sound("note.bd", ctx.player.location, { volume: 1, pitch: 0.8 });
return { point: ctx.v.up(ctx.player.location, 1) };
""","gold" if False else None,"""|song: {
    start: 15, drain: 5, places: 2,
    pulse(ctx, allies) {
      for (const p of allies) { ctx.effect(p, "strength", 50, 1); ctx.effect(p, "resistance", 50, 0); ctx.rise(p.location, "gold", { count: 5, radius: 0.5, size: 0.14, life: 0.9 }); }
      ctx.wave(ctx.v.up(ctx.player.location, 0.15), "gold", { radius: 0.8, count: 28, speed: 7, size: 0.16, life: 0.8 });
    },
  },""")

spell("wall_of_sound","bard","instrument","Wall of Sound",44,50,"louder than their arrows.",
"Play one note and don't let it go. The sound stands in front of you like a wall. Shots break on it, and mobs can't walk through.",
["area","aid"],["hits","radius","lasts"],["linger","force","pull"],["#2aaab4","#8df0ee"],["note_block","string"],
[("time","8 sec","lasts"),("area","5 blocks","in front")],
"For 8 seconds, arrows, fireballs and other shots that come within 5 blocks of the front of you stop dead, and mobs there are pushed back twice a second. It turns with you. Your back is open. A very fast shot from up close can still slip through.",
"""
const { v } = ctx, p = ctx.player, r = ctx.area(5), end = ctx.lasts(160), teal = [0.25, 0.85, 0.85];
const look = () => v.flat(p.getViewDirection()), front = (at) => { const d = v.sub(at, p.location); return Math.hypot(d.x, d.z) < 0.6 || v.dot(v.flat(d), look()) > 0.15; };
ctx.during("wall_of_sound", end, 1, (k) => {
  const me = p.location, d = look();
  if (k % 4 === 0) for (let j = -4; j <= 4; j++) { const q = v.add(me, v.scale(v.rotY(d, j * 15), 2.4)), tall = 1 + Math.abs(Math.sin(k * 0.21 + j * 1.3)) * 1.7; for (let y = 0.2; y < tall; y += 0.34) ctx.glow(v.up(q, y), "arcane", { size: 0.27, life: 0.24, color: teal }); }   // bars that jump to the music
  for (const s of ctx.shotsNear(v.up(me, 1), r)) {
    if (!front(s.e.location)) continue;
    const at = { ...s.e.location };
    if (!ctx.stopShot(s)) continue;
    ctx.wave(at, "arcane", { radius: 0.15, count: 16, speed: 3, size: 0.17, life: 0.35, color: teal }); ctx.burst(at, "steel", { count: 7, speed: 1.5, size: 0.1, gravity: -8 }); ctx.sound("note.bass", at, { volume: 1, pitch: 0.6 });
  }
  if (k % 10) return;
  if (k % 20 === 0) ctx.sound("note.didgeridoo", me, { volume: 0.8, pitch: 0.6 + (k % 40) / 100 });
  for (const e of ctx.mobsNear(me, r)) { if (!front(e.location)) continue; const away = v.sub(e.location, me); if (k % 20 === 0) ctx.apply(e, {}, away, "arcane"); ctx.push(e, v.scale(Math.hypot(away.x, away.z) > 0.2 ? v.flat(away) : d, 0.85), 0.14); }
});
ctx.sound("note.bass", p.location, { volume: 1, pitch: 0.5 }); ctx.sound("mob.warden.sonic_charge", p.location, { volume: 0.4, pitch: 1.6 });
ctx.notify("§bWall of Sound", 30);
return ctx.hitEntity(ctx.inFront(r, 0.15)[0]) ?? { point: v.up(p.location, 1) };
""","arcane","|canCast: (ctx) => (ctx.pressed || !ctx.running(\"wall_of_sound\") ? undefined : \"~still up\"),")

spell("requiem","bard","instrument","Requiem",47,60,"for them, not for you.",
"Play the song for the dead a little early. It takes a piece of every mob that hears it, and each one that falls makes it heavier for the rest.",
["area"],["damage","hits","radius"],["linger","pull","twin"],["#2b1d3f","#c4cbd2"],["string","wither_rose","note_block"],
[("damage","4 hearts","damage"),("damage","2 hearts","for each death"),("area","12 blocks","area")],
"Every mob within 12 blocks of you takes 4 hearts. Each time one of them dies in the next 3 seconds, all the others take 2 hearts more.",
"""
const { v } = ctx, me = { ...ctx.here }, r = ctx.area(12), sure = ctx.sure(), more = ctx.ticking(), l = ctx.landLater(), dark = [0.35, 0.22, 0.5], mobs = ctx.mobsNear(me, r), side = v.rotY(ctx.flatDir, 90);
const toll = (at, first) => { ctx.wave(v.up(at, 0.4), "shadow", { radius: 0.6, count: 44, speed: first ? r * 1.6 : 9, size: 0.26, life: 0.6, color: dark }); ctx.sound("note.bell", at, { volume: 1, pitch: 0.5 }); };
[0.6, 0.71, 0.9].forEach((pitch, k) => ctx.later(k * 3, () => ctx.sound("note.didgeridoo", me, { volume: 1, pitch })));
for (let t = 0; t < 24; t += 6) ctx.later(t + 1, () => { const c = v.up(ctx.player.location, 2.6); for (let y = 0; y <= 4; y++) ctx.glow(v.add(v.up(c, y * 0.18), v.scale(side, 0.16)), "shadow", { size: 0.18, life: 0.4, color: dark }); for (const x of [0, -0.14]) ctx.glow(v.add(c, v.scale(side, x)), "shadow", { size: 0.3, life: 0.4, color: dark }); ctx.glow(v.add(v.up(c, 0.64), v.scale(side, 0.34)), "shadow", { size: 0.2, life: 0.4, color: dark }); });   // a black note over you
for (const e of mobs) ctx.onDeath(e, 60, (at) => {
  toll(at, false); ctx.rise(at, "shadow", { count: 16, radius: 0.5, size: 0.2, life: 1.1, color: dark });
  ctx.later(4, () => { for (const o of mobs) if (o.isValid && o.id !== e.id) { ctx.streak(v.up(at, 1), v.up(o.location, 1), "shadow", { step: 0.6, size: 0.16, color: dark }); more.apply(o, { damage: 4 }, v.sub(o.location, at), "shadow"); } });
});
ctx.later(9, () => { toll(me, true); ctx.shake(0.15, 0.4); for (const e of mobs) if (e.isValid) { sure.apply(e, { damage: 8 }, v.sub(e.location, me), "shadow"); ctx.rise(e.location, "shadow", { count: 9, radius: 0.4, size: 0.17, life: 0.8, color: dark }); l.land(ctx.hitEntity(e)); } l.done(); });
return l.promise;
""","shadow","",TWIN)

spell("symphony","bard","instrument","Symphony",50,66,"all of it, all at once.",
"Every song on your instrument plays at the same time, as if a whole orchestra stood behind you. For as long as it lasts, none of them costs you anything.",
["aid"],["lasts"],["twin"],["#ffd64f","#b23c94"],["string","note_block","amethyst_shard","gold_ingot"],
[("time","15 sec","lasts"),("mana","free","all your songs")],
"For 15 seconds, all the songs you have on your instrument play together, on any trigger, and the ones you're already playing. They use no Inspiration in that time. Put more songs on your instrument to make it stronger.",
"""
const { v } = ctx, p = ctx.player, end = ctx.lasts(300), songs = ctx.songsHere(), notes = ["gold", "arcane", "fire", "nature", "frost"];
ctx.symphony(songs, end);
ctx.during("symphony", end, 5, (k) => { for (let j = 0; j < 5; j++) { const a = k * 0.3 + j * 1.257, c = v.add(p.location, { x: Math.cos(a) * 1.4, y: 1.3 + Math.sin(k * 0.4 + j) * 0.5, z: Math.sin(a) * 1.4 }); ctx.glow(c, notes[j], { size: 0.27, life: 0.32 }); ctx.glow(v.up(c, 0.24), notes[j], { size: 0.12, life: 0.32 }); ctx.glow(v.up(c, 0.4), notes[j], { size: 0.12, life: 0.32 }); } });   // five notes, five colours
["note.harp", "note.bell", "note.flute", "note.chime", "note.trumpet", "note.harp"].forEach((id, k) => ctx.later(k * 3, () => ctx.sound(id, p.location, { volume: 0.8, pitch: [0.75, 0.94, 1.12, 1.25, 1.5, 1.87][k] })));
for (let k = 0; k < 3; k++) ctx.later(k * 5, () => ctx.wave(v.up(p.location, 0.3 + k * 0.6), notes[k], { radius: 0.5, count: 36, speed: 8, size: 0.2, life: 0.55 }));
ctx.notify(`§6♪ Symphony: ${songs.length} song${songs.length > 1 ? "s" : ""} at once`, 45);
return { point: v.up(p.location, 1) };
""",None,"|canCast: (ctx) => (!ctx.songsHere().length ? (ctx.pressed ? \"Put a song on your instrument first\" : \"~no songs\") : ctx.pressed || !ctx.running(\"symphony\") ? undefined : \"~still playing\"),")

# ---------------- Necromancer
spell("plague_wind","necromancer","scythe","Plague Wind",44,8,"don't breathe in.",
"Swing your scythe, and a wall of sick air rolls away from you. It hurts whatever it touches, and leaves a curse on it.",
["area"],["damage","hits","reach"],["linger"],["#55a036","#2b1d3f"],["bone","rotten_flesh","fermented_spider_eye"],
[("damage","3 hearts","damage"),("time","8 sec","cursed"),("reach","14 blocks","reach"),("area","5 blocks","wide")],
"The wind rolls 14 blocks forward and is 5 blocks wide. Every mob in it takes 3 hearts and is cursed for 8 seconds: it takes 50% more damage from you and your risen, and gives 3 more souls if it dies.",
"""
const { v } = ctx, me = { ...ctx.here }, dir = v.flat(ctx.aimed(ctx.reach(14))), side = v.rotY(dir, 90), far = Math.min(ctx.reach(14), (ctx.wall(ctx.reach(14), v.up(me, 1.7), dir)?.dist ?? 99) + 0.3), met = new Set(), l = ctx.landLater(), steps = Math.max(1, Math.ceil(far)), sick = [0.42, 0.55, 0.16];
ctx.slash("poison", "sweep", 4);
ctx.sound("mob.phantom.swoop", me, { volume: 1, pitch: 0.5 }); ctx.sound("mob.zombie.unfect", me, { volume: 0.4, pitch: 0.6 });
for (let k = 1; k <= steps; k++) ctx.later(k, () => {
  const d = Math.min(far, k), mid = ctx.groundAt(v.up(v.add(me, v.scale(dir, d)), 1.2));
  for (let j = -2; j <= 2; j++) { const at = v.add(mid, v.scale(side, j * 1.1)); ctx.smoke(v.up(at, 0.5 + (Math.abs(j) % 2) * 0.7), "poison", { count: 2, speed: 0.7, size: 0.55, radius: 0.4, life: 0.8, color: j % 2 ? sick : [0.25, 0.3, 0.14] }); if ((k + j) % 3 === 0) ctx.glow(v.up(at, 1.5), "poison", { size: 0.2, life: 0.5 }); }
  for (const e of ctx.mobsNear(mid, 3.8)) {
    if (met.has(e.id)) continue;
    const q = v.sub(e.location, me), along = q.x * dir.x + q.z * dir.z, off = Math.abs(q.x * side.x + q.z * side.z);
    if (along < -0.3 || along > d + 0.8 || off > 2.7 || Math.abs(q.y) > 4) continue;
    met.add(e.id); ctx.apply(e, { damage: 6, knock: 0.25 }, dir, "shadow");
    if (e.isValid) { ctx.curse(e, 160); ctx.wave(v.up(e.location, 1), "void", { radius: 0.6, count: 20, speed: 1.5, size: 0.15, life: 0.7 }); for (let t = 1; t <= 7; t++) ctx.later(t * 20, () => { if (e.isValid) ctx.rise(e.location, "void", { count: 4, radius: 0.5, size: 0.12, life: 0.6 }); }); }
    l.land(ctx.hitEntity(e));
  }
  if (k === steps) { if (met.size) ctx.notify(`§2${met.size} cursed`, 30); l.done(); }
});
return l.promise;
""","shadow")

spell("reapers_due","necromancer","scythe","Reaper's Due",47,10,"it was always going to end like this.",
"For one swing, your scythe is as big as they always feared. The weak ones don't get up again, and what they owed goes to you.",
["strike","area"],["damage","hits","reach"],["linger","pull"],["#58d2cc","#2b1d3f"],["bone_block","iron_ingot","soul_sand"],
[("damage","7 hearts","damage"),("damage","dies","under 30%"),("mana","2 souls","more each kill"),("reach","6 blocks","reach")],
"One sweep hits everything up to 6 blocks in front of you for 7 hearts. A mob with less than 30% of its health left dies at once. Bosses and players only take the hit. Each one it kills gives you 2 souls on top of the usual ones.",
"""
const { v } = ctx, p = ctx.player, l = ctx.landLater(), sure = ctx.sure(), reach = ctx.reach(6), teal = [0.35, 0.9, 0.85];
ctx.sound("mob.wither.shoot", p.location, { volume: 0.5, pitch: 0.5 });
for (let t = 0; t < 6; t += 2) ctx.later(t, () => { const d = v.flat(p.getViewDirection()); ctx.streak(v.add(v.up(p.location, 1), v.scale(v.rotY(d, 100), 1)), v.add(v.up(p.location, 2 + t * 0.2), v.scale(v.rotY(d, 100), 3)), "shadow", { step: 0.3, size: 0.24, life: 0.2 }); });   // the blade grows behind your shoulder
ctx.later(7, () => {
  const now = ctx.with({ dir: p.getViewDirection() }), dir = now.flatDir, me = ctx.fromImpact ? ctx.center : p.location;
  for (let w = 0; w <= 32; w++) { const a = 85 - w * 5.3, d = v.rotY(dir, a); ctx.later(Math.floor(w / 9), () => { for (const [q, s] of [[1, 0.55], [0.88, 0.34], [0.76, 0.2]]) ctx.glow(v.add(v.up(me, 1.1), v.scale(d, reach * q)), q === 1 ? "void" : "shadow", { size: s * (0.5 + w / 50), life: 0.35, color: q === 1 ? teal : undefined }); }); }
  ctx.slash("void", "sweep", 5);
  ctx.sound("item.trident.riptide_2", me, { volume: 0.7, pitch: 0.6 }); ctx.sound("game.player.attack.strong", me, { volume: 1, pitch: 0.5 });
  ctx.shake(0.25, 0.3);
  let dead = 0;
  for (const e of now.inFront(reach, 0)) {
    const ends = !ctx.isBoss(e) && e.typeId !== "minecraft:player" && ctx.healthShare(e) < 0.3, at = { ...e.location };
    ctx.onDeath(e, 14, () => { ctx.gain(2); ctx.notify(`§3The Reaper's due: +${++dead * 2} souls`, 35); ctx.streak(v.up(at, 1), v.up(p.location, 1.2), "void", { step: 0.4, size: 0.2, color: teal }); });
    l.land(ctx.hitEntity(e));
    if (ends) { ctx.burst(v.up(at, 1), "void", { count: 20, speed: 4, size: 0.18, color: teal }); ctx.slay(e); } else sure.apply(e, { damage: 14, knock: 0.4 }, dir, "shadow");
  }
  l.done();
});
return l.promise;
""","shadow")

spell("night_of_the_dead","necromancer","scythe","Night of the Dead",50,13,"everyone's invited.",
"Ring the bell over their graves. Everything that died near you gets up again and fights at your side until the night is over.",
["summon"],["minion"],["pack","lasting"],["#e0d3b4","#2b1d3f"],["bone_block","soul_sand","soul_lantern"],
[("heal","8 mobs","at most"),("time","30 sec","lasts"),("area","24 blocks","area")],
"Raises up to 8 mobs that died within 24 blocks in the last minute, as what they were. If fewer than 4 did, risen zombies climb out of the ground to make it 4. They fight for 30 seconds, and they come on top of the risen you already have.",
"""
const { v } = ctx, p = ctx.player, me = { ...p.location };
const spots = ctx.deathsNear(24, 1200).slice(0, 8).map((d) => ({ d, at: d.loc, type: ctx.formOf(d.typeId) })), dug = Math.max(0, 4 - spots.length);
for (let k = 0; k < dug; k++) { const a = k * Math.PI * 2 / dug + 0.7; spots.push({ at: ctx.groundAt(v.add(me, { x: Math.cos(a) * 2.6, y: 1, z: Math.sin(a) * 2.6 })), type: "mcrpg:risen_zombie" }); }
ctx.sound("note.bell", me, { volume: 1, pitch: 0.5 }); ctx.later(14, () => ctx.sound("note.bell", me, { volume: 1, pitch: 0.5 })); ctx.sound("mob.wither.spawn", me, { volume: 0.4, pitch: 0.8 });
for (let t = 0; t < 60; t += 10) ctx.later(t + 1, () => { const c = v.add(me, { x: 0, y: 7, z: 0 }); for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6; ctx.glow(v.add(c, { x: Math.cos(a) * 1.1, y: Math.sin(a) * 1.1, z: 0 }), "steel", { size: 0.7, life: 0.6, color: [0.85, 0.88, 0.8] }); } ctx.glow(c, "steel", { size: 1.6, life: 0.6, color: [0.85, 0.88, 0.8] }); ctx.smoke(v.up(me, 0.2), "shadow", { count: 10, speed: 0.6, size: 0.5, radius: 5, life: 1, color: [0.3, 0.4, 0.4] }); });   // a pale moon, and fog on the ground
spots.forEach((s, k) => ctx.later(8 + k * 5, () => {
  if (s.d) ctx.useDeath(s.d);
  if (!ctx.raiseExtra(s.type, s.at, 600)) return;
  ctx.debris(v.up(s.at, 0.1), "earth", { count: 12, speed: 4, size: 0.1 }); ctx.rise(s.at, "void", { count: 18, radius: 0.6, size: 0.17, life: 1.1 });
  ctx.sound("mob.zombie.unfect", s.at, { volume: 0.7, pitch: 0.6 + (k % 4) * 0.12 }); ctx.sound("dig.gravel", s.at, { volume: 1, pitch: 0.7 });
}));
ctx.shake(0.15, 0.6);
ctx.notify(`§3${spots.length} of the dead rise`, 45);
return { point: v.up(me, 1) };
""","shadow")
