# The 50 scrolls of batch 3 (Runebound 0.28.0)

**Size: 20x20**, same frame and class roller ends as batches 1 and 2 (scroll_icons_batch2/, scroll_icons_batch1/scrolls50.py). Palette name per class is in the heading.
Output: final/<id>.png, 20x20 RGBA. The build thread makes the dark Grimoire copy and the 32x32 spell-bar copy itself.
Picture ideas are suggestions; what matters: it says what the skill does, and it can't be confused with another scroll of the class, batches 1 and 2 and the old ones included (all of them: src/resource_pack/textures).

## Mage (palette runecaster)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| mana_tap | Mana Tap | arcane | a kill gives you mana back | a blue mana drop or crystal pouring out of a small grey skull |
| gravity_well | Gravity Well | void | pulls every mob near a spot into it and holds them there | a black ball with violet rings bending in toward it |
| blizzard | Blizzard | frost | a snowstorm falls on a wide spot for a while | a grey cloud with big white-blue ice pieces slanting down (Frost Nova is a snowflake, Ice Lance one shard) |
| flame_wave | Flame Wave | fire | a wall of fire rolls forward and sets mobs alight | a row of three high flames side by side, leaning one way (not a ball: Firebolt, Fireball and Meteor are balls) |
| phase_step | Phase Step | arcane | near death you jump away from what hurt you, unseen | a violet figure half gone into dots, with a red broken heart left behind (Blink is a teal running figure) |

## Fighter (palette duelist)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| sunder | Sunder | none | a cut that opens a mob's armor: it takes more damage | a grey chestplate split by one red cut |
| crescent_wave | Crescent Wave | wind | your swing sends out a blade of air | a big pale blue crescent flying, with short lines behind it |
| hamstring | Hamstring | none | your third hit on a mob stops it where it stands | a leg or boot with a red cut across the back of it (Side Step is a brown boot with a red arrow, so show the cut clearly) |
| parry | Parry | none | the next hit on you does nothing | a sword held upright with a yellow star where a red arrow hits it (Guard Stance is a level sword, Riposte crossed swords) |
| falling_star | Falling Star | none | you leap high and slam down | a gold star falling with a red tail, or a sword coming down like a comet |

