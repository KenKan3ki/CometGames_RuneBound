// Runebound phase 5 checks: the Ranger (bow overdraw, crossbow special bolt, Focus from arrow hits, its 5 skills) and
// the Class Table's pages. Run: sh run_node.sh t_ranger.mjs
import { ItemStack, system } from "@minecraft/server";
import { mob, world, player, run, log } from "./sim.mjs";
const z = mob("z", 0, 64, 2.5); const dim = world([z]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.typeId = "minecraft:player"; p.isSneaking = false; p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 });
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : undefined), setEquipment: (s, it) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
const health = { currentValue: 20, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : undefined);
const msgs = []; p.onScreenDisplay = { setActionBar: (t) => msgs.push(t), setTitle: (t) => msgs.push(t) };
p.playSound = () => {}; p.addEffect = () => {}; p.getGameMode = () => "survival"; p.isOnGround = true;
dim.getPlayers = () => [p];
// Arrows: the mock world gives back a fake arrow we can "hit" with by hand.
const arrows = [];
dim.spawnEntity = (id, loc) => {
  const a = { id: "a" + arrows.length, typeId: id, location: { ...loc }, isValid: true, tags: [], v: undefined,
    addTag(t) { this.tags.push(t); }, hasTag(t) { return this.tags.includes(t); }, remove() { this.isValid = false; },
    getComponent: (n) => (n === "minecraft:projectile" ? { set owner(o) { a.owner = o; }, shoot(v) { a.v = v; } } : undefined) };
  arrows.push(a); return a;
};
globalThis.__players = [p];
await import("./s/main.js"); const M = { ...await import("./s/events/bow.js"), ...await import("./s/engine/hawk.js") };
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const { castAction } = await import("./s/engine/cast.js");
const { toolOf } = await import("./s/engine/config.js");
const { st } = await import("./s/engine/state.js");
const A = await import("./s/engine/arrows.js");
const CS = await import("./s/engine/class_screen.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
for (const d of reg.all()) d.level = 1;
const dmgOn = (id, from) => log.dmg.slice(from).filter((x) => x[0] === id && typeof x[1] === "number").reduce((t, x) => t + x[1], 0);
const tick = (n) => run(n);
const bind = (typeId, action, ids) => { inv[0] = new ItemStack(typeId); const g = G.gearAt(p, "hand"); g.data.binds[action] = ids; G.saveGear(p, { part: "hand", typeId }, g.data); };

ok(C.setClass(p, "ranger") && C.classOf(p) === "ranger", "pick Ranger");
ok(C.getRes(p) === 80 && C.resMax(p) === 80, "Focus starts full, max 80");
ok(C.weaponClassOf("minecraft:bow") === "ranger" && C.weaponClassOf("minecraft:crossbow") === "ranger" && toolOf("minecraft:crossbow") === "bow", "bow and crossbow are the Ranger's");
ok(G.actionsOf("hand", "minecraft:bow").map((a) => a.id).join() === "draw,draw_sneak,arrow_hit" && G.actionsOf("hand", "minecraft:crossbow").map((a) => a.id).join() === "bolt", "bow: Overdraw, Crouch + overdraw, Arrow hits; crossbow: Special bolt");
const skills = reg.all().filter((d) => d.cls === "ranger" && d.type === "spell");
ok(skills.length === 30 && skills.every((d) => d.only === "bow" && d.tools.bow), `30 Ranger skills (${skills.map((d) => d.id).join(", ")})`);
ok(C.CLASS.ranger.basic === "power_shot" && reg.get("power_shot").level === 1, "Power Shot is the first skill");

// Overdraw: letting go before the overdraw is ready is a plain shot.
bind("minecraft:bow", "draw", ["power_shot"]);
C.setRes(p, "ranger", 80); let n0 = arrows.length;
M.startDraw(p); await tick(25); M.endDraw(p, true); await tick(2);
ok(arrows.length === n0 && C.getRes(p) === 80, "a normal full draw shoots nothing extra and spends nothing");
M.startDraw(p); await tick(42);
ok(msgs.some((m) => /Skill shot ready/.test(m)), "after 2 s the bow says the skill shot is ready");
M.endDraw(p, true); await tick(2);
ok(arrows.length === n0 + 1 && arrows.at(-1).hasTag(A.SKILL_TAG) && arrows.at(-1).v && Math.hypot(arrows.at(-1).v.x, arrows.at(-1).v.y, arrows.at(-1).v.z) > 4, "letting go then fires Power Shot: one fast skill arrow");
ok(Math.abs(C.getRes(p) - 65) < 0.01, "Power Shot costs 15 Focus");
let k0 = log.dmg.length;
A.skillArrowHitMob(arrows.at(-1), z); await tick(1);
ok(dmgOn("z", k0) >= 4, "the Power Shot arrow adds its extra damage on hit");
M.startDraw(p); await tick(42); M.endDraw(p, false); await tick(2);
ok(arrows.length === n0 + 1, "putting the bow away at full overdraw casts nothing");

// Arrow hits: Focus, more for long shots, and the Arrow hits trigger: a Strike scroll since 0.53.0 (set to every 2 arrows here).
reg.get("crippling_arrow").charge = 2;
const slowed = () => log.dmg.filter((x) => x[0] === "z" && x[1] === "slowness").length, was = slowed();
bind("minecraft:bow", "arrow_hit", ["crippling_arrow"]);
C.setRes(p, "ranger", 30); n0 = arrows.length;
const vanilla = { id: "v1", typeId: "minecraft:arrow" };
M.arrowHit(p, z, vanilla); await tick(2);
ok(slowed() === was && Math.abs(C.getRes(p) - (30 + 4 + 2.5 / 4)) < 0.01, `a normal arrow hitting a mob: Focus +4 (+1 per 4 blocks), Crippling Arrow not full yet (${C.getRes(p).toFixed(2)})`);
await tick(21); M.arrowHit(p, z, vanilla); await tick(2);
ok(slowed() > was && C.getRes(p) > 38, `the second one sets it off, for no Focus (${C.getRes(p).toFixed(2)})`);
const far = mob("far", 0, 64, 40); C.setRes(p, "ranger", 0); await tick(25);
const before = C.getRes(p); M.arrowHit(p, far, vanilla);
ok(C.getRes(p) - before >= 9.9, "a 40-block shot gives 10 Focus (4 + 6 at most for distance)");
ok(A.isSkillArrow(arrows.at(-1)) && !A.isSkillArrow(vanilla), "skill arrows are told apart from normal ones");
A.skillArrowHitBlock(arrows.at(-1), { x: 0, y: 63, z: 5 }); await tick(2);
ok(!arrows.at(-1).isValid, "a skill arrow is removed when it hits a block (it can't be picked up)");

// Crossbow: crouch while loading gives the special bolt; the next shot casts it.
bind("minecraft:crossbow", "bolt", ["piercing_shot"]);
C.setRes(p, "ranger", 80);
p.isSneaking = false; M.startLoad(p); await tick(25); M.endLoad(p);
ok(!st(p).specialBolt, "loading without crouching is a normal bolt");
p.isSneaking = true; M.startLoad(p); await tick(25); M.endLoad(p); p.isSneaking = false;
ok(st(p).specialBolt && msgs.some((m) => /Special bolt loaded/.test(m)), "crouching while loading loads the special bolt");
k0 = log.dmg.length; let f0 = C.getRes(p); M.crossbowUse(p); await tick(3); let f1 = C.getRes(p); await tick(27);
ok(!st(p).specialBolt && f0 - f1 >= 26.9 && f0 - f1 <= 30 && dmgOn("z", k0) > 0, "the next shot fires Piercing Shot (30 Focus) and it hits the mob in front");

// Snare Trap: the arrow lands, the trap waits, a mob walks in and is held.
bind("minecraft:bow", "draw", ["snare_trap"]);
C.setRes(p, "ranger", 80); n0 = arrows.length;
M.startDraw(p); await tick(42); M.endDraw(p, true); await tick(2);
const trapArrow = arrows.at(-1);
z.location = { x: 20, y: 64, z: 20 };
A.skillArrowHitBlock(trapArrow, { x: 0, y: 63, z: 8 }); await tick(30);
k0 = log.dmg.length;
z.location = { x: 0.5, y: 64, z: 8.5 }; await tick(10);
const held = log.dmg.slice(k0).some((x) => x[0] === "z" && x[1] === "slowness" && x[3] >= 5);
ok(held && dmgOn("z", k0) > 0, "a mob that walks into the snare is held (slowness 7) and hurt");
z.location = { x: 0, y: 64, z: 2.5 };

// Rain of Arrows: 20 arrows fall where you aim.
bind("minecraft:bow", "draw", ["rain_of_arrows"]);
C.setRes(p, "ranger", 50); n0 = arrows.length;
M.startDraw(p); await tick(42); f0 = C.getRes(p); M.endDraw(p, true); await tick(1); f1 = C.getRes(p); await tick(69);
const fell = arrows.slice(n0);
ok(fell.length === 20 && fell.every((a) => a.v && a.v.y < 0), `Rain of Arrows drops 20 arrows from above (${fell.length})`);
ok(Math.abs(f0 - f1 - 40) < 0.01, `and costs 40 Focus (${f0} -> ${f1})`);

// Overdraw needs the Ranger class.
C.setClass(p, "mage"); n0 = arrows.length;
M.startDraw(p); await tick(42); M.endDraw(p, true); await tick(3);
ok(arrows.length === n0, "a non-Ranger's bow never casts");
C.setClass(p, "ranger");

// The hawk: its hits give its Ranger Focus; a hawk with no owner, or a non-Ranger owner, gives nothing.
C.setClass(p, "ranger"); C.setRes(p, "ranger", 20);
const hawk = { typeId: "mcrpg:hawk", getDynamicProperty: (k) => (k === "mcrpg:owner" ? "p" : undefined) };
let h0 = C.getRes(p); M.hawkHit(hawk, z);
ok(Math.abs(C.getRes(p) - h0 - 3) < 0.01, "each hawk hit gives its Ranger 3 Focus");
h0 = C.getRes(p); M.hawkHit({ typeId: "mcrpg:hawk", getDynamicProperty: () => undefined }, z);
ok(C.getRes(p) === h0, "a hawk with no owner gives nothing");

const BOOK_UI_CLS = (await import("./s/engine/config.js")).BOOK_UI.flags.cls;
// Class Table (0.15.0): all 10 classes on one page, the cursor starts on the picked class, one press picks.
ok(CS.__test.pageCount() === 1, "the Class Table has 1 page");
const s1 = { pick: "ranger", msg: "" };
let r = CS.__test.render(p, s1, false);
const names = (rr) => rr.cells.filter((c) => /lvl|coming/.test(c.text ?? "")).map((c) => c.text.split("\n")[0]);
ok(names(r).join() === "Mage,Fighter,Vanguard,Barbarian,Ranger,Rogue,Cleric,Bard,Summoner,Necromancer", `one page: ${names(r).join(", ")}`);
ok(r.cells.filter((c) => c.focus).length === 1 && r.cells.find((c) => c.focus).text.startsWith("Ranger"), "the cursor starts on the picked class");
r.cells.find((c) => c.text?.startsWith("Necromancer")).on(); r = CS.__test.render(p, s1, false);
ok(r.cells.find((c) => c.focus)?.text.startsWith("Necromancer") && r.cells.some((c) => /Become a Necromancer/.test(c.text ?? "") && c.on), "pressing a class keeps the cursor on it and offers Become");
ok(r.form.t.startsWith(BOOK_UI_CLS), "the Class Table uses its own layout");

console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
