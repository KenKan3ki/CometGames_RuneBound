# Runebound: food and side skills

Dec 25, 2026 · John

The plan has seven side skills, a new way to get scrolls, a Butcher Table you chop on by hand and a Kitchen Counter with its own recipe screen. All of it can be built for your Minecraft version, except that Fishing needs a short test in game first. The food is being drawn now, and nothing is in the add-on yet.

## Your choices

**Settled on December 25:**

- **Skills:** Fishing, Woodcutting and Scribing are in.
- **Scrolls:** “learn, then copy”.
- **Food:** started, as this plan has it. A carcass replaces the meat when you or your summons kill the animal, and meals come in four kinds. Say so if you want either one different.
- **Animals:** every mob that makes sense gives meat, horses included.

**Still open:**

1. **Which skills should levels teach?** I suggest every skill up to level 8, about every second one from 9 to 30, and none above 30. The rest you find. Early levels stay safe, and exploring starts to matter after that.
2. **How should you find the others?** I suggest one Worn Scroll item that becomes a skill of your own class when you study it. The other way is a fixed place for each scroll, but then most chests hold something for another class.
3. **Can a friend teach you a skill?** I suggest yes, with any scroll they give you. You still need the class level to cast it.
4. **One set of side skills, or one per class?** I suggest one set that belongs to the player, up to level 30, with no boss gates. With one per class you’d level Farming ten times.

## How food plays

1. You kill a cow. It drops its leather and a **Cow Carcass**.
2. You put the carcass on the **Butcher Table** and hit it with a **Cleaver**. Four chops give a loin, ribs, beef, then fat and a bone.
3. You cook the cuts in a normal furnace, smoker or campfire.
4. Breaking grass in the right biome gives seeds for tomatoes, onions, corn and more.
5. At the **Kitchen Counter** you pick a meal, like a BLT or a poutine, from the recipes your Cooking level knows.
6. You eat a bowl before a dungeon or a plate before a boss, and each step above gave you skill XP.

## What’s in each tab

| Tab | New here | In short |
| --- | --- | --- |
| Skills | 7 skills, 21 perks | XP, levels, perks, the fishing test, and how they sit beside class levels |
| Scrolls | Scribing Desk, Worn Scroll | How you learn a skill and copy it, and what happens to the scrolls you have |
| Butchering | 4 carcasses, 12 cuts raw and cooked | How the table works, and what every animal gives |
| Crops | 7 crops, 4 wild ones for later | Where the seeds come from and how they grow |
| Cooking | 29 meals | The counter, the four kinds of meal, and every recipe |
| Build notes |  | What Bedrock allows, the code, and what to test in game |

## The build order

Each step can go out as its own zip. Steps 1 to 6 need 85 icons and 37 block textures, and no models. I draw them for your OK, and you can replace any of them.

| Step | What you get | Art | Code |
| --- | --- | --- | --- |
| 1. Butcher Table (started) | Carcasses and cuts | 30 icons, 3 block textures. Later, 7 small models of the animal lying on the table | Drops, the chopping |
| 2. Crops | 7 crops and their seeds | 13 icons, 28 crop textures (4 stages each) | Growth, seeds in grass |
| 3. First skills | Farming, Mining, Woodcutting and Butchering | 7 skill icons, for all seven skills | XP, saving, perks |
| 4. Kitchen Counter | 29 meals and the Cooking skill | 33 icons, 3 block textures | The recipe screen, meal effects |
| 5. Scrolls | Learn, then copy, with the Scribing skill | 2 icons, 3 block textures | Learning, Worn Scrolls, the kitchen’s screen again |
| 6. Fishing | The test, then the skill | None | Small if the test passes |
| 7. Extras | Meat from the other animals, 4 wild crops | 25 icons and 16 crop textures planned, plus the animals you added on December 25 | Small |

The skills come before the kitchen, because each meal needs a Cooking level. If the kitchen is ready first, every recipe is open until Cooking exists. Scrolls can also go earlier, between two scroll batches. The more scrolls there are, the more there is to switch over. Step 4 can start with the 12 meals up to level 9.

## Where this meets your earlier rules

- **Everything is earned.** No starter food or seeds. The tables are crafted, the seeds come from the biomes, and the rarer skills are found by exploring.
- **No cooldowns.** A meal’s effect runs out, but you can eat the next one at any time.
- **Non-casters never make elements.** No food gives fire, ice or lightning.
- **Skills only on the class weapon.** The Cleaver is a tool. It hits weakly and holds no skills, so it doesn’t compete with the Rogue’s daggers.
- **Your other content keeps working.** The hawk still eats raw rabbit and chicken, and the Blood Price and Pack Tactics runes still find their beef and porkchop, because the table gives those too.
- **The trinket list keeps its jobs.** No perk shows ores, pulls items or repairs tools, since the Miner’s Canary, Magpie Hook and Smith’s Thimble do that.

