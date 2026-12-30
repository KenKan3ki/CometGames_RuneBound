// Runebound Rogue, basic skill: every new Rogue gets it on the first-start screen. Easy to craft again.
export default {
  id: "shadow_strike",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["move", "strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  subAt: "spot",
  name: "Shadow Strike",
  description: "Step through the shadows to appear behind the mob you look at, and stab it. Best on Right-click.",
  cost: 20,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#3a2f4a", "#c4cbd2"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:string"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Teleports you behind the mob you look at (up to 8 blocks away) and stabs it for 2 hearts. Gives 1 combo point. With no mob there, you step 4 blocks ahead.",
      cast(ctx) {
        const { v } = ctx, target = ctx.foe(ctx.reach(8), 0.8);
        if (!target) return ctx.shadowStep(ctx.reach(4));
        const from = ctx.player.location;
        const back = v.norm(v.flat(v.sub(target.location, from)));
        const to = v.add(target.location, v.scale(back, 1.2));
        ctx.smoke(v.up(from, 0.8), "shadow", { count: 10, speed: 1.2, size: 0.22, radius: 0.5, color: [0.18, 0.12, 0.25] });
        ctx.sound("mob.endermen.portal", from, { volume: 0.5, pitch: 1.6 });
        ctx.teleport(to, { facingLocation: v.up(target.location, 1) });
        ctx.later(1, () => {
          if (!target.isValid) return;
          ctx.smoke(v.up(ctx.player.location, 0.8), "shadow", { count: 8, speed: 1, size: 0.2, radius: 0.4, color: [0.18, 0.12, 0.25] });
          ctx.apply(target, { damage: 4 }, back, "steel");
          ctx.slash("steel", "thrust", 2);
          ctx.addCombo(1);
        });
        return ctx.hitEntity(target);
      },
    },
  },
};
