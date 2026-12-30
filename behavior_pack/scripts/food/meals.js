// The kitchen's meals (0.31.0, 20 more in 0.35.0): one line each. A new meal is a line here and a picture; tools/food/install_kitchen.py makes its item from it.
//   kind     how it's eaten and what it gives (KINDS)        level   the Cooking level it takes
//   fills    hunger icons, of 10                             needs   what goes in, a number after an item means more than one
export const KINDS = {
  handheld: { name: "Handheld", tab: "Handheld", seconds: 0, eat: 0.8, saturation: 1, stack: 64, gives: "eaten in half the time" },
  bowl: { name: "Bowl", tab: "Bowls", seconds: 300, eat: 1.6, saturation: 0.7, stack: 16, gives: "class bar fills 15% faster" },
  plate: { name: "Plate", tab: "Plates", seconds: 480, eat: 1.6, saturation: 0.9, stack: 16, gives: "2 more hearts" },
  sweet: { name: "Sweet", tab: "Sweets", seconds: 300, eat: 1.6, saturation: 0.3, stack: 64, gives: "20% more side skill XP" },
};
const V = (s) => (s.includes(":") ? s : `minecraft:${s}`);
const count = (list) => list.reduce((out, x) => { if (typeof x === "number") out[out.length - 1][1] = x; else out.push([V(x), 1]); return out; }, []);
const meal = (id, name, kind, level, fills, ...needs) => ({ id: `mcrpg:${id}`, name, kind, level, fills, needs: count(needs) });
const LOIN = "mcrpg:loin_steak", FILLET = "mcrpg:cooked_fillet", CHEESE = "mcrpg:cheese", LETTUCE = "mcrpg:lettuce", TOMATO = "mcrpg:tomato", ONION = "mcrpg:onion", CORN = "mcrpg:corn",
  CHILI = "mcrpg:chili", RICE = "mcrpg:rice", STRAWBERRY = "mcrpg:strawberry", BACON = "mcrpg:bacon", RIBS = "mcrpg:grilled_ribs", HAM = "mcrpg:roast_ham", LAMB = "mcrpg:roast_leg_of_lamb", FAT = "mcrpg:fat";

