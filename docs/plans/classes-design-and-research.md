# Magic and classes in games, and what fits Minecraft

Dec 18, 2026 · John

This doc is the plan for CometGames: Runebound (working name), the class RPG remake of SpellBook. Part 1 is the design you decided on December 22 and the build task list. Part 2 is the research from December 17 that led there. Where Part 2 disagrees with Part 1, Part 1 is what counts.

# Part 1: The design

## The ten classes

These are the ten classes you picked on December 22, each with its own resource and its own way of filling it, so no two play the same. They replace the six example classes in Part 2, and the Fighter takes the Warrior’s place. Only the active class’s bar shows on the HUD: every class gets a small bar like today’s mana bar, with small pips for combo points or souls.

| Class | Resource | How it fills and what it’s spent on | Signature system |
| --- | --- | --- | --- |
| Fighter | Actions | 4 charges, one back every 3 seconds. Chaining two techniques quickly makes the second one cheaper | Combos: hits in a set rhythm end in a finisher, and the weapon changes the combo |
| Vanguard | Resolve | Fills when mobs or players hit you (not fall damage, cactus or lava). Spent on a slam, Absorption hearts or a heal | Engage leap: free, and every mob near where you land turns on you. A fast tank that dives in, not one that waits behind a shield |
| Barbarian | Rage | Fills when you deal damage, drains out of combat | Frenzy when rage is full: faster, harder hits, less healing |
| Ranger | Focus | Refills over time, faster when bow hits land, more for long shots. Spent on special arrows and traps | Bow skills and traps, later a pet wolf or hawk |
| Rogue | Energy and combo points | A small energy bar that refills fast. Quick hits add combo points (up to 5), and a finisher spends them all | Stealth and backstabs: Vanish, extra damage from behind, poison |
| Mage | Mana | The biggest pool, with steady regen, as SpellBook has now. Max mana grows with Mage level | Elements: spell chains and element reactions |
| Cleric | Faith | Fills when you heal or shield allies, plus a slow regen. Spent on big heals and holy attacks | Holy zones on the ground that heal allies and hurt undead |
| Bard | Inspiration | Fills while allies near you fight. Songs drain it while they play, and a full bar allows a finale burst | Songs: auras that buff everyone nearby, one or two at a time |
| Summoner | Bound mana | Each living summon locks part of your max mana until it dies or you dismiss it, which caps how many you have | Minions you call and give simple orders: follow, attack, guard |
| Necromancer | Souls | Mobs you kill drop souls, and raising undead spends them | Raise mobs you killed as undead helpers, and drain life to heal |

The Barbarian and the Vanguard are mirror images: one fills its bar by dealing damage, the other by taking it. Because getting hit is how the Vanguard fills its bar, it also gets extra hearts from a hidden Health Boost.

The Fighter’s max actions grow slowly: 4 at the start, +1 at class level 5 and +1 at level 10, and +1 from the Fighter armor set bonus, for 7 at most. Talents can make charges refill faster instead of adding more. Each charge is a whole move, and more than 8 pips is hard to read on a phone HUD.

The Ranger’s pet, the Summoner’s minions and the Necromancer’s undead need custom mobs, so those three classes are the biggest jobs.

## Weapons, skills and imbue seals

Every class uses SpellBook’s binding system: you bind skills to your class’s weapon at the Arcane Table, with the same slots, triggers, runes and seals as today. Spells go only on wands.

| Class | Weapon |
| --- | --- |
| Mage | Wand (spells only) |
| Fighter | Sword |
| Vanguard | Mace (vanilla): it hits harder the farther you fall, which fits the engage leap |
| Barbarian | Axe |
| Ranger | Bow (main weapon), crossbow as a side arm |
| Rogue | Dagger (new item) |
| Cleric | Sceptre (new item): a short holy rod that heals and smites |
| Bard | An instrument, such as a horn or a lute |
| Summoner | Staff (new item) |
| Necromancer | Scythe (new item) |

The rules:

1. **Only your class’s weapon takes your skills,** and only your class’s scrolls bind to it. This replaces the earlier ideas of a small mana pool for other classes and a higher cost for off-class scrolls. Any class can still fight with any weapon as a normal vanilla weapon, and its class bar keeps filling, but class bonuses (like the Fighter’s combo finisher) only work with the class weapon.
2. **Armor triggers stay open to every class** (when hurt, landing, killing a mob, low health, as in 0.22.0), for passive and defensive skills.
3. **Skills come from scrolls,** found in loot or unlocked at class levels.
4. **Hybrids break the rule on purpose:** a Spellblade could later put spells on a sword.
5. **Runes:** general runes (more damage, wider area, longer range) work on any skill, and class runes fit only their class, like a Cleave rune for the Fighter. On classes without mana, runes change a move’s shape (wider, more hits, longer reach), never its element.
6. **Triggers fit the weapon:** the Fighter’s skills fire on hits and combos, the Ranger’s through the two-stage draw below, and the Bard’s songs switch on and off.

**Skill triggers on the weapon:** right-click, crouch + right-click and hit a mob, for every class. The five casters also get hold to charge (below), the bow and trident get the two-stage draw, and look up + right-click is kept for the imbue seal. Armor triggers are separate (rule 2).

**Two-stage draw (bow and trident only):** release at full draw for a normal full-power shot or throw, as in vanilla. Keep holding about 1 second more and the weapon glows and plays a sound to show the skill is ready. Releasing then fires the skill shot (a volley, a piercing shot, a trap arrow) and spends Focus. Releasing is still how you shoot, so the Ranger never loses normal shooting, and the skill is a choice you make by waiting. The crossbow doesn’t use this.

**Crossbow (a side arm with one special bolt):** the Ranger’s main weapon is the bow, and the crossbow is a side arm that holds a single skill. You bind that one skill at the Arcane Table, with runes, the same way as on the bow. Crouch while loading and the crossbow loads the special bolt instead of a normal one; it glows while loaded, and the next shot fires the skill and spends Focus. Loading without crouching gives a normal bolt.

**Hold to charge (the five casters):** the Mage’s wand, the Cleric’s sceptre, the Bard’s instrument, the Summoner’s staff and the Necromancer’s scythe get a fourth trigger: hold right-click to channel a big skill, which fires by itself once the hold reaches its full time. Letting go early cancels it and spends nothing.

- **Mage:** a big spell like a meteor.
- **Cleric:** a big heal or a holy zone.
- **Bard:** the finale or a stronger song.
- **Summoner:** a big summon, like a golem instead of a wolf.
- **Necromancer:** raise the dead around you.

Right-click and crouch + right-click still work as normal taps on these weapons: a quick click casts that skill at once, with no slowdown, so casting stays seamless. Only once a hold passes a set threshold does it count as channelling, and only then do you slow down. The Fighter, Barbarian, Vanguard and Rogue don’t get hold to charge, since they play fast and their vanilla weapons would need a crouch-hold that goes off by accident while building.

To test in game: a usable custom item slows the player while it’s held by default, so the item needs no built-in slowdown, and the script adds the slowdown itself after the threshold.

### Imbue seals

A class without mana never makes an element out of nothing; that would break the role-play. Elements come from imbue seals: seals that, in the lore, pull mana from the air as their fuel.

- **One element per seal:** a Fire Seal, Frost Seal, Storm Seal and so on, set into gear at the Arcane Table like other seals.
- **Activation:** look up + right-click. Your next few hits, or all hits for 10 seconds, carry that element and apply its status, so element reactions still work with a Mage. A sword tornado becomes a fire tornado this way.
- **No double casting:** while you look up steeply (about 60° or more), normal skills don’t fire, so one right-click never casts a skill and a seal at once.
- **Refills from the air:** the seal empties when you use it and fills slowly on its own, faster in places rich in mana, such as near amethyst geodes or where Mana Crystals are found. No cooldown rule is needed.
- **Every class can use them,** Mages included, for elements outside their spells.
- **Ranger catch:** right-clicking with a bow while looking up draws an arrow, so on bows the seal uses look up + crouch only, or goes on the off-hand.
- **One per item:** each item holds a single imbue seal, so the choice of element matters.

## Levelling in an endless game

Minecraft never ends, so levelling uses a cap with endless mastery after it: a clear goal, and always something left to earn. Each class levels on its own, so a player who wants more can max a second class.

1. **A gate every 10 levels:** you’re capped at each gate until you beat it. Level 10 needs a trial (vanilla Trial Chambers at first), 20 the Elder Guardian, 30 the Ender Dragon, 40 the Wither and 50 the Warden. The new custom bosses add gates above 50. Each boss gives a key item; the Warden’s drops by script when it dies. Levels bring new techniques, more max actions or mana, and talent points.
2. **The order follows how players already progress:** early game, then the ocean, the End, the Nether bosses, and the Warden last as the hardest fight. Farming near spawn can’t skip the adventure.
3. **XP goes to your active class:** from kills, doing the class’s job in a fight, exploring, and dungeons and bosses (details below). It’s the add-on’s own XP, separate from the vanilla XP bar that enchanting uses.
4. **Less XP from mob farms:** killing the same mob type in one spot over and over gives less and less XP, so players can’t leave a grinder running to climb levels.
5. **Mastery after the final cap, with no end:** each mastery point gives a tiny bonus (+1% damage, slightly faster refill) or a cosmetic, like a particle trail. Each point takes more XP than the last, so it keeps going without breaking balance.
6. **Nothing lost on death:** levels and mastery stay on the player.

