// Runebound Cleric: a hit that heals the most hurt of your party.
export default {
  id: "merciful_strike",
  type: "spell",
  kind: "strike",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["heal"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Merciful Strike",
  description: "Your hit sends its light to whoever of you needs it most.",
  level: 14,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#f0d060", "#e8607a"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:glow_berries", "minecraft:gold_nugget"],
  stats: [{ icon: "heal", value: "1.5 hearts", caption: "healing" }, { icon: "area", value: "12 blocks", caption: "your party" }],
  tools: {
    sceptre: {
      text: "Heals the most hurt of you and your party within 12 blocks for 1.5 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, share = (p) => { const h = p.getComponent("minecraft:health"); return h ? h.currentValue / h.effectiveMax : 1; };
        const who = ctx.playersNear(me, ctx.reach(12)).sort((a, b) => share(a) - share(b))[0] ?? ctx.player;
        const from = v.up(ctx.foe(4, 0.5)?.location ?? me, 1);
        ctx.streak(from, v.up(who.location, 1), "holy", { step: 0.3, size: 0.12 });
        for (const t of ctx.targets(who)) ctx.heal(t, 3);
        ctx.rise(who.location, "holy", { count: 12, radius: 0.5, size: 0.12, life: 0.8 });
        ctx.sound("random.orb", who.location, { volume: 0.5, pitch: 1.6 });
        return { point: v.up(who.location, 1) };
      },
    },
  },
};