# Side skills

Side skills level up by doing the thing, and they make you better at that thing. Class levels stay about fighting, so neither one is needed for the other.

## The seven skills

Fishing, Woodcutting and Scribing are the three you added on December 25.

| Skill | What gives XP | Each level | Level 10 | Level 20 | Level 30 |
| --- | --- | --- | --- | --- | --- |
| Farming | Ripe normal crop 4, new crop 6, wild crop 12 | 1% more chance of one extra from a ripe plant | **Replant:** right-click a ripe plant to pick it and plant it again, wheat and carrots too | **Green Thumb:** crops within 6 blocks of you sometimes grow a stage by themselves | **Wide Harvest:** Replant works on 3 x 3 plants at once |
| Mining | Coal, copper, amethyst 3; iron, redstone, lapis, quartz 6; gold 8; diamond, emerald 25; ancient debris 50 | 1% more chance that an ore drops double | **Rhythm:** breaking an ore gives Haste for 6 seconds | **Vein:** crouch while mining to break the whole vein, up to 16 ores | **Deep Miner:** Haste all the time below height 0 |
| Woodcutting | Log 4, Nether stem 6 | 1% more chance that a log drops double | **Timber:** crouch while cutting a tree and up to 32 logs above fall with it | **Clean Forest:** the leaves of that tree fall too, with their saplings and apples | **Forester:** Timber takes up to 128 logs and plants a new sapling |
| Fishing | Fish 25, junk 10, treasure 60 | 1% more chance of a second fish | **Sea Finds:** 1 catch in 5 also brings an ink sac, a prismarine shard or a nautilus shell | **Message in a Bottle:** 1 catch in 25 also brings a Worn Scroll | **Master Angler:** junk turns into a fish |
| Butchering | Big animal 40, chicken, rabbit or fish 12 | 1% more chance of one extra piece | **Clean Cut:** big animals take 2 chops, not 4 | **Nose to Tail:** every carcass also gives 1 leather and a second bone | **Prime Cut:** the best cut always comes twice |
| Cooking | Meal of level 1 to 9: 20, 10 to 19: 40, 20 and up: 80 | Meal effects last 1% longer | **Big Batch:** cook up to 4 of a meal in one press | **Nothing Wasted:** 1 time in 4, one ingredient isn’t used | **Second Helping:** two different meal effects at once |
| Scribing | Studying a Worn Scroll 250, writing a scroll 80, writing a rune 50 | 1% more chance that a copy comes out twice | **Rune Writer:** write runes at the desk with no amethyst shard | **Rewrite:** turn a scroll you don’t need into another one you know, for 1 ink sac | **Master Scribe:** 3 spare scrolls and a glow ink sac make a Worn Scroll |

Scribing only makes scrolls cheaper and easier to get. No perk makes a copy stronger, so it never becomes a skill that every class has to level.

## How fast they level

One level costs 20 × level + level² XP. That’s exactly half of what a class level costs.

| Skill | To level 10 (1,185 XP) | To level 30 (17,255 XP) |
| --- | --- | --- |
| Farming | 200 new crops | 2,900 new crops |
| Mining | 200 iron ores | 2,900 iron ores |
| Woodcutting | 300 logs, about 60 small trees | 4,300 logs |
| Fishing | 50 fish | 690 fish |
| Butchering | 30 big animals | 430 big animals |
| Cooking | 60 meals | 320 meals |
| Scribing | 3 Worn Scrolls and 6 copies | 30 Worn Scrolls and 120 copies |

A 9 x 9 field holds 80 plants, so level 10 Farming is about 3 harvests. These are first numbers to change after you’ve played with them.

**No free XP:** ore mined with Silk Touch gives nothing, and neither do logs or ancient debris you placed yourself. Crops only count when ripe. Creative mode gives none.

**Your log house is safe.** Timber only works on logs that still touch leaves that grew there. Leaves you placed yourself don’t count, and the game marks the difference. Each log that falls wears down the axe.

## Fishing needs a test first

Bedrock never tells an add-on that you caught something, in any version up to 26.70. So the skill has to work it out:

1. **What I’d try:** when you reel in, the bobber disappears and the catch appears in the same place at the same moment. If a new item shows up right there, it counts as a catch.
2. **If that isn’t reliable:** watch the bobber dip. Another Bedrock add-on works like that, but its page says it can miss bites or see false ones.
3. **If neither works:** fishing still gets better catches through the game’s own catch lists, but no XP or levels.

