// The party switch and what other players get from your skills (engine/party.js). Every spell by itself: t_spells.mjs, "players".
import { ItemStack, addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const reg = await import("./s/engine/registry.js"), C = await import("./s/engine/classes.js"), G = await import("./s/engine/gear.js"), P = await import("./s/engine/party.js");
const { anywhere } = await import("./anywhere.mjs");
const { castAction } = await import("./s/engine/cast.js"), { st, forget } = await import("./s/engine/state.js"), B = (await import("./s/engine/book_screen.js")).__test, HI = await import("./s/engine/hits.js"), { sleepMob } = await import("./s/engine/sleep.js");
for (const d of reg.all()) d.level = 1;
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const WEAPON = { mage: "mcrpg:wand", fighter: "minecraft:iron_sword", necromancer: "mcrpg:scythe", cleric: "mcrpg:sceptre", rogue: "mcrpg:dagger" };
let w, p;
async function scene(id, act = "use", party = false) {
  const cls = reg.get(id).cls; w = newWorld({ wall: 40 }); await run(1); p = addPlayer("me"); w.players = [p]; for (const n of ["me", "a", "b"]) forget(n);
  if (party) p.dp["mcrpg:party"] = true;
  p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 1, xp: 0 } }); p.dp["mcrpg:started"] = true; p.inv[0] = new ItemStack(WEAPON[cls]); p.getVelocity = () => ({ x: 0, y: 0, z: 0 });
  const g = G.gearAt(p, "hand"); g.data.binds[act] = [anywhere(id, act)]; G.saveGear(p, { part: "hand", typeId: WEAPON[cls] }, g.data);
  st(p).lastCast = -999; p.dp["mcrpg:mana"] = 100; C.setRes(p, cls, 1e6);
}
const other = (name, x, z, o = {}) => { const q = addPlayer(name, x, z); q.hp = q.max = 400; Object.assign(q, o); w.players.push(q); w.players = [...new Set(w.players)]; return q; };
const at = (e) => { const d = [e.location.x - p.location.x, e.location.y + 1.2 - 1.6 - p.location.y, e.location.z - p.location.z], n = Math.hypot(...d); p.look = { x: d[0] / n, y: d[1] / n, z: d[2] / n }; };

// ---- the switch
await scene("arcane_bolt"); const q = other("a", 0, 5);
ok(!P.partyOn(p) && !P.inParty(p, q) && P.inParty(p, p) && P.mayHit(p, q), "off at first: another player is a target, you never are");
const gs = B.newState("book"); let r = B.renderGrimoire(p, gs), b = r.cells.find((c) => c.key === "party"); ok(b.text === "Party: off", "the Grimoire's button says so");
b.on(); r = B.renderGrimoire(p, gs); b = r.cells.find((c) => c.key === "party"); ok(b.text === "Party: on" && r.cells.some((c) => /in your party/.test(c.text ?? "")), "one press turns it on and says what it does");
gs.gsel = "arcane_bolt"; ok(B.renderGrimoire(p, gs).cells.some((c) => c.key === "party" && c.on), "it's on every page of the Grimoire");
forget("me"); ok(P.partyOn(p) && P.inParty(p, q) && !P.mayHit(p, q), "it's still on when you come back"); ok(!P.partyOn(q) && P.mayHit(q, p), "everyone has their own switch");
b.on(); forget("me"); ok(!P.partyOn(p) && !("mcrpg:party" in p.dp), "and off again");
const rules = world.gameRules; world.gameRules = { ...rules, pvp: false }; ok(!P.mayHit(p, q), "a world with PvP off: nobody"); world.gameRules = rules;

// ---- a bolt flies past your party
for (const party of [false, true]) { await scene("arcane_bolt", "use", party); const f = other("a", 0, 4), m = addMob("m", 0, 9, { max: 400 }); at(m); await run(2); castAction(p, "use"); await run(60); ok(party ? f.hp === 400 && m.hp < 400 : f.hp < 400 && m.hp === 400, `Arcane Bolt ${party ? "flies past your party to the mob" : "hits the player in front"} (${f.hp}, ${m.hp})`); }

