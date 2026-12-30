// Runebound Necromancer: raise the last mob you killed as an undead helper.
export default {
  id: "raise_dead",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Raise Dead",
  description: "The last mob you or your risen killed gets back up and fights for you as what it was: a zombie, husk, skeleton, stray, spider, creeper and so on. Touch a risen with an empty hand to send it back.",
  level: 2,
  cost: 3,
  icon: { art16: true, glyph: [], colors: ["#4a7f3c", "#58d2cc"] },
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:rotten_flesh"],
  canCast(ctx) { return ctx.lastKill() ? undefined : "No fresh kill to raise"; },
  stats: [{ icon: "time", value: "60 sec", caption: "lasts" }, { icon: "area", value: "16 blocks", caption: "area" }, { icon: "time", value: "10 sec", caption: "fresh kill" }],
  risen: 1,   // the Grimoire says how strong they are now (page_text.js)
  tools: {
    scythe: {
      text: "Raises the last mob killed in the past 10 seconds (within 16 blocks) as a risen helper for 60 seconds. You can have 3 at once (4 from level 10); the oldest crumbles first. They grow as you level up. Mobs with no undead kind come back as zombies. A risen creeper's blast only hurts monsters and never breaks a block.",
      cast(ctx) {
        const d = ctx.lastKill();
        if (!d) return;
        const e = ctx.raise(ctx.formOf(d.typeId), d.loc);
        if (!e) return;
        ctx.useDeath(d);
        ctx.rise(d.loc, "shadow", { count: 24, radius: 0.6, size: 0.14, life: 1 });
        ctx.wave(ctx.v.up(d.loc, 0.1), "shadow", { radius: 0.4, count: 20, speed: 2, size: 0.14, life: 0.5 });
        ctx.sound("mob.zombie.unfect", d.loc, { volume: 0.9, pitch: 0.8 });
        return { point: ctx.v.up(d.loc, 1) };
      },
    },
  },
};