**The test** is a tiny separate pack that writes each catch it sees in the chat. You fish for about 5 minutes: 20 catches, then 5 empty reels, 5 mobs on the hook and 5 items thrown next to the bobber. It passes if it sees all 20 and nothing else.

An add-on can change what you catch. It can’t change how long a fish takes to bite, so no perk promises that. The Lure enchantment still does.

## Beside your class levels

|  | Class levels | Side skills |
| --- | --- | --- |
| Belong to | One class, 10 separate levels | The player, the same in every class |
| XP from | Kills, your class job in a fight, exploring | Farming, mining, woodcutting, fishing, chopping, cooking, writing |
| Highest level | 50, then mastery | 30 |
| Boss gates | At 10, 20, 30, 40 and 50 | None |
| What they give | New skills, bigger bar | More food, ore, wood and scrolls, less work |
| Damage | Yes, through skills and mastery | Never |
| Make mobs stronger | Yes, one tier per 10 levels | No |

A player who only farms never gets stronger mobs. A player who only fights can still copy every skill they know, and misses only the better meals. A friend can cook for them.

Two things connect them. Meals fill the class bar faster and add hearts, and Scribing gets your class more scrolls for less.

## Where you see them

On your stats screen, which already has a place ready. A “Side skills” tab appears by itself with the first skill, with an icon, a level and a bar for each one.

## Not in for now

- **Smithing, Alchemy and Treasure hunting** were offered on December 25, and you picked the other three. They can come back at any time.
- **Exploring** already gives class XP, so I wouldn’t make it a skill.

## Your art

- **7 skill icons**, 16 x 16. Perks don’t need icons, since the stats screen can list them as text.
- **Fishing and Woodcutting need nothing else.** Scribing’s art is in the Scrolls tab.

# Scrolls: learn, then copy

You picked this on December 25. You learn a skill once and it stays in your Grimoire for good. After that you write as many scrolls of it as you need at a Scribing Desk. Your scrolls, weapons and skills all keep working, and only how you get a scroll changes.

## In play

1. **You learn a skill** by reaching its class level, or by studying a Worn Scroll you found.
2. **It goes into your Grimoire**, and you get one scroll of it right away.
3. **You put that scroll on your weapon** at the Arcane Table, like today.
4. **You need a second one**, for another weapon, another trigger or a friend. You write a copy at the Scribing Desk.

## The answers to the open questions

| Question | My suggestion | Who decides |
| --- | --- | --- |
| Do levels still give scrolls? | Yes. Every skill up to level 8, about every second one from 9 to 30, and none above 30. The rest are found | You |
| Where are the others? | In one item, the Worn Scroll, from structure chests, bosses, strong mobs and fishing | You |
| What does studying do to the scroll? | A Worn Scroll turns into a real scroll of the skill you just learned, so you lose nothing | Settled if you agree with the rest |
| Why copy a skill you know? | A scroll sits inside the weapon, one for each slot. A new weapon or a second trigger needs its own | How it works today |
| What are duplicates for? | Worn Scrolls never repeat a skill you know. Spare copies go on other gear, to friends, or get rewritten at Scribing level 20 | Settled if you agree with the rest |
| Can a friend teach you? | Yes. Right-click any scroll to learn it, and you keep the scroll. You still need the class level to cast it | You |
| What happens in your world now? | You lose nothing, and you start with everything you’ve reached already learned | Settled if you agree with the rest |

## What levels teach and what you find

| Skill level | How you learn it | Of your 154 today |
| --- | --- | --- |
| 1 to 8 | Your class level teaches it | 88 |
| 9 to 30 | About every second one by level, the others found | 32 by level, 34 found |
| Above 30 | Found | None built yet |

The early levels stay as they are, so a new class never waits on luck. From level 9 on, exploring gets you skills that leveling doesn’t. The 34 found ones include the four Summoner scrolls that you already chose to have as loot.

Each skill gets marked once as taught or found, so a new batch of scrolls never changes the older ones. This is the split it would give today:

| Class | Found, not given at a level |
| --- | --- |
| Mage | Fireball, Static Step, Arcane Shield |
| Fighter | Heavy Landing, Guard Stance, Adrenaline |
| Barbarian | Pain Into Power, Bone Crack, Ground Rip |
| Vanguard | Iron Skin, Retaliate, Shieldbreaker |
| Rogue | Cat Landing, Pickpocket, Fresh Trail |
| Ranger | Eagle Eye, Smoke Arrow, Call the Hawk |
| Cleric | Soft Light, Lasting Light, Last Rites |
| Bard | Song of Tides, Power Chord, Metronome |
| Summoner | Swap Places, Mend the Pack, Sacrifice, and the Imp, Sprite, Guardian and Sentinel |
| Necromancer | Feast, Dark Command, Soul Swap |

