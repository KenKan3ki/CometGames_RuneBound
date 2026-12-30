"""0.22.0: writes the 57 new rune files (behavior_pack/scripts/content/runes) and rewrites the 3 old ones to the new rules.
Run once; after that the rune files themselves are the source. Usage: python3 -I new_runes.py <src>"""
import os, sys, json
OUT = os.path.join(sys.argv[1], "behavior_pack/scripts/content/runes")
G = lambda t: t.strip("\n").split("\n")
P = {  # sign colours: dark, middle, light, shine
 "blue": ("#2456a6", "#4f93e6", "#a4d8ff", "#f2fbff"), "gold": ("#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"), "green": ("#2c7a2a", "#55b545", "#a8ec7e", "#f1ffe2"),
 "red": ("#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"), "fire": ("#a32c08", "#ee6a1a", "#ffb53c", "#fff3b0"), "ice": ("#2a76ae", "#5fb8e8", "#b5ecff", "#ffffff"),
 "violet": ("#4a2390", "#8650e0", "#c8a0ff", "#f7edff"), "steel": ("#3f5a78", "#8fb0cc", "#d3e6f5", "#ffffff"), "pink": ("#8e1f62", "#de4f9e", "#ffa3d2", "#ffeaf6"),
 "teal": ("#0f6660", "#22a896", "#7fead2", "#e9fff9"), "soul": ("#0c5a68", "#1fa6b4", "#7ff0ee", "#eaffff"), "lime": ("#4f7a08", "#8fc21c", "#d2f04e", "#fbffd6"),
 "brown": ("#5a3414", "#a5682c", "#dfa75c", "#ffeac4"), "bone": ("#6e6750", "#b3aa88", "#e6dfc0", "#fffdf0")}
R = []
def rune(id, name, pal, glyph, item, desc, details="", fits=None, needs=None, cls=None, casters=False, cost=None, kind="modifier", code="", imports="", note=""):
    R.append(dict(id=id, name=name, pal=pal, glyph=G(glyph), item=item, desc=desc, details=details, fits=fits, needs=needs, cls=cls, casters=casters, cost=cost, kind=kind, code=code.strip("\n"), imports=imports, note=note))

# ------------------------------------------------------------------ general
rune("empower", "Empower", None, "...bb...\n...cc...\n..bccb..\nbccddccb\nbccddccb\n..bccb..\n...cc...\n...bb...", "redstone",
 "The skill hits or heals 50% harder. A minion hits 50% harder and locks 50% more mana.", fits="strike shot area aid summon", needs="damage heal minion", cost="costShare: 0.5", code="""
  modify(cast) {
    if (cast.spell.does.includes("minion")) { cast.mod.minionDmg = (cast.mod.minionDmg ?? 1) * 1.5; cast.mod.boundMult = (cast.mod.boundMult ?? 1) * 1.5; }
    cast.power *= 1.5;
    if (cast.spell.does.includes("heal")) cast.mod.healMult = (cast.mod.healMult ?? 1) * 1.5;
  },""")
rune("far_reach", "Far Reach", None, "...bcccd\n.....bcc\n....bccc\n...bcb.c\n..bcb..b\n.bcb....\nbcb.....\nab......", "spyglass",
 "The skill reaches twice as far.", fits="strike shot move area", needs="reach", cost="costShare: 0.3", code="""
  modify(cast) { cast.mod.rangeMult = (cast.mod.rangeMult ?? 1) * 2; },""")
rune("widen", "Widen", None, "ccb..bcc\ncb....bc\nb.bccb.b\n..cddc..\n..cddc..\nb.bccb.b\ncb....bc\nccb..bcc", "bowl",
 "The skill covers a 50% bigger area.", fits="area song aid", needs="radius", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.areaMult = (cast.mod.areaMult ?? 1) * 1.5; },""")
rune("quicken", "Quicken", "lime", "...bccc.\n..bccb..\n.bccb...\nbccddcc.\n...bccb.\n..bccb..\n.bccb...\nbcb.....", "sugar",
 "The skill costs half as much and is 25% weaker.", "A skill with no damage or healing lasts and reaches 25% less instead. A Fighter's actions come back twice as fast.",
 fits="strike shot area move aid", cost="priceMult: 0.5", code="""
  modify(cast) {
    const does = cast.spell.does ?? [];
    cast.power *= 0.75;
    if (does.includes("heal")) cast.mod.healMult = (cast.mod.healMult ?? 1) * 0.75;
    if (!does.includes("heal") && !does.includes("damage")) {
      cast.mod.lastMult = (cast.mod.lastMult ?? 1) * 0.75;
      cast.mod.rangeMult = (cast.mod.rangeMult ?? 1) * 0.75;
    }
  },""")
rune("twin", "Twin", "gold", "bccb....\ncddc....\ncddcbccb\nbccbcddc\n.bb.cddc\n....bccb\n.....bb.\n........", "glow_ink_sac",
 "The skill goes off a second time, half a second later.", "You hear a chime and see a gold ring when the second one goes off. It aims where you look then.",
 fits="strike shot area", needs="damage", cost="costShare: 1", note="engine/cast.js repeats the skill REPEAT_TICKS later: a mob can't be hurt twice within half a second.", code="""
  modify(cast) { cast.twin += 1; },""")
rune("homing", "Homing", "teal", ".bcccb..\nbcb..bb.\ncb....cb\n......cc\n....d.cc\n...bccccc\n....cccb\n.....cb.".replace("bccccc","bcccc"), "spider_eye",
 "The shot turns toward the nearest mob in front of you.", "A thrown axe and a spear of bone fly straight at it instead.", fits="shot", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.homing = (cast.mod.homing ?? 0) + 7; },   // degrees a tick""")
