// Runebound Ranger (basic skill): an overdrawn arrow that flies faster and hits harder.
export default {
  id: "power_shot",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  name: "Power Shot",
  description: "Fire a second arrow next to your normal shot. It flies much faster, so it hits harder.",
  level: 1,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#f1f4f6"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:arrow"],
  stats: [{ icon: "damage", value: "+50%", caption: "speed" }],
  tools: {
    bow: {
      text: "Shoots an extra arrow 50% faster than a full bow shot, next to your normal arrow. A faster arrow deals more damage.",
      cast(ctx) {
        const l = ctx.landLater(), dir = ctx.dir;
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.6 });
        ctx.sound("item.trident.throw", ctx.center, { volume: 0.6, pitch: 1.3 });
        ctx.shootArrow({ dir, speed: 4.5, applies: true, full: 9,   // full: it counts next to your normal arrow (arrows.js)
          onMob(e) { ctx.with({ mod: { ...ctx.mod, sure: true } }).apply(e, { damage: 4, knock: 1.2 }, dir, "steel"); ctx.glow(ctx.v.up(e.location, 1), "steel", { size: 0.3, life: 0.3 }); l.land(ctx.hitEntity(e)); },
          onBlock() { l.done(); } });
        ctx.later(60, () => l.done());
        return l.promise;
      },
    },
  },
};
