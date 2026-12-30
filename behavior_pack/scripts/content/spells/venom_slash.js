// Runebound Rogue: a quick slash that poisons.
export default {
  id: "venom_slash",
  type: "spell",
  kind: "strike",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike", "area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Venom Slash",
  description: "A quick slash that poisons every mob in front of you.",
  level: 2,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#4f9a3a", "#c4cbd2"] },
  recipe: ["minecraft:paper", "minecraft:spider_eye"],
  stats: [{ icon: "damage", value: "1 heart", caption: "damage" }, { icon: "time", value: "5 sec", caption: "poisoned" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    dagger: {
      text: "Every mob within 3 blocks in front of you takes 1 heart and gets Poison II for 5 seconds. Gives 1 combo point.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, fwd = ctx.flatDir, r = ctx.area(3);
        ctx.slash("poison", "sweep", r);
        ctx.sound("item.spear.attack_miss", me, { volume: 0.7, pitch: 1.5 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          if (v.dot(v.norm(v.flat(v.sub(e.location, me))), fwd) < 0.3) continue;
          ctx.apply(e, { damage: 2, effects: [["poison", 100, 1]] }, fwd, "poison");
          first ??= e;
        }
        if (first) ctx.addCombo(1);
        return ctx.hitEntity(first);
      },
    },
  },
};