rune("pierce", "Pierce", "steel", "......cd\n.b..bccc\n.cbbccc.\n.bcccb..\n..cccb..\n.bcccc..\nbccb.cb.\nab......", "flint",
 "The shot goes through up to 3 mobs before it stops.", fits="shot", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.pierce = (cast.mod.pierce ?? 0) + 3; },""")
rune("fork", "Fork", "green", "cc....cc\nccb..bcc\n.bcbbcb.\n..bccb..\n...cc...\n...cc...\n...bb...\n...ab...", "prismarine_crystals",
 "When the shot hits a mob, two smaller shots split off and fly on.", "Each one deals 60% of the damage.", fits="shot", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.forks = (cast.mod.forks ?? 0) + 1; },""")
rune("ricochet", "Ricochet", "blue", "........\ncb....cc\nccb..bcd\n.ccb.cb.\n..ccbc..\n...ccb..\nbbbccbbb\naaaaaaaa", "honey_bottle",
 "The shot bounces off blocks, twice.", fits="shot", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.bounces = (cast.mod.bounces ?? 0) + 2; },""")
rune("split", "Split", "blue", "c..cc..c\ncb.cc.bc\n.c.cc.c.\n.cbccbc.\n..cccc..\n...cc...\n...bb...\n...ab...", "prismarine_shard",
 "Three shots fly out at once in a spread. Each one deals 60% of the damage.", fits="shot", cost="costShare: 0.6", code="""
  modify(cast) { cast.angles = [-12, 0, 12]; cast.power *= 0.6; },""")
rune("execute", "Execute", "red", ".bccccb.\nbcccccccb"[:8]+"\n"+"bcccccccb"[:8]+"\ncaaccaac\ncaaccaac\nbccaaccb\n.cccccc.\n.c.cc.c.\n.b.bb.b.", "iron_axe",
 "Double damage to mobs under 30% health.", fits="strike shot area", needs="damage", cost="costShare: 0.4", code="""
  boost(ctx, mob, { hp, max }) {
    if (hp / max >= 0.3) return 1;
    ctx.burst(ctx.v.up(mob.location, 1.2), "gold", { count: 14, speed: 4, size: 0.14, color: [0.9, 0.1, 0.15] });
    ctx.notify("§cExecute!", 25);
    return 2;
  },""")
rune("leech", "Leech", "red", "...cc...\n...cc...\n..bccb..\n.bccccb.\nbccccccb\ncdccccccb"[:-1]+"\nbdcccccb\n.bccccb.", "glistering_melon_slice",
 "You heal for a quarter of the damage.", fits="strike shot area", needs="damage", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.leech = (cast.mod.leech ?? 0) + 0.25; },
  onDamage(ctx, mob) {
    const me = ctx.v.up(ctx.player.location, 1);
    ctx.streak(ctx.v.up(mob.location, 1), me, "gold", { step: 0.6, size: 0.1, color: [0.9, 0.12, 0.2] });
  },""")
rune("mark", "Mark", "gold", "...cc...\n.bccccb.\n.cb..bc.\ncc.dd.cc\ncc.dd.cc\n.cb..bc.\n.bccccb.\n...cc...", "target",
 "Mobs it hits take 25% more damage from your skills for 8 seconds.", "A gold ring floats over a marked mob.", fits="strike shot area", needs="hits", cost="costShare: 0.25", code="""
  modify(cast) { cast.mod.mark = true; },""")
rune("force", "Force", "steel", "c...cb..\ncb..ccb.\nccb.bccb\nccccbccd\nccccbccd\nccb.bccb\ncb..ccb.\nc...cb..", "piston",
 "Knocks mobs back hard.", fits="strike shot area", needs="hits", cost="costShare: 0.25", code="""
  modify(cast) { cast.mod.force = (cast.mod.force ?? 0) + 1.4; },""")
