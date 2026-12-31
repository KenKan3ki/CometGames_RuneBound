# Runebound notes: the Rune Raft
December 31, 2026. Built, not in a release, nothing of it tried in Minecraft.
- John: "is it possible to make something like the happy ghast that you can stand on?", then "you can make the Rune Raft".
- **What:** logs under a square deck of 4 by 4 blocks, five cushions (the pilot in front), a big Lift rune in the deck, four Lift stones below, the Push rune and the crystal at the back. Recipe: 3 planks / cobblestone, mana crystal, cobblestone / 3 of any log. Speed and climb as the airship. Our choices.
- **Standing on it:** `minecraft:is_collidable`, as on boats. Mojang calls it unreliable while the mob moves, so you sit while it flies and stand while it hovers. The box never turns with the model: that's why the deck is square, and engine/ships.js turns an empty raft square to the blocks. Nothing on the deck but the deck itself is solid (cushions, crystal and bar aren't).
- **Hovering:** it never sinks, unlike the other ships. The Lift runes stay lit in the air, and it doesn't sway without a rider, or feet would sink into the planks. No `pushable_by_entity`, so walking on it doesn't shove it.
- Getting off puts you on top (`dismount_mode: on_top_center`). It's packed up only when `mcrpg:height` is 0, never in the air under somebody. If you fall off, it stays up there and you have to climb back.
- **Files:** tools/ships/model.py `raft()`, build.py `raft_entity()`. Tests: the raft lines in tools/t_ships.mjs.
- **Ask John:** does the deck feel solid, does he stand at the right height, does he get off on top, and what happens to a friend who stands while it flies?
