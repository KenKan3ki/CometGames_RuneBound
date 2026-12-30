// Runebound Mage: a hit that freezes one mob.
export default {
  id: "rime_touch",
  type: "spell",
  kind: "strike",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: ["hits"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Rime Touch",
  description: "Your hit covers a mob in ice, and it stands frozen for a moment.",
  level: 14,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#5aa8e8", "#f2fbff"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:snowball", "minecraft:glow_ink_sac"],
  stats: [{ icon: "time", value: "2 sec", caption: "frozen" }],
  tools: {
    wand: {
      text: "The mob you hit is frozen for 2 seconds: it can't move, hit or shoot. It's chilled too, so fire melts it for extra damage.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1);
        ctx.apply(e, {}, ctx.flatDir, "frost");
        ctx.stun(e, 40);
        ctx.shard(at, "frost", { count: 14, speed: 2.5, size: 0.12 });
        ctx.swirl(e.location, "frost", { radius: 0.7, count: 20, speed: 1.4, size: 0.15, life: 0.9, gravity: 1.6 });
        ctx.sound("random.glass", at, { volume: 0.8, pitch: 0.7 });
        ctx.sound("mob.player.hurt_freeze", at, { volume: 1, pitch: 0.8 });
        return ctx.hitEntity(e);
      },
    },
  },
};