rune("linger", "Linger", "violet", "..bcb...\n.bcdcb..\n..bcb.b.\n.b...bcb\nbcb...b.\n.b.bb...\n.bccccb.\nbccccccb", "glowstone_dust",
 "The spot where it hits keeps hurting mobs for 3 seconds.", "It starts under the first mob it hits: 1 heart about twice a second.", fits="area", needs="hits", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.linger = true; },""")
rune("pull", "Pull", "violet", "c......c\n.cb..bc.\n.bcb.cb.".replace(".bcb.cb.", ".bccbcb.")+"\n...dd...\n...dd...\n.bcbccb.\n.cb..bc.\nc......c", "fishing_rod",
 "Drags mobs toward the middle.", fits="area", needs="hits", cost="costShare: 0.3", code="""
  modify(cast) { cast.mod.pull = true; },""")
rune("dust_trail", "Dust Trail", "brown", "......cc\n.....bcd\n...b..cb\n..bcb...\n.b.b.b..\nbcb.bcb.\n.b...b..\nb..b....", "gunpowder",
 "You leave dust where you pass. Mobs in it are slowed for 3 seconds.", fits="move", cost="costShare: 0.3", code="""
  onCast(ctx) {
    const { v } = ctx, points = [{ ...ctx.center }];
    const add = () => {   // fill the gap from the last point, so a teleport leaves a trail too
      const from = points[points.length - 1], to = ctx.player.location, d = v.dist(from, to);
      for (let k = 1; k <= Math.min(12, Math.floor(d / 1.2)); k++) points.push(v.add(from, v.scale(v.sub(to, from), Math.min(1, (k * 1.2) / d))));
    };
    for (let t = 1; t <= 13; t += 2) ctx.later(t, add);
    for (let t = 4; t <= 64; t += 6) ctx.later(t, () => points.forEach((p, k) => {
      if ((k + t) % 2 === 0) ctx.smoke(v.up(p, 0.2), "earth", { count: 3, speed: 0.5, size: 0.2, radius: 0.5, life: 0.7, color: [0.66, 0.55, 0.38] });
      for (const e of ctx.mobsNear(p, 1.6)) if (e.typeId !== "minecraft:player") ctx.effect(e, "slowness", 40, 2);
    }));
  },""")
rune("rebound", "Rebound", "teal", "..cc....\n.bcc....\nbccccccb\n.bcc..bc\n..cc...c\n......bc\n..bccccb\n..bbbbb.", "compass",
 "Crouch within 3 seconds to go back to where you started.", "If you're already crouching, let go and crouch again.", fits="move", cost="costShare: 0.5", code="""
  onCast(ctx) {
    const { v } = ctx, start = { ...ctx.center }, p = ctx.player;
    let stood = false, done = false;
    ctx.notify("§bCrouch to go back", 50);
    for (let t = 3; t <= 60; t++) ctx.later(t, () => {
      if (done) return;
      if (t % 10 === 0) ctx.wave(v.up(start, 0.1), "void", { radius: 0.5, count: 12, speed: 0.3, size: 0.12, life: 0.5 });
      if (!p.isSneaking) { stood = true; return; }
      if (!stood) return;
      done = true;
      ctx.burst(v.up(p.location, 1), "void", { count: 16, speed: 2, size: 0.16 });
      ctx.teleport(start);
      ctx.burst(v.up(start, 1), "void", { count: 16, speed: 2, size: 0.16 });
      ctx.sound("mob.endermen.portal", start, { volume: 0.6, pitch: 1.7 });
    });
  },""")
rune("pack", "Pack", "bone", "bc....cb\ncc....cc\n.cbccbc.\n.ccccccc"[:-1]+".\n.dccccd.\n.cccccc.\n..caac..\n...cc...", "bone_block",
 "Calls two at once. Each has 60% of the health and damage, and together they lock what one would.", fits="summon", needs="minion", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.pack = true; },""")
rune("lifebond", "Lifebond", "pink", ".cc..cc.\ncddccccc\ncdcccccc\ncccccccb\n.cccccb.\n..cccb..\n...cb...\n...b....", "apple",
 "While it is within 8 blocks, your summon takes a third of the damage you take.", fits="summon", needs="minion", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.lifebond = true; },""")
rune("lasting", "Lasting", "brown", "cccccccc\n.bddddb.\n..bccb..\n...cc...\n...cb...\n..b.cb..\n.bccccb.\ncccccccc", "leather",
 "A minion has 50% more health. A risen lasts 90 seconds, not 60.", fits="summon", needs="minion", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.lasting = true; },""")
rune("swell", "Swell", "gold", ".......c\n.....b.c\n...b.c.c\n.b.c.c.d\nbc.c.c.d\nbc.c.c.d\nbc.c.c.c\nab.b.b.b", "copper_ingot",
 "After 10 seconds without a break, the song gets one level stronger.", fits="song", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.swell = true; },""")
rune("hush", "Hush", "blue", "...bb...\n..bccb..\n..cddc..\n..cccc..\n.bccccb.\n.cccccc.\nbbbbbbbb\n...cc...", "white_wool",
 "The song uses half the Inspiration and reaches half as far.", fits="song", cost="priceMult: 0.5", code="""
  modify(cast) { cast.mod.areaMult = (cast.mod.areaMult ?? 1) * 0.5; },""")
rune("overflow", "Overflow", "gold", "c.c..c.c\n.c.cc.c.\ncccccccc\ncddccccc\n.cccccb.\n..bccb..\n...cc...\n..bccb..", "glass_bottle",
 "Healing past full health becomes extra hearts, 4 at most.", fits="aid", needs="heal", cost="costShare: 0.3", code="""
  modify(cast) { cast.mod.overflow = true; },""")
rune("shared_light", "Shared Light", "gold", ".cc.....\ncddc....\ncddcb...\n.cc.cb..\n.....cc.\n....cddc\n....cddc\n.....cc.", "torch",
 "Also reaches the player nearest to the first one.", "With no other player near, it reaches your nearest pet or minion.", fits="aid", needs="one", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.shared = true; },""")
