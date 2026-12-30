// Runebound Fighter: everything takes less effort.
export default {
  id: "battle_focus",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Battle Focus",
  description: "Breathe in, and see the whole fight. For a while, your techniques take less out of you.",
  level: 35,
  cost: 2,
  canCast: (ctx) => (ctx.pressed || !ctx.isOn("battleFocus") ? undefined : "~still focused"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:gold_nugget", "minecraft:glowstone_dust"],
  stats: [{ icon: "mana", value: "1 action", caption: "less each" }, { icon: "time", value: "8 sec", caption: "lasts" }],
  tools: {
    sword: {
      text: "For 8 seconds, your techniques cost 1 action less, but never less than 1. It adds up with the action you save by using two in a row.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(160), eye = () => v.up(p.location, 2.3);
        ctx.turnOn("battleFocus", end + 1);
        ctx.during("battle_focus_fx", end, 10, (k) => { const c = eye(), side = v.rotY(v.flat(p.getViewDirection()), 90); for (let j = -3; j <= 3; j++) for (const s of [-1, 1]) ctx.glow(v.add(v.add(c, v.scale(side, j * 0.13)), { x: 0, y: s * (0.17 - j * j * 0.018), z: 0 }), "gold", { size: 0.09, life: 0.55 }); ctx.glow(c, "steel", { size: k % 6 ? 0.18 : 0.05, life: 0.55 }); });   // an eye over you, and it blinks
        ctx.wave(v.up(p.location, 1.4), "gold", { radius: 1.8, count: 26, speed: -3, size: 0.15, life: 0.5 });
        ctx.sound("mob.warden.heartbeat", p.location, { volume: 1, pitch: 1.3 }); ctx.later(8, () => ctx.sound("mob.warden.heartbeat", p.location, { volume: 1, pitch: 1.3 }));
        ctx.notify("§6Focused: §7techniques cost 1 less", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
