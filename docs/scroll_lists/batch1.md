# The 50 scrolls of batch 1 (Runebound 0.26.0)

**Size: 20x20, not 16x16.** The existing scroll icons in Runebound are 20x20 (frame and class ribbon, 14x14 picture inside), drawn like `examples/rpg_items/scrolls20.py` of the bedrock-mob skill.
The new ones must use the same frame and class colours, so they match John's. Palette name per class (CLASS in items.py) is in the table heading.
Existing icons to look at: src/resource_pack/textures/items/mcrpg_<id>.png (for example firebolt, frost_nova, rend, eviscerate). Don't change those.
Output: final/<id>.png, 20x20 RGBA. The build thread makes the dark Grimoire copy and the 32x32 spell-bar copy itself.
The picture ideas are suggestions; what matters is that it says what the skill does and can't be confused with another scroll of the class.


## Mage (palette runecaster)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| ice_lance | Ice Lance | frost | a thin, fast spear of ice that hits slowed mobs twice as hard. | a long thin spear of ice, diagonal |
| magic_missile | Magic Missile | arcane | three small darts that find a mob by themselves. | three small violet darts on curved tails |
| gust | Gust | wind | a cheap blast of wind that gets a mob off you. | a curl of white wind blowing right |
| frost_armor | Frost Armor | frost | ice that covers you when you're hit and chills whoever did it. | a chestplate made of ice |
| fireball | Fireball | fire | a slow, big ball of fire that bursts. | a big ball of fire with a short tail (much bigger than Firebolt's) |

## Barbarian (palette berserker)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| headbutt | Headbutt | none | your head against theirs. It stuns the mob and hurts you a little. | a horned helmet / forehead with impact stars |
| blood_taste | Blood Taste | none | a kill gives you some health back. | an axe head with a drop of blood, or fangs and a drop |
| hew | Hew | none | an overhead chop that splits what stands in a row. | an axe coming straight down, a split under it |
| rough_landing | Rough Landing | none | when you land, the mobs around you feel it. | a boot stamping cracked ground |
| bull_rush | Bull Rush | none | run, catch the first mob and take it with you, into a wall if there is one. | a bull's head, horns forward |

## Rogue (palette nightblade)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| quick_stab | Quick Stab | none | a second stab right after your hit, for one more combo point. | two daggers stabbing the same way, one behind the other |
| throwing_knife | Throwing Knife | none | a knife for the mobs you can't reach. | a small knife flying with speed lines |
| tumble | Tumble | none | a roll that gets you out of the way. | a round arrow / rolling figure |
| sand_in_eyes | Sand in the Eyes | none | a handful of sand for whoever hits you. | an eye with sand thrown at it |
| low_blow | Low Blow | none | a finisher that stuns instead of hurting. | a knee or boot kick with stars |

## Ranger (palette falconer)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| crippling_arrow | Crippling Arrow | none | an arrow in the leg. | an arrow through a leg or boot |
| quick_draw | Quick Draw | none | three arrows, one behind the other. | three arrows close behind each other |
| disengage | Disengage | none | jump back as your arrow flies. | a figure or boot jumping back, arrow the other way |
| marked_prey | Marked Prey | none | pick one mob for you and your pets. | a mob head or deer inside a red/gold target ring |
| eagle_eye | Eagle Eye | none | your next arrows fly true. | a hawk's eye, yellow |

## Vanguard (palette bulwark)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| shield_bash | Shield Bash | none | a hard push that leaves a mob dazed. | a shield pushed forward with impact lines |
| brace | Brace | none | a hit makes you harder to hurt. | a shield planted in the ground |
| hook_chain | Hook Chain | none | pulls a mob to you. | a hook on a chain |
| crater | Crater | none | the farther you fall, the harder you land. | a mace over a cracked crater |
| interpose | Interpose | none | jump to a friend and shield you both. | a shield in front of a small figure |

## Summoner (palette binder)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| fetch | Fetch | nature | your minions bring you what lies around. | a wolf head or paw carrying an item |
| guard_spot | Guard Spot | nature | your minions stay and guard a place. | a wolf sitting by a flag / glowing spot |
| spirit_bolt | Spirit Bolt | nature | a bolt that shows your minions who to bite. | a teal spirit bolt with a wolf face or paw |
| blood_bond | Blood Bond | nature | your kills feed your minions. | a red heart tied to a teal paw by a thread |
| swap_places | Swap Places | nature | you and a minion trade places. | two arrows in a circle, one teal and one violet |

## Bard (palette minstrel)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| sour_note | Sour Note | arcane | a note so wrong that it hurts. | a crooked green music note, cracked |
| song_of_stone | Song of Stone | earth | a slow, heavy song that makes you hard to hurt. | a music note made of stone |
| quick_tempo | Quick Tempo | arcane | a kill speeds up your songs. | a music note with speed lines, or a metronome |
| startle | Startle | arcane | a loud note that throws back whoever gets close. | a note or bell with shock waves |
| lullaby | Lullaby | arcane | puts the mobs around you to sleep. | a moon with a note and Zz |

## Cleric (palette lightbearer)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| blessing | Blessing | holy | makes someone hit harder for a while. | a hand or halo with gold light coming down |
| radiant_beam | Radiant Beam | holy | a lance of light through everything in its way. | a straight gold beam with a bright source |
| purify | Purify | holy | takes away what makes someone sick. | a clean drop of water with a sparkle |
| penance | Penance | holy | whoever hits you is punished from above. | a gold lightning/light bolt striking down on a cross-shaped mark |
| prayer | Prayer | holy | heals everyone around you. | two praying hands with rays |

## Fighter (palette duelist)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| riposte | Riposte | none | an answer to a hit. | two crossed blades, one striking back |
| pommel_strike | Pommel Strike | none | open a fight with the handle of your sword. | a sword held upside down, pommel first, with a star |
| side_step | Side Step | none | out of the way, then hit harder. | a boot with an arrow to the side |
| low_sweep | Low Sweep | none | a cut at the legs. | a low flat sword arc over the ground |
| skewer | Skewer | none | one long thrust through everything. | a sword thrust through two rings/targets |

## Necromancer (palette gravecaller)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| grave_chill | Grave Chill | frost | the cold of an open grave. | a gravestone with cold teal mist |
| bone_shield | Bone Shield | shadow | bones that circle you and take a hit. | bones in a ring around a small figure or a shield of bones |
| corpse_burst | Corpse Burst | shadow | the dead are still good for something. | a skull bursting into pieces |
| grave_hands | Grave Hands | shadow | hands out of the ground that hold on. | a bone hand coming out of the ground |
| shadow_bolt | Shadow Bolt | shadow | a bolt that keeps eating. | a dark violet ball with a trail |
