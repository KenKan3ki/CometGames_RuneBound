// Runebound Rogue: takes something out of a mob's pocket from behind.
export default {
  id: "pickpocket",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["reach"], noRunes: ["opener"],   // which runes work on it (engine/runes.js)
  subText: "takes the same loot",
  name: "Pickpocket",
  description: "Sneak up behind a mob, or turn invisible first, and take something out of its pocket. What you find depends on the mob.",
  level: 13,
  cost: 15,
  canCast: (ctx) => { const e = ctx.foe(ctx.reach(3), 0.5), quiet = (t) => (ctx.pressed ? t : `~${t}`); return !e ? undefined : e.hasTag?.("mcrpg_picked") ? quiet("Its pockets are empty") : ctx.unseenBy(e) ? undefined : quiet("It sees you: get behind it"); },
  icon: { art16: true, glyph: [], colors: ["#94612f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:tripwire_hook", "minecraft:leather"],
  stats: [{ icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Works on a mob up to 3 blocks away that doesn't see you, once for each mob. You get one kind of small loot: bones from a skeleton, gunpowder from a creeper, an emerald or bread from a villager.",
      cast(ctx) {
        const { v } = ctx, e = ctx.target(ctx.reach(3), 0.5);
        if (e.nobody) { ctx.smoke(v.up(e.location, 0.9), "steel", { count: 4, speed: 0.8, size: 0.14 }); ctx.sound("armor.equip_leather", e.location, { volume: 0.7, pitch: 1.6 }); return ctx.hitEntity(e); }
        const found = ctx.pocketOf(e);
        if (!found) { ctx.refund(); return undefined; }   // a cow has no pockets
        try { e.addTag("mcrpg_picked"); } catch { /* old entity */ }
        ctx.give(found.item, found.count);
        const from = v.up(e.location, 0.9);
        for (let k = 0; k <= 5; k++) ctx.later(k, () => ctx.glow(v.add(v.add(from, v.scale(v.sub(v.up(ctx.player.location, 1), from), k / 5)), { x: 0, y: Math.sin(k / 5 * Math.PI) * 0.6, z: 0 }), "gold", { size: 0.18, life: 0.35 }));
        ctx.sound("armor.equip_leather", from, { volume: 0.7, pitch: 1.6 });
        ctx.later(5, () => ctx.sound("random.pop", ctx.player.location, { volume: 0.7, pitch: 1.5 }));
        ctx.notify(`§6You took ${found.count} ${found.item.split(":")[1].replaceAll("_", " ")}`, 50);
        return ctx.hitEntity(e);
      },
    },
  },
};
