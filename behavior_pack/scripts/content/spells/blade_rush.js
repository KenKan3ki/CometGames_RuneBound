// Runebound Fighter: a run through a whole line of mobs.
export default {
  id: "blade_rush",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["move", "strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Blade Rush",
  description: "Dash forward with your sword out and cut every mob you run past.",
  level: 15,
  cost: 2,
  twinDelay: 16,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#a4d2f8"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:feather", "minecraft:feather"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "You dash about 8 blocks. Every mob on the way takes about 2.5 hearts and is shoved aside.",
      cast(ctx) {
        const { v } = ctx, dir = ctx.flatDir, sure = ctx.sure();
        ctx.sound("item.trident.riptide_1", ctx.player.location, { volume: 0.6, pitch: 1.5 });
        for (let t = 0; t < 8; t++) ctx.later(t + 1, () => { const at = ctx.player.location, side = v.rotY(dir, 90); ctx.streak(v.add(v.up(at, 1), side), v.add(v.up(at, 1), v.scale(side, -1)), "steel", { step: 0.25, size: 0.14, life: 0.25 }); });
        return ctx.dash(8, (e) => {
          const d = v.sub(e.location, ctx.player.location), right = v.rotY(dir, 90), side = d.x * right.x + d.z * right.z >= 0 ? right : v.scale(right, -1);
          sure.apply(e, { damage: 4, knock: 0.5, up: 0.12 }, side, "steel");
          ctx.sound("item.spear.attack_miss", e.location, { volume: 0.8, pitch: 1.4 });
          ctx.burst(v.up(e.location, 1.1), "steel", { count: 10, speed: 3.5, size: 0.14 });
        }, dir);
      },
    },
  },
};
