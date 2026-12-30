// Runebound seal: the way to keep an item (and the skills saved on it) through death. Shatters when it does.
export default {
  id: "soulbound",
  type: "seal",
  name: "Soulbound",
  description: "When you die, the item this seal is on comes back to you when you respawn. The seal shatters.",
  icon: { glyph: ["..####..", ".######.", "##.##.##", "########", "########", "########", "#.##.##.", "........"], colors: ["#0b7285", "#99e9f2"] },
  recipe: ["minecraft:totem_of_undying", "minecraft:echo_shard", "minecraft:book"],
  savesItem: true,
  singleUse: true,
};
