// Runebound Fighter: every cut counts twice, the second time all at once.
export default {
  id: "thousand_cuts",
  type: "spell",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["hits", "lasts", "reach"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  name: "Thousand Cuts",
  description: "Remember every cut you make on one mob. When you sheathe the count, they all open again.",
  level: 38,
  cost: 2,
  canCast: (ctx) => { const e = ctx.foe(4, 0.5); return e && ctx.recently("thousand", e, 100) ? (ctx.pressed ? "You're already counting on this mob" : "~counting") : undefined; },
  icon: { art16: true, glyph: [], colors: ["#c4cbd2", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:paper", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "30%", caption: "once more" }, { icon: "time", value: "5 sec", caption: "counted" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "For 5 seconds, all the damage you deal to the mob you look at, up to 4 blocks away, is counted. Then it takes 30% of that once more, all together. Best on Hit a mob.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5), l = ctx.landLater(), sure = ctx.sure(), end = ctx.lasts(100);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        let sum = 0, cuts = 0;
        ctx.remember("thousand", e);
        ctx.apply(e, {}, ctx.flatDir, "steel");
        ctx.onDealt("thousand_cuts", end, (mob, damage) => { if (mob?.id !== e.id) return; sum += damage; cuts++; ctx.notify(`§7Counted: §c${cuts}`, 25); });
        ctx.sound("item.trident.return", e.location, { volume: 0.7, pitch: 1.6 });
        for (let t = 0; t < end; t += 10) ctx.later(t + 1, () => { if (!e.isValid) return; const n = Math.min(8, 2 + cuts); for (let k = 0; k < n; k++) { const a = k * 2.4 + 0.5, c = v.add(e.location, { x: Math.cos(a) * 0.45, y: 0.4 + (k % 4) * 0.35, z: Math.sin(a) * 0.45 }); ctx.streak(c, v.add(c, { x: 0.18, y: 0.22, z: -0.1 }), "fire", { step: 0.08, size: 0.08, life: 0.55, color: [0.8, 0.08, 0.08] }); } });
        ctx.later(end + 1, () => {
          if (e.isValid && sum > 0) {
            const at = v.up(e.location, 1);
            for (let k = 0; k < 9; k++) { const a = k * 0.7, d = { x: Math.cos(a) * 1.3, y: Math.sin(a * 2.3) * 0.8, z: Math.sin(a) * 1.3 }; ctx.streak(v.sub(at, d), v.add(at, d), "steel", { step: 0.2, size: 0.17, life: 0.3 }); }
            ctx.burst(at, "fire", { count: 26, speed: 5, size: 0.14, color: [0.8, 0.05, 0.05] });
            ctx.sound("game.player.attack.strong", at, { volume: 1, pitch: 0.7 }); ctx.sound("armor.equip_chain", at, { volume: 1, pitch: 1.5 });
            sure.hurt(e, sum * 0.3 / (ctx.power || 1), "entityAttack", "steel");
            ctx.notify(`§c${cuts} cut${cuts > 1 ? "s" : ""}: ${(sum * 0.15).toFixed(1)} hearts`, 35);
            l.land(ctx.hitEntity(e));
          }
          l.done();
        });
        return l.promise;
      },
    },
  },
};
