// Runebound Bard: one chord, as loud as it goes.
export default {
  id: "power_chord",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Power Chord",
  description: "Hit one chord as loud as it goes. The blast rolls out in front of you and throws mobs into the air.",
  level: 13,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:gunpowder"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Mobs up to 8 blocks in front of you take 3 hearts and are thrown up.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(8), f = ctx.flatDir;
        ctx.sound("note.guitar", me, { volume: 1, pitch: 0.5 }); ctx.sound("note.guitar", me, { volume: 1, pitch: 0.75 }); ctx.sound("note.banjo", me, { volume: 0.8, pitch: 0.5 });
        ctx.sound("random.explode", me, { volume: 0.4, pitch: 1.7 });
        ctx.shake(0.12, 0.2);
        for (let k = 1; k <= 6; k++) ctx.later(k, () => { const d = k * r / 6; for (let a = -40; a <= 40; a += 10) ctx.glow(v.up(v.add(me, v.scale(v.rotY(f, a), d)), 0.6 + (k % 2) * 0.5), k % 2 ? "arcane" : "fire", { size: 0.24, life: 0.3 }); });   // rows of sound that roll out
        let first;
        for (const e of ctx.inFront(r, 0.64)) { ctx.apply(e, { damage: 6, up: 0.6, knock: 0.4 }, v.sub(e.location, me), "arcane"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