## Barbarian (palette berserker)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| thick_hide | Thick Hide | none | you take less damage, poison and wither end | a brown animal hide stretched out, or a hide with an arrow bouncing off |
| cyclone_axe | Cyclone Axe | none | you spin with your axe while you walk | an axe with a round grey swirl around it (Double Axe is two crossed axes) |
| bloodlust | Bloodlust | none | your hits heal you for a while | an axe blade with red blood running into a small heart |
| trophy_roar | Trophy Roar | none | after a kill you roar, and mobs near you are slow and weak | a horned skull on a stake, or a trophy skull with red roar lines (War Cry is a horn or a shout already) |
| chain_hook | Chain Hook | none | a hooked chain pulls a mob in and makes it bleed | a grey chain ending in a big curved hook with a red drop (the Vanguard's Hook Chain is close: make this one a meat hook, big, red at the tip) |

## Vanguard (palette bulwark)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| rolling_quake | Rolling Quake | earth | three waves in the ground, each wider | three brown ground waves, small to big, with stones flying up |
| bodyguard | Bodyguard | none | you take half the damage meant for a friend | a big blue figure in front of a small one, or a shield over two heads |
| last_rampart | Last Rampart | none | near death you heal and can hardly be hurt | a grey stone castle wall with a red heart in it |
| magnet_slam | Magnet Slam | none | pulls mobs in, then slams them | a red and grey horseshoe magnet above a mace head, or the magnet with dirt flying to it |
| skydrop | Skydrop | none | you leap very high and drop where you aim | a mace coming straight down through a small white cloud |

## Rogue (palette nightblade)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| crossing_blades | Crossing Blades | none | two slashes in an X hit everything in front of you | two big light slashes crossing in an X, no handles (Twin Cut is parallel slashes) |
| shadow_chain | Shadow Chain | shadow | you step behind three mobs, one after the other | three dark ghost figures in a row, one with a dagger, or three heads joined by a violet line |
| garrote | Garrote | none | from behind: a wire that hurts for a while and weakens | a loop of grey wire with two wooden grips |
| smoke_screen | Smoke Screen | none | a wide cloud that hides you and blinds mobs | a thick grey cloud with two yellow eyes in it (Vanish is a smoke bomb, Smoke Arrow has an arrow) |
| escape_artist | Escape Artist | none | near death you're gone in a puff of smoke, 10 blocks away | open grey handcuffs or cut ropes with a white puff |

## Ranger (palette falconer)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| venom_tips | Venom Tips | poison | your next 5 arrows poison | three arrow tips side by side, dripping green |
| grapple_bolt | Grapple Bolt | none | pulls you to where it sticks | a grey grappling hook with a rope curling behind it |
| camouflage | Camouflage | none | near death you're hidden and fast | a green hood with two eyes between leaves, or a face half made of leaves |
| arrow_fence | Arrow Fence | none | a row of arrows in the ground that hurts what crosses | five arrows stuck in the grass in a row, feathers up |
| pack_hunt | Pack Hunt | none | your pets get strong and fast and go for your target | a brown hawk head beside a paw with a red mark, or three running paws |

## Cleric (palette lightbearer)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| guiding_hand | Guiding Hand | holy | near death a hand of light heals you | an open golden hand from above with light under it (Mend and Aegis have no hand) |
| lifelink | Lifelink | holy | healing on you also heals a friend | two red hearts joined by a golden chain |
| consecrate | Consecrate | holy | blessed ground follows you and burns mobs | a golden circle with a cross on the ground, light rising (Sanctuary is a dome or ring already: make the ground itself glow) |
| judgement | Judgement | holy | a strike that is harder for each bad effect on the mob | golden scales, or a gavel with a gold spark |
| wings_of_light | Wings of Light | holy | you rise into the air and glide down | two spread white and gold wings (Aegis is a shield with small wings: make these only wings, wide) |

## Bard (palette minstrel)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| ballad_courage | Ballad of Courage | none | takes weakness and slowness away and gives extra hearts | a lion head in gold and red, or a note with a red heart |
| song_of_thorns | Song of Thorns | nature | mobs that hit you hurt themselves | a green note with thorns, or a rose stem bent into a note |
| shatter_pitch | Shatter Pitch | arcane | a pitch so high that it breaks ice and stone | a glass bursting in pieces with a white sound wave |
| dissonance | Dissonance | arcane | mobs near you turn on each other | two mob heads facing each other with a red jagged note between them (Discord is a broken note already) |
| second_verse | Second Verse | none | your songs are free for a while | an open song book or sheet with two staves and a gold note, or a repeat sign |

## Summoner (palette binder)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| twin_spirits | Twin Spirits | nature | a copy of your newest minion fights for you for a while | two teal wolf heads side by side, the second one see-through |
| pack_howl | Pack Howl | nature | your minions are faster, and you and your friends hit harder | a teal wolf howling up at a moon |
| last_guardian | Last Guardian | nature | near death a golem rises for 10 seconds | a grey stone golem fist or head in front of a red heart (Stone Golem shows the golem itself) |
| overbind | Overbind | nature | for a while you can bind more minions | three teal links of a chain glowing, or a crystal bursting out of its ring |
| convergence | Convergence | nature | all your minions strike one mob together | four teal arrows or claws pointing at one red mark in the middle |

## Necromancer (palette gravecaller)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| dread | Dread | shadow | mobs near you back away in fear, and weak | a big violet ghost face screaming, or a pale mob face sweating with wide eyes |
| bone_storm | Bone Storm | shadow | bones whirl round you and hurt what's near | a whirl of white bones round a dark middle (Bone Shield is still bones in a ring: make this one a spinning storm) |
| deaths_door | Death's Door | shadow | near death a risen crumbles and heals you | a dark door standing open with teal light behind it, a small skull on it |
| withering_field | Withering Field | shadow | a patch of dead ground withers mobs | a dead black rose or a grey withered plant on cracked dark ground |
| raise_champion | Raise Champion | shadow | your last kill rises bigger and stronger | a skull with a gold crown or helmet (Raise Dead shows a hand or grave) |
