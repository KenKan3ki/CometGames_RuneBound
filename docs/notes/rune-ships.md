# Runebound notes: the Rune Plane, the Rune Airship and the Rune Sling
**Both ships are in since 0.72.0, the Rune Sling since 0.72.1** (Dec 31). The builds below are John's test zips. His PS5 results with the ships: 0.72.0.md.

## Fuel, the slot and the chest (0.74.0, Dec 31). Not tried in Minecraft
- John, 17:46: "start on : Ship extras: the plane and airship burn Refined Amethyst, and the airship gets a chest that opens." 18:06, about where the crystals go: "a slot on both ships would be nice". All numbers and the other choices below are ours.
- **How far:** one full crystal lasts 5 minutes in the plane (about 4,500 blocks since 0.74.2) and 10 in the airship (about 3,500), what comes back by itself on the way counted in. It takes 40 minutes to refill (10 near amethyst), so one crystal is a trip and a few keep you flying. `BURNS` and `SIP` in engine/ships.js: a sip every 6 seconds, because each one writes the item.
- **Only while it flies** or runs along the ground. Sitting in it on the ground is free, and so is creative. The Rune Sling needs none.
- **The last minute:** the runes and the crystal flicker and it chimes every 4 seconds. **Empty:** they go dark, a hum runs down, and the ship floats down at 3 blocks a second with everybody in it; the airship holds its wings out still. Nobody is thrown out or hurt. No text but the one line when you get on.
- **It wakes** at 10 fuel (a new crystal, or 4 minutes of waiting), not at the first drop, or it would hop.
- **How it stops:** the groups `mcrpg:dry` (speed 0) and `mcrpg:fuelled` (the same speed as in the base) take turns, as Mojang's Happy Ghast does with adult_mobile and adult_immobile. The way down is the push that already brings empty ships down.
- **Over the void** nothing sinks lower than 5 blocks above the bottom of the world, empty ships too, so a chest can't be lost there.
- **The slot:** a real one, in the screen Minecraft uses for horses: `container_type: horse` and `minecraft:equippable` slot 0, as in Mojang's camel.json and donkey.json. It takes only the three Refined Amethyst items. Crouch and use the ship, or open your bag while you're aboard. No ui file of the game is changed. The screen draws the ship like a horse; `scripts.scale` with `query.is_in_ui` keeps it small there (a guess, the plane .4 and the airship .28).
- **What burns:** the crystal in the slot. When it's empty the next one goes in by itself, out of the pilot's bag first, then the other riders', and the empty one goes back to that bag. On the ground nothing is moved, so you can take it out. The slot keeps one: more than one goes to the pilot's bag. A used one refills in the slot too, 40 minutes, the faster 10 near amethyst only in a bag (`tendSlot` in fuel.js). Crystals in the airship's chest don't count.
- **The chest is 15 slots**, a donkey's: that screen has room for 5 by 3. The 27 of a chest boat would be a screen without a slot. All of it is saved with the ship by the game.
- **Packing up** takes the same press, so for both ships it's decided in `onShip` (engine/ships.js) and no longer in the entity files: only with an empty hand, an empty chest, nobody aboard, and looking at the hull, not at the crystal or the chest (`atSlot`). Anything else opens the screen. The crystal in the slot comes back to you with the ship.
- **The lid** (bone `lid`, property `mcrpg:chest`) goes up on that press. API 2.5.0 has no event for closing a chest, so it falls when you walk or look around, which you can't do while the chest is open. Opened from the seat, the lid stays shut.
- **Ships already standing in a world** get an empty slot and chest; nothing has to be packed up again.
- Tests: tools/t_ship_fuel.mjs, all of it through the game loop.
- **Ask John after he plays:** does crouch + use open the slot and the chest, on the PS5 and with touch, and does your own bag still open afterwards (MCPE-115861: a horse's screen without a slot once locked it)? Do only crystals fit? Is the ship drawn at a good size in it? Does an empty one float down, and fly again with a new crystal? Is 5 and 10 minutes right? Does the chest creak twice?

## The pilot can't cast (0.74.0, Dec 31). Not tried in Minecraft
- John, 18:12, on whether the pilot can cast while flying: "Zip it, no casting". Only in the pilot's seat of the two ships, also while it stands on the ground. Passengers cast, and so does anybody on the Sky Manta or in the Rune Sling.
- **Off:** every button (use, crouch + use, Hold, overdraw, special bolt), Strike skills on your hits and arrows, and the imbue seal. A press gives the dull knock and grey puff of refuse.js, no text and no cost; hits stay quiet. A held button starts no channel, and the bow doesn't say a skill shot is ready. Plain hits and arrows still work.
- **Still on, our choice:** armor. A Guard skill goes off by itself when you're hit, so the pilot isn't helpless. Only the ones that move you (Blink, Tumble, Escape Artist and the like) wait, fully charged, because they'd take you out of the seat. Also still on: trinkets, food, the Grimoire, learning a Worn Scroll, songs and summons that were there before.
- `steers` in engine/helm.js; asked in castAction and chargeUp (cast.js), tryImbue, itemStartUse (right_click.js) and bow.js. Tests: tools/t_helm.mjs.

## Seventh test build (Dec 31): Runebound-0.71.6-ships-test7.zip, with the Rune Sling
- John saw the pictures: "Zip the Rune Sling". The ships are the same as in the sixth. Not a release. Then "Push everything in main": all of this is on main since December 31, still in no release.
- John: "can you make a new rune machine". He didn't say which. Our pick, from his guide: "Rune cannon: with a change. A carved sling throws you. No barrel and no powder", with the Push rune ("Airship, rail cart, launcher").
- **What it does:** get on and look where you want to go. It turns to where you look, chimes three times, and after three seconds throws you there: about 50 blocks far and 14 high at 45 degrees in the test world, never flatter than 25 or steeper than 70 degrees. Look to steer a little, crouch to come down. You land unhurt. Getting off in time stops it. Four seconds later it's ready again. No fuel (Refined Amethyst is in since 0.72.0, nothing burns it yet).
- **Look:** two arms on one axle, a Push stone on the short end of each, a leather seat on the long end, held by a latch; the crystal on a stone in the middle. The gap between the stones is where you aim. The runes light when you get on, then the arms strain, tremble and swing over.
- **Code:** engine/sling.js (waiting, turning, throwing; property `mcrpg:throw` 0 ready, 1 waiting, 2 thrown), `hurl` in engine/vine_hook.js (the Vine Hook's own flight without a rope, and its soft landing). Model `sling()` in tools/ships/model.py, the rest in build.py. Recipe: leather, iron ingot, leather / cobblestone, mana crystal, cobblestone / 3 planks.
- **Since 0.72.1** the throw starts at 2.3 blocks a tick, not 2.2: a flight without a rope has Minecraft's own gravity since the Grapple's launch, and this gives the same 50 blocks or so (12 high).
- Tests: the end of tools/t_hook.mjs throws somebody in a small world with Minecraft's gravity. Not tried in Minecraft: whether the throw is as smooth and far, whether the sling turns well with somebody in it, and whether the seat fits.

## Sixth test build (Dec 31): Runebound-0.71.5-ships-test6.zip
- John about the fifth: "They both fly, but can you make the plane faster and can you center the runes im the stones on all the ships".
- **Plane:** speed .06 (was .036, the manta's), worked out as about 13 blocks a second (was 8). Climb and steering unchanged.
- **Runes:** a 7 pixel sign can't sit in the middle of an even face, and the hull hid the top of the airship's keel stones. The stones are 11 wide now (the airship's 11 by 9, all of it in view), and model.py stops when a stone's size doesn't fit its sign.
- Not a release. The zip has no Rune Sling.

## Seventh test build (Dec 31): Runebound-0.71.6-ships-test7.zip, with the Rune Sling
- John saw the pictures: "Zip the Rune Sling". The ships are the same as in the sixth. Not a release. Then "Push everything in main": all of this is on main since December 31, still in no release.
- John: "can you make a new rune machine". He didn't say which. Our pick, from his guide: "Rune cannon: with a change. A carved sling throws you. No barrel and no powder", with the Push rune ("Airship, rail cart, launcher").
- **What it does:** get on and look where you want to go. It turns to where you look, chimes three times, and after three seconds throws you there: about 50 blocks far and 14 high at 45 degrees in the test world, never flatter than 25 or steeper than 70 degrees. Look to steer a little, crouch to come down. You land unhurt. Getting off in time stops it. Four seconds later it's ready again. No fuel (Refined Amethyst isn't in this repo yet).
- **Look:** two arms on one axle, a Push stone on the short end of each, a leather seat on the long end, held by a latch; the crystal on a stone in the middle. The gap between the stones is where you aim. The runes light when you get on, then the arms strain, tremble and swing over.
- **Code:** engine/sling.js (waiting, turning, throwing; property `mcrpg:throw` 0 ready, 1 waiting, 2 thrown), `hurl` in engine/vine_hook.js (the Vine Hook's own flight without a rope, and its soft landing). Model `sling()` in tools/ships/model.py, the rest in build.py. Recipe: leather, iron ingot, leather / cobblestone, mana crystal, cobblestone / 3 planks.
- **Careful when merging:** the next release turns the Vine Hook into the Grapple. If vine_hook.js changes there, `hurl` has to come along.
- Tests: the end of tools/t_hook.mjs throws somebody in a small world with Minecraft's gravity. Not tried in Minecraft: whether the throw is as smooth and far, whether the sling turns well with somebody in it, and whether the seat fits.

## Sixth test build (Dec 31): Runebound-0.71.5-ships-test6.zip
- John about the fifth: "They both fly, but can you make the plane faster and can you center the runes im the stones on all the ships".
- **Plane:** speed .06 (was .036, the manta's), worked out as about 13 blocks a second (was 8). Climb and steering unchanged.
- **Runes:** a 7 pixel sign can't sit in the middle of an even face, and the hull hid the top of the airship's keel stones. The stones are 11 wide now (the airship's 11 by 9, all of it in view), and model.py stops when a stone's size doesn't fit its sign.
- Not a release. The zip has no Rune Sling.

## Fifth test build (Dec 31): Runebound-0.71.4-ships-test5.zip
- John, before he said how the fourth one flew: "could you make the wings do something on the airship. And we cant really see where we're going either", then "the wings block the view too".
- **Airship wings:** the sails are on hinges outside the rails now (x 18, was 15). Parked they stand folded upright. When somebody gets on they open to just under level and row, tips late: small on the ground, slow in cruise, wide and quick while it climbs, held still to glide while it sinks, and the outer one harder in a turn (`variable.row`). Only looks: they don't change how it flies.
- **View:** nothing crosses the pilot's eye level but the passengers' heads. Airship: wings below the eyes, the crystal and its cage 10 px lower. Plane: the wings never rise more than 8 degrees, and the Push stone lies flatter and lower. t_ships.mjs checks both ships' wings against the seat.
- The eye height in the preview (about 1.75 blocks above the seat position) is worked out, not measured in the game.
- Flying itself is unchanged since the fourth build. **John on his PS5: "They both fly".** Not a release.

## Fourth test build (Dec 31): Runebound-0.71.3-ships-test4.zip
- John, after the builds before it: "they both dont fly well and the airplane doesnt fly at all and needs fixing for its legs animation".
- **Flying, the likely cause (not proven, there is no Minecraft here):** the ships turned gravity off and their speed on when somebody got on. The Sky Manta, which flew on his PS5, and Mojang's Happy Ghast never have gravity. Now the ships don't either, and their speed is always on: no component groups, events or tags to switch, so take_off, park and settleShip are gone. The plane has exactly the manta's speed, climb and steering numbers (it was faster, .06). t_ships.mjs compares both with sky_manta.json.
- **Empty ships:** engine/ships.js pushes one down gently every other tick until it stands (`tickFleet`), as helper_fly.js moves the summons.
- **Legs:** they went by `query.is_on_ground`, which something without gravity may not report. The script now measures the height and sets `mcrpg:height` (0 ground, 1 under 4 blocks, 2 higher); the legs, the landing and the Lift runes use that. In a dive they stay folded until the ground is close. New flight pose (`tucked` in legs.py): each leg shuts like a pocket knife along the flank. No leg touches the hull, the wings or another leg in a whole trip.
- Pack up ships from an older test build and place them again. Not a release, not tried in Minecraft.

## Third test build (Dec 31): Runebound-0.71.2-ships-test3.zip
- John: "remake the leg animations", then about 0.71.1: "the legs clip inside it". Sent as it stands at his word ("just send it, ill have another ai fix it later").
- **New legs** (tools/ships/legs.py, bones `hip_`, `leg_`, `shin_`, `foot_` + `f_l`, `m_r` and so on): an insect's leg with a brass hip, wooden thigh arching up, brass knee, iron shin and foot pad. The standing pose is the bones' rest rotation; every foot position is solved, so planted feet don't slide or sink. The middle and hind hips hang under the seat rails (x 8.3 and 9) so the thighs clear them.
- **Clips** on `variable.drop`, `variable.air`, the distance moved and time: `stance` (empty it rests on its belly; when you get on it sinks under you, then stands up; a slow breath while it waits; a landing squashes it and it springs back), `fold` (push off, legs trail back, then the flight pose; reaching down while it sinks), `walk` (tripod gait when steered on the ground), `shuffle` (a foot taps every 9 seconds while it waits).
- **Done in the fourth build:** the flight pose. `legs.TUCK` was found with the bedrock-mob skill's posefind for the old hip positions; since the hips moved, the front shins pass about 1.4 px into the middle hip caps in flight, and the fold isn't the final design. Checked clear of the hull on the ground, while walking, boarding and falling empty (anim_tool clash/sink, 0.4 px or more).
- Manifests in the zip say 0.71.2. Not a release, not tried in Minecraft.

## Second test build (Dec 31): Runebound-0.71.1-ships-test2.zip
- John played the first one: "they both dont fly and the animation for the legs for the airplane dont work".
- **Why they didn't fly:** an `environment_sensor` on `rider_count` was meant to switch a ship from `mcrpg:parked` (no speed, gravity) to `mcrpg:flying` when somebody got on. It never did, so both stayed parked. Now getting on fires `on_rider_enter_event`, the way the Sky Manta has done since 0.48.0, and getting off fires `mcrpg:park_if_empty`, which parks it only once nobody is left. On top of that, `settleShip` in engine/ships.js looks at every ship's riders once a second and sends take_off or park if it's in the wrong state (tags `mcrpg_aloft` and `mcrpg_landed`).
- **The plane's legs:** each leg was one stiff piece, and it swung in toward the body as soon as somebody got on, even on the ground. Now each leg has a knee (bones `shin0_l` and so on under `leg0_l`). They stand while it's on the ground and fold at the knee along the sides once it's in the air (`variable.air` from `query.is_on_ground`, about 0.4 seconds).
- The manifests in this zip say 0.71.1 so Minecraft takes it over the first test build. Still not a release.
- Not tried in Minecraft yet.

## The Rune Plane and the Rune Airship (Dec 31)
- John: "make a RunePunk type airship and airplane that could work in minecraft bedrock". He asked to change the first look (a balloon, a propeller, cyan runes) and said "look at the document": his RunePunk style guide, a Claude Doc ("RunePunk: the style guide for Runebound", Dec 30). Its table "The airplane and the airship" is what these follow. Ask John for it if you need it: it isn't in this repo.
- **Look approved:** "Looks good" (Dec 31), to renders of both from four angles.
- **From the guide:** dark wood, dark iron ribs, brass only at the joints, parchment cloth, its colors and its Lift and Push signs. Violet glow only on the runes and the crystal. No engine, balloon, lamps or dials.
- **Rune Plane:** a dragonfly, one seat, fast. Four cloth wings beat on one Push rune, the Lift rune is under the seat, the crystal behind it. 3 white wool / iron ingot, mana crystal, iron ingot / 3 planks.
- **Rune Airship:** four seats, slow, the first one on flies it. Four Lift stones along the keel, two sails, a big Push rune at the back, a caged crystal in the middle of the deck. The chest is only drawn. 3 white wool / mana crystal, chest, mana crystal / 3 planks. Recipes and speeds are our choice.
- **Waking up:** the crystal and the Push rune light when somebody gets on, the body moves half a second later, and the Lift runes light when it leaves the ground (three textures: cold, woken, lit; `mcrpg:height`).
- **Use:** the item puts it on the ground. Look where you want to fly, jump goes up. Crouch + use with an empty hand packs it up, only when nobody is aboard. Anybody can fly or pack up anybody's.
- **How it flies:** the same riding components as the Sky Manta, which worked on his PS5 (0.48.0). No gravity and one speed at all times; a script brings an empty one down (see the fourth test build).
- Nothing hurts them but the void. engine/api.js `NOT_TARGETS` has both, or a spell cast from the seat would hit your own ship.
- engine/ships.js, once a second: a hint when you get on and off, and slow falling until you land (`soft` from beasts.js), for passengers too.
- **Files:** `python3 tools/ships/build.py` writes all of them and is safe to run again: shapes and paint in model.py, speeds, seats, recipes, motion and icons in build.py. Don't edit its output by hand.
- Tests: tools/t_ships.mjs. Both entity and item files also pass Mojang's own schemas (@minecraft/bedrock-schemas 1.26.70).
- The hitbox is smaller than the model (the airship's is 3.4 wide and 2.6 high), so wings and sails go through blocks.

## Ask John after he plays
- Speed and steering of both, with the controller and with touch? Do the riders sit in their seats?
- Does the plane come down by itself when he gets off in the air? Does he land softly?
- From his guide, still to build and not in the test build: Refined Amethyst as fuel (and floating down when it runs out), a chest that opens on the airship, no skills while you steer, the hum and the small signs that drift off. Which first? And an owner, so that others can't take it?
