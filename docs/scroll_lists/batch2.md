# The 50 scrolls of batch 2 (Runebound 0.27.0)

**Size: 20x20**, same frame and class roller ends as batch 1 (scroll_icons_batch1/scrolls50.py, scrolls20.py). Palette name per class is in the heading.
Output: final/<id>.png, 20x20 RGBA. The build thread makes the dark Grimoire copy and the 32x32 spell-bar copy itself.
Picture ideas are suggestions; what matters: it says what the skill does, and it can't be confused with another scroll of the class, batch 1 and the old ones included.


## Mage (palette runecaster)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| water_jet | Water Jet | water | a hard jet of water that shoves a mob away and soaks it | a straight jet of blue water with a splash at the end |
| static_step | Static Step | storm | when you land, lightning zaps the mobs around your feet | a boot landing with yellow sparks around it (not the Barbarian's cracked ground) |
| chain_lightning | Chain Lightning | storm | lightning that jumps from mob to mob | a yellow bolt jumping between three points |
| arcane_shield | Arcane Shield | arcane | a shield of magic that gives you extra hearts | a round violet dome or see-through round shield (not the Vanguard's metal shields) |
| earth_spike | Earth Spike | earth | a spike of stone bursts up under a mob | one big pointed grey-brown stone spike breaking through grass |

## Fighter (palette duelist)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| heavy_landing | Heavy Landing | none | you land with your sword and hurt what's around you, more the farther you fell | a sword stuck point down in cracked ground with a shock ring |
| twin_cut | Twin Cut | none | two quick cuts, one after the other | two parallel red slash marks (no crossed swords, that is Riposte) |
| guard_stance | Guard Stance | none | you block with your sword and take much less damage | a sword held level in front, with a small blue glint or a hit bouncing off |
| blade_rush | Blade Rush | none | a dash through mobs that cuts them all | a sword with long speed lines behind it, or a running figure leaving a blade line |
| adrenaline | Adrenaline | none | a kill gives back an action and makes you fast | a red heart with a yellow lightning bolt |

## Barbarian (palette berserker)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| pain_into_power | Pain Into Power | none | every hit you take fills your Rage | a cracked red heart or a fist in flames, getting stronger from a wound |
| double_axe | Double Axe | none | two thrown axes that curve in from both sides | two axes curving toward the middle, one from each side |
| bone_crack | Bone Crack | none | a hit that breaks bones: slow and weak | a white bone broken in two with crack lines |
| reckless_swing | Reckless Swing | none | a huge hit that hurts you too | a big axe swing, with a drop of blood on the handle side |
| ground_rip | Ground Rip | earth | you tear a rock out of the ground and throw it | two hands holding a big rock overhead, or a rock torn out of the earth |

## Vanguard (palette bulwark)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| iron_skin | Iron Skin | none | extra hearts, but you're slower | a chestplate or a flexed arm of grey iron |
| upheaval | Upheaval | none | an upward mace swing that throws mobs high | a mace swinging up with a mob or dirt flying up, arrow up |
| retaliate | Retaliate | none | what you suffered in the last seconds comes back to the mobs around you | a shield with red arrows bursting outward from it |
| steadfast | Steadfast | none | a kill gives you extra hearts | a gold heart on a small shield, or a gold heart on a pillar |
| shieldbreaker | Shieldbreaker | none | a heavy hit that leaves a mob very weak | a cracked shield splitting in two under a mace |

## Rogue (palette nightblade)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| cat_landing | Cat Landing | none | a fall doesn't hurt, and nobody sees you land | a black cat landing on its paws |
| poisoned_blade | Poisoned Blade | poison | your dagger hits poison for a while | a dagger dripping green poison |
| pickpocket | Pickpocket | none | takes an item from a mob from behind | a gloved hand taking a coin or a pouch |
| quickening | Quickening | none | spend your combo points to move and hit faster | a winged boot or an hourglass with speed lines |
| fresh_trail | Fresh Trail | none | a kill gives you Energy back | red footprints going up, or a paw/foot trail with a yellow spark |

## Ranger (palette falconer)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| rolling_landing | Rolling Landing | none | a fall doesn't hurt, and you run on faster | a green figure rolling, or a boot with a round arrow |
| smoke_arrow | Smoke Arrow | none | an arrow that makes a cloud you can hide in | an arrow with a grey smoke cloud coming out of the tip |
| hunters_rhythm | Hunter's Rhythm | none | a kill gives you Focus back | a row of notches or antlers with a green glow; a hunter's horn also works |
| call_hawk | Call the Hawk | none | your hawk dives at the mob you hit | a brown hawk diving, claws forward |
| ricochet_shot | Ricochet Shot | none | the arrow jumps from mob to mob | an arrow with a zigzag path between two or three points |

## Cleric (palette lightbearer)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| soft_light | Soft Light | holy | a fall doesn't hurt you or the players near you | a feather in a soft gold glow |
| binding_light | Binding Light | holy | holds a mob in place with light | a gold ring or chains of light around a dark figure |
| lasting_light | Lasting Light | holy | heals someone slowly for a while | a lit candle or lantern with a small red heart |
| turn_undead | Turn Undead | holy | throws the undead around you back | a skull or green zombie face turning away from a gold sun/ray |
| last_rites | Last Rites | holy | a kill gives you Faith back | a gravestone with a gold light above it (warm gold; Grave Chill is teal) |

## Bard (palette minstrel)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| song_of_tides | Song of Tides | water | breathe and see under water | a note made of water with a wave under it |
| grace_note | Grace Note | none | a fall doesn't hurt, and you jump higher | a small note on two little wings |
| power_chord | Power Chord | arcane | a blast of sound in front of you that throws mobs up | a guitar with a burst of sound waves |
| song_of_road | Song of the Road | none | you walk faster and don't get hungry | a note over a winding road or a boot |
| metronome | Metronome | none | hit on the beat for more damage | a pendulum swinging inside an arc with a gold mark at the beat (Quick Tempo is already a brown metronome, so make this one clearly different: a drum with a beat mark is fine too) |

## Summoner (palette binder)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| loyal_shield | Loyal Shield | nature | your nearest minion takes half of a hit for you | a wolf head or paw on a teal shield |
| mend_pack | Mend the Pack | nature | heals all your minions | a teal paw with a green or white healing cross |
| soft_perch | Soft Perch | nature | a minion catches you when you fall | a nest or a wisp under a falling figure |
| sacrifice | Sacrifice | nature | a minion bursts and hurts the mobs around it | a teal wisp/skull exploding |
| thorn_leash | Thorn Leash | nature | ties a mob to its spot with thorns | a green thorny vine in a loop |

## Necromancer (palette gravecaller)

| id | name | element | what it does | picture idea |
|---|---|---|---|---|
| feast | Feast | shadow | a kill heals you and your risen | a skull mouth biting a red heart, or a goblet of blood |
| life_tap | Life Tap | shadow | pay hearts for souls | a red heart draining into a teal soul |
| dark_command | Dark Command | shadow | sends your risen at a mob | a bony hand pointing forward |
| plague_touch | Plague Touch | poison | strong poison that spreads when the mob dies | a green dripping hand with flies or bubbles |
| soul_swap | Soul Swap | shadow | trade places with one of your risen | two souls/skulls circling with arrows (Swap Places is two curved arrows; use a skull and a soul here) |
