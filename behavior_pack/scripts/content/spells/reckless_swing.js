// Runebound Barbarian: a huge hit that you feel too.
export default {
  id: "reckless_swing",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Reckless Swing",
  description: "Swing with everything you have and don't mind what it does to you.",
  level: 15,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#63352c"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:redstone", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "damage" }, { icon: "heal", value: "1 heart", caption: "cost" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The mob in front of you, up to 4 blocks away, takes 5 hearts. You lose 1 heart, but never your last one.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        ctx.payHealth(2);
        ctx.slash("steel", "cleave", 5);
        ctx.slash("fire", "diagonal", 4);
        ctx.sound("game.player.attack.strong", me, { volume: 1, pitch: 0.5 });
        ctx.sound("mob.ravager.bite", me, { volume: 0.6, pitch: 0.8 });
        ctx.burst(v.up(me, 1), "fire", { count: 10, speed: 2.5, size: 0.11, color: [0.8, 0.06, 0.06] });
        ctx.burst(v.up(e.location, 1.1), "steel", { count: 18, speed: 5, size: 0.17 });
        ctx.shake(0.25, 0.2);
        ctx.apply(e, { damage: 10, knock: 0.6, up: 0.1 }, ctx.flatDir, "steel");
        return ctx.hitEntity(e);
      },
    },
  },
};
