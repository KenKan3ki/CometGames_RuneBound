// Runebound Bard: a short tune that puts the heart back in you.
export default {
  id: "ballad_courage",
  type: "spell",
  kind: "hybrid",
  cls: "bard",
  only: "instrument",
  shapes: ["aid"], does: ["lasts", "radius"],   // which runes work on it (engine/runes.js)
  name: "Ballad of Courage",
  description: "A short, brave tune. You and your party near you shake off what makes you weak, and stand a little stronger.",
  level: 18,
  cost: 20,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:gold_nugget", "minecraft:gold_nugget"],
  stats: [{ icon: "heal", value: "2 hearts", caption: "shield" }, { icon: "time", value: "20 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Weakness, Slowness, Blindness and Darkness end for you and your party within 8 blocks, and each of you gets 2 extra hearts (Absorption I) for 20 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        [0, 3, 6, 10].forEach((t, k) => ctx.later(t + 1, () => { ctx.sound("note.trumpet", ctx.player.location, { volume: 0.9, pitch: [0.75, 1, 1.25, 1.5][k] }); ctx.wave(v.up(ctx.player.location, 0.3 + k * 0.4), "gold", { radius: 0.5 + k * 0.4, count: 20, speed: 3, size: 0.16, life: 0.45 }); }));
        for (const p of ctx.playersNear(me, ctx.area(8))) {
          for (const id of ["weakness", "slowness", "blindness", "darkness", "nausea"]) { try { if (p.getEffect(id)) p.removeEffect(id); } catch { /* unknown */ } }
          ctx.shield(p, 1, 20);
          ctx.rise(p.location, "gold", { count: 14, radius: 0.6, size: 0.15, life: 1, color: [1, 0.45, 0.25] });
        }
        return { point: v.up(me, 1) };
      },
    },
  },
};
