# Runebound: armor, scrolls, seals, trinkets and runes

Dec 24, 2026 · John

Runes fit a kind of skill, with three extra for each class, and trinkets should draw their charge from places in the world. Everything else here is a list to edit: cross out what you don’t like, change numbers, or comment on a line.

## What’s in each tab

| Tab | You have | New here | In short |
| --- | --- | --- | --- |
| Runes | 3 | 57, and 16 for later | Each rune fits a kind of skill (Shot, Area, Summon, Song...). 30 are general, and each class gets 3 of its own |
| Trinkets | 15 | 12 | They hold 2 to 6 charges, fill slowly anywhere and fast in one kind of place. No cooldowns |
| Seals | 41 | 0 | All in: the first 12 in 0.51.0, the other 23 in 0.65.0 |
| Armor | 15 sets | 85 sets | 10 per class, each with a look, a recipe and a full set bonus |
| Scrolls | 54 | 246 | 30 per class, with level, cost, trigger and kind |

I read “around 30 scrolls minimum” as 30 per class in all, counting the ones you have.

## Your choices

**Settled on December 24:** runes fit a kind of skill, with about 30 general ones and 3 per class to start. Still open:

1. **A class for your five sets?** Settled on December 29 ("Yes, those classes"): Knight for the Fighter, Castle for the Vanguard, Frost Warden for the Mage, Atlas for the Ranger and Washi for the Rogue.
2. **Three trinkets at a time?** Settled on December 29: three, in a Trinket Pouch (see Trinkets).
3. **Scrolls above level 30 as loot?** I suggest finding them in dungeons and from bosses, not getting them for free at a level.

## What I’d build first

1. **The runes are built (0.22.0). The seal system is next.** Seals would take functions like runes do now. It’s code only, needs no art, and the 35 new seals plug into it.
2. **Done:** the trinkets are on charges (0.49.0), and your five sets have a bonus (0.50.0).
3. **The first five new scrolls of each class.** 50 scrolls, up to level 11, and only one needs a model (Caltrops). This is also when the armor triggers get their first scrolls.
4. **Done: all the seals.** The other 23 are in 0.65.0. The first 12 (0.51.0): Momentum, First Blood, Pin, Toll, Huntsman, Venom, Bramble, Soft Landing, Barbed, Evergreen, Everlast and Gleaner.
5. **Two armor sets per class at a time.** They need the most art: 340 icons in all.

The summoned creatures and everything marked Hard come last.

## Where this meets your earlier rules

- **No cooldowns.** The old trinkets had them, from 2 seconds to 2 minutes. Charges replaced them in 0.49.0.
- **Non-casters never make elements.** So the four element runes are for the five casters only, and no Fighter, Vanguard, Barbarian, Ranger or Rogue set or scroll makes fire, ice or lightning. Imbue seals and trinkets still can.
- **One imbue seal per item.** Unchanged, with 7 more to choose from.
- **7 actions at most for the Fighter.** Duelist stays the only set that adds one.
- **Skills only on the class weapon.** Unchanged for weapons. The scrolls for armor triggers follow the other half of that rule: armor stays open for passive and defensive skills.
- **Newer script version.** Three scrolls (Parry, Unbroken and Ghost Step) need to stop a hit before it lands. The add-on’s script version can’t do that, but newer ones can. Moving up could mean players need a newer Minecraft, so it can wait.

# Runes

Built in Runebound 0.22.0, not tried in game yet. Each rune fits a **kind of skill**, not a class. Every skill gets one or two kinds, every rune says which kinds it changes, and the weapon screen only lets you put a rune before a skill it works on. Each class then gets three runes of its own.

## The seven kinds

| Kind | What it covers | Skills you have today |
| --- | --- | --- |
| Strike | Hits what’s in front of you or what you aim at | Cleave, Rend, Eviscerate, Soul Siphon |
| Shot | Something flies | Firebolt, Smite, Volley, Throwing Axe, Bone Spear |
| Area | Hits a circle, a cone or a spot on the ground | Frost Nova, Ground Pound, Sanctuary, Discord |
| Move | Moves you | Blink, Lunge, Leap Slam, Engage Leap |
| Summon | Calls or orders something that fights for you | Spirit Wolf, Command, Raise Dead |
| Song | Keeps playing | Song of Valor, Haste and Mending |
| Aid | Heals, shields or strengthens | Mend, Aegis, Shield Wall, Bolster |

## Why not one class per rune

- **Homing would have to exist several times.** The Mage, the Cleric, the Ranger, the Rogue, the Barbarian and the Necromancer all have things that fly. One Homing rune for the Shot kind serves all six.
- **Your summon example solves itself.** Spirit Wolf is a Summon, so Homing doesn’t fit it, and summons get runes of their own.
- **New skills work at once.** Give a new scroll its kind and every matching rune already fits it.

### Tested on real skills

| Skill | Kind | Homing | Empower | Widen | A rune made for it |
| --- | --- | --- | --- | --- | --- |
| Firebolt | Shot | Yes, it bends toward mobs | Yes, 50% more damage | No | Fork: it splits when it hits |
| Summon Spirit Wolf | Summon | No | Yes, it bites 50% harder and locks 50% more mana | No | Pack: two smaller wolves |
| Song of Mending | Song | No | No | Yes, it reaches 12 blocks | Swell: it grows the longer it plays |
| Cleave | Strike, Area | No | Yes, 50% more damage | Yes, a wider slash | Execute: double damage on weak mobs |
| Mend | Aid | No | Yes, 50% more healing | No | Overflow: extra healing becomes extra hearts |
| Blink | Move | No | No | No | Rebound: crouch to go back |

## What this fixes in the game today

- **A rune on the wrong skill still costs you.** Empower before Summon Spirit Wolf or a song does nothing now, but you still pay its 8.
- **Flat costs are unfair between classes.** Empower costs 8 whatever your bar is. A Necromancer holds 20 souls, so one Empower on a 1-soul skill costs 9.

The fix for the second is a **share of the skill’s cost** instead of a flat number.

## What a rune costs each class

Agreed on December 24. The shares of all the runes on a skill are added up, then rounded up once. This is what Empower (+50%) does:

| Class | Bar | Example | Without | With Empower |
| --- | --- | --- | --- | --- |
| Fighter | 4 actions | Lunge | 1 action, back in 3 seconds | 1 action, back in 4.5 seconds |
| Mage | 100 mana | Firebolt | 14 | 21 |
| Vanguard | 100 Resolve | Ground Pound | 25 | 38 |
| Barbarian | 100 Rage | Rend | 15 | 23, or free in Frenzy |
| Ranger | 80 Focus | Volley | 20 | 30 |
| Rogue | 60 Energy | Venom Slash | 25 | 38 |
| Cleric | 100 Faith | Smite | 10 | 15 |
| Bard | 100 Inspiration | Discord | 25 | 38 |
| Summoner | 100 mana | Spirit Wolf | 10, locks 20 | 15, locks 30 |
| Necromancer | 20 souls | Bone Spear | 2 | 3 |

- **Fighter:** a rune never costs an action. It makes the actions a skill used come back slower, by the rune’s share. Quicken makes them come back twice as fast. Skills still have no cooldown.
- **Songs:** a rune’s share counts on the start and on every second. Widen on Song of Valor makes it use 3 a second, not 2.

## How it looks in code

A rune stays one small file with its own function, as now. It only gains the kinds it fits and its share:

```js
export default {
  id: "homing", type: "rune", kind: "modifier", name: "Homing",
  fits: ["shot"],        // the kinds it works on
  costShare: 0.4,        // 40% of the skill's cost (Fighter: slower refill)
  modify(cast) { cast.homing = Math.max(cast.homing, 6); },
};

// in a skill's file
shapes: ["shot"],

// the weapon screen and the cast both ask this
export const runeFits = (rune, skill) =>
  !rune.fits || rune.fits.some((k) => skill.shapes.includes(k));
```

## The rune list

The first set is 60 runes: 30 general ones and 3 for each class. Another 16 general ones wait at the end for later. “Old” means it comes back from SpellBook. A few pairs of a rune and a skill are refused even though the kind fits, because the rune would change nothing there. Ignite on Firebolt is one: it already burns.

## General runes (30)

### For many kinds

| Rune | Fits | Cost | What it does |  |
| --- | --- | --- | --- | --- |
| Empower | Strike, Shot, Area, Aid, Summon | +50% | 50% more damage or healing. A minion hits 50% harder and locks 50% more mana | Old |
| Far Reach | Strike, Shot, Move, Area | +30% | Reaches twice as far | Old |
| Widen | Area, Song, Aid | +50% | Covers 50% more | Old |
| Quicken | Strike, Shot, Area, Move, Aid | Half price | The skill costs half and is 25% weaker. On a skill with no damage or healing, it lasts or reaches 25% less | Old |
| Twin | Strike, Shot, Area | +100% | The skill goes off again a bit over half a second later, with a gold ring and a chime. A mob can’t be hurt twice within half a second, so any sooner the second one would do nothing | Old |

### Shot

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Homing | +40% | Bends toward the nearest mob in front of you. The Throwing Axe and Bone Spear fly straight at it | Old |
| Pierce | +40% | Goes through up to 3 more mobs | Old |
| Fork | +50% | Two smaller shots split off when it hits | Old |
| Ricochet | +40% | Bounces off blocks twice | Old |
| Split | +60% | Three at once in a spread, each at 60% damage | Old |

### Strike, Shot and Area

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Execute | +40% | Double damage to mobs under 30% health | Old |
| Leech | +50% | Heals you for a quarter of the damage | Old |
| Mark | +25% | Mobs it hits take 25% more from your skills for 8 seconds | Old |
| Force | +25% | Knocks mobs back hard | Old |

### Area

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Linger | +50% | The spot keeps hurting mobs for 3 seconds, 1 heart about twice a second | Old |
| Pull | +30% | Drags mobs toward the middle | Old |

### Move

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Dust Trail | +30% | Mobs where you passed are slowed for 3 seconds | New |
| Rebound | +50% | Crouch within 3 seconds to go back to where you started | New |

### Summon

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Pack | +50% | Calls two at 60% health and damage. Together they lock what one would | New |
| Lifebond | +40% | It takes a third of the damage you take while it’s within 8 blocks | New |
| Lasting | +40% | A minion has 50% more health. A risen lasts 90 seconds, not 60 | New |

### Song

A song pays the rune’s share on its start and on every second it plays.

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Swell | +40% | It gets one level stronger after 10 seconds without a break | New |
| Hush | Half price | It uses half the Inspiration and reaches half as far | New |

