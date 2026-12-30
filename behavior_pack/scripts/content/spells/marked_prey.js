// Runebound Ranger: pick one mob for you and your pets.
export default {
  id: "marked_prey",
  type: "spell",
  cls: "ranger",
  only: "bow",
  shapes: ["strike"], does: ["hits"], noRunes: ["mark", "pet_signal"],   // which runes work on it (engine/runes.js)
  name: "Marked Prey",
  description: "Mark a mob as your prey. It takes more damage from your arrows, your skills and your pets, and your pets go for it. Best on Arrow hits.",
  level: 10,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:gold_nugget"],
  stats: [{ icon: "damage", value: "+25%", caption: "damage" }, { icon: "time", value: "8 sec", caption: "marked" }],
  tools: {
    bow: {
      text: "The mob you hit takes 25% more damage from you and your pets for 8 seconds, with a gold ring over its head. On Overdraw, an extra arrow marks it.",
      cast(ctx) {
        const { v } = ctx;
        return ctx.onArrow((e, dir) => {
          ctx.hunt(e, ctx.lasts(160));
          ctx.apply(e, {}, dir, "steel");
          ctx.signalPets(e, ctx.lasts(160));
          for (let k = 0; k < 3; k++) ctx.later(k * 3, () => { if (e.isValid) ctx.wave(v.up(e.location, 1), "gold", { radius: 1.4 - k * 0.45, count: 20, speed: 0.1, size: 0.15, life: 0.35 }); });   // closing in on it
          ctx.sound("note.pling", e.location, { volume: 0.8, pitch: 0.8 });
        });
      },
    },
  },
};
