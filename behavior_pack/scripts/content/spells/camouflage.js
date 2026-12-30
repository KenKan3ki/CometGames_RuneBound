// Runebound Ranger: leaves, and nobody there.
export default {
  id: "camouflage",
  type: "spell",
  cls: "ranger",
  only: "bow",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Camouflage",
  description: "Melt into the leaves when things go wrong, and slip away. Made for armor, on Low health.",
  level: 27,
  cost: 20,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#55a036", "#63352c"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:leather", "minecraft:vine"],
  stats: [{ icon: "time", value: "5 sec", caption: "hidden" }, { icon: "time", value: "2 sec", caption: "blinded" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    bow: {
      text: "You're invisible and get Speed II for 5 seconds. Mobs within 8 blocks lose sight of you for 2 seconds. Set off by a hit or an arrow, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = { ...p.location };
        ctx.effect(p, "invisibility", 100, 0);
        ctx.effect(p, "speed", 100, 1);
        for (const e of ctx.mobsNear(me, 8)) ctx.effect(e, "blindness", 40, 0);
        for (let k = 0; k < 4; k++) ctx.later(k * 2, () => ctx.burst(v.up(me, 0.4 + k * 0.45), "nature", { count: 12, speed: 2, size: 0.2, life: 1, gravity: -3, shape: "leaf" }));
        ctx.smoke(v.up(me, 0.6), "nature", { count: 8, speed: 0.8, size: 0.3, radius: 0.5, color: [0.35, 0.5, 0.25] });
        ctx.sound("dig.grass", me, { volume: 1, pitch: 0.8 });
        ctx.sound("block.sweet_berry_bush.pick", me, { volume: 1, pitch: 0.8 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
