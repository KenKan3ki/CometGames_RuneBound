// Runebound Vanguard: hit me that hard again, I dare you.
export default {
  id: "vengeful_roar",
  type: "spell",
  cls: "vanguard",
  only: "mace",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["hits", "radius", "lasts"],   // which runes work on it (engine/runes.js)
  name: "Vengeful Roar",
  description: "A hard hit makes you roar so loud that mobs are thrown back and lose their strength. Made for armor, on Get hurt.",
  level: 35,
  cost: 35,
  canCast: (ctx) => ((ctx.lastBlow()?.damage ?? 0) >= 6 ? undefined : ctx.pressed ? "Only right after a hit of 3 hearts or more" : "~not a hard hit"),
  icon: { art16: true, glyph: [], colors: ["#1e4f96", "#a4d2f8"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:goat_horn"],
  stats: [{ icon: "time", value: "5 sec", caption: "weak" }, { icon: "area", value: "6 blocks", caption: "area" }, { icon: "damage", value: "3 hearts", caption: "needed" }],
  tools: {
    mace: {
      text: "Needs a hit on you of 3 hearts or more, within the last 3 seconds. Mobs within 6 blocks are pushed away and get Weakness II for 5 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(6);
        for (let k = 0; k < 4; k++) ctx.later(k * 2, () => ctx.wave(v.up(me, 1.4), "storm", { radius: 0.4 + k * 0.3, count: 34, speed: r * 1.9, size: 0.2, life: 0.4, color: [0.4, 0.62, 1] }));
        ctx.sound("mob.ravager.roar", me, { volume: 1, pitch: 0.9 }); ctx.sound("item.shield.block", me, { volume: 1, pitch: 0.6 });
        ctx.shake(0.22, 0.35);
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { knock: 1.2, up: 0.3, effects: [["weakness", 100, 1]] }, v.sub(e.location, me), "steel"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
