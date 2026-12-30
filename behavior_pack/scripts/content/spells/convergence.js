// Runebound Summoner: all of them, at once, on one.
export default {
  id: "convergence",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["strike"], does: ["damage", "hits", "reach"], noRunes: ["pack_tactics"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Convergence",
  description: "Point at a mob, and all your minions rush it together from every side. None of them is hurt while they strike.",
  level: 45,
  cost: 20,
  canCast: (ctx) => (ctx.minions().length ? undefined : ctx.pressed ? "You have no minions" : "~no minions"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:blaze_powder"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "each minion" }, { icon: "time", value: "2 sec", caption: "safe" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    staff: {
      text: "The mob you look at, up to 24 blocks away, takes 3 hearts for each of your minions. Your minions can't be hurt for 2 seconds.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(24), 0.88), pack = ctx.minions(), l = ctx.landLater(), sure = ctx.sure();
        if (!e) { ctx.warn("§7Look at a mob to strike it"); return undefined; }
        ctx.signalPets(e, 60);
        const home = { ...e.location };
        pack.forEach((m, k) => {
          const a = (k / pack.length) * Math.PI * 2, from = { ...m.entity.location };
          try { m.entity.addEffect("resistance", 40, { amplifier: 4, showParticles: false }); } catch { /* gone */ }
          ctx.streak(v.up(from, 0.8), v.add(home, { x: Math.cos(a) * 1.6, y: 0.8, z: Math.sin(a) * 1.6 }), "nature", { step: 0.4, size: 0.18 });
          if (!m.type.endsWith("rune_sentinel")) { try { m.entity.teleport(ctx.groundAt(v.add(home, { x: Math.cos(a) * 1.6, y: 0.1, z: Math.sin(a) * 1.6 })), { facingLocation: v.up(home, 1) }); } catch { /* blocked */ } }
          ctx.later(4 + k * 3, () => {
            if (!e.isValid) return;
            const at = v.up(e.location, 1), d = { x: -Math.cos(a), y: 0, z: -Math.sin(a) };
            for (const s of [-0.25, 0, 0.25]) ctx.streak(v.add(at, { x: -d.x * 0.8, y: 0.6 + s, z: -d.z * 0.8 }), v.add(at, { x: d.x * 0.6, y: -0.4 + s, z: d.z * 0.6 }), "nature", { step: 0.2, size: 0.14 });   // claws, from its side
            ctx.sound("mob.wolf.bark", at, { volume: 0.7, pitch: 0.7 + k * 0.15 }); ctx.sound("game.player.attack.strong", at, { volume: 0.8, pitch: 0.8 + k * 0.1 });
            (k ? sure : ctx).apply(e, { damage: 6 }, d, "nature");
            l.land(ctx.hitEntity(e));
          });
        });
        ctx.later(5 + pack.length * 3, () => { ctx.wave(v.up(home, 0.6), "nature", { radius: 0.4, count: 30, speed: 5, size: 0.2, life: 0.45 }); ctx.shake(0.15, 0.2); l.done(); });
        return l.promise;
      },
    },
  },
};
