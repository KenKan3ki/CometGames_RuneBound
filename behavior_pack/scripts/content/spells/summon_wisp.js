// Runebound Summoner: a floating wisp that shoots green bolts at mobs from the air.
import { summonFx } from "./summon_wolf.js";
export default {
  id: "summon_wisp",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Summon Wisp",
  description: "Calls a Wisp, a glowing seed in a cup of leaves. It floats near you and shoots green bolts at mobs.",
  level: 2,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#4fae3a", "#c8ffe0"] },
  recipe: ["minecraft:paper", "minecraft:glow_berries"],
  stats: [{ icon: "heal", value: "14 hearts", caption: "health" }, { icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "reach", value: "12 blocks", caption: "reach" }, { icon: "time", value: "1.5 sec", caption: "a shot" }],
  minion: "mcrpg:wisp",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The Wisp starts with 14 hearts and flies. Every 1.5 seconds it shoots a bolt at a mob up to 12 blocks away for 2.5 hearts. It grows stronger as you level up. The 25 mana it costs stays locked while it lives.",
      cast(ctx) {
        const at = ctx.v.up(ctx.mod.sub ? ctx.here : ctx.player.location, 1.5);
        const e = ctx.summon("mcrpg:wisp", at);
        if (!e) return;
        summonFx(ctx, at, "nature", "random.orb", 0.8);
        return { point: at };
      },
    },
  },
};