rune("steady", "Steady", "green", "..bccb..\n.cb.cbc."+"\ncb..c.bc\nc...c..c\nc...cccc"[0:9+9+9]+"\ncb....bc\n.cb..bc.\n..bccb..", "brick",
 "The skill lasts 50% longer.", fits="aid", needs="lasts", cost="costShare: 0.4", code="""
  modify(cast) { cast.mod.lastMult = (cast.mod.lastMult ?? 1) * 1.5; },""")
rune("ignite", "Ignite", "fire", "...b....\n...cb...\n..bccb..\n.bccccb.\n.ccddccb\nbccddccb\n.bcddcb.\n..bccb..", "fire_charge",
 "Mobs it hits burn for 5 seconds.", fits="strike shot area", needs="hits", casters=True, cost="costShare: 0.3", code="""
  modify(cast) { cast.mod.ignite = 5; },""")
rune("frostbite", "Frostbite", "ice", "...cc...\nc..cc..c\n.cbccbc.\nccccdccc\n.ccdccc.".replace("\n.ccdccc.","\nccdccccc")+"\n.cbccbc.\nc..cc..c\n...cc...", "snowball",
 "Mobs it hits get Slowness III for 4 seconds.", fits="strike shot area", needs="hits", casters=True, cost="costShare: 0.3", code="""
  modify(cast) { cast.mod.frostbite = true; },
  onHit(ctx, mob) { ctx.shard(ctx.v.up(mob.location, 0.8), "frost", { count: 8, speed: 3 }); },""")
rune("on_hit", "On Hit", "teal", "........\n....cb..\n....ccb.\nbccccccd\nbccccccd\n....ccb.\n....cb..\n........", "slime_ball",
 "If the skill before it hits, the rest goes off from there. If it misses, the rest doesn't go off.", "Put it between two skills.", cost="", kind="flow", code="""
  needsImpact: true,   // the chain waits until the skill before it has hit or missed
  run(flow) { if (flow.landed) flow.continueFrom(flow.impact.point ?? flow.ctx.center); else flow.stop(); },""")
rune("on_kill", "On Kill", "red", "cb....bc\nccb..bcc\n.ccbbcc.\n..cddc..\n..cddc..\n.ccbbcc.\nccb..bcc\ncb....bc", "bone",
 "The rest only goes off if the skill before it kills.", "Put it between two skills.", cost="", kind="flow", code="""
  needsImpact: true,
  run(flow) { if (!flow.killed) flow.stop(); },""")

# ------------------------------------------------------------------ class runes
rune("tempo", "Tempo", "gold", "cc..cc..\nbcc.bcc.\n.bcc.bcc\n..bcd.bc\n..bcd.bc\n.bcc.bcc\nbcc.bcc.\ncc..cc..", "gold_nugget",
 "Use another technique within 1.5 seconds and it costs nothing.", "A free technique can't make the next one free too.", fits="strike", cls="fighter", cost="costShare: 0.5", code="""
  onCast(ctx) {
    if (ctx.tempoUsed) return;
    ctx.state().tempoUntil = ctx.now + 30;
    ctx.notify("§6Tempo: §7the next technique is free", 30);
  },""")
rune("combo_step", "Combo Step", "steel", "cc......\ncc......\n....cc..\nbb..cc..\n......cc\n..bb..cc\n........\n....bb..", "iron_nugget",
 "If it hits, it counts as two hits toward Finisher.", fits="strike", needs="hits", cls="fighter", cost="costShare: 0.3", code="""
  onHit(ctx) {
    if (!ctx.once("combo")) return;
    const s = ctx.state();
    s.combo = (ctx.now - s.comboAt <= 40 ? s.combo : 0) + 2;
    s.comboAt = ctx.now;
    ctx.notify(`§6Combo ${Math.min(3, s.combo)} of 3`, 25);
  },""")
rune("clean_cut", "Clean Cut", "steel", "......cd\n.....ccc\n....ccc.\nbb.ccc..\nbcbcc...\n.bcb....\n.bcbb...\nab..bb..", "shears",
 "If it kills, you get back every action it cost.", fits="strike area", needs="damage", cls="fighter", cost="costShare: 0.3", code="""
  onKill(ctx) {
    if (!(ctx.paid > 0) || !ctx.once("clean")) return;
    ctx.gain(ctx.paid);
    ctx.state().slow = 0;
    ctx.notify("§6Clean Cut: §7your actions are back", 30);
    ctx.sound("random.orb", ctx.player.location, { volume: 0.7, pitch: 1.6 });
  },""")
