// Runebound Bard, a big skill for any trigger (0.24.1: it used to go only on Hold). Spends all your Inspiration.
export default {
  id: "finale",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["area", "aid"], does: ["damage", "heal", "hits", "radius", "lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  sub: { lastMult: 0.5 }, subText: ["does half as much with the Inspiration you have", "uses up half of it"],
  element: "holy",
  name: "Finale",
  description: "Ends all your songs with one huge chord. It uses all your Inspiration (at least 30), and the more you spend, the stronger it is. Good on Hold right-click.",
  level: 8,
  cost: 0,
  spendsAll: 30,   // it takes the whole bar, 30 at least; a rune costs its share of 30 first
  costText: "All Inspiration (30+)",   // 0.15.1: shown in place of the cost
  icon: { art16: true, glyph: [], colors: ["#f0c040", "#fff8d0"] },
  recipe: ["minecraft:paper", "minecraft:note_block", "minecraft:goat_horn", "minecraft:gold_ingot"],
  stats: [{ icon: "damage", value: "1 heart", caption: "per 10" }, { icon: "heal", value: "0.5 heart", caption: "per 10" }, { icon: "area", value: "8 blocks", caption: "area" }, { icon: "time", value: "8 sec", caption: "lasts" }],
  tools: {
    instrument: {
      text: "For every 10 Inspiration spent, your party within 10 blocks heals half a heart and mobs within 8 blocks take 1 heart. Your party also gets Strength II and Speed II for 8 seconds.",
      cast(ctx) {
        const spent = ctx.spendAllInspiration(ctx.mod.sub ? 15 : 30);
        if (!spent) return undefined;
        const { v } = ctx, me = ctx.here, tens = spent / 10;
        ctx.sound("note.pling", me, { volume: 1, pitch: 0.6 });
        ctx.sound("random.levelup", me, { volume: 1, pitch: 0.9 });
        for (let k = 0; k < 3; k++) ctx.later(k * 3, () => ctx.wave(v.up(me, 0.3 + k * 0.5), "holy", { radius: 0.5, count: 40, speed: 9, size: 0.18, life: 0.6 }));
        ctx.shake(0.2, 0.4);
        for (const p of ctx.party(10)) {
          ctx.heal(p, tens);
          ctx.effect(p, "strength", 160, 1);
          ctx.effect(p, "speed", 160, 1);
        }
        for (const e of ctx.mobsNear(me, ctx.area(8))) {
          ctx.apply(e, { damage: 2 * tens, knock: 1, up: 0.4 }, v.sub(e.location, me), "holy");
        }
        return { point: v.up(me, 1) };
      },
    },
  },
};
