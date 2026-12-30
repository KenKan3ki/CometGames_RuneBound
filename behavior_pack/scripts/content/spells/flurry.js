// Runebound Fighter: six cuts before it can blink.
export default {
  id: "flurry",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  name: "Flurry",
  description: "Six cuts in one second, all on the mob in front of you. The last one throws it back.",
  level: 29,
  cost: 3,
  icon: { art16: true, glyph: [], colors: ["#eef1f3", "#a4d2f8"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:flint"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each cut" }, { icon: "damage", value: "6", caption: "cuts" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob you look at, up to 4 blocks away, takes 1 heart six times in a second, and the last cut pushes it away. If it gets more than 6 blocks away, the rest miss.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5), sure = ctx.sure(), l = ctx.landLater();
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const first = ctx.with({ mod: { ...ctx.mod, sure: true } });
        for (let k = 0; k < 6; k++) ctx.later(k * 4, () => {
          if (!e.isValid || !(ctx.fromImpact || ctx.near(e, 6 + ctx.reach(4) - 4))) { if (k === 5) l.done(); return; }
          const at = v.up(e.location, 0.7 + (k % 3) * 0.4), side = v.rotY(ctx.flatDir, k % 2 ? 70 : -70), last = k === 5;
          ctx.streak(v.add(at, v.add(v.scale(side, -1.1), { x: 0, y: (k % 3 - 1) * 0.5, z: 0 })), v.add(at, v.add(v.scale(side, 1.1), { x: 0, y: (1 - k % 3) * 0.5, z: 0 })), "steel", { step: 0.16, size: last ? 0.26 : 0.18, life: 0.25 });
          ctx.sound(last ? "game.player.attack.strong" : "item.spear.attack_miss", at, { volume: 0.8, pitch: last ? 0.9 : 1.3 + k * 0.08 });
          (k ? sure.with({ chained: k < 5 }) : first).apply(e, { damage: 2, knock: last ? 1.1 : 0, up: last ? 0.25 : 0 }, v.sub(e.location, ctx.player.location), "steel");
          l.land(ctx.hitEntity(e));
          if (last) l.done();
        });
        return l.promise;
      },
    },
  },
};
