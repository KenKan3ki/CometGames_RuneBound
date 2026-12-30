// Runebound Rogue: two slashes in an X.
export default {
  id: "crossing_blades",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Crossing Blades",
  description: "Two wide slashes that cross in front of you. The more mobs they catch, the more combo points you get.",
  level: 21,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#eef1f3", "#3f434b"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:string", "minecraft:string"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "damage", value: "3 points", caption: "at most" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    dagger: {
      text: "Mobs up to 4 blocks in front of you take 2 hearts. You get 1 combo point for each mob, 3 points at most.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(4);
        ctx.slash("steel", "x", r);
        ctx.sound("item.spear.attack_miss", me, { volume: 0.9, pitch: 1.5 });
        ctx.later(3, () => ctx.sound("item.spear.attack_miss", me, { volume: 0.9, pitch: 1.8 }));
        let first, n = 0;
        for (const e of ctx.inFront(r, 0.3)) { ctx.apply(e, { damage: 4, knock: 0.15 }, v.sub(e.location, me), "steel"); ctx.burst(v.up(e.location, 1.1), "steel", { count: 8, speed: 3.5, size: 0.13 }); first ??= e; n++; }
        if (n) ctx.addCombo(Math.min(3, n));
        return ctx.hitEntity(first);
      },
    },
  },
};
