// Runebound Necromancer: it was always going to end like this.
export default {
  id: "reapers_due",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike", "area"], does: ["damage", "hits", "reach"], noRunes: ["linger", "pull", "execute"],   // which runes work on it (engine/runes.js)
  subText: ["does half the damage", "finishes a mob with less than 15% of its health left", "pays 1 soul for each kill"],
  element: "shadow",
  name: "Reaper's Due",
  description: "For one swing, your scythe is as big as they always feared. The weak ones don't get up again, and what they owed goes to you.",
  level: 47,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#58d2cc", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:bone_block", "minecraft:iron_ingot", "minecraft:soul_sand"],
  stats: [{ icon: "damage", value: "7 hearts", caption: "damage" }, { icon: "damage", value: "dies", caption: "under 30%" }, { icon: "mana", value: "+2 souls", caption: "each kill" }, { icon: "reach", value: "6 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "One sweep hits everything up to 6 blocks in front of you for 7 hearts. A mob with less than 30% of its health left dies at once. Bosses and players only take the hit. Each one it kills gives you 2 souls on top of the usual ones.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, l = ctx.landLater(), sure = ctx.sure(), reach = ctx.reach(6), teal = [0.35, 0.9, 0.85];
        ctx.sound("mob.wither.shoot", p.location, { volume: 0.5, pitch: 0.5 });
        for (let t = 0; t < 6; t += 2) ctx.later(t, () => { const d = v.flat(p.getViewDirection()); ctx.streak(v.add(v.up(p.location, 1), v.scale(v.rotY(d, 100), 1)), v.add(v.up(p.location, 2 + t * 0.2), v.scale(v.rotY(d, 100), 3)), "shadow", { step: 0.3, size: 0.24, life: 0.2 }); });   // the blade grows behind your shoulder
        ctx.later(7, () => {
          const now = ctx.with({ dir: p.getViewDirection() }), dir = now.flatDir, me = ctx.fromImpact ? ctx.center : p.location;
          for (let w = 0; w <= 32; w++) { const a = 85 - w * 5.3, d = v.rotY(dir, a); ctx.later(Math.floor(w / 9), () => { for (const [q, s] of [[1, 0.55], [0.88, 0.34], [0.76, 0.2]]) ctx.glow(v.add(v.up(me, 1.1), v.scale(d, reach * q)), q === 1 ? "void" : "shadow", { size: s * (0.5 + w / 50), life: 0.35, color: q === 1 ? teal : undefined }); }); }
          ctx.slash("void", "sweep", 5);
          ctx.sound("item.trident.riptide_2", me, { volume: 0.7, pitch: 0.6 }); ctx.sound("game.player.attack.strong", me, { volume: 1, pitch: 0.5 });
          ctx.shake(0.25, 0.3);
          let dead = 0;
          for (const e of now.inFront(reach, 0)) {
            const ends = !ctx.isBoss(e) && e.typeId !== "minecraft:player" && ctx.healthShare(e) < (ctx.mod.sub ? 0.15 : 0.3), at = { ...e.location };
            ctx.onDeath(e, 14, () => { ctx.gain(2); ctx.notify(`§3The Reaper's due: +${++dead * (ctx.mod.sub ? 1 : 2)} souls`, 35); ctx.streak(v.up(at, 1), v.up(p.location, 1.2), "void", { step: 0.4, size: 0.2, color: teal }); });
            l.land(ctx.hitEntity(e));
            if (ends) { ctx.burst(v.up(at, 1), "void", { count: 20, speed: 4, size: 0.18, color: teal }); ctx.slay(e); } else sure.apply(e, { damage: 14, knock: 0.4 }, dir, "shadow");
          }
          l.done();
        });
        return l.promise;
      },
    },
  },
};
