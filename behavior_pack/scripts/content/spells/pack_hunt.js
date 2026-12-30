// Runebound Ranger: your pets, all at once.
export default {
  id: "pack_hunt",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["aid"], does: ["lasts"], noRunes: ["pet_signal"],   // which runes work on it (engine/runes.js)
  name: "Pack Hunt",
  description: "Whistle the hunt, and all your pets hit harder, run faster and go for what you aim at. Your hawk counts, and so do tamed wolves.",
  level: 31,
  cost: 35,
  canCast: (ctx) => (!ctx.pets(32).length ? (ctx.pressed ? "None of your pets is near" : "~no pet near") : ctx.pressed || !ctx.running("pack_hunt") ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#94612f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:beef", "minecraft:bone"],
  stats: [{ icon: "time", value: "10 sec", caption: "lasts" }, { icon: "damage", value: "+25%", caption: "to the mob" }, { icon: "reach", value: "32 blocks", caption: "your pets" }],
  tools: {
    bow: {
      text: "Your pets within 32 blocks get Strength II and Speed II for 10 seconds. The mob you hit or look at, up to 32 blocks away, takes 25% more damage from them in that time.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, end = ctx.lasts(200), mob = ctx.foe(32, 0.9), pets = ctx.pets(32);
        if (mob) { ctx.signalPets(mob, end); try { mob.applyDamage(1, { cause: "entityAttack", damagingEntity: ctx.player }); } catch { /* immune */ } ctx.mark(mob, end); }   // the tap: tamed wolves and the hawk go for what their owner hurts
        for (const e of pets) { ctx.effect(e, "strength", 200, 1); ctx.effect(e, "speed", 200, 1); ctx.burst(v.up(e.location, 0.8), "gold", { count: 14, speed: 3, size: 0.15, color: [1, 0.35, 0.15] }); }
        ctx.during("pack_hunt", end, 20, () => { for (const e of pets) if (e.isValid) ctx.rise(e.location, "gold", { count: 4, radius: 0.4, size: 0.12, life: 0.6, color: [1, 0.35, 0.15] }); });
        [0, 3, 6].forEach((t, k) => ctx.later(t + 1, () => ctx.sound("note.flute", ctx.player.location, { volume: 1, pitch: [1, 1.5, 2][k] })));
        ctx.sound("mob.wolf.bark", me, { volume: 0.8, pitch: 0.9 });
        return ctx.hitEntity(mob) ?? { point: v.up(me, 1) };
      },
    },
  },
};
