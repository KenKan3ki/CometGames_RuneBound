// Runebound Mage: a snowstorm over a wide spot.
export default {
  id: "blizzard",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts", "reach"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Blizzard",
  description: "Call a snowstorm down on a wide spot. It hurts and chills everything in it for as long as it blows. A wet mob freezes solid.",
  level: 22,
  cost: 45,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:snowball", "minecraft:snowball", "minecraft:ice"],
  stats: [{ icon: "damage", value: "1 heart", caption: "a second" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "5 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Falls up to 16 blocks away, where you look. For 8 seconds, mobs within 5 blocks of its middle take 1 heart a second, are Chilled and walk slower.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point);
        const first = ctx.mobsNear(at, ctx.area(5))[0], sure = ctx.sure();
        ctx.sound("mob.breeze.shoot", at, { volume: 0.8, pitch: 0.6 });
        ctx.zone(at, { radius: 5, seconds: 8, every: 20, element: "frost", hits: { damage: 2, slow: [30, 1] },
          look: (c, p, r) => { for (let j = 0; j < 5; j++) ctx.later(j * 4, () => {
            for (let k = 0; k < 6; k++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r, x = Math.cos(a) * d, z = Math.sin(a) * d; ctx.streak(v.add(p, { x: x - 0.8, y: 4.5, z }), v.add(p, { x, y: 0.3, z }), "frost", { step: 0.55, size: 0.15 }); }
            ctx.smoke(v.up(p, 4.4), "frost", { count: 7, speed: 0.4, size: 0.5, radius: r * 0.7, life: 0.9, color: [0.8, 0.86, 0.95] });
          }); ctx.sound("random.glass", p, { volume: 0.25, pitch: 1.6 }); },
          onPulse: (c, p, mobs) => { for (const m of mobs) if (m.isValid) sure.with({ mod: { ...sure.mod, runes: [] } }).apply(m, {}, v.sub(m.location, p), "frost"); } });   // the Chilled mark, so Fire melts and Wet freezes
        return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
      },
    },
  },
};
