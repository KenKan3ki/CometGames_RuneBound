// Runebound Mage: a hit that throws shards at the mobs around.
export default {
  id: "shard_burst",
  type: "spell",
  kind: "strike",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["catalyst"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Shard Burst",
  description: "Your hit breaks a crystal of arcane glass, and its shards fly at the mobs around.",
  level: 5,
  charge: 6,
  icon: { art16: true, glyph: [], colors: ["#9a5ae0", "#efe0ff"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:amethyst_shard", "minecraft:glass"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each" }, { icon: "area", value: "4 blocks", caption: "around it" }],
  tools: {
    wand: {
      text: "The mob you hit takes 1.5 more hearts, and shards fly at up to 3 mobs within 4 blocks of it for 1.5 hearts each.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1), r = ctx.area(4);
        ctx.apply(e, { damage: 3 }, ctx.flatDir, "arcane");
        ctx.shard(at, "arcane", { count: 16, speed: 5, size: 0.13 });
        ctx.wave(at, "arcane", { radius: 0.2, count: 16, speed: 4, size: 0.15, life: 0.35 });
        ctx.sound("random.glass", at, { volume: 0.9, pitch: 1.3 });
        const near = ctx.mobsNear(e.location, r).filter((o) => o.id !== e.id).sort((a, b) => v.dist(a.location, e.location) - v.dist(b.location, e.location)).slice(0, 3);
        for (const o of near) {
          ctx.streak(at, v.up(o.location, 1), "arcane", { step: 0.3, size: 0.12 });
          ctx.later(3, () => { if (o.isValid) ctx.apply(o, { damage: 3, knock: 0.15 }, v.sub(o.location, e.isValid ? e.location : at), "arcane"); });
        }
        return ctx.hitEntity(e);
      },
    },
  },
};