Where XP comes from:

- **Kills:** every hostile mob gives XP based on how tough it is. A zombie gives a little, elites and bosses a lot. Party members nearby share it.
- **Doing your class’s job, only during a fight** (so healing at full health or similar tricks give nothing): Fighter finishers; Vanguard damage taken; Barbarian damage dealt in rage; Ranger hits, more for long shots; Rogue backstabs and finishers; Mage spell hits and element reactions; Cleric heals and shields that land; Bard allies buffed in a fight; Summoner damage your summons deal; Necromancer souls collected and spent.
- **Exploring:** the first time you find a structure (village, temple, Trial Chambers, ocean monument) or a new biome.
- **Dungeons and bosses:** clearing a dungeon and beating a gate boss give big chunks.

## Dungeons and custom structures

Dungeons turn the add-on into an adventure, and they give the level gates and bosses somewhere to happen. Build them in three steps:

1. **Small structures first:** class shrines and trainers, ruins and camps with loot chests. Feature rules place them in new worlds. Build them in the structure editor, or drop them into a map with Bedrock Painter’s Structures tool.
2. **Dungeons built from rooms:** build rooms as separate pieces (entrance, halls, traps, a boss room), and a script joins them in a random order when a player finds the entrance. Every run is different, and placing one room at a time as players move in avoids lag.
3. **Tiers that match the level gates:** one tier for each level gate, from early crypts up to deep dark vaults near the Warden. Each ends with a boss that drops rare scrolls or the subclass key.

Two Minecraft limits to plan around:

- **Feature rules have a size limit:** they only place fairly small structures, so big dungeons are placed by script, which can place any saved structure.
- **No private copies like in MMOs:** everyone shares the same world, so a cleared dungeon rebuilds itself after a while, with its mobs and loot coming back.

Add a few small structures early, alongside the first classes, and leave room-built dungeons for later, with the bosses.

## Parties and playing solo

Parties are where classes pay off, because a Vanguard, a Cleric and a Mage together can do what none can alone. But every class must also work for a player on their own; a party only adds to that.

What parties bring:

1. **No friendly fire:** your spells and slams don’t hurt party members. This matters as soon as there are area spells.
2. **Shared XP:** party members nearby share XP from kills, so a Cleric who only heals still levels up.
3. **Party-only support:** Cleric heals, Bard songs and Vanguard shields reach you and your party, not strangers on a server.
4. **Combos across classes:** one player’s element sets up another’s reaction (a Mage makes mobs Wet, and a Storm caster Shocks them), and Rogues do extra damage to mobs taunted by a Vanguard.
5. **Role bonus:** a small boost when your party has different classes, so groups want variety.
6. **Party info on screen:** names and hearts of party members at the side. Partly possible on Bedrock, as a simple text list rather than real bars.
7. **Fair dungeon loot:** each player gets their own drop from a boss, so there’s no fighting over it.

It’s all script work: a party list saved in the world, and a form to invite and leave. Build 1 to 3 with the first classes, and add combos and role bonuses once there are several classes.

How the support classes play solo. The rule: support effects always include yourself at full strength, and a party just spreads them wider.

- **Cleric:** heals and shields work on yourself too, and Faith also fills from holy attacks, which hit undead extra hard. Holy zones heal you and hurt mobs standing in them.
- **Bard:** your songs buff you too. When no allies are near, each song also weakens nearby mobs (slowness or weakness), Inspiration fills from your own hits, and the finale burst does damage.
- **Vanguard:** already works alone, since Resolve fills from hits you take and pays for slams, Absorption hearts and heals. Played solo, the engage leap deals damage, since there’s no one to pull mobs away from.

## Starting the remake

Decided on December 22:

- **A clean rebuild:** make a copy of SpellBook, wipe all its spells, runes and seals, and rebuild the content on the new systems (class resources, one weapon per class, imbue seals, the new triggers). The full list of today’s content, to tick what comes back, is in SpellBook content to keep for the remake.
- **Class Table:** a new block where you pick a class and can swap any time. Each class keeps its own saved progress.
- **No starter kit:** everything is earned by exploring and smithing. Side skills like smithing may become their own skill lines later.
- **HUD:** every class gets a small bar like today’s mana bar.
- **Levels:** a gate every 10 levels: trial, Elder Guardian, Ender Dragon, Wither, Warden, then the new bosses (see “Levelling in an endless game”).
- **Name and namespace:** namespace `mcrpg`. Working name “CometGames: Runebound”, not final.
- **First start:** a JSON UI screen on first join where you pick a class and get its most basic skill. That first skill’s scroll is also easy to craft, so a player who loses it can always get it back. Everything else is earned.
- **Death:** as now. Skills are saved on the item, so if you die and the item despawns, its skills go with it. Seals like Soulbound are the way to keep an item.
- **Save data:** class progress is saved in the player’s dynamic properties. Versioning the save format can wait until closer to release, since test worlds may lose items.

### The Fighter’s first techniques (a first try, to adjust)

The Fighter has 4 actions, one back every 3 seconds. Basic sword hits are free.

| Technique | Trigger | Cost | What it does |
| --- | --- | --- | --- |
| Lunge | Right-click | 1 action | Dash 4 blocks forward and stab the first mob in the way |
| Cleave | Crouch + right-click | 2 actions | A wide slash that hits every mob in front of you and pushes them back |
| Finisher | Hit a mob (the third hit within 2 seconds) | 1 action | A heavy extra slash on the combo’s third hit |
| Rising Slash | Swaps in for Lunge | 1 action | Knocks a mob into the air for follow-up hits |
| Whirlwind | Swaps in for Cleave | 2 actions | Spin and hit every mob around you. With a Fire imbue seal it becomes the fire tornado |

## Build task list

In the order I suggest building it. Each phase ends with a test in game, so problems show up early. Tick items as they get done.

### 0. Get ready

- [x] Copy SpellBook into a new add-on: namespace mcrpg, name CometGames: Runebound, new pack ids
- [x] Wipe every spell, rune and seal, and keep the systems: binding, Arcane Table, triggers, HUD and mana code
- [x] Decide the Class Table recipe

  Recipe in build 0.1.0: a book on top, iron ingot, crafting table, iron ingot in the middle, 3 planks below. The plain Wand is now stick + lapis lazuli, so a new Mage needs no amethyst.

### 1. Core systems

- [x] One resource engine with settings per class (max, start, regen, gain on hit, gain when hurt, fade out of combat), built from the mana code
- [x] Class data on the player: active class, plus level and XP for each class
- [x] Class Table block: pick or swap your class any time
- [x] First-start JSON UI screen: pick a class and get its basic skill scroll
- [x] Small HUD bar for the active class, with pips for actions
- [x] Weapon rule: only the class weapon holds class skills, spells only on wands
- [x] Skill triggers: right-click, crouch + right-click and hit a mob, with look up kept free for imbue seals
- [x] Test whether a usable custom item slows the player, then build hold to charge with the slowdown after the threshold

  Built in 0.1.0, still to check in game: wands hold for 1.5 seconds with no built-in slowdown, slowness starts after 0.4 seconds of holding. If holding a wand does nothing, the game didn’t treat it as a usable item, and clicks still cast.
- [ ] Test in game

### 2. First two classes

- [x] Mage: wand, mana, the first spells from your picks, max mana that grows with level, crystal cap tuned

  First spells in 0.1.0, picked for testing until you choose: Arcane Bolt (basic), Firebolt, Frost Nova, Blink, and Meteor (Hold only). Max mana +5 per Mage level; Mana Crystals give +10 each, up to +100.
- [x] Fighter: sword, 4 actions, Lunge, Cleave and Finisher, then Rising Slash and Whirlwind
- [x] Basic skill scrolls that are easy to craft
- [ ] Test in game and tune the numbers

### 3. Levels and XP

- [x] Add-on XP: kills, the class’s job in a fight, exploring firsts, dungeons and bosses, less from farms

  Built in 0.2.0: a zombie gives 10 XP, bosses 600 to 4,000; Mage spell hits give 1, Fighter finishers 3. Level 10 takes about 2,400 XP. Exploring XP (40 a new biome, 150 a new structure) only works if this game version lets scripts see biomes and structures; dungeons come in phase 7.