export const MEALS = [
  meal("cheese_sandwich", "Cheese Sandwich", "handheld", 1, 4, "bread", CHEESE),
  meal("fish_sandwich", "Fish Sandwich", "handheld", 2, 5.5, "bread", FILLET, LETTUCE),
  meal("chicken_sandwich", "Chicken Sandwich", "handheld", 4, 6.5, "bread", "mcrpg:grilled_chicken_breast", LETTUCE),
  meal("blt", "BLT", "handheld", 6, 8, "bread", BACON, LETTUCE, TOMATO),
  meal("beef_taco", "Beef Taco", "handheld", 9, 8, CORN, "cooked_beef", CHILI, LETTUCE),
  meal("goat_burger", "Goat Burger", "handheld", 12, 8.5, "bread", "mcrpg:cooked_goat_meat", CHEESE, ONION),
  meal("lamb_wrap", "Lamb Wrap", "handheld", 15, 8.5, "bread", "mcrpg:roast_lamb_rack", TOMATO, ONION),
  meal("steak_burger", "Steak Burger", "handheld", 18, 10, "bread", LOIN, CHEESE, ONION),

  meal("spicy_wings", "Spicy Wings", "handheld", 3, 5, "mcrpg:fried_chicken_wing", 2, CHILI),
  meal("rib_sandwich", "Rib Sandwich", "handheld", 7, 8, "bread", "mcrpg:barbecue_pork_ribs", ONION),
  meal("calamari_wrap", "Calamari Wrap", "handheld", 10, 7.5, "bread", "mcrpg:calamari", LETTUCE, CHILI),
  meal("camel_burger", "Camel Burger", "handheld", 20, 10, "bread", "mcrpg:smoked_camel_brisket", CHEESE),
  meal("tongue_taco", "Tongue Taco", "handheld", 23, 9, CORN, "mcrpg:roast_sniffer_tongue", ONION, CHILI),

  meal("tomato_soup", "Tomato Soup", "bowl", 1, 4, "bowl", TOMATO, 2, ONION),
  meal("chicken_soup", "Chicken Soup", "bowl", 3, 4.5, "bowl", "mcrpg:fried_drumstick", "carrot", ONION),
  meal("corn_chowder", "Corn Chowder", "bowl", 7, 6, "bowl", CORN, "potato", BACON),
  meal("beef_stew", "Beef Stew", "bowl", 10, 7, "bowl", RIBS, "potato", "carrot"),
  meal("chili_con_carne", "Chili con Carne", "bowl", 13, 7.5, "bowl", "cooked_beef", TOMATO, CHILI),
  meal("poutine", "Poutine", "bowl", 16, 8, "bowl", "potato", 2, CHEESE, FAT),
  meal("fried_rice", "Fried Rice", "bowl", 19, 7.5, "bowl", RICE, 2, "egg", BACON),
  meal("goat_curry", "Goat Curry", "bowl", 22, 9, "bowl", "mcrpg:roast_goat_leg", CHILI, RICE),

  meal("turtle_soup", "Turtle Soup", "bowl", 5, 5.5, "bowl", "mcrpg:stewed_turtle_neck", TOMATO, ONION),
  meal("llama_stew", "Llama Stew", "bowl", 12, 7.5, "bowl", "mcrpg:roast_llama_neck", "potato", CORN),
  meal("bear_chili", "Bear Chili", "bowl", 18, 9, "bowl", "mcrpg:roast_bear_loin", TOMATO, CHILI),
  meal("braised_shank", "Braised Shank", "bowl", 21, 9, "bowl", "mcrpg:braised_beef_shank", TOMATO, RICE),
  meal("seafood_rice", "Seafood Rice", "bowl", 26, 9.5, "bowl", "mcrpg:calamari", "mcrpg:grilled_salmon_steak", RICE),

  meal("chicken_dinner", "Chicken Dinner", "plate", 5, 6, "cooked_chicken", "potato", "carrot"),
  meal("ham_and_eggs", "Ham and Eggs", "plate", 8, 7, HAM, "egg", 2),
  meal("fish_and_chips", "Fish and Chips", "plate", 11, 7, FILLET, 2, "potato", FAT),
  meal("rabbit_and_rice", "Rabbit and Rice", "plate", 14, 7.5, "mcrpg:roast_rabbit_leg", 2, RICE, "carrot"),
  meal("rib_platter", "Rib Platter", "plate", 17, 9.5, RIBS, 2, CORN, TOMATO),
  meal("sunday_roast", "Sunday Roast", "plate", 21, 9, LAMB, "potato", "carrot", ONION),
  meal("surf_and_turf", "Surf and Turf", "plate", 25, 9.5, LOIN, FILLET, LETTUCE),
  { ...meal("hunters_feast", "Hunter's Feast", "plate", 30, 10, LOIN, HAM, LAMB, CORN), long: 2 },   // its hearts last twice as long

  meal("tourtiere", "Tourtière", "plate", 10, 8, "cooked_porkchop", "wheat", ONION, FAT),
  meal("salmon_dinner", "Salmon Dinner", "plate", 13, 7.5, "mcrpg:grilled_salmon_steak", "potato", LETTUCE),
  meal("horse_steak_and_fries", "Horse Steak and Fries", "plate", 16, 9, "mcrpg:seared_horse_sirloin", "potato", FAT),
  meal("hoglin_barbecue", "Hoglin Barbecue", "plate", 20, 9.5, "mcrpg:grilled_hoglin_ribs", CORN, CHILI),
  meal("nether_grill", "Nether Grill", "plate", 23, 9, "mcrpg:seared_strider_fillet", "mcrpg:braised_hoglin_cheek", "crimson_fungus"),
  meal("dunelatch_platter", "Dunelatch Platter", "plate", 27, 9.5, "mcrpg:roast_dunelatch_body", "mcrpg:roast_dunelatch_leg", 2, CHILI),
  meal("butchers_feast", "Butcher's Feast", "plate", 29, 10, "mcrpg:grilled_sniffer_rib_steak", "mcrpg:roast_camel_hump", "mcrpg:roast_bear_paw", CORN),

  meal("corn_bread", "Corn Bread", "sweet", 2, 4, CORN, 2, "wheat", "egg"),
  meal("strawberry_tart", "Strawberry Tart", "sweet", 7, 4, STRAWBERRY, 2, "wheat", "sugar"),
  meal("rice_pudding", "Rice Pudding", "sweet", 12, 5, "bowl", RICE, 2, "sugar", "egg"),
  meal("strawberry_shortcake", "Strawberry Shortcake", "sweet", 18, 6, STRAWBERRY, 2, "wheat", "egg", "sugar"),
  meal("pumpkin_cheesecake", "Pumpkin Cheesecake", "sweet", 24, 7, "pumpkin", CHEESE, "egg", "sugar"),
  meal("sugar_pie", "Sugar Pie", "sweet", 4, 4.5, "sugar", 2, "wheat", "egg"),
  meal("strawberry_ice_cream", "Strawberry Ice Cream", "sweet", 15, 5, STRAWBERRY, "milk_bucket", "snowball", "sugar"),
  meal("chocolate_cake", "Chocolate Cake", "sweet", 21, 7, "cocoa_beans", 2, "wheat", "egg", "sugar"),
];
export const MEAL = Object.fromEntries(MEALS.map((m) => [m.id, m]));
/** Cheese is made at the counter too, but isn't a meal: a milk bucket gives 3 and the bucket comes back. */
export const CHEESE_ITEM = { id: CHEESE, name: "Cheese", level: 1, fills: 2, makes: 3, needs: [["minecraft:milk_bucket", 1]], back: "minecraft:bucket" };
/** Does eating it leave a bowl? */
export const inBowl = (m) => m.needs.some(([id]) => id === "minecraft:bowl");
/** XP for cooking one, by its level. */
export const xpOf = (m) => (m.level >= 20 ? 80 : m.level >= 10 ? 40 : 20);
/** Seconds its effect lasts for a cook of this level: 1% longer each level. */
export const secondsOf = (m, cooking) => Math.round((KINDS[m.kind]?.seconds ?? 0) * (m.long ?? 1) * (1 + cooking / 100));
/** "5:03" */
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