### Aid

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Overflow | +30% | Healing past full health becomes extra hearts, 4 at most | New |
| Shared Light | +50% | Also reaches the player closest to the first one, or your closest pet or minion if you’re alone | New |
| Steady | +40% | Lasts 50% longer | New |

### Elements (Mage, Cleric, Bard, Summoner and Necromancer only)

You decided that the other five classes never make an element from nothing. They keep the imbue seals for that. These fit Strike, Shot and Area.

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| Ignite | +30% | Mobs it hits burn for 5 seconds | Old |
| Frostbite | +30% | Mobs it hits get Slowness III for 4 seconds | Old |

### Between two skills

These sit in the chain between skills and fit any class.

| Rune | Cost | What it does |  |
| --- | --- | --- | --- |
| On Hit | Free | If the skill before it hits, the rest is cast from there. If it misses, the chain stops | Old |
| On Kill | Free | The rest only runs if the skill before it kills | Old |

## Class runes (30)

Three for each class. They play with the class’s own bar or its special rule, so they only make sense there.

| Class | Rune | Fits | Cost | What it does |
| --- | --- | --- | --- | --- |
| Fighter | Tempo | Strike | +50% | A technique used within 1.5 seconds after it costs nothing |
| Fighter | Combo Step | Strike | +30% | Counts as two hits toward Finisher |
| Fighter | Clean Cut | Strike, Area | +30% | If it kills, you get back every action it cost |
| Vanguard | Provoke | Strike, Area, Move | +25% | Mobs it hits are taunted for 10 seconds and get Weakness for 5 seconds |
| Vanguard | Payback | Strike, Area | +30% | Adds a quarter of the damage you took in the last 5 seconds |
| Vanguard | Grounded | Strike, Area, Move | +25% | You get Resistance II for 2 seconds as you use it |
| Barbarian | Blood Price | Strike, Area, Move | Health | You pay 1 heart instead of Rage |
| Barbarian | Carnage | Strike, Shot, Area | +30% | Mobs it hits bleed half a heart a second for 3 seconds |
| Barbarian | Frenzied | Strike, Shot, Area | +20% | In Frenzy, the skill goes off twice |
| Ranger | Long Shot | Shot | +30% | 40% more damage to mobs more than 16 blocks away |
| Ranger | Pinning Shot | Shot | +40% | Holds the mob it hits in place for 1 second |
| Ranger | Pet Signal | Strike, Shot | +25% | Your pets go for the mob it hits and deal 25% more to it for 5 seconds |
| Rogue | Opener | Strike | +25% | From behind or out of Vanish, it gives 2 more combo points |
| Rogue | Keepsake | Strike, Area, Aid | +30% | A finisher leaves you with 1 combo point |
| Rogue | Festering | Strike, Shot, Area | +30% | 40% more damage to poisoned mobs |
| Mage | Siphon | Strike, Shot, Area | +25% | Gives back half a mana for each health point of damage |
| Mage | Catalyst | Strike, Shot, Area | +30% | If it sets off an element reaction, the reaction deals double |
| Mage | Attune | Strike, Shot, Area | +20% | Your next skill costs 40% less if its element is different and you cast it within 3 seconds |
| Cleric | Zeal | Strike, Shot, Area | +40% | The most hurt player near you heals 30% of the damage |
| Cleric | Exorcism | Strike, Shot, Area | +40% | Undead it leaves under 25% health die, but not bosses |
| Cleric | Devotion | Aid | None | Heals 15% less, but fills your Faith 50% more |
| Bard | Showstopper | Area, Shot | +30% | Each mob it kills gives back 10 Inspiration |
| Bard | Harmony | Strike, Shot, Area, Aid | +25% | 20% stronger for each song you have playing |
| Bard | Crowd Pleaser | Strike, Shot, Area | +30% | Each mob it hits heals players within 8 blocks for half a heart, 2 hearts at most |
| Summoner | Pact | Aid, Strike, Shot | None | 10% cheaper for each living minion |
| Summoner | Pack Tactics | Strike, Shot | +25% | Your minions rush the mob it hits with Speed II and deal 25% more to it for 5 seconds |
| Summoner | Second Life | Summon | +50% | The minion gets back up once, with half its health |
| Necromancer | Harvest | Strike, Shot, Area | +1 soul | Each mob it kills gives 2 more souls |
| Necromancer | Blight | Strike, Shot, Area | +1 soul | Mobs it hits are cursed for 4 seconds |
| Necromancer | Grave Gift | Strike, Shot, Area | +2 souls | The first mob it kills rises at once as a risen for 20 seconds |

## For later (16)

Good runes that aren’t needed to start.

| Rune | Fits | Cost | What it does |  |
| --- | --- | --- | --- | --- |
| Swift | Shot | +25% | Flies twice as fast | Old |
| Orbit | Shot | +40% | Circles you for 3 seconds, then flies where you look | Old |
| Skyfall | Shot | +40% | Falls from above the spot you aim at | Old |
| Lucky Strike | Strike, Shot, Area | +30% | Each hit has a 25% chance to deal triple damage | Old |
| Detonate | Area | +60% | Each mob hit bursts and hurts the ones beside it for 60% | Old |
| Impact | Move | +40% | Mobs where you land are pushed away and take 1 heart | New |
| Volatile | Summon | +30% | It bursts for 3 hearts when it falls or its time runs out. Sending it away doesn’t set it off | New |
| Ovation | Song | +50% | The song keeps playing 5 seconds after you stop it or run out | New |
| Counterpoint | Song | +40% | Its effect on mobs works even with other players near you | New |
| Cleanse | Aid | +30% | Also removes one bad effect | New |
| Venom | Strike, Shot, Area (casters) | +40% | Mobs it hits get Poison II for 5 seconds | Old |
| Decay | Strike, Shot, Area (casters) | +40% | Mobs it hits get Wither II for 5 seconds | Old |
| On Miss | Between two skills | Free | The rest only runs if the skill before it misses | Old |
| Wait | Between two skills | Free | Waits half a second | Old |
| Desperation | Between two skills | Free | The rest only runs at half health or less | Old |
| Encore | Between two skills | +100% | Casts the skill before it again, with its runes | Old |

# Trinkets

A trinket is a small item you carry that does one thing, for any class, on a charge it draws from the place you’re in. The Ember Lantern drinks heat, so it fills fast beside lava. The Raven Feather drinks open sky, so it fills fast on a mountain.

## The Trinket Pouch (December 29, in since 0.69.0)

Newer than the rest of this chapter. **[John]** he decided it, **[idea]** we suggested it and he hasn't confirmed it.

- **[John]** One hotbar slot holds three trinkets: "I like the pouch". It replaces "only the first three trinkets in your hotbar work", because that "limits the player".
- **[John]** Right-click uses the trinket that's picked. Crouch + right-click switches to the next, and its name and charges show on screen.
- **[John]** Trinkets that work by themselves, like Saint's Knucklebone, work from inside the pouch, even when you aren't holding it.
- **[idea]** A bigger pouch with four or five places as a reward later.
- **[John]** These six new ones first, "yes add them in" (in the add-on since 0.49.0, before the pouch): Tide Pearl, Magpie Hook, Echo Bell, Vine Hook, Ender Anchor, Saint's Knucklebone.

**As built:** [docs/notes/0.69.0.md](../notes/0.69.0.md). It's a real bundle, found in End cities and woodland mansions, with a bar like the scrolls' while you hold it.

The plan from before it was built. He asked if it would use dynamic properties or an entity:
- **The plan:** a real bundle of our own (`minecraft:storage_item` and `minecraft:bundle_interaction`), so the trinkets stay real items inside it and nothing can be copied. The charges are dynamic properties on each trinket, so they stay with it.
- **No entity:** it would have to follow you, and trinkets could get lost with it.
- **The pouch waits for John's test.** The test pack has to show if scripts can read the bundle in the version we use, and if right-click is free or makes the bundle drop its items.
- **If that fails:** the pouch saves what's in it as dynamic properties on itself.
- Trinkets hold their numbers and what they do in `engine/relics.js` (`TRINKETS`, `useTrinket`). Charges are in `engine/charges.js`. For the pouch each one still needs `minecraft:storage_weight_modifier`.

## Decided on December 29, built in 0.49.0: charges, and found in chests

- **[John]** Every trinket you can use again works on charges, the old ones too: "Yes, all on charges".
- **[John]** You find trinkets, you don't craft them: "trinkets shouldnt be craftable". The old ones lose their recipe. Only the Jack Bomb and the Plague Vial keep one, because they're used up.
- **[John]** Each one hides in chests where it makes sense, in about one chest out of three ("Yes, do it that way"). Tide Pearl: shipwrecks and ocean ruins. Vine Hook: jungle temples. Echo Bell: ancient cities. Ender Anchor: End cities. Evoker Signet: woodland mansions. The others get a place the same way.
- What each trinket holds, where it fills and the chance per chest, as built: [notes/0.49.0.md](../notes/0.49.0.md). That page is right where it differs from the tables below. Not tried in Minecraft yet.

## What sets them apart from seals

|  | Seal | Trinket |
| --- | --- | --- |
| Where it goes | Into a socket on your gear | Its own item, in your hotbar or the pouch |
| What it changes | How your gear and your class fight | What you can do in the world: travel, light, mining, a way out |
| What it draws | Plain mana from the air, faster near amethyst | One kind of mana, from the places that hold it |
| How you use it | By itself, or look up + right-click | Hold it and right-click, or just carry it |
| How strong in a fight | It matters | A little. Your class skills stay the main thing |

## The rules

1. **Charge, not cooldown.** Each trinket holds a few charges, listed below. A use takes one, and you can use it again as long as one is left. This also fits your “no cooldowns” rule, which the trinkets broke before 0.49.0 with their 30 to 120 second waits.
2. **It fills everywhere, slowly.** So it’s never useless. It fills four times faster near its source. The times in the tables are for near the source, so 40 seconds there is 160 seconds anywhere else.
3. **Three count, in the pouch.** Once the pouch is built, only the trinkets in it draw mana and work (see above). Until then every trinket you carry works.
4. **One charge per kind.** Two Frostheart in your bag share the same charges, so copies don’t help.
5. **No class needed.** A trinket never spends your class bar. The Blood Chalice is the one that fills it.

The charges can show as the item’s own durability bar, so it needs no new HUD. The bar only changes when a charge is used or comes back, which should keep the item from bobbing in your hand. That still has to be tested in game.

## The sources

