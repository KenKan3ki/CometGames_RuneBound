// Runebound Ranger: your hawk dives at the mob you hit.
export default {
  id: "call_hawk",
  type: "spell",
  cls: "ranger",
  only: "bow",
  shapes: ["strike"], does: ["damage", "hits"], noRunes: ["pet_signal"],   // which runes work on it (engine/runes.js)
  name: "Call the Hawk",
  description: "Whistle, and your hawk dives at the mob your arrow hits, then keeps after it. You need a tamed hawk near you. Best on Arrow hits.",
  level: 21,
  cost: 20,
  canCast: (ctx) => (ctx.hawk() ? undefined : ctx.pressed ? "Your hawk isn't near" : "~no hawk near"),
  icon: { art16: true, glyph: [], colors: ["#94612f", "#e6a817"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:feather"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "5 sec", caption: "hunts it" }, { icon: "reach", value: "48 blocks", caption: "your hawk" }],
  tools: {
    bow: {
      text: "The hawk drops on the mob for 3 hearts and hunts it for 5 seconds. On Overdraw, an extra arrow shows it the mob. Your hawk has to be within 48 blocks.",
      cast(ctx) {
        const { v } = ctx;
        ctx.sound("note.flute", ctx.player.location, { volume: 0.9, pitch: 1.8 });
        return ctx.onArrow((e) => {
          const h = ctx.hawk(), sure = ctx.sure();
          ctx.signalPets(e, 100);
          if (h) {
            const start = v.up(v.add(e.location, v.scale(ctx.flatDir, -4)), 7);
            try { h.teleport(start, { facingLocation: e.location }); } catch { /* blocked */ }
            for (let t = 1; t <= 6; t++) ctx.later(t, () => {
              if (!h.isValid || !e.isValid) return;
              const at = v.add(start, v.scale(v.sub(v.up(e.location, 1.2), start), t / 6));
              try { h.teleport(at, { facingLocation: e.location }); } catch { /* blocked */ }
              ctx.glow(at, "gold", { size: 0.16, life: 0.4 });
            });
          }
          ctx.later(7, () => {
            if (!e.isValid) return;
            sure.apply(e, { damage: 6, knock: 0.3 }, ctx.dir, "steel");
            ctx.burst(v.up(e.location, 1.2), "steel", { count: 14, speed: 3.5, size: 0.14 });
            ctx.sound("mob.phantom.bite", e.location, { volume: 0.8, pitch: 1.4 });
          });
        });
      },
    },
  },
};
