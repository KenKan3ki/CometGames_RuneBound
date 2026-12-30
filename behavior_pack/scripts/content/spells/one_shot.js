// Runebound Ranger: you only need the one.
export default {
  id: "one_shot",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["twin", "pierce", "ricochet", "split"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  name: "One Shot",
  description: "Hold your breath and shoot the bolt you've been keeping. It goes through every mob in its way and only a wall stops it. Made for the crossbow.",
  level: 47,
  cost: 50,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:iron_ingot", "minecraft:diamond"],
  stats: [{ icon: "damage", value: "10 hearts", caption: "damage" }, { icon: "reach", value: "48 blocks", caption: "reach" }],
  tools: {
    bow: {
      text: "An extra bolt that's there at once. Every mob in a straight line of 48 blocks takes 10 hearts.",
      cast(ctx) {
        const { v } = ctx, mob = ctx.event?.mob, c = mob?.isValid ? ctx.with({ dir: v.norm(v.sub(v.up(mob.location, 1), ctx.origin)) }) : ctx, red = [1, 0.35, 0.25];
        ctx.sound("crossbow.shoot", ctx.center, { volume: 1, pitch: 0.5 }); ctx.sound("random.explode", ctx.center, { volume: 0.5, pitch: 1.7 });
        const hit = c.line({ reach: 48, radius: 1.1, solid: true, element: "steel", hits: { damage: 20, knock: 0.8, up: 0.15 }, draw(from, to) {
          ctx.streak(from, to, "steel", { step: 0.45, size: 0.24, life: 0.45 });
          const n = Math.min(5, Math.floor(v.dist(from, to) / 5)), d = v.norm(v.sub(to, from));
          for (let k = 1; k <= n; k++) ctx.wave(v.add(from, v.scale(d, k * 4)), "wind", { radius: 0.3, count: 14, speed: 2.4, size: 0.16, life: 0.4 });
          ctx.burst(to, "steel", { count: 14, speed: 4, size: 0.16 });
        } });
        for (const e of hit) { ctx.burst(v.up(e.location, 1), "fire", { count: 16, speed: 5, size: 0.17, color: red }); ctx.sound("item.trident.hit", e.location, { volume: 1, pitch: 0.7 }); }
        ctx.push(ctx.player, v.scale(ctx.flatDir, -0.55), 0.12); ctx.shake(0.2, 0.2);   // it kicks
        if (hit.length > 1) ctx.notify(`§6One shot, ${hit.length} mobs`, 35);
        return ctx.hitEntity(hit[0]);
      },
    },
  },
};