| Mana | Where it fills fast | How annoying | Charges |
| --- | --- | --- | --- |
| Heat | Lava, fire, magma or a campfire within 4 blocks, and anywhere in the Nether | Easy, you can place it at home | 2 |
| Cold | Ice, snow or powder snow within 4 blocks | Easy | 2 |
| Water | When you stand in water | Easy | 2 |
| Growth | Leaves, crops, moss or flowers within 4 blocks | Easy | 2 |
| Metal | Copper, iron, gold, a bell or a lodestone within 4 blocks | Easy | 2 |
| Crystal | Amethyst within 4 blocks | Easy once you find a geode | 2 |
| Stars | At night with nothing over your head | You wait for night | 3 |
| Stone | Below height 0 | You dig down | 3 |
| Life | Mobs that die within 16 blocks. Without kills, one charge comes back in 160 seconds | You fight for it | 3 |
| Sky | Above height 120 with nothing over your head | You climb a mountain or a tower | 4 |
| Void | The End, or crying obsidian within 4 blocks | You travel or trade for it | 4 |
| Storm | Rain or thunder | You can’t choose when | 6 |

The harder the source is to reach, the more charges the trinket holds. Scripts can check all of these. The block check should run every 5 seconds, as the amethyst one for seals does now.

## The nine you have

Seven become charged trinkets and keep what they do. The Jack Bomb and the Plague Vial are used up when you throw them, so I’d move them to a group of their own, Throwables. They keep their recipes.

| Trinket | Mana | Charges | One comes back near its source after | What one charge does |
| --- | --- | --- | --- | --- |
| Ember Lantern | Heat | 2 | 40 s | Fire Resistance and Night Vision for a minute |
| Frostheart | Cold | 2 | 20 s | Cold bursts out 5 blocks: 2 hearts and Slowness III |
| Storm Jar | Storm | 6 | 20 s | Lightning on the mob you aim at, 4 hearts, and it jumps to 2 more |
| Raven Feather | Sky | 4 | 20 s | Slow Falling and Speed for 20 seconds |
| Star Compass | Stars | Never runs out |  | Points to your bed |
| Evoker Signet | Crystal | 2 | 40 s | Resistance II for 8 seconds |
| Blood Chalice | Life | 3 | 5 kills | Trades 2 hearts for 40% of your class bar |

## New ones you use

| Trinket | Mana | Charges | One comes back near its source after | What one charge does |
| --- | --- | --- | --- | --- |
| Tide Pearl | Water | 2 | 40 s | Breathe and see under water for a minute (Conduit Power) |
| Verdant Locket | Growth | 2 | 40 s | Crops within 3 blocks grow one stage |
| Miner’s Canary | Stone | 3 | 40 s | Ores within 8 blocks sparkle for 10 seconds. The sparkles only show on ore faces next to air, so caves are where it shines |
| Magpie Hook | Metal | 2 | 20 s | Items on the ground within 10 blocks fly to you |
| Echo Bell | Crystal | 2 | 20 s | A mark appears over every hostile mob within 24 blocks for 8 seconds |
| Ender Anchor | Void | 4 | 40 s | The first use marks a spot. The next one, within 5 minutes, brings you back to it. The trip takes one charge in all |
| Backwards Hourglass | Void | 4 | 120 s | Puts you where you were 4 seconds ago, with the health you had then |
| Swamp Charm | Water | 2 | 40 s | Removes your bad effects |
| Pocket Campfire | Heat | 2 | 40 s | Drops a small camp for 15 seconds. Players near it heal half a heart every 2 seconds. **Model** |
| Vine Hook | Growth | 2 | 20 s | Pulls you to the block you look at, up to 20 blocks away. **A rope swing with 6 hooks since 0.69.0** |
| Merchant’s Scale | Metal | 2 | 120 s | Village Hero for a minute, for cheaper trades |

## New ones that work while you carry them

| Trinket | Mana | Charges | One comes back near its source after | What one charge gives |
| --- | --- | --- | --- | --- |
| Wayfarer’s Knot | Sky | 4 | 40 s | 2 minutes of Speed I. It only counts down when you haven’t fought for 10 seconds |
| Saint’s Knucklebone | Stars | 3 | 120 s | When you drop below 3 hearts, 4 extra hearts for 10 seconds |
| Cat’s Eye | Stars | 3 | 40 s | 3 minutes of Night Vision, at night or below height 40 |
| Bottled Breeze | Sky | 4 | 20 s | A fall that would hurt you turns into a soft landing |
| Gravedigger’s Coin | Life | 3 | 5 kills | A mob you kill drops its loot twice. It happens on 20% of your kills. Scripts can’t read a mob’s loot in your version, so the list has to be written by hand. **Hard** |
| Hunter’s Tooth | Life | 3 | 3 kills | 5 minutes of seeing the health of the mob you look at |
| Smith’s Thimble | Metal | 2 | 20 s | Repairs 50 points of durability on the tool in your hand, slowly, when you aren’t fighting |

That makes 25 trinkets with your seven, plus the two throwables.

## Where to find them

To keep “everything earned by exploring or smithing”, each trinket could turn up where its mana is strong: the Tide Pearl in shipwrecks and ocean ruins, the Miner’s Canary in mineshafts, the Ender Anchor in End cities. Decided on December 29, without recipes: see "Decided on December 29" above.

# Seals

**[John]** on December 29: a scroll does something, and a seal is always on or adds a power to your hits ("Yes, good split"). So the five armor seals that charged up and went off by themselves are Guard scrolls now: Rebuke, Last Light, Slipstream, Cinderproof and Gillstone. What they do is in [scroll-rework.md](scroll-rework.md).

Here are 35 new seals, on top of the six you have (Fire, Frost, Storm, Water, Wind and Soulbound). None of them repeats a seal from SpellBook, so those 21 can still come back later.

**All 35 are in: the last 23 since 0.65.0** ("For the seals, go with your pick", December 30). [notes/0.65.0.md](../notes/0.65.0.md) is right where it differs from the tables below.

**[John]** These 12 come first, "Those 12 are good": Momentum, First Blood, Pin, Toll, Huntsman, Venom, Bramble, Soft Landing, Barbed, Evergreen, Everlast and Gleaner. In since 0.51.0, with a recipe like the first six: [notes/0.51.0.md](../notes/0.51.0.md) is right where it differs from the tables below. 23 are left.

- **Recipe:** an amethyst shard and a gold ingot, as now, plus the item in the “Third item” column.
- **Stacking:** the same seal on two pieces counts once.

## Imbue seals (7)

Look up + right-click with your class weapon. For 10 seconds every hit carries the seal’s power. Still one per item. Venom and Bramble let any class set off the Blast and Wildfire reactions.

| Seal | Third item | What your hits do for 10 seconds |
| --- | --- | --- |
| Stone Seal | Iron block | 1 more heart, and they shatter Frozen mobs |
| Venom Seal | Spider eye | Poison I for 3 seconds. A fire hit then sets off a Blast |
| Bramble Seal | Vines | Hold the mob in place for 1 second. A fire hit then sets off Wildfire |
| Dawn Seal | Glowstone dust | 1 more heart, or 2.5 more to undead |
| Dusk Seal | Wither rose | Weakness and Wither I for 3 seconds |
| Rift Seal | Ender pearl | Pull mobs within 4 blocks toward the one you hit |
| Prism Seal | Prismarine crystals | A random element each time, out of the five you have |

## Weapon seals (14)

They sit on your class weapon and always work.

| Seal | Third item | What it does |
| --- | --- | --- |
| Momentum | Sugar | Each hit in a row on the same mob deals 5% more, up to 25% |
| Giantslayer | Saddle | 20% more damage to mobs with more than 40 hearts |
| First Blood | Redstone | Your first hit on a mob at full health deals 3 more hearts |
| Toll | Bell | A kill heals 1 heart |
| Spillover | Honey bottle | While your class bar is full, hits deal 15% more |
| Second Edge | Flint | Every fifth hit strikes twice |
| Huntsman | Rabbit’s foot | After a kill, your next hit within 5 seconds deals 50% more |
| Rupture | Pointed dripstone | A hit while you fall makes the mob bleed: half a heart a second for 4 seconds |
| Conductor | Copper ingot | Setting off an element reaction fills 10% of your bar |
| Rhythm | Note block | Three different skills within 6 seconds give back 15% of your bar |
| Reaching | Spyglass | Your skills reach 15% farther |
| Breadth | Bowl | Your areas are 15% bigger |
| Pin | Tripwire hook | 25% more damage to slowed, rooted or frozen mobs |
| Deep Breath | Turtle scute | Hold skills charge 25% faster (casters only). To test in game |

## Armor seals (8)

| Seal | Third item | What it does |
| --- | --- | --- |
| Soft Landing | White wool | Falls hurt half as much |
| Barbed | Cactus | Mobs that hit you up close take 1 heart |
| Shellback | Shulker shell | Crouching below half health gives Resistance I |
| Rampart | Stone bricks | Standing still for 2 seconds gives Resistance I until you move |
| Evergreen | Moss block | Out of a fight, heal half a heart every 5 seconds |
| Purity | Milk bucket | Poison, Wither and Weakness last half as long |
| Kinship | Candle | 5% more damage for each other player within 8 blocks, up to 20% |
| Grudge | Fermented spider eye | The mob that last hurt you takes 20% more from you for 10 seconds |

## Seals for any gear (6)

| Seal | Third item | What it does |
| --- | --- | --- |
| Ledger | Book and quill | 10% more class XP |
| Everlast | Obsidian | This item wears out half as fast |
| Wellspring | Heart of the sea | The imbue seal on this item fills 50% faster |
| Slow Burn | Coal block | The imbue seal on this item lasts 5 seconds longer |
| Gleaner | Hopper | What your kills drop goes straight to your bag |
| Trophy | Item frame | Counts this weapon’s kills. Every 100 gives 1% more damage, up to 5% |

## What to change in the code first

The engine already calls functions on a seal when a skill hits, when you cast and when your health is low, but no seal uses them yet, and what an imbue seal does is written into the engine, not into the seal. Before adding 35, I’d give every seal the same shape as a rune: one file with its own functions.

```js
export default {
  id: "toll", type: "seal", name: "Toll", goesOn: "weapon",
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:bell"],
  onKill(ctx) { ctx.heal(ctx.player, 2); },          // 2 health points = 1 heart
};
```

With `onHit`, `onKill`, `onHurt`, `onCast`, `onTick` and `onImbueHit`, all 35 fit this shape.

# Armor sets

