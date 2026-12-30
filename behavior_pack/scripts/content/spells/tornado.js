// Runebound Mage: a whirlwind that picks mobs up, and fire if there is any.
export default {
  id: "tornado",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts", "reach"], noRunes: ["force", "linger"],   // which runes work on it (engine/runes.js)
  element: "wind",
  name: "Tornado",
  description: "Set down a whirlwind. It drags mobs in and throws them around in the air. If one of them is burning, the whole tornado catches fire.",
  level: 29,
  cost: 38,
  icon: { art16: true, glyph: [], colors: ["#c4cbd2", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:feather", "minecraft:wind_charge"],
  stats: [{ icon: "damage", value: "0.5 heart", caption: "a second" }, { icon: "damage", value: "1 heart", caption: "on fire" }, { icon: "time", value: "5 sec", caption: "lasts" }, { icon: "area", value: "5 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Stands for 5 seconds, up to 16 blocks away where you look. Mobs within 5 blocks are dragged in, lifted, and take half a heart a second. With a burning mob in it, that's 1 heart a second, and all of them burn.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? ctx.groundAt({ ...ctx.center }) : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(5), end = ctx.lasts(100), hit = ctx.ticking(), first = ctx.mobsNear(at, r)[0];
        let fire = false;
        ctx.model("tornado", at, { life: end / 20, scale: 1.3 * (r / 5) });
        ctx.sound("mob.breeze.whirl", at, { volume: 1, pitch: 0.7 });
        for (let t = 0; t < end; t += 5) ctx.later(t + 1, () => {
          const mobs = ctx.mobsNear(at, r);
          if (!fire && mobs.some((m) => { try { return !!m.getComponent("minecraft:onfire"); } catch { return false; } })) { fire = true; ctx.notify("§6The tornado catches fire!"); ctx.sound("mob.ghast.fireball", at, { volume: 1, pitch: 0.6 }); }
          const look = fire ? "fire" : "wind";
          for (let h = 0; h < 5; h++) { const a = t * 0.5 + h * 1.3, w = 0.5 + h * 0.45; ctx.glow(v.add(at, { x: Math.cos(a) * w, y: 0.3 + h * 0.8, z: Math.sin(a) * w }), look, { size: 0.3, life: 0.4 }); }
          if (t % 10 === 0) ctx.swirl(v.up(at, 0.2), look, { radius: r * 0.6, count: 18, speed: 5, size: 0.2, life: 0.6 });
          for (const m of mobs) {
            const d = v.sub(at, m.location), len = Math.hypot(d.x, d.z), turn = v.rotY(len > 0.2 ? v.flat(d) : { x: 1, y: 0, z: 0 }, 70);
            ctx.push(m, v.scale(len > 1.6 ? v.flat(d) : turn, Math.min(0.9, 0.25 + len * 0.13)), m.location.y - at.y < 3 ? 0.42 : 0.05);
            if (t % 20 === 0) { if (t === 0) ctx.apply(m, { damage: fire ? 2 : 1 }, v.scale(d, -1), "wind"); else hit.apply(m, { damage: fire ? 2 : 1, burn: fire ? 3 : 0 }, v.scale(d, -1), look); if (fire) ctx.burn(m, 3); }
          }
          if (t % 25 === 0) ctx.sound("mob.breeze.idle_air", at, { volume: 0.8, pitch: 0.8 });
        });
        return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
      },
    },
  },
};
