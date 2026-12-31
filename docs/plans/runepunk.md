# RunePunk: the style of Runebound

Summed up on December 31, 2026 from John's style guide, a Claude Doc called "RunePunk: the style guide for Runebound" that you probably can't open. If he says something else, he's right: change this page.

- **[John]** he said it or answered it himself. "Use your picks" (December 31) settled our suggestions for the open questions, so those count too.
- **[idea]** ours, he hasn't answered it. Ask before you build it.
- **Settled isn't built.** This page says how things should look. `BACKLOG.md` and `HANDOFF.md` say what to build and what exists.

## The one rule [John]

**Every machine runs on a carved rune you can see.** It has three parts and does nothing when one is missing:

1. **The body:** made by hand, like a wooden hull or a stone golem.
2. **The source:** where the power comes from, like an amethyst crystal, lava, a storm or a person.
3. **The rune:** the sign that says what to do with the power.

The world is medieval, and runes do what steam does elsewhere. Anyone with a chisel and some amethyst can carve one, not only wizards. It feels like Witch Hat Atelier, but our signs are our own.

**Test for something new:** could a village smith, carpenter or stonecutter have made the body? Can you point at the rune? Can you name its power source in three words? Would it stop if you scratched the rune out? Would it look right in a carver's workshop (half vanilla village house, half rune workshop)? Five yes answers and it fits. Ordinary things like bread, a chair or a helmet need no rune, they only have to look right beside a vanilla house.

## Settled

- **Machines are rare** [John]: a lamp or two in a village, the rest in ruins or built by players.
- **The glow color says where the power comes from** [John]. The colors are below. Violet is for machines. The 60 skill runes keep the colors they have.
- **No runes on ordinary armor** [John]: "its just cloth and metals". The Runecaster (Mage) and Binder (Summoner) sets have some and keep them.
- **People's power isn't always magic** [John]: a Rogue who turns to smoke does it "from years of practice". [idea] The same for the Fighter, Vanguard, Barbarian and Ranger. The five casters use magic.
- **Fuel is Refined Amethyst** [John]: a shard in a furnace, with a fuel bar, it refills by itself and faster near amethyst.
- **A summon costs the mana it locks** [John]: one number.
- **Metals** [John], for machines and trim only, never tools or armor: 4 iron ingots and 1 coal or charcoal make 4 dark iron, 3 copper ingots and 1 gold ingot make 4 brass.
- **Whatever flies without its own wings uses the Lift rune** [John]. A pet has it on its saddle. The first flying pet after the airplane is the cloud ray.
- **Flying rules** [John]: the ships run on Refined Amethyst from a slot of their own ("a slot on both ships would be nice") and the pilot can't cast ("no casting"). Our choice: they float down when empty. In since 0.74.0.
- **Particles aren't always on** [John]: "particles shouldn't always be active, imagine if theres 100s of them near".
- **The Guitar becomes a Lute** [John]: the classic one with a bent-back head, no rune on it. The item id stays `mcrpg:guitar`.
- **Washi, Atlas and Castle armor get a new look** [John]. Names, recipes and bonuses stay, and his originals are kept. Castle keeps its stone and gate and loses the towers, flag and moat. [idea] Washi becomes dark leather with strips of inked parchment, Atlas a cloak made of one old map.
- **The 12 paper tools go** [John]. They have no recipe today.
- **Ten meals get new names** [John], same recipes: BLT is Bacon Bread. Goat, Steak and Camel Burger are Goat, Steak and Camel Bun. Beef and Tongue Taco are Beef and Tongue Flatbread. Spicy Wings is Ember Wings. Fish and Chips is Fried Fish and Potatoes. Horse Steak and Fries is Horse Steak and Potatoes. Strawberry Ice Cream is Strawberry Snow. The poutine stays.
- **Seven new pictures** [John], drawn and approved, in since 0.72.0: Pin is an iron nail, Gleaner a leather bag, Quick Tempo an hourglass, Power Chord a lute. Spicy Wings and Strawberry Ice Cream come in wooden bowls, and the Lamb Wrap has no foil.
- **The name:** RunePunk is also a published game's trademarked name. Use it as our word for the style, never in the add-on's title or in anything sold or advertised.

## What fits and what doesn't

- **Fits:** golems and moving statues, airships, lifts, lamps, forges, bells, books, scrolls, wax seals, crossbows, traps, chains, sails, wheels.
- **Doesn't:** guns, electricity and screens, steam engines, chimneys and pipes, neon or glow everywhere, plastic, chrome, logos, gears that turn nothing.
- **Only with a reason:** gears that turn something you see, brass as trim, copper that leads a storm into a rune, goggles that do a job, smoke from a real fire.

## Colors

| Material | Dark to light | For |
| --- | --- | --- |
| Stone | `#383b3d #4a4d4e #5c5f5f #707370 #858881` | Golems, pillars, workbenches |
| Dark iron | `#17191f #2a2d36 #55575f #7f828b` | Frames, plates, cages |
| Dark wood | `#1f150b #341f14 #45291c #5c3a22` | Hulls, handles, tables |
| Brass | `#5a3410 #966822 #d4a23e #ffe282` | Trim only |
| Parchment | `#96703f #c39a5e #dbb87c #ecd3a0 #f8e8c4` | Books, maps, scrolls, sails |
| Deepslate | `#13111b #201c2d #312b44 #463e60 #615787` | Old ruins |

| Glow | Colors | Power from |
| --- | --- | --- |
| Violet | `#8a4fd0 #b17df0 #d7b2ff #f7ecff` | Amethyst. Machines |
| Blue | `#2c45a4 #3f63d0 #5c88ee #93b8fc` | Stored mana |
| Cyan | `#0b4f5e #0c7f8c #17b3bb #4fe3e2 #a8fbf4` | A bound spirit, or something very old |
| Orange | `#c8480f #f0761d #ffb13d #fff0b8` | Heat |
| Pale blue | `#59b3ff #d9f7ff` | Cold |

## Drawing it [idea, follow unless he objects]

- **Texture, 16x16:** mostly material, about one pixel in seven glows at most. One sign on one face, 7x7 at most, lines one pixel thick, straight or at 45 degrees. One glow color in three tones. One dark pixel above the line and one light pixel under it, so it looks carved. Four or five tones per material, light from the top left. If you can't name it at hotbar size, remove detail.
- **Never copy real runes.** Hate groups use some of them. Invent the signs.
- **Model:** chunky, visible joints, the sign on the biggest flat part. The body moves and the rune doesn't. Waking up, the sign lights first and the body moves half a second later.
- **Sound:** stone clicks, a low hum, a chime. No hissing, ticking, engines or beeps. Vanilla sounds are enough.
- **Mobs:** carved ones (stone, iron or wood with one rune), bound ones (a spirit that glows in its source's color), wild ones (animals, no rune), broken ones (a cracked, flickering sign).

## Not settled [idea]

- Eight work runes for machines: Lift, Push, Turn, Heat, Light, Hold, Call and Guard. The plane and airship use Lift and Push (in since 0.72.0).
- Lift as a skill rune, number 61. A lift platform, a hover boat, rune rails for his server.
- Places: a rune lamp, a carver's workshop, a sleeping golem, a sky dock.
- The background story: old masters carved five great runes to hold five beasts, which broke them. The pieces are the five sigils. John will rewrite it when he likes.