Swap any of them in this table. The next 50 scrolls get split the same way.

## The Worn Scroll

**One item for every found skill.** A chest can’t know which class opens it, so a Mage would keep finding Rogue scrolls. A Worn Scroll is blank until you right-click it. Then it becomes a found skill of your own class that you don’t know yet, up to 5 levels above yours.

| Where | Chance |
| --- | --- |
| Chests in the structures that already hold your Mana Crystals and Summoner scrolls | 1 in 5 |
| The five gate bosses | 1 every time |
| Witches and evokers | 1 in 20 |
| Fishing, from skill level 20 | 1 catch in 25 |

- **When you know them all**, it gives 3 glow ink sacs and Scribing XP.
- **The four Summoner scrolls** keep their own places, since you chose those. You learn them by right-clicking.
- **The other way** is a fixed place for every scroll, like Fireball only in Nether fortresses. It gives each scroll a story, but most chests would hold something for another class.

## Writing a copy

1. **Craft a Scribing Desk:** a feather on top, an ink sac, a crafting table and an ink sac in the middle, 3 planks below.
2. **Craft Parchment:** 2 paper and 1 leather make 4.
3. **Open the desk.** It shows every skill you know, with the ones you can write now first.
4. **Pick one and press Write.** It costs the skill’s own recipe, with parchment in place of paper, plus ink.

| Scroll | Today at the crafting table | At the Scribing Desk |
| --- | --- | --- |
| Lunge | Paper, flint | Parchment, ink sac, flint |
| Firebolt | Paper, coal, flint | Parchment, ink sac, coal, flint |
| Fireball | Paper, fire charge | Parchment, ink sac, fire charge |
| Any skill above level 20 | Paper and its items | Parchment, **glow** ink sac and its items |

Your 150 recipes stay useful this way, and nobody has to look them up. The scrolls leave the normal crafting table, because otherwise you could skip learning.

**Your class never waits for Scribing.** At Scribing level 1 you can already copy every skill you know, whatever its level.

The four Summoner scrolls have no recipe today, so they need one to be copied:

| Scroll | Parchment, glow ink sac and |
| --- | --- |
| Summon Ember Imp | Blaze powder, magma cream |
| Summon Frost Sprite | Blue ice, prismarine crystals |
| Summon Thorn Guardian | Moss block, vines |
| Summon Rune Sentinel | Amethyst shard, echo shard |

Runes and seals stay at the crafting table. Runes can also be written at the desk for less from Scribing level 10.

## Your world and the scrolls you have

- **Scrolls in your bag, chests and weapons** stay and work as before.
- **For each class, every skill up to its level** counts as learned the first time you join. So does everything your Grimoire has already found and everything on you at that moment.
- **A scroll left in a chest** is learned when you right-click it.
- **New batches reach you too.** Today someone past a scroll’s level never gets it handed out. With this, a new skill that levels teach is learned the next time you join, with one scroll of it.

## Your art

- **2 icons:** Parchment and the Worn Scroll.
- **3 block textures** for the desk: top, side and bottom.
- **The screen** can share its layout with the Kitchen Counter, in your book look.

# Butchering

The table turns one animal into 3 or 4 different foods, worth about 1.5 to 2 times what it drops today. You chop by hand, with no menu to open.

## Step by step

1. **Craft a Cleaver:** 2 iron ingots side by side over a stick.
2. **Craft a Butcher Table:** an iron ingot on top, leather, a crafting table and leather in the middle, 3 planks below. It’s the same layout as your Class Table.
3. **Kill an animal.** Cows, mooshrooms, pigs, sheep and goats drop a carcass in place of the meat. Leather and wool still drop as usual. Carcasses stack to 16.
4. **Put it on the table:** right-click with the carcass, and it lies on top.
5. **Chop:** right-click with the Cleaver. Each chop pops one piece off, with a thud and a few crumbs. The best cut comes first, the bone and fat last.
6. **Cook the cuts** in a furnace, smoker or campfire.

If the table breaks halfway, it drops what’s left. An untouched carcass comes back whole.

**Without a table:** a carcass alone in the crafting grid gives 1 raw meat. Two animals still feed you on the first night, and the table is clearly better.

## What each animal gives

“Fills” counts hunger icons out of 10, once everything is cooked. Today’s number is the game’s average without Looting.

