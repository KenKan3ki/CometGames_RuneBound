// Runebound Barbarian: a roar that weakens mobs and strengthens you and the players near you.
export default {
  id: "war_cry",
  type: "spell",
  kind: "hybrid",
  cls: "barbarian",
  only: "axe",
  shapes: ["area", "aid"], does: ["hits", "radius", "lasts"], noRunes: ["pull", "force"],   // which runes work on it (engine/runes.js)
  name: "War Cry",
  description: "A loud roar. Mobs near you get weaker and are pulled toward you, and you and your party near you get stronger.",
  level: 6,
  cost: 25,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#c9b48a"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:leather"],
  stats: [{ icon: "time", value: "8 sec", caption: "strength" }, { icon: "time", value: "6 sec", caption: "weakened" }, { icon: "area", value: "7 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "Mobs within 7 blocks get Weakness for 6 seconds and are pulled toward you. You and your party within 7 blocks get Strength I for 8 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(7);
        ctx.sound("mob.ravager.roar", me, { volume: 1, pitch: 0.9 });
        for (let k = 0; k < 3; k++) ctx.later(k * 3, () => ctx.wave(v.up(me, 1), "fire", { radius: 0.6 + k, count: 28, speed: 6, size: 0.15, life: 0.45, color: [0.85, 0.2, 0.1] }));
        ctx.shake(0.12, 0.3);
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.apply(e, { effects: [["weakness", 120, 0]], pull: 6 }, v.sub(me, e.location), "steel");
          first ??= e;
        }
        for (const p of [ctx.player, ...ctx.playersNear(me, r)]) ctx.effect(p, "strength", 160, 0);
        return ctx.hitEntity(first);
      },
    },
  },
};
