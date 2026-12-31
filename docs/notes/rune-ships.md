# Runebound notes: the Rune Plane and the Rune Airship
No release yet. On Dec 31 John said "Looks good" to renders of both and asked for a build to test: Runebound-0.71.0-ships-test.zip, made from this branch, so it also holds the 0.71.0 flyers from main. The manifests in that zip say 0.71.0, but it isn't a release and nothing was merged into main. When the ships go into a real version, move these notes into that version's file.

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
- **Waking up:** the crystal and the Push rune light when somebody gets on, the body moves half a second later, and the Lift runes light when it leaves the ground (three textures: cold, woken, lit; `query.is_on_ground`).
- **Use:** the item puts it on the ground. Look where you want to fly, jump goes up. Crouch + use with an empty hand packs it up, only when nobody is aboard. Anybody can fly or pack up anybody's.
- **How it flies:** the same riding components as the Sky Manta, which worked on his PS5 (0.48.0). `mcrpg:flying` has the speed and no gravity, `mcrpg:parked` has gravity, so one you leave in the air comes down. Getting on and off switches between them (see the second test build below; an environment_sensor on `rider_count` did it in the first and never fired).
- Nothing hurts them but the void. engine/api.js `NOT_TARGETS` has both, or a spell cast from the seat would hit your own ship.
- engine/ships.js, once a second: a hint when you get on and off, and slow falling until you land (`soft` from beasts.js), for passengers too.
- **Files:** `python3 tools/ships/build.py` writes all of them and is safe to run again: shapes and paint in model.py, speeds, seats, recipes, motion and icons in build.py. Don't edit its output by hand.
- Tests: tools/t_ships.mjs. Both entity and item files also pass Mojang's own schemas (@minecraft/bedrock-schemas 1.26.70).
- The hitbox is smaller than the model (the airship's is 3.4 wide and 2.6 high), so wings and sails go through blocks.

## Ask John after he plays
- Speed and steering of both, with the controller and with touch? Do the riders sit in their seats?
- Does the plane come down by itself when he gets off in the air? Does he land softly?
- From his guide, still to build and not in the test build: Refined Amethyst as fuel (and floating down when it runs out), a chest that opens on the airship, no skills while you steer, the hum and the small signs that drift off. Which first? And an owner, so that others can't take it?