| Animal | On the table | Chops | Fills today | Fills with the table |
| --- | --- | --- | --- | --- |
| Cow, mooshroom | Beef Loin, Beef Ribs, Raw Beef, then Fat and a bone | 4 | 8 | 12 |
| Pig | Raw Ham, Pork Belly, Raw Porkchop, then Fat and a bone | 4 | 8 | 12 |
| Sheep | Leg of Lamb, Lamb Rack, Raw Mutton, then a bone | 4 | 4.5 | 10 |
| Goat | Goat Leg, 2 Goat Meat, then a bone | 4 | 0 | 10 |
| Chicken | Chicken Breast, then 2 Chicken Drumsticks | 2 | 3 | 6 |
| Rabbit | 2 Rabbit Legs | 1 | 2.5 | 3 |
| Cod, salmon, tropical fish | 2 Fish Fillets | 1 | 2.5 to 3, tropical fish less | 4 |

Chickens, rabbits and fish need no carcass. Their raw item already looks like the whole animal, so you put that on the table. It saves you art, and nothing about them changes for players who skip the table.

Raw Beef, Raw Porkchop, Raw Mutton and bones are the game’s own items, so villager trades and old recipes keep working.

## The cuts

| Raw | Cooked | From | Cooked fills |
| --- | --- | --- | --- |
| Beef Loin | Loin Steak | Cow | 5 |
| Beef Ribs | Grilled Ribs | Cow | 3 |
| Raw Ham | Roast Ham | Pig | 5 |
| Pork Belly | Bacon | Pig | 3 |
| Leg of Lamb | Roast Leg of Lamb | Sheep | 4 |
| Lamb Rack | Roast Lamb Rack | Sheep | 3 |
| Goat Leg | Roast Goat Leg | Goat | 4 |
| Goat Meat | Cooked Goat Meat | Goat | 3 |
| Chicken Breast | Grilled Chicken Breast | Chicken | 3 |
| Chicken Drumstick | Fried Drumstick | Chicken | 1.5 |
| Rabbit Leg | Roast Rabbit Leg | Rabbit | 1.5 |
| Fish Fillet | Cooked Fillet | Any fish | 2 |

For comparison, a normal steak fills 4. **Fat** can’t be eaten. It goes into Poutine and Fish and Chips, and fat with string can make a candle.

## Who gets a carcass

| How the animal dies | What drops |
| --- | --- |
| You, your pet, your minion or your risen kills it | A carcass |
| It burns | Cooked meat, like today |
| It falls, drowns or dies in a farm | Raw meat, like today |
| It’s a baby | Nothing, like today |

Looting adds up to 1 extra piece on the last chop per level, so the enchantment stays worth it.

A Necromancer can still raise the animal, and the carcass stays. Animals already come back as a zombie.

## More animals later

| Mob | What it gives | Cooked fills | New icons |
| --- | --- | --- | --- |
| Hoglin | Carcass: 2 Hoglin Hams, 1 porkchop, fat, bone | 5 | 3 |
| Polar bear | Carcass: 3 Bear Meat, 2 fat, bone. Its fish still drop | 4 | 3 |
| Llama | Carcass: 3 Llama Meat, bone | 3 | 3 |
| Squid | 2 tentacles beside the ink, no table needed | 2 | 2 |
| Dunelatch | 2 legs beside its loot, no table needed | 2.5 | 2 |

You asked on December 25 for meat from every mob that makes sense, so horses, donkeys, mules, camels, turtles, armadillos, sniffers and striders come too. Their cuts get listed when they’re drawn. Wolves, cats, foxes and parrots stay out unless you want them, since they’re more pets than food.

## Your art

- **30 icons:** 4 carcasses, 12 raw cuts, 12 cooked cuts, Fat and the Cleaver.
- **3 block textures** for the table: top, side and bottom, like the Class Table.
- **No models to start.** Your carcass icon can lie flat on the table. When you feel like it, 7 small models replace it: cow, pig, sheep, goat, chicken, rabbit and fish.
- **A chop animation is optional.** The normal arm swing works.

# Crops

Seven new crops grow on normal farmland and look flat like wheat. You find their seeds by breaking grass in the biome each one comes from.

## The first seven

| Crop | Seeds from grass in | Raw fills | Used in |
| --- | --- | --- | --- |
| Tomato | Savanna, plains | 1.5 | BLT, Tomato Soup, Lamb Wrap, Chili con Carne, Rib Platter |
| Lettuce | Plains, meadow | 1 | BLT, Fish and Chicken Sandwich, Beef Taco, Surf and Turf |
| Onion | Forest, birch forest | 1 | Goat Burger, Steak Sandwich, Lamb Wrap, Tomato and Chicken Soup, Sunday Roast |
| Corn | Sunflower plains, savanna | 2 | Beef Taco, Corn Chowder, Corn Bread, Rib Platter, Hunter’s Feast |
| Chili | Jungle, bamboo jungle | 0.5 | Beef Taco, Chili con Carne, Goat Curry |
| Rice | Swamp, mangrove swamp | Not eaten raw | Fried Rice, Goat Curry, Rabbit and Rice, Rice Pudding |
| Strawberry | Taiga, cherry grove | 1 | Strawberry Tart, Strawberry Shortcake |

