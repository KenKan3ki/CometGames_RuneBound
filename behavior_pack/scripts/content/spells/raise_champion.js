// Runebound Necromancer: your last kill, but bigger.
export default {
  id: "raise_champion",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["summon"], does: ["target"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Raise Champion",
  description: "Raise the last mob you killed as a champion: bigger, tougher and stronger than any other risen.",
  level: 27,
  cost: 6,
  canCast: (ctx) => (ctx.lastKill() ? undefined : ctx.pressed ? "Kill a mob first" : "~no kill to raise"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:gold_ingot", "minecraft:rotten_flesh"],
  stats: [{ icon: "damage", value: "double", caption: "health, hits" }, { icon: "damage", value: "2", caption: "places" }, { icon: "time", value: "10 sec", caption: "after a kill" }, { icon: "reach", value: "16 blocks", caption: "from you" }],
  risen: 2,   // double
  tools: {
    scythe: {
      text: "Works on a mob you or your risen killed in the last 10 seconds, within 16 blocks. The champion has double health and deals double damage. It stays a minute like the others and takes 2 of their places.",
      cast(ctx) {
        const { v } = ctx, d = ctx.lastKill();
        if (!d) return undefined;
        const e = ctx.champion(ctx.formOf(d.typeId), d.loc);
        if (!e) return undefined;
        ctx.useDeath(d);
        for (let k = 0; k < 4; k++) ctx.later(k * 3, () => ctx.wave(v.up(d.loc, 0.1 + k * 0.5), k % 2 ? "gold" : "shadow", { radius: 1.3 - k * 0.15, count: 26, speed: 0.4, size: 0.2, life: 0.6 }));
        ctx.later(12, () => { if (e.isValid) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.glow(v.add(e.location, { x: Math.cos(a) * 0.4, y: ctx.headOf(e) + (k % 2 ? 0.35 : 0.15), z: Math.sin(a) * 0.4 }), "gold", { size: 0.17, life: 1.6 }); } });   // a crown
        ctx.debris(v.up(d.loc, 0.1), "earth", { count: 24, speed: 5, size: 0.11 });
        ctx.smoke(v.up(d.loc, 0.4), "shadow", { count: 18, speed: 1.4, size: 0.36, radius: 0.8, color: [0.2, 0.14, 0.28] });
        ctx.sound("mob.zombie.unfect", d.loc, { volume: 1, pitch: 0.5 });
        ctx.sound("mob.wither.spawn", d.loc, { volume: 0.25, pitch: 1.4 });
        ctx.shake(0.15, 0.3);
        return { point: v.up(d.loc, 1) };
      },
    },
  },
};
