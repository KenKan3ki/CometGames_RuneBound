# Runebound notes: the Rune Plane and the Rune Airship
No version number yet: 0.71.0 is taken by other work. When this is zipped, rename this file to that version. Not tried in Minecraft.

## The Rune Plane and the Rune Airship (Dec 31)
- John: "make a RunePunk type airship and airplane that could work in minecraft bedrock". He asked to change the first look (a balloon, a propeller, cyan runes) and said "look at the document": his RunePunk style guide, a Claude Doc.
- **From the guide:** dark wood, dark iron ribs, brass only at the joints, parchment cloth, its colors and its Lift and Push signs. Violet glow only on the runes and the crystal. No engine, balloon, lamps or dials.
- **Rune Plane:** a dragonfly, one seat, fast. Four cloth wings beat on one Push rune, the Lift rune is under the seat, the crystal behind it. 3 white wool / iron ingot, mana crystal, iron ingot / 3 planks.
- **Rune Airship:** four seats, slow, the first one on flies it. Four Lift stones along the keel, two sails, a big Push rune at the back, a caged crystal in the middle of the deck. The chest is only drawn. 3 white wool / mana crystal, chest, mana crystal / 3 planks. Recipes and speeds are our choice.
- **Waking up:** the crystal and the Push rune light when somebody gets on, the body moves half a second later, and the Lift runes light when it leaves the ground (three textures: cold, woken, lit; `query.is_on_ground`).
- **Use:** the item puts it on the ground. Look where you want to fly, jump goes up. Crouch + use with an empty hand packs it up, only when nobody is aboard. Anybody can fly or pack up anybody's.
- **How it flies:** the same riding components as the Sky Manta, which worked on his PS5 (0.48.0). `mcrpg:flying` has the speed and no gravity, `mcrpg:parked` has gravity, so one you leave in the air comes down. An environment_sensor on `rider_count` switches between them.
- Nothing hurts them but the void. engine/api.js `NOT_TARGETS` has both, or a spell cast from the seat would hit your own ship.
- engine/ships.js, once a second: a hint when you get on and off, and slow falling until you land (`soft` from beasts.js), for passengers too.
- **Files:** `python3 tools/ships/build.py` writes all of them and is safe to run again: shapes and paint in model.py, speeds, seats, recipes, motion and icons in build.py. Don't edit its output by hand.
- Tests: tools/t_ships.mjs. Both entity and item files also pass Mojang's own schemas (@minecraft/bedrock-schemas 1.26.70).
- The hitbox is smaller than the model (the airship's is 3.4 wide and 2.6 high), so wings and sails go through blocks.

## Ask John after he plays
- Speed and steering of both, with the controller and with touch? Do the riders sit in their seats?
- Does the plane come down by itself when he gets off in the air? Does he land softly?
- From his guide, still to build: Refined Amethyst as fuel, a chest that opens, no skills while you steer, sounds and small signs. Which first? And an owner, so that others can't take it?
