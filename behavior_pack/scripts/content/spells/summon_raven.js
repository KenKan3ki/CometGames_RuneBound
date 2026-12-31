// Runebound Summoner: a piece of the storm, with claws. John's model (0.48.0); what it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_raven",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "storm",
  name: "Summon Storm Raven",
  description: "Lightning strikes, and where it struck there's a raven. It circles above you and dives on whatever you fight.",
  level: 21,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#343f74", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch7)
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:copper_ingot"],
  stats: [{ icon: "heal", value: "14 hearts", caption: "health" }, { icon: "damage", value: "4 hearts", caption: "a dive" }],
  minion: "mcrpg:storm_raven",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The raven starts with 14 hearts, flies, and dives for 4 hearts. Its claws carry lightning: a wet mob is Shocked, and the bolt jumps to other wet mobs near it. It grows stronger as you level up. The 25 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:storm_raven", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "storm", "random.orb", 0.6);
        // John's entrance: it strikes down at 0.24 s
        ctx.later(5, () => { ctx.sound("ambient.weather.lightning.impact", at, { volume: 0.5, pitch: 1.4 }); ctx.wave(ctx.v.up(at, 0.2), "storm", { radius: 0.4, count: 30, speed: 6, size: 0.18, life: 0.4 }); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
