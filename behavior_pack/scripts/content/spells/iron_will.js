// Runebound Fighter: not yet.
export default {
  id: "iron_will",
  type: "spell",
  cls: "fighter",
  only: "sword",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Iron Will",
  description: "You refuse to go down. Made for armor, on Low health.",
  level: 27,
  cost: 2,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:redstone"],
  stats: [{ icon: "heal", value: "6 hearts", caption: "shield" }, { icon: "time", value: "8 sec", caption: "shield" }],
  tools: {
    sword: {
      text: "Gives you 6 extra hearts (Absorption III) for 8 seconds and takes Slowness and Weakness off you. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx;
        for (const p of ctx.targets(ctx.player)) {
          for (const id of ["slowness", "weakness"]) { try { if (p.getEffect(id)) p.removeEffect(id); } catch { /* none */ } }
          ctx.shield(p, 3, 8);
          for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.streak(v.add(p.location, { x: Math.cos(a) * 1.6, y: 1, z: Math.sin(a) * 1.6 }), v.add(p.location, { x: Math.cos(a) * 0.6, y: 1.1, z: Math.sin(a) * 0.6 }), "steel", { step: 0.25, size: 0.2, life: 0.5 }); }   // plates closing on you
        }
        const me = ctx.player.location;
        ctx.burst(v.up(me, 1.1), "steel", { count: 18, speed: 3, size: 0.15 });
        ctx.sound("random.anvil_use", me, { volume: 0.6, pitch: 1.2 }); ctx.sound("mob.irongolem.repair", me, { volume: 1, pitch: 0.9 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
