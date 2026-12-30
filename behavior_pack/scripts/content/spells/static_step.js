// Runebound Mage: lightning runs out of your boots when you land.
export default {
  id: "static_step",
  type: "spell",
  cls: "mage",
  only: "wand",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "storm",
  name: "Static Step",
  description: "You land in a crackle of lightning that zaps the mobs around your feet. Wet mobs are Shocked. Made for armor, on Land.",
  level: 12,
  cost: 6,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:copper_ingot", "minecraft:leather"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    wand: {
      text: "Mobs within 3 blocks of you take 2 hearts. On armor it goes off when you land from a fall of 3 blocks or more. On a weapon, it goes off where you stand.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(3);
        ctx.wave(v.up(me, 0.15), "storm", { radius: 0.4, count: 30, speed: r * 2.2, size: 0.18, life: 0.4 });
        for (let k = 0; k < 5; k++) ctx.later(k % 3, () => { const a = (k / 5) * Math.PI * 2 + Math.random(); ctx.zap(v.up(me, 0.3), v.add(me, { x: Math.cos(a) * r * 0.9, y: 0.2, z: Math.sin(a) * r * 0.9 })); });
        ctx.sound("random.fizz", me, { volume: 0.5, pitch: 1.9 });
        ctx.sound("item.trident.thunder", me, { volume: 0.25, pitch: 1.8 });
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.zap(v.up(me, 0.4), v.up(e.location, 0.9)); ctx.apply(e, { damage: 4, knock: 0.2 }, v.sub(e.location, me), "storm"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
