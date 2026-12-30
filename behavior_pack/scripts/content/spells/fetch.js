// Runebound Summoner: your minions bring you what lies around.
export default {
  id: "fetch",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: [],   // which runes work on it (engine/runes.js)
  subText: "does the same",
  element: "nature",
  name: "Fetch",
  description: "Your minions gather every item lying around and bring it to you. You need at least one minion.",
  level: 3,
  cost: 3,
  canCast: (ctx) => (!ctx.minions().length ? "You have no minions" : ctx.itemsNear(16).length ? undefined : "Nothing on the ground to fetch"),
  icon: { art16: true, glyph: [], colors: ["#94612f", "#a2f2ea"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:egg", "minecraft:stick"],
  stats: [{ icon: "area", value: "16 blocks", caption: "area" }],
  tools: {
    staff: {
      text: "Every item on the ground within 16 blocks comes to you.",
      cast(ctx) {
        const { v, player } = ctx, items = ctx.itemsNear(16), mine = ctx.minions();
        items.slice(0, 80).forEach((it, k) => ctx.later(1 + Math.floor(k / 4), () => {
          if (!it.isValid) return;
          const from = { ...it.location }, m = mine[k % mine.length].entity;
          if (m.isValid && k < mine.length * 3) ctx.streak(v.up(m.location, 0.6), v.up(from, 0.2), "nature", { step: 0.6, size: 0.12 });
          try { it.teleport(v.up(player.location, 0.3), { dimension: player.dimension }); } catch { return; }
          if (k < 24) ctx.streak(v.up(from, 0.3), v.up(player.location, 0.8), "void", { step: 0.7, size: 0.11 });
        }));
        ctx.sound("mob.wolf.bark", player.location, { volume: 0.7, pitch: 1.3 });
        ctx.later(4, () => ctx.sound("random.pop", player.location, { volume: 0.8, pitch: 1.2 }));
        ctx.notify(`§a${items.length} item${items.length > 1 ? "s" : ""} brought to you`, 40);
        return { point: v.up(player.location, 1) };
      },
    },
  },
};
