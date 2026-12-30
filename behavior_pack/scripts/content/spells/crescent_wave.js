// Runebound Fighter: your swing sends out a blade of air.
export default {
  id: "crescent_wave",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce", "ricochet", "homing"],   // which runes work on it (engine/runes.js)
  name: "Crescent Wave",
  description: "Swing so fast that the air itself cuts. The blade of air flies straight on, through every mob in its way.",
  level: 21,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:feather", "minecraft:string", "minecraft:string"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "area", value: "3 blocks", caption: "wide" }, { icon: "reach", value: "12 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "It flies 12 blocks and is 3 blocks wide. Every mob it passes takes about 3 hearts.",
      cast(ctx) {
        const { v } = ctx, from = ctx.fromImpact ? ctx.origin : v.up(ctx.player.location, 1.1), dir = ctx.fromImpact ? ctx.flatDir : v.norm(ctx.aimed(ctx.reach(12))), side = v.rotY(v.flat(dir), 90), far = Math.min(ctx.reach(12), ctx.wall(ctx.reach(12), from, dir)?.dist ?? 99), l = ctx.landLater(), met = new Set();
        const pale = [0.75, 0.9, 1];
        ctx.slash("steel", "cleave", 3.4);
        ctx.sound("item.spear.attack_miss", from, { volume: 1, pitch: 0.7 });
        ctx.sound("item.trident.riptide_1", from, { volume: 0.5, pitch: 1.6 });
        const steps = Math.max(1, Math.ceil(far / 1.1));
        for (let t = 1; t <= steps; t++) ctx.later(t, () => {
          const at = v.add(from, v.scale(dir, Math.min(far, t * 1.1)));
          for (let k = -4; k <= 4; k++) { const a = k / 4; ctx.glow(v.add(v.add(at, v.scale(side, a * 1.5)), v.scale(dir, -a * a * 0.9)), "steel", { size: 0.34 - Math.abs(a) * 0.16, life: 0.22, color: pale }); }   // a crescent, its points swept back
          for (const e of ctx.mobsNear(v.up(at, -0.9), 1.9)) {
            if (met.has(e.id)) continue;
            met.add(e.id);
            ctx.apply(e, { damage: 4.8, knock: 0.3 }, dir, "steel");
            if (met.size === 1) ctx.forkFrom(e, dir, 4.8, "steel");
            ctx.burst(v.up(e.location, 1.1), "steel", { count: 9, speed: 3.5, size: 0.14, color: pale });
            ctx.sound("game.player.attack.strong", e.location, { volume: 0.5, pitch: 1.3 });
            l.land(ctx.hitEntity(e));
          }
          if (t === steps) l.done();
        });
        return l.promise;
      },
    },
  },
};
