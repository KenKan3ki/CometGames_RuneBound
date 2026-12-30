// Runebound Vanguard: an upward swing that sends mobs flying.
export default {
  id: "upheaval",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Upheaval",
  description: "Swing your mace up from the ground and send the mobs in front of you flying. They hurt themselves again when they come down.",
  level: 12,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:feather"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "reach", value: "3 blocks", caption: "up" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Mobs up to 4 blocks in front of you take 2 hearts and are thrown about 3 blocks high.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(4);
        ctx.slash("steel", "rising", r);
        for (let k = 1; k <= 3; k++) ctx.later(k, () => { const at = v.add(me, v.scale(ctx.flatDir, k * r / 3.4)); ctx.debris(v.up(at, 0.1), "earth", { count: 10, speed: 6, size: 0.1 }); ctx.smoke(v.up(at, 0.2), "earth", { count: 3, speed: 2, size: 0.24, color: [0.6, 0.52, 0.43] }); });
        ctx.sound("mace.smash_air", me, { volume: 1, pitch: 0.8 });
        ctx.sound("mob.irongolem.throw", me, { volume: 0.8, pitch: 0.8 });
        ctx.shake(0.12, 0.2);
        let first;
        for (const e of ctx.inFront(r, 0.2)) { ctx.apply(e, { damage: 4, up: 0.85, knock: 0.1 }, v.sub(e.location, me), "steel"); first ??= e; }
        return ctx.hitEntity(first);
      },
    },
  },
};