Every class gets 10 sets: the ten class sets you have, your own five sets, and 85 new ones. **[John]** picked the classes for his five on December 29: "Yes, those classes". He said "Yes, build it" to their bonuses and to recipes for Atlas and Washi. All in since 0.50.0: [notes/0.50.0.md](../notes/0.50.0.md).

- **Bonus:** you need all four pieces and the right class, as now. Anyone can still wear a set for its armor.
- **Recipe:** the base piece plus 2 of the material, as now. “Iron + string” means an iron helmet and 2 string for the helmet. No two sets share a recipe.
- **Strength:** a set protects as much as its base piece, so diamond and netherite sets are the late ones.
- **Art:** each new set needs four icons, one texture and usually a model. That’s 340 icons for all 85, so this is the longest list to finish. **Model** marks the few that need parts a normal armor shape can’t show.
- **Your rule on elements:** no set gives fire, ice or lightning to the five classes that don’t cast.

## Fighter

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Duelist (have) | Steel helm with a red plume, red chain | Iron, as now | 1 more action |
| Knight (yours) | White and red tabard over steel | Iron + white wool, as now | Finisher deals 25% more |
| Militia | Kettle hat, brown tabard over chain | Chainmail + leather | After 5 seconds without a technique, the next deals 20% more |
| Fencer | Slim white jacket, half cape, mesh mask | Iron + string | Dashes go 2 blocks farther |
| Gladiator | Bronze half chest, tall crest, one bare arm | Copper + red wool | 4% more damage for each mob within 5 blocks, up to 20% |
| Ronin | Lacquered plates, wide shoulders, fierce mask | Iron + bamboo | After 2 seconds without being hit, your next hit deals 2 more hearts |
| Blademaster | Long dark coat with small sword badges | Diamond + lapis lazuli | Actions come back 20% faster |
| Warlord | Black plate with a torn red banner | Diamond + netherite scrap | A kill makes your next technique deal 30% more |
| Champion | White and gold plate, laurel crown | Diamond + gold ingot | You have 3 seconds, not 1.5, to chain a cheaper technique |
| Dragonslayer | Black scales, horned helm, purple visor | Netherite + dragon’s breath | 25% more damage to bosses and mobs with more than 40 hearts |

## Vanguard

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Bulwark (have) | Steel great helm, blue and gold | Iron, as now | Resolve fills 25% faster and fades half as fast |
| Castle (yours) | Stone walls, towers on the shoulders | Iron + stone bricks, as now | Mobs you taunt get Weakness I |
| Tortoise | Green shell on the back, round helm | Leather + turtle scute | Crouching gives Resistance I |
| Ramhorn | Curled horns, woolly collar | Iron + light gray wool | Your leaps push mobs 50% harder |
| Sentry | Overlapping armadillo plates | Iron + armadillo scute | Extra hearts from your skills last 50% longer |
| Royal Guard | Tall fur hat, blue coat, gold braid | Gold + blue wool | At half Resolve or more, players within 8 blocks get Resistance I |
| Anvil | Square black iron slabs | Iron + iron block | Slams deal 20% more after a fall of 3 blocks or more |
| Deepguard | Prismarine plates, coral crest | Diamond + prismarine shard | Mobs that hit you up close get Slowness II for 2 seconds |
| Obsidian Titan | Cracked black slabs with a purple glow | Diamond + crying obsidian | At full Resolve, your next skill costs half |
| Wardenplate | Sculk plates, ribs, two tall horns | Netherite + echo shard | Below 3 hearts, a shock wave pushes and slows mobs within 6 blocks. It needs full Resolve to be ready again |

## Barbarian

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Berserker (have) | Horned helm, fur and leather | Iron, as now | Frenzy lasts 3 seconds longer |
| Boarhide | Tusked hood, rough hide | Leather + bone | Hits you take also fill Rage |
| Warpaint | Bare chest with blue paint, feathers | Leather + blue dye | The less health you have, the more damage you deal, up to 25% |
| Ironjaw | Spiked collar, iron jaw guard | Chainmail + iron ingot | Bleeding lasts 3 seconds longer |
| Red Raider | Round helm, striped sailcloth | Copper + leather | Rage fades half as fast |
| Bearskin | Bear head for a hood, claws | Iron + brown wool | 2 extra hearts while Rage is above half |
| Bonebreaker | Skull shoulders, bone helm | Iron + bone block | Your skills give Weakness for 3 seconds |
| Hoglin Chief | Crimson hide, big tusks | Diamond + magma cream | Fire can’t hurt you in Frenzy |
| Ravager Rider | Grey horns, saddle straps | Diamond + leather | Skills that throw mobs up throw them twice as high |
| Worldbreaker | Black plate with molten cracks | Netherite + magma block | When Frenzy ends, the ground bursts for 4 hearts within 5 blocks |

## Ranger

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Falconer (have) | Green hood, leather, a falcon’s perch | Iron, as now | Arrow hits give 25% more Focus |
| Atlas (yours) | Folded paper world: volcano, hills, sea | Iron + empty map | Speed I when you haven’t fought for 10 seconds |
| Trapper | Fur-lined coat, loops of rope | Leather + tripwire hook | Two more traps at once |
| Deerstalker | Antler hood, tan hide | Leather + rabbit hide | After 3 seconds crouched, your next arrow deals 25% more |
| Marshwalker | Reed hat, moss cloak | Iron + moss block | Focus refills 30% faster on grass, on moss or in water |
| Skysniper | Goggles, long light blue scarf | Iron + light blue wool | The Focus bonus for long shots doubles |
| Crossbow Captain | Grey coat, one big shoulder plate | Iron + dark oak log | Special bolts cost 30% less Focus |
| Strider | Red Nether leather, one-lens mask | Diamond + warped fungus | Speed II while you draw. It cancels part of the bow’s slowdown, since scripts can’t remove it |
| Phantomhide | Grey-blue wings folded into a cape | Diamond + phantom membrane | Slow Falling while you draw in the air |
| Starseeker | Night-blue cloak with constellations | Netherite + amethyst shard | Every fifth arrow flies through the mob it hits |

## Rogue

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Nightblade (have) | Dark hood and mask, red sash | Iron, as now | Energy refills 20% faster |
| Washi (yours) | White and red folded paper, swept wings | Iron + paper | Your first hit out of Vanish gives 2 more combo points |
| Cutpurse | Patched vest, belt of coins | Leather + gold nugget | A finisher that kills has a 20% chance to drop an emerald |
| Venomweaver | Eight-eyed hood, web cape | Leather + spider eye | Your poison lasts 3 seconds longer |
| Smuggler | Wide hat, oilskin coat | Copper + ink sac | Combo points last 20 seconds out of a fight, not 10 |
| Shadowdancer | Black and violet wraps | Iron + black dye | Skills that move you cost 5 less Energy |
| Plague Doctor | Beak mask, long coat | Iron + fermented spider eye | A poisoned mob that dies near you gives a combo point |
| Phantom Thief | White mask, tall hat, black cape | Diamond + quartz | You’re invisible for 1 second after Shadow Strike |
| Enderstalker | Dark scales, purple eyes | Diamond + ender pearl | Hits from behind deal 1 more heart |
| Voidwalker | Cracked armor leaking purple light | Netherite + shulker shell | A finisher with 5 combo points gives back 2 |

## Mage

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Runecaster (have) | Purple hood, glowing runes | Iron, as now | 20 more max mana |
| Frost Warden (yours) | Blue hood, white fur | Iron + snowball, as now | Frost skills deal 20% more and slow 2 seconds longer |
| Apprentice | Hat too big, patched blue robe | Leather + lapis lazuli | Skills that cost 15 mana or less cost 3 less |
| Stormseer | Grey and yellow robe, rods on the shoulders | Copper + lightning rod | Storm skills jump to one more mob |
| Cinder Mage | Charred red robe with an ember hem | Iron + blaze powder | Mobs you set on fire burn 3 seconds longer |
| Tidecaller | Sea-green robe, shell collar | Iron + prismarine crystals | Wet lasts 3 seconds longer and water pushes harder |
| Geomancer | Brown robe, stones floating round it. **Model** | Iron + tuff | Earth skills give 2 extra hearts for 4 seconds |
| Enderweave | Purple and black robe, pearl eye | Diamond + popped chorus fruit | After Blink, your next skill costs half |
| Spellwright | Brass goggles, belt of runes | Diamond + redstone | Runes cost a third less |
| Archmage | White and gold robe, hat of stars | Netherite + amethyst block | Every fifth skill is free |

## Cleric

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Lightbearer (have) | White and gold, blue trim | Iron, as now | Heals are 15% stronger |
| Novice | Plain linen robe, rope belt | Leather + white wool | Faith refills twice as fast out of a fight |
| Field Healer | Brown apron, rolls of bandage, satchel | Leather + glistering melon | Your heals also remove one bad effect |
| Sunpriest | Gold sun disc behind the head. **Model** | Gold + sunflower | Holy damage is 15% higher in daylight |
| Moonkeeper | Silver-blue robe, crescent crown | Iron + glow ink sac | Heals are 20% stronger at night |
| Templar | Steel helm, white tabard with a gold star | Iron + glowstone dust | Every third holy hit heals you 1 heart |
| Shepherd | Wool cloak, round hood | Iron + yellow wool | Your shields give 2 more hearts |
| Gravewarden | Grey stone robe with small candles | Diamond + candle | Undead you kill burst into light: 2 hearts within 3 blocks |
| Oracle | Blindfold helm, white cloth with eyes | Diamond + glowstone | Your blessed ground lasts 3 seconds longer |
| Seraph | Six gold wings folded on the back. **Model** | Netherite + gold block | Below 3 hearts, you and players within 8 blocks heal 5 hearts. It needs full Faith to be ready again |

## Bard

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Minstrel (have) | Purple cap with a feather, teal vest | Iron, as now | Songs use 20% less Inspiration |
| Street Player | Flat cap, coat of patches | Leather + string | Starting a song is free |
| Court Jester | Two-color suit, hat with bells | Leather + yellow wool | Mobs you hit with sound get Slowness II for 3 seconds |
| Shantysinger | Sailor’s coat, neckerchief | Copper + dried kelp | Songs heal twice as much when you’re in water or in a boat |
| War Drummer | Leather straps, drum skin on the chest | Iron + leather | Songs reach 3 blocks farther in a fight |
| Songbird | Cloak of bright feathers, small beak | Iron + orange dye | Speed I while a song plays |
| Masquerader | Half mask, velvet suit | Iron + purple dye | Swapping one song for another gives back 10 Inspiration |
| Maestro | Black tailcoat, white tie | Diamond + black wool | Three songs at once, each using 10% more |
| Siren | Scale armor, coral crown | Diamond + prismarine crystals | Songs weaken mobs even with other players near you |
| Echo Herald | Horned helm, sculk-lined cloak | Netherite + sculk | Finale leaves you with half your Inspiration |

