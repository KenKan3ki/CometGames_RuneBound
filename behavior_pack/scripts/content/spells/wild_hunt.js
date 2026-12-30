// Runebound Ranger: the pack that hunts the sky.
export default {
  id: "wild_hunt",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["linger", "twin"],   // which runes work on it (engine/runes.js)
  name: "The Wild Hunt",
  description: "Four white hounds with red ears and a hawk come out of the mist. They hunt with you for a while, and then the mist takes them back.",
  level: 50,
  cost: 53,
  icon: { art16: true, glyph: [], colors: ["#eef1f3", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:feather", "minecraft:amethyst_shard"],
  stats: [{ icon: "damage", value: "1 heart", caption: "a bite" }, { icon: "damage", value: "2 hearts", caption: "a dive" }, { icon: "area", value: "16 blocks", caption: "area" }, { icon: "time", value: "15 sec", caption: "lasts" }],
  tools: {
    bow: {
      text: "For 15 seconds, four hounds run down mobs within 16 blocks of you: each bites every 2 seconds for 1 heart and slows its prey. The hawk dives every 3 seconds for 2 hearts. They can't be hurt, and they go after what you hit first.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(16), ticks = ctx.lasts(300), hit = ctx.ticking(), l = ctx.landLater(), me = () => ctx.player.location;
        let prey = ctx.event?.mob ?? ctx.foe(r, 0.7), biting = false;
        ctx.onDealt("hunt", ticks, (e) => { if (e.isValid && !biting) prey = e; });
        const bite = (e, damage, dir) => { biting = true; hit.apply(e, { damage, slow: [30, 0] }, dir, "steel"); biting = false; l.land(ctx.hitEntity(e)); };
        ctx.sound("raid.horn", me(), { volume: 0.7, pitch: 0.8 }); ctx.sound("mob.wolf.growl", me(), { volume: 1, pitch: 0.6 });
        const mist = (at, n = 10) => ctx.smoke(v.up(at, 0.5), "frost", { count: n, speed: 1, size: 0.45, radius: 0.7, color: [0.72, 0.95, 0.9] });
        let all = [];
        const pack = [0, 1, 2, 3].map((k) => { const pos = ctx.groundAt(v.add(me(), v.scale(v.rotY(ctx.flatDir, 60 + k * 80), 2.4))); mist(pos); return { k, pos, next: 14 + k * 9, box: ctx.model("hunt_hound", pos, { dir: ctx.flatDir }) }; });
        const hawk = { pos: v.up(me(), 4), next: 25, box: ctx.model("hunt_hawk", v.up(me(), 4), { dir: ctx.flatDir }) };
        mist(hawk.pos);
        ctx.during("hunt", ticks, 1, (t) => {
          if (t % 5 === 0) { const list = ctx.mobsNear(me(), r).sort((a, b) => v.dist(a.location, me()) - v.dist(b.location, me())); if (!prey?.isValid || v.dist(prey.location, me()) > r) prey = list[0]; all = prey ? [prey, ...list.filter((e) => e.id !== prey.id)] : list; }
          for (const h of pack) {
            const e = all[h.k % (all.length || 1)], a = t * 0.06 + h.k * Math.PI / 2, c = e?.isValid ? e.location : me(), ring = e?.isValid ? (t >= h.next - 6 && t <= h.next ? 0.9 : 2.1) : 3;
            const d = v.sub(v.add(c, { x: Math.cos(a) * ring, y: 0, z: Math.sin(a) * ring }), h.pos), far = Math.hypot(d.x, d.z), step = Math.min(far, 0.62), was = h.pos;
            if (far > 0.05) h.pos = v.add(h.pos, { x: d.x / far * step, y: 0, z: d.z / far * step });
            if (t % 3 === 0) { const y = ctx.groundAt({ ...h.pos, y: Math.max(h.pos.y, c.y) + 1 }).y; h.pos = { ...h.pos, y: Math.abs(y - c.y) > 1.6 && far < 4 ? c.y : y }; }   // not up the wall behind its prey
            const near = e?.isValid && v.dist(h.pos, e.location) < 2.6;
            h.box?.move(h.pos, near && t >= h.next - 8 ? v.flat(v.sub(e.location, h.pos)) : v.flat(far > 0.05 ? v.sub(h.pos, was) : ctx.flatDir));
            if (t % 8 === h.k * 2) ctx.glow(v.up(h.pos, 0.15), "frost", { size: 0.3, life: 0.5, color: [0.72, 0.95, 0.9] });
            if (near && t >= h.next) {
              h.next = t + 40; bite(e, 2, v.sub(e.location, h.pos));
              ctx.sound("mob.wolf.growl", h.pos, { volume: 0.5, pitch: 1.1 }); ctx.burst(v.up(e.location, 0.8), "blood", { count: 6, speed: 2.5, size: 0.11 });
            }
          }
          const e = all[0], up = v.add(e?.isValid ? e.location : me(), { x: Math.cos(t * 0.09) * 3.4, y: 4.2, z: Math.sin(t * 0.09) * 3.4 }), dive = e?.isValid && t >= hawk.next - 8 && t <= hawk.next, to = dive ? v.up(e.location, 1) : up, d = v.sub(to, hawk.pos), far = v.len(d);
          if (far > 0.05) { const go = v.scale(d, Math.min(1, (dive ? Math.max(1, far / Math.max(1, hawk.next - t + 1)) : 0.55) / far)); hawk.pos = v.add(hawk.pos, go); hawk.box?.move(hawk.pos, v.norm(go)); }
          if (e?.isValid && t >= hawk.next) {
            hawk.next = t + 60; bite(e, 4, v.sub(e.location, hawk.pos));
            ctx.sound("mob.phantom.swoop", hawk.pos, { volume: 0.8, pitch: 1.3 }); ctx.burst(v.up(e.location, 1.2), "wind", { count: 12, speed: 4, size: 0.14 });
          } else if (t >= hawk.next) hawk.next = t + 5;
        });
        const mine = ctx.state().during.hunt;
        const over = () => {   // the time is up, or a new hunt has taken its place
          if (ctx.running("hunt") > 0 && ctx.state().during.hunt === mine) return ctx.later(5, over);
          for (const h of [...pack, hawk]) h.box?.remove();
          l.done();
        };
        over();
        return l.promise;
      },
    },
  },
};
