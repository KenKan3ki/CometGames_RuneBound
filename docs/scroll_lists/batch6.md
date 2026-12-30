# The 20 scrolls of batch 6 (Runebound, the last ones; each of them has a new 3D model)

**Size: 20x20**, same frame and class roller ends as batches 1 to 5 (scroll_icons_batch5/scrolls_b5.py, scroll_icons_batch1/scrolls50.py). Palette name per class as in batch 5.
Output: final/<id>.png, 20x20 RGBA. The build thread makes the dark Grimoire copy and the 32x32 spell-bar copy itself.
The models: models/models.png in this folder (part 1). The scroll shows the same thing as the model, simplified, in the same colours.
What matters: it says what the skill does, and it can't be confused with another scroll of the class (all: src/resource_pack/textures).
John sees the pictures and OKs them before they go in a zip. **Part 1 is ready to draw. Part 2 waits: John is asked first who makes those six models.**

## Part 1: 14 scrolls

| id | name | class | what it does | picture idea |
|---|---|---|---|---|
| rally_banner | Rally Banner | Vanguard | plants a banner: your party there is tougher, mobs come for it | a blue banner with gold edges and a gold tower on a spear |
| stone_bastion | Stone Bastion | Vanguard | a ring of stone rises round you and keeps mobs out | three grey stone merlons with moss on top, side by side (Shield Wall and Last Rampart are other pictures) |
| sword_wall | Sword Wall | Fighter | five blades drop from the sky and stand in an arc | three greatswords point down in brown ground, red grips, gold guards (Falling Star is one sword) |
| rockslide | Rockslide | Barbarian | five boulders roll forward | one big round brown boulder with a bit of moss, small ones and dust behind it (Earthshaker is spikes) |
| frozen_tomb | Frozen Tomb | Mage | locks one mob in ice, a heavy hit breaks it | a tall block of clear ice with a dark green mob shape inside, crystals at its foot (Frost Nova and Frost Armor are others) |
| straw_decoy | Straw Decoy | Rogue | a dummy that mobs go for | a scarecrow: purple hood, burlap face with two button eyes and a stitched mouth, straw hands |
| holy_hammer | Holy Hammer | Cleric | a spinning hammer goes out and comes back | a gold and white war hammer at a slant with a curved gold line behind it |
| beacon_of_hope | Beacon of Hope | Cleric | a planted light heals your party | a wooden crook with a gold lantern that shines, rays round it |
| caltrops | Caltrops | Ranger | iron spikes on the ground hurt and slow | three or four iron jacks with four points each, on brown ground |
| net_shot | Net Shot | Ranger | a bolt opens into a net that holds mobs | a rope net spread over the paper with stones at its corners |
| bear_trap | Bear Trap | Ranger | an arrow plants a trap that snaps shut | open iron jaws from the side, white teeth pointing up (Snare Trap is a rope loop) |
| wild_hunt | The Wild Hunt | Ranger | four ghost hounds and a hawk hunt with you | the head of a white hound with red ears and red eyes, teal mist under it (Pack Hunt and Call Hawk are others) |
| bone_prison | Bone Prison | Necromancer | a rib cage closes over a mob | big curved ribs like a cage with a dark green mob shape behind them (Grave Hands is hands) |
| bone_wall | Bone Wall | Necromancer | a wall of bones blocks mobs | upright bones side by side, tied with rope, one skull in front with teal eyes (Bone Shield is another) |

## Part 2: 6 scrolls (wait)

| id | name | class | what it does |
|---|---|---|---|
| summon_toad | Summon Bog Toad | Summoner | its tongue pulls a mob to it |
| summon_raven | Summon Storm Raven | Summoner | flies, each dive zaps |
| summon_beetle | Summon Crystal Beetle | Summoner | draws mobs to it, its shell hurts who hits it |
| summon_manta | Summon Sky Manta | Summoner | a flying mount |
| summon_treant | Summon Ancient Treant | Summoner | its stomp roots mobs |
| summon_dragon | Summon Spirit Dragon | Summoner | flies and breathes along a line |

## Part 2, the six summon models: John makes them (10:02 Dec 26: "Tell me what they look like and ill make them")
Looks I gave him (my ideas, the plan only had what they do). Ids: geometry/entity mcrpg:bog_toad, storm_raven, crystal_beetle, sky_manta, ancient_treant, spirit_dragon.
Shared: teal glowing eyes and one carved rune. Clips like his other minions: idle, walk or fly, look, notice, attack, spawn, hurt, die.
- Bog Toad, 1 block tall, 1.3 wide: wide mossy toad, lily pad on its back, fat orange throat. Attack: mouth opens, long tongue as its own bone (8 blocks: script or stretched bone).
- Storm Raven, 0.8 tall, wings 2 wide: black-blue, ragged wing tips, yellow lightning cracks in the feathers. Extra: dive.
- Crystal Beetle, 1.2 tall, 1.8 long: dark shell split by purple crystals, big horn, six short legs. Attack: horn shove; extra: taunt (shell opens, crystals flare).
- Sky Manta, 0.8 tall, wings 4 wide, back flat for a rider: pale blue belly, dark back with star dots, long tail. Only fly/glide, spawn, hurt, die; needs a flight test first.
- Ancient Treant, 3.5 tall: old oak, bark face, leafy crown, one arm thicker, roots for feet. Attack: stomp with both feet (hit moment wanted), roots come out.
- Spirit Dragon, 2 tall, 5 long, wings 6 wide: long thin see-through teal body, bone mask, ribs show round a soul fire. Extra: breathe (mouth open 3 s, loop).
He sends a resource pack zip; I match hitboxes and timings to it, as with his last eight.
- Raven, manta, dragon and the others: damage_sensor "deals_damage" must be false in a file older than format 1.21.40, "no" from 1.21.40 on, or they take fall damage (0.46.1; t_helpers.mjs checks it).
