// Runebound Barbarian: one falls, and the others know.
export default {
  id: "trophy_roar",
  type: "spell",
  cls: "barbarian",
  only: "axe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["hits", "radius", "lasts"],   // which runes work on it (engine/runes.js)
  name: "Trophy Roar",
  description: "Roar over the body of what you just killed. The mobs near you lose their courage. Made for armor, on Kill a mob. On an axe, use it right after a kill.",
  level: 24,
  cost: 20,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:bone", "minecraft:redstone"],
  stats: [{ icon: "time", value: "4 sec", caption: "slow, weak" }, { icon: "area", value: "6 blocks", caption: "area" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    axe: {
      text: "Mobs within 6 blocks get Slowness II and Weakness for 4 seconds. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill();
        if (!kill) return undefined;
        ctx.useKill();
        const me = ctx.here, r = ctx.area(6);
        for (let k = 0; k < 3; k++) ctx.later(k * 3, () => ctx.wave(v.up(me, 1.3), "fire", { radius: 0.5 + k * 0.3, count: 30, speed: r * 1.8, size: 0.18, life: 0.45, color: [0.95, 0.35, 0.2] }));
        ctx.debris(v.up(kill.loc, 0.4), "earth", { count: 14, speed: 4, size: 0.09, color: [0.93, 0.9, 0.78] });   // the trophy
        ctx.sound("mob.ravager.roar", me, { volume: 1, pitch: 0.7 });
        ctx.shake(0.12, 0.3);
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { knock: 0.15, effects: [["slowness", 80, 1], ["weakness", 80, 0]] }, v.sub(e.location, me), "steel"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
