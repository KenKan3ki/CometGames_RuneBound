// Runebound Fighter: two cuts in the time of one.
export default {
  id: "twin_cut",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Twin Cut",
  description: "Two quick cuts, one after the other. They count as two hits in a row, so a Finisher is ready sooner.",
  level: 12,
  cost: 1,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each cut" }, { icon: "damage", value: "2", caption: "cuts" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "2 cuts of about 1.5 hearts each to the mob in front of you, up to 4 blocks away. Each one counts as a hit for Finisher.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const s = ctx.state(), sure = ctx.sure();
        const cut = (c, side, pitch) => {
          if (!e.isValid) return;
          const d = c.flatDir, at = c.player.location;
          c.with({ center: { x: at.x - d.z * side, y: at.y, z: at.z + d.x * side } }).slash("steel", "diagonal", 3.6);   // side by side, like the picture (an x is Finisher's)
          c.sound("item.spear.attack_miss", c.player.location, { volume: 0.8, pitch });
          c.apply(e, { damage: 2.4, knock: 0.1 }, c.flatDir, "steel");
          c.burst(v.up(e.location, 1.1), "steel", { count: 8, speed: 3, size: 0.13 });
          s.combo = (c.now - s.comboAt <= 40 ? s.combo : 0) + 1; s.comboAt = c.now;   // events/melee.js counts hits in a row the same way
        };
        cut(sure, 0.4, 1.3);   // sure: it counts even right after your own swing (engine/hits.js)
        ctx.later(11, () => cut(sure, -0.4, 1.5));   // 11 ticks: the game's protection is over, so the mob flashes red a second time
        return ctx.hitEntity(e);
      },
    },
  },
};