- [x] Level gates and key items: trial at 10, Elder Guardian 20, Ender Dragon 30, Wither 40, Warden 50 (scripted drop)

  Built in 0.2.0: each gate boss drops a sigil for every player within 64 blocks (level 10: a Breeze, since Breezes only appear in Trial Chambers). Using the sigil opens that gate for every class. XP earned at a gate waits there, so opening it levels you up at once.
- [x] Level rewards: new techniques and spells, more actions or mana (Fighter +1 at 5 and 10)

  Skill unlocks in 0.2.0, with the scroll given on that level: Mage Firebolt 2, Frost Nova 4, Blink 6, Meteor 9; Fighter Cleave 2, Finisher 4, Rising Slash 6, Whirlwind 8. Lost scrolls can still be crafted.
- [x] Mobs that get stronger with class level

  In 0.2.0: from level 11, hostile mobs that spawn near you get one tier per 10 levels (+8 health and +1 strength level each, up to 4 tiers) and give 25% more XP per tier.
- [x] Mastery points after the final cap

  In 0.2.0: once the Warden gate is open and a class reaches 50, XP gives mastery points: +1% damage each, each costing 10% more than the last. Cosmetic rewards come later.
- [ ] Test in game

### 4. Imbue seals and elements

- [x] Imbue seals: one per item, look up + right-click, refill from the air, faster near amethyst

  Built in 0.3.0: Fire, Frost, Storm, Water and Wind Seals (amethyst shard + gold ingot + an element item). Only class weapons take them, one per item. A full seal gives 10 seconds of imbued hits, then refills in 60 seconds, or 20 seconds within 3 blocks of amethyst. Fighter techniques and Arcane Bolt take the seal’s element.
- [x] Element reactions (Wet + Storm, Chilled + Fire and the rest of the table in Part 2)

  Built in 0.3.0: all eight reactions from the table, plus Shatter (a Fighter, axe or earth hit on a Frozen mob). Marks last 6 seconds. Poison, nature, holy and shadow have no source yet, so Blast, Wildfire and Cancel wait for the classes that use them. Each reaction gives 2 class XP.
- [ ] Test in game

### 5. More classes, one at a time

- [x] Barbarian: axe, Rage, Frenzy

  Built in 0.4.0: Rage fills 1.5 per health point of damage you deal and fades after 6 s out of a fight. When it fills, an 8 second Frenzy: Strength I, Speed I, melee hits heal half a heart, every skill free, Rage drains to empty. Skills: Leap Slam (basic, paper + leather), Rend, Throwing Axe, War Cry, Earthshaker. Class job XP: damage dealt in Frenzy or with Rage half full.
- [x] Vanguard: vanilla mace, Resolve, engage leap, extra hearts

  Built in 0.5.0: Resolve fills 5 per health point a mob or player takes from you and fades after 10 s out of a fight. While you’re a Vanguard you have 4 extra hearts (hidden Health Boost II). Skills: Engage Leap (basic, paper + iron nugget; leaps at the mob you look at and taunts), Shield Wall, Ground Pound, Second Wind, Challenge. Taunted mobs are marked for the Rogue’s bonus. Class job XP: damage taken from hostile mobs.
- [x] Rogue: new dagger, Energy and combo points, stealth

  Built in 0.6.0: new Dagger (iron ingot over a stick, 5 damage, sword enchantments), Energy 60 that refills 10 a second, combo points from dagger hits (up to 5, fade after 10 s), backstabs from behind, Vanish for stealth. Rogue skills hit taunted mobs 30% harder. Skills: Shadow Strike (basic, paper + string), Venom Slash, Vanish, Eviscerate, Fan of Knives. Class job XP: backstabs and finishers.
- [ ] Ranger: bow with the two-stage draw, crossbow special bolt, Focus
- [ ] Cleric: new sceptre, Faith, holy zones
- [ ] Bard: instrument, Inspiration, songs
- [ ] Summoner: new staff, bound mana, minions (custom mobs)
- [ ] Necromancer: new scythe, Souls, undead helpers (custom mobs)
- [ ] Class armor sets with set bonuses (Fighter set gives +1 action)

### 6. Parties

- [ ] Party list with an invite and leave form
- [ ] No friendly fire, shared XP nearby, support that reaches only you and your party
- [ ] Later: cross-class combos, role bonus, party hearts on screen, a drop for each player from bosses

### 7. The world

- [ ] Small structures placed in new worlds: shrines, ruins, camps
- [ ] Scroll rarity in chest loot and mob drops
- [ ] Dungeons built from rooms, one tier per level gate, that rebuild after a while
- [ ] New mobs and elites, then custom bosses for the gates above 50
- [ ] Optional quest givers, and an in-game guide book

### Later or still open

- [ ] Which class gets the trident
- [ ] Talents, subclasses and hybrids like the Spellblade
- [ ] Side skills like smithing
- [ ] A character screen
- [ ] Save data versioning before release
- [ ] Make the screens easier for players (the Class Table, the Arcane Table and the Grimoire), after the core works
- [ ] Move the channelling, warning and other skill messages off the action bar to their own spot on screen

# Part 2: Background research

The research from December 17, on magic and classes in other games and what Bedrock allows. Part 1 is built from it.

## Magic: main ideas worth taking

SpellBook already does much of what the best magic games do: Terraria-style mana crystals, Noita-style spell chains, and gear that decides how many spells you carry. The biggest gap is that its 14 elements never react with each other. These five ideas would add the most, and all five can be built with Bedrock’s Script API:

1. **Element reactions** (Divinity: Original Sin 2, Genshin Impact, Spellbreak): a spell leaves a mark such as Wet, Burning or Chilled on a mob, and a second element sets off a bonus.
2. **Mana from fighting** (Terraria’s mana stars, Hollow Knight’s soul): mobs drop mana stars when you are low, so a mage never stands still waiting. The Battle Mage and Spellthief seals already do a little of this, but only for players who find them.
3. **Smarter mana regen** (Terraria): mana comes back faster when you stop casting or stand still, and slower while you cast.
4. **Cooldowns on the biggest spells** (Wizard of Legend, Guild Wars 2): with up to 600 max mana, Meteor and Blizzard can be cast back to back today. A short cooldown on top spells keeps them special.
5. **Summoning** (Terraria’s summoner class): spells that call helper mobs, with a cap on how many you can keep at once.

One idea does not fit: Magicka’s key-combo casting. Bedrock scripts can only read the jump and sneak buttons, and touch screens have too few buttons for combos.

## Terraria