Cheese is the one ingredient that isn’t a crop. A milk bucket makes 3 Cheese at the Kitchen Counter, and you keep the bucket.

## How they grow

1. **Finding seeds:** about 1 grass in 12 drops them in the right biome. Village chests can hold a few too.
2. **Planting:** on farmland only. Rice also needs the farmland to be wet.
3. **Growing:** 4 stages, about 10 minutes on wet farmland and 24 on dry. They need light, and bone meal works.
4. **Picking:** a ripe plant gives 2 or 3 of the crop and 1 or 2 seeds. An unripe one gives its seed back.

This works in worlds that already exist, because grass is everywhere. Wild plants standing in the landscape would only appear in new land, so I’d leave them for later.

## Four wild crops for later

These are for players who go far. They grow where nothing else does, and each has one strong meal.

| Wild crop | Where it’s found and grows | Its meal | Made with | Effects | Fills |
| --- | --- | --- | --- | --- | --- |
| Emberpepper | Nether wastes, on soul soil | Ember Chili | Bowl, Emberpepper ×2, Loin Steak, Tomato | Bowl and plate | 9 |
| Frostberry | Snowy plains and ice spikes, on farmland | Frostberry Sorbet | Bowl, Frostberry ×3, Sugar | Sweet and bowl | 5 |
| Duskroot | Lush caves, on moss, only in the dark | Duskroot Roast | Duskroot ×2, Roast Leg of Lamb, Onion | Plate and sweet | 9 |
| Voidbloom | The End, on end stone | Voidbloom Dumplings | Voidbloom ×2, Rice ×2, Fish Fillet | All three | 8 |

## Your art

- **28 crop textures:** 4 stages for each of the 7 crops, 16 x 16. All of them share one flat shape, so there’s no model to make.
- **13 icons:** 7 crops and 6 seeds. Rice is its own seed.
- **Wild crops, later:** 16 crop textures and 12 icons (4 crops, 4 seeds, 4 meals).

# Cooking

Single cuts cook in the furnaces players already have. Meals are made at a new Kitchen Counter, which opens a recipe screen in the same style as your Class Table.

## The Kitchen Counter

1. **Craft it:** a bowl on top, brick, a crafting table and brick in the middle, 3 planks below.
2. **Right-click it.** The screen lists the meals, with the ones you can make now first. The others show the missing ingredient or the Cooking level they need.
3. **Pick a meal and press Cook.** The ingredients leave your bag and the meal lands in it.

I prefer a screen over the normal crafting grid, because your version doesn’t tell the add-on what a player crafts. With its own screen it can give Cooking XP, check your level and use the perks. It also shows 29 recipes that nobody has to look up.

## Four kinds of meal

| Kind | What it does | Lasts | How long you stay full |
| --- | --- | --- | --- |
| Handheld | Eaten in half the time (0.8 s), for in the middle of a fight | No effect | Longest (saturation 1.0) |
| Bowl | Your class bar fills 15% faster | 5 minutes | Medium (0.7) |
| Plate | 2 more hearts | 8 minutes | Long (0.9) |
| Sweet | 20% more XP for side skills | 5 minutes | Short (0.3) |

- **One effect at a time.** The next meal replaces it. The level 30 Cooking perk allows two.
- **A meal fills at least as much as what’s in it.** The Hunter’s Feast is the exception, since the bar stops at 10, so its effect lasts twice as long.
- **A small icon by the class bar** shows which effect is on.

## What a bowl does for each class

| Class | Today | With a bowl |
| --- | --- | --- |
| Mage | 5 mana a second | 5.75 |
| Fighter | An action every 3 seconds | Every 2.6 seconds |
| Vanguard | 5 Resolve per health point lost | 5.75 |
| Barbarian | 1.5 Rage per damage point | 1.7 |
| Ranger | 3 Focus a second, 4 per arrow hit | 3.45 and 4.6 |
| Rogue | 10 Energy a second | 11.5 |
| Cleric | 1.5 Faith a second, 1 per point healed | 1.7 and 1.15 |
| Bard | 1 Inspiration per damage point nearby | 1.15 |
| Summoner | 100 mana to bind | 110, since binding is the limit |
| Necromancer | A free soul every 5 seconds | Every 3 seconds. Souls from kills stay the same |

