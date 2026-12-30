// 0.23.1 checks: a seal is one file with its own functions (engine/seal_hooks.js). Two made-up seals use every function there is,
// and each must be called when its thing happens, with the right things handed to it. Run: sh run_node.sh t_seals.mjs
import { ItemStack, addMob, addPlayer, newWorld, run, world } from "./runesim.mjs";
const { get, validate } = await import("./s/engine/registry.js");
const calls = []; const note = (name) => (ctx, ...a) => { calls.push([name, ctx, ...a]); };
// "Toll" on the weapon and "Last Light" on the armor, borrowed from two real seals so they have items
Object.assign(get("wind_seal"), { imbue: undefined, onImbueHit: undefined, goesOn: "weapon", onHit: note("onHit"), onKill(ctx, mob) { calls.push(["onKill", ctx, mob]); ctx.heal(ctx.player, 2); }, onCast: note("onCast"),
  onSpellHit: note("onSpellHit"), onTick: note("onTick"), afterChain: note("afterChain") });
Object.assign(get("soulbound"), { goesOn: "armor", savesItem: undefined, lowHealthAt: 6, onHurt: note("onHurt"), onLowHealth(ctx) { calls.push(["onLowHealth", ctx]); ctx.heal(ctx.player, 8); return true; } });
const errors = []; console.warn = (t) => errors.push(String(t));
await import("./s/main.js");
const G = await import("./s/engine/gear.js"), C = await import("./s/engine/classes.js"), { castAction } = await import("./s/engine/cast.js"), { fitsGear } = await import("./s/engine/gear_edit.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const of = (name) => calls.filter((c) => c[0] === name);
newWorld(); const p = addPlayer("me"), z = addMob("zombie", 0, 2, { hp: 30, max: 30 });
C.setClass(p, "fighter"); p.dp["mcrpg:prog"] = JSON.stringify({ fighter: { lvl: 10, xp: 0 } });
const put = (type, part, change) => { const s = new ItemStack(type), d = G.readGear(s, part); change(d); G.writeGear(s, d); return s; };
p.inv[0] = put("minecraft:iron_sword", "hand", (d) => { d.seals[0] = "wind_seal"; d.binds.use[0] = "cleave"; });
const armor = () => put("minecraft:diamond_chestplate", "chest", (d) => { d.seals[0] = "soulbound"; }); p.eq.Chest = armor();
p.eq.Head = put("minecraft:diamond_helmet", "chest", (d) => { d.seals[0] = "soulbound"; });   // the same seal twice

await run(25); ok(of("onTick").length === 1 && of("onTick")[0][1].player === p, "onTick once a second");
world.__hit({ damagingEntity: p, hitEntity: z }); await run(1);
ok(of("onHit").length === 1 && of("onHit")[0][2] === z && of("onHit")[0][1].mod.sure, "onHit gets the mob, and its damage counts on the hit's own tick");
castAction(p, "use"); await run(2);
ok(of("onCast").length === 1 && of("afterChain").length === 1 && of("afterChain")[0][1].seals.includes("wind_seal"), "onCast and afterChain once per cast");
ok(of("onSpellHit").length === 1 && of("onSpellHit")[0][2] === z && of("onSpellHit")[0][3] === "steel", "onSpellHit gets the mob and the element");
p.applyDamage(3, { cause: "fall" }); await run(1);
ok(of("onHurt").length === 1 && of("onHurt")[0][2] === 3 && of("onHurt")[0][3] === undefined, "onHurt: the damage, no attacker for a fall; two pieces with the same seal count once");
await run(12); p.applyDamage(12, { cause: "entityAttack", damagingEntity: z }); await run(1);
ok(of("onHurt")[1][3] === z, "onHurt gets the attacker");
ok(of("onLowHealth").length === 1 && p.hp === 13, `onLowHealth once at 5 health, and it healed 8 (${p.hp})`);
ok(G.sealsOf(G.equippedGear(p)).includes("soulbound") && [p.eq.Head, p.eq.Chest].filter((s, i) => G.readGear(s, "chest").seals[0]).length === 1, "a singleUse seal shatters on the piece that used it");
p.hp = 10; z.applyDamage(100, { cause: "entityAttack", damagingEntity: p }); await run(1);
ok(of("onKill").length === 1 && of("onKill")[0][2] === z && p.hp === 12, "onKill: a Toll-like seal heals a heart");
// where they go
const at = (part) => ({ part, typeId: part === "hand" ? "minecraft:iron_sword" : "minecraft:diamond_boots" });
ok(fitsGear(get("wind_seal"), at("hand")) && !fitsGear(get("wind_seal"), at("feet")) && !fitsGear(get("soulbound"), at("hand")) && fitsGear(get("soulbound"), at("feet")), "goesOn: weapon and armor seals only fit there");
// a mistake is caught, not silent
const seal = { id: "x", type: "seal", name: "X", icon: { glyph: Array(8).fill("........") } };
ok(!validate(seal).length && validate({ ...seal, onHitt() {} })[0] === "seals have no onHitt()" && validate({ ...seal, imbue: "fire" }).length === 1 && validate({ ...seal, goesOn: "head" }).length === 1, "a mistyped function, an imbue seal without a hit and a wrong place are reported");
get("wind_seal").onHit = () => { throw new Error("oops"); }; const y = addMob("other", 0, 2, { hp: 30 }); await run(12);
world.__hit({ damagingEntity: p, hitEntity: y }); await run(1);
ok(errors.length === 1 && /seal wind_seal onHit: Error: oops/.test(errors[0]), `a seal that fails is logged and the rest goes on (${errors})`);
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
