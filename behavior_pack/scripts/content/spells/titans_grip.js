// Runebound Vanguard: put it down. No, over there.
export default {
  id: "titans_grip",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["strike"], does: ["damage", "hits", "reach"], noRunes: ["force"],   // which runes work on it (engine/runes.js)
  name: "Titan's Grip",
  description: "Grab a mob, hold it up in front of you so everyone can see, and throw it at its friends. Too big for bosses.",
  level: 44,
  cost: 50,
  twinDelay: 90,
  canCast: (ctx) => (!ctx.running("titans_grip") ? undefined : ctx.pressed ? "Your hands are full" : "~hands full"),
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#55a036"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:leather", "minecraft:piston"],
  stats: [{ icon: "damage", value: "6 hearts", caption: "the throw" }, { icon: "damage", value: "3 hearts", caption: "around it" }, { icon: "time", value: "3 sec", caption: "held" }, { icon: "reach", value: "5 blocks", caption: "reach" }],
  tools: {
    mace: {
      text: "The mob you look at, up to 5 blocks away, is held in front of you for 3 seconds and can't do anything. Then it flies where you look: it takes 6 hearts when it lands, and mobs within 2.5 blocks of it take 3 hearts.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, e = ctx.target(ctx.reach(5), 0.5), l = ctx.landLater(), sure = ctx.sure(), hold = 60;
        if (ctx.isBoss(e)) { ctx.refund(); return undefined; }   // too big to hold
        let gone = false;
        ctx.stun(e, hold / (ctx.mod.lastMult ?? 1));
        ctx.sound("mob.irongolem.throw", p.location, { volume: 1, pitch: 0.6 }); ctx.sound("armor.equip_netherite", p.location, { volume: 1, pitch: 0.6 });
        const hands = (side) => { const c = v.up(e.location, 0.8); for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) ctx.glow(v.add(v.up(c, j * 0.32), v.scale(side, s * 0.6)), "steel", { size: 0.3, life: 0.25, color: [0.55, 0.57, 0.62] }); };   // two hands of stone round it
        if (e.nobody) { hands(v.rotY(ctx.flatDir, 90)); return ctx.hitEntity(e); }
        ctx.during("titans_grip", hold, 1, (k) => {
          if (gone || !ctx.carry(e)) return;
          if (k % 4) return;
          hands(v.rotY(v.flat(p.getViewDirection()), 90));
        });
        ctx.later(hold + 2, () => {
          gone = true;
          if (!e.isValid) { l.done(); return; }
          const dir = v.flat(p.getViewDirection()); let down = false;
          ctx.push(e, v.scale(dir, 2.3), 0.4);
          ctx.sound("mace.smash_air", p.location, { volume: 1, pitch: 0.8 });
          const crash = () => {
            if (down) return;
            down = true;
            if (e.isValid) {
              const at = { ...e.location };
              ctx.wave(v.up(at, 0.2), "earth", { radius: 0.4, count: 30, speed: 6, size: 0.24, life: 0.4 }); ctx.debris(v.up(at, 0.2), "earth", { count: 18, speed: 5, size: 0.11 });
              ctx.sound("mace.heavy_smash_ground", at, { volume: 1, pitch: 1 }); if (ctx.near(e, 10)) ctx.shake(0.18, 0.25);
              for (const o of ctx.mobsNear(at, 2.5)) if (o.id !== e.id) sure.hurt(o, 6, "entityAttack", "steel");
              sure.apply(e, { damage: 12 }, dir, "steel"); l.land(ctx.hitEntity(e));
            }
            l.done();
          };
          for (let t = 1; t <= 18; t++) ctx.later(t, () => {
            if (down || !e.isValid) { if (!down && t === 18) crash(); return; }
            if (t % 2) ctx.smoke(v.up(e.location, 0.6), "wind", { count: 2, speed: 0.4, size: 0.24 });
            let floor = false; try { floor = e.isOnGround; } catch { /* gone */ }
            if (t === 18 || (t > 5 && floor) || (t > 1 && ctx.wall(1.1, v.up(e.location, 0.6), dir))) crash();
          });
        });
        return l.promise;
      },
    },
  },
};
