// Runebound Rogue: a wire, from behind.
export default {
  id: "garrote",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["damage", "hits", "lasts"], noRunes: ["opener"],   // which runes work on it (engine/runes.js)
  name: "Garrote",
  description: "A wire around the neck of a mob that didn't see you coming. It hurts for a while and leaves it weak.",
  level: 24,
  cost: 25,
  canCast: (ctx) => { const e = ctx.foe(3, 0.5), quiet = (t) => (ctx.pressed ? t : `~${t}`); return !e || ctx.unseenBy(e) ? undefined : quiet("It sees you: get behind it"); },
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:string", "minecraft:string"],
  stats: [{ icon: "damage", value: "1 heart", caption: "a second" }, { icon: "time", value: "6 sec", caption: "lasts" }, { icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Only on a mob up to 3 blocks away that doesn't see you: from behind, or out of Vanish. It takes 1 heart a second for 6 seconds and has Weakness for as long.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(3, 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const hit = ctx.ticking(), neck = () => v.up(e.location, Math.max(0.5, ctx.headOf(e) - 0.75));
        ctx.sure().apply(e, { effects: [["weakness", 120, 0]] }, ctx.flatDir, "steel");
        const n = Math.max(1, Math.round(ctx.lasts(120) / 20));
        for (let k = 0; k < n; k++) ctx.later(k * 20 + 1, () => {
          if (!e.isValid) return;
          hit.hurt(e, 2, "entityAttack", "steel");
          if (!e.isValid) return;
          ctx.wave(neck(), "steel", { radius: 0.42, count: 16, speed: -0.3, size: 0.1, life: 0.6 });
          ctx.burst(neck(), "fire", { count: 5, speed: 1.4, size: 0.09, color: [0.75, 0.05, 0.05] });
          ctx.sound("armor.equip_chain", e.location, { volume: 0.4, pitch: 1.7 });
        });
        ctx.addCombo(1);
        ctx.sound("leashknot.place", e.location, { volume: 1, pitch: 0.7 });
        return ctx.hitEntity(e);
      },
    },
  },
};
