// Runebound Fighter: five swords, one line.
export default {
  id: "sword_wall",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["area"], does: ["damage", "hits", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  name: "Sword Wall",
  description: "Raise your sword, and five more come down out of the sky. They stand in an arc in front of you, and nothing crosses it unhurt.",
  level: 41,
  cost: 3,
  icon: { art16: true, glyph: [], colors: ["#b9bfc6", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:iron_sword", "minecraft:iron_sword", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "each time" }, { icon: "time", value: "6 sec", caption: "lasts" }, { icon: "area", value: "3 blocks", caption: "in front" }],
  tools: {
    sword: {
      text: "Five blades stand in an arc 3 blocks in front of you for 6 seconds. A mob that touches the line takes 2 hearts and gets Slowness II, once a second for as long as it stays there.",
      cast(ctx) {
        const { v } = ctx, dir = ctx.flatDir, r = 3, me = ctx.groundAt(ctx.fromImpact ? v.add(ctx.here, v.scale(dir, -r)) : ctx.here), ticks = ctx.lasts(120), sure = ctx.ticking(), next = new Map(), l = ctx.landLater();
        ctx.plant("swords", "sword_wall", me, ctx.running("swords") + ticks, { dir });
        ctx.sound("item.trident.thunder", me, { volume: 0.25, pitch: 1.8 }); ctx.sound("item.spear.attack_miss", me, { volume: 1, pitch: 0.6 });
        for (let k = 0; k < 5; k++) ctx.later(4 + Math.round(k * 1.4), () => { const q = v.add(me, v.scale(v.rotY(dir, (k - 2) * 24), r)); ctx.sound("random.anvil_land", q, { volume: 0.35, pitch: 1.3 + k * 0.08 }); ctx.debris(q, "earth", { count: 8, speed: 3.5 }); ctx.streak(v.up(q, 7), v.up(q, 1), "steel", { step: 0.6, size: 0.16, life: 0.2 }); });
        ctx.during("swords", ticks, 4, (k) => {
          if (k === 0) return;   // still in the air
          for (const e of ctx.mobsNear(me, r + 1.2)) {
            const d = v.sub(e.location, me), far = Math.hypot(d.x, d.z);
            if (far < r - 1.1 || Math.abs(d.y) > 2.5 || v.dot(v.flat(d), dir) < 0.5 || (next.get(e.id) ?? -1) > k) continue;
            next.set(e.id, k + 5);
            sure.apply(e, { damage: 4, slow: [30, 1] }, d, "steel"); l.land(ctx.hitEntity(e));
            ctx.burst(v.up(e.location, 1), "steel", { count: 8, speed: 3, size: 0.13 }); ctx.sound("item.trident.hit", e.location, { volume: 0.7, pitch: 1.3 });
          }
        });
        ctx.later(ticks + 5, () => l.done());
        return l.promise;
      },
    },
  },
};
