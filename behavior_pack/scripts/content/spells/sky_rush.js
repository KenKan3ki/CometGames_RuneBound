// Runebound Fighter: up, and all the way down again.
export default {
  id: "sky_rush",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["move", "strike"], does: ["damage", "hits", "reach"], noRunes: ["force"],   // which runes work on it (engine/runes.js)
  subAt: "spot",
  name: "Sky Rush",
  description: "Launch a mob into the sky, jump after it, cut it up there, and send it back to the ground.",
  level: 44,
  cost: 3,
  twinDelay: 40,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:feather", "minecraft:phantom_membrane"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each cut" }, { icon: "damage", value: "3 hearts", caption: "the slam" }, { icon: "reach", value: "5 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob you look at, up to 5 blocks away, is thrown about 6 blocks up and you go with it. Four cuts take 1 heart each, then you slam it down for 3 hearts, about 7 hearts in all. The fall doesn't hurt you.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, e = ctx.target(ctx.reach(5), 0.5), hit = ctx.ticking(), last = ctx.sure(), l = ctx.landLater(), dir = ctx.flatDir;
        if (e.nobody) Object.defineProperty(e, "location", { get: () => v.add(p.location, v.scale(dir, 1.5)) });   // you cut the air in front of you all the way up
        ctx.softLanding(120);
        const close = (up) => { const d = v.sub(e.location, p.location), far = Math.hypot(d.x, d.z); ctx.push(p, far > 1.6 ? v.scale(v.flat(d), Math.min(1.2, (far - 1.4) * 0.35)) : { x: 0, y: 0, z: 0 }, up); };
        ctx.slash("steel", "rising", 4);
        ctx.sound("mace.smash_air", p.location, { volume: 1, pitch: 1.2 });
        ctx.smoke(v.up(e.location, 0.2), "wind", { count: 10, speed: 2.5, size: 0.3, radius: 0.6 });
        ctx.push(e, v.scale(dir, 0.15), 1.02); ctx.later(2, () => { if (e.isValid) close(0.98); });
        for (let k = 0; k < 4; k++) ctx.later(9 + k * 3, () => {
          if (!e.isValid) return;
          ctx.push(e, { x: 0, y: 0, z: 0 }, 0.2); close(0.2);   // both hang there for a moment
          const at = v.up(e.location, 1), side = v.rotY(dir, k % 2 ? 90 : -90);
          ctx.streak(v.add(at, v.add(v.scale(side, 1.3), { x: 0, y: k < 2 ? 0.9 : -0.6, z: 0 })), v.add(at, v.add(v.scale(side, -1.3), { x: 0, y: k < 2 ? -0.9 : 0.6, z: 0 })), "steel", { step: 0.2, size: 0.26, life: 0.25 });
          ctx.sound("game.player.attack.strong", at, { volume: 0.8, pitch: 1.2 + k * 0.12 });
          hit.apply(e, { damage: 2 }, dir, "steel"); l.land(ctx.hitEntity(e));
        });
        ctx.later(23, () => {
          if (!e.isValid) { l.done(); return; }
          const at = v.up(e.location, 1);
          ctx.streak(v.up(at, 1.6), v.up(at, -1.4), "gold", { step: 0.16, size: 0.36, life: 0.3 });
          ctx.sound("mace.smash_ground", at, { volume: 1, pitch: 1 }); ctx.shake(0.15, 0.2);
          last.apply(e, { damage: 6 }, dir, "steel");
          ctx.push(e, v.scale(dir, 0.3), -1.4); ctx.push(p, { x: 0, y: 0, z: 0 }, -0.5);
          ctx.later(6, () => { if (!e.isValid) return; const g = ctx.groundAt(e.location); ctx.wave(v.up(g, 0.2), "earth", { radius: 0.4, count: 26, speed: 6, size: 0.22, life: 0.4 }); ctx.debris(v.up(g, 0.2), "earth", { count: 14, speed: 5, size: 0.1 }); });
          l.land(ctx.hitEntity(e)); l.done();
        });
        return l.promise;
      },
    },
  },
};
