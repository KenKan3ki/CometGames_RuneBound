// Runebound Summoner: one more, when you need it most.
export default {
  id: "last_guardian",
  type: "spell",
  cls: "summoner",
  only: "staff",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Last Guardian",
  description: "When you're about to fall, a Stone Golem rises between you and them. Made for armor, on Low health.",
  level: 33,
  cost: 20,
  canCast: (ctx) => (!ctx.inTrouble ? "~you're fine" : ctx.pressed || !ctx.running("last_guardian") ? undefined : "~still here"),
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#2aaab4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:iron_ingot"],
  stats: [{ icon: "time", value: "10 sec", caption: "stays" }, { icon: "mana", value: "no mana", caption: "locked" }, { icon: "area", value: "4 blocks", caption: "pushed" }],
  tools: {
    staff: {
      text: "The golem stays for 10 seconds and locks no mana. Mobs within 4 blocks of it are pushed back when it rises. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, foe = ctx.threat(12), end = ctx.lasts(200), dir = foe ? v.flat(v.sub(foe.location, me)) : ctx.flatDir;
        const at = ctx.groundAt(v.add(me, v.scale(dir, 1.6))), e = ctx.guest("mcrpg:stone_golem", end, at);
        if (!e) { ctx.warn("§7No room for the golem"); return undefined; }
        ctx.during("last_guardian", end, 16, () => { if (e.isValid) ctx.rise(e.location, "nature", { count: 5, radius: 0.8, size: 0.15, life: 0.7 }); });
        for (const m of ctx.mobsNear(at, 4)) if (m.id !== e.id) ctx.push(m, v.scale(v.flat(v.sub(m.location, me)), 0.9), 0.3);
        ctx.debris(v.up(at, 0.1), "earth", { count: 26, speed: 6, size: 0.12 });
        ctx.wave(v.up(at, 0.2), "nature", { radius: 0.5, count: 34, speed: 6, size: 0.2, life: 0.5 });
        ctx.sound("mob.irongolem.repair", at, { volume: 1, pitch: 0.6 });
        ctx.sound("random.explode", at, { volume: 0.5, pitch: 0.8 });
        ctx.shake(0.2, 0.3);
        ctx.notify("§aThe last guardian stands with you", 40);
        return { point: v.up(at, 1) };
      },
    },
  },
};
