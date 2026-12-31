// Runebound Summoner, basic skill: the one every new Summoner gets on the first-start screen. Easy to craft again.
const summonFx = (ctx, at, element, sound, pitch) => {
  const { v } = ctx;
  ctx.wave(v.up(at, 0.1), element, { radius: 0.4, count: 30, speed: 2.5, size: 0.16, life: 0.5 });
  ctx.rise(v.up(at, 0.1), element, { count: 24, radius: 0.8, size: 0.14, life: 1 });
  ctx.sound(sound, at, { volume: 1, pitch });
};
export { summonFx };
export default {
  id: "summon_wolf",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Summon Spirit Wolf",
  description: "Calls a Spirit Wolf made of blue fire. It follows you, guards you and bites the mobs near you.",
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#3f8fd0", "#bff4ff"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:bone"],
  stats: [{ icon: "heal", value: "12 hearts", caption: "health" }, { icon: "damage", value: "3 hearts", caption: "damage" }],
  minion: "mcrpg:spirit_wolf",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The wolf starts with 12 hearts, runs fast and bites for 3 hearts. It grows stronger as you level up. The 20 mana it costs stays locked while it lives. You can lock up to 80 mana in all; past that, your oldest minion fades.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:spirit_wolf");
        if (!e) return;
        summonFx(ctx, e.location, "frost", "mob.blaze.shoot", 1.6);
        // John's summon animation: it bursts through the soul fire, lands and shakes, then howls at 1.7 s
        const at = e.location;
        ctx.later(34, () => ctx.sound("mob.wolf.big.growl", at, { volume: 1, pitch: 1.2 }));
        return { point: ctx.v.up(e.location, 0.5) };
      },
    },
  },
};
