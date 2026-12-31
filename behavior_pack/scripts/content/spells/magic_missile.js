// Runebound Mage: three small darts that find a mob by themselves.
export default {
  id: "magic_missile",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["catalyst"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Magic Missile",
  description: "Fire three small darts one after the other. They turn toward mobs by themselves, so you hardly need to aim.",
  level: 5,
  cost: 12,
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#ccacff"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:lapis_lazuli", "minecraft:lapis_lazuli"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each dart" }, { icon: "damage", value: "3", caption: "darts" }, { icon: "reach", value: "20 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Fires 3 darts that curve toward the mobs ahead of you, up to 20 blocks away. Each one deals 1 heart, also when all of them hit the same mob.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), all = ctx.sure();   // sure: three hits in a row on one mob all count
        let left = 3;
        [-24, 24, 0].forEach((deg, k) => ctx.later(k * 3 + 1, () => {
          const from = ctx.fromImpact ? ctx.origin : ctx.player.getHeadLocation();
          all.bolt({ from, dir: v.norm(v.add(v.rotY(ctx.dir, deg), { x: 0, y: k === 2 ? 0.22 : 0.06, z: 0 })), element: "arcane", style: "wake", mote: "twinkle", speed: 1.1, range: 20, homing: 11, size: 0.17, model: "bolt_shard", modelScale: 0.45,
            hits: { damage: 2 }, burstCount: 8 }).then((hit) => { l.land(hit); if (--left === 0) l.done(); });
        }));
        return l.promise;
      },
    },
  },
};
