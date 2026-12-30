// Runebound Fighter: a launcher. Swaps in for Lunge on Right-click.
export default {
  id: "rising_slash",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Rising Slash",
  description: "An upward cut that throws a mob into the air, so you can keep hitting it. Good on Right-click, in place of Lunge.",
  level: 6,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 1,
  icon: { glyph: ["......#.", ".....#+.", "....#+..", "...#+...", "..#+....", ".#+.....", "#+......", "+......."], colors: ["#5c7cfa", "#edf2ff"] },
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:iron_ingot"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob in front of you (up to 4 blocks away) takes 2.5 hearts and flies up into the air.",
      cast(ctx) {
        const { v } = ctx;
        const e = ctx.nearestInFront(4 * (ctx.mod.rangeMult ?? 1), 0.5);
        ctx.slash("steel", "rising", 3);
        ctx.sound("item.spear.attack_miss", ctx.player.location, { volume: 0.8, pitch: 1.3 });
        if (!e) return undefined;
        ctx.apply(e, { damage: 4, knock: 0.1, up: 0.95 }, ctx.flatDir, "steel");
        ctx.burst(v.up(e.location, 0.5), "steel", { count: 10, speed: 3, size: 0.12, gravity: 3 });
        return ctx.hitEntity(e);
      },
    },
  },
};