rune("provoke", "Provoke", "red", "..cccc..\n.cc..cc.\n.cc..cc.\n....cc..\n...cc...\n...cc...\n........\n...cc...".replace("..cccc..\n.cc..cc.\n.cc..cc.\n....cc..\n...cc...\n...cc...\n........\n...cc...","cc....cc\nccb..bcc\n.ccbbcc.\n.b.cc.b.\n.cc..cc.\n.dc..cd.\n........\nbccccccb"), "poppy",
 "Mobs it hits are taunted for 10 seconds and get Weakness for 5 seconds.", fits="strike area move", needs="hits", cls="vanguard", cost="costShare: 0.25", code="""
  onHit(ctx, mob) {
    ctx.taunt(mob, 200);
    ctx.effect(mob, "weakness", 100, 0);
    ctx.burst(ctx.v.up(mob.location, 2), "gold", { count: 8, speed: 1.5, size: 0.12, color: [0.95, 0.2, 0.15] });
  },""")
rune("payback", "Payback", "fire", "b..bb..b\nc..cc..c\ncb.cc.bc\ncc.cc.cc\nbccccccb\n.bcddcb.\n..cddc..\n..bccb..", "cactus",
 "Adds a quarter of the damage you took in the last 5 seconds.", fits="strike area", needs="damage", cls="vanguard", cost="costShare: 0.3", code="""
  modify(cast) {
    const now = cast.ctx.now, taken = (cast.ctx.state().taken ?? []).filter((t) => now - t.at <= 100).reduce((n, t) => n + t.n, 0);
    cast.mod.payback = taken * 0.25;
    if (taken > 0) cast.ctx.notify(`§6Payback: +${(taken / 8).toFixed(1)} hearts`, 30);
  },""")
rune("grounded", "Grounded", "brown", ".bccccb.\ncddccccc\ncdcccccb\nccccccbb\nbcccccb.\n.bccbb..\nbbbbbbbb\naaaaaaaa", "iron_ingot",
 "You get Resistance II for 2 seconds as you use it.", fits="strike area move", cls="vanguard", cost="costShare: 0.25", code="""
  onCast(ctx) {
    ctx.effect(ctx.player, "resistance", 40, 1);
    ctx.wave(ctx.v.up(ctx.player.location, 0.1), "earth", { radius: 0.8, count: 20, speed: 0.6, size: 0.14, life: 0.5 });
  },""")
rune("blood_price", "Blood Price", "red", "...c....\n..bcb...\n..ccc...\n.bcccb.c\n.cdccc.b\n.cdcccbc\n.bcccb.b\n..bbb..c", "beef",
 "You pay 1 heart instead of Rage.", "In Frenzy it's free, as usual.", fits="strike area move", cls="barbarian", cost="costHealth: 2")
rune("carnage", "Carnage", "red", "cb..cb..\nccb.ccb.\n.cc..cc.\n.ccb.ccb\n..cc..cc\n..cd..cd\n..bc..bc\n...b...b", "stone_axe",
 "Mobs it hits bleed for 3 seconds: half a heart a second.", fits="strike shot area", needs="hits", cls="barbarian", cost="costShare: 0.3", code="""
  onHit(ctx, mob) {
    const bleed = ctx.with({ mod: { sure: true, memo: {} }, power: 1 });
    for (let k = 1; k <= 3; k++) ctx.later(k * 20 - 5, () => {
      if (!mob.isValid) return;
      bleed.hurt(mob, 1, "entityAttack", "steel");
      ctx.burst(ctx.v.up(mob.location, 1), "gold", { count: 6, speed: 1.4, size: 0.09, life: 0.35, color: [0.7, 0.05, 0.05] });
    });
  },""")
rune("frenzied", "Frenzied", "fire", "b.c..c.b\n.bcbbcb.\ncbccccbc\n.ccddcc.\n.ccddcc.\ncbccccbc\n.bcbbcb.\nb.c..c.b", "blaze_powder",
 "In Frenzy, the skill goes off twice.", fits="strike shot area", needs="damage", cls="barbarian", cost="costShare: 0.2", code="""
  modify(cast) { if (cast.ctx.frenzied) cast.twin += 1; },""")
rune("long_shot", "Long Shot", "green", ".....bcc\n......cd\n..b..c.c\n....b...\nb..b....\n.cb.....\nccb.....\n.c......".replace(".....bcc\n......cd\n..b..c.c\n....b...\nb..b....\n.cb.....\nccb.....\n.c......","....bccd\n.....bcc\n....b.cc\n...b..b.\n..b.....\nccb.....\ndcc.....\nbcc....."), "arrow",
 "40% more damage to mobs more than 16 blocks away.", fits="shot", needs="damage", cls="ranger", cost="costShare: 0.3", code="""
  boost(ctx, mob) {
    if (ctx.v.dist(ctx.player.location, mob.location) <= 16) return 1;
    ctx.burst(ctx.v.up(mob.location, 1.2), "gold", { count: 10, speed: 3, size: 0.12 });
    ctx.notify("§aLong Shot!", 25);
    return 1.4;
  },""")