## Summoner

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Binder (have) | Teal hood, straps and chains | Iron, as now | 20 more max mana, and 20 more can be locked |
| Beastcaller | Fur hood, paw marks | Leather + brown wool | Spirit Wolves have 3 more hearts |
| Puppeteer | Button eyes, strings from the gloves | Leather + oak button | Command is free |
| Swarmkeeper | Net hat, honeycomb plates | Iron + honeycomb | A minion that falls gives you 10 mana on top of what it locked |
| Grovekeeper | Bark plates, mantle of leaves | Iron + oak leaves | Minions near you heal half a heart every 3 seconds |
| Stonecaller | Mossy stone plates | Iron + mossy cobblestone | Stone Golems and Thorn Guardians have 6 more hearts |
| Emberbinder | Red robe, small horns | Diamond + blaze powder | Minions that shoot deal half a heart more |
| Packleader | Wolf fur shoulders, claw necklace | Diamond + rabbit hide | Minions deal 5% more for each one that lives |
| Soulsmith | Forge apron with teal flames | Diamond + soul sand | Minions lock 15% less mana |
| Archbinder | Crown, chains floating round it. **Model** | Netherite + ender pearl | Below 3 hearts, your oldest minion gives its life to heal you 5 hearts |

## Necromancer

| Set | Look | Made from | Full set bonus |
| --- | --- | --- | --- |
| Gravecaller (have) | Bone crown, ribs on the chest | Iron, as now | 3 souls for a death near you, not 2 |
| Gravedigger | Muddy coat, shovel on the back | Leather + rotten flesh | Souls trickle in twice as fast |
| Embalmer | Linen wraps, gold mask | Gold + paper | Risen last 90 seconds, not 60 |
| Ossuary | Whole rib cage, skull shoulders | Iron + bone meal | Bone skills cost 1 less soul, but never less than 1 |
| Plaguebearer | Green stains, dirty bandages | Iron + spider eye | When a cursed mob dies, the curse jumps to one near it |
| Wraith | Torn grey veil, no face | Iron + gray wool | Speed I for 3 seconds after each death near you |
| Cryptkeeper | Mossy stone, melted candles | Iron + cobweb | Risen have 4 more hearts |
| Reaper | Black hooded cloak, skull mask | Diamond + coal block | Scythe hits deal 50% more to mobs under 30% health |
| Withered | Charred bones, drifting ash | Diamond + basalt | Hits from your risen give Wither for 2 seconds |
| Lich | Cracked crown, cold blue fire | Netherite + soul lantern | One more risen, and 5 more max souls |

# Scrolls

Each class ends up with 30 scrolls, counting the ones you have: 25 new ones for most classes, and 21 for the Summoner, who already has nine. That’s 246 new scrolls. Each class has its own tab under this one.

## How to read the lists

- **Level:** the class level that unlocks it. The new ones fill every step up to 50, so there’s always a next one to reach.
- **Cost:** in the class’s own resource. Damage is in hearts.
- **Trigger:** where it works best on the weapon. “Crouch” means crouch + right-click, and “Hold” is for the five casters only.
- **Kind:** decides which runes fit it (see the Runes tab).
- **(old):** comes back from SpellBook, rebuilt on the new systems.
- **Model:** needs a new mob or 3D model. Everything without a mark can be built with what the engine does now.
- **Hard:** Bedrock can’t do it directly. The line says what’s in the way.

## Scrolls for armor

47 of the new scrolls, four to six per class, are for the four armor triggers: Get hurt, Land, Kill a mob and Low health. Today those triggers have nothing to hold, because all 54 scrolls only work on a weapon. They’re marked in **bold** in the Trigger column.

## How you’d earn them

Today a scroll is given to you at its level and can also be crafted. With 30 per class, I suggest keeping that up to level 30. The ones above it could be found, in dungeons and from bosses, like the four Summoner scrolls you chose to have as loot. That fits “everything should be earned by exploring or smithing”.

## What to watch

- **Icons:** 246 scrolls means 246 pictures. Building five per class at a time keeps that to 50 a round.
- **Models:** 20 scrolls need a new model, and six of those are new Summoner minions.
- **Numbers:** costs and damage are a first try, scaled from the scrolls you have. They need testing in game.

# Fighter scrolls

The Fighter chains techniques, so most of these cost 1 or 2 actions and set up the next one.

**You have:** Lunge (1), Cleave (2), Finisher (4), Rising Slash (6), Whirlwind (8).

| Scroll | Level | Actions | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Riposte | 3 | 1 | **Get hurt** | Strike | The mob that hit you takes 2.5 hearts if it’s within 4 blocks |
| Pommel Strike | 5 | 1 | Hit a mob | Strike | Your first hit on a new mob adds 1 heart and stuns it for 1 second |
| Side Step | 7 | 1 | Crouch | Move | A quick 3-block step the way you’re moving. Your next hit deals 1 more heart |
| Low Sweep | 8 | 1 | Right-click | Area | A cut at the legs, 3 blocks in front: 1.5 hearts and Slowness III for 2 seconds |
| Skewer | 10 | 2 | Right-click | Strike | A long thrust through every mob in a 6-block line, 3.5 hearts |
| Heavy Landing | 11 | 1 | **Land** | Area | 2 hearts within 3 blocks, 1 more for every 3 blocks you fell, 5 at most |
| Twin Cut | 12 | 1 | Right-click | Strike | Two quick cuts of 1.5 hearts. They count as two hits for Finisher |
| Guard Stance | 13 | 1 | Crouch | Aid | Resistance II for 3 seconds |
| Blade Rush | 15 | 2 | Right-click | Move, Strike | Dash 8 blocks through mobs, 2.5 hearts each |
| Adrenaline | 16 | 0 | **Kill a mob** | Aid | A kill gives back 1 action and Speed I for 3 seconds |
| Sunder | 18 | 2 | Crouch | Strike | 2.5 hearts, and the mob takes 25% more damage for 6 seconds |
| Crescent Wave | 21 | 2 | Crouch | Shot | Your swing sends out a blade of air: 12 blocks, through mobs, 3 hearts |
| Hamstring | 22 | 1 | Hit a mob | Strike | Your third hit on the same mob holds it in place for 1.5 seconds |
| Parry | 24 | 1 | Crouch | Aid | For half a second, the next hit on you does nothing and gives back the action. **Hard:** stopping a hit needs a newer script version than the one you’re on |
| Falling Star | 25 | 2 | Right-click | Move, Area | Leap 6 blocks up and slam down: 4 hearts within 3 blocks |
| Iron Will | 27 | 2 | **Low health** | Aid | 6 extra hearts for 8 seconds, and Slowness and Weakness end |
| Flurry | 29 | 3 | Right-click | Strike | Six cuts in a second, 1 heart each. The last one pushes the mob away |
| Blade Dance | 31 | 3 | Crouch | Area, Move | Spin for 3 seconds while you walk: 1.5 hearts twice a second within 3 blocks |
| Executioner’s Cut | 33 | 2 | Right-click | Strike | 3.5 hearts, three times that on mobs under 25% health |
| Battle Focus | 35 | 2 | Crouch | Aid | For 8 seconds, techniques cost 1 less, but never less than 1 |
| Thousand Cuts | 38 | 2 | Hit a mob | Strike | For 5 seconds your hits on the mob are counted. Then it takes 30% of it all at once |
| Sword Wall | 41 | 3 | Crouch | Area | Five blades land in an arc for 6 seconds. Mobs that cross take 2 hearts and slow down. **Model** |
| Sky Rush | 44 | 3 | Right-click | Move, Strike | Launch a mob, follow it up, cut four times and slam it down: 7 hearts in all |
| Unbroken | 47 | 3 | **Low health** | Aid | For 5 seconds you can’t drop below 1 heart. **Hard:** same newer script version as Parry |
| Last Word | 50 | All, at least 4 | Right-click | Strike, Area | One huge draw cut, 8 blocks in front: 2.5 hearts for each action you spend |

# Vanguard scrolls

The Vanguard dives in, keeps mobs on itself and turns hits into power. Falls matter too, because its mace hits harder the farther you drop.

**You have:** Engage Leap (1), Shield Wall (2), Ground Pound (4), Second Wind (6), Challenge (8).

| Scroll | Level | Resolve | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Shield Bash | 3 | 10 | Right-click | Strike | 1.5 hearts, a hard push and a 1-second stun |
| Brace | 5 | 10 | **Get hurt** | Aid | A hit gives you Resistance I for 3 seconds |
| Hook Chain | 7 | 20 | Crouch | Strike | Pulls a mob to you from up to 12 blocks away and taunts it |
| Crater | 8 | 15 | **Land** | Area | Heals back the fall. Mobs within 4 blocks take 1 heart for every 2 blocks you fell, 6 at most |
| Interpose | 10 | 15 | Crouch | Move, Aid | Leap to a player up to 12 blocks away. You both get 3 extra hearts. Alone, you leap to a mob |
| Iron Skin | 11 | 20 | Crouch | Aid | 6 extra hearts for 10 seconds, but Slowness I |
| Upheaval | 12 | 25 | Right-click | Area | An upward swing throws mobs 3 blocks high for 2 hearts |
| Rally Banner | 13 | 30 | Crouch | Area, Aid | Plants a banner for 12 seconds. Players within 6 blocks get Resistance I, and mobs there are taunted. **Model** |
| Retaliate | 15 | 20 | Right-click | Area | Mobs within 4 blocks take back half of what you lost in the last 5 seconds, 2 to 8 hearts |
| Steadfast | 16 | 5 | **Kill a mob** | Aid | A kill gives 2 extra hearts for 8 seconds |
| Shieldbreaker | 18 | 25 | Right-click | Strike | 4 hearts and Weakness II for 5 seconds |
| Rolling Quake | 21 | 30 | Crouch | Area | Three waves, each wider (3, 5, then 7 blocks): 1.5 hearts each, and they slow |
| Bodyguard | 22 | 25 | Crouch | Aid | For 10 seconds, you take half the damage meant for the player you look at. It’s healed back on them after the hit |
| Last Rampart | 24 | 40 | **Low health** | Aid | Heals 4 hearts and gives Resistance III for 3 seconds |
| Magnet Slam | 25 | 30 | Right-click | Area | Pulls in every mob within 8 blocks, then slams for 3 hearts |
| Skydrop | 27 | 35 | Crouch | Move, Area | Leap 10 blocks up and drop where you aim: 5 hearts within 4 blocks |
| Oath | 29 | 20 | Crouch | Aid | For 12 seconds Resolve fills twice as fast, but you have Slowness I |
| Stone Bastion | 31 | 40 | Crouch | Area | A ring of stone rises round you for 6 seconds and keeps mobs out. No blocks are placed. **Model** |
| Earthbind | 33 | 30 | Right-click | Area | Mobs within 5 blocks can’t move for 3 seconds and are taunted |
| Vengeful Roar | 35 | 35 | **Get hurt** | Area | A hit of 3 hearts or more pushes mobs within 6 blocks away with Weakness II |
| Stampede | 38 | 45 | Right-click | Move, Area | Charge 12 blocks and carry every mob along: 3.5 hearts, and 3 more if you hit a wall |
| Guardian’s Vow | 41 | 50 | Crouch | Aid | For 10 seconds, players within 8 blocks get Resistance II and every mob near you is taunted |
| Titan’s Grip | 44 | 50 | Crouch | Strike | Hold a mob for 3 seconds, then throw it: 6 hearts, and 3 to what it lands on. Not bosses. **Hard:** a held mob is moved every tick, so it may jitter |
| Colossus | 47 | 70 | Crouch | Aid | For 12 seconds, 10 extra hearts and Strength II |
| Mountainfall | 50 | 100 | Right-click | Move, Area | Leap 20 blocks up and come down: 10 hearts in the middle, 5 out to 8 blocks |

