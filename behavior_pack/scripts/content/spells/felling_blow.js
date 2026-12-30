// Runebound Barbarian: timber.
export default {
  id: "felling_blow",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  subText: ["does half the damage", "finishes a mob with less than 15% of its health left"],
  name: "Felling Blow",
  description: "Swing your axe as if the mob was a tree. One that's already leaning goes down.",
  level: 31,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:oak_log"],
  stats: [{ icon: "damage", value: "4.5 hearts", caption: "damage" }, { icon: "damage", value: "dies", caption: "under 30%" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The mob you look at, up to 4 blocks away, takes 4.5 hearts. If it has less than 30% of its health left, it dies at once. Bosses and players only take the hit.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const fell = !ctx.isBoss(e) && e.typeId !== "minecraft:player" && ctx.healthShare(e) < (ctx.mod.sub ? 0.15 : 0.3), at = v.up(e.location, 0.8);
        ctx.slash("steel", "cleave", 4);
        ctx.debris(at, "earth", { count: 16, speed: 5, size: 0.1, color: [0.62, 0.42, 0.22] });   // chips fly
        ctx.sound("dig.wood", at, { volume: 1, pitch: 0.6 }); ctx.sound("game.player.attack.strong", at, { volume: 1, pitch: 0.6 });
        if (fell) { ctx.later(3, () => ctx.wave(v.up(e.isValid ? e.location : at, 0.1), "earth", { radius: 0.5, count: 26, speed: 4, size: 0.2, life: 0.4 })); ctx.shake(0.2, 0.25); ctx.notify("§6Timber!", 25); ctx.slay(e); }
        else ctx.apply(e, { damage: 9, knock: 0.5 }, ctx.flatDir, "steel");
        return ctx.hitEntity(e);
      },
    },
  },
};
