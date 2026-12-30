// Runebound Vanguard: bigger than all of this.
export default {
  id: "colossus",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Colossus",
  description: "For a moment you're as big as you feel. Hits hardly reach you, and yours go right through.",
  level: 47,
  cost: 60,
  canCast: (ctx) => (ctx.pressed || !ctx.running("colossus") ? undefined : "~still a giant"),
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:iron_block", "minecraft:golden_apple"],
  stats: [{ icon: "heal", value: "10 hearts", caption: "extra" }, { icon: "damage", value: "II", caption: "strength" }, { icon: "time", value: "12 sec", caption: "lasts" }],
  tools: {
    mace: {
      text: "For 12 seconds you have 10 extra hearts and Strength II.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(240), stone = [0.62, 0.64, 0.7];
        ctx.effect(p, "absorption", 240, 4); ctx.effect(p, "strength", 240, 1);
        const shape = [[0, 4.1], [-0.35, 4.1], [0.35, 4.1], [0, 4.45], [-0.8, 3.4], [-0.4, 3.4], [0, 3.4], [0.4, 3.4], [0.8, 3.4], [-1.25, 3.2], [1.25, 3.2], [-1.4, 2.6], [1.4, 2.6], [-1.45, 2], [1.45, 2], [-0.6, 2.7], [0, 2.7], [0.6, 2.7], [-0.45, 2], [0.45, 2], [-0.5, 1.2], [0.5, 1.2], [-0.55, 0.4], [0.55, 0.4]];
        ctx.during("colossus", end, 8, (k) => {   // a giant that stands behind you and moves with you
          const d = v.flat(p.getViewDirection()), side = v.rotY(d, 90), back = v.add(p.location, v.scale(d, -0.9)), fade = k * 8 > end - 40 ? 0.55 : 1;
          for (const [x, y] of shape) ctx.glow(v.add(v.up(back, y), v.scale(side, x)), "steel", { size: 0.42 * fade, life: 0.45, color: stone });
          for (const x of [-0.16, 0.16]) ctx.glow(v.add(v.add(v.up(back, 4.2), v.scale(side, x)), v.scale(d, 0.25)), "gold", { size: 0.16, life: 0.45 });
        });
        ctx.wave(v.up(p.location, 0.15), "earth", { radius: 0.5, count: 40, speed: 7, size: 0.26, life: 0.5 }); ctx.debris(v.up(p.location, 0.2), "earth", { count: 22, speed: 6, size: 0.12 });
        ctx.sound("mob.irongolem.repair", p.location, { volume: 1, pitch: 0.4 }); ctx.sound("mob.warden.roar", p.location, { volume: 0.5, pitch: 0.7 });
        ctx.shake(0.25, 0.5);
        ctx.notify("§6Colossus", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