# Barbarian scrolls

The Barbarian trades health for damage and lives for Frenzy. Every skill is free in Frenzy, and it starts by itself at 100 Rage, so no cost goes above 60.

**You have:** Leap Slam (1), Rend (2), Throwing Axe (4), War Cry (6), Earthshaker (8).

| Scroll | Level | Rage | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Headbutt | 3 | 10 | Right-click | Strike | 1.5 hearts and a 1.5-second stun. It costs you half a heart |
| Blood Taste | 5 | 5 | **Kill a mob** | Aid | A kill heals 1 heart |
| Hew | 7 | 15 | Crouch | Area | An overhead chop: 3.5 hearts on the first mob, 1.5 on the ones behind it |
| Rough Landing | 8 | 10 | **Land** | Area | Mobs within 3 blocks take 2 hearts and are slowed |
| Bull Rush | 10 | 20 | Right-click | Move, Strike | Run 8 blocks and drag the first mob along: 2.5 hearts, 2 more against a wall |
| Pain Into Power | 11 | 0 | **Get hurt** | Aid | Each hit you take gives 5 Rage |
| Double Axe | 12 | 25 | Right-click | Shot | Two axes curve in from both sides, 2 hearts each |
| Bone Crack | 13 | 20 | Hit a mob | Strike | 1.5 more hearts, Slowness II and Weakness for 4 seconds |
| Reckless Swing | 15 | 20 | Right-click | Strike | 5 hearts to the mob, 1 heart to you |
| Ground Rip | 16 | 25 | Crouch | Shot, Area | Tear out a rock and throw it: 3 hearts within 2.5 blocks. Digs no hole |
| Thick Hide | 18 | 20 | Crouch | Aid | Resistance I for 8 seconds, and Poison and Wither end |
| Cyclone Axe | 21 | 30 | Crouch | Area, Move | Spin for 3 seconds while you walk: 1.5 hearts twice a second within 3.5 blocks |
| Bloodlust | 22 | 25 | Crouch | Aid | For 8 seconds, your hits heal you for 10% of the damage |
| Trophy Roar | 24 | 20 | **Kill a mob** | Area | A kill leaves mobs within 6 blocks slowed and weak for 4 seconds |
| Chain Hook | 25 | 25 | Right-click | Strike | A hooked chain pulls a mob in from 14 blocks and makes it bleed |
| Undying Rage | 27 | 0 | **Low health** | Aid | Fills your Rage at once, so Frenzy starts |
| Rockslide | 29 | 35 | Right-click | Area | Five boulders roll 12 blocks forward, 2.5 hearts each. **Model** |
| Felling Blow | 31 | 35 | Right-click | Strike | 4.5 hearts. Kills mobs under 30% health outright, but not bosses |
| Seismic Jump | 33 | 35 | Crouch | Move, Area | Three hops in a row, each landing deals 2 hearts within 3 blocks |
| Open Wounds | 35 | 30 | Crouch | Area | Every bleeding mob within 10 blocks takes the rest of its bleed at once, doubled |
| Warpath | 38 | 40 | Crouch | Aid | Speed II for 10 seconds. Each hit adds half a second |
| Axe Storm | 41 | 50 | Right-click | Shot | Eight axes fly out in a ring and come back, 2.5 hearts each way |
| Blood Oath | 44 | 45 | Crouch | Aid | For 10 seconds you lose half a heart a second and deal 50% more |
| Split the Earth | 47 | 60 | Crouch | Area | A crack runs 16 blocks: 5 hearts, throws mobs up and slows them |
| Endless Fury | 50 | 0 | Crouch | Area, Aid | Only in Frenzy: 6 more seconds, each kill adds 2, and every swing hits all mobs within 4 blocks for 2 hearts |

# Ranger scrolls

The Ranger fights from far away with arrows, traps and pets. Its poison, nets and gunpowder are things it carries, so it never makes an element from nothing.

The Ranger’s weapons have their own triggers: Overdraw, Crouch + overdraw and Arrow hits on the bow, and Special bolt on the crossbow.

**You have:** Power Shot (1), Volley (2), Snare Trap (4), Piercing Shot (6), Rain of Arrows (8).

| Scroll | Level | Focus | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Crippling Arrow | 3 | 10 | Arrow hits | Strike | The mob gets Slowness II for 4 seconds |
| Quick Draw | 5 | 15 | Overdraw | Shot | Three arrows, one right after the other, along the same line |
| Caltrops | 7 | 15 | **Get hurt** | Area | Drops spikes 3 blocks wide for 8 seconds: they hurt and slow what walks on them. **Model** |
| Disengage | 8 | 15 | Crouch + overdraw | Move | You leap 6 blocks back as the arrow flies |
| Marked Prey | 10 | 15 | Arrow hits | Strike | The mob takes 25% more from you and your pets for 8 seconds |
| Net Shot | 11 | 20 | Special bolt | Area | A net holds every mob within 1.5 blocks of the hit for 3 seconds. **Model** |
| Eagle Eye | 12 | 15 | Crouch + overdraw | Aid | Your next 3 arrows fly straight with no drop and deal 30% more |
| Rolling Landing | 13 | 5 | **Land** | Move | Heals back the fall and gives Speed II for 3 seconds |
| Bear Trap | 15 | 25 | Overdraw | Area | The arrow plants a trap for a minute: 4 hearts, a 3-second hold and a bleed. **Model** |
| Smoke Arrow | 16 | 20 | Crouch + overdraw | Area | A cloud 4 blocks wide for 6 seconds. Mobs in it are blind, and you’re invisible in it |
| Hunter’s Rhythm | 18 | 0 | **Kill a mob** | Aid | A kill gives 10 Focus |
| Call the Hawk | 21 | 20 | Arrow hits | Strike | Your tamed hawk dives at the mob you hit for 3 hearts |
| Ricochet Shot | 22 | 25 | Overdraw | Shot | The arrow jumps to 3 more mobs at 70% |
| Venom Tips | 24 | 25 | Crouch + overdraw | Aid | Your next 5 arrows give Poison II for 4 seconds |
| Grapple Bolt | 25 | 15 | Special bolt | Move | Pulls you to where the bolt sticks, up to 24 blocks |
| Camouflage | 27 | 20 | **Low health** | Aid | Invisible for 5 seconds, with Speed II |
| Arrow Fence | 29 | 30 | Overdraw | Area | A row of nine arrows in the ground for 8 seconds: 2 hearts and a slow to what crosses it |
| Pack Hunt | 31 | 35 | Crouch + overdraw | Aid | Your pets get Strength II and Speed II for 10 seconds and go for your target |
| Heartseeker | 33 | 40 | Overdraw | Shot | 6 hearts, 1 more for every 8 blocks of distance, 4 at most |
| Explosive Bolt | 35 | 35 | Special bolt | Shot, Area | A gunpowder tip: 5 hearts within 4 blocks. Breaks no blocks |
| Suppressing Fire | 38 | 40 | Crouch + overdraw | Shot | For 4 seconds, an arrow flies where you look every quarter second |
| Hunting Ground | 41 | 45 | Overdraw | Area | A 10-block circle for 12 seconds. Mobs in it are slowed and take 25% more from your arrows |
| Sky Volley | 44 | 55 | Overdraw | Area | 40 arrows fall over 4 seconds on a circle 12 blocks wide |
| One Shot | 47 | 60 | Special bolt | Shot | 10 hearts, through everything, up to 64 blocks |
| The Wild Hunt | 50 | 80 | Crouch + overdraw | Summon | Four wolves and a hawk answer your whistle and hunt with you for 15 seconds. **Model** |

# Rogue scrolls

The Rogue builds combo points with quick hits and spends them on finishers. A **finisher** in this list uses all your points.

**You have:** Shadow Strike (1), Venom Slash (2), Vanish (4), Eviscerate (6), Fan of Knives (8).