// ---- "Hit a mob" goes off on a rival, not on your party
for (const party of [false, true]) { await scene("cleave", "hit_mob", party); const f = other("a", 0, 2.4); at(f); await run(2); f.applyDamage(5, { cause: "entityAttack", damagingEntity: p }); world.__hit({ damagingEntity: p, hitEntity: f }); const k = w.log.length; await run(40);
  const lost = w.log.slice(k).filter((l) => l[1] === "a" && l[2] === "dmg").reduce((t, l) => t + l[3], 0); ok(party ? lost === 0 : lost >= 5, `Cleave on Hit a mob, on ${party ? "your party: nothing" : "a rival: right after your own hit it still counts"} (${lost})`); }

// ---- past the half second of protection: one hit when it ends, through the game, so armor counts
await scene("cleave"); { const f = other("a", 0, 2.4); await run(12); f.applyDamage(6, { cause: "entityAttack", damagingEntity: p }); await run(2); const hp = f.hp; HI.takeHealth(f, 4, { cause: "magic", damagingEntity: p }); HI.takeHealth(f, 3, { cause: "magic", damagingEntity: p }); await run(1);
  const early = hp - f.hp; await run(12); ok(early === 0 && hp - f.hp === 7 && !w.log.some((l) => l[1] === "a" && l[2] === "sethp"), `two hits in the protection land together when it ends (${early}, ${hp - f.hp})`); }
await scene("cleave"); { const f = other("a", 0, 2.4); f.hp = f.max = 5; let dead = 0; await run(12); f.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); await run(1); HI.takeHealth(f, 50, { cause: "magic", damagingEntity: p }, () => dead++); await run(14); ok(dead === 1, "a kill that way counts once"); }

// ---- Soul Chain and Sunder don't feed themselves
await scene("soul_chain"); { const f = other("a", 0, 5), g = other("b", 1.5, 5); at(f); await run(2); castAction(p, "use"); await run(20); const h = [f.hp, g.hp]; f.applyDamage(10, { cause: "entityAttack", damagingEntity: p }); await run(120); ok(h[0] - f.hp === 10 && g.hp < h[1] && h[1] - g.hp < 10, `Soul Chain: 10 on one is a share on the other, once (${h[0] - f.hp}, ${h[1] - g.hp})`); }
await scene("sunder"); { const f = other("a", 0, 2.4); at(f); await run(2); castAction(p, "use"); await run(20); const h = f.hp; f.applyDamage(10, { cause: "entityAttack", damagingEntity: p }); await run(60); ok(h - f.hp > 10 && h - f.hp <= 15, `Sunder: a hit of 10 takes ${h - f.hp}`); }

// ---- a stunned player can't cast; a curse counts for your scythe
await scene("arcane_bolt"); { const f = other("a", 0, 5); at(f); await run(2); sleepMob(p, 40); castAction(p, "use"); await run(20); const a = f.hp; await run(40); castAction(p, "use"); await run(40); ok(a === 400 && f.hp < 400, "stunned: no skills until it ends"); }
await scene("curse"); { const f = other("a", 0, 5); at(f); await run(2); castAction(p, "use"); await run(20); const h = f.hp; f.applyDamage(4, { cause: "entityAttack", damagingEntity: p }); await run(20); ok(h - f.hp === 6, `Curse: a hit of 4 on a cursed player takes ${h - f.hp}`); }

// ---- your party's pets are safe too, and the hint about the switch comes once
await scene("cleave", "use", true); { const f = other("a", 6, 0), dog = addMob("dog", 0, 2.2, { type: "minecraft:wolf", families: ["wolf"], owner: "a" }), m = addMob("m", 0.8, 2.4, { max: 400 }); at(m); await run(2); castAction(p, "use"); await run(40); ok(m.hp < 400 && dog.hp === dog.max, `Cleave spares your party's dog (${dog.hp})`); }
await scene("prayer"); { other("a", 2, 0); const said = () => p.msgs.filter((m) => /Grimoire/.test(m)).length; castAction(p, "use"); await run(30); const n = said(); await run(200); p.msgs.length = 0; C.setRes(p, "cleric", 1e6); castAction(p, "use"); await run(60); ok(n >= 1 && said() === 0, `Prayer next to a player who isn't in your party: a hint about the switch, once (${n}, ${said()})`); }
const PROBS = [...(typeof problems === "function" ? problems() : problems)];
ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 3).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
