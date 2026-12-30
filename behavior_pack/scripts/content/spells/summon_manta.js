// Runebound Summoner: the night sky, and you on its back. John's model (0.48.0); what it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
import { halfRide } from "../../engine/beasts.js";
export default {
  id: "summon_manta",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  subText: ["carries you all the same", "stays half as long", "locks half the mana"],
  element: "wind",
  name: "Summon Sky Manta",
  description: "A star falls and unfolds its wings. Climb on: for a minute the sky is yours. Good on Hold right-click.",
  level: 35,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#343f74", "#a4d2f8"] },   // drawn with the bedrock-mob skill (scroll_icons_batch7)
  recipe: ["minecraft:paper", "minecraft:phantom_membrane", "minecraft:nautilus_shell"],
  stats: [{ icon: "heal", value: "20 hearts", caption: "health" }, { icon: "time", value: "60 sec", caption: "stays" }],
  minion: "mcrpg:sky_manta",   // how much mana it locks: MINIONS in engine/summons.js
  tools: {
    staff: {
      text: "Tap the manta to get on. It flies where you look, and jump takes you up. It stays for 60 seconds, starts with 20 hearts, and doesn't fight. If it leaves while you're on it, or you get off in the air, you float down. To send it away, crouch and tap it with an empty hand. It grows stronger as you level up. While it's here, 60 of your mana stays locked.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:sky_manta", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        if (ctx.mod.sub) halfRide(e);
        summonFx(ctx, at, "wind", "random.orb", 1.4);
        // John's entrance: the star falls until 0.76 s
        ctx.later(15, () => { ctx.sound("beacon.power", at, { volume: 0.5, pitch: 1.6 }); ctx.sound("mob.phantom.flap", at, { volume: 1, pitch: 0.7 }); ctx.wave(ctx.v.up(at, 0.5), "wind", { radius: 0.5, count: 30, speed: 5, size: 0.16, life: 0.5 }); });
        ctx.later(40, () => ctx.notify("§bTap your Sky Manta to ride it"));
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