| Scroll | Level | Energy | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Quick Stab | 3 | 10 | Hit a mob | Strike | A second stab: 1 more heart and 1 combo point |
| Throwing Knife | 5 | 15 | Right-click | Shot | 2 hearts from up to 16 blocks, and 1 combo point |
| Tumble | 7 | 10 | Crouch | Move | Roll 4 blocks the way you’re moving, with Resistance III while you roll |
| Sand in the Eyes | 8 | 15 | **Get hurt** | Strike | What hit you is blinded and weak for 3 seconds |
| Low Blow | 10 | 20 | Right-click | Strike | Finisher: a stun of 1 second, plus half a second per point |
| Cat Landing | 11 | 5 | **Land** | Move | Heals back the fall, and you’re invisible for 2 seconds |
| Poisoned Blade | 12 | 20 | Crouch | Aid | For 10 seconds, dagger hits add Poison I for 3 seconds |
| Pickpocket | 13 | 15 | Crouch | Strike | From behind, takes one item from a mob, once per mob. **Hard:** scripts can’t read a mob’s loot in your version, so the list has to be written by hand |
| Straw Decoy | 15 | 25 | Crouch | Summon | Drops a dummy for 6 seconds that mobs go for. **Model**, **Hard:** mobs only attack what’s on their own list, so it has to pull them with small hits |
| Quickening | 16 | 20 | Crouch | Aid | Finisher: Speed I and Haste II for 3 seconds per point |
| Fresh Trail | 18 | 0 | **Kill a mob** | Aid | A kill gives back 15 Energy |
| Crossing Blades | 21 | 25 | Right-click | Area | Two slashes in an X: 2 hearts within 4 blocks, and 1 combo point per mob, 3 at most |
| Shadow Chain | 22 | 30 | Right-click | Move, Strike | Step behind three mobs in a row, 2 hearts each |
| Garrote | 24 | 25 | Right-click | Strike | From behind or out of Vanish: 1 heart a second for 6 seconds, and Weakness |
| Smoke Screen | 25 | 30 | Crouch | Area | A 5-block cloud for 6 seconds. You’re invisible in it, and mobs are blind |
| Escape Artist | 27 | 20 | **Low health** | Move | A puff of smoke, and you’re 10 blocks away with nothing slowing you |
| Toxic Bloom | 29 | 30 | Right-click | Area | Finisher: every poisoned mob within 8 blocks takes 1 heart per point |
| Marked for Death | 31 | 20 | Crouch | Strike | For 10 seconds, your hits on the mob count as backstabs from any side |
| Knife Rain | 33 | 35 | Crouch | Area | 15 knives fall on a 4-block circle, 1.5 hearts each |
| Ghost Step | 35 | 30 | **Get hurt** | Aid | For 4 seconds, every other hit misses you. **Hard:** stopping a hit needs a newer script version than the one you’re on |
| Razor Bloom | 38 | 40 | Crouch | Area | Spin for 2 seconds: 2 hearts, four times, within 3 blocks |
| Assassinate | 41 | 45 | Right-click | Strike | Finisher, only from behind or out of Vanish: 3 hearts, plus 2 per point |
| Twin Shadow | 44 | 40 | Crouch | Aid | For 10 seconds, a shadow repeats each of your hits at half damage |
| Perfect Poison | 47 | 45 | Right-click | Strike | Finisher: 2 hearts a second, for 1 second plus 1 per point. It can kill, unlike Poison |
| Night Falls | 50 | 60 | Crouch | Area, Move | You vanish and strike every mob within 8 blocks from behind, 5 hearts each. You end with 5 combo points |

# Mage scrolls

The Mage throws elements and sets off reactions between them. 15 of the 25 new ones are your SpellBook spells coming back.

**You have:** Arcane Bolt (1), Firebolt (2), Frost Nova (4), Blink (6), Meteor (9).

| Scroll | Level | Mana | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Ice Lance (old) | 3 | 14 | Right-click | Shot | A shard of ice for 3 hearts, double on slowed or chilled mobs |
| Magic Missile (old) | 5 | 12 | Right-click | Shot | Three darts that curve toward mobs, 1 heart each |
| Gust (old) | 7 | 8 | Crouch | Strike | Throws a mob back and up. On a burning mob it sets off a Firestorm |
| Frost Armor (old) | 8 | 12 | **Get hurt** | Aid | Resistance I for 4 seconds, and whatever hit you is chilled and slowed |
| Fireball (old) | 10 | 24 | Crouch | Shot, Area | A slow ball of fire that bursts for 4 hearts within 3 blocks. Breaks no blocks |
| Water Jet (old) | 11 | 10 | Right-click | Strike | 1.5 hearts, shoves the mob, leaves it Wet and puts out fires |
| Static Step (old) | 12 | 6 | **Land** | Area | Landing zaps mobs within 3 blocks for 2 hearts |
| Chain Lightning (old) | 13 | 22 | Right-click | Strike | 3 hearts, then jumps to 3 more mobs at 60%. Wet mobs get Shocked |
| Arcane Shield (old) | 15 | 20 | Crouch | Aid | 6 extra hearts for 10 seconds |
| Earth Spike (old) | 16 | 16 | Right-click | Strike | Stone bursts up under a mob: 3.5 hearts, thrown up. Shatters Frozen mobs |
| Mana Tap | 18 | 0 | **Kill a mob** | Aid | Each kill gives you 8 mana |
| Gravity Well (old) | 21 | 28 | Crouch | Area | Pulls every mob within 6 blocks into one spot for 2 seconds |
| Blizzard (old) | 22 | 45 | Hold | Area | 8 seconds of ice over 5 blocks: 1 heart a second, and it chills |
| Flame Wave | 24 | 26 | Right-click | Area | A wall of fire rolls 10 blocks forward: 3 hearts, and mobs burn for 5 seconds |
| Phase Step | 25 | 15 | **Low health** | Move | Teleports you 8 blocks away from what hit you, invisible for 2 seconds |
| Thunder Orb | 27 | 30 | Crouch | Shot, Area | A slow orb that zaps every mob within 4 blocks of it twice a second for 1 heart |
| Tornado (old) | 29 | 38 | Crouch | Area | Drags mobs in and lifts them for 5 seconds. If one is burning, it becomes a fire tornado |
| Frozen Tomb | 31 | 35 | Crouch | Strike | Locks one mob in ice for 4 seconds. The next heavy hit breaks it for 5 hearts. **Model** |
| Arcane Barrage (old) | 33 | 40 | Right-click | Shot | Five orbs circle you, then fire one by one for 2 hearts each |
| Spell Mirror | 35 | 25 | **Get hurt** | Aid | For 4 seconds, arrows and fireballs that come near fly back. **Hard:** the script has to catch them in the air, so fast ones can slip through |
| Elemental Surge | 38 | 40 | Crouch | Aid | For 10 seconds, reactions deal 50% more and each gives 5 mana |
| Lava Fissure | 41 | 55 | Right-click | Area | A glowing crack 14 blocks long for 5 seconds: 2 hearts a second. No real lava is placed |
| Comet Shower | 44 | 75 | Hold | Area | 12 ice comets over 4 seconds, 3 hearts each, in a circle of 7 blocks |
| Void Rift (old) | 47 | 60 | Crouch | Area | Drags in mobs within 8 blocks for 3 seconds, then snaps shut for 7 hearts |
| Elemental Storm | 50 | 110 | Hold | Area | 8 seconds of fire, water, frost and lightning in turn over 8 blocks. The elements react with each other |

# Cleric scrolls

The Cleric heals, shields and burns the undead. Every heal here also works on yourself, so it stays playable alone. “Double to undead” is the class’s own rule and applies to all its holy damage.

**You have:** Smite (1), Mend (2), Aegis (4), Sanctuary (6), Divine Light (8).

| Scroll | Level | Faith | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Blessing | 3 | 15 | Crouch | Aid | The player you look at, or you, gets Strength I for 20 seconds |
| Radiant Beam (old) | 5 | 20 | Right-click | Shot | A lance of light through every mob in 16 blocks, 3 hearts |
| Purify | 7 | 12 | Crouch | Aid | Removes bad effects and heals 1 heart |
| Penance | 8 | 8 | **Get hurt** | Strike | What hit you takes 1.5 hearts of holy damage |
| Prayer | 10 | 25 | Hold | Aid | You and every player within 8 blocks heal 3 hearts |
| Soft Light | 11 | 8 | **Land** | Aid | Heals back the fall, for you and players near you |
| Binding Light | 12 | 18 | Right-click | Strike | Holds a mob in place for 2.5 seconds, or 5 for undead |
| Lasting Light | 13 | 18 | Crouch | Aid | Regeneration II for 8 seconds |
| Turn Undead | 15 | 25 | Crouch | Area | Undead within 8 blocks take 2 hearts, are thrown back and get Weakness |
| Last Rites | 16 | 0 | **Kill a mob** | Aid | A kill gives 5 Faith. An undead kill also heals half a heart |
| Guiding Hand | 18 | 35 | **Low health** | Aid | Heals 4 hearts and gives 2 extra hearts |
| Holy Hammer | 21 | 25 | Right-click | Shot | A spinning hammer goes out and comes back, 2.5 hearts each way. **Model** |
| Lifelink | 22 | 25 | Crouch | Aid | For 10 seconds, healing on you also heals the linked player for half |
| Consecrate | 24 | 35 | Crouch | Area | Blessed ground follows you for 8 seconds, 4 blocks wide: 1 heart a second to mobs |
| Beacon of Hope | 25 | 40 | Crouch | Area, Aid | A planted light heals players within 8 blocks half a heart every 2 seconds, for 15 seconds. **Model** |
| Judgement | 27 | 30 | Right-click | Strike | 3 hearts, 1 more for each bad effect on the mob |
| Wings of Light | 29 | 30 | Crouch | Move | Rise 8 blocks and glide down slowly for 5 seconds |
| Cleansing Wave | 31 | 40 | Right-click | Area, Aid | A wave rolls 10 blocks forward: players heal 3 hearts, mobs take 3 |
| Martyr | 33 | 0 | Crouch | Aid | Give up 4 hearts: players within 8 blocks heal 6. Alone, you get 40 Faith instead |
| Halo | 35 | 40 | **Get hurt** | Aid | After a hit of 3 hearts or more, half is healed back and mobs near you are blinded |
| Pillars of Dawn | 38 | 50 | Hold | Area | Three pillars of light strike around your aim, 5 hearts each |
| Resurrection | 41 | 80 | Hold | Aid | A player who died near you in the last 30 seconds comes back to that spot with half health. **Hard:** they have to press Respawn first, then the script brings them back |
| Avenging Light | 44 | 60 | Crouch | Aid | For 12 seconds, half of your holy damage heals the most hurt player near you |
| Divine Shield | 47 | 70 | **Low health** | Aid | For 4 seconds nothing can hurt you |
| Heaven’s Gate | 50 | 100 | Hold | Area, Aid | 10 seconds, 10 blocks wide: players heal 1 heart a second, mobs take 2 hearts a second |

# Bard scrolls

The Bard keeps up to two songs going and fights with sound in between. A song’s cost reads “start, then per second”, and each one also does something when you’re alone.

**You have:** Song of Valor (1), Song of Haste (2), Song of Mending (4), Discord (6), Finale (8).