rune("pinning_shot", "Pinning Shot", "steel", "..cccc..\n..cddc..\n..cccc..\nbccccccb\n...cc...\n...cb...\n...cb...\n...b....", "tripwire_hook",
 "Holds the mob it hits in place for 1 second.", fits="shot", needs="hits", cls="ranger", cost="costShare: 0.4", code="""
  onHit(ctx, mob) {
    ctx.effect(mob, "slowness", 20, 9);
    ctx.wave(ctx.v.up(mob.location, 0.1), "steel", { radius: 0.7, count: 14, speed: 0.1, size: 0.14, life: 0.9 });
    ctx.sound("random.anvil_land", mob.location, { volume: 0.3, pitch: 1.9 });
  },""")
rune("pet_signal", "Pet Signal", "brown", ".cb..bc.\n.cc..cc.\ncb.bb.bc\ncc.cc.cc\n..cccc..\n.cccccc.\n.cccccc.\n..cb.bc.".replace("..cb.bc.","..cb.cb."), "lead",
 "Your pets run at the mob it hits and deal 25% more to it for 5 seconds.", fits="strike shot", needs="hits", cls="ranger", cost="costShare: 0.25", code="""
  onHit(ctx, mob) { if (ctx.once("signal") && !ctx.signalPets(mob, 100)) ctx.notify("§7No pet near you to signal", 30); },""")
rune("opener", "Opener", "violet", "......cd\n.....ccb\n....ccb.\nb..ccb..\ncbccb...\n.ccb....\nbccc....\nab.b....", "ink_sac",
 "From behind a mob, or hidden by Vanish, it gives 2 more combo points.", fits="strike", needs="hits", cls="rogue", cost="costShare: 0.25", code="""
  onHit(ctx, mob) { if (ctx.unseenBy(mob) && ctx.once("opener")) ctx.addCombo(2); },""")
rune("keepsake", "Keepsake", "gold", "..bccb..\n..cddc..\n..bccb..\n...cc...\n...cc...\n...ccc..\n...cc...\n...ccc..", "paper",
 "A finisher leaves you with 1 combo point.", fits="strike area aid", needs="finisher", cls="rogue", cost="costShare: 0.3", code="""
  onHit(ctx) { if (ctx.once("keep")) ctx.addCombo(1); },""")
rune("festering", "Festering", "lime", "..cb....\n.cddb.c.\n.cdcb...\n..bb.cb.\n.c..cdcb\n....cccb\n.cb..bb.\n.bb.c...", "rotten_flesh",
 "40% more damage to poisoned mobs.", fits="strike shot area", needs="damage", cls="rogue", cost="costShare: 0.3", code="""
  boost(ctx, mob) {
    let sick; try { sick = mob.getEffect("poison"); } catch { /* gone */ }
    if (!sick) return 1;
    ctx.burst(ctx.v.up(mob.location, 1), "poison", { count: 12, speed: 3, size: 0.13 });
    return 1.4;
  },""")
rune("siphon", "Siphon", "blue", "cccccccc\n.bcccdb.\n..bccb..\n..bccb..\n...cc...\n...cc...\n...bb...\n...cb...", "lapis_lazuli",
 "Gives back half a mana for each point of damage (1 mana a heart).", fits="strike shot area", needs="damage", cls="mage", cost="costShare: 0.25", code="""
  modify(cast) { cast.mod.siphon = (cast.mod.siphon ?? 0) + 0.5; },
  onDamage(ctx, mob) { ctx.streak(ctx.v.up(mob.location, 1), ctx.v.up(ctx.player.location, 1), "arcane", { step: 0.6, size: 0.1, color: [0.35, 0.6, 1] }); },""")
rune("catalyst", "Catalyst", "violet", "..cccc..\n...cc...\n...cc...\n..bccb..\n.bcddcb.\nbcddcccb\ncccccccc\n.bccccb.", "nether_wart",
 "If it sets off an element reaction, the reaction is twice as strong.", "Reactions: hit a wet mob with frost, a chilled mob with fire, and so on.", fits="strike shot area", needs="hits", cls="mage", cost="costShare: 0.3", code="""
  modify(cast) { cast.mod.catalyst = true; },""")
rune("attune", "Attune", "ice", "..cc....\n.cddc...\nccdccb..\n.ccccbb.\n..ccbccb\n...bbccb\n....bccb\n.....bb.", "ender_pearl",
 "Your next spell costs 40% less if you cast it within 3 seconds and its element is different.", fits="strike shot area", cls="mage", cost="costShare: 0.2", code="""
  onCast(ctx) {
    ctx.state().attune = { el: ctx.mod.element ?? ctx.spell.element, until: ctx.now + 60 };
    ctx.notify("§bAttuned: §7another element costs 40% less", 40);
  },""")
