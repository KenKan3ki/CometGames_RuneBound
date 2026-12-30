// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
import { hostile } from "../../engine/levels.js";

export default {
  id: "trophy",
  type: "seal",
  goesOn: "weapon",
  name: "Trophy",
  description: "Put it on your class weapon. It counts the hostile mobs this weapon kills. Every 100 makes it deal 1% more damage, up to 5%.",
  icon: { glyph: ["########", "#.####.#", "#.#+##.#", ".##+###.", "..####..", "...##...", "...##...", "..####.."], colors: ["#4a4fa0", "#ffd45a"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:frame"],
  details: ["The count is on the weapon, and stays when you take the seal off. Your weapon, arrows and skills all count.", "Kills by your minions and risen count too."],
  onKill(ctx, mob) {
    if (!hostile(mob)) return;
    const n = ctx.countTrophy();
    if (n % 100 === 0 && n > 0) ctx.notify(`§6Trophy: §7${n} kills${n <= 500 ? `, ${n / 100}% more damage` : ""}`);
  },
  extraDamage(ctx, mob, hit) { return hit.damage * 0.01 * Math.min(5, Math.floor(ctx.trophyKills() / 100)); },
};