| Scroll | Level | Inspiration | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Sour Note | 3 | 10 | Right-click | Shot | A flying note: 2 hearts and Weakness for 3 seconds |
| Song of Stone | 5 | 10, then 2 | Crouch | Song | Resistance I for you and players near you. Alone: slows mobs |
| Quick Tempo | 7 | 5 | **Kill a mob** | Aid | For 3 seconds your songs work twice a second |
| Startle | 8 | 10 | **Get hurt** | Area | A loud note throws back mobs within 4 blocks |
| Lullaby | 10 | 25 | Hold | Area | Mobs within 8 blocks sleep for 5 seconds, or until something hurts them |
| Song of Tides | 11 | 5, then 1 | Right-click | Song | Breathe under water and see clearly in it. Alone: mobs near you stay Wet |
| Grace Note | 12 | 5 | **Land** | Aid | Heals back the fall and gives Jump Boost for 4 seconds |
| Power Chord | 13 | 20 | Right-click | Area | A blast 8 blocks in front: 3 hearts, and it throws mobs up |
| Song of the Road | 15 | 5, then 1 | Crouch | Song | Out of a fight: Speed II, and hunger stops dropping |
| Metronome | 16 | 15 | Crouch | Aid | For 10 seconds a tick plays every second. A hit right on it deals 50% more |
| Ballad of Courage | 18 | 20 | Crouch | Aid | Players near you lose Weakness and Slowness and get 2 extra hearts |
| Song of Thorns | 21 | 10, then 3 | Right-click | Song | Mobs that hit you or players near you take 1 heart |
| Shatter Pitch | 22 | 25 | Right-click | Strike | 4 hearts, double on Frozen mobs, golems and shulkers |
| Dissonance | 24 | 30 | Crouch | Area | Mobs within 8 blocks turn on each other for 6 seconds. **Hard:** the script makes them hit each other once, and only mobs that fight back keep going |
| Second Verse | 25 | 20 | Crouch | Aid | The songs you’re playing are free for 10 seconds |
| Swan Song | 27 | 40 | **Low health** | Aid | Your songs end, and everyone near you heals 3 hearts |
| Song of Focus | 29 | 10, then 3 | Right-click | Song | Players near you fill their class bar 25% faster. Alone: yours fills from your hits twice as fast |
| Sonic Boom | 31 | 40 | Right-click | Shot | Like the Warden’s: 5 hearts in a 20-block line, straight through walls |
| Puppet Dance | 33 | 35 | Crouch | Strike | One mob spins in place for 6 seconds and can’t fight. Not bosses |
| Song of Frost | 35 | 10, then 3 | Crouch | Song | Mobs within 8 blocks are chilled and take half a heart every 2 seconds |
| Crescendo | 38 | 45 | Hold | Area | Three waves, each louder: 2, 3, then 4 hearts within 8 blocks |
| Anthem of Heroes | 41 | 15, then 5 | Right-click | Song | Strength II and Resistance I. It takes both song places |
| Wall of Sound | 44 | 50 | Crouch | Area | For 8 seconds, arrows in front of you drop and mobs are pushed back |
| Requiem | 47 | 60 | Hold | Area | 4 hearts to every mob within 12 blocks. If one dies, the rest take 2 more |
| Symphony | 50 | 100 | Hold | Song, Aid | For 15 seconds, every song on your instrument plays at once, free |

# Summoner scrolls

The Summoner already has nine scrolls, so this adds 21. Only six call a new minion, because each one needs a model and animations. The rest make the seven you have more fun to lead.

**You have:** Summon Spirit Wolf (1), Summon Wisp (2), Command (4), Bolster (6), Stone Golem (8), Ember Imp (10), Frost Sprite (12), Thorn Guardian (15), Rune Sentinel (20).

“15, locks 25” means it costs 15 mana, and 25 more stays locked while the minion lives.

| Scroll | Level | Mana | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Fetch | 3 | 3 | Crouch | Summon | Your minions bring you every item on the ground within 16 blocks |
| Guard Spot | 5 | 5 | Crouch | Summon | Your minions stay and guard where you aim. Use it again to call them back. Each minion’s file needs a new “stay” mode |
| Spirit Bolt | 7 | 10 | Right-click | Shot | 2 hearts, and your minions go for the mob you hit |
| Blood Bond | 9 | 0 | **Kill a mob** | Aid | When you kill, your most hurt minion heals 2 hearts |
| Swap Places | 11 | 15 | Right-click | Move | You trade places with the minion you look at |
| Loyal Shield | 13 | 10 | **Get hurt** | Aid | Half of the hit is healed back, and your nearest minion takes it for you |
| Summon Spindle Spider (was the Bog Toad until 0.68.0) | 14 | 15, locks 25 | Right-click | Summon | 16 hearts. Its thread pulls a mob 8 blocks and deals 3 hearts. **Model** |
| Mend the Pack | 16 | 20 | Crouch | Aid | All your minions heal 5 hearts |
| Soft Perch | 18 | 5 | **Land** | Aid | If you have a minion near, it catches you: the fall is healed back |
| Summon Storm Raven | 21 | 18, locks 25 | Right-click | Summon | 6 hearts, flies. Each dive zaps for 1.5 hearts and Shocks Wet mobs. **Model** |
| Sacrifice | 22 | 5 | Crouch | Summon, Area | Your nearest minion bursts: 3 hearts plus half the health it had left. Its mana is free again |
| Thorn Leash | 24 | 20 | Right-click | Strike | Ties a mob to its spot for 4 seconds. Your minions deal 25% more to it |
| Twin Spirits | 26 | 30 | Crouch | Summon | A copy of your newest minion fights for 12 seconds and locks nothing |
| Summon Crystal Beetle | 28 | 25, locks 35 | Right-click | Summon | 22 hearts. It taunts mobs, and its shell gives back 1 heart a hit. **Model** |
| Pack Howl | 31 | 35 | Crouch | Aid | For 10 seconds your minions get Speed II, and you and players near you get Strength I |
| Last Guardian | 33 | 40 | **Low health** | Summon | A Stone Golem rises for 10 seconds and locks nothing |
| Summon Sky Manta | 35 | 35, locks 60 | Hold | Summon | A flying mount that stays until you send it away (for a minute before 0.70.0). **Model**, **Hard:** steering something that flies needs its own test first |
| Overbind | 38 | 30 | Crouch | Aid | For 20 seconds you can lock 40 more mana. When it ends, the extra minions leave |
| Summon Frost Mammoth (was the Ancient Treant until 0.68.0) | 41 | 45, locks 70 | Hold | Summon | 45 hearts. Its stomp freezes mobs within 4 blocks to the spot for 2 seconds. **Model** |
| Convergence | 45 | 50 | Crouch | Summon, Area | All your minions rush the mob you look at and strike together: 3 hearts for each, and none of them is hurt |
| Summon Spirit Dragon | 50 | 60, locks 80 | Hold | Summon | 60 hearts, flies, and breathes along a line for 4 hearts a second. It fills your whole limit alone. **Model** |

# Necromancer scrolls

The Necromancer earns souls from every death and spends them on bone, curses and the risen. You hold 20 souls, so costs stay small.

**You have:** Soul Siphon (1), Raise Dead (2), Bone Spear (4), Curse (6), Army of the Dead (8).

| Scroll | Level | Souls | Trigger | Kind | What it does |
| --- | --- | --- | --- | --- | --- |
| Grave Chill | 3 | 1 | Crouch | Area | Cold air within 4 blocks: 1 heart and Slowness II for 3 seconds |
| Bone Shield | 5 | 2 | **Get hurt** | Aid | Bones circle you: 2 extra hearts for 10 seconds |
| Corpse Burst | 7 | 2 | Right-click | Area | The spot of the newest death within 16 blocks bursts: 3 hearts within 3 blocks |
| Grave Hands | 8 | 1 | **Land** | Area | Where you land, bone hands hold mobs within 3 blocks for 2 seconds |
| Shadow Bolt (old) | 10 | 2 | Right-click | Shot | 3 hearts and Wither for 3 seconds |
| Feast | 11 | 0 | **Kill a mob** | Aid | A kill heals you and your risen half a heart |
| Life Tap | 12 | 0 | Crouch | Aid | You pay 2 hearts for 3 souls |
| Bone Prison | 13 | 3 | Right-click | Strike | A cage of ribs holds a mob for 3 seconds. **Model** |
| Dark Command | 15 | 1 | Crouch | Summon | Your risen go for the mob you look at, with Speed II for 5 seconds |
| Plague Touch | 16 | 3 | Right-click | Strike | Poison II for 6 seconds. If the mob dies, it spreads to mobs within 3 blocks |
| Soul Swap | 18 | 2 | Crouch | Move | You trade places with the risen you look at |
| Dread | 21 | 3 | Crouch | Area | Mobs within 6 blocks back away for 4 seconds, with Weakness. **Hard:** scripts can’t tell a mob to flee, so they get pushed |
| Bone Storm | 22 | 4 | Hold | Area | Bones whirl round you for 5 seconds: 1 heart twice a second within 3.5 blocks |
| Death’s Door | 24 | 4 | **Low health** | Aid | Your nearest risen crumbles and heals you 4 hearts. With none, you heal 2 |
| Withering Field | 25 | 4 | Crouch | Area | 4 blocks of dead ground for 6 seconds: Wither I and a slow |
| Raise Champion | 27 | 6 | Hold | Summon | Your last kill rises bigger, with double health and damage. It takes two places |
| Soul Chain | 29 | 4 | Crouch | Strike | Ties 4 mobs together for 8 seconds. 30% of the damage to one also hits the others |
| Bone Wall | 31 | 5 | Crouch | Area | A wall 7 blocks wide blocks mobs for 8 seconds. No blocks are placed. **Model** |
| Spirit Walk | 33 | 4 | Crouch | Move | For 3 seconds you’re a ghost: invisible, fast, can’t be hurt, can’t hit |
| Doom | 35 | 5 | Right-click | Strike | After 6 seconds the mob takes 5 hearts, plus 40% of what it lost since |
| Consume the Dead | 38 | 0 | Crouch | Summon, Aid | All your risen crumble. Each one gives you 3 hearts and 2 souls |
| Soul Barrage | 41 | 7 | Right-click | Shot | Eight souls fly out and chase mobs, 1.5 hearts each |
| Plague Wind | 44 | 8 | Crouch | Area | A wave 14 blocks long: 3 hearts, and every mob in it is cursed |
| Reaper’s Due | 47 | 10 | Right-click | Strike, Area | A giant sweep, 6 blocks: 7 hearts, and mobs under 30% health die, but not bosses. Each kill gives 2 souls |
| Night of the Dead | 50 | 20 | Hold | Summon | Up to 8 mobs that died near you in the last minute rise for 30 seconds, on top of your usual limit |
