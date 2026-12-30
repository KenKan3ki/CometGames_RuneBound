// Runebound Summoner: a second one, for a little while.
export default {
  id: "twin_spirits",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Twin Spirits",
  description: "Call the twin of the minion you summoned last. It fights beside the first one, then fades.",
  level: 26,
  cost: 20,
  canCast: (ctx) => (!ctx.minions().length ? (ctx.pressed ? "You have no minion to copy" : "~no minion") : ctx.pressed || !ctx.running("twin_spirits") ? undefined : "~still here"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#a2f2ea"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:slime_ball", "minecraft:amethyst_shard"],
  stats: [{ icon: "time", value: "12 sec", caption: "stays" }, { icon: "mana", value: "no mana", caption: "locked" }],
  tools: {
    staff: {
      text: "The copy stays for 12 seconds and locks no mana. The Rune Sentinel can have a twin too.",
      cast(ctx) {
        const { v } = ctx, end = ctx.lasts(240), last = ctx.minions().filter((m) => m.bound > 0).pop() ?? ctx.minions().pop();
        if (!last) return undefined;
        const at = ctx.groundAt(v.add(last.entity.location, v.scale(v.rotY(ctx.flatDir, 90), 1.4)));
        const e = ctx.guest(last.type, end, at);
        if (!e) { ctx.warn("§7No room for a twin"); return undefined; }
        ctx.during("twin_spirits", end, 12, () => { if (e.isValid) ctx.swirl(e.location, "nature", { radius: 0.6, count: 6, speed: 1.6, size: 0.13, life: 0.6 }); });   // so you can tell which one is the twin
        ctx.streak(v.up(last.entity.location, 0.8), v.up(at, 0.8), "nature", { step: 0.2, size: 0.18 });
        for (const p of [last.entity.location, at]) ctx.wave(v.up(p, 0.2), "nature", { radius: 0.3, count: 22, speed: 3, size: 0.16, life: 0.5 });
        ctx.sound("mob.allay.item_given", at, { volume: 1, pitch: 0.7 });
        ctx.sound("mob.endermen.portal", at, { volume: 0.4, pitch: 1.8 });
        ctx.notify(`§aA second ${ctx.minionName(last.type)}`, 40);
        return { point: v.up(at, 0.8) };
      },
    },
  },
};
