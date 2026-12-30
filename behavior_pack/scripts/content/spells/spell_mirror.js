// Runebound Mage: what they shoot comes back to them.
export default {
  id: "spell_mirror",
  type: "spell",
  cls: "mage",
  only: "wand",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["radius", "lasts"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Spell Mirror",
  description: "A mirror of light turns around you. Arrows, fireballs and other shots that come near it fly back to whoever shot them. Made for armor, on Get hurt.",
  level: 35,
  cost: 25,
  canCast: (ctx) => (ctx.pressed || !ctx.running("mirror") ? undefined : "~still up"),
  icon: { art16: true, glyph: [], colors: ["#ccacff", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:glass_pane", "minecraft:amethyst_shard"],
  stats: [{ icon: "time", value: "4 sec", caption: "lasts" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    wand: {
      text: "For 4 seconds, shots that come within 4 blocks of you fly back. A very fast one from up close can still slip through.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(4), end = ctx.lasts(80);
        ctx.sound("chime.amethyst_block", p.location, { volume: 1, pitch: 0.8 });
        ctx.during("mirror", end, 1, (k) => {
          const me = v.up(p.location, 1);
          if (k % 4 === 0) { const a = k * 0.12; for (let j = 0; j < 3; j++) { const b = a + j * 2.094, c = v.add(me, { x: Math.cos(b) * 1.5, y: 0, z: Math.sin(b) * 1.5 }); for (let h = -2; h <= 2; h++) ctx.glow(v.up(c, h * 0.32), "arcane", { size: 0.26 - Math.abs(h) * 0.05, life: 0.3 }); } }   // three tall mirrors going round
          for (const s of ctx.shotsNear(me, r)) {
            const at = { ...s.e.location };
            if (!ctx.sendBack(s)) continue;
            ctx.wave(at, "arcane", { radius: 0.2, count: 18, speed: 3, size: 0.16, life: 0.35 });
            ctx.burst(at, "holy", { count: 10, speed: 3, size: 0.13 });
            ctx.sound("resonate.amethyst_block", at, { volume: 1, pitch: 1.4 });
            ctx.notify("§dSent back!", 20);
          }
        });
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
