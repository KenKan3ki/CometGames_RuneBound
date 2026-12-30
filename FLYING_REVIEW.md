# The flying of the summons and the hawk, for review (0.66.0, part 1)
Changed files with their paths, on 0.65.1 (GitHub 8e0bbcf). Not merged, **not tried in Minecraft**: only in our copy of the game's rules (`sh tools/run_node.sh t_flight.mjs -v`, `t_helpers.mjs`, `t_orders.mjs`; all pass).

## How it flies: engine/helper_fly.js
- Raven, wisp, sprite, dragon, manta and tamed hawk get no speed, no `navigation.fly`, `random_hover`, `follow_owner` or look goals from the game any more. The script pushes them every tick, in a fight and out of it, so there is no handover. The wild hawk keeps the game's flying.
- Push = wanted speed eased by at most 0.07 sideways and 0.06 up a tick, minus `getVelocity()`, as with the crow. They turn 24 degrees a tick at most.
- **With you:** a spot of its own 2.6 blocks away and 1.9 up, out of the 55 degrees around where you look, closer and lower where there's a roof or a wall. More than 20 blocks behind, or stuck for 3 seconds: brought to you.
- **Fight, claws:** straight to the enemy's side; up for a third of the time between two blows, then down again. The rate stays (92% of the raven's and 97% of the hawk's blows land in t_helpers).
- **Fight, shots and breath:** a ring 5 blocks (dragon 3.5) round the enemy, 0.1 blocks a tick.
- **The hawk:** comes down beside you after 2 quiet seconds, takes off when you're 7 blocks away. Groups `mcrpg:hawk_up` and `mcrpg:hawk_down`.
- Nothing is pushed on standby, for the first 3 seconds, with a rider, while the hawk sits (property `mcrpg:sits`, set by the sittable events), is on a lead or in a boat.
- Speeds, blocks a tick: raven .42, hawk .5, dragon and manta .34, wisp and sprite .3; times 1.6 when more than 6 blocks behind.

## How it strikes: engine/helper_fight.js
- Hawk every 18 ticks, blow at tick 8; raven every 27, blow at tick 12. The pictures start from `mcrpg:strike`, the hunting ones from `mcrpg:hunt`. The hawk's dive pose needs a fall of more than 1 block a second now.
- Wisp and sprite shoot bolts the script flies (engine/helper_bolts.js).

## Not sure of
1. `sit_event` and `stand_event` of `minecraft:sittable`: in Mojang's documentation, no example found. If they don't fire, a sitting hawk is flown.
2. Whether `applyImpulse` moves a mob whose `minecraft:movement` is 0 and that has no movement or navigation component at all. The crow is the proof we lean on.
3. The manta keeps `movement.fly` and `navigation.fly` because its ridden flight works. Without a rider its speeds are 0 and the script pushes it. Do they work against each other?
4. Does `query.vertical_speed` follow a pushed mob on the client?
5. Physics: hawk_up takes gravity away in a group, hawk_down gives `physics {}` back.

## About this branch
Only for reading: don't merge it. 0.66.0 will come to main as usual. Only the flying mobs' files are here, so on this branch t_flight.mjs has 3 failures, and t_helpers, t_orders, t_imbue and t_nomob fail too. Most of them name what's missing: the new entity files of the mobs that walk (ember_imp, spirit_wolf, bog_toad, crystal_beetle, ancient_treant...) and of ember_bolt and rune_bolt still have their 0.65.1 version here. "All pass" above is about the full copy.