Terraria has no class you pick: your class is whatever your weapons, armor and accessories boost, and you can switch by changing gear ([Class setups](https://terraria.wiki.gg/wiki/Guide:Class_setups)). Magic is one of four damage types, beside melee, ranged and summon. Almost every part of it can be rebuilt in Minecraft Bedrock, and SpellBook already has several.

| Terraria idea | How it works in Terraria | Possible in Minecraft? | SpellBook today |
| --- | --- | --- | --- |
| Mana pool | You start with 20 mana; every magic weapon spends some per use ([Mana](https://terraria.wiki.gg/wiki/mana)) | Yes, already built | 100 mana to start |
| Mana Crystals | Each one adds 20 max mana, up to 9 (200 total); gear raises it to a hard cap of 400 | Yes, already built | +20 each, up to +500 (600 total) |
| Mana regen | Faster the fuller you are, doubled when you stand still, almost stopped while you cast | Yes: the script checks speed and the last cast time each tick | Flat 5 per second |
| Casting with no mana | The weapon fires at 40% of its normal speed | Yes | You pay in health instead (overcharge) |
| Mana stars | Mobs and pots drop a star worth 100 mana, only when you are not full | Yes: a small glowing entity that the script gives you when you walk near it | Not built |
| Mana potions and Mana Sickness | A potion refills mana but cuts magic damage by 25% for 5 s; a second potion stacks to 50% for 10 s ([Mana Sickness](https://terraria.wiki.gg/wiki/Mana_Sickness)) | Yes: a drinkable custom item and a damage multiplier stored on the player | Not built |
| Mana Flower | Accessory: 8% cheaper spells, and it drinks a mana potion for you when you run dry ([Mana Flower](https://terraria.wiki.gg/Mana_Flower)) | Yes, as a seal | Close: the Efficiency seal makes spells 20% cheaper |
| Celestial Cuffs | +40 max mana, and taking damage gives back that much mana ([Celestial Cuffs](https://terraria.wiki.gg/wiki/Celestial_Cuffs)) | Yes, as a seal on armor | Close: Battle Mage gives 3 mana per melee hit, Spellthief 10 per spell kill |
| Magic weapon types | Staves, wands, magic guns and spell tomes, 81 magic weapons in all, each with fixed spells ([Magic weapons](https://terraria.wiki.gg/wiki/Magic_weapons)) | Yes | Better: any tool takes any spell, and each tool casts it its own way |
| Mage armor | Robes and hats add max mana (+20 to +100) and cut mana cost | Yes: the script reads worn armor | Close: the Deep Well seal gives +50 max mana |
| Summoner class | Staffs call minions that fight until you die; you start with 1 minion slot and gear raises it to 11 ([Minion slots](https://terraria.wiki.gg/wiki/Minion_slots)) | Yes: custom mobs that follow you and attack your target | Not built |
| Whips | Hitting a mob with a whip tags it, and your minions deal bonus damage to it ([Summon weapons](https://terraria.wiki.gg/wiki/Summon_weapons)) | Yes | Close: the Mark rune |
| Progression by gear | Better weapons come from bosses, biome chests and crafting, in stages from early game to post-Moon Lord | Yes: loot tables, crafting and boss drops | Gear tier sets slots (4, 6 or 8) and seals (1 to 3); scrolls come from chests |

The two Terraria ideas that would change SpellBook most are **mana stars** and the **summoner**. Mana stars make the mana bar part of the fight: you refill by killing things, not by waiting. The summoner adds a fourth way to play beside wand, sword and axe, and it pairs well with the existing Mark rune as a whip.

## Action games

Fast action games care most about how a spell feels in the moment and how spells flow into each other. Noita is the closest to SpellBook; Magicka is the one idea here that does not fit Minecraft’s controls.

| Game | How its magic works | Idea to borrow | Possible in Minecraft? |
| --- | --- | --- | --- |
| [Noita](https://noita.wiki.gg/wiki/Guide:_Wand_Mechanics) | A wand is a list of spells read left to right. Modifiers change the next spell, multicasts fire several at once, and triggers cast a spell where a projectile lands. Wands have their own mana, cast delay and recharge time | Spells that build on each other in order; a “shuffle” wand that is stronger but random | Yes, already built: SpellBook chains, modifier runes and the On hit rune work this way. The Chaos rune (random element, 20% more damage) is close to shuffle |
| [Magicka](https://en.wikipedia.org/wiki/Magicka) | 8 elements on 8 keys. You queue up to 5, then pick a way to cast: forward, area, on yourself or on your sword. Fire and cold cancel. No mana at all | Mixing elements on the fly; opposite elements cancelling | No for key combos: Bedrock scripts only read jump and sneak buttons, and phones and consoles have few free buttons. The “opposites cancel” rule fits element reactions |
| [Hollow Knight](https://hollowknight.wiki/w/Soul) | Each nail hit gives 11 Soul (max 99). A spell or a heal costs 33 | Mana that you earn by fighting up close, so mages still use their weapon | Yes, already built as the Battle Mage seal (3 mana per hit). Could become the base rule for swords |
| [Wizard of Legend](https://gamedeveloper.com/design/designing-i-wizard-of-legend-i-s-fighting-game-inspired-spell-combos) | Spells were tuned like a fighting game: how fast they start, when you can cancel into the next, how long you recover. Each spell is an opener, extender or finisher in a combo | Give spells a combo role, and tune start-up and recovery, not only damage | Yes: SpellBook has one 5-tick pause between all casts today, which could be set per spell instead |
| [Hades](https://primagames.com/tips/hades-what-are-duo-boons-how-get-duo-boons) | Each god’s boons upgrade one of your moves (attack, special, cast, dash). Duo boons, 28 in all, appear only once you hold boons from two gods | Bonus effects that unlock when you mix two elements in one build | Yes: the script can check which elements are bound to your gear and switch on a duo seal |
| [Spellbreak](https://gamerjournalist.com/spellbreak-gauntlets-elements-skills-and-combinations/) | You wear two element gauntlets. Spells mix in the world: a fireball through a tornado makes a fire tornado, lightning shocks water and ice, fire and frost cancel | Elements that react in the world, not only on mobs | Partly: spell against spell is possible because both are script-made entities; spell against vanilla water, powder snow and fire is possible too |

## RPGs

RPGs care most about how you learn spells, how you get stronger, and how a limited resource forces choices. SpellBook’s gear slots already match Elden Ring; Skyrim’s learn-by-using and Guild Wars 2’s element swap are the strongest new ideas.

| Game | How its magic works | Idea to borrow | Possible in Minecraft? |
| --- | --- | --- | --- |
| [Skyrim](https://en.uesp.net/wiki/Skyrim:Magic_Overview) | 5 schools. You learn spells by reading tomes, and a school levels up as you cast its spells (Novice at 0 to Master at 100). Casting with both hands costs about 2.8 times the magicka for about 2.2 times the power | Elements that level up as you use them, unlocking stronger versions | Yes: the script can count casts per element on the player and raise power at set levels |
| [Elden Ring](https://eldenring.wiki.gg/wiki/Memory_Slots) | You start with 2 spell slots and find Memory Stones for more, up to 12. Spells are swapped only at rest points | A limit on how many spells you carry, raised by exploring | Yes, already built: gear tier sets 4, 6 or 8 slots, and spells are bound at the Arcane Table |
| [Baldur’s Gate 3](https://www.shacknews.com/article/136610/spell-guide-baldurs-gate-3) | Spell slots refill only when you rest. Cantrips are weaker but free. Only one “concentration” spell can run at a time, and getting hit can break it | Free weak spells beside costly strong ones; one lasting spell at a time | Yes: a zero-cost basic spell per tool, and a rule that a new zone or aura ends the old one |
| [Diablo III](https://www.gamepressure.com/diabloiii/list-of-active-skills-wizard/z03b74) | Signature spells cost nothing; others spend Arcane Power. Each skill has about 5 runes that change it, such as more targets, lower cost or a new effect | A free spell to fill the gaps, and runes that change how one spell behaves | Yes, mostly built: SpellBook runes change the next spell, and each tool casts a spell its own way |
| [Guild Wars 2](https://wiki.guildwars2.com/wiki/attunement) | The elementalist swaps between 4 attunements (fire, water, air, earth). Each one swaps every weapon skill. The one you leave waits 10 s; the others 1.5 s | One button that swaps your whole spell set to another element | Yes: a wand could hold 2 to 4 chain sets and switch between them with crouch + jump |
| [Ars Magica](https://www.enworld.org/threads/game-design-masterclass-ars-magica.682857/) (tabletop) | Every spell is a verb (Create, Destroy, Control and 2 more) plus a noun (Fire, Body, Mind and 7 more), so 15 skills cover a very wide range of effects | Build spells from a small set of parts, not a long list | Partly: SpellBook’s runes already work as verbs; a full verb-plus-noun crafting screen would be large in JSON UI |

A design article on mana in RPGs makes one more point: if mana is scarce, players save it and only use their free attack, and new spells go unused ([Game Developer](https://gamedeveloper.com/design/controlling-the-stream-of-mana-in-rpgs-in-order-to-empower-the-player-to-use-the-game-s-mechanics)). SpellBook’s 5 mana per second avoids that, which is a good reason to keep regen generous.

## Element reactions

The games with the most loved magic let elements react: one spell sets up a state, and a second element cashes it in. SpellBook has 14 elements and element seals (Pyromancer, Cryomancer and others), but no element changes what another one does.

- **[Divinity: Original Sin 2](https://www.gamepressure.com/originalsinii/environmental-effects-and-combinations/zea274)** puts elements on the ground: fire turns water into steam, shock on water makes it electrified, fire on poison explodes, and blessing or cursing a surface changes all of these.
- **[Genshin Impact](https://www.icy-veins.com/genshin-impact/elements-and-elemental-reactions)** puts elements on enemies: 7 elements and about 10 reactions such as Melt (fire on ice), Frozen (water and ice; heavy hits then shatter the ice) and Superconduct (ice and lightning, which cuts physical resistance by 40%). The order matters, and each target can only take a new element so often.
- **[Breath of the Wild](https://www.engadget.com/2017/03/12/breath-of-the-wild-gdc-talk/)** calls its rules a “multiplicative” chemistry engine: a few simple rules (fire burns wood, wind pushes things) that players combine in ways the designers never scripted.

All three use few rules that players can guess. That matches Sanderson’s first law of magic: the better players understand the rules, the more clever things they can do with them ([Sanderson’s laws](https://www.brandonsanderson.com/blogs/blog/guide-to-sandersons-laws-of-magic-lecture-notes)).

A first set of reactions for SpellBook could look like this. Each one can be built with the Script API: the mark is a tag on the mob that wears off, and the result uses effects, fire, explosions and particles.

| Mob is marked | Hit with | Result |
| --- | --- | --- |
| Wet (water spells, or standing in water) | Storm | Shocked: the hit jumps to every wet mob nearby and stuns for 1 s |
| Wet | Frost | Frozen: the mob can’t move for 2 s; an earth or axe hit shatters it for bonus damage |
| Chilled (frost) | Fire | Melt: one big hit, then the chill is gone |
| Burning (fire) | Wind | Firestorm: the fire spreads to mobs around it |
| Burning | Water or frost | Steam: a cloud that blinds mobs inside it and puts the fire out |
| Poisoned (poison) | Fire | Blast: a small explosion that does not break blocks |
| Rooted (nature) | Fire | Wildfire: the mob burns twice as long |
| Any holy mark | Shadow (or the other way) | Cancel: both marks are removed, like fire and cold in Magicka |

The tag-and-trigger part is small. The work is in making each reaction readable: a clear icon or particle on the mob for each mark, and a sound and burst when a reaction fires.

## What Minecraft Bedrock allows for magic

Most ideas above can be built; the limits are buttons, screens and moving the player. SpellBook’s choice to bind spells to actions (right-click, hit, jump, land) instead of extra keys is the right one for Bedrock.

| Area | What Bedrock gives an add-on | What it means for magic |
| --- | --- | --- |
| Buttons | Scripts see use, attack, hits, jumping, sneaking and sprinting. The button-reading API only knows Jump and Sneak, and it is still a beta API ([InputButton](https://jaylydev.github.io/scriptapi-docs/latest/enums/_minecraft_server.InputButton-1.html)). Scripts can tell whether the player last used keyboard, controller or touch ([InputInfo](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.InputInfo-1.html)) | No Magicka-style key combos. Combine actions instead: crouch + use, look up + use, jump + land |
| Cooldowns | Items can have a built-in cooldown with a group name, so every item in the group waits together ([minecraft:cooldown](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/itemreference/examples/itemcomponents/minecraft_cooldown)). Scripts can also start item cooldowns | Per-spell cooldowns are simple; SpellBook’s HUD already draws a cooldown in its mana bar |
| Screens | Server forms (the book and table screens) and a reskinned HUD through JSON UI. No free drawing on screen during play | A crafting screen for spells is possible but slow to build; live info has to go through the HUD tricks SpellBook already uses |
| Effects on mobs | Tags, potion effects, setting on fire, explosions, particles, sounds and custom entities with models | Element reactions, marks, minions and mana stars are all possible |
| Moving the player | Pushing the player with an impulse does not work, so SpellBook uses knockback for Dash and Leap | Movement spells need care and testing in game |
| Multiplayer | Scripts run on the host or server, so everyone sees the same spell. Many spell entities and particles at once cost performance on Realms and servers | Cap minions and lasting zones per player; think about friendly fire and PvP balance |
| Survival progression | Loot tables for chests, mob drops, trades, crafting and boss drops | Rare scrolls from the Warden, Wither and Ender Dragon would give a Terraria-like path from early to late game |

On feel, Steve Swink’s game feel principles ([Game Developer](https://www.gamedeveloper.com/design/principles-of-virtual-sensation)) ask for instant feedback, results players can predict, and impact you can see and hear. Bedrock covers sound, particles, models and screen shake; it cannot freeze the game for a split second on a big hit, as fighting games do.

## Magic in SpellBook: keep, add, change

*Partly replaced by Part 1: you chose no cooldowns on spells, and the remake rebuilds every spell from scratch.*

SpellBook’s base is strong and close to Terraria and Noita; the best next step is element reactions, with mana stars and smarter regen as quick wins first. Effort below is a rough guess: small is a few files, large is new mobs, models and screens.

| Idea | Keep, add or change | Taken from | Effort |
| --- | --- | --- | --- |
| Mana as the main limit, with generous regen (5 per second) | Keep | Game Developer article on mana | None |
| Spell chains with modifier and trigger runes | Keep, and show in the book what a chain will do before you cast it | Noita, Sanderson’s first law | Medium |
| Spells bound to actions, not extra keys | Keep | Bedrock controls | None |
| Gear tier sets slots and seals | Keep | Elden Ring, Terraria | None |
| Paying with health when mana runs out | Keep: it is a more interesting cost than Terraria’s slowdown | Terraria, Sanderson’s second law (limits make magic interesting) | None |
| Mana regen faster when idle or standing still, slower while casting | Add | Terraria | Small |
| Mana stars that mobs drop when you are not full | Add | Terraria | Small |
| Mana potions with a short damage penalty | Add | Terraria | Small |
| Cooldowns on the biggest spells (Meteor, Blizzard, Tidal Wave, Quake, Void Rift) | Add | Wizard of Legend, Guild Wars 2 | Small |
| Rare scrolls from the Warden, Wither and Ender Dragon | Add | Terraria’s boss progression | Small |
| Element reactions (table above) | Add | Divinity 2, Genshin, Spellbreak | Medium |
| Elements that level up as you cast them | Add | Skyrim | Medium |
| Duo seals that wake up when your gear holds two elements | Add | Hades | Medium |
| Summon spells with a minion cap, and Mark as a whip bonus | Add | Terraria | Large |
| Mana Crystal cap of +500 (600 max mana) | Change: at 600 mana and 5 per second, late-game players may never run out. Either lower it to about +200, like Terraria’s crystals, and let seals and armor add the rest, or rely on cooldowns for the top spells | Terraria | Small |
| Key-combo casting | Leave out | Magicka | Not possible |
| A full spell-crafting screen (verb plus element) | Leave for later | Ars Magica | Large |

A sensible order: smarter regen, mana stars and top-spell cooldowns first, since each is small and changes how every fight feels. Then element reactions, which give the 14 elements a reason to be mixed. Summoning last, as its own update, since it needs new mobs and models.

## Classes: main ideas worth taking

The RPGs closest to your goal give each class two things: its own moves and its own resource bar. SpellBook already has the hard part, a system that binds moves to gear and triggers, so classes can be added on top of it rather than built from scratch. These five ideas would add the most, and all five can be built with Bedrock’s Script API:

1. **Each class owns a resource, not only a spell list** (World of Warcraft, Diablo IV): Mage keeps mana, a Warrior gets rage that builds by hitting and being hit, a Rogue gets energy and combo points. Your “actions” idea fits here as a small bar of charges that each class move spends.
2. **Techniques bound like spells**: a sword combo becomes a technique scroll bound at the Arcane Table to the same triggers (right-click, crouch + right-click, hit a mob, jump, land), paying actions instead of mana. Runes and seals keep working on it.
3. **Swap classes at a block, with a level for each class** (Final Fantasy XIV, Skyrim’s standing stones): you pick a class at the Arcane Table or a shrine, swap for free there, and each class keeps its own level.
4. **A subclass at a milestone, unlocked by a boss** (D&D subclasses, Path of Exile’s Labyrinth, Guild Wars 2 elite specializations): at a set class level, beating a trial lets you pick one of two directions.
5. **Roles for multiplayer** (World of Warcraft, Hypixel SkyBlock Dungeons): tank, healer and damage, with a bonus when you are the only player in your role.

Classes with different maximum health work one way round. Scripts can’t set a player’s maximum health directly, but the Health Boost effect raises it by 4 health (2 hearts) per level. A tank class can carry a hidden Health Boost that the script puts back after death or a bucket of milk. It only adds health, so a frail class would take extra damage instead of having fewer hearts.

## Kinds of class systems

Most games mix two or three of these kinds. SpellBook today is the classless kind; the best fit for a class add-on is switchable classes with their own levels, plus subclasses.

| Kind | How it works | Games | Fits SpellBook? |
| --- | --- | --- | --- |
| Fixed class, picked once | You choose at the start and can’t change | Diablo IV, Destiny 2, Wynncraft | Possible, but it fights SpellBook’s rebind-anything design. Could be a world setting |
| Starting class as a template | The class only sets your first stats and gear; you grow freely after | Elden Ring | Yes: a starter kit when you first pick |
| Classless, by gear | Your gear decides your role | Terraria, Monster Hunter | SpellBook today |
| Learn by doing | A skill rises as you use it | Skyrim | Yes |
| Switchable classes with their own levels | One character plays every class, switched by weapon or item | Final Fantasy XIV, Final Fantasy Tactics | Yes, the best fit |
| Subclass or specialization | You narrow your class at a milestone | D&D, World of Warcraft, Destiny 2, Guild Wars 2 | Yes |
| Multiclass or dual class | You mix two classes, with limits | D&D, Guild Wars 1 | Yes |
| Prestige or advanced class | Needs requirements, or a reset | D&D 3.5, Ragnarok Online, Path of Exile | Yes |
| Talent tree | Points spent in a tree of upgrades | World of Warcraft, Diablo IV, Path of Exile, Wynncraft | Partly: a list screen is easy; a drawn tree is large in JSON UI |
| Team roles | Tank, healer, damage | World of Warcraft, FFXIV, Hypixel Dungeons | Yes |
| Race or origin | Permanent powers and weaknesses | Origins mod | Partly |

## Fixed classes and roles

The big class games agree on one thing: a class is a set of moves, a resource, and a role in a group. FFXIV’s weapon-picks-your-class rule is already how SpellBook’s tools work.

| Game | How its classes work | Idea to borrow | Possible in Minecraft? |
| --- | --- | --- | --- |
| [World of Warcraft](https://warcraft.wiki.gg/wiki/Talent_tree) | 13 classes. Each has a class tree shared by all its specs and a tree for the spec you pick; hero talents add a third tree at level 71. One point per level from level 10. Talents change only in a rested area | Two trees: one for the class, one for the subclass. Changes only at a safe place | Yes: changes only at the Arcane Table. The tree screen can be a list of server form buttons |
| [Final Fantasy XIV](https://ffxiv.consolegameswiki.com/wiki/Jobs) | One character plays every class; equipping a weapon switches class instantly ([Armoury system](https://ffxiv.gamerescape.com/wiki/Armoury)). 21 jobs in tank, healer, melee, ranged and caster groups. A job unlocks from its base class at level 30. Jobs in one role share role actions | The held item picks the class; each class keeps its own level | Yes: SpellBook already reads the held tool (wand, sword, axe, pickaxe) |
| [Destiny 2](https://maxroll.gg/destiny-2/getting-started/class-and-subclass-overview) | 3 classes. Each has its own movement (double jump, lift, glide) and class ability (dodge, barricade, rift). Each has a subclass per element, with a super charged by damage and kills. 2 aspects decide how many small fragments you can add | Class = movement + one class ability. Subclass = element. A super charged by fighting | Yes: movement through knockback, as Dash and Leap do. SpellBook’s ultimate meter (off since 0.17.1) could come back as each class’s super |
| [Diablo IV](https://purediablo.com/diablo4/Resources) | 5 classes, each with its own resource: Barbarian Fury, Druid Spirit, Rogue Energy, Necromancer Essence (and corpses), Sorcerer Mana. Its April 2026 skill tree rework gave every skill branching upgrades; Rend can become a fire wave or reach past melee range ([Xbox Wire](https://news.xbox.com/en-us/2026/04/22/diablo-4-skill-tree-overhaul/)) | A different resource per class. Upgrades that change how a move behaves, not only its numbers | Yes: SpellBook runes already change how a spell behaves |

## Classless and switch-any-time systems

These games let players change what they are without starting over, which suits Minecraft, where friends drop in and out of a world. Skyrim’s stones show the simplest way to make a class a place you visit.

| Game | How it works | Idea to borrow | Possible in Minecraft? |
| --- | --- | --- | --- |
| [Skyrim](https://en.uesp.net/wiki/Skyrim:Standing_Stone) | No classes. 13 standing stones; the Warrior, Mage and Thief stones make their skill groups rise 20% faster. Only one stone works at a time, and you switch by touching another | A block that sets your class and can be swapped any time | Yes: a custom block that saves the class on the player |
| [Elden Ring](https://maxroll.gg/elden-ring/guides/elden-ring-starting-classes) | 10 starting classes that only set your first stats, level and gear. You can respec later but not change the starting class | The class gives a starter kit, then you build freely | Yes: give a kit of scrolls and gear on first pick |
| [Monster Hunter](https://www.icy-veins.com/monster-hunter-wilds/weapon-type-list) | No classes or levels. 14 weapon types, each with its own moves; Wilds lets you carry a second weapon and switch mid-fight | The weapon is the moveset | Yes, already built: each SpellBook tool casts its own way |
| [Final Fantasy Tactics](https://finalfantasy.fandom.com/wiki/Final_Fantasy_Tactics_jobs) | 22 jobs. Advanced jobs unlock from levels in others (Samurai needs Knight 4, Monk 5, Dragoon 2). Some abilities learned in one job can be used in any job | Unlock an advanced class by levelling two others; keep one passive from another class | Yes |
| Terraria (see the magic part above) | Your class is what your gear boosts: melee, ranged, magic or summon | Gear sets the class | SpellBook today |

## Subclasses, multiclassing and prestige classes

These are the systems that make a class grow over a long game. The common pattern is a milestone (a level plus a trial) that opens a choice you can’t get any other way.

| Game | How it works | Idea to borrow | Possible in Minecraft? |
| --- | --- | --- | --- |
| [D&D 5e](https://www.dndbeyond.com/sources/basic-rules/customization-options) | Each class picks a subclass in its first few levels. Multiclassing needs a 13 in the key abilities of both classes; levels in each class add up to your character level, spell slots combine, and some features (like Extra Attack) don’t stack | A second class with an entry requirement, and rules for what doesn’t stack | Yes: the script checks your levels before allowing a second class |
| [D&D 3.5 prestige classes](https://www.d20srd.org/srd/prestigeClasses/arcaneArcher.htm) | Advanced classes with requirements. The Arcane Archer needs elf or half-elf, attack bonus +6, three archery feats and 1st-level arcane spells; it has 10 levels | A hybrid class that needs two classes at a set level, such as a Spellblade needing Mage and Warrior | Yes |
| [Guild Wars 1](https://guildwars.fandom.com/wiki/Secondary_profession) | A fixed primary profession and a secondary one. The secondary gives its skills but not its primary attribute, and can be swapped once unlocked ([professions](https://wiki-en.guildwars.com/wiki/Guide_to_Professions)) | A second class at reduced power, without its signature | Yes: off-class scrolls cost more or lose their class bonus |
| [Guild Wars 2](https://wiki.guildwars2.com/wiki/Specialization) | 3 specialization slots open at levels 21, 45 and 71. An elite specialization goes in the third slot, changes the class’s core mechanic and adds a new weapon; it costs 250 hero points. Swaps only out of combat | A subclass that changes the class’s resource rule and unlocks a new tool type | Yes |
| [Path of Exile](https://pathofexile.fandom.com/wiki/Ascendancy_class) | 7 base classes and 19 ascendancies (3 each, 1 for the Scion). Finishing the Labyrinth trial unlocks your ascendancy; each Labyrinth gives 2 points, up to 8 | A trial dungeon that unlocks the subclass and a small tree of its own | Yes: a custom structure with a boss, which fits SpellBook’s structure plans |
| [Ragnarok Online](https://irowiki.org/classic/Transcendent) | Novice, then a first and a second class. At level 99 you can be reborn as a High Novice: 100 stat points instead of 48, 25% more HP and SP, a higher job cap and new skills | An endgame reset that makes a class stronger | Yes: the HP bonus can use Health Boost |

## Minecraft servers and mods that already have classes

Classes are proven in Minecraft: the biggest RPG server and the biggest minigame server both use them. All three examples are Java Edition, but Bedrock’s Script API can do most of what they do.

| Example | How its classes work | Idea to borrow | Possible on Bedrock? |
| --- | --- | --- | --- |
| [Wynncraft](https://wynncraft.wiki.gg/wiki/Classes) (server) | 5 classes, each tied to a weapon: Archer bow, Warrior spear, Mage wand, Assassin dagger, Shaman relik. Spells are 3-click combos; the Mage’s Heal is right, left, right. Each class has an ability tree with 3 archetypes (for Mage: Light Bender, Arcanist, Riftwalker); deep nodes need points in one archetype, such as Sunflare needing Light Bender 12, and some nodes lock out others ([Mage tree](https://wynncraft.wiki.gg/wiki/Mage/Ability_Tree)). Each class is its own save, switched with /class | Archetypes inside a class tree, with nodes that lock out others | Classes and trees: yes. Click combos: partly. The API lists a swing event for left-clicks, but 3-click combos are awkward on touch screens |
| [Hypixel SkyBlock Dungeons](https://hypixelskyblock.minecraft.wiki/w/Classes) (server) | 5 classes: Tank, Berserk, Mage, Healer, Archer. Each has passives, an ability and an ultimate on one item, and ghost abilities after death. If you are the only player in your role, your class abilities are doubled | A solo-role bonus, so a group wants one of each class | Yes: the script can count nearby players and their classes |
| [Origins](https://modrinth.com/mod/origins-reborn) (mod) | You pick an origin when you first join. Each has powers and weaknesses: Avian falls slowly but can’t eat meat; Enderian throws a pearl every 30 s but water hurts it; Blazeborn is fire-immune but water hurts it; Merling breathes underwater but not in air | Every strength paired with a weakness | Partly: effects, extra damage and diet rules are possible; swapping air and water breathing is hard |

## Stamina, rage and other resources for non-casters

Most class games give every class a resource, and the best ones fill each bar in a different way, so each class plays differently even with similar moves. Your “actions” idea is closest to stamina and energy: a small bar that refills by itself. Giving each class its own refill rule is what turns one bar into five different classes.

| Resource | Games | How it fills and empties | What it makes you do | SpellBook use |
| --- | --- | --- | --- | --- |
| Mana | Most RPGs | A big pool with slow regen | Plan your casts | Mage, as today (100 mana, 5 per second) |
| Stamina | [Elden Ring](https://eldenring.wiki.fextralife.com/Stamina), Dark Souls | Attacks, dodges, blocks, sprints and spells all spend it; it refills by itself; at zero you can’t attack, dodge or block. Elden Ring goes from 80 at level 1 to 170 at level 99 | Attack, back off, recover | The “actions” bar for Warrior and Ranger |
| Energy | [World of Warcraft](https://vanilla-wow-archive.fandom.com/wiki/Energy) rogue, Diablo IV rogue | A cap of 100 that starts full and refills fast (20 every 2 seconds in WoW) | A steady flow of cheap moves | Rogue |
| Combo points | [World of Warcraft](https://warcraft.wiki.gg/wiki/Combo_points) rogue | Builder moves add a point each, up to 5; a finisher spends them all, and more points means a bigger finisher | Build up, then cash in | Rogue: hits build points, a finisher technique spends them. It fits SpellBook’s chains |
| Rage or Fury | WoW warrior, [Diablo](https://diablo.fandom.com/wiki/Fury) barbarian | Starts at 0. Builds when you hit (about 4 to 6 per basic attack in Diablo III) and when you get hurt; fades out of combat (about 3 per second) | Stay in the fight | Warrior or a Berserker subclass |
| Adrenaline | [Guild Wars 2](https://wiki.guildwars2.com/wiki/Adrenaline) warrior | Each hit adds a strike; 3 stages of 10. A burst skill spends every full stage and gets stronger with each one; it fades after combat | Choose when to spend a big meter | A Warrior signature move |
| Actions per turn | [Baldur’s Gate 3](https://bg3.wiki/wiki/Gameplay_mechanics) | One action, one bonus action and one reaction, refreshed every turn | Pick your best move each turn | Not turn-based in Minecraft; becomes charges that refill over time |
| Corpses or souls | Diablo IV necromancer, Hollow Knight (see the magic part above) | Fuel taken from the fight, such as corpses on the ground | Fight close to where things die | Summoner: mobs drop souls that power minions |

For your actions bar, two shapes work:

- **A stamina bar** (for example 100 points): each technique spends some, and it refills fast after about a second without attacking. It reads like mana, so it is easy to learn.
- **Action charges** (for example 4 pips): each technique costs 1 or 2, and one pip comes back every few seconds. Pips are easy to read on a small phone HUD and match your idea of “a limit of actions.”

I suggest charges for the Warrior and Ranger, rage for a Berserker subclass, and energy plus combo points for the Rogue. Basic sword hits stay free and fill the bar, as Diablo’s basic skills do. All of these can run on one engine with a few settings per class (maximum, starting value, regen rate, gain on hit, gain when hurt, fade out of combat), built from SpellBook’s current mana code. Sprinting already spends vanilla hunger, so it is best not to tie the new bar to hunger.

## A class system for SpellBook

*Replaced by Part 1. This was the first proposal, made before your December 22 decisions (no Class tab or shrine, no starter kit, no off-class scrolls, ten classes instead of six).*

SpellBook can become a class add-on by adding three things on top of what it has: a class you pick, a resource for each class, and technique scrolls for non-mage moves. Spells, runes, seals, gear tiers and the Arcane Table all stay, shared by every class.

How it could work:

1. **Pick a class** at the Arcane Table (a new Class tab) or at a Class Shrine block. One class is active at a time, and you can swap there for free, like Skyrim’s stones and WoW’s rested areas. First pick gives a starter kit, as Elden Ring’s classes do.
2. **The class sets your resource bar** on the HUD (mana, actions, rage, or energy with combo points) and which scrolls are its own.
3. **Technique scrolls bind like spells** to the same triggers. A sword combo, a shield bash or a dodge roll is a technique that costs actions. Runes and seals work on techniques too. Any class can bind any scroll, but scrolls from another class cost 50% more, so classes stay open but each one has a clear lane.
4. **Each class levels on its own** by doing its job: casting for the Mage, melee hits for the Warrior, healing for the Cleric (Skyrim’s learn-by-doing, FFXIV’s per-class levels). Levels are saved per class on the player, so swapping never resets anything.
5. **At class level 5**, you can take one passive from another class you have at level 5 (Final Fantasy Tactics, Guild Wars 1).
6. **At class level 10**, a boss trial unlocks a choice of two subclasses (Path of Exile, D&D, Guild Wars 2). This ties into the magic part’s idea of rare scrolls from bosses.
7. **Later, hybrid classes** need two classes at level 10, such as a Spellblade from Mage and Warrior (D&D 3.5 prestige classes).

Six example classes, each starting from parts SpellBook already has. The resource numbers are first guesses to tune in game.

| Class | Main tool | Resource | Plays like | Built from today’s SpellBook | Subclass choices |
| --- | --- | --- | --- | --- | --- |
| Mage | Wand | Mana, as today | Ranged spell chains, element reactions | Wand rule (10% cheaper spells), Arcanist seal | Elementalist (stronger reactions) or Archmage (longer chains) |
| Warrior | Sword, axe | 4 action charges, one back every 3 s | Combos and cleaves up close | Sword rule (+25% damage), axe area rule, Battle Mage seal | Guardian (shields, Absorption, a tank) or Berserker (rage, Last Stand) |
| Rogue | Sword (a dagger item later) | Energy 100 plus up to 5 combo points | Build points, dash in, finish | Dash, Vanish, Blink, Mark rune | Assassin (finishers) or Trickster (decoys, poison) |
| Ranger | Bow, crossbow, trident | Focus: refills faster while still or crouching | Traps and volleys from range | Thorn Volley, Gust, Far Reach rune. Bows need new triggers; the API has events for releasing a bow and for arrows hitting | Hunter (a pet) or Sharpshooter (charged shots) |
| Summoner | A staff item | Souls dropped by mobs you kill | Minions and nature magic | Regrowth, Vine Grasp, thorn spells | Necromancer (undead minions) or Beastmaster (animals) |
| Cleric | Mace | Faith: fills when you heal or shield others, slow regen | Healer and support | Heal, Holy Light, Sanctuary, Smite, Rallying Cry | Priest (healing) or Paladin (holy melee) |

In a group, Guardian is the tank, Cleric the healer, and the rest deal damage. A solo-role bonus, like Hypixel’s, makes a group want one of each.

## What Minecraft Bedrock allows for classes

Almost everything a class system needs is possible with the Script API; maximum health and taunting need a workaround each, and the real limit is small HUD space on phones.

| Area | What Bedrock gives an add-on | What it means for classes |
| --- | --- | --- |
| Saving class and levels | Dynamic properties on the player. SpellBook already saves each gear loadout as JSON this way on items | Yes: class, levels and unlocks survive relogs and deaths |
| Picking a class | Server forms and custom blocks, like the Arcane Table | Yes |
| Extra resource bars | JSON UI on the HUD; SpellBook already draws its mana bar there | Yes: show only the active class’s bar, since phone HUDs are small |
| Technique moves | The same triggers spells use, plus script damage, area hits and knockback (pushing the player with an impulse does not work) | Yes |
| Bow and crossbow triggers | Events for releasing a used item and for projectiles hitting a mob or block ([world events](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.WorldAfterEvents.html)) | Yes, for a Ranger |
| Left-click combos | A swing event is listed in the current API, beside the beta button API for jump and sneak | Partly: test that it is stable on your version; touch players still find combos awkward |
| Maximum health | A script can set current health but not the maximum, which is read-only ([health component](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.EntityHealthComponent.html)). The Health Boost effect raises maximum health by 4 per level, can hide its particles, and is lost on death or milk. Overriding the player file is what Microsoft tells add-ons not to do ([guidelines](https://learn.microsoft.com/minecraft/creator/documents/practices/guidelinesforbuildingcooperativeaddons)) | Yes for more health: give tanks a hidden Health Boost and put it back on respawn or after milk, then fill the new hearts with a set-health call. Less health than normal is done with extra damage taken |
| Movement speed | The movement component has a set-value method ([movement component](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.EntityMovementComponent.html)), not documented for players; the Speed effect always works | Partly: test in game before building a fast class on it |
| Taunting mobs | Damaging a mob in the tank’s name (a script damage call with the tank as the damaging entity, or /damage with the tank as the cause) makes mobs that fight back turn on the tank | Yes: a taunt technique deals a small hit to nearby mobs in the tank’s name. Test it on bosses and on mobs that don’t fight back |
| Talent tree screen | Server forms are lists of buttons; a drawn tree needs JSON UI | A list-style tree is quick; a drawn one is a large job |
| Multiplayer | Scripts see every player’s class and position | Roles and solo-role bonuses are possible; check PvP balance |

## Classes in SpellBook: keep, add, change

*Replaced by Part 1 and the build task list. Kept to show where the ideas came from.*

The base stays; the first step is a class pick and a resource engine with just two classes, Mage and Warrior. Effort below is a rough guess: small is a few files, large is new mobs, models, structures or screens.

| Idea | Keep, add or change | Taken from | Effort |
| --- | --- | --- | --- |
| Spells, runes, seals and gear bound at the Arcane Table | Keep, shared by every class | Noita, Elden Ring | None |
| Each tool casting its own way (wand, sword, axe, pickaxe) | Keep: it is already weapon-as-moveset | FFXIV, Monster Hunter | None |
| Mana for the Mage | Keep | Most RPGs | None |
| Pick and swap a class at the Arcane Table or a shrine | Add | Skyrim, FFXIV, WoW | Small to medium |
| One resource engine with settings per class | Add, built from the current mana code | Diablo IV, WoW | Medium |
| Action charges on the HUD for Warrior and Ranger | Add | Elden Ring stamina, Baldur’s Gate 3 | Medium |
| Technique scrolls (sword combos, bashes, dodges) | Add | WoW, Diablo IV | Medium to large |
| A level for each class, raised by doing its job | Add | Skyrim, FFXIV | Medium |
| One borrowed passive from another class at level 5 | Add | Final Fantasy Tactics, Guild Wars 1 | Small |
| Subclasses unlocked by a boss trial at level 10 | Add | Path of Exile, D&D, Guild Wars 2 | Large |
| Solo-role bonus in groups | Add | Hypixel Dungeons | Small |
| Talent list for each class, with archetypes | Add later | Wynncraft, WoW | Medium as forms, large as a drawn tree |
| Hybrid classes (Spellblade) | Add later | D&D 3.5 | Medium |
| Class seals (Battle Mage, Arcanist, Pyromancer) | Change: make them class passives or class-only seals | WoW class trees | Small |
| Ultimate meter (off since 0.17.1) | Change: bring it back as each class’s super, when you are ready for it | Destiny 2 | Medium |
| More maximum health for tank classes | Add, with a hidden Health Boost | Ragnarok Online | Small |
| Taunt technique for tanks (a small hit on nearby mobs in the tank’s name) | Add | WoW, FFXIV tanks | Small |
| Casting by 3-click combos | Leave out for now | Wynncraft | Partly possible, awkward on touch |
| A class locked for good at world start | Leave out, or make it a world setting | Diablo IV, Wynncraft | Small |

A sensible order: the class pick and resource engine with Mage and Warrior first, then Warrior techniques, then class levels. After that, add Rogue, Ranger, Cleric and Summoner one at a time, and subclasses with boss trials last, since they need structures and bosses.

## Sources

Pages read for this write-up. SpellBook facts come from the 0.20.0 pack files.

- Terraria Wiki: [Mana](https://terraria.wiki.gg/wiki/mana), [Mana Sickness](https://terraria.wiki.gg/wiki/Mana_Sickness), [Mana Flower](https://terraria.wiki.gg/Mana_Flower), [Celestial Cuffs](https://terraria.wiki.gg/wiki/Celestial_Cuffs), [Magic weapons](https://terraria.wiki.gg/wiki/Magic_weapons), [Summon weapons](https://terraria.wiki.gg/wiki/Summon_weapons), [Minion slots](https://terraria.wiki.gg/wiki/Minion_slots), [Class setups](https://terraria.wiki.gg/wiki/Guide:Class_setups)
- Noita Wiki: [Guide: Wand Mechanics](https://noita.wiki.gg/wiki/Guide:_Wand_Mechanics)
- Wikipedia: [Magicka](https://en.wikipedia.org/wiki/Magicka)
- Hollow Knight Wiki: [Soul](https://hollowknight.wiki/w/Soul)
- Game Developer: [Designing Wizard of Legend’s fighting game inspired spell combos](https://gamedeveloper.com/design/designing-i-wizard-of-legend-i-s-fighting-game-inspired-spell-combos), [Controlling the stream of mana in RPGs](https://gamedeveloper.com/design/controlling-the-stream-of-mana-in-rpgs-in-order-to-empower-the-player-to-use-the-game-s-mechanics) (Christopher Gile, 2014), [Principles of virtual sensation](https://www.gamedeveloper.com/design/principles-of-virtual-sensation) (Steve Swink, 2006)
- Prima Games: [Hades duo boons](https://primagames.com/tips/hades-what-are-duo-boons-how-get-duo-boons)
- Gamer Journalist: [Spellbreak gauntlets and combinations](https://gamerjournalist.com/spellbreak-gauntlets-elements-skills-and-combinations/)
- UESP: [Skyrim: Magic Overview](https://en.uesp.net/wiki/Skyrim:Magic_Overview)
- Elden Ring Wiki: [Memory Slots](https://eldenring.wiki.gg/wiki/Memory_Slots)
- Shacknews: [Baldur’s Gate 3 spell guide](https://www.shacknews.com/article/136610/spell-guide-baldurs-gate-3)
- Gamepressure: [Diablo III wizard active skills](https://www.gamepressure.com/diabloiii/list-of-active-skills-wizard/z03b74), [Divinity: Original Sin 2 environmental effects](https://www.gamepressure.com/originalsinii/environmental-effects-and-combinations/zea274)
- Guild Wars 2 Wiki: [Attunement](https://wiki.guildwars2.com/wiki/attunement)
- EN World: [Game Design Masterclass: Ars Magica](https://www.enworld.org/threads/game-design-masterclass-ars-magica.682857/)
- Icy Veins: [Genshin Impact elements and reactions](https://www.icy-veins.com/genshin-impact/elements-and-elemental-reactions)
- Engadget: [Breath of the Wild GDC talk](https://www.engadget.com/2017/03/12/breath-of-the-wild-gdc-talk/)
- Brandon Sanderson: [Guide to Sanderson’s Laws of Magic](https://www.brandonsanderson.com/blogs/blog/guide-to-sandersons-laws-of-magic-lecture-notes)
- Script API docs: [InputButton](https://jaylydev.github.io/scriptapi-docs/latest/enums/_minecraft_server.InputButton-1.html), [InputInfo](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.InputInfo-1.html)
- Microsoft Learn: [minecraft:cooldown item component](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/itemreference/examples/itemcomponents/minecraft_cooldown)

For the classes part:

- [Warcraft Wiki: Talent tree](https://warcraft.wiki.gg/wiki/Talent_tree), [Combo point](https://warcraft.wiki.gg/wiki/Combo_points)
- [WoW Vanilla Archive: Energy](https://vanilla-wow-archive.fandom.com/wiki/Energy)
- [Console Games Wiki: FFXIV Jobs](https://ffxiv.consolegameswiki.com/wiki/Jobs), [Gamer Escape: Armoury](https://ffxiv.gamerescape.com/wiki/Armoury)
- [Maxroll: Destiny 2 classes and subclasses](https://maxroll.gg/destiny-2/getting-started/class-and-subclass-overview)
- [PureDiablo: Diablo IV resources](https://purediablo.com/diablo4/Resources), [Diablo Wiki: Fury](https://diablo.fandom.com/wiki/Fury), [Xbox Wire: Diablo IV skill tree overhaul](https://news.xbox.com/en-us/2026/04/22/diablo-4-skill-tree-overhaul/)
- [UESP: Skyrim standing stones](https://en.uesp.net/wiki/Skyrim:Standing_Stone)
- [Maxroll: Elden Ring starting classes](https://maxroll.gg/elden-ring/guides/elden-ring-starting-classes), [Elden Ring Wiki: Stamina](https://eldenring.wiki.fextralife.com/Stamina)
- [Icy Veins: Monster Hunter Wilds weapon types](https://www.icy-veins.com/monster-hunter-wilds/weapon-type-list)
- [Final Fantasy Wiki: Final Fantasy Tactics jobs](https://finalfantasy.fandom.com/wiki/Final_Fantasy_Tactics_jobs)
- [D&D Beyond: Customization options (multiclassing)](https://www.dndbeyond.com/sources/basic-rules/customization-options), [d20 SRD: Arcane Archer](https://www.d20srd.org/srd/prestigeClasses/arcaneArcher.htm)
- [Guild Wars Wiki: Guide to professions](https://wiki-en.guildwars.com/wiki/Guide_to_Professions), [GuildWars Wiki: Secondary profession](https://guildwars.fandom.com/wiki/Secondary_profession)
- [Guild Wars 2 Wiki: Specialization](https://wiki.guildwars2.com/wiki/Specialization), [Adrenaline](https://wiki.guildwars2.com/wiki/Adrenaline)
- [Path of Exile Wiki: Ascendancy class](https://pathofexile.fandom.com/wiki/Ascendancy_class)
- [iRO Wiki: Transcendent](https://irowiki.org/classic/Transcendent)
- [bg3.wiki: Gameplay mechanics](https://bg3.wiki/wiki/Gameplay_mechanics)
- [Wynncraft Wiki: Classes](https://wynncraft.wiki.gg/wiki/Classes), [Mage ability tree](https://wynncraft.wiki.gg/wiki/Mage/Ability_Tree)
- [Hypixel SkyBlock Wiki: Classes](https://hypixelskyblock.minecraft.wiki/w/Classes)
- [Modrinth: Origins Reborn](https://modrinth.com/mod/origins-reborn)
- Script API docs: [Health component](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.EntityHealthComponent.html), [Movement component](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.EntityMovementComponent.html), [World after events](https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.WorldAfterEvents.html)
- [Microsoft Learn: Guidelines for building cooperative add-ons](https://learn.microsoft.com/minecraft/creator/documents/practices/guidelinesforbuildingcooperativeaddons)
