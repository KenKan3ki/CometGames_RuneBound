// Runebound Bard: a note so wrong that it hurts.
export default {
  id: "sour_note",
  type: "spell",
  kind: "strike",
  cls: "bard",
  only: "instrument",
  shapes: ["shot"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Sour Note",
  description: "Your hit plays a note that's badly out of tune and sends it flying. The mob it reaches is hurt and weak for a moment.",
  level: 3,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#7d50d0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:string"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "weakened" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    instrument: {
      text: "Flies up to 16 blocks, wavering. Deals 2 hearts and gives Weakness for 3 seconds.",
      cast(ctx) {
        const { v } = ctx;
        ctx.later(2, () => ctx.sound("note.bit", ctx.player.location, { volume: 0.8, pitch: 0.56 }));
        return ctx.bolt({ element: "arcane", style: "wake", mote: "wisp", speed: 1.2, size: 0.22, model: "sour_note", castSound: "note.didgeridoo", hitSound: "note.bass", hits: { damage: 4, knock: 0.2, effects: [["weakness", 60, 0]] },
          onHit(hit) { for (let k = 0; k < 3; k++) ctx.later(k * 2, () => ctx.wave(v.up(hit.point, 0.2), "arcane", { radius: 0.2 + k * 0.35, count: 14, speed: 1.5, size: 0.13, life: 0.35 })); } });
      },
    },
  },
};