rune("zeal", "Zeal", "gold", "...cc...\nb..cc..b\n.b.cc.b.\n.bccccb.\ncccddccc\ncccddccc\n..bccb..\n...cc...", "golden_carrot",
 "The most hurt player near you heals 30% of the damage. That can be you.", fits="strike shot area", needs="damage", cls="cleric", cost="costShare: 0.4", code="""
  onDamage(ctx, mob, dealt) {
    let best, low = 1;
    for (const p of ctx.playersNear(ctx.player.location, 12)) {
      const h = p.getComponent("minecraft:health"), r = h ? h.currentValue / (h.effectiveMax || 20) : 1;
      if (r < low) { best = p; low = r; }
    }
    if (!best) return;
    ctx.heal(best, dealt * 0.3);
    ctx.streak(ctx.v.up(mob.location, 1), ctx.v.up(best.location, 1), "holy", { step: 0.5, size: 0.11 });
  },""")
rune("exorcism", "Exorcism", "gold", "...cc...\n...cc...\n.cccccc.\n.cccccc.\n...cc...\n...cc...\n..bccb..\n.b.bb.b.", "candle",
 "Undead it leaves under 25% health die at once. Bosses don't.", fits="strike shot area", needs="damage", cls="cleric", cost="costShare: 0.4", code="""
  onDamage(ctx, mob) {
    if (!mob.isValid || mob.typeId === "minecraft:wither" || !ctx.isUndead(mob)) return;
    const h = mob.getComponent("minecraft:health");
    if (!h || h.currentValue <= 0 || h.currentValue / (h.effectiveMax || 20) >= 0.25) return;
    ctx.slay(mob);
    ctx.rise(mob.location, "holy", { count: 24, radius: 0.5, size: 0.14, life: 1 });
    ctx.notify("§eExorcised!", 25);
  },""")
rune("devotion", "Devotion", "gold", ".cc..cc.\ncccccccc\nccc..ccc\ncc.dd.cc\n.c.dd.c.\n..c..c..\n...cc...\n...bb...", "bread",
 "Heals 15% less, but fills your Faith 50% more.", fits="aid", needs="heal", cls="cleric", cost="", code="""
  modify(cast) { cast.mod.healMult = (cast.mod.healMult ?? 1) * 0.85; cast.mod.faithMult = 1.5; },""")
rune("showstopper", "Showstopper", "pink", "...cc...\n...cc...\ncccddccc\n.ccddcc.\n..cccc..\n.cccccc.\n.cb..bc.\ncb....bc", "firework_rocket",
 "Each mob it kills gives back 10 Inspiration.", fits="area shot", needs="damage", cls="bard", cost="costShare: 0.3", code="""
  onKill(ctx, mob) {
    if (!ctx.once(`show:${mob.id}`)) return;
    ctx.gain(10);
    ctx.notify("§dShowstopper: +10 Inspiration", 30);
    ctx.sound("firework.twinkle", ctx.player.location, { volume: 0.8 });
  },""")
rune("harmony", "Harmony", "pink", "..cccccc\n..cccccc\n..c....c\n..c....c\n..c....c\nbcc..bcc\ncdc..cdc\nbcb..bcb", "string",
 "20% stronger for each song you have playing.", fits="strike shot area aid", needs="damage heal", cls="bard", cost="costShare: 0.25", code="""
  modify(cast) {
    const more = 1 + 0.2 * cast.ctx.songsPlaying();
    cast.power *= more;
    cast.mod.healMult = (cast.mod.healMult ?? 1) * more;
  },""")
rune("crowd_pleaser", "Crowd Pleaser", "pink", "........\n.cb..bc.\n.cc..cc.\n........\ncccccccc\nbcddddcb\n.bccccb.\n..bccb..", "cookie",
 "Each mob it hits heals players within 8 blocks for half a heart, 2 hearts at most.", fits="strike shot area", needs="hits", cls="bard", cost="costShare: 0.3", code="""
  onHit(ctx, mob) {
    const memo = ctx.mod.memo;
    if ((memo.crowd ?? 0) >= 4 || !ctx.once(`crowd:${mob.id}`)) return;
    memo.crowd = (memo.crowd ?? 0) + 1;
    for (const p of ctx.playersNear(ctx.player.location, 8)) { ctx.heal(p, 1); ctx.rise(p.location, "gold", { count: 6, radius: 0.5, size: 0.1, life: 0.7, color: [1, 0.45, 0.75] }); }
  },""")
rune("pact", "Pact", "violet", ".bcccb..\nbc...cb.\nc.d...c.\nc..bcccb\nbc.c..cc"[:44]+"\n.bcc...c\n...cb.bc\n....ccc.", "egg",
 "10% cheaper for each living minion.", fits="aid strike shot", cls="summoner", cost="priceMult: (player) => Math.max(0.2, 1 - 0.1 * minionsOf(player).length),\n  costText: \"10% off a minion\"",
 imports='import { minionsOf } from "../../engine/summons.js";\n')
