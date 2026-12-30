// Runebound Bard: soft, louder, LOUDEST.
export default {
  id: "crescendo",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["linger", "pull"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Crescendo",
  description: "Three waves of sound roll out from you, and each one is louder than the last.",
  level: 38,
  cost: 45,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:gold_nugget", "minecraft:gunpowder"],
  stats: [{ icon: "damage", value: "9 hearts", caption: "in all" }, { icon: "damage", value: "3", caption: "waves" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Mobs within 8 blocks of you take 3 waves: 2 hearts, then 3 hearts, then 4 hearts, 9 hearts in all, a little more than half a second apart. The last wave pushes them back.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(8), sure = ctx.sure(), l = ctx.landLater(), looks = [[0.75, 0.55, 1], [1, 0.8, 0.3], [1, 0.25, 0.2]];
        for (let k = 0; k < 3; k++) ctx.later(k * 12, () => {
          const me = ctx.here;
          for (let j = 0; j <= k; j++) ctx.wave(v.up(me, 0.3 + j * 0.6), "arcane", { radius: 0.5, count: 26 + k * 8, speed: r * 2, size: 0.16 + k * 0.05, life: 0.45, color: looks[k] });
          ctx.sound("note.trumpet", me, { volume: 0.6 + k * 0.2, pitch: [0.75, 1, 1.5][k] }); ctx.sound("note.bd", me, { volume: 1, pitch: 1 - k * 0.2 });
          if (k === 2) { ctx.sound("random.explode", me, { volume: 0.4, pitch: 1.5 }); ctx.shake(0.2, 0.25); }
          for (const e of ctx.mobsNear(me, r)) { sure.with({ chained: k < 2 }).apply(e, { damage: 4 + k * 2, knock: k === 2 ? 1 : 0, up: k === 2 ? 0.25 : 0 }, v.sub(e.location, me), "arcane"); l.land(ctx.hitEntity(e)); }
          if (k === 2) l.done();
        });
        return l.promise;
      },
    },
  },
};
