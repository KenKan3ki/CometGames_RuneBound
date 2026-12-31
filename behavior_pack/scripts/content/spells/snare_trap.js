// Runebound Ranger: an arrow that sets a snare where it lands. The first mobs to walk into it are held fast.
const MAX_TRAPS = 3;
export default {
  id: "snare_trap",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Snare Trap",
  description: "Shoot a snare onto the ground. When a mob walks onto it, the snare holds it in place and hurts it.",
  level: 4,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#9aa6b2"] },
  recipe: ["minecraft:paper", "minecraft:tripwire_hook"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "4 sec", caption: "held" }, { icon: "area", value: "1.5 blocks", caption: "area" }, { icon: "time", value: "30 sec", caption: "waits" }],
  tools: {
    bow: {
      text: "The snare waits up to 30 seconds, and you can have 3 at once. When a mob comes within 1.5 blocks, every mob there takes 1.5 hearts and can't move for 4 seconds. If the arrow hits a mob, the snare closes on it right away.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), st = ctx.state();
        st.traps = (st.traps ?? []).filter((t) => t.live);
        const off = (t) => { t.live = false; t.box?.remove(); };
        const snap = (at) => {
          const caught = ctx.mobsNear(at, ctx.area(1.5));
          if (!caught.length) return false;
          ctx.sound("random.anvil_land", at, { volume: 0.5, pitch: 1.8 });
          ctx.glow(v.up(at, 0.3), "nature", { size: 0.5, life: 0.4 });
          for (const e of caught) {
            ctx.apply(e, { damage: 3, effects: [["slowness", 80, 6]] }, ctx.dir, "nature");
            l.land(ctx.hitEntity(e));
          }
          ctx.jobXp(caught.length);
          return true;
        };
        /** Something stands in it already: it closes at once. */
        const shut = (at) => { if (!snap(at)) return false; const box = ctx.model("snare_trap", at, { life: 4, yaw: Math.random() * 360 }); ctx.later(3, () => box?.jaw(76)); return true; };
        let down = false;
        const place = (at) => {
          down = true;
          if (shut(at)) return;
          const trap = { at, live: true, box: ctx.model("snare_trap", at, { life: 34, yaw: Math.random() * 360 }) };
          st.traps.push(trap);
          while (st.traps.filter((t) => t.live).length > MAX_TRAPS) off(st.traps.find((t) => t.live));
          ctx.sound("random.click", at, { volume: 0.6, pitch: 0.8 });
          for (let t = 10; t <= 600; t += 5) ctx.later(t, () => {
            if (!trap.live) return;
            if (t % 60 === 0) ctx.ring("minecraft:crop_growth_emitter", v.up(at, 0.05), 0.6, 60);
            if (t >= 10 && snap(at)) { trap.live = false; trap.box?.jaw(76); ctx.later(80, () => trap.box?.remove()); }
            if (t === 600 && trap.live) { off(trap); l.done(); }
          });
        };
        ctx.sound("random.bow", ctx.center, { volume: 0.8, pitch: 0.9 });
        if (ctx.fromImpact) { place({ ...ctx.center }); return l.promise; }
        const drop = ctx.dropSpot(), a = ctx.shootArrow({ speed: 2.2, applies: true,
          onMob(e) { down = true; shut(e.location) || l.done(); },
          onBlock(loc) { place(v.add(loc, { x: 0.5, y: 1, z: 0.5 })); } });
        ctx.later(30, () => { if (down) return; if (a?.isValid) a.remove(); place(drop); });   // shot at the sky
        ctx.later(80, () => { if (!st.traps.length) l.done(); });
        return l.promise;
      },
    },
  },
};