The Vanguard already has 4 extra hearts, so a plate makes that 6.

## Handhelds

| Cooking level | Meal | Made from | Fills |
| --- | --- | --- | --- |
| 1 | Cheese Sandwich | Bread, Cheese | 4 |
| 2 | Fish Sandwich | Bread, Cooked Fillet, Lettuce | 5.5 |
| 4 | Chicken Sandwich | Bread, Grilled Chicken Breast, Lettuce | 6.5 |
| 6 | BLT | Bread, Bacon, Lettuce, Tomato | 8 |
| 9 | Beef Taco | Corn, Steak, Chili, Lettuce | 8 |
| 12 | Goat Burger | Bread, Cooked Goat Meat, Cheese, Onion | 8.5 |
| 15 | Lamb Wrap | Bread, Roast Lamb Rack, Tomato, Onion | 8.5 |
| 18 | Steak Sandwich | Bread, Loin Steak, Cheese, Onion | 10 |

## Bowls

| Cooking level | Meal | Made from | Fills |
| --- | --- | --- | --- |
| 1 | Tomato Soup | Bowl, Tomato ×2, Onion | 4 |
| 3 | Chicken Soup | Bowl, Fried Drumstick, Carrot, Onion | 4.5 |
| 7 | Corn Chowder | Bowl, Corn, Potato, Bacon | 6 |
| 10 | Beef Stew | Bowl, Grilled Ribs, Potato, Carrot | 7 |
| 13 | Chili con Carne | Bowl, Steak, Tomato, Chili | 7.5 |
| 16 | Poutine | Bowl, Potato ×2, Cheese, Fat | 8 |
| 19 | Fried Rice | Bowl, Rice ×2, Egg, Bacon | 7.5 |
| 22 | Goat Curry | Bowl, Roast Goat Leg, Chili, Rice | 9 |

## Plates

| Cooking level | Meal | Made from | Fills |
| --- | --- | --- | --- |
| 5 | Chicken Dinner | Cooked Chicken, Potato, Carrot | 6 |
| 8 | Ham and Eggs | Roast Ham, Egg ×2 | 7 |
| 11 | Fish and Chips | Cooked Fillet ×2, Potato, Fat | 7 |
| 14 | Rabbit and Rice | Roast Rabbit Leg ×2, Rice, Carrot | 7.5 |
| 17 | Rib Platter | Grilled Ribs ×2, Corn, Tomato | 9.5 |
| 21 | Sunday Roast | Roast Leg of Lamb, Potato, Carrot, Onion | 9 |
| 25 | Surf and Turf | Loin Steak, Cooked Fillet, Lettuce | 9.5 |
| 30 | Hunter’s Feast | Loin Steak, Roast Ham, Roast Leg of Lamb, Corn | 10 |

## Sweets

| Cooking level | Meal | Made from | Fills |
| --- | --- | --- | --- |
| 2 | Corn Bread | Corn ×2, Wheat, Egg | 4 |
| 7 | Strawberry Tart | Strawberry ×2, Wheat, Sugar | 4 |
| 12 | Rice Pudding | Bowl, Rice ×2, Sugar, Egg | 5 |
| 18 | Strawberry Shortcake | Strawberry ×2, Wheat, Egg, Sugar | 6 |
| 24 | Pumpkin Cheesecake | Pumpkin, Cheese, Egg, Sugar | 7 |

Bowls come back when you finish eating.

## Your art

- **30 icons:** 29 meals and Cheese.
- **3 effect icons:** a bowl, a plate and a sweet for beside the class bar.
- **3 block textures** for the counter: top, side and bottom.
- **The screen** can reuse the book look of your other screens, so it needs no new art.

# Build notes

Everything in the seven steps fits Minecraft 1.21.130, the version the add-on already needs. Only Fishing depends on a test. The one change underneath is to move the scripts from version 2.0.0 to 2.4.0, which came out with 1.21.130, so players need nothing newer.

## Why move to script version 2.4.0

- **Double ore drops:** 2.2 and up can ask the game what a block drops. In 2.0.0 every ore would need a list written by hand.
- **Seeds by biome:** reading the biome came with 2.3.
- **Your exploring XP:** the code gives XP for a new biome, but it needs that same biome call. In 2.0.0 the call doesn’t exist, so new biomes most likely give nothing today. 2.4.0 should switch it on.
- **The Gravedigger’s Coin** trinket, marked Hard in the content plan, gets easy too. 2.2 and up can read a mob’s loot.

The XP for finding a structure stays off either way, because no script version up to 2.4.0 has that call.

## What Bedrock allows

