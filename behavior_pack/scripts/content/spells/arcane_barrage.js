import { system } from "@minecraft/server";
// Runebound Mage: five orbs, one after the other.
export default {
  id: "arcane_barrage",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["orbit", "skyfall", "homing", "catalyst"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Arcane Barrage",
  description: "Five orbs circle you. Then they fire one by one at where you're looking, and bend toward mobs on the way.",
  level: 33,
  cost: 40,
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#ccacff"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:amethyst_shard", "minecraft:lapis_lazuli", "minecraft:lapis_lazuli"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "each orb" }, { icon: "damage", value: "5", caption: "orbs" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "5 orbs. The first fires after half a second, and the others follow. Each one flies up to 24 blocks and deals 2 hearts.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, n = 5, sure = ctx.sure(), l = ctx.landLater();
        let left = n;
        const spot = (k, t) => { const a = t * 0.3 + k * 2 * Math.PI / n; return v.add(ctx.fromImpact ? ctx.center : p.location, { x: Math.cos(a) * 1.2, y: 0.7, z: Math.sin(a) * 1.2 }); };   // round your waist: at eye height the models would cover what you see
        ctx.sound("beacon.power", p.location, { volume: 0.7, pitch: 1.6 });
        for (let k = 0; k < n; k++) {
          const go = 10 + k * 6;
          const orb = ctx.model("bolt_star", spot(k, 0), { scale: 0.5 });
          for (let t = 1; t < go; t++) ctx.later(t, () => orb?.move(spot(k, t)));
          system.runTimeout(() => orb?.remove(), go);   // also when you leave
          ctx.later(go, () => {
            const from = ctx.fromImpact ? v.up(ctx.center, 1.5) : v.add(p.getHeadLocation(), v.scale(v.rotY(v.flat(p.getViewDirection()), k % 2 ? 90 : -90), 0.5)), aim = sure.with({ origin: p.getHeadLocation(), dir: p.getViewDirection() });
            const target = ctx.fromImpact ? ctx.nearest(8) : aim.nearestInFront(ctx.reach(24), 0.9), dir = target ? v.norm(v.sub(v.up(target.location, 1), from)) : aim.dir;
            ctx.sound("mob.shulker.shoot", from, { volume: 0.6, pitch: 1.3 + k * 0.08 });
            sure.bolt({ element: "arcane", style: "wake", mote: "twinkle", from, dir, speed: 1.6, range: ctx.reach(24), homing: 5, size: 0.2, model: "bolt_star", modelScale: 0.8, hits: { damage: 4, knock: 0.1 } })?.then((h) => { l.land(h); if (--left === 0) l.done(); });
          });
        }
        return l.promise;
      },
    },
  },
};
