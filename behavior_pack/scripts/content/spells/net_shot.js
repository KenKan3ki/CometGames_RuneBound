// Runebound Ranger: stay there.
export default {
  id: "net_shot",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot", "area"], does: ["hits", "radius", "lasts"], noRunes: ["pierce", "ricochet", "linger", "force", "pull"],   // which runes work on it (engine/runes.js)
  name: "Net Shot",
  description: "Shoot a weighted net. It opens in the air and comes down over what it hits. Made for the crossbow.",
  level: 11,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:string", "minecraft:cobblestone"],
  stats: [{ icon: "time", value: "3 sec", caption: "held" }, { icon: "area", value: "1.5 blocks", caption: "area" }],
  tools: {
    bow: {
      text: "An extra bolt or arrow. Where it hits a mob or a block, mobs within 1.5 blocks are caught for 3 seconds: they can't walk, and their hits do nothing. Big bosses are only slowed.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), r = ctx.area(1.5), dir = ctx.dir;
        let gone = false;
        const open = (loc) => {
          if (gone) return;
          gone = true;
          const at = ctx.groundAt(loc), caught = ctx.mobsNear(at, r), ticks = ctx.lasts(60);
          ctx.model("net", at, { life: ticks / 20, scale: r / 1.5, dir: ctx.flatDir });
          ctx.sound("leashknot.place", at, { volume: 1, pitch: 0.6 }); ctx.sound("armor.equip_leather", at, { volume: 1, pitch: 0.7 });
          ctx.wave(v.up(at, 0.3), "earth", { radius: 0.4, count: 22, speed: r * 3, size: 0.14, life: 0.35 });
          for (const e of caught) {
            ctx.apply(e, { slow: [60, ctx.isBoss(e) ? 1 : 6] }, v.sub(e.location, at), "steel");
            if (ctx.isBoss(e)) continue;
            ctx.effect(e, "weakness", 60, 255);
            for (let t = 6; t < ticks; t += 12) ctx.later(t, () => { if (e.isValid) ctx.smoke(v.up(e.location, 0.2), "earth", { count: 3, speed: 0.8, size: 0.2, color: [0.6, 0.48, 0.32] }); });
          }
          l.land(ctx.hitEntity(caught[0]) ?? { point: at, block: true }); l.done();
        };
        if (ctx.fromImpact) { open({ ...ctx.center }); return l.promise; }
        ctx.sound("crossbow.shoot", ctx.center, { volume: 1, pitch: 0.7 });
        const a = ctx.shootArrow({ dir, speed: 2.6, applies: true, onMob: (e) => open({ ...e.location }), onBlock: (loc) => open(loc ? v.up(v.add(loc, { x: 0.5, y: 0, z: 0.5 }), 1) : ctx.ray(40).point) });
        for (let t = 1; t < 30; t++) ctx.later(t, () => { if (!gone && a?.isValid) ctx.glow(a.location, "earth", { size: 0.22, life: 0.2, color: [0.72, 0.6, 0.4], shape: "chip" }); });
        const drop = ctx.dropSpot();
        ctx.later(30, () => { if (gone) return; if (a?.isValid) a.remove(); open(drop); });   // shot at the sky
        ctx.later(80, () => l.done());
        return l.promise;
      },
    },
  },
};
