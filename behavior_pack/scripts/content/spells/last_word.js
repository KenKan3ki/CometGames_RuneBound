// Runebound Fighter: everything you have, in one cut.
export default {
  id: "last_word",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike", "area"], does: ["damage", "hits", "reach"], noRunes: ["twin", "linger", "pull"],   // which runes work on it (engine/runes.js)
  subText: ["takes 5 hearts from each", "leaves you your other actions"],
  name: "Last Word",
  description: "Put your sword away. Breathe. Then draw it once, with everything you have left. It uses all your actions, and each one makes the cut harder.",
  level: 50,
  cost: 4,
  costText: "All actions (4+)",   // it takes 4, and then every whole one that's left
  costStat: "All (4+)",
  icon: { art16: true, glyph: [], colors: ["#eef1f3", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:diamond"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "per action" }, { icon: "mana", value: "4 actions", caption: "at least" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "Half a second after you use it, everything up to 8 blocks in front of you takes 2.5 hearts for each action you had, so 10 hearts with 4 and 15 hearts with 6.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, spare = ctx.mod.sub ? 0 : Math.floor(ctx.resource().have + 1e-6), n = 4 + spare, l = ctx.landLater(), sure = ctx.sure(), reach = ctx.reach(8);
        if (spare) ctx.gain(-spare);
        ctx.sound("armor.equip_iron", p.location, { volume: 1, pitch: 0.7 });
        for (let t = 0; t < 9; t += 2) ctx.later(t, () => { const d = v.flat(p.getViewDirection()), hip = v.add(v.up(p.location, 0.9), v.scale(v.rotY(d, 90), 0.45)); ctx.glow(hip, "steel", { size: 0.14 + t * 0.045, life: 0.18 }); ctx.wave(hip, "steel", { radius: 1.1 - t * 0.1, count: 8, speed: -2.5, size: 0.1, life: 0.2 }); });
        ctx.later(10, () => {
          const now = ctx.with({ dir: p.getViewDirection() }), dir = now.flatDir, me = ctx.fromImpact ? ctx.center : p.location;
          for (let w = -80; w <= 80; w += 4) { const d = v.rotY(dir, w), edge = 1 - Math.abs(w) / 110; ctx.streak(v.add(v.up(me, 1.15), v.scale(d, reach * 0.9)), v.add(v.up(me, 1.15), v.scale(d, reach)), "steel", { step: 0.4, size: 0.5 * edge, life: 0.35 }); if (w % 16 === 0) ctx.streak(v.add(v.up(me, 1.15), v.scale(d, 1.2)), v.add(v.up(me, 1.15), v.scale(d, reach * 0.85)), "steel", { step: 0.9, size: 0.17, life: 0.22 }); }
          ctx.slash("steel", "sweep", 5);
          ctx.sound("item.trident.riptide_3", me, { volume: 0.6, pitch: 1.7 }); ctx.sound("game.player.attack.strong", me, { volume: 1, pitch: 0.5 }); ctx.sound("random.anvil_land", me, { volume: 0.4, pitch: 1.8 });
          ctx.shake(0.1 + n * 0.03, 0.35);
          for (const e of now.inFront(reach, 0.2)) { sure.apply(e, { damage: 5 * n, knock: 0.5, up: 0.2 }, dir, "steel"); ctx.streak(v.add(v.up(e.location, 1.2), v.scale(v.rotY(dir, 90), -1)), v.add(v.up(e.location, 0.9), v.scale(v.rotY(dir, 90), 1)), "fire", { step: 0.18, size: 0.22, life: 0.4, color: [0.9, 0.08, 0.1] }); l.land(ctx.hitEntity(e)); }
          ctx.notify(`§6Last Word x${n}`, 35);
          l.done();
        });
        return l.promise;
      },
    },
  },
};
