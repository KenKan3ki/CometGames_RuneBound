// Runebound Ranger: it bites.
export default {
  id: "bear_trap",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "lasts"], noRunes: ["linger", "force", "pull"],   // which runes work on it (engine/runes.js)
  name: "Bear Trap",
  description: "Shoot a steel trap onto the ground. It lies open and waits. The first mob that steps in it won't step out.",
  level: 15,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:tripwire_hook"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "held" }, { icon: "damage", value: "1.5 hearts", caption: "bleeding" }, { icon: "time", value: "60 sec", caption: "waits" }],
  tools: {
    bow: {
      text: "The trap waits up to 60 seconds, and you can have 2 at once. The first mob on it takes 4 hearts, can't move for 3 seconds and bleeds for 1.5 hearts. If the arrow hits a mob, the trap snaps shut on it right away.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), st = ctx.state();
        st.bearTraps = (st.bearTraps ?? []).filter((t) => t.live);
        let set = false;
        const put = (loc, prey) => {
          set = true;
          const at = ctx.groundAt(loc), trap = { at, live: true, box: ctx.model("bear_trap", at, { life: 60, dir: ctx.flatDir }) };
          const snap = (e) => {
            trap.live = false; trap.box?.jaw(76); ctx.later(ctx.lasts(60), () => trap.box?.remove());
            ctx.sound("random.anvil_land", at, { volume: 0.8, pitch: 1.4 }); ctx.sound("random.break", at, { volume: 1, pitch: 0.6 });
            ctx.burst(v.up(at, 0.5), "steel", { count: 14, speed: 3, size: 0.13 }); ctx.debris(at, "earth", { count: 8, speed: 3 });
            ctx.sure().apply(e, { damage: 8, slow: [60, 6] }, ctx.dir, "steel"); if (e.isValid) ctx.bleed(e, 3, 1);
            l.land(ctx.hitEntity(e)); l.done(); ctx.jobXp(1);
          };
          const wait = (t) => {
            if (!trap.live) return;
            const e = ctx.mobsNear(at, 1.2)[0];
            if (e) return snap(e);
            if (t >= 1200) { trap.live = false; return; }
            if (t % 40 === 0) ctx.glow(v.up(at, 0.35), "steel", { size: 0.2, life: 0.35 });
            ctx.later(4, () => wait(t + 4));
          };
          st.bearTraps.push(trap);
          while (st.bearTraps.length > 2) { const old = st.bearTraps.shift(); old.live = false; old.box?.remove(); }
          ctx.sound("random.click", at, { volume: 0.8, pitch: 0.6 });
          if (prey?.isValid) ctx.later(2, () => (prey.isValid ? snap(prey) : wait(0))); else ctx.later(6, () => wait(0));
        };
        if (ctx.fromImpact) { const e = ctx.nearest(1.5); put({ ...(e?.location ?? ctx.center) }, e); return l.promise; }
        ctx.sound("random.bow", ctx.center, { volume: 0.8, pitch: 0.6 });
        const drop = ctx.dropSpot(), a = ctx.shootArrow({ speed: 2.2, applies: true, onMob: (e) => put({ ...e.location }, e), onBlock: (loc) => put(v.add(loc, { x: 0.5, y: 1, z: 0.5 })) });
        ctx.later(30, () => { if (set) return; if (a?.isValid) a.remove(); put(drop); });   // shot at the sky
        ctx.later(80, () => { if (!st.bearTraps.length) l.done(); });
        return l.promise;
      },
    },
  },
};
