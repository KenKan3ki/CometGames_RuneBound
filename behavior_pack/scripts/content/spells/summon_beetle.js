// Runebound Summoner: the one everybody wants to hit. John's model (0.48.0); what it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_beetle",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Summon Crystal Beetle",
  description: "A geode rolls up and cracks open, and it has legs. Its crystals flare, mobs can't leave it alone, and it hurts to touch.",
  level: 28,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#5b5872", "#ccacff"] },   // drawn with the bedrock-mob skill (scroll_icons_batch7)
  recipe: ["minecraft:paper", "minecraft:amethyst_shard", "minecraft:amethyst_shard", "minecraft:spider_eye"],
  stats: [{ icon: "heal", value: "22 hearts", caption: "health" }, { icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "damage", value: "1 heart", caption: "shell" }, { icon: "area", value: "8 blocks", caption: "draws in" }],
  minion: "mcrpg:crystal_beetle",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The beetle starts with 22 hearts and shoves with its horn for 2.5 hearts. Every 8 seconds its shell opens and the monsters within 8 blocks turn on it. Whatever hits it takes 1 heart from the crystals. It can't be knocked back. It grows stronger as you level up. The 35 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:crystal_beetle", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "arcane", "chime.amethyst_block", 0.6);
        // John's entrance: the geode cracks open at 0.66 s
        ctx.later(13, () => { ctx.sound("break.amethyst_cluster", at, { volume: 1, pitch: 0.7 }); ctx.shard(ctx.v.up(at, 0.6), "arcane", { count: 16, speed: 4 }); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
