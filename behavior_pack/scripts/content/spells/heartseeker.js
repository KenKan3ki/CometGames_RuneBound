// Runebound Ranger: the farther, the better.
export default {
  id: "heartseeker",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  name: "Heartseeker",
  description: "Shoot an extra arrow with all your care behind it. The longer it flies, the harder it lands.",
  level: 33,
  cost: 40,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:redstone", "minecraft:feather"],
  stats: [{ icon: "damage", value: "+3 hearts", caption: "more" }, { icon: "damage", value: "+4 hearts", caption: "from afar" }],
  tools: {
    bow: {
      text: "An extra arrow that hits like a normal one and deals 3 hearts more, plus 1 heart for every 8 blocks it flew, up to 4 hearts.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), dir = ctx.dir, from = { ...ctx.origin };
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.7 }); ctx.sound("mob.warden.heartbeat", ctx.center, { volume: 0.7, pitch: 1.4 });
        const e = ctx.shootArrow({ dir, speed: 3.6, applies: true, full: 7.2,
          onMob(m) {
            const more = Math.min(4, Math.floor(v.dist(m.location, from) / 8)), at = v.up(m.location, 1.1);
            ctx.sure().apply(m, { damage: 6 + more * 2, knock: 0.4 }, dir, "steel");
            for (const s of [-1, 1]) for (let k = 0; k < 5; k++) ctx.glow(v.add(at, { x: s * (0.08 + Math.sin(k * 0.7) * 0.32), y: 0.35 - k * 0.16, z: 0 }), "fire", { size: 0.16, life: 0.6, color: [0.95, 0.12, 0.2] });   // a heart
            ctx.sound("random.orb", at, { volume: 0.6, pitch: 0.6 });
            if (more) ctx.notify(`§cHeartseeker: §7+${Math.round(more * (ctx.grow ?? 1))} hearts for the distance`, 30);
            l.land(ctx.hitEntity(m));
          },
          onBlock() { l.done(); } });
        for (let t = 1; t < 16; t++) ctx.later(t, () => { if (e?.isValid) ctx.glow(e.location, "fire", { size: 0.18, life: 0.4, color: [0.95, 0.12, 0.2] }); });
        ctx.later(60, () => l.done());
        return l.promise;
      },
    },
  },
};