| Part | Possible | How, and the limits |
| --- | --- | --- |
| Butcher Table | Yes | A custom block with a right-click script, like your Arcane Table |
| Showing the carcass on it | Yes | The block remembers the animal and the chops left. Each block state holds at most 16 values, and there are 12 animals with the later ones |
| Animals dropping carcasses | Yes | The meat leaves the game’s drop files for cows, mooshrooms, pigs and sheep, and a script adds the carcass or the meat. If another add-on changes the same animal, only one of the two wins |
| New cuts in the furnace | Yes | Normal recipes for the furnace, smoker and campfires |
| Our own cooking block with a fire and a timer | No | Bedrock has no custom furnaces. That’s why cuts cook in the normal ones |
| Kitchen Counter as a normal crafting table | Yes, but not for us | Easy to make, but the add-on can’t see what was crafted before Minecraft 26.70. So it gets its own screen |
| New crops | Yes | Lava doesn’t wash them away, bees don’t grow them, and Fortune does nothing on them |
| Seeds from grass | Yes | The game’s grass drops can’t be edited, so a script adds the seed when grass breaks |
| Wild plants in the landscape | Yes, later | Only in land that generates after the add-on is on |
| XP for taking food out of a furnace | No | No signal for it, so Cooking XP comes from meals only |
| Meal effects | Yes | A script starts them when you finish eating |
| Vein mining | Yes | A script breaks the ores one by one and wears down the pickaxe for each |
| Falling trees | Yes | Like vein mining. Leaves that a player placed carry a mark, so the script can tell a tree from a log house |
| Knowing you caught a fish | Test first | No signal for it in any script version up to 2.12. The Skills tab has the way around it and the test |
| New things to catch | Yes | The game’s catch lists can be replaced, and jungles have their own. As with animals, only one add-on wins |
| Scribing Desk | Yes | A block that opens our own screen, like the Class Table |
| A chest that knows your class | No | That’s why the Worn Scroll decides when you study it |

## The code for each step

1. **Butcher Table:** the block, a small script for chopping, 4 or 5 changed drop files, 12 furnace recipes. Animals are a list, so a new one is one more entry.
2. **Crops:** one crop script shared by all 7, one block file each, the grass drop.
3. **First skills:** one new file for XP, levels and saving, built like the class levels file. Farming, Mining and Woodcutting listen for broken blocks, and Butchering is told about each finished carcass. The stats screen already has an empty list waiting for them.
4. **Kitchen Counter:** its screen, the meal effects, and a small change for the Vanguard’s extra hearts so a plate adds to them.
5. **Scrolls:** a saved list of learned skills beside the Grimoire’s found list, the desk with the kitchen’s screen, the Worn Scroll, and chest rolls next to the Mana Crystal ones. Level-ups teach only the skills marked as taught, and about 200 scroll recipes leave the crafting table. It touches every scroll, so it goes in between two scroll batches, never during one.
6. **Fishing:** the test pack, then one file.
7. **Extras:** more entries in the same lists, and a second rule for where the wild crops grow.

Meals can be as easy to add as runes, with one small file each:

```js
export default {
  id: "blt",
  name: "BLT",
  kind: "handheld",
  level: 6,
  fills: 8,
  needs: ["minecraft:bread", "mcrpg:bacon", "mcrpg:lettuce", "mcrpg:tomato"],
};
```

## Test these in game first

- [ ] The add-on still works the same on script version 2.4.0
- [ ] A dying animal can still be read as burning or as a baby, so the right thing drops
- [ ] The carcass lying flat on the table looks right from every side
- [ ] Crops sit on the soil and pop off when the farmland goes
- [ ] Right-clicking the tables with a wand or staff doesn’t cast a spell
- [ ] A plate’s hearts go away cleanly for the Vanguard and for everyone else

* [ ] Fishing: the test pack sees all 20 catches, and none of the empty reels, mobs or thrown items
* [ ] In your own world, every scroll you have still works, and every skill you’ve reached shows as learned
* [ ] Right-clicking a scroll to study it works with touch on your phone and on your PlayStation
* [ ] Timber leaves a log house with planted leaves alone

## What this is based on

Runebound’s own code (0.22.0 for food, 0.27.1 for scrolls), and these pages, read on December 24 and 25: Microsoft’s creator notes for 1.21.130 and its pages on crafting blocks and world features, the Bedrock Wiki pages on custom crops, recipes, block states and overwriting files, Mojang’s 26.60 and 26.70 changelogs, the Minecraft Wiki pages on drops, goats, hoglins and polar bears, Microsoft’s copy of the game’s bobber file, and the page of the Auto Fisher add-on. The food values come from a table for Java Edition, so check them against Bedrock when balancing. I compared script versions 2.0.0 to 2.12.0 from the official script files.
