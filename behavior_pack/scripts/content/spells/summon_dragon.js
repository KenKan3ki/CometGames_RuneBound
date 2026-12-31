// Runebound Summoner: the last thing a Summoner learns to call. John's model (0.48.0); what it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_dragon",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "void",
  name: "Summon Spirit Dragon",
  description: "Old bones come together out of the air, and a ghost of blue glass closes over them. It breathes soul fire. Good on Hold right-click.",
  level: 50,
  cost: 80,
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#a2f2ea"] },   // drawn with the bedrock-mob skill (scroll_icons_batch7)
  recipe: ["minecraft:paper", "minecraft:bone_block", "minecraft:ender_pearl", "minecraft:glowstone_dust"],
  stats: [{ icon: "heal", value: "60 hearts", caption: "health" }, { icon: "damage", value: "10 hearts", caption: "a second" }, { icon: "time", value: "3 sec", caption: "a breath" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  minion: "mcrpg:spirit_dragon",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The dragon starts with 60 hearts, flies and can't be knocked back. Every 5 seconds it breathes soul fire for 3 seconds: everything in a line of 8 blocks takes 10 hearts a second. It grows stronger as you level up. The 80 mana it costs stays locked while it lives, so it comes alone.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:spirit_dragon", spotNear(ctx.player, 4));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "void", "mob.wither.spawn", 1.6);
        // John's entrance: the bones come from 0.28 s, the skin from 1.34 s
        for (const t of [6, 11, 16, 21]) ctx.later(t, () => ctx.sound("mob.skeleton.step", at, { volume: 1, pitch: 0.5 }));
        ctx.later(27, () => { ctx.sound("mob.enderdragon.growl", at, { volume: 0.7, pitch: 1.3 }); ctx.wave(ctx.v.up(at, 0.8), "void", { radius: 0.6, count: 44, speed: 8, size: 0.2, life: 0.6 }); if (ctx.near({ location: at }, 10)) ctx.shake(0.15, 0.5); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