rune("pack_tactics", "Pack Tactics", "bone", "c......c\ncb....bc\n.cb..bc.\n..cbbc..\n...dd...\n..cddc..\n.cb..bc.\ncb....bc".replace("c......c\ncb....bc\n.cb..bc.\n..cbbc..\n...dd...\n..cddc..\n.cb..bc.\ncb....bc","b..b..b.\ncb.cb.cb\nccbccbcc\n.cc.cc.c\nb..b..b.\ncb.cb.cb\nccbccbcc\n.cc.cc.c"), "porkchop",
 "Your minions rush the mob it hits and deal 25% more to it for 5 seconds.", fits="strike shot", needs="hits target", cls="summoner", cost="costShare: 0.25", code="""
  onHit(ctx, mob) { if (ctx.once("tactics")) ctx.signalPets(mob, 100); },""")
rune("second_life", "Second Life", "green", "...cc...\n..bccb..\n.bccccb.\nb..cc..b\ncb.cc.bc\nccbccbcc\n.cccccc.\n..bbbb..", "feather",
 "The first time it falls, the minion gets back up with half its health.", fits="summon", needs="minion", cls="summoner", cost="costShare: 0.5", code="""
  modify(cast) { cast.mod.secondLife = true; },""")
rune("harvest", "Harvest", "soul", "..cccc..\n.ccbbccc\n.cb...cc\n......cb\n.....cb.\n....cb..\n...cb...\n..ab....", "iron_hoe",
 "Each mob it kills gives you 2 more souls.", fits="strike shot area", needs="damage", cls="necromancer", cost="costFlat: 1", code="""
  onKill(ctx, mob) {
    if (!ctx.once(`harvest:${mob.id}`)) return;
    ctx.gain(2);
    ctx.notify("§3Harvest: +2 souls", 30);
  },""")
rune("blight", "Blight", "violet", ".b.cc.b.\n..cccc..\nbcaccacb\n.cccccc.\n.cbaabc.\n..cccc..\n.b.cc.b.\nb..bb..b", "fermented_spider_eye",
 "Mobs it hits are cursed for 4 seconds: they take 50% more damage from you and your risen.", fits="strike shot area", needs="hits", cls="necromancer", cost="costFlat: 1", code="""
  onHit(ctx, mob) {
    if (!mob.isValid || ctx.isCursed(mob)) return;
    ctx.curse(mob, 80);
    ctx.wave(ctx.v.up(mob.location, 1), "void", { radius: 0.6, count: 20, speed: 1.2, size: 0.13, life: 0.7 });
  },""")
rune("grave_gift", "Grave Gift", "soul", "..bccb..\n.bccccb.\n.cb..bc.\n.c.dd.c.\n.c.dd.c.\n.cb..bc.\n.cccccc.\nbbbbbbbb", "soul_sand",
 "The first mob it kills gets up at once as your risen, for 20 seconds.", fits="strike shot area", needs="damage", cls="necromancer", cost="costFlat: 2", code="""
  onKill(ctx, mob) { if (ctx.once("gift")) ctx.riseAgain(mob, 400); },""")

OLD_PAL = {"empower": ("#2456a6", "#4f93e6", "#ffe27a", "#fffbe0"), "far_reach": P["blue"], "widen": P["green"]}
arr = lambda s: "[" + ", ".join(f'"{x}"' for x in s.split()) + "]"
def main():
    assert len(R) == 60 and len({r["id"] for r in R}) == 60 and len({r["item"] for r in R}) == 60, len(R)
    for r in R:
        assert len(r["glyph"]) == 8 and all(len(x) == 8 and set(x) <= set(".abcd") for x in r["glyph"]), (r["id"], r["glyph"])
        pal = OLD_PAL.get(r["id"]) or P[r["pal"]]
        who = {None: "general rune", }.get(r["cls"], f"{(r['cls'] or '').capitalize()} rune")
        spark = [round(int(pal[2][i:i + 2], 16) / 255, 2) for i in (1, 3, 5)]
        L = [f"// {who[0].upper() + who[1:]}. How a rune file works: engine/runes.js." + (f"\n// {r['note'][0].upper() + r['note'][1:]}" if r["note"] else ""), r["imports"] + "export default {",
             f'  id: "{r["id"]}",', '  type: "rune",', f'  kind: "{r["kind"]}",', f'  name: "{r["name"]}",', f'  description: {json.dumps(r["desc"], ensure_ascii=False)},']
        if r["details"]: L.append(f'  details: [{json.dumps(r["details"], ensure_ascii=False)}],')
        if r["cls"]: L.append(f'  cls: "{r["cls"]}",')
        if r["casters"]: L.append("  casters: true,")
        if r["fits"]: L.append(f"  fits: {arr(r['fits'])}," + (f" needs: {arr(r['needs'])}," if r["needs"] else ""))
        if r["cost"]: L.append(f"  {r['cost']},")
        L.append(f'  spark: {json.dumps(spark)},')
        L.append(f'  icon: {{ glyph: {json.dumps(r["glyph"])}, colors: {json.dumps(list(pal))} }},')
        L.append(f'  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:{r["item"]}"],')
        if r["code"]: L.append(r["code"])
        elif r["kind"] == "modifier": L.append("  modify() {},")
        L.append("};\n")
        open(os.path.join(OUT, r["id"] + ".js"), "w").write("\n".join(L))
    print(len(R), "runes")
main()
