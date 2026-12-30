// The Butcher Table's list: which animal gives what. A new animal is one entry here (and one in tools/food/install.py, for its picture and items).
//   mobs    the mobs that leave it behind
//   item    what goes on the table: a carcass, or the game's own raw animal (chicken, rabbit, fish: those drop as always)
//   chops   what each chop gives, in order: [item, count] pairs. 4 chops at most
//   extra   what Looting on the Cleaver adds on the last chop
//   meat    what drops instead of the carcass when nobody hunted it: raw, cooked, least, most (none: nothing)
//   fireproof  it lives in lava, so standing in it doesn't cook it
// The table remembers an animal by its place in this list, so add new ones at the end and never change the order (31 at most: 22 now).
export const ANIMALS = [
  { id: "cow", mobs: ["minecraft:cow", "minecraft:mooshroom"], item: "mcrpg:cow_carcass",
    chops: [[["mcrpg:beef_loin", 1]], [["mcrpg:beef_ribs", 1]], [["minecraft:beef", 1], ["mcrpg:beef_shank", 1]], [["mcrpg:fat", 1], ["minecraft:bone", 1]]],
    extra: "minecraft:beef", meat: ["minecraft:beef", "minecraft:cooked_beef", 1, 3] },
  { id: "pig", mobs: ["minecraft:pig"], item: "mcrpg:pig_carcass",
    chops: [[["mcrpg:raw_ham", 1]], [["mcrpg:pork_belly", 1], ["mcrpg:pork_ribs", 1]], [["minecraft:porkchop", 1]], [["mcrpg:fat", 1], ["minecraft:bone", 1]]],
    extra: "minecraft:porkchop", meat: ["minecraft:porkchop", "minecraft:cooked_porkchop", 1, 3] },
  { id: "sheep", mobs: ["minecraft:sheep"], item: "mcrpg:sheep_carcass",
    chops: [[["mcrpg:leg_of_lamb", 1]], [["mcrpg:lamb_rack", 1]], [["minecraft:mutton", 1], ["mcrpg:lamb_shank", 1]], [["minecraft:bone", 1]]],
    extra: "minecraft:mutton", meat: ["minecraft:mutton", "minecraft:cooked_mutton", 1, 2] },
  { id: "goat", mobs: ["minecraft:goat"], item: "mcrpg:goat_carcass",
    chops: [[["mcrpg:goat_leg", 1]], [["mcrpg:goat_shoulder", 1], ["mcrpg:goat_meat", 1]], [["mcrpg:goat_meat", 1]], [["minecraft:bone", 1]]],
    extra: "mcrpg:goat_meat", meat: ["mcrpg:goat_meat", "mcrpg:cooked_goat_meat", 1, 2] },
  { id: "chicken", mobs: [], item: "minecraft:chicken", chops: [[["mcrpg:chicken_breast", 1]], [["mcrpg:chicken_drumstick", 2], ["mcrpg:chicken_wing", 2]]], extra: "mcrpg:chicken_drumstick" },
  { id: "rabbit", mobs: [], item: "minecraft:rabbit", chops: [[["mcrpg:rabbit_leg", 2], ["mcrpg:rabbit_saddle", 1]]], extra: "mcrpg:rabbit_leg" },
  { id: "cod", mobs: [], item: "minecraft:cod", chops: [[["mcrpg:fish_fillet", 2]]], extra: "mcrpg:fish_fillet" },
  { id: "salmon", mobs: [], item: "minecraft:salmon", chops: [[["mcrpg:fish_fillet", 2], ["mcrpg:salmon_steak", 1]]], extra: "mcrpg:fish_fillet" },
  { id: "tropical_fish", mobs: [], item: "minecraft:tropical_fish", chops: [[["mcrpg:fish_fillet", 2]]], extra: "mcrpg:fish_fillet" },
  { id: "horse", mobs: ["minecraft:horse"], item: "mcrpg:horse_carcass",
    chops: [[["mcrpg:horse_sirloin", 1]], [["mcrpg:horse_flank", 1]], [["mcrpg:horse_meat", 1]], [["mcrpg:horse_meat", 1], ["minecraft:bone", 1]]],
    extra: "mcrpg:horse_meat", meat: ["mcrpg:horse_meat", "mcrpg:horse_steak", 1, 3] },
  { id: "donkey", mobs: ["minecraft:donkey"], item: "mcrpg:donkey_carcass",
    chops: [[["mcrpg:horse_meat", 1]], [["mcrpg:horse_flank", 1]], [["mcrpg:horse_meat", 1], ["minecraft:bone", 1]]],
    extra: "mcrpg:horse_meat", meat: ["mcrpg:horse_meat", "mcrpg:horse_steak", 1, 2] },
  { id: "mule", mobs: ["minecraft:mule"], item: "mcrpg:mule_carcass",
    chops: [[["mcrpg:horse_sirloin", 1]], [["mcrpg:horse_flank", 1]], [["mcrpg:horse_meat", 1]], [["mcrpg:horse_meat", 1], ["minecraft:bone", 1]]],
    extra: "mcrpg:horse_meat", meat: ["mcrpg:horse_meat", "mcrpg:horse_steak", 1, 3] },
  { id: "camel", mobs: ["minecraft:camel"], item: "mcrpg:camel_carcass",
    chops: [[["mcrpg:camel_hump", 1]], [["mcrpg:camel_brisket", 1]], [["mcrpg:camel_meat", 1]], [["mcrpg:camel_meat", 1], ["mcrpg:fat", 2], ["minecraft:bone", 1]]],
    extra: "mcrpg:camel_meat", meat: ["mcrpg:camel_meat", "mcrpg:camel_roast", 1, 3] },
  { id: "llama", mobs: ["minecraft:llama", "minecraft:trader_llama"], item: "mcrpg:llama_carcass",
    chops: [[["mcrpg:llama_shoulder", 1]], [["mcrpg:llama_neck", 1]], [["mcrpg:llama_meat", 2]], [["minecraft:bone", 1]]],
    extra: "mcrpg:llama_meat", meat: ["mcrpg:llama_meat", "mcrpg:llama_jerky", 1, 2] },
  { id: "hoglin", mobs: ["minecraft:hoglin"], item: "mcrpg:hoglin_carcass",
    chops: [[["mcrpg:hoglin_ham", 1]], [["mcrpg:hoglin_ribs", 1]], [["mcrpg:hoglin_ham", 1], ["minecraft:porkchop", 1]], [["mcrpg:hoglin_cheek", 1], ["mcrpg:fat", 1], ["minecraft:bone", 1]]],
    extra: "minecraft:porkchop", meat: ["minecraft:porkchop", "minecraft:cooked_porkchop", 2, 4] },
  { id: "polar_bear", mobs: ["minecraft:polar_bear"], item: "mcrpg:polar_bear_carcass",
    chops: [[["mcrpg:bear_loin", 1]], [["mcrpg:bear_meat", 1]], [["mcrpg:bear_paw", 2]], [["mcrpg:bear_meat", 1], ["mcrpg:fat", 2], ["minecraft:bone", 1]]],
    extra: "mcrpg:bear_meat", meat: ["mcrpg:bear_meat", "mcrpg:bear_roast", 1, 2] },
  { id: "turtle", mobs: ["minecraft:turtle"], item: "mcrpg:turtle_carcass",
    chops: [[["mcrpg:turtle_flipper", 2], ["mcrpg:turtle_tail", 1]], [["mcrpg:turtle_flipper", 2], ["mcrpg:turtle_neck", 1]]],
    extra: "mcrpg:turtle_flipper", meat: ["mcrpg:turtle_flipper", "mcrpg:grilled_turtle_flipper", 1, 2] },
  { id: "armadillo", mobs: ["minecraft:armadillo"], item: "mcrpg:armadillo_carcass",
    chops: [[["mcrpg:armadillo_leg", 2]], [["mcrpg:armadillo_meat", 1], ["minecraft:bone", 1]]],
    extra: "mcrpg:armadillo_meat", meat: ["mcrpg:armadillo_meat", "mcrpg:armadillo_in_shell", 1, 1] },
  { id: "sniffer", mobs: ["minecraft:sniffer"], item: "mcrpg:sniffer_carcass",
    chops: [[["mcrpg:sniffer_rib_steak", 1]], [["mcrpg:sniffer_steak", 2]], [["mcrpg:sniffer_steak", 1], ["mcrpg:fat", 1]], [["mcrpg:sniffer_tongue", 1], ["minecraft:bone", 1]]],
    extra: "mcrpg:sniffer_steak", meat: ["mcrpg:sniffer_steak", "mcrpg:herbed_sniffer_steak", 1, 3] },
  { id: "strider", mobs: ["minecraft:strider"], item: "mcrpg:strider_carcass",
    chops: [[["mcrpg:strider_leg", 2]], [["mcrpg:strider_fillet", 1]]],
    extra: "mcrpg:strider_leg", meat: ["mcrpg:strider_leg", "mcrpg:roast_strider_leg", 1, 1], fireproof: true },
  { id: "squid", mobs: ["minecraft:squid", "minecraft:glow_squid"], item: "mcrpg:squid_carcass",
    chops: [[["mcrpg:squid_tentacle", 2]], [["mcrpg:squid_tentacle", 2], ["mcrpg:squid_tube", 1]]],
    extra: "mcrpg:squid_tentacle", meat: ["mcrpg:squid_tentacle", "mcrpg:grilled_tentacle", 1, 2] },
  { id: "dunelatch", mobs: ["mcrpg:dunelatch"], item: "mcrpg:dunelatch_carcass",
    chops: [[["mcrpg:dunelatch_leg", 2]], [["mcrpg:dunelatch_leg", 2], ["mcrpg:dunelatch_body", 1]]],
    extra: "mcrpg:dunelatch_leg", meat: ["mcrpg:dunelatch_leg", "mcrpg:roast_dunelatch_leg", 1, 1] },
];
export const BY_ITEM = new Map(ANIMALS.map((a) => [a.item, a]));
export const BY_MOB = new Map(ANIMALS.flatMap((a) => a.mobs.map((m) => [m, a])));

// ---- How the table writes it down ----
// A block state holds 16 values at most, so an animal's number is split over two states: 16 * high + low. 0 = the table is empty.
export const LOW = "mcrpg:animal", HIGH = "mcrpg:animal_more", CHOPS = "mcrpg:chops";
/** What lies on a table: { animal, chops } (animal undefined: nothing). */
export function onTable(permutation) {
  const n = (permutation.getState(HIGH) ? 16 : 0) + (permutation.getState(LOW) ?? 0);
  return { animal: ANIMALS[n - 1], chops: permutation.getState(CHOPS) ?? 0 };
}
/** The same table with this animal on it, `chops` chops in (no animal: an empty table). */
export function withAnimal(permutation, animal, chops = 0) {
  const n = animal ? ANIMALS.indexOf(animal) + 1 : 0;
  return permutation.withState(LOW, n % 16).withState(HIGH, n >= 16).withState(CHOPS, animal ? chops : 0);
}
/** What's still on a table: the whole animal if nobody has chopped yet, the pieces that are left otherwise. */
export function leftOn(permutation) {
  const { animal, chops } = onTable(permutation);
  return !animal ? [] : chops === 0 ? [[animal.item, 1]] : animal.chops.slice(chops).flat();
}
